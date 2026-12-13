import "fake-indexeddb/auto";
import { test, expect } from "vitest";
import { Rating } from "ts-fsrs";
import { sentenceByStudyId } from "../src/data/curriculum.js";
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
  expect(firstSnapshot.totalCards).toBe(1000);
  expect(firstSnapshot.dueCount).toBe(1000);
  expect(firstSnapshot.lessonStates.length).toBe(50);

  let session = await startSession("lesson", 1, start, () => 0);
  expect(session.questionIds.length).toBe(10);
  expect(new Set(session.questionIds).size).toBe(10);
  expect((await getActiveSession())?.id).toBe(session.id);
  expect((await startSession("review", null, start))?.id).toBe(session.id);

  session = await answerQuestion(session.id, session.questionIds[0], Rating.Again, start);
  studyDb.close();
  await studyDb.open();
  session = await getActiveSession();
  expect(session.currentIndex).toBe(1);
  expect(session.answers[0].rating).toBe(Rating.Again);

  for (let index = 1; index < session.questionIds.length; index += 1) {
    session = await answerQuestion(
      session.id,
      session.questionIds[index],
      index === 1 ? Rating.Again : Rating.Good,
      start,
    );
  }
  expect(session.status).toBe("completed");
  expect(session.outcome).toEqual({
    score: 8,
    total: 10,
    passed: true,
    lessonStatus: "passed",
  });
  expect(await getActiveSession()).toBeNull();

  const passedLesson = (await getStudySnapshot(start)).lessonStates[0];
  expect(passedLesson.status).toBe("passed");
  expect(passedLesson.masteryDueAt.toISOString()).toBe("2026-01-08T00:00:00.000Z");
  expect((await getStudySnapshot(start)).dueCount).toBeLessThan(1000);

  const savedCard = await studyDb.cards.get(session.answers[2].sentenceId);
  await initializeStudyData(new Date("2026-01-02T00:00:00.000Z"));
  expect(
    (await studyDb.cards.get(savedCard.sentenceId)).fsrs,
  ).toEqual(savedCard.fsrs);

  studyDb.close();
  await studyDb.open();
  expect((await getStudySnapshot(start)).lessonStates[0].status).toBe("passed");

  const recheck = new Date("2026-01-08T00:00:00.000Z");
  session = await startSession("lesson", 1, recheck, () => 0);
  for (const sentenceId of session.questionIds) {
    session = await answerQuestion(session.id, sentenceId, Rating.Good, recheck);
  }
  expect(session.outcome.lessonStatus).toBe("mastered");
  expect((await getStudySnapshot(recheck)).lessonStates[0].status).toBe("mastered");

  session = await startSession("review", null, recheck, () => 0);
  expect(session.questionIds.length).toBeGreaterThan(0);
  expect(session.questionIds.length).toBeLessThanOrEqual(10);
  for (const sentenceId of session.questionIds) {
    const storedSentence = sentenceByStudyId.get(sentenceId);
    const storedCard = await studyDb.cards.get(sentenceId);
    expect(storedSentence).toBeTruthy();
    expect(storedCard.due <= recheck).toBe(true);
  }
});

test("due-time boundaries include cards exactly when due and keep overdue cards available", async () => {
  const start = new Date("2026-01-01T00:00:00.000Z");
  await studyDb.delete();
  await studyDb.open();
  await initializeStudyData(start);

  const session = await startSession("lesson", 1, start, () => 0);
  const sentenceId = session.questionIds[0];
  await answerQuestion(session.id, sentenceId, Rating.Good, start);
  const dueAt = (await studyDb.cards.get(sentenceId)).due;

  expect(dueAt > start).toBe(true);
  expect((await getStudySnapshot(new Date(dueAt.getTime() - 1))).dueCount).toBe(999);
  expect((await getStudySnapshot(dueAt)).dueCount).toBe(1000);
  expect(
    (await getStudySnapshot(new Date(dueAt.getTime() + 14 * 24 * 60 * 60 * 1000))).dueCount,
  ).toBe(1000);
});

test("FSRS due times remain consistent across timezone offsets and a DST transition", async () => {
  const start = new Date("2026-03-08T01:55:00-08:00");
  await studyDb.delete();
  await studyDb.open();
  await initializeStudyData(start);

  const session = await startSession("lesson", 1, start, () => 0);
  const sentenceId = session.questionIds[0];
  await answerQuestion(session.id, sentenceId, Rating.Good, start);
  const dueAt = (await studyDb.cards.get(sentenceId)).due;

  expect(dueAt.toISOString()).toBe("2026-03-08T10:05:00.000Z");

  const beforeUtc = new Date("2026-03-08T10:04:59.000Z");
  const beforeLocal = new Date("2026-03-08T03:04:59-07:00");
  const dueLocal = new Date("2026-03-08T17:05:00+07:00");
  expect(beforeUtc.getTime()).toBe(beforeLocal.getTime());
  expect((await getStudySnapshot(beforeUtc)).dueCount).toBe(999);
  expect((await getStudySnapshot(beforeLocal)).dueCount).toBe(999);
  expect((await getStudySnapshot(dueAt)).dueCount).toBe(1000);
  expect((await getStudySnapshot(dueLocal)).dueCount).toBe(1000);
});

test("overdue reviews remain available after 1, 3, and 14 day breaks", async () => {
  const start = new Date("2026-01-01T00:00:00.000Z");
  const oneDay = 24 * 60 * 60 * 1000;

  for (const breakDays of [1, 3, 14]) {
    await studyDb.delete();
    await studyDb.open();
    await initializeStudyData(start);

    let lessonSession = await startSession("lesson", 1, start, () => 0);
    const sentenceId = lessonSession.questionIds[0];

    for (const questionId of lessonSession.questionIds) {
      lessonSession = await answerQuestion(lessonSession.id, questionId, Rating.Good, start);
    }

    const cardBeforeBreak = await studyDb.cards.get(sentenceId);
    const returnAt = new Date(start.getTime() + breakDays * oneDay);
    expect(cardBeforeBreak.due <= returnAt).toBe(true);

    await studyDb.cards.clear();
    await studyDb.cards.put(cardBeforeBreak);
    expect((await getStudySnapshot(returnAt)).dueCount).toBe(1);

    const reviewSession = await startSession("review", null, returnAt, () => 0);
    expect(reviewSession.questionIds).toEqual([sentenceId]);
    const reviewedSession = await answerQuestion(
      reviewSession.id,
      sentenceId,
      Rating.Good,
      returnAt,
    );
    const cardAfterBreak = await studyDb.cards.get(sentenceId);

    expect(reviewedSession.status).toBe("completed");
    expect(cardAfterBreak.lastReviewedAt.getTime()).toBe(returnAt.getTime());
    expect(cardAfterBreak.fsrs.reps).toBe(cardBeforeBreak.fsrs.reps + 1);
  }
});
