// @vitest-environment node
import { expect, test } from "vitest";
import { loadCourse, checkLesson } from "../scripts/course-data";
import { validDecision, fingerprints } from "../scripts/lot-state";
test("chỉ mở từng lô đã kiểm, thẻ bài 6 không thể chiếm mã bài 1", () => {
  const lessons = loadCourse();
  expect(lessons.length % 5).toBe(0);
  expect(lessons.length).toBeGreaterThanOrEqual(5);
  const invalid = structuredClone(lessons[0]);
  invalid.lesson = 6;
  expect(() => checkLesson(invalid)).toThrow();
  const ids = lessons.flatMap((l) => l.reflex.map((r) => r.id));
  expect(new Set(ids).size).toBe(ids.length);
});
test("thiếu đáp án hoặc ví dụ lệch mục tiêu phải bị chặn", () => {
  const lesson = structuredClone(loadCourse()[0]);
  delete lesson.reading.answer;
  expect(() => checkLesson(lesson)).toThrow();
  const other = structuredClone(loadCourse()[0]);
  other.grammar[0].examples[0] = "例文1。";
  expect(() => checkLesson(other)).toThrow();
});
test("mã khớp không thay cho hai quyết định", () => {
  const hash = fingerprints(1);
  expect(validDecision(hash, hash)).toBe(false);
});
