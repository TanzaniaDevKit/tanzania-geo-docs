import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { openExplorer, sitePaths } from "./support.mjs";

// Every page of the site, and the explorer in each of its states.
const pages = [
  ...sitePaths().map((path) => [path, path]),
  ["/explorer?id=TZ-REG-ARUSHA", "explorer, a region selected"],
  ["/explorer?id=TZ-WRD-TANGA-TANGA-MAJENGO", "explorer, a ward selected"],
  ["/explorer?q=Majengo", "explorer, ambiguous search"],
  ["/explorer?q=zzzz", "explorer, no results"],
];

const summary = (violations) =>
  violations.map((v) => `${v.id} (${v.impact}): ${v.help}\n    ${v.nodes.slice(0, 4).map((n) => n.target.join(" ")).join("\n    ")}`).join("\n");

for (const scheme of ["light", "dark"]) {
  test.describe(`${scheme} theme`, () => {
    test.use({ colorScheme: scheme });

    for (const [path, name] of pages) {
      test(`${name} has no WCAG 2.1 A or AA violations`, async ({ page }) => {
        if (path.startsWith("/explorer")) await openExplorer(page, path.slice("/explorer".length));
        else await page.goto(path);
        await page.waitForLoadState("networkidle");
        await expect(page.locator("html")).toHaveClass(scheme === "dark" ? /dark/ : /^(?!.*\bdark\b)/);
        const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
        expect(summary(results.violations)).toBe("");
      });
    }
  });
}

test.describe("structure", () => {
  test("the explorer exposes its lists, fields and status to assistive technology", async ({ page }) => {
    await openExplorer(page, "?id=TZ-WRD-ARUSHA-ARUMERU-AKHERI");
    for (const name of ["Regions", "Districts", "Wards"]) {
      // On a phone one section is shown at a time, so the lists are present
      // but only one is on screen.
      await expect(page.locator(`[role="listbox"][aria-label="${name}"]`)).toHaveCount(1);
    }
    await expect(page.locator('.tg-list [role="option"][aria-selected="true"]')).toHaveCount(3);
    await expect(page.getByRole("search")).toBeVisible();
    await expect(page.getByLabel("Search regions, districts and wards")).toBeVisible();
    await expect(page.getByRole("button", { name: "Copy ID" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Copy JSON" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Position in the hierarchy" })).toBeVisible();
    await expect(page.locator('.tg-details [role="status"]')).toHaveAttribute("aria-live", "polite");
  });

  test("headings descend in order on the landing page and the explorer", async ({ page }) => {
    for (const path of ["/", "/explorer?id=TZ-REG-ARUSHA"]) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const levels = await page.locator("main h1, main h2, main h3, main h4").evaluateAll((items) => items.filter((item) => item.offsetParent !== null).map((item) => Number(item.tagName[1])));
      expect(levels[0], path).toBe(1);
      expect(levels.filter((level) => level === 1).length, path).toBe(1);
      for (let i = 1; i < levels.length; i += 1) expect(levels[i] - levels[i - 1], `${path}: heading ${i}`).toBeLessThanOrEqual(1);
    }
  });

  test("the skip link is the first tab stop and moves to the content", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard test");
    await page.goto("/guide/introduction");
    await page.waitForLoadState("networkidle");
    await page.keyboard.press("Tab");
    const focused = page.locator(":focus");
    await expect(focused).toHaveText("Skip to content");
    await expect(focused).toBeVisible();
    // Exactly one skip link is offered.
    expect(await page.getByRole("link", { name: "Skip to content" }).count()).toBe(1);
    await page.keyboard.press("Enter");
    await expect(page.locator("#VPContent")).toBeFocused();
  });

  test("every page layout has one main landmark", async ({ page }) => {
    for (const path of ["/", "/explorer", "/guide/introduction"]) {
      await page.goto(path);
      await expect(page.locator("main"), path).toHaveCount(1);
    }
  });

  test("animation is switched off for people who ask for reduced motion", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    const duration = await page.locator(".tg-btn-primary").first().evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(Number.parseFloat(duration)).toBeLessThanOrEqual(0.01);
    await context.close();
  });
});

test.describe("themes", () => {
  test("the theme switch changes the theme, and the choice is kept", async ({ page, isMobile }) => {
    test.skip(isMobile, "the switch is inside the menu on small screens; covered in mobile.spec");
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    const light = await page.locator("body").evaluate((el) => getComputedStyle(el).backgroundColor);
    await page.locator(".VPNavBarAppearance button.VPSwitchAppearance").click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    const dark = await page.locator("body").evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(dark).not.toBe(light);
    await page.goto("/explorer");
    await expect(page.locator("html")).toHaveClass(/dark/);
  });
});
