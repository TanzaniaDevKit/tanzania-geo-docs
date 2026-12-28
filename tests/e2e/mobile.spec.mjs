import { expect, test } from "@playwright/test";
import { field, list, openExplorer, row, sitePaths } from "./support.mjs";

// Runs in the "mobile" project: a 412 x 839 phone viewport with touch.

test.describe("layout", () => {
  for (const path of sitePaths()) {
    test(`${path} does not scroll sideways`, async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(scrollWidth, `${path}: page is ${scrollWidth}px wide in a ${clientWidth}px viewport`).toBeLessThanOrEqual(clientWidth);
    });
  }

  test("the banner fits on one line", async ({ page }) => {
    await page.goto("/");
    const box = await page.locator(".tg-banner").boundingBox();
    expect(box.height).toBeLessThanOrEqual(40);
    await expect(page.locator(".tg-banner-long")).toBeHidden();
  });

  test("the landing page's calls to action are visible without scrolling sideways", async ({ page }) => {
    await page.goto("/");
    for (const name of ["Explore Data", "Get Started", "View Documentation"]) {
      const link = page.locator(".tg-hero").getByRole("link", { name });
      await expect(link).toBeVisible();
      const box = await link.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize().width);
    }
  });
});

test.describe("navigation", () => {
  test("the menu opens and reaches the documentation", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.locator(".VPNavBarHamburger").click();
    const screen = page.locator(".VPNavScreen");
    await expect(screen).toBeVisible();
    await screen.getByRole("link", { name: "Explorer" }).click();
    await expect(page).toHaveURL(/\/explorer$/);
    await expect(page.locator(".tg-explorer")).toBeVisible();
  });

  test("the sidebar opens from a documentation page", async ({ page }) => {
    await page.goto("/guide/introduction");
    await page.waitForLoadState("networkidle");
    await page.locator(".VPLocalNav button.menu").click();
    const sidebar = page.locator(".VPSidebar");
    await expect(sidebar).toBeVisible();
    await sidebar.getByRole("link", { name: "Ambiguous locations", exact: true }).click();
    await expect(page.locator("h1")).toHaveText(/Ambiguous locations/);
  });

  test("the theme can be switched from the menu", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.locator(".VPNavBarHamburger").click();
    await page.locator(".VPNavScreen button.VPSwitchAppearance").click();
    await expect(page.locator("html")).toHaveClass(/dark/);
  });
});

test.describe("explorer", () => {
  test("shows one section at a time and advances region, district, ward, details", async ({ page }) => {
    await openExplorer(page);
    const tabs = page.getByRole("group", { name: "Section shown" });
    await expect(tabs).toBeVisible();
    await expect(tabs.getByRole("button", { pressed: true })).toHaveText("Regions");
    await expect(list(page, "Regions")).toBeVisible();
    await expect(page.locator('[data-pane-id="district"]')).toBeHidden();
    await expect(page.locator('[data-pane-id="details"]')).toBeHidden();

    await row(page, "Regions", "Arusha").tap();
    await expect(tabs.getByRole("button", { pressed: true })).toHaveText("Districts");
    await expect(list(page, "Districts")).toBeVisible();
    await expect(list(page, "Regions")).toBeHidden();

    await row(page, "Districts", "Arumeru").tap();
    await expect(tabs.getByRole("button", { pressed: true })).toHaveText("Wards");
    await expect(list(page, "Wards").locator(".tg-row")).toHaveCount(53);

    await row(page, "Wards", "Akheri").tap();
    await expect(tabs.getByRole("button", { pressed: true })).toHaveText("Details");
    await expect(field(page, "id")).toBeVisible();
    await expect(field(page, "id")).toHaveText("TZ-WRD-ARUSHA-ARUMERU-AKHERI");

    await tabs.getByRole("button", { name: "Regions" }).tap();
    await expect(row(page, "Regions", "Arusha")).toHaveAttribute("aria-selected", "true");
  });

  test("search results and details work on a phone", async ({ page }) => {
    await openExplorer(page);
    await page.locator("#tg-query").fill("Majengo");
    await expect(page.locator('[data-note="ambiguous"]')).toContainText("20 wards share the name “Majengo”");
    const rows = list(page, "Search results").locator(".tg-row");
    await rows.first().tap();
    await expect(field(page, "name")).toBeVisible();
    await expect(field(page, "name")).toHaveText("Majengo");
    await expect(page.locator(".tg-details [data-note='shared-name']")).toBeVisible();
  });

  test("touch targets in the lists are at least 44 pixels high", async ({ page }) => {
    await openExplorer(page);
    const heights = await list(page, "Regions").locator(".tg-row").evaluateAll((items) => items.slice(0, 5).map((item) => item.getBoundingClientRect().height));
    for (const height of heights) expect(height).toBeGreaterThanOrEqual(44);
  });

  test("a wide table scrolls inside itself, not the page", async ({ page }) => {
    await page.goto("/reference/api");
    await page.waitForLoadState("networkidle");
    const table = page.locator(".vp-doc table").first();
    const { scrolls, pageWidth, viewport } = await table.evaluate((el) => ({
      scrolls: el.scrollWidth > el.clientWidth,
      pageWidth: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth,
    }));
    expect(scrolls).toBe(true);
    expect(pageWidth).toBeLessThanOrEqual(viewport);
  });
});
