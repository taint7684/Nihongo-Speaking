import {preview} from "vite";
import {chromium,expect} from "@playwright/test";
import {unzipSync,strFromU8} from "fflate";
import {readFileSync} from "node:fs";
const server=await preview({preview:{host:"127.0.0.1",port:4197,strictPort:true}});
const browser=await chromium.launch({args:["--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream"]});
try{
 const page=await browser.newPage({baseURL:"http://127.0.0.1:4197",viewport:{width:390,height:844},serviceWorkers:"block"});
 const errors=[];
 page.on("pageerror",e=>errors.push(e.name));
 await page.route("**/*",route=>{
  const u=new URL(route.request().url());
  if(u.pathname.startsWith("/api/"))errors.push("API");
  return u.hostname==="127.0.0.1"&&!u.pathname.startsWith("/api/")?route.continue():route.abort();
 });
 const main=page.locator("main");
 page.setDefaultTimeout(15000);
 for(const lesson of [25,50]){
   await page.goto("/lessons");
   await page.locator(".stage select").selectOption(String(Math.floor((lesson-1)/10)));
   await page.locator(".station").nth((lesson-1)%10).click();
   await main.getByText("D3 · Thân mật",{exact:true}).click();
   await page.goto("/speaking");
   await page.getByRole("button",{name:"Bật mic"}).click();
   const stop=page.getByRole("button",{name:"Dừng ghi"});
   await stop.waitFor();
   await page.waitForTimeout(950);
   await stop.click();
   await expect(main.locator("audio").first()).toBeVisible({timeout:10000});
   await page.waitForTimeout(1500);
   await page.goto("/progress");
   await main.getByLabel("Cấp độ").selectOption(lesson===25?"N5":"N4");
   await expect(main.getByText("Tự nhiên · CHỜ người nghe",{exact:true})).toBeVisible({timeout:10000});
   await main.getByText(/Người nghe hiểu ·/).click();
   await main.getByText("Người nghe điền phiếu").click();
   await expect(main.locator("select[name=recordingId] option")).toHaveCount(2,{timeout:10000});
   console.log("[MOCK] Bài",lesson,"một bản ghi, cổng 6 còn chờ");
 }
 await page.goto("/dialogue");
 await main.locator("summary").filter({hasText:"Phiếu Can-do"}).first().click();
 await main.getByText("Gửi người nghe · Bài 41–50").click();
 await main.getByRole("checkbox").first().check();
 const download=page.waitForEvent("download");
 await main.getByText("Xuất gói nghe và phiếu").click();
 const files=unzipSync(readFileSync(await (await download).path()));
 expect(Object.keys(files)).toHaveLength(2);
 expect(strFromU8(files["phieu.md"])).toContain("N4");
 expect(Object.keys(files).some(k=>k.startsWith("bai-50-")&&files[k].length>100)).toBe(true);
 await page.goto("/stage");
 await main.getByText("Nhiệm vụ tổng hợp · 5 phút",{exact:true}).click();
 await expect(main.getByText(/5 phút · Bài 50/)).toBeVisible({timeout:10000});
 expect(errors).toEqual([]);
 console.log("[MOCK] ZIP chỉ chứa phiếu và âm thanh đã chọn, nhiệm vụ 50 mở, 0 API");
}finally{await browser.close();server.httpServer.close()}

