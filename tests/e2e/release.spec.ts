import { test, expect } from "@playwright/test";
test.use({
  launchOptions: {
    args: [
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
    ],
  },
});
test("Hai lần ghi giữ bản chép và không gọi AI [MOCK]", async ({ page }) => {
  let calls = 0;
  await page.route("**/api/**", (route) => {
    calls++;
    return route.abort();
  });
  await page.goto("/speaking");
  const main = page.locator("main");
  for (let i = 0; i < 2; i++) {
    await main.getByRole("button", { name: "Bật mic" }).click();
    await expect(main.getByText(/Đang ghi/)).toBeVisible();
    await page.waitForTimeout(650);
    await main.getByRole("button", { name: "Dừng ghi" }).click();
    await expect(main.getByText(/Đã thu ·/)).toBeVisible();
    if (!i) await main.locator("textarea").fill("りんです");
  }
  await expect(main.getByText(/Lần 2 ·/)).toBeVisible();
  await expect(main.locator("textarea")).toHaveValue("りんです");
  await expect(main.getByText(/Dùng bản chép này/)).toBeVisible();
  expect(calls).toBe(0);
});
test("Thẻ cũ của bài 6 không trùng ID Lô 1", async ({ page }) => {
  await page.goto("/reflex");
  await page.locator(".current").click();
  await page.locator("dialog select").selectOption("6");
  await expect(page.getByText(/R-0101/)).toBeVisible();
  await expect(page.getByText(/R-0001/)).toHaveCount(0);
});
