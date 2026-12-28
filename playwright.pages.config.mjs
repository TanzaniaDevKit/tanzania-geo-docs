// Browser tests for the site as GitHub Pages would serve it: under a base path,
// from a static host that rewrites nothing.
//
//     npm run check:pages
//
// scripts/check-pages.mjs builds the site for the base path and then runs this
// configuration with the same DOCS_BASE and DOCS_OUT_DIR. The tests run
// against scripts/serve-pages.mjs, not `vitepress preview`.

import { defineConfig } from "@playwright/test";

const PORT = Number(process.env.TANZANIA_GEO_PAGES_PORT ?? 4174);
const BASE = `/${process.env.DOCS_BASE ?? "/"}/`.replace(/\/{2,}/g, "/");

export default defineConfig({
  testDir: "tests/pages",
  outputDir: "test-results/pages",
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  reporter: [["list"]],
  timeout: 30_000,
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    channel: "chrome",
    viewport: { width: 1440, height: 900 },
    trace: "retain-on-failure",
  },
  webServer: {
    command: `node scripts/serve-pages.mjs --port ${PORT}`,
    url: `http://127.0.0.1:${PORT}${BASE}`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
