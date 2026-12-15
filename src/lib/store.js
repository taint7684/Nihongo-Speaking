import Dexie from "dexie";
import {
  guest,
  views,
  v3Views,
  validate,
  makeEvent,
  canonical,
  replay,
} from "./events.js";
export const legacyTables = ["cards", "sessions", "lessons"];
export function openStore(name = "nihongo-speaking") {
  const db = new Dexie(name);
  db.version(1).stores({
    cards: "sentenceId, lesson, due",
    sessions: "++id, mode, lesson, status, startedAt, completedAt",
    lessons: "lesson, status, masteryDueAt",
  });
  db.version(2).stores({ syncMeta: "key" });
  db.version(3)
    .stores({
      events: "[profileId+id], profileId, [profileId+ts]",
      outbox: "[profileId+id], profileId",
      syncStates: "profileId",
      recordings: "[profileId+id], profileId",
      ...Object.fromEntries(
        v3Views.map((k) => [k, "[profileId+key], profileId"]),
      ),
    })
    .upgrade(async (tx) => {
      const meta = tx.table("syncMeta");
      const owner = (await meta.get("linkedUserId"))?.value || guest;
      const device = crypto.randomUUID();
      await meta.put({ key: "p2Device", value: device });
      const rows = [];
      for (const table of legacyTables) {
        for (const row of await tx.table(table).toArray()) {
          if (table === "cards" && !row.lastReviewedAt && !row.fsrs?.reps)
            continue;
          const key = String(row[tx.table(table).schema.primKey.keyPath]);
          rows.push(
            makeEvent(
              owner,
              device,
              "legacy_snapshot",
              { table, key, row: JSON.parse(JSON.stringify(row)) },
              0,
            ),
          );
        }
      }
      if (rows.length) {
        await tx.table("events").bulkAdd(rows);
        await writeViews(tx, owner, replay(rows));
        if (owner !== guest)
          await tx
            .table("outbox")
            .bulkAdd(rows.map(({ profileId, id }) => ({ profileId, id })));
      }
    });
  db.version(4).stores({
    myInfo: "[profileId+key], profileId",
    lessonGate: "[profileId+key], profileId",
  });
  return db;
}
export const studyDb = openStore();
export const scoped = (db, table, p) =>
  db.table(table).where("profileId").equals(p);
export const readEvents = (db, p) => scoped(db, "events", p).toArray();
export async function deviceId(db) {
  return db.transaction("rw", db.syncMeta, async () => {
    const key = "p2Device",
      current = await db.syncMeta.get(key);
    if (current) return current.value;
    const value = crypto.randomUUID();
    await db.syncMeta.add({ key, value });
    return value;
  });
}
export async function insertEvents(
  db,
  profileId,
  batch,
  { queue = true, preview = false } = {},
) {
  const existing = new Map(
    (await readEvents(db, profileId)).map((e) => [e.id, e]),
  );
  const added = [];
  for (const event of batch) {
    const e = validate(event);
    if (e.profileId !== profileId) throw Error("Wrong owner");
    if (existing.has(e.id)) {
      if (canonical(existing.get(e.id)) !== canonical(e))
        throw Error("Conflicting event");
    } else {
      existing.set(e.id, e);
      added.push(e);
    }
  }
  const result = {
    added: added.length,
    duplicate: batch.length - added.length,
    removed: 0,
  };
  if (preview || !added.length) return result;
  const state = replay([...existing.values()]);
  await db.events.bulkAdd(added);
  if (queue && profileId !== guest)
    await db.outbox.bulkAdd(added.map(({ id }) => ({ id, profileId })));
  await writeViews(db, profileId, state);
  return result;
}
async function writeViews(db, profileId, state) {
  for (const table of views) {
    const rows = Object.entries(state[table]).map(([key, value]) => ({
      profileId,
      key,
      value,
    }));
    if (rows.length) await db.table(table).bulkPut(rows);
  }
}
export async function append(db, p, type, payload) {
  const event = makeEvent(p, await deviceId(db), type, payload);
  await db.transaction("rw", db.tables, () => insertEvents(db, p, [event]));
  return event;
}
export async function saveRecording(db, p, blob, payload) {
  if (!blob.size || !blob.type.startsWith("audio/"))
    throw Error("Invalid recording");
  const id = crypto.randomUUID();
  const event = makeEvent(p, await deviceId(db), "speaking_attempt", {
    ...payload,
    recordingId: id,
  });
  await db.transaction("rw", db.tables, async () => {
    await db.recordings.add({ profileId: p, id, blob });
    await insertEvents(db, p, [event]);
  });
  return event;
}
export function mergeGuest(db, p, preview = false) {
  if (p === guest) throw Error("Missing account");
  return db.transaction(preview ? "r" : "rw", db.tables, async () => {
    const rows = await readEvents(db, guest);
    return insertEvents(
      db,
      p,
      rows.map((e) => ({ ...e, profileId: p })),
      { preview },
    );
  });
}
export function receive(db, p, rows) {
  return db.transaction("rw", db.tables, async () => {
    const last = (await db.syncStates.get(p))?.cursor ?? 0;
    let cursor = last;
    for (const row of rows) {
      if (!Number.isSafeInteger(row.cursor) || row.cursor <= 0)
        throw Error("Invalid cursor");
      if (row.cursor > cursor + 1) throw Error("Missing events");
      cursor = Math.max(cursor, row.cursor);
    }
    await insertEvents(
      db,
      p,
      rows.map((r) => r.event),
      { queue: false },
    );
    await db.syncStates.put({ profileId: p, cursor });
  });
}

// The old workflow DB had no account key. Keep its one-time copy local to guest.
export async function captureWorkflows(db, name = "nihongo-speaking-p5") {
  if (
    (await db.syncMeta.get("workflowsCaptured")) ||
    !(await Dexie.exists(name))
  )
    return;
  const old = new Dexie(name);
  try {
    await old.open();
    if (!old.tables.some((t) => t.name === "workflows")) return;
    const workflows = await old.table("workflows").toArray();
    const device = await deviceId(db);
    await db.transaction("rw", db.tables, async () => {
      if (await db.syncMeta.get("workflowsCaptured")) return;
      const events = workflows.map((row) =>
        makeEvent(
          guest,
          device,
          "legacy_snapshot",
          {
            table: "workflows",
            key: String(row.lesson),
            row: JSON.parse(JSON.stringify(row)),
          },
          0,
        ),
      );
      await insertEvents(db, guest, events);
      await db.syncMeta.put({ key: "workflowsCaptured", value: true });
    });
  } finally {
    old.close();
  }
}
