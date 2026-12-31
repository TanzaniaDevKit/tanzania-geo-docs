import { expect, test } from "@playwright/test";
import { canonical, sitePaths, watch } from "./support.mjs";

const paths = sitePaths();

test.describe("every page", () => {
  test("the site has the pages the navigation promises", () => {
    expect(paths.length).toBe(27);
  });

  for (const path of paths) {
    test(`${path} loads without errors`, async ({ page }) => {
      const problems = watch(page);
      const response = await page.goto(path);
      expect(response.status()).toBe(200);
      await page.waitForLoadState("networkidle");
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).not.toBeEmpty();
      await expect(page).toHaveTitle(/TanzaniaGeo/);
      // The version banner is on every page.
      await expect(page.locator(".tg-banner")).toContainText("Version 0.1.0");
      await expect(page.locator(".tg-banner a")).toHaveAttribute("href", "/guide/installation");
      expect(problems).toEqual([]);
    });
  }

  test("an unknown address shows the not-found page", async ({ page }) => {
    const response = await page.goto("/no-such-page");
    expect(response.status()).toBe(404);
    await expect(page.locator("body")).toContainText(/404|not found/i);
  });
});

test.describe("landing page", () => {
  test("states the brand, the tagline and the supporting message", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toContainText("TanzaniaGeo");
    await expect(page.locator("h1")).toContainText("Geographical data made simple.");
    await expect(page.locator(".tg-hero-lead")).toContainText("Access Tanzania's geographical data through simple, consistent APIs and offline-ready SDKs.");
    await expect(page.locator(".tg-hero-pitch")).toHaveText("Consistent location data. Faster development. Built for developers.");
    await expect(page.locator(".tg-hero-pitch")).toBeInViewport();
    await expect(page.locator(".tg-hero-credit")).toContainText("Created by Fikiri SM.");
  });

  test("says what the project is, who made it and how to take part", async ({ page }) => {
    await page.goto("/");
    const text = (await page.locator("main").innerText()).replace(/\s+/g, " ");
    expect(text).toContain(
      "TanzaniaGeo is a free, community-driven developer project that provides consistent, developer-friendly geographical data for Tanzania. It helps developers integrate standardized location information into their applications, reduce inconsistencies across systems, and accelerate software development.",
    );
    expect(text).toContain("Developers can contribute corrections, improvements, tests, documentation and integrations.");
    expect(text).toContain("TanzaniaGeo — Geographical data made simple. Created by Fikiri SM.");
    const community = page.locator("section", { has: page.locator("#tg-community-title") });
    await expect(community.getByRole("link", { name: "How to contribute" })).toHaveAttribute("href", "/project/contributing");
    await expect(community.getByRole("link", { name: "Report an issue" })).toHaveAttribute("href", "/project/support");
    // Free and community-driven: nothing presents it as a paid or official product.
    expect(text).not.toMatch(/premium|pricing|subscription|enterprise plan|official government/i);
  });

  test("the three calls to action go where they say", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator(".tg-hero");
    await expect(hero.getByRole("link", { name: "Explore Data" })).toHaveAttribute("href", "/explorer");
    await expect(hero.getByRole("link", { name: "Get Started" })).toHaveAttribute("href", "/guide/quick-start");
    await expect(hero.getByRole("link", { name: "View Documentation" })).toHaveAttribute("href", "/guide/introduction");

    await hero.getByRole("link", { name: "Explore Data" }).click();
    await expect(page).toHaveURL(/\/explorer$/);
    await expect(page.locator("h1")).toContainText("Explore Tanzania's regions, districts and wards");
    await page.goBack();
    await hero.getByRole("link", { name: "Get Started" }).click();
    await expect(page.locator("h1")).toHaveText(/Quick start/);
    await page.goBack();
    await hero.getByRole("link", { name: "View Documentation" }).click();
    await expect(page.locator("h1")).toHaveText(/Introduction/);
  });

  test("the statistics are the canonical counts", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('[data-stat="regions"]')).toHaveText(String(canonical("regions").length));
    await expect(page.locator('[data-stat="districts"]')).toHaveText(String(canonical("districts").length));
    await expect(page.locator('[data-stat="wards"]')).toHaveText(canonical("wards").length.toLocaleString("en-US"));
  });

  test("shows a code example for each of the five SDKs", async ({ page }) => {
    await page.goto("/");
    const group = page.locator(".tg-hero-code .vp-code-group");
    await expect(group.locator(".tabs label")).toHaveText(["JavaScript", "Python", "PHP", "Laravel", "Dart"]);
    await expect(group.locator(".blocks > .active")).toContainText('getDistrictsByRegion("TZ-REG-ARUSHA")');
    await group.locator(".tabs label", { hasText: "Python" }).click();
    await expect(group.locator(".blocks > .active")).toContainText('get_districts_by_region("TZ-REG-ARUSHA")');
    await group.locator(".tabs label", { hasText: "Laravel" }).click();
    await expect(group.locator(".blocks > .active")).toContainText("Geo::districtsByRegion('TZ-REG-ARUSHA')");
    await group.locator(".tabs label", { hasText: "Dart" }).click();
    await expect(group.locator(".blocks > .active")).toContainText("TanzaniaGeo.getDistrictsByRegion('TZ-REG-ARUSHA')");
  });

  test("lists the five SDKs with their install commands, marked as not yet released", async ({ page }) => {
    await page.goto("/");
    const text = await page.locator("body").innerText();
    for (const command of [
      "npm install tanzania-geo",
      "pip install tanzania-geo",
      "composer require tanzaniadevkit/tanzania-geo",
      "composer require tanzaniadevkit/laravel-geo",
      "dart pub add tanzania_geo",
    ]) {
      expect(text).toContain(command);
    }
    expect(text).toMatch(/not yet released/i);
    expect(text).toContain("until the first releases, each SDK installs from its GitHub repository");
    for (const name of ["js", "python", "php", "laravel", "dart"]) {
      await expect(page.locator(`.tg-sdk a[href="https://github.com/TanzaniaDevKit/tanzania-geo-${name}"]`)).toHaveText("Source on GitHub");
    }
    for (const link of ["/sdk/javascript", "/sdk/python", "/sdk/php", "/sdk/laravel", "/sdk/dart"]) {
      await expect(page.locator(`main a[href="${link}"]`).first()).toBeVisible();
    }
  });

  test("the live search runs in the page, with no request", async ({ page }) => {
    await page.goto("/");
    const input = page.locator("#tg-live-query");
    await input.scrollIntoViewIfNeeded();
    // The site preloads the pages that links on screen point to. Let that
    // finish, then watch what typing a query does.
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1500);
    const requests = [];
    page.on("request", (request) => requests.push(request.url()));
    await input.fill("kariakoo");
    const first = page.locator(".tg-live-row").first();
    await expect(first).toContainText("Kariakoo");
    await expect(first).toHaveAttribute("href", "/explorer?id=TZ-WRD-DAR-ES-SALAAM-ILALA-KARIAKOO");
    await input.fill("zzzz");
    await expect(page.locator(".tg-live-row")).toHaveCount(0);
    await input.fill("kariakoo");
    await expect(first).toContainText("Kariakoo");
    expect(requests).toEqual([]);
    await first.click();
    await expect(page.locator('.tg-details [data-field="id"]')).toHaveText("TZ-WRD-DAR-ES-SALAAM-ILALA-KARIAKOO");
  });

  test("does not claim to be official", async ({ page }) => {
    await page.goto("/");
    const text = await page.locator("body").innerText();
    expect(text).toMatch(/not endorsed|not an official|has not endorsed/i);
    expect(text).toContain("National Bureau of Statistics");
  });
});

test.describe("navigation", () => {
  test("the top navigation reaches each section", async ({ page }) => {
    await page.goto("/");
    const nav = page.locator(".VPNavBarMenu");
    await nav.getByRole("link", { name: "Explorer" }).click();
    await expect(page).toHaveURL(/\/explorer$/);
    await nav.getByRole("link", { name: "Guide" }).click();
    await expect(page.locator("h1")).toHaveText(/Introduction/);
    await nav.getByRole("link", { name: "API" }).click();
    await expect(page.locator("h1")).toHaveText(/API reference/);
    await nav.getByRole("link", { name: "Dataset" }).click();
    await expect(page.locator("h1")).toHaveText(/Dataset structure/);
  });

  test("the sidebar lists the twenty required sections", async ({ page }) => {
    await page.goto("/guide/introduction");
    const sidebar = page.locator(".VPSidebar");
    for (const title of [
      "Introduction", "Installation", "Quick start",
      "JavaScript / TypeScript", "Python", "PHP", "Laravel", "Dart / Flutter",
      "API reference", "Dataset structure", "Location identifiers",
      "Search and lookup", "Ambiguous locations", "Offline usage", "Examples and recipes",
      "Data quality and limitations", "Contributing", "Changelog", "Roadmap", "Frequently asked questions",
    ]) {
      await expect(sidebar.getByRole("link", { name: title, exact: true }), title).toHaveCount(1);
    }
  });

  test("previous and next links walk the guide", async ({ page }) => {
    await page.goto("/guide/introduction");
    await page.locator(".pager-link.next").click();
    await expect(page.locator("h1")).toHaveText(/Installation/);
    await page.locator(".pager-link.next").click();
    await expect(page.locator("h1")).toHaveText(/Quick start/);
    await page.locator(".pager-link.prev").click();
    await expect(page.locator("h1")).toHaveText(/Installation/);
  });
});

test.describe("site search", () => {
  test("finds a page by its content and opens it", async ({ page }) => {
    await page.goto("/guide/introduction");
    await page.waitForLoadState("networkidle");
    await page.locator(".VPNavBarSearch button").first().click();
    const box = page.locator(".VPLocalSearchBox");
    await expect(box).toBeVisible();
    await box.locator("input").first().fill("ambiguous locations");
    const result = box.locator(".result").first();
    await expect(result).toBeVisible();
    await expect(box.locator(".results")).toContainText("Ambiguous locations");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/guide\/ambiguous-locations/);
  });

  test("finds an API operation", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.keyboard.press("ControlOrMeta+k");
    const box = page.locator(".VPLocalSearchBox");
    await expect(box).toBeVisible();
    await box.locator("input").first().fill("get_wards_by_district");
    await expect(box.locator(".results")).toContainText("get_wards_by_district");
  });
});

test.describe("documentation content", () => {
  test("the API reference documents all 23 operations for all five SDKs", async ({ page }) => {
    await page.goto("/reference/api");
    const operations = [
      "get_regions", "get_districts", "get_wards", "get_all_locations", "get_districts_by_region",
      "get_wards_by_district", "get_wards_by_region", "get_children", "get_region_by_id", "get_district_by_id",
      "get_ward_by_id", "get_location_by_id", "get_parent", "get_location_hierarchy", "get_region_by_name",
      "get_district_by_name", "get_ward_by_name", "search_regions", "search_districts", "search_wards",
      "search_locations", "get_dataset_info", "search_key",
    ];
    await expect(page.locator(".vp-doc h3")).toHaveCount(operations.length);
    for (const operation of operations) {
      const heading = page.locator(`h3#${operation.replaceAll("_", "-")}`);
      await expect(heading).toHaveCount(1);
    }
    // Each operation has a table of five signatures and a five-tab example.
    await expect(page.locator(".vp-doc .vp-code-group")).toHaveCount(operations.length + 1);
    const tabs = await page.locator(".vp-doc .vp-code-group").nth(1).locator(".tabs label").allInnerTexts();
    expect(tabs).toEqual(["JavaScript", "Python", "PHP", "Laravel", "Dart"]);
  });

  test("each SDK page lists its 23 methods and says it is not on its registry yet", async ({ page }) => {
    for (const [path, method] of [
      ["/sdk/javascript", "getWardsByDistrict(districtId: string): Ward[]"],
      ["/sdk/python", "get_wards_by_district(district_id: str) -> list[Ward]"],
      ["/sdk/php", "getWardsByDistrict(string $districtId): list<Ward>"],
      ["/sdk/laravel", "wardsByDistrict(string $districtId): list<Ward>"],
      ["/sdk/dart", "getWardsByDistrict(String districtId)"],
    ]) {
      await page.goto(path);
      const table = page.locator(".vp-doc table", { has: page.locator("th", { hasText: "Contract operation" }) });
      await expect(table.locator("tbody tr"), path).toHaveCount(23);
      await expect(table, path).toContainText(method);
      await expect(page.locator(".vp-doc .custom-block.info").first(), path).toContainText(/Not on (npm|PyPI|Packagist|pub\.dev) yet/);
    }
  });

  test("the installation page labels the commands as not yet working", async ({ page }) => {
    await page.goto("/guide/installation");
    await expect(page.locator(".custom-block.info").first()).toContainText("The packages are not on npm, PyPI, Packagist or pub.dev yet.");
    const text = await page.locator(".vp-doc").innerText();
    for (const command of ["npm install tanzania-geo", "pip install tanzania-geo", "composer require tanzaniadevkit/tanzania-geo", "composer require tanzaniadevkit/laravel-geo", "dart pub add tanzania_geo"]) {
      expect(text).toContain(command);
    }
  });

  test("the dataset pages state the provenance and the versions without claiming endorsement", async ({ page }) => {
    await page.goto("/data/origin");
    const origin = await page.locator(".vp-doc").innerText();
    expect(origin).toContain(
      "The TanzaniaGeo geographical dataset was compiled by consulting geographical information published in National Bureau of Statistics (NBS) books and publications. The project structures this information into developer-friendly formats to make Tanzanian geographical data easier to access and integrate into software applications.",
    );
    expect(origin).toContain("NBS does not endorse, own, maintain or sponsor it");
    expect(origin).not.toMatch(/origin (?:is|of the source file as) unknown/i);
    await page.goto("/data/structure");
    const structure = await page.locator(".vp-doc").innerText();
    expect(structure).toMatch(/Dataset version\s+0\.1\.0/);
    expect(structure).toMatch(/Schema version\s+1\.0\.0/);
    expect(structure).toMatch(/API contract version\s+1\.0\.0/);
    await page.goto("/guide/ambiguous-locations");
    const ambiguous = await page.locator(".vp-doc").innerText();
    expect(ambiguous).toContain("244");
    expect(ambiguous).toContain("246");
  });

  test("the software is MIT licensed and the dataset is never said to be", async ({ page }) => {
    await page.goto("/project/licensing");
    const licensing = (await page.locator(".vp-doc").innerText()).replace(/\s+/g, " ");
    expect(licensing).toMatch(/Software licence\s+MIT/);
    expect(licensing).toMatch(/copyright (\(c\)|©) 2026 Fikiri SM/i);
    expect(licensing).toContain("It does not cover the geographical dataset");
    expect(licensing).toContain("No licence has been assigned to the dataset.");
    expect(licensing).toContain("NBS does not endorse, own, maintain or sponsor TanzaniaGeo");
    for (const path of ["/", "/project/licensing", "/project/faq", "/data/origin", "/explorer"]) {
      await page.goto(path);
      const text = (await page.locator("body").innerText()).replace(/\s+/g, " ");
      expect(text, path).not.toMatch(/\b(data|dataset)\b[^.]{0,60}\b(is|are) (MIT|open)[- ]licensed/i);
      expect(text, path).not.toMatch(/\b(data|dataset)\b[^.]{0,40}\b(released|licensed) under (the )?MIT/i);
    }
  });

  test("the explorer carries the dataset's source attribution and licence status", async ({ page }) => {
    await page.goto("/explorer");
    const notice = page.locator('[data-notice="dataset"]');
    await expect(notice).toBeVisible();
    const text = (await notice.innerText()).replace(/\s+/g, " ");
    expect(text).toContain(
      "The TanzaniaGeo geographical dataset was compiled by consulting geographical information published in National Bureau of Statistics (NBS) books and publications.",
    );
    expect(text).toContain("NBS does not endorse, own, maintain or sponsor it");
    expect(text).toContain("the dataset is not covered by that licence and has no licence assigned");
    await expect(notice.locator('a[href="/data/origin"]')).toBeVisible();
    await expect(notice.locator('a[href="/project/licensing"]')).toBeVisible();
  });

  test("code blocks can be copied", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/guide/quick-start");
    await page.waitForLoadState("networkidle");
    const block = page.locator('.vp-doc div[class*="language-"]').first();
    await block.hover();
    await block.locator("button.copy").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("tanzania-geo");
  });
});
