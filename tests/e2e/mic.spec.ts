import { test, expect } from "@playwright/test";

test.use({ launchOptions: { args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] } });

test("[MOCK] ghi và phát lại khi AI tắt", async ({ page }) => {
  let unexpected = "";
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.hostname === "localhost" && !/^\/(api|models)\//.test(url.pathname)) return route.continue();
    unexpected += url.pathname;
    return route.abort();
  });
  await page.goto("/mic-test");
  await expect(page.locator(".probe")).toBeVisible();
  await page.keyboard.press("Space");
  await expect(page.locator(".probe-mic")).toHaveAccessibleName("Dừng ghi");
  await page.waitForTimeout(1100);
  await page.keyboard.press("Space");
  await expect(page.locator("audio")).toBeVisible();
  await page.keyboard.press("r");
  await expect.poll(() => page.locator("audio").evaluate(a => a instanceof HTMLAudioElement ? a.currentTime : 0)).toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  for (const width of [360,390,768,1024,1280,1366,1440,720]) {
    await page.setViewportSize({width,height:800});
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  expect(unexpected).toBe("");
});

test("[MOCK] từ chối mic vẫn nhập tay", async ({page}) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => { throw new Error("denied"); };
  });
  await page.goto("/mic-test");
  await page.locator(".probe-mic").click();
  await expect(page.getByText(/quyền micro/)).toBeVisible();
  await expect(page.locator(".probe-mic")).toBeEnabled();
  await page.locator("textarea").fill("こんにちは");
});

test("[MOCK] giọng Nhật, đồng ý nhận dạng và giữ bản chép", async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "speechSynthesis", {value:{
      getVoices: () => [{name:"[MOCK] Sakura", lang:"ja-JP", voiceURI:"ja", localService:true}],
      addEventListener() {}, removeEventListener() {}, cancel() {},
      speak(u) { if (u.lang === "ja-JP" && u.voice.voiceURI === "ja") { u.onstart(); u.onend(); } }
    }});
    Object.assign(window, {
      SpeechSynthesisUtterance: class {},
      SpeechRecognition: class {
        abort() {}
        start() {
          const result = Reflect.get(this,"onresult");
          if (Reflect.get(this,"lang") === "ja-JP" && typeof result === "function") result({results:[[{transcript:"こんにちは"}]]});
        }
      }
    });
  });
  await page.goto("/mic-test");
  await page.getByRole("button",{name:"Nghe mẫu"}).click();
  await expect(page.getByRole("status")).toHaveText("Đã phát mẫu");
  await page.locator("textarea").fill("朝");
  await page.locator("summary").click();
  await expect(page.locator("textarea")).toHaveValue("朝");
  await page.getByText("Đồng ý và nói lượt mới").click();
  await expect(page.locator("textarea")).toHaveValue("朝\nこんにちは");
});
