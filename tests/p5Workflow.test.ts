import "fake-indexeddb/auto";
import { test, expect } from "vitest";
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
  expect(isStepFourComplete(initial)).toBe(false);
  expect(isStepFiveComplete(initial)).toBe(false);
  expect(initial.completedSpeakingLevels).toEqual([]);
  expect((await getAllLessonWorkflows()).length).toBe(50);

  let updated = await markSpeakingLevelComplete(1, 2);
  updated = await markSpeakingLevelComplete(1, 2);
  expect(updated.completedSpeakingLevels).toEqual([2]);
  expect(isStepFiveComplete(updated)).toBe(false);

  updated = await markRoleplayComplete(1);
  expect(isStepFourComplete(updated)).toBe(true);
  for (const level of [1, 3, 4]) {
    updated = await markSpeakingLevelComplete(1, level);
  }
  expect(isStepFiveComplete(updated)).toBe(true);

  const otherLesson = await getLessonWorkflow(2);
  expect(isStepFourComplete(otherLesson)).toBe(false);
  expect(otherLesson.completedSpeakingLevels).toEqual([]);
  expect(isStepFourComplete(await getLessonWorkflow(1))).toBe(true);

  await expect(markRoleplayComplete(51)).rejects.toThrow(/Unknown P5 lesson/);
  await expect(
    markSpeakingLevelComplete(1, 5),
  ).rejects.toThrow(/Unknown free-talk level/);
});
