import { test, expect } from "vitest";
import { comparison, evidence, listenerSheet } from "../src/lib/evidence";
test("N4 scaled score checks total and both sections only", () => {
  expect(comparison("N4", 71, 19)).toBe(true);
  expect(comparison("N4", 72, 18)).toBe(false);
  expect(comparison("N4", 37, 60)).toBe(false);
  expect(comparison("N4", 38, 51)).toBe(false);
  expect(comparison("N5", 61, 19)).toBe(true);
  for (const a of [null, undefined, "", 121, 35.5, -1])
    expect(comparison("N4", a, 55)).toBeNull();
});
test("only human evidence, scoped by level, latest decision wins", () => {
  const entry = (type, gate, confirmed = true) => ({
    type,
    payload: { level: "N4", gate, confirmed, note: "Test", actor: "learner" },
  });
  const events = [
    entry("speaking_attempt", "talk"),
    entry("gate_evidence", "listener"),
    entry("gate_evidence", "work"),
  ];
  expect(Object.keys(evidence(events, "N4"))).toEqual(["work"]);
  expect(evidence(events, "N5")).toEqual({});
  expect(
    evidence([...events, entry("gate_evidence", "work", false)], "N4").work
      .confirmed,
  ).toBe(false);
  expect(listenerSheet("N4")).toContain("Mức lịch sự");
  expect(listenerSheet("N4")).toContain("6.");
});
