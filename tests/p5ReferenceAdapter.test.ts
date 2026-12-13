import { test, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createP5References } from "../src/features/p5/referenceAdapter.js";

const handover = JSON.parse(
  readFileSync(join(process.cwd(), "content", "references", "all-50-references.json"), "utf8"),
);
const references = createP5References(handover.references);

test("P5 adapts all 50 real References and their guides to speaking and roleplay flows", () => {
  expect(references.length).toBe(50);
  expect(references.map((reference) => reference.lesson)).toEqual(
    Array.from({ length: 50 }, (_v, i) => i + 1),
  );

  for (const reference of references) {
    expect(reference.id.startsWith("REF-L")).toBe(true);
    expect(["dialogue", "model_phrase"].includes(reference.ref_type)).toBe(true);
    expect(reference.script[0].kana).toBe(reference.script[0].furigana);
    expect(reference.roleplay.turns.length > 0).toBe(true);
    expect(reference.freeTalk.levels.length).toBe(4);
    expect(reference.guide.what_to_learn).toBeTruthy();
    expect(reference.guide.how_to_communicate).toBeTruthy();
    expect(reference.guide.tips).toBeTruthy();
  }
});

test("P5 refuses missing, duplicate, or malformed Reference records", () => {
  expect(() =>
    createP5References(handover.references.slice(0, 49)),
  ).toThrow(/one real Reference/);

  const duplicateLesson = handover.references.map((reference) => ({ ...reference }));
  duplicateLesson[1].lesson = duplicateLesson[0].lesson;
  expect(() => createP5References(duplicateLesson)).toThrow(/Duplicate or out-of-range/);

  const missingReading = handover.references.map((reference) => ({
    ...reference,
    script: reference.script.map((turn) => ({ ...turn })),
  }));
  delete missingReading[0].script[0].furigana;
  expect(() => createP5References(missingReading)).toThrow(/Invalid Reference turn/);
});
