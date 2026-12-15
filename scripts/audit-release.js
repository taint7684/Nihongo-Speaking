import { chromium } from "@playwright/test";
import { preview } from "vite";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4193, strictPort: true },
});
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ baseURL: "http://127.0.0.1:4193" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/settings");
  await page.locator("main").waitFor();
  await page.evaluate(() =>
    Promise.race([
      navigator.serviceWorker.ready.then(() => true),
      new Promise((_, fail) =>
        setTimeout(() => fail(Error("Service worker timeout")), 15000),
      ),
    ]),
  );
  for (const size of [192, 512]) {
    const response = await ctx.request.get("/icon-" + size + ".png");
    assert(response.ok());
    const buf = await response.body();
    assert.equal(buf.readUInt32BE(16), size);
    assert.equal(buf.readUInt32BE(20), size);
  }
  const folder = "audit/v3/release";
  mkdirSync(folder, { recursive: true });
  for (const theme of ["light", "dark"]) {
    await page.evaluate((t) => localStorage.setItem("nihongo.theme", t), theme);
    for (const route of ["progress", "pictures", "reading", "dialogue","skills","stage","today"]) {
      await page.goto("/" + route);
      await page.locator(route==="reading"?"main .station":route==="today"?"main .hero":"main .box").first().waitFor();
      await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
      for (const [width, height] of [
        [360, 800],
        [390, 844],
        [768, 1024],
        [1024, 768],
        [1280, 800],
        [1366, 768],
        [1440, 900],
        [720, 450],
      ]) {
        await page.setViewportSize({ width, height });
        await page.evaluate(() => document.fonts.ready);
        if (
          await page.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          )
        )
          errors.push([route, theme, width, "overflow"]);
        if ([390, 768, 1366].includes(width)) {
          await page.screenshot({
            path: folder + "/" + route + "-" + theme + "-" + width + ".png",
          });
          const serious = await page.evaluate(async () =>
            (await window.axe.run()).violations
              .filter((v) => ["critical", "serious"].includes(v.impact))
              .map((v) => [v.id, v.nodes.map((n) => n.target)]),
          );
          if (serious.length) errors.push([route, theme, width, serious]);
        }
      }
    }
  }
  await ctx.setOffline(true);
  await page.goto("/settings", { waitUntil: "domcontentloaded" });
  await page.locator("main").waitFor({ timeout: 10000 });
  assert.deepEqual(errors, []);
  console.log(
    "42 screenshots, axe, /settings online + offline and PNG icons OK",
  );
} finally {
  await browser.close();
  server.httpServer.close();
}
