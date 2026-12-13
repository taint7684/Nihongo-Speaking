import "fake-indexeddb/auto";
import { test, expect } from "vitest";
import { Rating } from "ts-fsrs";
import {
  assertSyncAccount,
  buildSyncRecords,
  mergeSyncRecords,
} from "../src/data/syncMerge.js";
import {
  answerQuestion,
  initializeStudyData,
  startSession,
  studyDb,
} from "../src/data/studyStore.js";

test("sync merges two devices idempotently without losing reviews or lesson progress", async () => {
  const start = new Date("2026-02-01T10:00:00.000Z");
  await studyDb.delete();
  await studyDb.open();
  await initializeStudyData(start);

  let deviceASession = await startSession("lesson", 1, start, () => 0);
  for (let index = 0; index < deviceASession.questionIds.length; index += 1) {
    deviceASession = await answerQuestion(
      deviceASession.id,
      deviceASession.questionIds[index],
      index < 8 ? Rating.Good : Rating.Again,
      start,
    );
  }
  expect(deviceASession.outcome.lessonStatus).toBe("passed");
  const cloudRecords = await buildSyncRecords("learner-1", "device-a");

  const secondDeviceReview = new Date(start.getTime() + 60_000);
  await studyDb.delete();
  await studyDb.open();
  await initializeStudyData(secondDeviceReview);
  let deviceBSession = await startSession("lesson", 1, secondDeviceReview, () => 0);
  const reviewedSentence = deviceBSession.questionIds[0];
  deviceBSession = await answerQuestion(
    deviceBSession.id,
    reviewedSentence,
    Rating.Good,
    secondDeviceReview,
  );

  const firstMerge = await mergeSyncRecords(cloudRecords, {
    userId: "learner-1",
    deviceId: "device-b",
  });
  expect(firstMerge.importedSessions).toBe(1);
  expect((await studyDb.sessions.toArray()).length).toBe(2);
  expect((await studyDb.lessons.get(1)).status).toBe("passed");
  expect(
    (await studyDb.cards.get(reviewedSentence)).lastReviewedAt.toISOString(),
  ).toBe(secondDeviceReview.toISOString());

  const repeatedMerge = await mergeSyncRecords(cloudRecords, {
    userId: "learner-1",
    deviceId: "device-b",
  });
  expect(repeatedMerge.importedSessions).toBe(0);
  expect((await studyDb.sessions.toArray()).length).toBe(2);
  await expect(assertSyncAccount("different-learner")).rejects.toThrow(
    /linked to another|liên kết với tài khoản khác/,
  );
  await expect(
    mergeSyncRecords(cloudRecords, {
      userId: "different-learner",
      deviceId: "device-b",
    }),
  ).rejects.toThrow(/liên kết với tài khoản khác/);
});
