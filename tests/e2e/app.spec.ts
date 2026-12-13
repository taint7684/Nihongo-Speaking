import { test, expect } from "@playwright/test";

test.use({ navigationTimeout: 30000 });

test("app loads and shows today screen", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: "Hôm nay", exact: true })).toBeVisible({ timeout: 15000 });
});

test("clicks nav to progress screen", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /tiến bộ/i }).click();
  await expect(page.locator('h2:has-text("Tiến bộ")')).toBeVisible({ timeout: 15000 });
});
