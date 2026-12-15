// @vitest-environment node
import {expect,test} from "vitest";
import {verifyAssets} from "../scripts/audio-assets.js";
import manifest from "../src/data/speaking-audio.json";
test("Reject missing clips and HTML disguised as an MP3",()=>{
  expect(()=>verifyAssets(manifest,()=>{throw Error("404")})).toThrow(/mp3/);
  expect(()=>verifyAssets(manifest,()=>Buffer.from("<html>".repeat(200)))).toThrow(/mp3/);
  expect(verifyAssets(manifest)).toBe(Object.keys(manifest).length);
});
