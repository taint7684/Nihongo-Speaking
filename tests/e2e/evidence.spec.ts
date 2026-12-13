import { test, expect } from "@playwright/test";
test("Hồ sơ phân biệt người học, người nghe và cấp độ", async ({ page }) => {
  await page.goto("/progress");
  const main = page.locator("main");
  await expect(main.getByText(/Chờ xác nhận/)).toHaveCount(6);
  await main.getByText(/Độc thoại ·/).click();
  const f = main.locator("details").first();
  await f.locator("[name=date]").fill("2026-12-10");
  await f.locator("textarea").fill("Bài nói về Kyoto");
  await f.locator("[type=checkbox]").check();
  await f.getByText("Lưu bằng chứng").click();
  await expect(main.getByText(/Độc thoại · Đã xác nhận/)).toBeVisible();
  await main.getByLabel("Cấp độ").selectOption("N5");
  await expect(main.getByText(/Chờ xác nhận/)).toHaveCount(6);
  await main.getByText(/Người nghe hiểu ·/).click();
  const download = page.waitForEvent("download");
  await main.getByText("Xuất phiếu trống").click();
  expect((await download).suggestedFilename()).toContain("N5.md");
  await main.getByText("Người nghe điền phiếu").click();
  const form = main.locator("form").filter({ hasText: "Lưu phiếu người nghe" });
  await form.locator("[name=name]").fill("Aki");
  await form.locator("[name=date]").fill("2026-12-10");
  for (const item of await form.locator("select").all())
    await item.selectOption({ index: 1 });
  for (const k of [2, 4]) await form.locator("[name=q" + k + "]").fill("Ổn");
  await form.locator("[name=q1]").fill("1");
  for (const box of await form.locator("[type=checkbox]").all())
    await box.check();
  await form.getByText("Lưu phiếu người nghe").click();
  await expect(main.getByText(/Người nghe hiểu · Đã xác nhận/)).toBeVisible();
});
test("Hai bài nói không tự xác nhận cổng", async ({ page }) => {
  await page.goto("/progress");
  const main = page.locator("main");
  await main.getByText("Kiểm tra nói", { exact: true }).click();
  for (const level of ["N5", "N4"]) {
    await main.getByLabel("Cấp độ").selectOption(level);
    for (let i = 0; i < (level === "N4" ? 13 : 11); i++)
      await main.getByText("Tự xác nhận đã nói").click();
    for (const select of await main.locator("form select").all())
      await select.selectOption({ index: 2 });
    await main.getByText("Lưu tự đánh giá").click();
    await expect(main.getByText("Đã lưu tự đánh giá " + level)).toBeVisible();
  }
  await main.getByText("Hồ sơ", { exact: true }).click();
  await expect(main.getByText(/Chờ xác nhận/)).toHaveCount(6);
});
test("JLPT kiểm ngưỡng từng phần, không gọi API", async ({ page }) => {
  let calls = 0;
  await page.route("**/api/**", (r) => {
    calls++;
    return r.abort();
  });
  await page.goto("/progress");
  const main = page.locator("main");
  await main.getByText("JLPT", { exact: true }).click();
  for (const mode of ["Nghe", "Từ vựng", "Ngữ pháp", "Đọc"]) {
    await main.getByText(mode, { exact: true }).first().click();
    await main.locator("button[lang=ja]").first().click();
    await expect(main.getByText("Câu kế tiếp")).toBeVisible();
  }
  await main.getByLabel("Ghi chú kết quả").fill("N4");
  await main.getByLabel(/Tôi có điểm/).check();
  await main.locator("[name=language]").fill("90");
  await main.locator("[name=listening]").fill("18");
  await main.getByText("Lưu lần tự kiểm").click();
  await expect(main.getByText(/Có mục cần ôn thêm/)).toBeVisible();
  expect(calls).toBe(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
