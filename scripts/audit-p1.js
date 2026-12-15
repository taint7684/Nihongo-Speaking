import { chromium } from "@playwright/test";
import { preview } from "vite";
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const routes = [
  "today",
  "reflex",
  "sounds",
  "free-talk",
  "shadowing",
  "speaking",
  "stage",
  "progress",
  "lessons",
];
const folder = "audit/v3/p1";
mkdirSync(folder, { recursive: true });
const server = await preview({
  preview: { host: "127.0.0.1", port: 4191, strictPort: true },
});
const browser = await chromium.launch();
const report = [];
const errors = [];
try {
  const page = await browser.newPage();
  for (const old of ["grammar", "vocab", "reading", "jlpt"]) {
    await page.goto("http://127.0.0.1:4191/" + old);
    await page.locator('main[data-screen="lessons"]').waitFor();
    if (
      /Bài ngữ pháp|Bản đồ ngữ pháp|Tự kiểm JLPT|Bài đọc|Tìm từ, cách đọc/.test(
        await page.locator("main").innerText(),
      )
    )
      errors.push({ old });
  }
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    if (new URL(r.url()).pathname.startsWith("/api/"))
      errors.push("unexpected API");
  });
  const axe = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
  for (const theme of ["light", "dark"]) {
    await page.goto("http://127.0.0.1:4191/today");
    await page.evaluate(
      (value) => localStorage.setItem("nihongo.theme", value),
      theme,
    );
    for (const key of routes) {
      await page.goto("http://127.0.0.1:4191/" + key, {
        waitUntil: "domcontentloaded",
      });
      await page
        .locator("main h1")
        .waitFor({ state: "attached", timeout: 10000 });
      if (
        (await page.evaluate(() =>
          document.documentElement.classList.contains("dark"),
        )) !==
        (theme === "dark")
      )
        errors.push("theme");
      await page.addScriptTag({ path: axe });
      if (key === "stage")
        await page.getByText("Tầng 3 · Tự do", { exact: true }).waitFor();
      if (
        /Ngữ pháp|Từ vựng|JLPT|Bản đồ ngữ pháp/.test(
          await page.locator("body").innerText(),
        )
      )
        errors.push({ key, reason: "Màn ngoài phạm vi" });
      for (const [width, height] of [
        [390, 844],
        [768, 1024],
        [1366, 768],
        [360, 800],
        [1024, 768],
        [1280, 800],
        [1440, 900],
        [720, 450],
      ]) {
        await page.setViewportSize({ width, height });
        await page.evaluate(async () => {
          await document.fonts.ready;
          await new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          );
        });
        const id = key + "-" + theme + "-" + width;
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        if (await page.locator(".mic").count()) {
          const rect = await page.locator(".mic").first().boundingBox();
          if (!rect || rect.width < 72 || rect.height < 72)
            errors.push({ id, rect });
        }
        const problems = await page.evaluate(() => {
          const issues = [];
          for (const el of document.querySelectorAll(".ns *")) {
            const rect = el.getBoundingClientRect();
            if (!rect.width || !rect.height) continue;
            if (
              el.matches("button,a,summary") &&
              (rect.width < 44 || rect.height < 44)
            )
              issues.push("small: " + el.outerHTML.slice(0, 100));
            const style = getComputedStyle(el);
            for (const attr of [
              "color",
              "backgroundColor",
              "borderColor",
              "fill",
              "stroke",
            ]) {
              const rgb = style[attr]?.match(/^rgb\((\d+), (\d+), (\d+)\)/);
              if (!rgb) continue;
              const [, r, g, b] = rgb.map(Number);
              if (r > 130 && r - g > 50 && r - b > 40 && Math.abs(b - g) < 35)
                issues.push("red: " + style[attr]);
            }
          }
          return issues;
        });
        if (problems.length) errors.push({ id, problems });
        if (overflow > 0) errors.push({ id, overflow });
        if (![390, 768, 1366].includes(width)) continue;
        await page.screenshot({
          path: folder + "/" + id + ".png",
          animations: "disabled",
        });
        const violations = await page.evaluate(async () => {
          const result = await window.axe.run();
          return result.violations
            .filter((v) => ["serious", "critical"].includes(v.impact))
            .map((v) => [v.id, v.nodes.map((n) => n.target.join(" "))]);
        });
        report.push({ id, violations });
        if (violations.length)
          console.log(id, JSON.stringify(violations).slice(0, 220));
      }
      console.log(theme, key);
    }
  }
} finally {
  writeFileSync(
    folder + "/results.json",
    JSON.stringify({ report, errors }, null, 2),
  );
  console.log(
    "Screens",
    report.length,
    "Fail",
    report.filter((r) => r.violations.length).length,
    "Errors",
    errors.slice(0, 5),
  );
  if (
    errors.length ||
    report.some((r) => r.violations.length) ||
    report.length !== 54
  )
    process.exitCode = 1;
  await browser.close();
  server.httpServer.close();
}
