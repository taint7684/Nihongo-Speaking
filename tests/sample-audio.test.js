// @vitest-environment node
import { expect, test, afterEach, vi } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { speak, stopSample } from "../src/lib/sample-audio.js";
import clips from "../src/data/speaking-audio.json";
test("Giọng đã chọn lỗi thì dùng MP3, chỉ kết thúc một lần",()=>{
  const clip=Object.keys(clips)[0], end=vi.fn();
  let audio, voice;
  vi.stubGlobal("Audio",class {
    constructor(url){audio=this;this.url=url}
    play(){return Promise.resolve()}
    pause(){}
  });
  vi.stubGlobal("window",{localStorage:{getItem:()=>"local"},SpeechSynthesisUtterance:class {},
    speechSynthesis:{getVoices:()=>[{lang:"ja-JP",voiceURI:"local"}],cancel:vi.fn(),speak:v=>{voice=v}}});
  speak(clip,1,end);
  voice.onerror();
  expect(audio.url).toBe(clips[clip]);
  voice.onend?.();
  expect(end).not.toHaveBeenCalled();
  audio.onended();
  expect(end).toHaveBeenCalledTimes(1);
});
test("Kho v3 có MP3 cho mọi đề, mẫu, phản xạ, D1 và hai đoạn nhại",()=>{
  const lessons=JSON.parse(readFileSync("content/v3/lot-01.json","utf8"));
  for(const l of lessons) {
    const lines=[...l.speaking.flatMap(s=>[s.prompt,s.easy,s.natural]),...l.reflex.flatMap(c=>[c.cue,c.ja]),...l.dialogues.D1.map(t=>t.ja),...l.shadowing.map(t=>t.ja)];
    for(const line of lines)expect(statSync("public"+clips[line]).size).toBeGreaterThan(512);
  }
});
afterEach(() => {
  stopSample();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
test("Mọi đề và hai mẫu Lô 1 có MP3", () => {
  for (let n = 1; n <= 5; n++)
    for (const task of JSON.parse(
      readFileSync("content/lessons/0" + n + "/speaking.json", "utf8"),
    ))
      for (const key of ["prompt", "easy", "natural"])
        expect(statSync("public" + clips[task[key]]).size).toBeGreaterThan(512);
});
test("Thiếu giọng Nhật, không báo phát xong", () => {
  vi.useFakeTimers();
  vi.stubGlobal("window", {
    speechSynthesis: { getVoices: () => [{ lang: "en-US" }] },
  });
  const end = vi.fn(),
    report = vi.fn();
  speak("未知", 1, end, report);
  vi.advanceTimersByTime(5000);
  expect(report).toHaveBeenLastCalledWith(
    expect.stringContaining("giọng Nhật"),
  );
  expect(end).not.toHaveBeenCalled();
});
test("Giọng đến muộn, bỏ qua lỗi của lượt đã hủy", () => {
  vi.useFakeTimers();
  const synth = { getVoices: () => [], speak: vi.fn(), cancel: vi.fn() };
  vi.stubGlobal("window", {
    speechSynthesis: synth,
    SpeechSynthesisUtterance: class {},
  });
  const end = vi.fn(),
    report = vi.fn();
  speak("東京", 1, end, report);
  synth.getVoices = () => [{ lang: "ja_JP" }];
  vi.advanceTimersByTime(700);
  const voice = synth.speak.mock.calls[0][0];
  expect(voice.voice.lang).toBe("ja_JP");
  stopSample();
  voice.onend?.();
  expect(end).not.toHaveBeenCalled();
});
