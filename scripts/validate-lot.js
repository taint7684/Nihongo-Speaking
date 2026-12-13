import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { z } from "zod";
const read = (path) => JSON.parse(readFileSync(path + ".json", "utf8"));
import { toHiragana } from "wanakana";
const str = z.string().min(1);
const frame = z.object({
  lesson: z.number(),
  source: str,
  register: str,
  goal: str,
  canDo: z
    .array(z.object({ action: str, task: str, evidence: str }))
    .min(5)
    .max(8),
  functions: z.array(str),
  requires: z.array(z.number()),
  unlocks: z.array(z.number()),
  introduces: z.array(str),
  recycles: z.array(str),
  bridgeIn: str,
  bridgeOut: str,
});
const plan = z.array(frame).length(50).parse(read("config/curriculum"));
import { verified, prefix, pathFor, fingerprints } from "./lot-state.js";
export const batch = Number(process.argv[2] || 1);
assert(Number.isInteger(batch) && batch >= 1 && batch <= 10);
for (let n = 1; n < batch; n++)
  assert(verified(n), "Chờ duyệt và khóa Lô " + n);
const seen = new Set(["L0"]),
  ids = new Set(["L0", "L0-repair"]),
  hash = createHash("sha256");
for (const [i, d] of plan.entries()) {
  assert.equal(d.lesson, i + 1);
  assert(
    d.requires.every(
      (n) => n > 0 && n < d.lesson && plan[n - 1].unlocks.includes(d.lesson),
    ),
  );
  assert(
    d.unlocks.every(
      (n) => n > d.lesson && plan[n - 1]?.requires.includes(d.lesson),
    ),
  );
  if (i) assert.equal(plan[i - 1].bridgeOut, d.bridgeIn);
  assert(d.recycles.every((r) => seen.has(r)));
  for (const k of d.introduces) {
    assert(!seen.has(k));
    seen.add(k);
    assert(plan.slice(i + 1).filter((x) => x.recycles.includes(k)).length >= 2);
  }
  if (i >= batch * 5) continue;
  const file = (k) => JSON.parse(readFileSync(pathFor(d.lesson, k), "utf8"));
  const turn = z.object({
    ja: str,
    kana: str,
    vi: str,
    tokens: z.array(str).min(1),
    intent: str,
  });
  const cards = z
    .array(
      turn.extend({
        id: str,
        group: z.enum(["A", "B", "C"]),
        cue: str,
        variants: z.array(str).min(1),
        nativeNote: str,
        freqTier: z.number().int().positive(),
        audio: str,
        review_status: z.enum(["draft", "approved"]),
        lesson: z.literal(d.lesson),
      }),
    )
    .length(20)
    .parse(file("reflex"));
  if (i >= (batch - 1) * 5) hash.update(JSON.stringify(file("reflex")));
  assert.equal(new Set(cards.map((c) => c.ja)).size, 20);
  for (const [j, c] of cards.entries()) {
    assert.equal(c.id, "R-" + String(i * 20 + j + 1).padStart(4, "0"));
    assert.equal(c.group, j < 9 ? "A" : j < 17 ? "B" : "C");
    assert.equal(c.tokens.join(""), c.ja);
    if (!/[一-龯]/u.test(c.ja)) assert.equal(toHiragana(c.ja), c.kana);
    assert(c.ja.length <= 100);
    assert(!/[一-龯]/u.test(c.kana));
  }
  for (const w of z
    .array(turn.extend({ id: str, example: str, audio: str }))
    .min(8)
    .parse(file("vocab"))) {
    assert.equal(w.tokens.join(""), w.ja);
    if (!/[一-龯]/u.test(w.ja)) assert.equal(toHiragana(w.ja), w.kana);
  }
  z.array(
    z.object({
      label: str,
      target: str,
      trap: str,
      use: str,
      exercise: str,
      examples: z.array(str).min(6),
    }),
  )
    .length(read("config/curriculum")[i].grammar.length)
    .parse(file("grammar"));
  for (const g of file("grammar")) {
    assert(new Set(g.examples).size >= 6);
    assert(g.examples.every((e) => e.includes(g.target)));
  }
  z.object({ text: str, question: str, answer: str }).parse(file("reading"));
  z.object({ tasks: z.array(str).length(4) }).parse(file("pictures"));
  z.array(
    z.object({
      prompt: str,
      easy: str,
      natural: str,
      why: z.array(str).min(2),
    }),
  )
    .length(5)
    .parse(file("speaking"));
  assert.equal(new Set(file("speaking").map((t) => t.id)).size, 5);
  assert(
    file("speaking").every(
      (t) =>
        t.easy !== t.natural &&
        t.prompt &&
        ["draft", "approved"].includes(t.review_status),
    ),
  );
  const node = z.object({
    target: str,
    partner: str,
    expects: z.array(str).min(1),
    hints: z.array(str).length(3),
    onMiss: str,
  });
  z.object({
    D1: z.array(turn).min(3).max(8),
    D2: z.array(node),
    D3: z.object({ from: z.literal(20) }),
    D4: z.array(node),
  }).parse(file("dialogues"));
  for (const [index, r] of z
    .array(
      z.object({
        tier: z.number(),
        nodes: z.array(node).min(4),
        incidents: z.array(node).min(2),
      }),
    )
    .length(3)
    .parse(file("roleplays"))
    .entries()) {
    assert.equal(r.tier, index + 1);
    for (const incident of r.tier === 3 ? r.incidents : [null]) {
      const nodes = incident ? [...r.nodes, incident] : r.nodes;
      assert(
        nodes.every(
          (t) => ids.has(t.target) || cards.some((c) => c.id === t.target),
        ),
      );
      assert(
        nodes.filter((t) => ids.has(t.target)).length / nodes.length >= 0.3,
      );
    }
  }
  cards.forEach((c) => ids.add(c.id));
}
const sha = hash.digest("hex");
const lock = prefix(batch) + ".sha256",
  draft = prefix(batch) + ".draft.sha256";
if (existsSync(lock)) {
  assert.equal(sha, readFileSync(lock, "utf8").trim(), "Sai SHA đã lưu");
  if (existsSync(prefix(batch) + ".approval.json"))
    assert(verified(batch), "Biên bản sai hoặc không khớp nội dung");
  else
    console.log(
      "SHA trùng khớp, thiếu biên bản. Chưa được duyệt. Không mở lô sau.",
    );
} else if (existsSync(draft))
  assert.equal(sha, readFileSync(draft, "utf8").trim());
assert.equal(sha, fingerprints(batch).sha256);
console.log(
  "50 frames · Lô",
  batch,
  "· 100 cards · roleplays ≥30% · SHA-256",
  sha,
);
