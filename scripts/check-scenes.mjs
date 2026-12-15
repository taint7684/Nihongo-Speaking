import { chromium, expect } from "@playwright/test";
import { preview } from "vite";
import { mkdirSync } from "node:fs";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4194, strictPort: true },
});
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    serviceWorkers: "block",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.name));
  page.setDefaultTimeout(5000);
  await page.goto("http://127.0.0.1:4194/pictures");
  const menu = page.getByLabel("Bộ ảnh");
  await expect(menu.locator("option")).toHaveCount(25);
  mkdirSync("audit/v3/scenes", { recursive: true });
  const descriptions = new Set();
  for (let n = 1; n <= 25; n++) {
    await menu.selectOption(String(n));
    const art = page.locator(".scene-open svg.scene");
    await expect(art).toBeVisible();
    descriptions.add(await art.getAttribute("aria-label"));
    await art.screenshot({ path: "audit/v3/scenes/" + n + ".png" });
    await page.locator(".scene-open").click();
    await expect(page.locator("dialog.zoom-scene")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog.zoom-scene")).toBeHidden();
  }
  expect(descriptions.size).toBe(25);
  expect(errors).toEqual([]);
  console.log("25 SVG · 25 zoom / Esc");
} finally {
  await browser.close();
  server.httpServer.close();
}
