import { createEmptyCard, fsrs, Rating } from "ts-fsrs";
import { sentenceByStudyId } from "./curriculum.js";
import { studyDb } from "./studyStore.js";

const scheduler = fsrs({ enable_fuzz: false });
const validRatings = [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy];
const lessonStatusRank = { learning: 0, passed: 1, mastered: 2 };

function asDate(value) {
  return value == null ? null : value instanceof Date ? value : new Date(value);
}

function dateValue(value) {
  return asDate(value)?.getTime() ?? null;
}

function earliestDate(left, right) {
  const leftTime = dateValue(left);
  const rightTime = dateValue(right);
  if (leftTime == null) return asDate(right);
  if (rightTime == null) return asDate(left);
  return new Date(Math.min(leftTime, rightTime));
}

function serialize(value) {
  return JSON.parse(JSON.stringify(value));
}

function deserializeSession(payload) {
  return {
    ...payload,
    startedAt: asDate(payload.startedAt),
    updatedAt: asDate(payload.updatedAt ?? payload.completedAt ?? payload.startedAt),
    completedAt: asDate(payload.completedAt),
    answers: (payload.answers ?? []).map((answer) => ({
      ...answer,
      answeredAt: asDate(answer.answeredAt),
    })),
  };
}

function deserializeLesson(payload) {
  return {
    ...payload,
    lesson: Number(payload.lesson),
    passedAt: asDate(payload.passedAt),
    masteryDueAt: asDate(payload.masteryDueAt),
    masteredAt: asDate(payload.masteredAt),
  };
}

function mergeLessonStates(left, right) {
  const status = (lessonStatusRank[right.status] ?? -1) > (lessonStatusRank[left.status] ?? -1)
    ? right.status
    : left.status;
  return {
    ...left,
    status,
    bestScore: Math.max(left.bestScore ?? 0, right.bestScore ?? 0),
    passedAt: earliestDate(left.passedAt, right.passedAt),
    masteryDueAt: earliestDate(left.masteryDueAt, right.masteryDueAt),
    masteredAt: earliestDate(left.masteredAt, right.masteredAt),
  };
}

export async function getOrCreateDeviceId() {
  const stored = await studyDb.syncMeta.get("deviceId");
  if (stored?.value) return stored.value;
  if (!globalThis.crypto?.randomUUID) {
    throw new Error("Thiết bị cần secure context (HTTPS hoặc localhost) để tạo mã đồng bộ.");
  }
  const deviceId = globalThis.crypto.randomUUID();
  await studyDb.syncMeta.put({ key: "deviceId", value: deviceId });
  return deviceId;
}

export async function assertSyncAccount(userId) {
  const linkedUser = await studyDb.syncMeta.get("linkedUserId");
  if (linkedUser && linkedUser.value !== userId) {
    throw new Error("Dữ liệu trên thiết bị đã liên kết với tài khoản khác.");
  }
}

export async function buildSyncRecords(userId, deviceId) {
  const [sessions, lessons] = await Promise.all([
    studyDb.sessions.toArray(),
    studyDb.lessons.toArray(),
  ]);
  const records = [];

  for (const session of sessions) {
    if (typeof session.id !== "number" || session.sourceDeviceId) continue;
    const updatedAt = session.updatedAt ?? session.completedAt ?? session.startedAt;
    const payload = serialize({ ...session, updatedAt });
    records.push({
      user_id: userId,
      device_id: deviceId,
      record_type: "session",
      record_id: String(session.id),
      payload,
    });
  }

  for (const lesson of lessons) {
    records.push({
      user_id: userId,
      device_id: deviceId,
      record_type: "lesson",
      record_id: String(lesson.lesson),
      payload: serialize(lesson),
    });
  }
  return records;
}

function getLocalSessionId(record, deviceId) {
  if (record.device_id !== deviceId) {
    return `sync:${record.device_id}:${record.record_id}`;
  }
  const numericId = Number(record.record_id);
  return Number.isSafeInteger(numericId) ? numericId : record.record_id;
}

async function mergeSyncedSessions(records, deviceId) {
  let imported = 0;
  for (const record of records) {
    const session = deserializeSession(record.payload);
    const localId = getLocalSessionId(record, deviceId);
    const existing = await studyDb.sessions.get(localId);
    if (record.device_id === deviceId && existing) continue;

    const syncUpdatedAt = asDate(record.updated_at ?? session.updatedAt);
    if (
      existing?.syncUpdatedAt &&
      dateValue(existing.syncUpdatedAt) >= dateValue(syncUpdatedAt)
    ) {
      continue;
    }

    await studyDb.sessions.put({
      ...session,
      id: localId,
      status: session.status === "active" && record.device_id !== deviceId
        ? "synced_active"
        : session.status,
      sourceDeviceId: record.device_id,
      syncUpdatedAt,
    });
    imported += 1;
  }
  return imported;
}

async function mergeSyncedLessons(records) {
  const mergedByLesson = new Map(
    (await studyDb.lessons.toArray()).map((lesson) => [lesson.lesson, lesson]),
  );
  for (const record of records) {
    const incoming = deserializeLesson(record.payload);
    const current = mergedByLesson.get(incoming.lesson);
    mergedByLesson.set(
      incoming.lesson,
      current ? mergeLessonStates(current, incoming) : incoming,
    );
  }
  await studyDb.lessons.bulkPut([...mergedByLesson.values()]);
  return mergedByLesson.size;
}

async function rebuildCardsFromSessions() {
  const [sessions, cards] = await Promise.all([
    studyDb.sessions.toArray(),
    studyDb.cards.toArray(),
  ]);
  const eventsBySentence = new Map();

  for (const session of sessions) {
    for (const [answerIndex, answer] of (session.answers ?? []).entries()) {
      if (!validRatings.includes(answer.rating)) {
        throw new Error(`Invalid stored FSRS rating in session ${session.id}.`);
      }
      const answeredAt = asDate(answer.answeredAt);
      if (!answeredAt || Number.isNaN(answeredAt.getTime())) {
        throw new Error(`Invalid answer timestamp in session ${session.id}.`);
      }
      const event = {
        id: `${session.id}:${answerIndex}:${answer.sentenceId}`,
        rating: answer.rating,
        answeredAt,
      };
      const events = eventsBySentence.get(answer.sentenceId) ?? [];
      events.push(event);
      eventsBySentence.set(answer.sentenceId, events);
    }
  }

  const cardsById = new Map(cards.map((card) => [card.sentenceId, card]));
  const updates = [];
  for (const [sentenceId, events] of eventsBySentence) {
    const sentence = sentenceByStudyId.get(sentenceId);
    if (!sentence) {
      throw new Error(`Cannot restore synced study card: ${sentenceId}`);
    }

    events.sort((left, right) =>
      left.answeredAt.getTime() - right.answeredAt.getTime() ||
      left.id.localeCompare(right.id),
    );
    let fsrsCard = createEmptyCard(events[0].answeredAt);
    for (const event of events) {
      fsrsCard = scheduler.next(fsrsCard, event.answeredAt, event.rating).card;
    }
    updates.push({
      ...cardsById.get(sentenceId),
      sentenceId,
      lesson: sentence.lesson,
      fsrs: fsrsCard,
      due: fsrsCard.due,
      lastReviewedAt: events[events.length - 1].answeredAt,
    });
  }
  if (updates.length > 0) await studyDb.cards.bulkPut(updates);
  return updates.length;
}

export async function mergeSyncRecords(records, { userId, deviceId }) {
  return studyDb.transaction(
    "rw",
    studyDb.cards,
    studyDb.sessions,
    studyDb.lessons,
    studyDb.syncMeta,
    async () => {
      const linkedUser = await studyDb.syncMeta.get("linkedUserId");
      if (linkedUser && linkedUser.value !== userId) {
        throw new Error("Dữ liệu trên thiết bị đã liên kết với tài khoản khác.");
      }

      const sessionRecords = [];
      const lessonRecords = [];
      for (const record of records) {
        if (record.user_id !== userId) {
          throw new Error("Đồng bộ từ chối bản ghi không thuộc tài khoản hiện tại.");
        }
        if (record.record_type === "session") sessionRecords.push(record);
        else if (record.record_type === "lesson") lessonRecords.push(record);
        else throw new Error(`Unknown sync record type: ${record.record_type}`);
      }

      const importedSessions = await mergeSyncedSessions(sessionRecords, deviceId);
      const mergedLessons = await mergeSyncedLessons(lessonRecords);
      const rebuiltCards = await rebuildCardsFromSessions();
      const lastSyncedAt = new Date();
      await studyDb.syncMeta.bulkPut([
        { key: "linkedUserId", value: userId },
        { key: "deviceId", value: deviceId },
        { key: "lastSyncedAt", value: lastSyncedAt },
      ]);
      return { importedSessions, mergedLessons, rebuiltCards, lastSyncedAt };
    },
  );
}
