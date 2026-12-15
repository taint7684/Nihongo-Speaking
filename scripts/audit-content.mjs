import { existsSync, readdirSync } from "node:fs";
import { data, pathFor, verified } from "./lot-state.js";
const rows = [],
  ids = new Set(),
  texts = new Set(),
  dialogues = new Set();
function approved(value) {
  if (!value || typeof value !== "object") return 0;
  return (
    Number(value.review_status === "approved") +
    Object.values(value).reduce((n, x) => n + approved(x), 0)
  );
}
for (let lesson = 1; lesson <= 50; lesson++) {
  const dir = pathFor(lesson, "").split(".json")[0];
  const files = existsSync(dir)
    ? readdirSync(dir).filter((f) => f.endsWith(".json"))
    : [];
  const all = Object.fromEntries(
    files.map((f) => [f.slice(0, -5), data(dir + f)]),
  );
  const {
    reflex = [],
    dialogues: d = {},
    roleplays = [],
    speaking = [],
    pictures = {},
  } = all;
  const groups = ["A", "B", "C"]
    .map((g) => reflex.filter((x) => x.group === g).length)
    .join("/");
  for (const r of reflex) {
    ids.add(r.id);
    texts.add(r.ja);
  }
  if (d.D1?.length) dialogues.add(d.D1.map((t) => t.ja).join("|"));
  const count = approved(all),
    signed = verified(Math.ceil(lesson / 5));
  rows.push({
    lesson,
    files: files.length,
    cards: reflex.length,
    groups,
    distribution: groups === "9/8/3",
    D1234: [1, 2, 3, 4].every((i) => !!d["D" + i]?.length),
    requiredDialogueKinds: (lesson<20?[1,2,4]:[1,2,3,4]).every(i=>!!d["D"+i]?.length),
    tiers: [1, 2, 3].every((t) =>
      roleplays.some((r) => r.tier === t && r.nodes?.length),
    ),
    patterns: !!all.patterns?.length,
    samples:
      speaking.filter((s) => s.prompt && s.easy && s.natural).length >= 3,
    shadowing: !!all.shadowing?.length,
    reuseD1: !!d.D1?.length,
    pictures: pictures.tasks?.length >= 4,
    approved: count,
    signedApproved: signed ? count : 0,
  });
}
const totals = {
  folders: rows.filter((r) => r.files).length,
  ids: ids.size,
  uniqueJapanese: texts.size,
  uniqueD1: dialogues.size,
};
for (const key of Object.keys(rows[0]).slice(2))
  if (key !== "groups")
    totals[key] = rows.reduce((n, r) => n + Number(r[key]), 0);
console.log(JSON.stringify(totals));
for (const row of rows) console.log(JSON.stringify(row));
