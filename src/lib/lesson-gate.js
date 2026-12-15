import { threshold } from "./events.js";

const week = 7 * 86400000;
export function lessonGate(frame, history) {
  const n = frame.lesson,
    limit = threshold(n),
    wanted = new Set(frame.canDo.map((c) => c.id));
  const recordings = new Map(),
    latest = new Map(),
    confirmed = new Map();
  let free,
    check,
    first,
    strong = false;
  for (const { type, ts, payload: p } of history) {
    if (
      type === "speaking_attempt" &&
      p.courseVersion === 3 &&
      p.lesson === n &&
      wanted.has(p.canDoId) &&
      p.recordingId &&
      (p.taskType === "reflex" ||
        (p.taskType === "roleplay" && [2, 3].includes(p.tier)))
    ) {
      const eligible =
        Number.isFinite(p.onsetMs) &&
        p.onsetMs >= 0 &&
        p.onsetMs <= limit &&
        !p.hintsUsed;
      const record = {
        id: p.recordingId,
        key: p.canDoId,
        ts,
        eligible,
        onset: p.onsetMs,
      };
      recordings.set(record.id, record);
      latest.set(record.key, record);
    } else if (
      type === "can_do_confirmed" &&
      p.actor === "self" &&
      p.lessonId === n &&
      wanted.has(p.canDoId)
    ) {
      const clip = recordings.get(p.recordingId);
      if (!p.selfConfirmed) confirmed.delete(p.canDoId);
      else if (clip?.eligible && clip.key === p.canDoId && ts >= clip.ts)
        confirmed.set(p.canDoId, clip);
    } else if (
      type === "roleplay_attempt" &&
      p.courseVersion === 3 &&
      p.scriptId === "v3-L" + n + "T3" &&
      p.tier === 3
    ) {
      free = p.goalDone === true && p.hintsUsed === 0 ? ts : undefined;
    } else if (
      type === "reflex_check" &&
      p.courseVersion === 3 &&
      p.kind === 10 &&
      p.ids.length === 10 &&
      new Set(p.ids).size === 10 &&
      p.ids.every(
        (id) =>
          /^R-\d{4}$/.test(id) && Math.ceil(Number(id.slice(2)) / 20) === n,
      )
    ) {
      const passed =
        p.results.length === 10 &&
        p.results.filter(
          (r, i) =>
            r?.id === p.ids[i] &&
            r.ok === true &&
            r.selfConfirmed === true &&
            Number.isFinite(r.latencyMs) &&
            r.latencyMs >= 0 &&
            r.latencyMs <= limit,
        ).length >= 8;
      check = passed && p.passed ? ts : undefined;
    } else continue;
    const required = Math.ceil(wanted.size * 0.8);
    if (confirmed.size < required || free == null || check == null) {
      strong = false;
      continue;
    }
    const dates = Array.from(confirmed.values(), (c) => c.ts).sort(
      (a, b) => b - a,
    );
    const oldest = Math.min(free, check, dates[required - 1]);
    first ??= { completed: ts, started: oldest };
    if (ts >= first.completed + week && oldest >= first.started + week)
      strong = true;
  }
  const done = confirmed.size,
    passed =
      done >= Math.ceil(wanted.size * 0.8) && free != null && check != null;
  return {
    done,
    free: free != null,
    check: check != null,
    state: !passed ? "Đang học" : strong ? "Chắc" : "Đã qua",
    items: frame.canDo.map((c) => ({
      ...c,
      record: latest.get(c.id),
      status: confirmed.has(c.id)
        ? "Đã nói được"
        : latest.has(c.id)
          ? "Gần được"
          : "Chưa",
    })),
  };
}
