import {chromium,expect} from "@playwright/test";
import {preview} from "vite";
import {writeFileSync} from "node:fs";
const server=await preview({preview:{host:"127.0.0.1",port:4199,strictPort:true}});
const engine=process.argv[2]||"chromium";
const paths={brave:"C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe",edge:"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"};
const browser=await chromium.launch({executablePath:paths[engine]});
try{
 const page=await browser.newPage({baseURL:"http://127.0.0.1:4199",viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 page.setDefaultTimeout(15000);
 await page.addInitScript((withoutVoice)=>{
  if(withoutVoice) Object.defineProperty(window,"speechSynthesis",{value:undefined});
  window.results=[];
  const Native=window.Audio;
  window.Audio=class extends Native {
   constructor(url){
    super(url);
    const ctx=new AudioContext(),src=ctx.createMediaElementSource(this),meter=ctx.createAnalyser();
    src.connect(meter); meter.connect(ctx.destination);
    const data=new Float32Array(meter.fftSize);
    const result={url,peak:0,ended:false}; ctx.resume();
    window.results.push(result);
    const id=setInterval(()=>{
     meter.getFloatTimeDomainData(data);
     for(const v of data)result.peak=Math.max(result.peak,Math.abs(v));
    },10);
    this.addEventListener("ended",()=>{result.ended=true; clearInterval(id);ctx.close()});
   }
  };
 },engine==="chromium");
 await page.goto("/speaking");
 await page.evaluate(()=>navigator.serviceWorker.ready);
 await page.reload();
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await page.getByText("Xem mẫu trước",{exact:true}).click();
 const buttons=[page.getByRole("button",{name:"Nghe câu hỏi"}),...await page.getByRole("button",{name:"Nghe mẫu",exact:true}).all()];
 expect(buttons.length).toBe(3);
 for(const [i,b] of buttons.entries()){
  await b.tap();
  await page.waitForFunction(j=>window.results[j]?.ended,i,{timeout:20000});
  expect(await page.evaluate(j=>window.results[j].peak,i)).toBeGreaterThan(0.01);
 }
 const report=await page.evaluate(()=>window.results);
 if(engine==="chromium"){
   const prompt=page.locator("main h2").first();
   const initial=await prompt.innerText();
   await page.evaluate(()=>{window.Audio=class {constructor(){throw Error("Simulated missing media")}}});
   await buttons[0].tap();
   await expect(page.getByText(/Chưa có giọng Nhật/).first()).toBeVisible();
   await expect(prompt).toHaveText(initial);
 }
 await page.goto("/settings");
 await page.getByText("Thử loa bằng MP3 tiếng Nhật").click();
 const probe=await page.locator("details audio").first().evaluate(async audio=>{await audio.play();return audio.duration});
 expect(probe).toBeGreaterThan(0);
 await page.goto("/stage");
 await page.getByText(/Tầng 3 ·/).tap();
 await expect(page.getByText("Gợi ý thêm")).toHaveCount(0);
 await page.getByLabel("Lời đáp").fill("?");
 await page.getByRole("button",{name:"Đối chiếu",exact:true}).tap();
 await expect(page.getByText(/máy nghe chưa đúng/)).toBeVisible();
 for(let i=0;i<8;i++) await page.getByText("Tự xác nhận đã nói",{exact:true}).tap();
 await expect(page.getByText(/Bạn đã tự nói không cần gợi ý/)).toBeVisible();
 console.log(report,probe);
 writeFileSync("audit/v3/audio-signal-"+engine+".json",JSON.stringify({engine,version:browser.version(),report,probe,missingVoiceMessageAndText:engine==="chromium"||undefined,roleplay:"390x844 simulated touch, tier 3 self-confirmation"},null,2));
} finally {await browser.close();server.httpServer.close()}

