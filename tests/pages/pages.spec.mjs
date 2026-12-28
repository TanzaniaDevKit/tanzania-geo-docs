// The site under a base path, on a host that behaves as GitHub Pages does.
// Run by `npm run check:pages`; see playwright.pages.config.mjs.

import { readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const BASE = `/${process.env.DOCS_BASE ?? "/"}/`.replace(/\/{2,}/g, "/");
const DIST = resolve(ROOT, "docs", process.env.DOCS_OUT_DIR ?? ".vitepress/dist");

/** Every page of the build, as the address a visitor would open. */
const addresses = [];
(function collect(folder, prefix) {
  for (const name of readdirSync(folder).sort()) {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) {
      if (name !== "assets") collect(path, `${prefix}${name}/`);
    } else if (name.endsWith(".html") && name !== "404.html") {
      addresses.push(`${BASE}${prefix}${name.replace(/\.html$/, "")}`.replace(/(^|\/)index$/, "$1"));
    }
  }
})(DIST, "");

function watch(page) {
  const problems = [];
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(`console: ${message.text()}`);
  });
  page.on("pageerror", (error) => problems.push(`error: ${error.message}`));
  page.on("requestfailed", (request) => problems.push(`failed: ${request.url()}`));
  page.on("response", (response) => {
    if (response.status() >= 400) problems.push(`${response.status()}: ${response.url()}`);
  });
  return problems;
}

test("the build is the whole site", () => {
  expect(addresses.length).toBe(27);
});

test.describe("direct navigation and refresh", () => {
  for (const address of addresses) {
    test(`${address} opens directly, and again after a refresh`, async ({ page }) => {
      const problems = watch(page);
      const response = await page.goto(address);
      expect(response.status()).toBe(200);
      await page.waitForLoadState("networkidle");
      await expect(page.locator("h1")).toHaveCount(1);
      const heading = (await page.locator("h1").textContent()).trim();
      expect(heading).not.toBe("");
      await expect(page.locator(".tg-banner a")).toHaveAttribute("href", `${BASE}guide/installation`);

      const again = await page.reload();
      expect(again.status()).toBe(200);
      await page.waitForLoadState("networkidle");
      expect((await page.locator("h1").textContent()).trim()).toBe(heading);
      expect(new URL(page.url()).pathname).toBe(address);
      expect(problems).toEqual([]);
    });
  }
});

test.describe("moving around the site", () => {
  test("links in the page keep the base path, and the page they open survives a refresh", async ({ page }) => {
    const problems = watch(page);
    await page.goto(BASE);
    await page.waitForLoadState("networkidle");
    await page.locator(".tg-hero a", { hasText: "Explore Data" }).first().click();
    await expect(page).toHaveURL(new RegExp(`${BASE}explorer$`));
    await expect(page.locator(".tg-explorer")).toBeVisible();

    await page.locator(".VPNavBarMenu a", { hasText: "Guide" }).first().click();
    await expect(page).toHaveURL(new RegExp(`${BASE}guide/introduction$`));
    await expect(page.locator("h1")).toContainText("Introduction");

    await page.locator(".VPSidebar a", { hasText: "Installation" }).first().click();
    await expect(page).toHaveURL(new RegExp(`${BASE}guide/installation$`));
    await page.reload();
    await expect(page.locator("h1")).toContainText("Installation");

    // The site title goes to the home page of the site, not of the host.
    await page.locator(".VPNavBarTitle a").first().click();
    await expect(page).toHaveURL(new RegExp(`${BASE}$`));
    await expect(page.locator(".tg-hero-name")).toHaveText("TanzaniaGeo");
    expect(problems).toEqual([]);
  });

  test("the logo and the icon load from the base path", async ({ page }) => {
    await page.goto(`${BASE}guide/introduction`);
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", `${BASE}logo.svg`);
    const logo = page.locator(".VPNavBarTitle img").first();
    await expect(logo).toHaveAttribute("src", `${BASE}logo.svg`);
    expect(await logo.evaluate((image) => image.complete && image.naturalWidth > 0)).toBe(true);
  });

  test("site search opens a result under the base path", async ({ page }) => {
    await page.goto(`${BASE}guide/introduction`);
    await page.waitForLoadState("networkidle");
    await page.locator(".VPNavBarSearch button").first().click();
    const box = page.locator(".VPLocalSearchBox");
    await expect(box).toBeVisible();
    await box.locator("input").first().fill("ambiguous locations");
    await expect(box.locator(".result").first()).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(`${BASE}guide/ambiguous-locations`));
    await expect(page.locator("h1")).toContainText("Ambiguous");
  });
});

test.describe("the explorer", () => {
  test("a deep link opens the record, survives a refresh, and stays under the base path when the selection changes", async ({ page }) => {
    const problems = watch(page);
    await page.goto(`${BASE}explorer?id=TZ-WRD-TANGA-TANGA-MAJENGO`);
    await page.locator(".tg-body").waitFor();
    await page.waitForLoadState("networkidle");
    const id = page.locator('.tg-details [data-field="id"]');
    await expect(id).toHaveText("TZ-WRD-TANGA-TANGA-MAJENGO");
    await page.reload();
    await expect(id).toHaveText("TZ-WRD-TANGA-TANGA-MAJENGO");

    await page.waitForLoadState("networkidle");
    await page
      .getByRole("listbox", { name: "Regions", exact: true })
      .locator(".tg-row", { has: page.locator(".tg-row-name", { hasText: /^Arusha$/ }) })
      .click();
    await expect(id).toHaveText("TZ-REG-ARUSHA");
    const url = new URL(page.url());
    expect(url.pathname).toBe(`${BASE}explorer`);
    expect(url.searchParams.get("id")).toBe("TZ-REG-ARUSHA");
    expect(problems).toEqual([]);
  });

  test("the home page's example opens in the explorer", async ({ page }) => {
    await page.goto(BASE);
    await page.waitForLoadState("networkidle");
    await page.locator("a", { hasText: "Open it in the explorer" }).click();
    await expect(page).toHaveURL(new RegExp(`${BASE}explorer\\?id=TZ-WRD-ARUSHA-ARUMERU-AKHERI$`));
    await expect(page.locator('.tg-details [data-field="id"]')).toHaveText("TZ-WRD-ARUSHA-ARUMERU-AKHERI");
  });
});

test.describe("addresses that do not exist", () => {
  test("an unknown address shows the not-found page, with a way back to the site", async ({ page }) => {
    const response = await page.goto(`${BASE}no-such-page`);
    expect(response.status()).toBe(404);
    await expect(page.locator("body")).toContainText(/404|not found/i);
    await page.waitForLoadState("networkidle");
    await page.locator(".NotFound a.link").click();
    await expect(page).toHaveURL(new RegExp(`${BASE}$`));
    await expect(page.locator(".tg-hero-name")).toHaveText("TanzaniaGeo");
  });

  test("the site is not served outside its base path", async ({ page }) => {
    test.skip(BASE === "/", "the base path is the root");
    const response = await page.goto("/guide/introduction");
    expect(response.status()).toBe(404);
  });
});
