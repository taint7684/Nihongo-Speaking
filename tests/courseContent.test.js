import assert from "node:assert/strict";
import test from "node:test";
import { lessonCatalog, references, sentences } from "../src/data/courseContent.js";
import { kanaRows, nasalKana, pitchExamples, soundLessons, voicedKanaRows, yoonKana } from "../src/data/phonetics.js";

test("P2 content contains 20 schema-complete sentences for each of lessons 1–5", () => {
  assert.equal(sentences.length, 100);
  assert.equal(new Set(sentences.map((sentence) => sentence.id)).size, 100);

  for (const lesson of lessonCatalog.filter((item) => item.lesson > 0)) {
    const lessonSentences = sentences.filter((sentence) => sentence.lesson === lesson.lesson);
    assert.equal(lessonSentences.length, 20, `lesson ${lesson.lesson}`);
    for (const sentence of lessonSentences) {
      assert.ok(sentence.ja);
      assert.ok(sentence.kana);
      assert.ok(sentence.vi);
      assert.ok(sentence.situation_ja);
      assert.ok(Array.isArray(sentence.grammar));
      assert.ok(Array.isArray(sentence.chunks));
      assert.deepEqual(sentence.audio, { url: "", kind: "voicevox" });
      assert.equal(sentence.review_status, "draft");
    }
  }
});

test("P2 contains one original reference and complete communication guide per lesson", () => {
  assert.equal(references.length, 5);
  assert.deepEqual(references.map((reference) => reference.lesson), [1, 2, 3, 4, 5]);

  for (const reference of references) {
    assert.equal(reference.ref_type, "dialogue");
    assert.ok(reference.script.length >= 4 && reference.script.length <= 8);
    assert.ok(reference.guide.what_to_learn);
    assert.ok(reference.guide.how_to_communicate);
    assert.ok(reference.guide.tips);
    assert.ok(Array.isArray(reference.target_grammar));
    assert.equal(reference.review_status, "draft");
  }
});

test("Lesson 0 covers both kana sets and every required sound topic", () => {
  const countKana = (rows, script) =>
    rows.reduce((count, row) => count + row[script].filter(Boolean).length, 0);

  assert.equal(countKana(kanaRows, "hiragana") + 1, 46);
  assert.equal(countKana(kanaRows, "katakana") + 1, 46);
  assert.ok(nasalKana.hiragana && nasalKana.katakana);
  assert.equal(countKana(voicedKanaRows, "hiragana"), 25);
  assert.equal(countKana(voicedKanaRows, "katakana"), 25);
  assert.equal(yoonKana.flat().length, 33);
  assert.deepEqual(
    soundLessons.map((lesson) => lesson.id),
    ["long-vowels", "small-tsu", "moraic-n", "yoon"],
  );
  assert.ok(pitchExamples.length >= 2);
});
