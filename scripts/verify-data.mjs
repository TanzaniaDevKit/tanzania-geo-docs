// Checks that the site holds no second source of geographical truth.
//
//     node scripts/verify-data.mjs
//
// The explorer and the landing page read the JavaScript SDK and nothing else.
// This script shows that the SDK copy the site is built with is the SDK, that
// the records it returns are the canonical dataset byte for byte, and that no
// data file has been added to the site.

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import * as geo from "tanzania-geo";
import { canonicalRecord } from "../docs/.vitepress/theme/explorer/model.ts";
import { REPOS, ROOT, Report, walk } from "./lib/common.mjs";

const SOURCE_SHA256 = "628c83ac66ab162400bdac81844aacad177fb37839f04c8af063b3f61841a11e";

const report = new Report("Data");
const sha256 = (data) => createHash("sha256").update(data).digest("hex");
const hashFile = (path) => sha256(readFileSync(path));

// ---- 1. The installed SDK is the SDK ----------------------------------------

const installed = join(ROOT, "node_modules", "tanzania-geo", "dist");
const built = join(REPOS.javascript, "dist");
if (!existsSync(built)) {
  report.skip("installed SDK equals the SDK repository's build", `${built} not found`);
} else {
  const files = walk(built);
  const different = files.filter((file) => !existsSync(join(installed, file)) || hashFile(join(installed, file)) !== hashFile(join(built, file)));
  report.check(
    files.length > 0 && different.length === 0,
    `node_modules/tanzania-geo/dist is identical to tanzania-geo-js/dist (${files.length} files)`,
    different.length ? `differs: ${different.join(", ")}. Run: npm install` : "",
  );
}

// ---- 2. What the SDK returns is the canonical dataset -----------------------

const metadataPath = join(REPOS.data, "data", "metadata", "dataset.json");
if (!existsSync(metadataPath)) {
  report.skip("records equal the canonical dataset", `${metadataPath} not found`);
} else {
  const metadata = JSON.parse(readFileSync(metadataPath, "utf8"));

  // The canonical files are arrays with one record per line, sorted by id in
  // code-point order, written with ", " and ": " separators.
  const line = (location) =>
    `{${Object.entries(canonicalRecord(location))
      .map(([key, value]) => `${JSON.stringify(key)}: ${JSON.stringify(value)}`)
      .join(", ")}}`;
  const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const file = (locations) => `[\n${[...locations].sort(byId).map(line).join(",\n")}\n]\n`;

  const levels = {
    regions: file(geo.getRegions()),
    districts: file(geo.getDistricts()),
    wards: file(geo.getWards()),
  };
  // locations.json is the three files concatenated in that order.
  const body = (text) => text.slice(2, -3);
  levels.locations = `[\n${[levels.regions, levels.districts, levels.wards].map(body).join(",\n")}\n]\n`;

  for (const [name, text] of Object.entries(levels)) {
    const key = `data/generated/${name}.json`;
    const expected = metadata.files[key]?.sha256;
    const onDisk = hashFile(join(REPOS.data, key));
    report.check(
      sha256(text) === expected && onDisk === expected,
      `${name}.json rebuilt from the SDK has the canonical SHA-256 (${String(expected).slice(0, 12)}…)`,
      sha256(text) === expected ? (onDisk === expected ? "" : "the file on disk differs from its recorded checksum") : `rebuilt ${sha256(text).slice(0, 12)}…`,
    );
  }

  const info = geo.getDatasetInfo();
  report.check(
    info.datasetVersion === metadata.dataset_version && info.schemaVersion === metadata.schema_version,
    `SDK reports dataset ${info.datasetVersion}, schema ${info.schemaVersion}, as the canonical metadata does`,
  );
  report.check(
    info.recordCounts.regions === metadata.record_counts.regions &&
      info.recordCounts.districts === metadata.record_counts.districts &&
      info.recordCounts.wards === metadata.record_counts.wards &&
      geo.getAllLocations().length === metadata.record_counts.total,
    `record counts ${info.recordCounts.regions} / ${info.recordCounts.districts} / ${info.recordCounts.wards} (${metadata.record_counts.total} in all) match the canonical metadata`,
  );

  const fixtures = JSON.parse(readFileSync(join(REPOS.data, "fixtures", "contract.json"), "utf8"));
  report.check(info.contractVersion === fixtures.contract_version, `SDK implements API contract ${info.contractVersion}, the version of the shared fixtures`);

  report.check(
    hashFile(join(REPOS.data, metadata.source.path)) === SOURCE_SHA256 && metadata.source.sha256 === SOURCE_SHA256,
    "the source CSV is unchanged (SHA-256 628c83ac…1a11e)",
  );
}

// ---- 3. The site carries no data files of its own ---------------------------

// walk() covers docs/.vitepress too, and leaves out its cache and build output.
const dataFiles = walk(join(ROOT, "docs")).filter((file) => /\.(json|csv|geojson|ndjson|sqlite|db)$/i.test(file));
report.check(dataFiles.length === 0, "no data file (JSON, CSV, GeoJSON, database) exists under docs/", dataFiles.join(", "));

// Identifiers written into theme code would be a private copy of the data. A
// handful are allowed as examples and defaults; a list is not.
const themeIds = new Set();
for (const file of walk(join(ROOT, "docs", ".vitepress", "theme"))) {
  for (const [id] of readFileSync(join(ROOT, "docs", ".vitepress", "theme", file), "utf8").matchAll(/TZ-(?:REG|DIS|WRD)-[A-Z0-9-]+/g)) themeIds.add(id);
}
const unknown = [...themeIds].filter((id) => geo.getLocationById(id) === null);
report.check(themeIds.size <= 12, `the theme mentions ${themeIds.size} identifiers as examples, not a copy of the data`);
report.check(unknown.length === 0, "every identifier the theme mentions exists in the dataset", unknown.join(", "));

report.finish({ allowSkips: process.argv.includes("--allow-skips") });
