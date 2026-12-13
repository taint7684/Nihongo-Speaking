import assert from "node:assert/strict";
import { resolve } from "node:path";
import { existsSync, readFileSync } from "node:fs";
import { components, ordinal } from "../src/lib/lot.js";
import { pathFor, verified, data, prefix, fingerprints } from "./lot-state.js";

// Read only. Never generate a new batch over an existing lesson.
export function checkLesson(l) {
  const n = l.lesson;
  assert(
    l.reflex.length === 20 && l.speaking.length === 5,
    "Số thẻ hoặc nhiệm vụ không đúng ở bài " + n,
  );
  l.reflex.forEach((c, i) => {
    assert.equal(c.id, ordinal(n, i + 1));
    assert.equal(c.lesson, n);
    assert.equal(c.group, i < 9 ? "A" : i < 17 ? "B" : "C");
  });
  assert(
    l.reading.answer?.trim() &&
      l.reading.text?.trim() &&
      l.reading.question?.trim(),
    "Thiếu bài đọc hoặc đáp án",
  );
  assert(
    l.grammar.length &&
      l.grammar.every(
        (g) =>
          g.target &&
          g.examples.length >= 6 &&
          g.examples.every(
            (ex) => ex.includes(g.target) && !/^例文\d/.test(ex),
          ),
      ),
    "Ví dụ lệch điểm ngữ pháp",
  );
  assert(
    l.roleplays.length === 3 && l.dialogues.D1.length && l.vocab.length >= 8,
  );
  return l;
}
export function readLesson(frame) {
  return checkLesson({
    ...frame,
    ...Object.fromEntries(
      components.map((k) => [k, data(pathFor(frame.lesson, k))]),
    ),
  });
}
export function loadCourse() {
  const frames = data("config/curriculum.json"),
    result = [],
    seen = new Set();
  for (let n = 1; n <= 10; n++) {
    // The first draft is the local review pilot. Later batches must be signed off.
    const lock = prefix(n) + ".sha256";
    if (n > 1 && !existsSync(lock)) break;
    if (n > 1 || (existsSync(prefix(n) + ".approval.json") && existsSync(lock)))
      assert(verified(n), "Biên bản không khớp Lô " + n);
    else {
      const path = existsSync(lock) ? lock : prefix(n) + ".draft.sha256";
      assert.equal(fingerprints(n).sha256, readFileSync(path, "utf8").trim());
    }
    for (const frame of frames.slice(n * 5 - 5, n * 5)) {
      assert.equal(frame.lesson, result.length + 1);
      const l = readLesson(frame);
      const signature = JSON.stringify(l.reflex.map((c) => c.ja));
      assert(!seen.has(signature), "Trùng bộ phản xạ");
      seen.add(signature);
      result.push(l);
    }
    if (!verified(n)) break;
  }
  return result;
}
export function coursePlugin() {
  const id = "virtual:nihongo-course";
  return {
    name: "nihongo-course",
    resolveId(key) {
      if (key === id) return "\0" + id;
    },
    load(key) {
      if (key !== "\0" + id) return;
      const lessons = loadCourse();
      this.addWatchFile(resolve("config/curriculum.json"));
      for (const l of lessons)
        for (const k of components)
          this.addWatchFile(resolve(pathFor(l.lesson, k)));
      return "export default " + JSON.stringify(lessons);
    },
  };
}
