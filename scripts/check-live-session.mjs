import { chromium, expect } from "@playwright/test";
import { preview } from "vite";
import { appendFileSync } from "node:fs";
const log = message => appendFileSync("audit/v3/session-clock.txt",new Date().toISOString()+" "+message+"\n");
const server=await preview({preview:{host:"127.0.0.1",port:4197,strictPort:true}});
const browser=await chromium.launch();
try {
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.name));
  await page.route("**/*",route=>{
    const u=new URL(route.request().url());
    if(u.pathname.startsWith("/api/"))errors.push("api");
    return u.hostname==="127.0.0.1"&&!u.pathname.startsWith("/api/")?route.continue():route.abort();
  });
  await page.goto("http://127.0.0.1:4197/today");
  await page.getByText("Chuẩn",{exact:true}).click();
  await page.getByRole("button",{name:/Bắt đầu luyện nói/}).click();
  log("Start 390x844 automated, AI off, no human speech");
  for(let i=1;i<=6;i++){
    await expect(page.getByRole("heading",{name:new RegExp(i+"/6")})).toBeVisible();
    await page.waitForTimeout(300000);
    await page.getByText("Xong hoạt động",{exact:true}).click();
    log("Step "+i);
  }
  await expect(page.getByText("Đã đi hết buổi học")).toBeVisible();
  expect(errors).toEqual([]);
  log("Complete");
} catch(e){log("Error "+e.name);throw e}
finally{await browser.close(); server.httpServer.close()}
