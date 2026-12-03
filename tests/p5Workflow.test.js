import "fake-indexeddb/auto";
import assert from "node:assert/strict";
import test from "node:test";
import {
  getAllLessonWorkflows,
  getLessonWorkflow,
  isStepFiveComplete,
  isStepFourComplete,
  markRoleplayComplete,
  markSpeakingLevelComplete,
  p5Db,
} from "../src/features/p5/workflowStore.js";

test("P5 roleplay and four speaking levels persist independently for each lesson", async () => {
  await p5Db.delete();
  await p5Db.open();

  const initial = await getLessonWorkflow(1);
  assert.equal(isStepFourComplete(initial), false);
  assert.equal(isStepFiveComplete(initial), false);
  assert.deepEqual(initial.completedSpeakingLevels, []);
  assert.equal((await getAllLessonWorkflows()).length, 50);

  let updated = await markSpeakingLevelComplete(1, 2);
  updated = await markSpeakingLevelComplete(1, 2);
  assert.deepEqual(updated.completedSpeakingLevels, [2]);
  assert.equal(isStepFiveComplete(updated), false);

  updated = await markRoleplayComplete(1);
  assert.equal(isStepFourComplete(updated), true);
  for (const level of [1, 3, 4]) {
    updated = await markSpeakingLevelComplete(1, level);
  }
  assert.equal(isStepFiveComplete(updated), true);

  const otherLesson = await getLessonWorkflow(2);
  assert.equal(isStepFourComplete(otherLesson), false);
  assert.deepEqual(otherLesson.completedSpeakingLevels, []);
  assert.equal(isStepFourComplete(await getLessonWorkflow(1)), true);

  await assert.rejects(markRoleplayComplete(51), /Unknown P5 lesson/);
  await assert.rejects(markSpeakingLevelComplete(1, 5), /Unknown free-talk level/);
});
