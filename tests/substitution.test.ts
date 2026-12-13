import "fake-indexeddb/auto";
import { test, expect } from "vitest";
import { sentences } from "../src/data/curriculum.js";
import { createSubstitutionQuestions } from "../src/data/substitution.js";
import {
  getLessonWorkflow,
  markSubstitutionComplete,
  p5Db,
} from "../src/features/p5/workflowStore.js";

test("each lesson has ten distinct substitution prompts within its own grammar", () => {
  for (let lesson = 1; lesson <= 50; lesson += 1) {
    const questions = createSubstitutionQuestions(
      sentences.filter((sentence) => sentence.lesson === lesson),
    );
    expect(questions.length).toBe(10);
    expect(new Set(questions.map(({ answer }) => answer.id)).size).toBe(10);
    for (const { model, answer, prefix, suffix } of questions) {
      expect(model.lesson).toBe(lesson);
      expect(answer.lesson).toBe(lesson);
      expect(model.grammar.some((tag) => answer.grammar.includes(tag))).toBe(true);
      expect(prefix + suffix).toBeGreaterThanOrEqual(3);
      expect(model.ja).not.toBe(answer.ja);
    }
  }
});

test("only 8/10 or higher persists a completed substitution step", async () => {
  await p5Db.delete();
  await p5Db.open();

  await expect(markSubstitutionComplete(25, 7)).rejects.toThrow(/at least 8/);
  expect((await getLessonWorkflow(25)).substitutionCompletedAt).toBeNull();
  const first = await markSubstitutionComplete(25, 8);
  const later = await markSubstitutionComplete(25, 10);
  expect(first.substitutionCompletedAt).toBeInstanceOf(Date);
  expect(later.substitutionCompletedAt).toEqual(first.substitutionCompletedAt);
});
