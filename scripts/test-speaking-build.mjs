import { chromium, expect } from "@playwright/test";
import { preview } from "vite";
import { readFileSync, readdirSync } from "node:fs";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4195, strictPort: true },
});
const batch = readdirSync("content/v3")
  .filter((f) => /^lot-\d\d\.json$/.test(f))
  .sort()
  .flatMap((f) => JSON.parse(readFileSync("content/v3/" + f, "utf8")));
const browser = await chromium.launch();
const errors = [];
try {
  const ctx = await browser.newContext({
    baseURL: "http://127.0.0.1:4195",
    serviceWorkers: "block",
    viewport: { width: 390, height: 844 },
  });
  await ctx.route("**/*", (r) => {
    const url = new URL(r.request().url());
    if (url.pathname.startsWith("/api/")) errors.push(url.pathname);
    if (url.hostname !== "127.0.0.1" || url.pathname.startsWith("/api/"))
      return r.abort();
    return r.continue();
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(6000);
  page.on("pageerror", (e) => errors.push(e.name));
  await page.goto("/settings");
  await page.getByText("Thông tin của tôi", { exact: true }).click();
  await page.locator('input[name="name"]').fill("マイ");
  await page.getByText("Lưu thông tin", { exact: true }).click();
  await expect(page.getByText("Đã lưu thông tin luyện nói.")).toBeVisible();
  for (const lesson of batch) {
    await page.goto("/lessons");
    await page
      .locator(".stage select")
      .selectOption(String(Math.floor((lesson.lesson - 1) / 10)));
    await page
      .locator(".station")
      .nth((lesson.lesson - 1) % 10)
      .click();
    await expect(
      page.getByText(lesson.dialogues.D1[1].ja, { exact: false }).first(),
    ).toBeVisible();
    if (lesson.lesson === 1) {
      await page.getByText("Tập giới thiệu về mình").click();
      await expect(page.getByText(/マイです/)).toBeVisible();
    }
    if (lesson.lesson >= 20) {
      await page.getByText("D3 · Thân mật", { exact: true }).click();
      await expect(
        page
          .getByText(lesson.dialogues.D3[0].partner, { exact: false })
          .first(),
      ).toBeVisible();
      await page.getByText("D1 · Mẫu", { exact: true }).click();
    }
    for (let i = 1; i <= 4; i++) {
      await page.getByRole("button", { name: /Bước tiếp/ }).click();
      if (i === 1)
        await expect(page.getByText("Đổi cụm", { exact: true })).toBeVisible();
      if (i === 3) await expect(page.getByText(/Tầng 3 ·/)).toBeVisible();
    }
    await page.getByText("Về lộ trình", { exact: true }).click();
    await page.goto("/speaking");
    await expect(page.locator("main h2").first()).toHaveText(
      lesson.speaking[0].prompt,
    );
    await page.getByText("Xem mẫu trước").click();
    await expect(
      page.getByText(lesson.speaking[0].natural, { exact: true }),
    ).toBeVisible();
    console.log("AI-off", lesson.lesson);
    for (const useAI of [false, true]) {
      await page.goto("/speaking");
      if (useAI) await page.getByText("Luyện với AI", { exact: true }).click();
      for (const task of lesson.speaking) {
        await expect(page.locator("main h2").first()).toHaveText(task.prompt);
        await expect(
          page.getByText("Câu trả lời mẫu", { exact: true }),
        ).toHaveCount(0);
        const text = page.getByPlaceholder("Nhập hoặc chỉnh lời nói tại đây");
        await text.fill("はい。");
        await page.getByText("Nhận góp ý", { exact: true }).click();
        if (useAI) await expect(page.getByText(/403 ·/)).toBeVisible();
        await expect(text).toHaveValue("はい。");
        for (const sample of [task.easy, task.natural])
          await expect(
            page.getByText(sample, { exact: true }).first(),
          ).toBeVisible();
        await page.getByText("Câu tiếp", { exact: true }).click();
      }
    }
  }
  await page.goto("/skills");
  for (const name of [
    "Nghe và chêm",
    "Số chớp",
    "Đổi mức lịch sự",
    "Nói vòng",
    "Thay thế mẫu",
  ]) {
    await page.getByText(name, { exact: true }).first().click();
    await page.getByText("Đối chiếu mẫu", { exact: true }).click();
    await page.getByText("Đã nói · Tiếp", { exact: true }).click();
  }
  await page.goto("/stage");
  await page.getByText(/Tầng 3 ·/).click();
  await expect(page.getByText("Gợi ý thêm")).toHaveCount(0);
  await page.getByLabel("Lời đáp").fill("?");
  await page.getByRole("button", { name: "Đối chiếu", exact: true }).click();
  await expect(page.getByText(/máy nghe chưa đúng/)).toBeVisible();
  for (let k = 0; k < 8; k++)
    await page.getByText("Tự xác nhận đã nói", { exact: true }).click();
  await expect(page.getByText(/Bạn đã tự nói không cần gợi ý/)).toBeVisible();
  await page.goto("/progress");
  await expect(
    page.getByText("Tự nhiên · CHỜ người nghe", { exact: true }),
  ).toBeVisible();
  await page.getByText("Kiểm tra nói", { exact: true }).click();
  for (const level of ["N5", "N4"]) {
    await page.getByRole("combobox", { name: /Cấp độ/ }).selectOption(level);
    await expect(
      page.getByText(new RegExp("Kiểm tra nói " + level + " ·")),
    ).toBeVisible();
    const advance = page.getByText("Tự xác nhận đã nói", { exact: true });
    for (let turn = 0; turn < 100 && (await advance.isVisible()); turn++)
      await advance.click();
    await expect(page.getByText("Tự đánh giá", { exact: true })).toBeVisible();
  }
  await page.getByText("Bản đồ", { exact: true }).click();
  await expect(page.locator("main")).not.toContainText("Bản đồ ngữ pháp");
  await expect(page.locator("main")).not.toContainText("JLPT");
  await page.clock.install();
  await page.goto("/reflex");
  await page.getByText(/Phản xạ chớp ·/).click();
  for (let i = 0; i < 6; i++) {
    await page.getByText("Bấm khi bắt đầu đáp").click();
    await page.clock.fastForward(10000);
  }
  await expect(page.getByText(/Xong 60 giây/)).toBeVisible();
  await page.goto("/today");
  await page.getByText("Chuẩn", { exact: true }).click();
  await page.getByRole("button", { name: /Bắt đầu luyện nói/ }).click();
  for (let i = 0; i < 6; i++) {
    await expect(
      page.getByRole("heading", { name: new RegExp(i + 1 + "/6") }),
    ).toBeVisible();
    await page.clock.fastForward(300000);
    await page.getByText("Xong hoạt động", { exact: true }).click();
  }
  await expect(page.getByText("Đã đi hết buổi học")).toBeVisible();
  expect(errors).toEqual([]);
} finally {
  await browser.close();
  server.httpServer.close();
}
