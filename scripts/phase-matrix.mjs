import { chromium } from "@playwright/test";
import { preview } from "vite";
import { mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const [phase, route] = process.argv.slice(2);
assert(/^p[0-9]$/.test(phase) && /^[a-z-]+$/.test(route));
const dir = "audit/v3/" + phase;
mkdirSync(dir, { recursive: true });
const server = await preview({
  preview: { host: "127.0.0.1", port: 4192, strictPort: true },
});
const browser = await chromium.launch(),
  issues = [];
try {
  const page = await browser.newPage();
  page.on("pageerror", (e) => issues.push(e.name));
  const url = "http://127.0.0.1:4192/" + route;
  await page.goto(url);
  for (const theme of ["light", "dark"]) {
    await page.evaluate((v) => localStorage.setItem("nihongo.theme", v), theme);
    for (const [width, height] of [
      [390, 844],
      [768, 1024],
      [1366, 768],
      [360, 800],
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto(url);
      await page.locator('main[data-screen="' + route + '"]').waitFor();
      if (route === "settings")
        await page
          .getByTestId("hash")
          .filter({ hasText: /^[a-f0-9]{64}$/ })
          .waitFor();
      await page.evaluate(() => document.fonts.ready);
      const id = theme + "-" + width;
      if (
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
      )
        issues.push(id + " overflow");
      assert.equal(
        await page.evaluate(() =>
          document.documentElement.classList.contains("dark"),
        ),
        theme === "dark",
      );
      await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
      const errors = await page.evaluate(async () =>
        (await window.axe.run()).violations
          .filter((v) => ["critical", "serious"].includes(v.impact))
          .map((v) => [v.id, v.nodes.map((n) => n.target)]),
      );
      if (errors.length) issues.push({ id, errors });
      if (width !== 360)
        await page.screenshot({
          path: dir + "/" + id + ".png",
          fullPage: true,
          animations: "disabled",
        });
    }
  }
  writeFileSync(dir + "/results.json", JSON.stringify(issues, null, 2));
  assert.deepEqual(issues, []);
  console.log(
    phase,
    route,
    "6 screenshots, 8 viewports/themes, no serious/critical or overflow",
  );
} finally {
  await browser.close();
  server.httpServer.close();
}
