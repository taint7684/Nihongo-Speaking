import { z } from "zod";
import assert from "node:assert/strict";
import { toHiragana } from "wanakana";
import { readFileSync,readdirSync } from "node:fs";
export function checkProgression(lessons){
 const seen=new Set();
 for(const [i,l] of lessons.entries()){
  assert.equal(l.lesson,i+1);
  for(const c of l.reflex){
   const key=toHiragana(c.ja.normalize("NFKC")).replace(/[\p{P}\s]/gu,"");
   assert(!seen.has(key),"Câu trùng qua bài "+l.lesson+" "+key);
   seen.add(key);
  }
  if(i)for(const role of l.roleplays)for(const node of role.nodes)
   if(node.target==="L"+i)assert(lessons[i-1].reflex.some(c=>c.ja===node.expects[0]));
 }
 return seen.size;
}
import { pathToFileURL } from "node:url";
import { ordinal } from "../src/lib/lot.js";
const text = z.string().trim().min(1);
const frame = z.object({
  lesson: z.number().int(),
  goal: text,
  requires: z.array(z.number().int()),
  unlocks: z.array(z.number().int()),
  introduces: z.array(text).nonempty(),
  recycles: z.array(text),
  source: text,
  register: text,
  canDo: z
    .array(
      z.object({ id: text, action: text, evidence: z.array(text).nonempty() }),
    )
    .min(5)
    .max(8),
  keySentences: z.array(text).min(6).max(12),
});
export function validateFrames(frames) {
  z.array(frame).length(50).parse(frames);
  const known = new Set();
  frames.forEach((f, i) => {
    assert.equal(f.lesson, i + 1);
    assert.deepEqual(f.requires, i ? [i] : []);
    assert.deepEqual(f.unlocks, i < 49 ? [i + 2] : []);
    assert(f.recycles.every((x) => known.has(x)));
    assert.equal(new Set(f.canDo.map((c) => c.id)).size, f.canDo.length);
    for (const c of f.introduces) {
      known.add(c);
      assert(
        frames.slice(i + 1).filter((l) => l.recycles.includes(c)).length >=
          Math.min(2, 49 - i),
      );
    }
  });
  return frames.length;
}
const utterance = z
  .object({
    ja: text,
    kana: text,
    tokens: z.array(z.object({ ja: text, kana: text })).nonempty(),
    audio: z.object({ kind: z.literal("tts"), lang: z.literal("ja-JP") }),
    review_status: z.enum(["draft", "auto_checked"]),
  })
  .superRefine((x, ctx) => {
    if (
      x.tokens.map((t) => t.ja).join("") !== x.ja ||
      x.tokens.map((t) => t.kana).join("") !== x.kana ||
      toHiragana(x.ja) !== x.kana ||
      /[一-龯]/u.test(x.kana)
    )
      ctx.addIssue({ code: "custom", message: "Cách đọc chưa khớp " + x.ja });
  });
export function validateBatch(frames, lessons, batch) {
  assert.equal(lessons.length, 5);
  const seen = new Set(), replies = new Set();
  for (const [i, l] of lessons.entries()) {
    const n = 5 * (batch - 1) + i + 1;
    assert.equal(l.lesson, n);
    assert.equal(l.goal, frames[n - 1].goal);
    assert(!JSON.stringify(l).includes('"approved"'), "Bản chưa có chứng từ");
    z.array(utterance).min(6).max(10).parse(l.dialogues.D1);
    if (n === 1) assert.equal(l.dialogues.D1.length, 8);
    for (const kind of ["D2", "D4", ...(n >= 20 ? ["D3"] : [])]) {
      assert(l.dialogues[kind].length >= 2);
      for (const node of l.dialogues[kind]) {
        utterance.parse(node.question);
        utterance.parse(node.answer);
      }
    }
    assert.equal(l.reflex.length, 20);
    for (const [j, c] of l.reflex.entries()) {
      utterance.parse(c);
      assert.equal(c.id, ordinal(n, j + 1));
      assert.equal(c.lesson, n);
      assert.equal(c.group, j < 9 ? "A" : j < 17 ? "B" : "C");
      assert(
        c.variants.some((v) => v.trim()) &&
          c.cue &&
          c.nativeNote &&
          c.frequencyTier,
      );
      assert(c.ja.length <= 13 || c.lengthNote);
      const norm = (s) =>
        toHiragana(s.normalize("NFKC")).replace(/[\p{P}\s]/gu, "");
      const key = norm(c.cue) + "|" + norm(c.ja);
      assert(!replies.has(norm(c.ja)), "Câu đáp lặp "+c.id);
      replies.add(norm(c.ja));
      assert(!seen.has(key), key);
      seen.add(key);
    }
    assert.deepEqual(
      l.roleplays.map((r) => r.tier),
      [1, 2, 3],
    );
    for (const r of l.roleplays) {
      const old = r.nodes.filter((t) => t.target === "L" + (n - 1));
      assert(old.length >= r.nodes.length * 0.3);
      if (i)
        for (const t of old)
          assert(lessons[i - 1].reflex.some((c) => c.ja === t.expects[0]));
      assert(r.incidents.length >= 2);
    }
    z.array(utterance).min(2).max(3).parse(l.shadowing);
    assert(l.speaking.length >= 3);
    for (const s of l.speaking) {
      assert(s.prompt && s.easy && s.natural && s.easy !== s.natural);
      utterance.parse(s.fit);
      utterance.parse(s.expanded);
    }
    assert(l.patternCards.length >= 3 && l.patternCards.length <= 6);
    for (const c of l.patternCards)
      assert(
        c.examples.length >= 3 &&
          c.vnErrors.length &&
          c.drill.length >= 8 &&
          c.drill.length <= 10,
      );
    assert(l.pictures.license && l.pictures.tasks.length === 4);
  }
  return seen.size;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const json = (p) => JSON.parse(readFileSync(p, "utf8"));
  const frames = json("config/v3/curriculum.json");
  const all=readdirSync("content/v3").filter(f=>/^lot-\d\d\.json$/.test(f)).sort().flatMap((file,i)=>{
    const data=json("content/v3/"+file);
    validateBatch(frames,data,i+1);
    return data;
  });
  console.log(all.length,"bài",checkProgression(all),"câu · chưa duyệt bản xứ");
  console.log(
    "v3 · khung",
    validateFrames(frames),
    "· cặp phản xạ",
    validateBatch(frames, json("content/v3/lot-01.json"), 1),
    "· chưa duyệt bản xứ",
  );
}
