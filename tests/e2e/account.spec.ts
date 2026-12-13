import { test, expect } from "@playwright/test";
import { createRequire } from "node:module";
const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");

test("P2 • tệp khách, xem trước, nhập hai lần và kiểm hash ở hồ sơ sạch", async ({
  page,
  browser,
}, testInfo) => {
  await page.goto("/settings");
  const hash = page.getByTestId("hash");
  await expect(hash).toHaveText(/^[0-9a-f]{64}$/);
  const initial = await hash.innerText();
  await page.locator("main").getByText("Bật nền tối").click();
  await expect(hash).not.toHaveText(initial);
  const expected = await hash.innerText();
  const download = page.waitForEvent("download");
  await page.getByText("Xuất sao lưu JSON").click();
  const path = await (await download).path();
  const second = await browser.newPage({
    viewport: { width: 360, height: 800 },
  });
  try {
    await second.goto(new URL("/settings", page.url()).href);
    const output = second.getByTestId("hash");
    await expect(output).toHaveText(initial);
    const input = second.locator('input[accept*="json"]');
    await input.setInputFiles(path);
    await expect(second.getByText(/Thêm 1 · Bỏ 0 · Trùng 0/)).toBeVisible();
    await expect(output).toHaveText(initial);
    await second.getByText("Xác nhận nhập").click();
    await expect(output).toHaveText(expected);
    await input.setInputFiles(path);
    await expect(second.getByText(/Thêm 0 · Bỏ 0 · Trùng 1/)).toBeVisible();
    await second.getByText("Xác nhận nhập").click();
    await expect(output).toHaveText(expected);
    expect(
      await second.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(360);
    await second.addScriptTag({ path: axePath });
    const violations = await second.evaluate(async () =>
      (await Reflect.get(window, "axe").run()).violations
        .filter((v) => ["serious", "critical"].includes(v.impact))
        .map((v) => v.id),
    );
    expect(violations).toEqual([]);
    await second.screenshot({
      path: testInfo.outputPath("settings-dark.png"),
      fullPage: true,
    });
  } finally {
    await second.close();
  }
});
test("P2 • ConnectionGate giữ được cài đặt khi offline", async ({
  page,
  context,
}) => {
  await page.goto("/today");
  await page.getByRole("button", { name: /Bắt đầu luyện nói/ }).waitFor();
  await context.setOffline(true);
  await page.getByRole("button", { name: /Bắt đầu luyện nói/ }).click();
  await expect(page.getByText("Đang chờ mạng")).toBeVisible();
  await context.setOffline(false);
  await expect(page.getByText("Đang chờ mạng")).toHaveCount(0);
});

test("P2 • chỉ bước học đã xác nhận mới hiện sau khi tải lại", async ({
  page,
}) => {
  await page.goto("/dialogue");
  await page.getByText("Xác nhận đã tự luyện bước này").click();
  await expect(page.getByText("Đã lưu bước này")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Đã lưu bước này")).toBeVisible();
  await page.getByText("Thoát", { exact: true }).click();
  await expect(
    page.locator(".station").first().locator(".dots .filled"),
  ).toHaveCount(1);
});
