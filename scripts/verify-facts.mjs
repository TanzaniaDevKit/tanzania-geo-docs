// Checks every figure the site quotes against the canonical dataset.
//
//     node scripts/verify-facts.mjs
//
// Nothing here trusts a number written in a page, in an SDK README or in an
// earlier report. Each fact is recomputed from the canonical JSON files (and,
// for search results, from the SDK), and the pages must state exactly that.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import * as geo from "tanzania-geo";
import { REPOS, ROOT, Report, walk } from "./lib/common.mjs";

const report = new Report("Facts");
const read = (path) => readFileSync(path, "utf8");
const json = (...parts) => JSON.parse(read(join(REPOS.data, ...parts)));

if (!existsSync(join(REPOS.data, "data", "generated", "wards.json"))) {
  report.skip("facts", `${REPOS.data} not found`);
  report.finish({ allowSkips: process.argv.includes("--allow-skips") });
}

// ---- Recompute ---------------------------------------------------------------

const regions = json("data", "generated", "regions.json");
const districts = json("data", "generated", "districts.json");
const wards = json("data", "generated", "wards.json");
const metadata = json("data", "metadata", "dataset.json");
const fixtures = json("fixtures", "contract.json");
const integration = json("reports", "integration-report.json");

const n = (value) => value.toLocaleString("en-US");
const groups = (items, key) => {
  const map = new Map();
  for (const item of items) map.set(key(item), [...(map.get(key(item)) ?? []), item]);
  return map;
};
const repeated = (map) => [...map.values()].filter((group) => group.length > 1);
const total = (list) => list.reduce((sum, group) => sum + group.length, 0);

const byName = groups(wards, (ward) => ward.name);
const byKey = groups(wards, (ward) => geo.searchKey(ward.name));
const exact = repeated(byName);
const lookup = repeated(byKey);
const count = (name) => byName.get(name)?.length ?? 0;

const region = (name) => regions.find((r) => r.name === name);
const districtsOf = (regionName) => districts.filter((d) => d.region_id === region(regionName).id);
const wardsOfRegion = (regionName) => wards.filter((w) => w.region_id === region(regionName).id);
const district = (regionName, name) => districtsOf(regionName).find((d) => d.name === name);
const wardsOf = (regionName, name) => wards.filter((w) => w.district_id === district(regionName, name).id);

const zanzibar = ["Kaskazini Pemba", "Kaskazini Unguja", "Kusini Pemba", "Kusini Unguja", "Mjini Magharibi"];
const zanzibarIds = new Set(zanzibar.map((name) => region(name)?.id));
const sameAsRegion = districts.filter((d) => d.name === regions.find((r) => r.id === d.region_id).name);
const withinRegion = repeated(groups(wards, (w) => `${w.region_id}|${geo.searchKey(w.name)}`));
const withinDistrict = repeated(groups(wards, (w) => `${w.district_id}|${geo.searchKey(w.name)}`));
const longest = Math.max(...[...regions, ...districts, ...wards].map((l) => l.id.length));
const cbd = districts.filter((d) => d.name.endsWith(" CBD"));
const operations = new Set(fixtures.cases.map((c) => c.op));
const differential = integration.stages.differential.data;

const facts = {
  regions: regions.length,
  districts: districts.length,
  wards: wards.length,
  total: regions.length + districts.length + wards.length,
};

// ---- The recomputed facts agree with each other ------------------------------

report.check(facts.regions === 31 && facts.districts === 154 && facts.wards === 4080, `canonical files hold ${facts.regions} regions, ${facts.districts} districts, ${n(facts.wards)} wards`);
report.check(geo.getAllLocations().length === facts.total, `the SDK returns the same ${n(facts.total)} records`);
report.check(repeated(groups(regions, (r) => geo.searchKey(r.name))).length === 0, "region names are unique");
report.check(repeated(groups(districts, (d) => geo.searchKey(d.name))).length === 0, "no two districts share a name");
report.check(withinDistrict.length === 0, "a ward name is unique within its district");
report.check(zanzibar.every((name) => region(name)), "the five Zanzibar regions exist under the names the pages use");

// ---- The pages state them ------------------------------------------------------

const pages = new Map();
const page = (path) => {
  if (!pages.has(path)) pages.set(path, read(join(ROOT, "docs", path)).replace(/\s+/g, " "));
  return pages.get(path);
};
/** The page must contain this text, which is built from a recomputed value. */
function states(path, text, what = text) {
  report.check(page(path).includes(text.replace(/\s+/g, " ")), `${path} states: ${what}`);
}

const zDistricts = districts.filter((d) => zanzibarIds.has(d.region_id)).length;
const zWards = wards.filter((w) => zanzibarIds.has(w.region_id)).length;

// Counts
states("data/structure.md", `${facts.regions} regions, ${facts.districts} districts, ${n(facts.wards)} wards: ${n(facts.total)} in all`);
states("guide/introduction.md", `${n(facts.wards)}`);
states("project/changelog.md", `${facts.regions} regions, ${facts.districts} districts and ${n(facts.wards)} wards`);
states("project/faq.md", `${facts.regions} regions, ${facts.districts} districts and ${n(facts.wards)} wards`);
states("project/roadmap.md", `${facts.regions} regions, ${facts.districts} districts, ${n(facts.wards)} wards`);

// Repeated names: the 244 / 246 distinction
for (const path of ["guide/ambiguous-locations.md", "data/structure.md"]) {
  states(path, `**${exact.length}**`, `${exact.length} ward names repeat, compared exactly`);
  states(path, `**${lookup.length}**`, `${lookup.length} ward names are ambiguous to a lookup`);
}
states("guide/ambiguous-locations.md", `${total(exact)} of the ${n(facts.wards)} wards have such a name`);
states("guide/ambiguous-locations.md", `${total(lookup)} wards are affected`);
states("data/structure.md", `${total(exact)} of the ${n(facts.wards)} wards have such a name`);
states("data/structure.md", `(${total(lookup)} wards)`);
states("data/quality.md", `${exact.length} ward names occur in more than one district, and a lookup by name treats ${lookup.length} as ambiguous`);
states("project/faq.md", `${exact.length} ward names occur in more than one district`);
states("project/faq.md", `it treats ${lookup.length} as ambiguous`);
states("guide/ambiguous-locations.md", `\`Majengo\` is the name of ${count("Majengo")} different wards`);
states("guide/ambiguous-locations.md", `\`Muungano\` names ${count("Muungano")}, and \`Magomeni\` names ${count("Magomeni")}`);
states("guide/ambiguous-locations.md", `lists the ${count("Majengo")} wards`);
states("project/faq.md", `${count("Majengo")} wards are named Majengo`);
states("guide/ambiguous-locations.md", `${withinRegion.length} ward names are used by more than one ward of the same region`);
states("guide/ambiguous-locations.md", `${sameAsRegion.length} districts do have the same name as the region they are in`);
states("data/structure.md", `${sameAsRegion.length} districts share their region's name`);

// The two extra pairs are exactly the difference between the two figures.
const extra = lookup.filter((group) => new Set(group.map((w) => w.name)).size > 1).map((group) => [...new Set(group.map((w) => w.name))].sort());
report.check(
  JSON.stringify(extra.sort()) === JSON.stringify([["Kimang'a", "Kimanga"], ["Ng'apa", "Ngapa"]]),
  "the lookup-only ambiguities are exactly Kimanga / Kimang'a and Ngapa / Ng'apa",
  JSON.stringify(extra),
);
const where = (name) => {
  const ward = wards.find((w) => w.name === name);
  return `in ${districts.find((d) => d.id === ward.district_id).name}, ${regions.find((r) => r.id === ward.region_id).name}`;
};
for (const name of ["Kimanga", "Kimang'a", "Ngapa", "Ng'apa"]) {
  report.check(byName.get(name)?.length === 1, `exactly one ward is spelled ${name}`);
  states("guide/ambiguous-locations.md", `\`${name}\` | ${where(name)}`, `${name} is ${where(name)}`);
}

// Identifiers
states("data/identifiers.md", `is ${longest} characters`, `the longest identifier is ${longest} characters`);
states("guide/recipes.md", `is ${longest} characters`, `the longest identifier is ${longest} characters`);

// Contract
states("data/origin.md", `${fixtures.cases.length} test cases`);
states("project/roadmap.md", `${operations.size} operations and ${fixtures.cases.length} shared test cases`);
states("project/changelog.md", `${fixtures.cases.length} shared test cases`);
states("project/faq.md", `the same ${fixtures.cases.length} shared test cases`);
states("project/faq.md", `same ${operations.size} operations`);
states("reference/api.md", `the same ${operations.size} operations`);
report.check(fixtures.case_count === fixtures.cases.length, `the contract fixtures hold the ${fixtures.cases.length} cases they declare`);
states("data/origin.md", `${n(differential.requests)} generated requests`);
states("project/faq.md", `${n(differential.requests)} generated requests`);

// Data quality
const quality = metadata.data_quality;
states("data/origin.md", `${n(quality.source_data_rows)} data rows`);
states("data/origin.md", `The ${n(quality.source_data_rows)} rows become ${n(facts.wards)} wards`);
report.check(quality.source_data_rows - quality.quarantined_rows - quality.duplicate_rows_collapsed === facts.wards, "source rows less the quarantined and the collapsed rows equals the ward count");
states("data/quality.md", `| ${quality.anomalies_by_severity.error}, all covered`, `${quality.anomalies_by_severity.error} errors`);
states("data/quality.md", `| ${quality.anomalies_by_severity.warning}, all open`, `${quality.anomalies_by_severity.warning} warnings`);
states("data/quality.md", `| ${quality.anomalies_by_severity.info} |`, `${quality.anomalies_by_severity.info} informational`);
states("data/quality.md", `have ${zDistricts} districts and ${zWards} wards`, `Zanzibar: ${zDistricts} districts, ${zWards} wards`);
states("project/faq.md", `with ${zDistricts} districts and ${zWards} wards`, `Zanzibar: ${zDistricts} districts, ${zWards} wards`);
report.check(cbd.length === 5, "five districts are labelled CBD");
for (const entry of cbd) {
  const regionName = regions.find((r) => r.id === entry.region_id).name;
  const size = wards.filter((w) => w.district_id === entry.id).length;
  const plain = districts.some((d) => d.region_id === entry.region_id && d.name === entry.name.replace(" CBD", ""));
  states("data/quality.md", `| ${regionName} | ${entry.name} | ${size} | ${plain ? "yes" : "**no**"} |`);
}
for (const [regionName, name] of [["Morogoro", "Morogoro"], ["Shinyanga", "Kahama"], ["Mtwara", "Mtwara"]]) {
  states("data/quality.md", `${name} (${wardsOf(regionName, name).length}`, `${name} has ${wardsOf(regionName, name).length} wards`);
}
for (const [a, b, districtName, regionName] of [
  ["Sanu Baray", "Sanubaray", "Mbulu", "Manyara"],
  ["Kalbezo", "Kalebezo", "Sengerema", "Mwanza"],
  ["Marang", "Marangw", "Mbulu", "Manyara"],
  ["Iganjo", "Iganzo", "Mbeya CBD", "Mbeya"],
  ["Nangando", "Nangano", "Liwale", "Lindi"],
  ["Mughanga", "Mughunga", "Singida", "Singida"],
  ["Nyakabanga", "Nyakahanga", "Karagwe", "Kagera"],
]) {
  const names = new Set(wardsOf(regionName, districtName).map((w) => w.name));
  report.check(names.has(a) && names.has(b), `${a} and ${b} are both wards of ${districtName}, ${regionName}`);
  states("data/quality.md", `| ${districtName}, ${regionName} | ${a} | ${b} |`);
}
report.check(wardsOf("Kilimanjaro", "Hai").some((w) => w.name === "Kia"), "Kia is a ward of Hai, Kilimanjaro");
report.check(wardsOf("Mtwara", "Tandahimba").some((w) => w.name === "Dinduma"), "Dinduma is a ward of Tandahimba, Mtwara");
report.check(["Unga Ltd", "Osunyai Jr"].every((name) => wardsOf("Arusha", "Arusha").some((w) => w.name === name)), "Unga Ltd and Osunyai Jr are wards of Arusha district");
report.check(["Dule \"B\"", "Dule 'M'"].every((name) => byName.has(name)), "Dule \"B\" and Dule 'M' are published with their punctuation");

// Checksums and versions
for (const name of ["regions", "districts", "wards", "locations"]) {
  states("data/structure.md", metadata.files[`data/generated/${name}.json`].sha256, `the SHA-256 of ${name}.json`);
}
states("data/origin.md", metadata.source.sha256, "the SHA-256 of the source CSV");
states("data/structure.md", `| Dataset version | ${metadata.dataset_version} `);
states("data/structure.md", `| Schema version | ${metadata.schema_version} |`);
states("data/structure.md", `| API contract version | ${fixtures.contract_version} |`);

// Search results quoted in prose (the examples check their own)
const names = (list) => list.map((l) => l.name);
report.check(geo.searchLocations("ma").length === 729, "the two letters \"ma\" match 729 records");
states("guide/search-and-lookup.md", `match ${geo.searchLocations("ma").length} records`);
report.check(JSON.stringify(names(geo.searchLocations("moro"))) === JSON.stringify(["Morogoro", "Morogoro", "Morotonga", "Mchomoro"]), "\"moro\" finds Morogoro (region), Morogoro (district), Morotonga, Mchomoro");
report.check(names(geo.searchLocations("salaam")).join() === "Dar es Salaam", "\"salaam\" finds Dar es Salaam");
report.check(names(geo.searchRegions("pemba")).join() === "Kaskazini Pemba,Kusini Pemba", "\"pemba\" finds both Pemba regions");
report.check(names(geo.searchLocations("morogro", { fuzzy: true }))[0] === "Morogoro" && geo.searchLocations("morogro").length === 0, "\"morogro\" finds Morogoro only with fuzzy");
report.check(names(geo.searchLocations("kilimanjro", { fuzzy: true }))[0] === "Kilimanjaro", "\"kilimanjro\" finds Kilimanjaro with fuzzy");
report.check(geo.searchLocations("morgo", { fuzzy: true }).length === 0, "\"morgo\" does not find Morogoro");
for (const [typed, key] of [["Ng'apa", "ngapa"], ["NG’APA", "ngapa"], ["dar-es-salaam", "dar es salaam"], ["  DAR ES SALAAM ", "dar es salaam"], ["Hanang'", "hanang"], ['Dule "B"', "dule b"]]) {
  report.check(geo.searchKey(typed) === key, `the search key of ${JSON.stringify(typed)} is ${JSON.stringify(key)}`);
}
report.check(geo.getWardByName("Majengo", { within: geo.getDistrictByName("Tanga", { within: geo.getRegionByName("Tanga").id }).id }).id === "TZ-WRD-TANGA-TANGA-MAJENGO", "region, then district within it, then ward within that resolves Majengo in Tanga");

// Structure examples
const hierarchy = geo.getLocationHierarchy("TZ-WRD-ARUSHA-ARUMERU-AKHERI").map((l) => l.name).join(" > ");
report.check(hierarchy === "Arusha > Arumeru > Akheri", "the example hierarchy is Arusha > Arumeru > Akheri");
report.check(districtsOf("Arusha").length === 6 && wardsOf("Arusha", "Arumeru").length === 53, "Arusha has 6 districts and Arumeru 53 wards");

// ---- No other count is quoted anywhere ----------------------------------------
//
// Every "<number> regions|districts|wards" in a page or component must be a
// number that is true of something in the dataset.

const allowed = {
  regions: new Set([facts.regions, zanzibar.length]),
  districts: new Set([facts.districts, sameAsRegion.length, zDistricts, cbd.length, ...regions.map((r) => districts.filter((d) => d.region_id === r.id).length)]),
  wards: new Set([
    facts.wards, total(exact), total(lookup), zWards,
    ...exact.map((group) => group.length),
    ...regions.map((r) => wards.filter((w) => w.region_id === r.id).length),
    ...districts.map((d) => wards.filter((w) => w.district_id === d.id).length),
  ]),
};
const sources = [
  ...walk(join(ROOT, "docs"), (file) => /\.(md|vue|ts)$/.test(file)).map((file) => join("docs", file)),
  "README.md",
].filter((file) => existsSync(join(ROOT, file)));
const strays = [];
let quoted = 0;
for (const file of sources) {
  for (const [, digits, unit] of read(join(ROOT, file)).matchAll(/(?<![\w.-])(\d{1,3}(?:,\d{3})+|\d+) (regions|districts|wards)\b/g)) {
    quoted += 1;
    if (!allowed[unit].has(Number(digits.replaceAll(",", "")))) strays.push(`${file}: "${digits} ${unit}"`);
  }
}
report.check(strays.length === 0, `all ${quoted} counts of regions, districts and wards quoted in ${sources.length} files are true of the dataset`, strays.join("; "));

report.finish({ allowSkips: process.argv.includes("--allow-skips") });
