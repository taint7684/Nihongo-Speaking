import { test, expect } from "vitest";
import {
  milestones,
  match,
  mix,
  master,
  conjugate,
  table,
  parseFeedback,
} from "../src/lib/course";
import { grade } from "../src/lib/events";
test("milestones", () => {
  const known = Array.from({ length: 50 }, (_, i) => "R-" + i);
  let log = known.slice(0, 10).map((id) => ({ id, known: true }));
  expect(milestones(log).notify).toBe(true);
  log.push({ later: 10 });
  expect(milestones(log)).toMatchObject({ notify: false, kind: 10 });
  const results = known.slice(0, 10).map((id, i) => ({ id, ok: i < 8 }));
  log.push({ kind: 10, ids: known.slice(0, 10), results });
  expect(milestones(log).checked.size).toBe(8);
  log.push(...known.map((id) => ({ id, known: true })));
  expect(milestones(log).kind).toBe(50);
  for (let i = 1; i <= 5; i++) {
    log.push({
      kind: 50,
      ids: known,
      results: known.slice(0, i * 10).map((id) => ({ id, ok: true })),
    });
    expect(milestones(log).results.length).toBe(i === 5 ? 0 : i * 10);
  }
  expect(milestones(log).checked.size).toBe(50);
});
test("timing", () => {
  expect(grade({ lesson: 1, latencyMs: 0, fluent: true })).toBe(4);
  expect(grade({ lesson: 1, latencyMs: 1, lifeline: true })).toBe(1);
});
test("speaking", () => {
  expect(match("リン です！", ["りんです"])).toBe(true);
  expect(match("", ["はい"])).toBe(false);
});
test("forms", () => {
  for (const [word, g, ...forms] of table)
    expect(conjugate(word, g)).toEqual(forms);
});
test("mastery", () => {
  let s;
  for (const day of [1, 1, 1, 2, 2, 9])
    s = master(s, { day, correct: true, speech: true, mixed: true });
  expect(s.level).toBe(5);
  expect(master(s, { day: 10, correct: false }).level).toBe(4);
  expect(
    mix("a", ["b"], 10).filter((x) => x === "b").length,
  ).toBeGreaterThanOrEqual(3);
});
test("feedback", () => {
  expect(parseFeedback("oops")).toBeNull();
  expect(
    parseFeedback('text {"corrected_text":"はい",} end')?.corrected_text,
  ).toBe("はい");
});

test("nhắc lại ở nhóm mới sau khi để sau", () => {
  const log = Array.from({ length: 10 }, (_, i) => ({
    known: true,
    id: "c" + i,
  }));
  log.push({ later: 10 });
  expect(milestones(log).notify).toBe(false);
  log.push(
    ...Array.from({ length: 10 }, (_, i) => ({ known: true, id: "d" + i })),
  );
  expect(milestones(log).notify).toBe(true);
  expect(milestones([...log, { later: 10 }]).notify).toBe(false);
});
