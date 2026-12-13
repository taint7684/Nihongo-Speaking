import { test, expect } from "@playwright/test";
test("ảnh lớn và bài ngữ pháp theo bộ", async ({ page }) => {
  await page.goto("/pictures");
  const scene = page.locator(".scene-open");
  await expect(scene).toBeVisible();
  expect((await scene.boundingBox())!.width).toBeGreaterThan(285);
  await scene.click();
  await expect(page.getByText("Đóng ảnh")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.goto("/grammar");
  await expect(page.locator(".question")).toHaveCount(15);
  await page.locator(".question").first().locator("button").first().click();
  await expect(
    page.locator(".question").first().locator("[role=status]"),
  ).toBeVisible();
  for (const label of ["Tổng hợp · 30 câu", "Kiểm tra · 30 câu"]) {
    await page.getByText(label, { exact: true }).click();
    await expect(page.locator(".question")).toHaveCount(30);
  }
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("từ khó độc lập và kiểm tra sau 10 câu", async ({ page }) => {
  await page.goto("/vocab");
  await page
    .locator(".grades")
    .getByText(/Từ khó/)
    .click();
  await expect(page.locator(".grades").getByText(/★/)).toBeVisible();
  await page.getByText("Lật thẻ", { exact: true }).click();
  await page.locator(".grades").getByText("Đã biết").click();
  await page.reload();
  await page.getByText("Từ khó", { exact: true }).click();
  await expect(page.locator(".grades").getByText(/★/)).toBeVisible();
  await page.goto("/reflex");
  for (let i = 0; i < 10; i++) {
    await page.locator(".grades").getByText("Đã biết").click();
    await expect(
      page.getByText("Đã biết " + (i + 1) + "/10", { exact: true }),
    ).toBeVisible();
  }
  await page.getByText("Để sau").click();
  await expect(page.getByText("Để sau")).toHaveCount(0);
  await page.reload();
  await expect(page.getByText(/Kiểm tra ngay/)).toBeVisible();
  await expect(page.getByText("Để sau")).toHaveCount(0);
});
test("tầng 3 AI tắt", async ({ page }) => {
  let calls = 0;
  await page.route("**/api/**", (r) => {
    calls++;
    return r.abort();
  });
  await page.goto("/dialogue");
  for (let i = 0; i < 3; i++) await page.getByText("Bước tiếp").click();
  await page.getByText(/Tầng 3 ·/).click();
  for (let i = 0; i < 6; i++)
    await page.getByText("Tự xác nhận đã nói").click();
  await expect(page.getByText(/Bạn đã tự nói/)).toBeVisible();
  expect(calls).toBe(0);
});

test("kiểm tra 10 câu ngay và quay lại thẻ", async ({ page }) => {
  await page.goto("/reflex");
  for (let i = 0; i < 10; i++) {
    await page.locator(".grades").getByText("Đã biết").click();
    await expect(
      page.getByText("Đã biết " + (i + 1) + "/10", { exact: true }),
    ).toBeVisible();
  }
  await page.getByText(/Kiểm tra ngay/).click();
  for (let i = 0; i < 10; i++) {
    await expect(
      page.getByText("Câu " + (i + 1) + " ·", { exact: false }),
    ).toBeVisible();
    await page.getByText("Đối chiếu đáp án").click();
    await page
      .getByText(i < 8 ? "Đúng và kịp nhịp" : "Ôn lại", { exact: true })
      .click();
  }
  await expect(page.getByText("Đã kiểm (8)")).toBeVisible();
  await expect(page.getByText("Đã biết (8)")).toBeVisible();
});
