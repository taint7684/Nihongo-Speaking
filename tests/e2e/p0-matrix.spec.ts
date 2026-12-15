import { test, expect } from "@playwright/test";
test("P0 · kiểm tra màn thử âm thanh ở ba kích thước", async ({
  page,
}, info) => {
  test.skip(
    info.project.name !== "chromium",
    "Đặt trực tiếp kích thước viewport",
  );
  test.setTimeout(90000);
  for (const theme of ["light", "dark"]) {
    await page.goto("/mic-test");
    await page.evaluate((t) => localStorage.setItem("nihongo.theme", t), theme);
    for (const [width, height] of [
      [390, 844],
      [768, 1024],
      [1366, 768],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.goto("/mic-test");
      await expect(page.locator(".probe")).toBeVisible();
      expect(
        await page.evaluate(() =>
          document.documentElement.classList.contains("dark"),
        ),
      ).toBe(theme === "dark");
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({
        path: "audit/v3/p0-" + width + "-" + theme + ".png",
        fullPage: true,
      });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
  }
});
