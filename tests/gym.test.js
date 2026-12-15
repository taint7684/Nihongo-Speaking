import { test, expect } from "vitest";
import { milestones, nextSkill } from "../src/lib/course.js";
test("nhắc một lần dù tải lại, giữ bộ khi hoãn", () => {
  const log = Array.from({ length: 10 }, (_, i) => ({
    id: "R" + i,
    known: true,
  }));
  const first = milestones(log);
  expect(first.notify).toBe(true);
  log.push({ notified: first.noticeId });
  expect(milestones(log).notify).toBe(false);
  expect(milestones([...log, { later: 10 }]).ids).toEqual(first.ids);
  expect(
    milestones([
      ...log,
      ...log.map((p) => (p.id ? { ...p, id: p.id + "x" } : {})),
    ]).notify,
  ).toBe(true);
});
test("ưu tiên kỹ năng muốn tập lại, bỏ qua sự kiện khác", () => {
  const attempt = (kind, retry) => ({
    type: "skill_gym_attempt",
    payload: { kind, retry },
  });
  expect(
    nextSkill([
      attempt("numbers", true),
      attempt("register", true),
      attempt("register", false),
      { type: "other" },
    ]),
  ).toBe("numbers");
  expect(nextSkill([attempt("aizuchi", false)])).toBe("numbers");
});
import {grade} from "../src/lib/events.js";
test("Còn chậm giữ thời gian thật và không tăng mức ôn",()=>{
 expect(grade({lesson:1,latencyMs:200,selfSlow:true})).toBe(2);
 expect(grade({lesson:1,latencyMs:200,selfSlow:true,lifeline:true})).toBe(1);
});
import {integratedTurns} from "../src/lib/course.js";
test("nhiệm vụ tổng hợp lấy đúng bài từng luyện, tái hiện theo seed",()=>{
 const lessons=Array.from({length:10},(_,i)=>({lesson:i+1,roleplays:[{},{},{nodes:Array.from({length:4},(_,j)=>({target:"L"+(i+1),j}))}]}));
 const run=seed=>integratedTurns(lessons,10,[1,5,7,10],seed);
 expect(run(2)).toEqual(run(2));
 expect(run(2)).not.toEqual(run(3));
 expect(new Set(run(2).map(t=>t.target))).toEqual(new Set(["L1","L5","L7","L10"]));
});
