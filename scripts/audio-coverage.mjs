import {chromium} from "@playwright/test";
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {verifyAssets} from "./audio-assets.js";
const read=path=>JSON.parse(readFileSync(path,"utf8"));
const clips=read("src/data/speaking-audio.json");
verifyAssets(clips);
const browser=await chromium.launch();
const files=Object.values(clips);
const levels=[];
try{
 const page=await browser.newPage();
 for(let i=0;i<files.length;i+=24){
   const encoded=files.slice(i,i+24).map(url=>readFileSync("public"+url,"base64"));
   levels.push(...await page.evaluate(async batch=>{
     const ctx=new OfflineAudioContext(1,1,24000);
     const result=[];
     for(const str of batch){
       const bytes=Uint8Array.from(atob(str),x=>x.charCodeAt(0));
       const decoded=await ctx.decodeAudioData(bytes.buffer);
       let peak=0;
       for(const x of decoded.getChannelData(0)) peak=Math.max(peak,Math.abs(x));
       result.push({peak,duration:decoded.duration});
     }
     return result;
   },encoded));
 }
}finally{await browser.close()}
const lessons=Array.from({length:10},(_,i)=>read("content/v3/lot-"+String(i+1).padStart(2,"0")+".json")).flat();
const coverage=lessons.map(l=>{
 const sets={
  speaking:l.speaking.flatMap(s=>[s.prompt,s.easy,s.natural]),
  reflex:l.reflex.flatMap(c=>[c.cue,c.ja]),
  dialogues:["D1","D2","D3","D4"].flatMap(k=>(l.dialogues[k]||[]).flatMap(t=>[t.ja||t.partner,...t.expects||[]])),
  roleplay:l.roleplays.flatMap(r=>r.nodes.flatMap(n=>[n.partner,...n.expects])),
  shadowing:l.shadowing.map(s=>s.ja)
 };
 return {lesson:l.lesson,missing:Object.fromEntries(Object.entries(sets).map(([k,list])=>[k,list.filter(x=>!clips[x]).length]))};
});
const result={decoded:levels.length,minimumPeak:Math.min(...levels.map(x=>x.peak)),seconds:levels.reduce((n,x)=>n+x.duration,0),complete:coverage.filter(l=>Object.values(l.missing).every(n=>!n)).length,coverage};
writeFileSync("audit/v3/audio-coverage.json",JSON.stringify(result,null,2));
console.log(result.decoded,result.minimumPeak,result.complete);
assert.ok(result.minimumPeak>0.01);
if(process.argv.includes("--complete"))assert.equal(result.complete,50);
