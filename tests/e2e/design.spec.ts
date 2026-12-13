import { test, expect } from "@playwright/test";
test("P1 • giữ giao diện, chuyển màn và góp ý không gọi AI", async ({
  page,
}) => {
  let requests = 0;
  await page.route("**/api/**", (route) => {
    requests++;
    return route.abort();
  });
  await page.goto("/speaking");
  await page.getByRole("button", { name: "Bật nền tối" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.locator("textarea").fill("リンです。");
  await page.getByText("Nhận góp ý", { exact: true }).click();
  await expect(
    page.getByText("Câu trả lời mẫu", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Câu tiếp" }).click();
  await expect(page.locator("textarea")).toHaveValue("");
  expect(requests).toBe(0);
});
test("P1 • trạng thái trống và liên kết YouTube", async ({ page }) => {
  await page.goto("/vocab");
  await page.getByRole("searchbox").fill("xyzxyz");
  await expect(page.getByText("Chưa tìm thấy từ")).toBeVisible();
  await page.route("https://www.youtube-nocookie.com/**", (route) =>
    route.abort(),
  );
  await page.goto("/shadowing");
  await page.locator("summary").click();
  await page
    .getByLabel("Liên kết YouTube")
    .fill("https://youtu.be/abcdeFG_1-2?si=tag");
  await expect(page.locator("iframe")).toHaveAttribute(
    "src",
    /embed\/abcdeFG_1-2/,
  );
  await page.getByText("Dùng bài audio thay thế").click();
  await expect(page.locator("iframe")).toHaveCount(0);
});

test("P1 • mở bài và tiếp tục đúng bước trong tab", async ({ page }) => {
  await page.goto("/lessons");
  await page.getByRole("button", { name: /Tự giới thiệu khi gặp/ }).click();
  await page.getByText("Bước tiếp").click();
  await page.getByText("Thoát", { exact: true }).click();
  await page.getByRole("button", { name: /Tự giới thiệu khi gặp/ }).click();
  await expect(
    page.getByRole("heading", { name: "Thay một cụm" }),
  ).toBeVisible();
});
test("P1 • chỉ bật gợi ý từ bài 11 theo yêu cầu và không gọi dịch vụ AI", async ({
  page,
}) => {
  let calls = 0;
  await page.route("**/api/**", (r) => {
    calls++;
    return r.abort();
  });
  await page.goto("/reflex");
  await page.locator(".current").click();
  await page.locator("dialog select").selectOption("11");
  await expect(
    page.getByText("Tôi mua ba táo.", { exact: true }),
  ).not.toBeVisible();
  await page.getByText("Xem nghĩa", { exact: true }).click();
  await expect(
    page.getByText("Tôi mua ba táo.", { exact: true }),
  ).toBeVisible();
  for (let i = 0; i < 10; i++) {
    await page.getByText("Lật thẻ xem đáp án").click();
    await page.locator(".grades").getByText("Đã biết").click();
  }
  await expect(page.getByText(/Đã biết 10\/10/)).toBeVisible();
  expect(calls).toBe(0);
});
