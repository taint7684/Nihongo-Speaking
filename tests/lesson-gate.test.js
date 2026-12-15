// @vitest-environment node
import { expect, test } from "vitest";
import { lessonGate } from "../src/lib/lesson-gate.js";
const lesson = {
  lesson: 5,
  canDo: Array.from({ length: 5 }, (_, i) => ({ id: "L5-" + (i + 1) })),
};
const day = 86400000;
function run(ts = 100, amount = 4) {
  const events = [];
  for (let i = 1; i <= amount; i++) {
    const recordingId = "clip" + ts + "-" + i,
      canDoId = "L5-" + i;
    events.push({
      type: "speaking_attempt",
      ts,
      payload: {
        lesson: 5,
        recordingId,
        taskType: "reflex",
        canDoId,
        onsetMs: 900,
        courseVersion: 3,
      },
    });
    events.push({
      type: "can_do_confirmed",
      ts: ts + 1,
      payload: {
        actor: "self",
        lessonId: 5,
        recordingId,
        canDoId,
        selfConfirmed: true,
      },
    });
  }
  events.push({
    type: "roleplay_attempt",
    ts: ts + 2,
    payload: {
      courseVersion: 3,
      scriptId: "v3-L5T3",
      tier: 3,
      hintsUsed: 0,
      goalDone: true,
    },
  });
  const ids = Array.from(
    { length: 10 },
    (_, i) => "R-" + String(81 + i).padStart(4, "0"),
  );
  events.push({
    type: "reflex_check",
    ts: ts + 3,
    payload: {
      courseVersion: 3,
      kind: 10,
      ids,
      results: ids.map((id, i) => ({
        id,
        ok: i < 8,
        latencyMs: 1200,
        selfConfirmed: true,
      })),
      passed: true,
    },
  });
  return events;
}
test("Cần đúng bản ghi và người học xác nhận, AI không thể xác nhận", () => {
  expect(lessonGate(lesson, run().slice(0, 1)).done).toBe(0);
  for (const mutation of [
    (a) => (a[0].payload.onsetMs = null),
    (a) => (a[0].payload.onsetMs = 5001),
    (a) => (a[1].payload.recordingId = "other"),
    (a) => (a[1].payload.actor = "ai"),
    (a) => (a[1].payload.canDoId = "L5-4"),
    (a) => (a[0].payload.taskType = "free-talk"),
  ]) {
    const events = run();
    mutation(events);
    expect(lessonGate(lesson, events).state).toBe("Đang học");
  }
});
test("80% và tầng 3 không phao và 8/10 đúng bài. Chắc chỉ sau kiểm lại đủ 7 ngày", () => {
  const first = run();
  expect(lessonGate(lesson, [...first, ...run(day), ...run(8 * day).slice(0, 1)]).state).toBe("Đã qua");
  expect(lessonGate(lesson, first).state).toBe("Đã qua");
  expect(lessonGate(lesson, [...first, ...run(6 * day)]).state).toBe("Đã qua");
  expect(lessonGate(lesson, [...first, ...run(100 + 7 * day)]).state).toBe(
    "Chắc",
  );
  expect(lessonGate(lesson, [...first, ...run(8 * day).slice(-1)]).state).toBe(
    "Đã qua",
  );
  for (const mutation of [
    (a) => (a.at(-2).payload.hintsUsed = 1),
    (a) => (a.at(-1).payload.results[0].ok = false),
    (a) => (a.at(-1).payload.ids[0] = "R-0001"),
    (a) => (a.at(-1).payload.results[0].latencyMs = 99999),
  ]) {
    const events = run();
    mutation(events);
    expect(lessonGate(lesson, events).state).toBe("Đang học");
  }
});
