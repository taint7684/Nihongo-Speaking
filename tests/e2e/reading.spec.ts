import { test, expect } from "@playwright/test";
test("Đọc theo câu, tua và dừng khi ẩn tab [MOCK]", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "SpeechSynthesisUtterance", {
      value: class {
        text: string;
        constructor(text: string) {
          this.text = text;
        }
      },
    });
    const mock = Object.assign(new EventTarget(), {
      getVoices: () => [{ name: "Test", voiceURI: "test", lang: "ja-JP" }],
      speak: (u: SpeechSynthesisUtterance) =>
        (document.body.dataset.line = u.text),
      pause: () => (document.body.dataset.action = "pause"),
      resume: () => (document.body.dataset.action = "resume"),
      cancel: () => {
        if (document.body) document.body.dataset.action = "cancel";
      },
    });
    Object.defineProperty(window, "speechSynthesis", { value: mock });
  });
  await page.goto("/reading");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).first().click();
  const body = page.locator("body");
  await click("Phát");
  await expect(body).toHaveAttribute("data-line", "リンです。");
  await click("Tạm dừng");
  await expect(body).toHaveAttribute("data-action", "pause");
  await click("Tiếp tục");
  await expect(body).toHaveAttribute("data-action", "resume");
  await click("+5s");
  await expect(body).toHaveAttribute("data-line", "ベトナムじんです。");
  await click("−5s");
  await expect(body).toHaveAttribute("data-line", "リンです。");
  await click("+5s");
  await click("Nghe lại");
  await expect(body).toHaveAttribute("data-line", "リンです。");
  await page.evaluate(() => {
    document.body.dataset.action = "playing";
    Object.defineProperty(document, "hidden", { value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(body).toHaveAttribute("data-action", "cancel");
});
test("Máy thiếu giọng Nhật vẫn hiện bài đọc", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "speechSynthesis", { value: undefined }),
  );
  await page.goto("/reading");
  await expect(page.getByText(/Máy chưa có giọng Nhật/)).toBeVisible();
  await expect(page.locator(".current-line")).toContainText("リンです。");
});
