// @vitest-environment node
import { test, expect } from "vitest";
import { runtimeBatch } from "../scripts/runtime-batch.js";
test("bản gọn giữ câu và lượt nói, không sửa học liệu gốc",()=>{
 const input=json("content/v3/lot-01.json");
 const source=JSON.stringify(input);
 const app=runtimeBatch(input);
 expect(JSON.stringify(input)).toBe(source);
 expect(JSON.stringify(app).length).toBeLessThan(source.length);
 for(const [i,l] of app.entries()){
   expect(l.reflex.map(r=>[r.id,r.ja,r.kana,r.cue])).toEqual(input[i].reflex.map(r=>[r.id,r.ja,r.kana,r.cue]));
   for(const r of l.roleplays)expect(r.nodes.map(t=>t.expects)).toEqual(input[i].roleplays[r.tier-1].nodes.map(t=>t.expects));
   expect(l.speaking.map(t=>[t.easy,t.natural])).toEqual(input[i].speaking.map(t=>[t.easy,t.natural]));
 }
});
import { validateBatch, validateFrames, checkProgression } from "../scripts/validate-v3.js";
test("không nhận câu trùng qua lô hoặc cầu nối ngoài bài trước",()=>{
 const a={lesson:1,reflex:[{ja:"ペンです。"}]},b={lesson:2,reflex:[{ja:"ほんです。"}],roleplays:[{nodes:[{target:"L1",expects:["ペンです。"]}]}]};
 expect(checkProgression([a,b])).toBe(2);
 expect(()=>checkProgression([a,{...b,reflex:[{ja:"ぺんです!"}]}])).toThrow();
 b.roleplays[0].nodes[0].expects=["ほんです。"];
 expect(()=>checkProgression([a,b])).toThrow();
});
import { readFileSync } from "node:fs";
const json = (p) => JSON.parse(readFileSync(p, "utf8"));
test("Khung 50 bài đủ bằng chứng, không phụ thuộc bài sau", () => {
  const frames = json("config/v3/curriculum.json");
  expect(validateFrames(frames)).toBe(50);
  frames[1].requires.push(3);
  expect(() => validateFrames(frames)).toThrow();
});
test("Lô v3 không nhận sai thứ tự, câu lặp, thiếu đối thoại hay tự duyệt", () => {
  const frames = json("config/v3/curriculum.json");
  const lessons = json("content/v3/lot-01.json");
  expect(validateBatch(frames, lessons, 1)).toBe(100);
  for (const corrupt of [
    (d) => (d.reflex[0].group = "C"),
    (d) => (d.reflex[2].id = "R-0001"),
    (d) => (d.reflex[0].tokens = []),
    (d) => (d.reflex[0].kana = "あ"),
    (d) => (d.reflex[0].review_status = "approved"),
    (d) => d.dialogues.D1.pop(),
    (d) => (d.reflex[1] = { ...d.reflex[0], id: "R-0002" }),
    (d) => (d.shadowing = []),
    (d) => (d.patternCards[0].drill = []),
    (d) => (d.speaking[0].natural = ""),
  ]) {
    const copy = structuredClone(lessons);
    corrupt(copy[0]);
    expect(() => validateBatch(frames, copy, 1)).toThrow();
  }
});
