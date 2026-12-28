import { expect, test } from "@playwright/test";
import { canonical, field, list, openExplorer, row, watch } from "./support.mjs";

const regions = canonical("regions");
const districts = canonical("districts");
const wards = canonical("wards");

test.describe("hierarchy", () => {
  test("lists every region, with its identifier and district count", async ({ page }) => {
    const problems = watch(page);
    await openExplorer(page);
    const rows = list(page, "Regions").locator(".tg-row");
    await expect(rows).toHaveCount(31);
    await expect(page.locator("#tg-regions-title .tg-count")).toHaveText("31");

    const shown = await rows.evaluateAll((items) =>
      items.map((item) => ({
        id: item.dataset.id,
        name: item.querySelector(".tg-row-name").textContent.trim(),
        shownId: item.querySelector(".tg-row-id").textContent.trim(),
        meta: item.querySelector(".tg-row-meta").textContent.trim(),
      })),
    );
    expect(shown.map((r) => r.id).sort()).toEqual(regions.map((r) => r.id).sort());
    for (const item of shown) {
      const record = regions.find((r) => r.id === item.id);
      expect(item.name).toBe(record.name);
      expect(item.shownId).toBe(record.id);
      const count = districts.filter((d) => d.region_id === record.id).length;
      expect(item.meta).toBe(`${count} ${count === 1 ? "district" : "districts"}`);
    }
    expect(problems).toEqual([]);
  });

  test("selecting a region lists its districts; selecting a district lists its wards", async ({ page }) => {
    await openExplorer(page);
    await expect(page.locator('[data-empty="district"]')).toHaveText("Select a region to list its districts.");
    await expect(page.locator('[data-empty="ward"]')).toHaveText("Select a district to list its wards.");
    await expect(page.locator("#tg-details-title")).toHaveText("Nothing selected");

    await row(page, "Regions", "Arusha").click();
    await expect(list(page, "Districts").locator(".tg-row-name")).toHaveText(["Arumeru", "Arusha", "Karatu", "Longido", "Monduli", "Ngorongoro"]);
    await expect(page.locator("#tg-districts-title .tg-count")).toHaveText("6");
    await expect(page.locator('[data-pane-id="district"] .tg-col-sub')).toHaveText("in Arusha region");
    await expect(page.locator("#tg-details-title")).toHaveText("Arusha");
    await expect(field(page, "level")).toHaveText("Region");
    await expect(field(page, "children")).toHaveText("6 districts");
    await expect(field(page, "parent-id")).toHaveText("None. A region is the top level.");

    const arumeru = row(page, "Districts", "Arumeru");
    await expect(arumeru.locator(".tg-row-id")).toHaveText("TZ-DIS-ARUSHA-ARUMERU");
    await expect(arumeru.locator(".tg-row-meta")).toHaveText("53 wards");
    await arumeru.click();
    const expected = wards.filter((w) => w.district_id === "TZ-DIS-ARUSHA-ARUMERU");
    await expect(list(page, "Wards").locator(".tg-row")).toHaveCount(expected.length);
    expect(expected.length).toBe(53);
    await expect(page.locator('[data-pane-id="ward"] .tg-col-sub')).toHaveText("in Arumeru district, Arusha region");
    await expect(field(page, "parent-id")).toHaveText("TZ-REG-ARUSHA");
    await expect(field(page, "children")).toHaveText("53 wards");

    await row(page, "Wards", "Akheri").click();
    await expect(page.locator("#tg-details-title")).toHaveText("Akheri");
    await expect(field(page, "name")).toHaveText("Akheri");
    await expect(field(page, "level")).toHaveText("Ward");
    await expect(field(page, "id")).toHaveText("TZ-WRD-ARUSHA-ARUMERU-AKHERI");
    await expect(field(page, "parent-id")).toHaveText("TZ-DIS-ARUSHA-ARUMERU");
    await expect(field(page, "children")).toHaveText("None. Wards are the lowest level in the dataset.");
    await expect(page.locator(".tg-crumbs")).toHaveText(/Tanzania\s*›\s*Arusha\s*›\s*Arumeru\s*›\s*Akheri/);
    await expect(page).toHaveURL(/[?&]id=TZ-WRD-ARUSHA-ARUMERU-AKHERI/);
  });

  test("changing the region clears the district and ward columns", async ({ page }) => {
    await openExplorer(page, "?id=TZ-WRD-ARUSHA-ARUMERU-AKHERI");
    await expect(list(page, "Wards").locator(".tg-row")).toHaveCount(53);
    await row(page, "Regions", "Dodoma").click();
    await expect(page.locator('[data-empty="ward"]')).toHaveText("Select a district to list its wards.");
    const dodoma = districts.filter((d) => d.region_id === "TZ-REG-DODOMA");
    await expect(list(page, "Districts").locator(".tg-row")).toHaveCount(dodoma.length);
    await expect(page.locator("#tg-details-title")).toHaveText("Dodoma");
  });

  test("details: breadcrumb, parent link and child chips navigate", async ({ page }) => {
    await openExplorer(page, "?id=TZ-WRD-ARUSHA-ARUMERU-AKHERI");
    await page.locator(".tg-crumbs").getByRole("button", { name: "Arumeru" }).click();
    await expect(page.locator("#tg-details-title")).toHaveText("Arumeru");
    await expect(page.locator(".tg-children .tg-chip")).toHaveCount(53);
    await page.locator(".tg-parent").getByRole("button", { name: "Arusha" }).click();
    await expect(page.locator("#tg-details-title")).toHaveText("Arusha");
    await expect(field(page, "id")).toHaveText("TZ-REG-ARUSHA");
    await page.locator(".tg-children").getByRole("button", { name: "Karatu" }).click();
    await expect(field(page, "id")).toHaveText("TZ-DIS-ARUSHA-KARATU");
    await expect(row(page, "Districts", "Karatu")).toHaveAttribute("aria-selected", "true");
  });

  test("a deep link restores the whole path, and survives a reload", async ({ page }) => {
    await openExplorer(page, "?id=TZ-WRD-TANGA-TANGA-MAJENGO");
    await expect(row(page, "Regions", "Tanga")).toHaveAttribute("aria-selected", "true");
    await expect(row(page, "Districts", "Tanga")).toHaveAttribute("aria-selected", "true");
    await expect(row(page, "Wards", "Majengo")).toHaveAttribute("aria-selected", "true");
    await expect(row(page, "Wards", "Majengo")).toBeInViewport();
    await expect(field(page, "id")).toHaveText("TZ-WRD-TANGA-TANGA-MAJENGO");
    await page.reload();
    await expect(field(page, "id")).toHaveText("TZ-WRD-TANGA-TANGA-MAJENGO");
  });

  test("an unknown identifier in the address selects nothing", async ({ page }) => {
    const problems = watch(page);
    await openExplorer(page, "?id=TZ-WRD-NOT-A-PLACE");
    await expect(page.locator("#tg-details-title")).toHaveText("Nothing selected");
    await expect(list(page, "Regions").locator(".tg-row")).toHaveCount(31);
    expect(problems).toEqual([]);
  });
});

test.describe("column filters", () => {
  test("filter regions, districts and wards by name", async ({ page }) => {
    await openExplorer(page);
    await page.getByLabel("Filter regions by name").fill("pemba");
    await expect(list(page, "Regions").locator(".tg-row-name")).toHaveText(["Kaskazini Pemba", "Kusini Pemba"]);
    await page.getByLabel("Filter regions by name").fill("zzz");
    await expect(page.locator('[data-empty="region"]')).toHaveText("No region matches “zzz”.");
    await page.getByLabel("Filter regions by name").fill("");
    await expect(list(page, "Regions").locator(".tg-row")).toHaveCount(31);

    await expect(page.getByLabel("Filter districts by name")).toBeDisabled();
    await row(page, "Regions", "Kilimanjaro").click();
    await page.getByLabel("Filter districts by name").fill("mo");
    await expect(list(page, "Districts").locator(".tg-row-name")).toHaveText(["Moshi"]);
    await page.getByLabel("Filter districts by name").fill("qq");
    await expect(page.locator('[data-empty="district"]')).toHaveText("No district of Kilimanjaro matches “qq”.");
    await page.getByLabel("Filter districts by name").fill("");

    await row(page, "Regions", "Arusha").click();
    await row(page, "Districts", "Arumeru").click();
    await page.getByLabel("Filter wards by name").fill("akh");
    await expect(list(page, "Wards").locator(".tg-row-name")).toHaveText(["Akheri"]);
    await page.getByLabel("Filter wards by name").fill("qq");
    await expect(page.locator('[data-empty="ward"]')).toHaveText("No ward of Arumeru matches “qq”.");
  });
});

test.describe("global search", () => {
  test("ranks results as the SDK does, and shows where each one is", async ({ page }) => {
    await openExplorer(page);
    await page.locator("#tg-query").fill("moro");
    await expect(page.locator("#tg-results-title")).toHaveText("4 results for “moro”");
    const rows = list(page, "Search results").locator(".tg-row");
    await expect(rows.locator(".tg-row-name")).toHaveText(["Morogoro", "Morogoro", "Morotonga", "Mchomoro"]);
    await expect(rows.locator(".tg-level")).toHaveText(["region", "district", "ward", "ward"]);
    await expect(rows.nth(1).locator(".tg-row-context")).toHaveText("Morogoro");
    await expect(rows.nth(0).locator(".tg-row-id")).toHaveText("TZ-REG-MOROGORO");
    await expect(page.locator('[data-note="ambiguous"]')).toHaveCount(0);
    await expect(page).toHaveURL(/[?&]q=moro/);
  });

  test("an ambiguous name is explained, and every candidate is listed with its place", async ({ page }) => {
    await openExplorer(page);
    await page.locator("#tg-query").fill("Majengo");
    const note = page.locator('[data-note="ambiguous"]');
    await expect(note).toHaveCount(1);
    await expect(note).toContainText("20 wards share the name “Majengo”");
    await expect(note).toContainText("ambiguous-name error");
    await expect(note.getByRole("link", { name: "About ambiguous names" })).toHaveAttribute("href", "/guide/ambiguous-locations");

    const exact = wards.filter((w) => w.name === "Majengo");
    expect(exact.length).toBe(20);
    const rows = list(page, "Search results").locator(".tg-row");
    const shown = await rows.evaluateAll((items) => items.map((item) => ({ id: item.dataset.id, context: item.querySelector(".tg-row-context")?.textContent.trim() })));
    // The 20 exact matches come first, each labelled with its district and region.
    expect(shown.slice(0, 20).map((r) => r.id).sort()).toEqual(exact.map((w) => w.id).sort());
    for (const item of shown.slice(0, 20)) {
      const ward = exact.find((w) => w.id === item.id);
      const district = districts.find((d) => d.id === ward.district_id);
      const region = regions.find((r) => r.id === ward.region_id);
      expect(item.context).toBe(`${district.name}, ${region.name}`);
    }

    await rows.first().click();
    await expect(page.locator(".tg-details [data-note='shared-name']")).toContainText("20 wards are named “Majengo”");
    await expect(field(page, "name")).toHaveText("Majengo");
  });

  test("names that differ only by an apostrophe are reported with both spellings", async ({ page }) => {
    await openExplorer(page, "?q=ngapa");
    const note = page.locator('[data-note="ambiguous"]');
    await expect(note).toContainText("2 wards share the name “ngapa”");
    await expect(note).toContainText("Ng'apa");
    await expect(note).toContainText("Ngapa");
  });

  test("near-misses are found only when asked for", async ({ page }) => {
    await openExplorer(page);
    await page.locator("#tg-query").fill("morogro");
    await expect(page.locator('[data-empty="results"]')).toContainText("No location matches “morogro”");
    await expect(page.locator('[data-empty="results"]')).toContainText("turn on “Include near-misses”");
    await page.getByLabel("Include near-misses").check();
    await expect(list(page, "Search results").locator(".tg-row-name")).toHaveText(["Morogoro", "Morogoro"]);
    await expect(page).toHaveURL(/fuzzy=1/);
  });

  test("the level filter narrows the search", async ({ page }) => {
    await openExplorer(page);
    await page.locator("#tg-query").fill("Morogoro");
    await expect(list(page, "Search results").locator(".tg-row")).toHaveCount(2);
    await page.getByRole("radio", { name: "Districts" }).check({ force: true });
    await expect(list(page, "Search results").locator(".tg-row-id")).toHaveText(["TZ-DIS-MOROGORO-MOROGORO"]);
    await expect(page).toHaveURL(/level=district/);
    await page.getByRole("radio", { name: "Wards" }).check({ force: true });
    await expect(page.locator('[data-empty="results"]')).toContainText("or search all levels");
  });

  test("long result lists are shown 50 at a time", async ({ page }) => {
    await openExplorer(page, "?q=ma");
    await expect(page.locator("#tg-results-title")).toHaveText("729 results for “ma”");
    const rows = list(page, "Search results").locator(".tg-row");
    await expect(rows).toHaveCount(50);
    await page.getByRole("button", { name: "Show 50 more" }).click();
    await expect(rows).toHaveCount(100);
  });

  test("clearing the search returns to browsing with the selection kept", async ({ page }) => {
    await openExplorer(page, "?q=Akheri");
    await list(page, "Search results").locator(".tg-row").first().click();
    await expect(field(page, "id")).toHaveText("TZ-WRD-ARUSHA-ARUMERU-AKHERI");
    await page.getByRole("button", { name: "Clear" }).click();
    await expect(page.locator("#tg-query")).toHaveValue("");
    await expect(row(page, "Wards", "Akheri")).toHaveAttribute("aria-selected", "true");
    await expect(row(page, "Districts", "Arumeru")).toHaveAttribute("aria-selected", "true");
    await expect(page).not.toHaveURL(/[?&]q=/);
  });

  test("search matches names, not identifiers", async ({ page }) => {
    await openExplorer(page, "?q=TZ-REG-ARUSHA");
    await expect(page.locator('[data-empty="results"]')).toContainText("it does not match identifiers");
  });
});

test.describe("address parameters", () => {
  test("text from the address is shown as text, never run or rendered as markup", async ({ page }) => {
    const problems = watch(page);
    let dialog = false;
    page.on("dialog", (d) => {
      dialog = true;
      d.dismiss();
    });
    const attack = '<img src=x onerror="window.__tg_injected=1"><script>window.__tg_injected=1</script>';
    await openExplorer(page, `?q=${encodeURIComponent(attack)}&id=${encodeURIComponent(attack)}&level=${encodeURIComponent(attack)}`);
    await expect(page.locator("#tg-query")).toHaveValue(attack);
    await expect(page.locator('[data-empty="results"]')).toContainText(attack);
    await expect(page.locator(".tg-explorer img")).toHaveCount(0);
    await expect(page.locator(".tg-explorer script")).toHaveCount(0);
    expect(await page.evaluate(() => window.__tg_injected)).toBeUndefined();
    expect(dialog).toBe(false);
    expect(problems).toEqual([]);
    // An unknown level falls back to searching every level.
    await expect(page.getByRole("radio", { name: "All levels" })).toBeChecked();
  });
});

test.describe("copy and JSON", () => {
  test.use({ permissions: ["clipboard-read", "clipboard-write"] });
  const clipboard = (page) => page.evaluate(() => navigator.clipboard.readText());

  test("copies the name, the identifier, the parent identifier, the JSON and the code", async ({ page }) => {
    await openExplorer(page, "?id=TZ-WRD-ARUSHA-ARUMERU-AKHERI");
    const status = page.locator('.tg-details [role="status"]');

    await page.locator('[data-copy="id"]').click();
    expect(await clipboard(page)).toBe("TZ-WRD-ARUSHA-ARUMERU-AKHERI");
    await expect(page.locator('[data-copy="id"]')).toContainText("Copied");
    await expect(status).toHaveText(/Copied ID/);

    await page.locator('[data-copy="name"]').click();
    expect(await clipboard(page)).toBe("Akheri");

    await page.locator('[data-copy="parent-id"]').click();
    expect(await clipboard(page)).toBe("TZ-DIS-ARUSHA-ARUMERU");

    await page.locator('[data-copy="json"]').click();
    expect(JSON.parse(await clipboard(page))).toEqual(wards.find((w) => w.id === "TZ-WRD-ARUSHA-ARUMERU-AKHERI"));

    await page.locator('[data-copy="snippet"]').click();
    expect(await clipboard(page)).toBe('import { getWardById } from "tanzania-geo";\n\nconst ward = getWardById("TZ-WRD-ARUSHA-ARUMERU-AKHERI");');
  });

  test("a region has no parent identifier to copy", async ({ page }) => {
    await openExplorer(page, "?id=TZ-REG-ARUSHA");
    await expect(page.locator('[data-copy="parent-id"]')).toHaveCount(0);
    await page.locator('[data-copy="json"]').click();
    expect(JSON.parse(await clipboard(page))).toEqual(regions.find((r) => r.id === "TZ-REG-ARUSHA"));
  });

  test("the JSON preview is the canonical record, or the JavaScript SDK's", async ({ page }) => {
    await openExplorer(page, "?id=TZ-DIS-ARUSHA-ARUMERU");
    const json = field(page, "json");
    expect(JSON.parse(await json.textContent())).toEqual(districts.find((d) => d.id === "TZ-DIS-ARUSHA-ARUMERU"));
    await page.locator("#tg-json-form").selectOption("javascript");
    expect(JSON.parse(await json.textContent())).toEqual({
      id: "TZ-DIS-ARUSHA-ARUMERU",
      name: "Arumeru",
      level: "district",
      countryCode: "TZ",
      parentId: "TZ-REG-ARUSHA",
      regionId: "TZ-REG-ARUSHA",
    });
    await page.locator('[data-copy="json"]').click();
    expect(JSON.parse(await clipboard(page)).regionId).toBe("TZ-REG-ARUSHA");
  });

  test("the lookup code is offered for all five SDKs", async ({ page }) => {
    await openExplorer(page, "?id=TZ-REG-ARUSHA");
    const code = field(page, "snippet");
    await expect(page.locator("#tg-snippet-language option")).toHaveText(["JavaScript", "Python", "PHP", "Laravel", "Dart"]);
    await page.locator("#tg-snippet-language").selectOption("python");
    await expect(code).toContainText('get_region_by_id("TZ-REG-ARUSHA")');
    await page.locator("#tg-snippet-language").selectOption("php");
    await expect(code).toContainText("TanzaniaGeo::getRegionById('TZ-REG-ARUSHA')");
    await page.locator("#tg-snippet-language").selectOption("laravel");
    await expect(code).toContainText("Geo::regionById('TZ-REG-ARUSHA')");
    await page.locator("#tg-snippet-language").selectOption("dart");
    await expect(code).toContainText("TanzaniaGeo.getRegionById('TZ-REG-ARUSHA')");
  });
});

test.describe("keyboard", () => {
  test("browse region, district and ward without a pointer", async ({ page }) => {
    await openExplorer(page);
    await page.getByLabel("Filter regions by name").focus();
    await page.keyboard.press("ArrowDown");
    await expect(row(page, "Regions", "Arusha")).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(row(page, "Regions", "Dar es Salaam")).toBeFocused();
    await page.keyboard.press("End");
    await expect(list(page, "Regions").locator(".tg-row").last()).toBeFocused();
    await page.keyboard.press("Home");
    await expect(row(page, "Regions", "Arusha")).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(row(page, "Regions", "Arusha")).toHaveAttribute("aria-selected", "true");
    await expect(list(page, "Districts").locator(".tg-row")).toHaveCount(6);

    await page.keyboard.press("ArrowRight");
    await expect(row(page, "Districts", "Arumeru")).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(row(page, "Districts", "Arumeru")).toHaveAttribute("aria-selected", "true");
    await expect(list(page, "Wards").locator(".tg-row").first()).toBeFocused();
    await page.keyboard.press("Space");
    await expect(field(page, "id")).toHaveText("TZ-WRD-ARUSHA-ARUMERU-AKHERI");

    await page.keyboard.press("ArrowLeft");
    await expect(row(page, "Districts", "Arumeru")).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(row(page, "Regions", "Arusha")).toBeFocused();
  });

  test("search, move into the results and select with the keyboard", async ({ page }) => {
    await openExplorer(page);
    await page.locator("#tg-query").focus();
    await page.keyboard.type("Morogoro");
    await page.keyboard.press("ArrowDown");
    const rows = list(page, "Search results").locator(".tg-row");
    await expect(rows.first()).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(field(page, "id")).toHaveText("TZ-DIS-MOROGORO-MOROGORO");

    await page.locator("#tg-query").focus();
    await page.keyboard.press("Escape");
    await expect(page.locator("#tg-query")).toHaveValue("");
    await expect(row(page, "Districts", "Morogoro")).toHaveAttribute("aria-selected", "true");
  });

  test("each list has one tab stop", async ({ page }) => {
    await openExplorer(page, "?id=TZ-REG-ARUSHA");
    expect(await list(page, "Regions").locator('.tg-row[tabindex="0"]').count()).toBe(1);
    expect(await list(page, "Districts").locator('.tg-row[tabindex="0"]').count()).toBe(1);
  });
});
