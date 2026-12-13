import { test, expect } from "@playwright/test";
test("Hoàn thành cả bộ và đổi 15 câu mới", async ({ page }) => {
  await page.goto("/grammar");
  const qs = page.locator(".question");
  await expect(qs).toHaveCount(15);
  const first = await qs.first().innerText();
  for (let i = 0; i < 15; i++) {
    const q = qs.nth(i);
    if (await q.locator("form").count()) {
      await q.locator("input:not([type=checkbox])").fill("desu");
      if (await q.locator("input[type=checkbox]").count())
        await q.locator("input[type=checkbox]").check();
      await q.locator("form button").click();
    } else if ((await q.innerText()).includes("Ghép câu")) {
      const chips = q.locator(".row button");
      const n = await chips.count();
      for (let j = 0; j < n; j++) await chips.nth(j).click();
    } else await q.locator(".row button").first().click();
    await expect(q.locator('.tint[role="status"]')).toBeVisible();
  }
  await page.getByText("Làm tiếp 15 câu mới").click();
  await expect(qs).toHaveCount(15);
  await expect(qs.first()).not.toHaveText(first);
  await expect(qs.locator('.tint[role="status"]')).toHaveCount(0);
});
test("Buổi 30 phút với đồng hồ giả lập, AI tắt", async ({ page }) => {
  let calls = 0;
  await page.route("**/api/**", (route) => {
    calls++;
    return route.abort();
  });
  await page.clock.install();
  await page.goto("/today");
  await page.getByText("Chuẩn", { exact: true }).click();
  await page.getByText("Bắt đầu luyện nói").click();
  for (let i = 0; i < 5; i++) {
    await expect(page.getByText("Xong hoạt động")).toBeVisible();
    await page.clock.fastForward(360000);
    await page.getByText("Xong hoạt động").click();
  }
  await expect(page.getByText(/Thời gian thực 30 phút/)).toBeVisible();
  expect(calls).toBe(0);
});
test("Bố cục ảnh, thẻ và ngữ pháp", async ({ page }, info) => {
  const width = info.project.name === "chromium" ? 1440 : 360;
  await page.setViewportSize({ width, height: 900 });
  for (const route of [
    "pictures",
    "vocab",
    "reflex",
    "grammar",
    "reading",
    "sounds",
    "speaking",
    "shadowing",
  ]) {
    await page.goto("/" + route);
    await page.locator("main .box").first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    expect
      .soft(
        await page.evaluate(() => document.documentElement.scrollWidth),
        route,
      )
      .toBe(width);
    await page.screenshot({
      scale: "css",
      path: "audit/course/" + route + "-" + width + ".png",
    });
  }
});

test("API từ chối khách cả văn bản và giọng nói", async ({ request }) => {
  for (const data of [{ text: "はい" }, Buffer.from("sample")]) {
    const r = await request.post("/api/conversation", { data });
    expect(r.status()).toBe(403);
  }
});
