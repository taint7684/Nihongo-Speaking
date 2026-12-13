import { test, expect } from "vitest";
import { timing, moraRate } from "../src/lib/voice";
test("onset and one internal gap, ignore trailing silence", () => {
  const samples = new Float32Array(11000);
  samples.fill(0.1, 500, 1500);
  samples.fill(-0.2, 5000, 5900);
  expect(timing(samples, 1000)).toEqual({ onsetMs: 500, pauses3s: 1 });
  expect(timing(new Float32Array(16000), 16000)).toBeNull();
});
test("mora estimate covers long and contracted sounds, skips unread kanji", () => {
  expect(moraRate("きょう、きって、コーヒー。", 60000)).toBe(9);
  expect(moraRate("今日", 5000)).toBeNull();
  expect(moraRate("", 0)).toBeNull();
});
