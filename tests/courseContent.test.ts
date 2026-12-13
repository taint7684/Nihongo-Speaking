import { test, expect } from "vitest";
import { lessonCatalog, references, sentences } from "../src/data/courseContent.js";
import { kanaRows, nasalKana, pitchExamples, soundLessons, voicedKanaRows, yoonKana } from "../src/data/phonetics.js";

test("P2 content contains 20 schema-complete sentences for each of lessons 1–5", () => {
  expect(sentences.length).toBe(100);
  expect(new Set(sentences.map((sentence) => sentence.id)).size).toBe(100);

  for (const lesson of lessonCatalog.filter((item) => item.lesson > 0)) {
    const lessonSentences = sentences.filter((sentence) => sentence.lesson === lesson.lesson);
    expect(lessonSentences.length).toBe(20);
    for (const sentence of lessonSentences) {
      expect(sentence.ja).toBeTruthy();
      expect(sentence.kana).toBeTruthy();
      expect(sentence.vi).toBeTruthy();
      expect(sentence.situation_ja).toBeTruthy();
      expect(Array.isArray(sentence.grammar)).toBe(true);
      expect(Array.isArray(sentence.chunks)).toBe(true);
      expect(sentence.audio).toEqual({ url: "", kind: "voicevox" });
      expect(sentence.review_status).toBe("draft");
    }
  }
});

test("P2 contains one original reference and complete communication guide per lesson", () => {
  expect(references.length).toBe(5);
  expect(references.map((reference) => reference.lesson)).toEqual([1, 2, 3, 4, 5]);

  for (const reference of references) {
    expect(reference.ref_type).toBe("dialogue");
    expect(reference.script.length).toBeGreaterThanOrEqual(4);
    expect(reference.script.length).toBeLessThanOrEqual(8);
    expect(reference.guide.what_to_learn).toBeTruthy();
    expect(reference.guide.how_to_communicate).toBeTruthy();
    expect(reference.guide.tips).toBeTruthy();
    expect(Array.isArray(reference.target_grammar)).toBe(true);
    expect(reference.review_status).toBe("draft");
  }
});

test("Lesson 0 covers both kana sets and every required sound topic", () => {
  const countKana = (rows, script) =>
    rows.reduce((count, row) => count + (row[script] ?? []).filter(Boolean).length, 0);

  expect(countKana(kanaRows, "hiragana") + 1).toBe(46);
  expect(countKana(kanaRows, "katakana") + 1).toBe(46);
  expect(nasalKana.hiragana && nasalKana.katakana).toBeTruthy();
  expect(countKana(voicedKanaRows, "hiragana")).toBe(25);
  expect(countKana(voicedKanaRows, "katakana")).toBe(25);
  expect(yoonKana.flat().length).toBe(33);
  expect(soundLessons.map((lesson) => lesson.id)).toEqual([
    "long-vowels",
    "small-tsu",
    "moraic-n",
    "yoon",
  ]);
  expect(pitchExamples.length).toBeGreaterThanOrEqual(2);
});
