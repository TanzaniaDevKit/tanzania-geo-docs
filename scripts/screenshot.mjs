// Takes screenshots of pages for a visual check during development.
//
//     node scripts/screenshot.mjs <output-folder> [base-url] [path ...]
//
// Uses the Chrome installed on this machine through Playwright.

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const [folder, base = "http://localhost:5173", ...paths] = process.argv.slice(2);
if (!folder) {
  console.error("usage: node scripts/screenshot.mjs <output-folder> [base-url] [path ...]");
  process.exit(2);
}
mkdirSync(folder, { recursive: true });

const pages = paths.length ? paths : ["/", "/explorer"];
const views = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

const browser = await chromium.launch({ channel: "chrome" });
for (const view of views) {
  for (const scheme of ["light", "dark"]) {
    const context = await browser.newContext({
      viewport: { width: view.width, height: view.height },
      colorScheme: scheme,
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    for (const path of pages) {
      await page.goto(base + path, { waitUntil: "networkidle" });
      const name = `${path.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home"}-${view.name}-${scheme}.png`;
      await page.screenshot({ path: join(folder, name), fullPage: process.env.FULL_PAGE !== "0" });
      console.log(name);
    }
    await context.close();
  }
}
await browser.close();
