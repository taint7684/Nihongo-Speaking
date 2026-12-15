import { test, expect } from "@playwright/test";
test.use({
  launchOptions: {
    args: [
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
    ],
  },
});
test("[MOCK] Dừng ghi giữ âm trên thiết bị, JSON chỉ có ID", async ({
  page,
}) => {
  await page.goto("/speaking");
  await page.getByRole("button", { name: "Bật mic" }).click();
  await expect(page.getByRole("button", { name: "Dừng ghi" })).toBeVisible();
  await page.waitForTimeout(700);
  await page.getByRole("button", { name: "Dừng ghi" }).click();
  await expect(page.locator("main audio").first()).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
          const req = indexedDB.open("nihongo-speaking");
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        });
        const count = await new Promise<number>((resolve, reject) => {
          const req = db
            .transaction("recordings")
            .objectStore("recordings")
            .count();
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        });
        db.close();
        return count;
      }),
    )
    .toBe(1);
  await page.goto("/settings");
  await expect(page.getByLabel("Bản ghi trên máy")).toHaveCount(1);
  const pending = page.waitForEvent("download");
  await page.getByText("Xuất sao lưu JSON").click();
  const stream = await (await pending).createReadStream();
  let json = "";
  for await (const part of stream) json += part.toString();
  expect(json).not.toContain("audio/webm");
  expect(json).not.toContain('"blob"');
  expect(
    JSON.parse(json).parts.events.some(
      (e: { payload: { recordingId?: string } }) => !!e.payload.recordingId,
    ),
  ).toBe(true);
});
