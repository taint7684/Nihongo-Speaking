import { existsSync } from "node:fs";
import { components, coverage } from "../src/lib/lot.js";
import { readLesson, loadCourse } from "./course-data.js";
import { verified, pathFor, data } from "./lot-state.js";
import { execFileSync } from "node:child_process";
const frames = data("config/curriculum.json"),
  seen = new Map(),
  issues = [];
const rows = Array.from({ length: 50 }, (_, i) => {
  const lesson = i + 1,
    files = components.filter((k) => existsSync(pathFor(lesson, k))).length;
  try {
    if (files !== components.length) throw Error("Thiếu tệp");
    const signature = JSON.stringify(
      data(pathFor(lesson, "reflex")).map((c) => c.ja),
    );
    if (seen.has(signature))
      throw Error("Trùng bộ câu bài " + seen.get(signature));
    seen.set(signature, lesson);
    const row = readLesson(frames[i]);
    return { lesson, files, cards: row.reflex.length };
  } catch (e) {
    issues.push({ lesson, reason: e.message });
    return { lesson, files, cards: 0 };
  }
});
const status = coverage(
  rows,
  Array.from({ length: 10 }, (_, i) => verified(i + 1)),
);
console.log(status);
console.log(
  "Đang dùng",
  loadCourse().length,
  "bài. Chưa đủ điều kiện",
  issues.length,
  "bài.",
);
if (process.argv.includes("--details")) console.table(issues);
if (status.complete)
  execFileSync(process.execPath, ["scripts/validate-lot.js", "10"], {
    stdio: "inherit",
  });
else if (process.argv.includes("--final")) process.exitCode = 1;
