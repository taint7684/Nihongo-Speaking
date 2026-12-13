import { test, expect } from "vitest";
import { encodeSpeech, validSpeech } from "../src/lib/speech-pcm";
import { parseFeedback, master } from "../src/lib/course";
test("PCM mono 16 kHz bounded to 60s", () => {
  const wav = encodeSpeech(new Float32Array(960000));
  expect(validSpeech(wav)).toBe(true);
  expect(validSpeech(wav.slice(1))).toBe(false);
  expect(validSpeech(wav.slice(0, 55))).toBe(false);
  expect(() => encodeSpeech(new Float32Array(960001))).toThrow();
  wav[24] = 0;
  expect(validSpeech(wav)).toBe(false);
});
test("AI reply with short annotated errors", () => {
  const obj = {
    corrected_text: "リンです。",
    model_answers: ["リンです。", "どうも、リンです。"],
    errors: [{ span: "だ", type: "register", vi: "Lịch sự", ja: "です" }],
  };
  expect(parseFeedback(JSON.stringify(obj))).toEqual(obj);
});
test("mastery needs distinct days, speaking and delayed mixed recall", () => {
  let state;
  const answer = (day, speech = false, mixed = false) =>
    (state = master(state, { day, speech, mixed, correct: true }));
  for (let i = 0; i < 5; i++) expect(answer(1, true).level).toBe(2);
  expect(answer(2).level).toBe(3);
  expect(answer(2, true).level).toBe(4);
  expect(answer(8, true, true).level).toBe(4);
  expect(answer(9, true, true).level).toBe(5);
  expect(master(state, { day: 10, correct: false }).due).toBe(17);
});
