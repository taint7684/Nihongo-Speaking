import { readFileSync, readdirSync, existsSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import {
  validateFrames,
  validateBatch,
  checkProgression,
} from "./validate-v3.js";
import { pictureSets } from "../src/app/picture-sets.js";
const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const frames = read("config/v3/curriculum.json");
validateFrames(frames);
const total = {
  frames: frames.length,
  approved: 0,
  lockedLots: 0,
  reviewPackets: 0,
};
function count(v) {
  if (!v || typeof v !== "object") return;
  if (v.review_status === "approved") total.approved++;
  for (const item of Object.values(v)) count(item);
}
const lessons = readdirSync("content/v3")
  .filter((f) => /^lot-\d\d\.json$/.test(f))
  .sort()
  .flatMap((file, i) => {
    const p = "content/v3/" + file,
      batch = read(p),
      id = file.slice(4, 6);
    validateBatch(frames, batch, i + 1);
    count(batch);
    if (existsSync("audit/v3/REVIEW-" + id + ".md")) total.reviewPackets++;
    const lock = p.replace(".json", ".sha256");
    if (
      existsSync(lock) &&
      readFileSync(lock, "utf8").trim().split(/\s/)[0] ===
        createHash("sha256").update(readFileSync(p)).digest("hex")
    )
      total.lockedLots++;
    return batch;
  });
const index = read("src/data/speaking-audio.json");
const details = lessons.map((l) => ({
  lesson: l.lesson,
  groups: ["A", "B", "C"].map(
    (g) => l.reflex.filter((c) => c.group === g).length,
  ),
  dialogues: ["D1", "D2", "D3", "D4"].filter((k) => l.dialogues[k]?.length),
  tiers: l.roleplays.length,
  patterns: l.patternCards.length,
  models: l.speaking.filter((s) => s.easy && s.natural).length,
  shadow: l.shadowing.length,
  pictureTasks: l.pictures.tasks.length,
  status: l.review_status,
  mp3Prompts: l.speaking.filter((s) => index[s.prompt]).length,
}));
const every = (fn) => details.filter(fn).length;
Object.assign(total, {
  lessons: lessons.length,
  reflex: checkProgression(lessons),
  split: every((d) => d.groups.join() === "9,8,3"),
  allFour: every((d) => d.dialogues.length === 4),
  allRequired: every((d) => d.dialogues.length === (d.lesson < 20 ? 3 : 4)),
  roleplays: every((d) => d.tiers === 3),
  patterns: every((d) => d.patterns >= 3),
  pairedModels: every((d) => d.models >= 3),
  topics: details.reduce((a, d) => a + d.models, 0),
  shadow: every((d) => d.shadow >= 2),
  pictureTasks: every((d) => d.pictureTasks === 4),
  extraSvgScenes: pictureSets.length,
  mp3: Object.keys(index).length,
});
console.log(total);
writeFileSync(
  "audit/v3/inventory.json",
  JSON.stringify({ total, details }, null, 2) + "\n",
);
