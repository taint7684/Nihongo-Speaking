import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.setContent(
    "<style>*{margin:0}svg{width:100%;display:block}</style>" +
      readFileSync("public/icon.svg", "utf8"),
  );
  for (const width of [192, 512]) {
    await page.setViewportSize({ width, height: width });
    await page.screenshot({
      path: "public/icon-" + width + ".png",
      omitBackground: true,
    });
  }
} finally {
  await browser.close();
}
