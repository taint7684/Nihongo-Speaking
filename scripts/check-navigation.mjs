import {chromium,expect} from "@playwright/test";
import {preview} from "vite";
const server=await preview({preview:{host:"127.0.0.1",port:4218,strictPort:true}});
const browser=await chromium.launch();
const routes=["today","dialogue","reflex","speaking","pictures","free-talk","shadowing","sounds","skills","lessons","notebook","progress","guide","settings","stage"];
try {
 const page=await browser.newPage({baseURL:"http://127.0.0.1:4218",serviceWorkers:"block"});
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 for(const width of [1366,390,360,768,1024]){
  await page.setViewportSize({width,height:width>1000?768:844});
  const desktop=width>=1024;
  const nav=page.locator(desktop?".rail":".bottom");
  await page.goto("/today");
  if(!desktop) await nav.getByText("Luyện nói",{exact:true}).click();
  await page.locator(desktop?".rail":"dialog").getByText("Nói theo chủ đề",{exact:true}).click();
  await expect(page.locator('main[data-screen="speaking"]')).toBeVisible();
  await expect(nav).toBeVisible();
  if(!desktop)await nav.getByText("Thêm",{exact:true}).click();
  await page.locator(desktop?".rail":"dialog").getByText("Hướng dẫn sử dụng",{exact:true}).click();
  await expect(page.locator(".guide-topic")).toHaveCount(14);
  await page.getByRole("searchbox").fill("noi theo chu de");
  const topic=page.locator(".guide-topic").filter({hasText:"Nghe câu hỏi"});
  await topic.locator("summary").click();
  await topic.getByRole("button",{name:"Mở Nói theo chủ đề"}).click();
  await expect(page.locator('main[data-screen="speaking"]')).toBeVisible();
  await page.goBack();
  await expect(page.locator(".guide-search")).toBeVisible();
  for(const path of routes){
   await page.goto("/"+path);
   await expect(page.locator('main[data-screen="'+path+'"]')).toBeVisible();
   await expect(nav).toBeVisible();
   if(path==="guide") await page.locator(".guide-topic summary").nth(6).click();
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
   if(overflow>0)errors.push({width,path,overflow});
   if([1366,390].includes(width)&&["guide","speaking"].includes(path))await page.screenshot({path:"audit/nav-"+width+"-"+path+".png"});
  }
  console.log(width,errors);
 }
 expect(errors).toEqual([]);
}finally{await browser.close();server.httpServer.close()}
