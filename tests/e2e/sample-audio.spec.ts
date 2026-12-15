import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
const clips = JSON.parse(readFileSync("src/data/speaking-audio.json","utf8"));
const tasks = JSON.parse(readFileSync("content/lessons/01/speaking.json","utf8"));
test("Nghe đề và hai mẫu khi máy thiếu giọng Nhật", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "speechSynthesis", {
      value: undefined,
      configurable: true,
    });
    const NativeAudio = window.Audio;
    window.Audio = class extends NativeAudio {
      constructor(url?: string) {
        super(url);
        this.addEventListener("timeupdate", () => {
          if (this.currentTime > 0 && !this.paused)
            document.documentElement.dataset.clip = this.src;
        });
      }
    };
  });
  await page.goto("/speaking");
  await page.getByText("Xem mẫu trước", { exact: true }).click();
  const samples = page.getByRole("button", { name: "Nghe mẫu", exact: true });
  const played = new Set();
  const first = tasks[0]!;
  const expected = [first.prompt, first.easy, first.natural];
  for (const [index, button] of [
    page.getByRole("button", { name: "Nghe câu hỏi" }),
    samples.nth(0),
    samples.nth(1),
  ].entries()) {
    await button.click();
    await expect
      .poll(async () =>
        page.evaluate(() => document.documentElement.dataset.clip),
      )
      .toBe(new URL(clips[expected[index] as keyof typeof clips], page.url()).href);
    played.add(
      await page.evaluate(() => document.documentElement.dataset.clip),
    );
  }
  expect(played.size).toBe(3);
});
