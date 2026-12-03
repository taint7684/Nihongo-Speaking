import "fake-indexeddb/auto";
import assert from "node:assert/strict";
import test from "node:test";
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

async function resetStudyData(now) {
  await studyDb.delete();
  await studyDb.open();
  await initializeStudyData(now);
}

test("sync merges two devices idempotently without losing reviews or lesson progress", async () => {
  const start = new Date("2026-02-01T10:00:00.000Z");
  await resetStudyData(start);

  let deviceASession = await startSession("lesson", 1, start, () => 0);
  for (let index = 0; index < deviceASession.questionIds.length; index += 1) {
    deviceASession = await answerQuestion(
      deviceASession.id,
      deviceASession.questionIds[index],
      index < 8 ? Rating.Good : Rating.Again,
      start,
    );
  }
  assert.equal(deviceASession.outcome.lessonStatus, "passed");
  const cloudRecords = await buildSyncRecords("learner-1", "device-a");

  const secondDeviceReview = new Date(start.getTime() + 60_000);
  await resetStudyData(secondDeviceReview);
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
  assert.equal(firstMerge.importedSessions, 1);
  assert.equal((await studyDb.sessions.toArray()).length, 2);
  assert.equal((await studyDb.lessons.get(1)).status, "passed");
  assert.equal(
    (await studyDb.cards.get(reviewedSentence)).lastReviewedAt.toISOString(),
    secondDeviceReview.toISOString(),
  );

  const repeatedMerge = await mergeSyncRecords(cloudRecords, {
    userId: "learner-1",
    deviceId: "device-b",
  });
  assert.equal(repeatedMerge.importedSessions, 0);
  assert.equal((await studyDb.sessions.toArray()).length, 2);
  await assert.rejects(
    assertSyncAccount("different-learner"),
    /linked to another|liên kết với tài khoản khác/,
  );
  await assert.rejects(
    mergeSyncRecords(cloudRecords, {
      userId: "different-learner",
      deviceId: "device-b",
    }),
    /liên kết với tài khoản khác/,
  );
});
