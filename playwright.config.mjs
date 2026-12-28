// Browser tests for the built site.
//
//     npm run build && npm run test:e2e
//
// The tests run against `vitepress preview`, which serves docs/.vitepress/dist:
// the same files a deployment would serve. They use the Google Chrome that is
// installed on the machine (channel "chrome"), so no browser is downloaded.

import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.TANZANIA_GEO_DOCS_PORT ?? 4173);

export default defineConfig({
  testDir: "tests/e2e",
  outputDir: "test-results",
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  reporter: [["list"]],
  timeout: 30_000,
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: "chrome",
    trace: "retain-on-failure",
  },
  webServer: {
    command: `npx vitepress preview docs --port ${PORT}`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
  projects: [
    {
      name: "desktop",
      testIgnore: /mobile\.spec/,
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      name: "mobile",
      testMatch: /(mobile|accessibility)\.spec/,
      use: { ...devices["Pixel 7"], channel: "chrome" },
    },
  ],
});
