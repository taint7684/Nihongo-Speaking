import { test, expect } from "vitest";
import { comparison, evidence, listenerSheet } from "../src/lib/evidence";
test("N4 scaled score checks total and both sections only", () => {
  expect(comparison("N4", 71, 19)).toBe(true);
  expect(comparison("N4", 72, 18)).toBe(false);
  expect(comparison("N4", 37, 60)).toBe(false);
  expect(comparison("N4", 38, 51)).toBe(false);
  expect(comparison("N5", 61, 19)).toBe(true);
  for (const a of [null, undefined, "", 121, 35.5, -1])
    expect(comparison("N4", a, 55)).toBeNull();
});
test("only human evidence, scoped by level, latest decision wins", () => {
  const entry = (type, gate, confirmed = true) => ({
    type,
    payload: { level: "N4", gate, confirmed, note: "Test", actor: "learner" },
  });
  const events = [
    entry("speaking_attempt", "talk"),
    entry("gate_evidence", "listener"),
    entry("gate_evidence", "work"),
  ];
  expect(Object.keys(evidence(events, "N4"))).toEqual(["work"]);
  expect(evidence(events, "N5")).toEqual({});
  expect(
    evidence([...events, entry("gate_evidence", "work", false)], "N4").work
      .confirmed,
  ).toBe(false);
  expect(listenerSheet("N4")).toContain("Mức lịch sự");
  expect(listenerSheet("N4")).toContain("6.");
});
import {naturalReviews, pictureModes} from "../src/lib/evidence";
test("cổng 6 cần hai bản ghi và phiếu đầy đủ của người nghe",()=>{
 const clip=(lesson)=>({type:"speaking_attempt",payload:{lesson,recordingId:"clip"+lesson}});
 const review=(n,extra={})=>({type:"listener_review",payload:{actor:"listener",level:n===25?"N5":"N4",name:"先生",date:"2026-12-14",ratings:Array(5).fill("Được"),recordingId:"clip"+n,naturalConfirmed:true,...extra}});
 const log=[clip(25),clip(50),review(25)];
 for(const invalid of [{actor:"ai"},{ratings:[]},{recordingId:"clip25"},{naturalConfirmed:false},{name:" "}]){
   expect(naturalReviews([...log,review(50,invalid)]).confirmed).toBe(false);
 }
 expect(naturalReviews([...log,review(50)]).confirmed).toBe(true);
 expect(naturalReviews([...log,review(50),review(50,{naturalConfirmed:false})]).confirmed).toBe(false);
});
test("mở mức tả tranh theo bài",()=>{
 expect([1,18,19,20,21,30,31].map(n=>pictureModes(n).length)).toEqual([1,1,2,2,3,3,4]);
});
