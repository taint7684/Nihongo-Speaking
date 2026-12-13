import { test, expect } from "@playwright/test";
test("5 câu, ẩn mẫu, AI tắt và khách", async ({ page }) => {
  let calls = 0;
  await page.route("**/api/**", (r) => {
    calls++;
    return r.abort();
  });
  await page.goto("/speaking");
  for (let i = 0; i < 5; i++) {
    await expect(page.getByText("Vừa sức", { exact: true })).toHaveCount(0);
    await page.locator("textarea").fill("リンです。");
    if (i === 4) await page.getByText("Luyện với AI", { exact: true }).click();
    await page.getByText("Nhận góp ý", { exact: true }).click();
    await expect(page.getByText("Vừa sức", { exact: true })).toBeVisible();
    if (i === 4) await expect(page.getByText(/403/)).toBeVisible();
    await expect(page.locator("textarea")).toHaveValue("リンです。");
    await page.getByText("Câu tiếp", { exact: true }).click();
  }
  await page.getByText("Luyện lại 5 câu").click();
  await expect(page.locator("textarea")).toHaveValue("");
  expect(calls).toBe(0);
});
test("JLPT tự nhập lưu sau tải lại", async ({ page }) => {
  await page.goto("/progress");
  await page.getByLabel("Ghi chú kết quả").fill("Cần nghe lại phần 2");
  await page.getByText("Lưu lần tự kiểm").click();
  await expect(
    page.getByText("Cần nghe lại phần 2", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByText("Cần nghe lại phần 2", { exact: true }),
  ).toBeVisible();
});
