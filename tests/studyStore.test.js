import "fake-indexeddb/auto";
import assert from "node:assert/strict";
import test from "node:test";
import { Rating } from "ts-fsrs";
import { sentences } from "../src/data/courseContent.js";
import {
  answerQuestion,
  getActiveSession,
  getStudySnapshot,
  initializeStudyData,
  startSession,
  studyDb,
} from "../src/data/studyStore.js";

test("study sessions persist FSRS scheduling and lesson pass/mastery state", async () => {
  await studyDb.delete();
  await studyDb.open();
  const start = new Date("2026-01-01T00:00:00.000Z");
  await initializeStudyData(start);

  const firstSnapshot = await getStudySnapshot(start);
  assert.equal(firstSnapshot.totalCards, 100);
  assert.equal(firstSnapshot.dueCount, 100);
  assert.equal(firstSnapshot.lessonStates.length, 5);

  let session = await startSession("lesson", 1, start, () => 0);
  assert.equal(session.questionIds.length, 10);
  assert.equal(new Set(session.questionIds).size, 10);
  assert.equal((await getActiveSession()).id, session.id);
  assert.equal((await startSession("review", null, start)).id, session.id);

  session = await answerQuestion(session.id, session.questionIds[0], Rating.Again, start);
  studyDb.close();
  await studyDb.open();
  session = await getActiveSession();
  assert.equal(session.currentIndex, 1);
  assert.equal(session.answers[0].rating, Rating.Again);

  for (let index = 1; index < session.questionIds.length; index += 1) {
    session = await answerQuestion(
      session.id,
      session.questionIds[index],
      index === 1 ? Rating.Again : Rating.Good,
      start,
    );
  }
  assert.equal(session.status, "completed");
  assert.deepEqual(session.outcome, {
    score: 8,
    total: 10,
    passed: true,
    lessonStatus: "passed",
  });
  assert.equal(await getActiveSession(), null);

  const passedLesson = (await getStudySnapshot(start)).lessonStates[0];
  assert.equal(passedLesson.status, "passed");
  assert.equal(passedLesson.masteryDueAt.toISOString(), "2026-01-08T00:00:00.000Z");
  assert.ok((await getStudySnapshot(start)).dueCount < 100);

  const savedCard = await studyDb.cards.get(session.answers[2].sentenceId);
  await initializeStudyData(new Date("2026-01-02T00:00:00.000Z"));
  assert.deepEqual((await studyDb.cards.get(savedCard.sentenceId)).fsrs, savedCard.fsrs);

  studyDb.close();
  await studyDb.open();
  assert.equal((await getStudySnapshot(start)).lessonStates[0].status, "passed");

  const recheck = new Date("2026-01-08T00:00:00.000Z");
  session = await startSession("lesson", 1, recheck, () => 0);
  for (const sentenceId of session.questionIds) {
    session = await answerQuestion(session.id, sentenceId, Rating.Good, recheck);
  }
  assert.equal(session.outcome.lessonStatus, "mastered");
  assert.equal((await getStudySnapshot(recheck)).lessonStates[0].status, "mastered");

  session = await startSession("review", null, recheck, () => 0);
  assert.ok(session.questionIds.length > 0 && session.questionIds.length <= 10);
  for (const sentenceId of session.questionIds) {
    const storedSentence = sentences.find((sentence) => sentence.id === sentenceId);
    const storedCard = await studyDb.cards.get(sentenceId);
    assert.ok(storedSentence);
    assert.ok(storedCard.due <= recheck);
  }
});

async function resetStudyData(now) {
  await studyDb.delete();
  await studyDb.open();
  await initializeStudyData(now);
}

test("due-time boundaries include cards exactly when due and keep overdue cards available", async () => {
  const start = new Date("2026-01-01T00:00:00.000Z");
  await resetStudyData(start);

  const session = await startSession("lesson", 1, start, () => 0);
  const sentenceId = session.questionIds[0];
  await answerQuestion(session.id, sentenceId, Rating.Good, start);
  const dueAt = (await studyDb.cards.get(sentenceId)).due;

  assert.ok(dueAt > start);
  assert.equal(
    (await getStudySnapshot(new Date(dueAt.getTime() - 1))).dueCount,
    99,
  );
  assert.equal((await getStudySnapshot(dueAt)).dueCount, 100);
  assert.equal(
    (await getStudySnapshot(new Date(dueAt.getTime() + 14 * 24 * 60 * 60 * 1000))).dueCount,
    100,
  );
});

test("FSRS due times remain consistent across timezone offsets and a DST transition", async () => {
  const start = new Date("2026-03-08T01:55:00-08:00");
  await resetStudyData(start);

  const session = await startSession("lesson", 1, start, () => 0);
  const sentenceId = session.questionIds[0];
  await answerQuestion(session.id, sentenceId, Rating.Good, start);
  const dueAt = (await studyDb.cards.get(sentenceId)).due;

  assert.equal(dueAt.toISOString(), "2026-03-08T10:05:00.000Z");

  const beforeUtc = new Date("2026-03-08T10:04:59.000Z");
  const beforeLocal = new Date("2026-03-08T03:04:59-07:00");
  const dueLocal = new Date("2026-03-08T17:05:00+07:00");
  assert.equal(beforeUtc.getTime(), beforeLocal.getTime());
  assert.equal((await getStudySnapshot(beforeUtc)).dueCount, 99);
  assert.equal((await getStudySnapshot(beforeLocal)).dueCount, 99);
  assert.equal((await getStudySnapshot(dueAt)).dueCount, 100);
  assert.equal((await getStudySnapshot(dueLocal)).dueCount, 100);
});

test("overdue reviews remain available after 1, 3, and 14 day breaks", async () => {
  const start = new Date("2026-01-01T00:00:00.000Z");
  const oneDay = 24 * 60 * 60 * 1000;

  for (const breakDays of [1, 3, 14]) {
    await resetStudyData(start);
    let lessonSession = await startSession("lesson", 1, start, () => 0);
    const sentenceId = lessonSession.questionIds[0];

    for (const questionId of lessonSession.questionIds) {
      lessonSession = await answerQuestion(
        lessonSession.id,
        questionId,
        Rating.Good,
        start,
      );
    }

    const cardBeforeBreak = await studyDb.cards.get(sentenceId);
    const returnAt = new Date(start.getTime() + breakDays * oneDay);
    assert.ok(cardBeforeBreak.due <= returnAt, `${breakDays}-day break`);

    await studyDb.cards.clear();
    await studyDb.cards.put(cardBeforeBreak);
    assert.equal((await getStudySnapshot(returnAt)).dueCount, 1);

    const reviewSession = await startSession("review", null, returnAt, () => 0);
    assert.deepEqual(reviewSession.questionIds, [sentenceId]);
    const reviewedSession = await answerQuestion(
      reviewSession.id,
      sentenceId,
      Rating.Good,
      returnAt,
    );
    const cardAfterBreak = await studyDb.cards.get(sentenceId);

    assert.equal(reviewedSession.status, "completed");
    assert.equal(cardAfterBreak.lastReviewedAt.getTime(), returnAt.getTime());
    assert.equal(cardAfterBreak.fsrs.reps, cardBeforeBreak.fsrs.reps + 1);
  }
});
