import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createP5References } from "../src/features/p5/referenceAdapter.js";

const handover = JSON.parse(
  readFileSync(new URL("../content/references/all-50-references.json", import.meta.url), "utf8"),
);
const references = createP5References(handover.references);

test("P5 adapts all 50 real References and their guides to speaking and roleplay flows", () => {
  assert.equal(references.length, 50);
  assert.deepEqual(references.map((reference) => reference.lesson), Array.from({ length: 50 }, (_v, i) => i + 1));

  for (const reference of references) {
    assert.ok(reference.id.startsWith("REF-L"));
    assert.ok(["dialogue", "model_phrase"].includes(reference.ref_type));
    assert.equal(reference.script[0].kana, reference.script[0].furigana);
    assert.equal(reference.roleplay.turns.length > 0, true);
    assert.equal(reference.freeTalk.levels.length, 4);
    assert.ok(reference.guide.what_to_learn);
    assert.ok(reference.guide.how_to_communicate);
    assert.ok(reference.guide.tips);
  }
});

test("P5 refuses missing, duplicate, or malformed Reference records", () => {
  assert.throws(() => createP5References(handover.references.slice(0, 49)), /one real Reference/);

  const duplicateLesson = handover.references.map((reference) => ({ ...reference }));
  duplicateLesson[1].lesson = duplicateLesson[0].lesson;
  assert.throws(() => createP5References(duplicateLesson), /Duplicate or out-of-range/);

  const missingReading = handover.references.map((reference) => ({
    ...reference,
    script: reference.script.map((turn) => ({ ...turn })),
  }));
  delete missingReading[0].script[0].furigana;
  assert.throws(() => createP5References(missingReading), /Invalid Reference turn/);
});
