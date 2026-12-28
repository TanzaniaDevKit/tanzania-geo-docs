// Writes docs/reference/api.md and the method tables in docs/_generated/.
//
//     node scripts/generate-api.mjs           write the page
//     node scripts/generate-api.mjs --check   fail if the page is out of date
//
// The page is assembled from three sources, none of them typed by hand here:
//
//   prose        scripts/api/operations.mjs, which follows the API contract
//   signatures   read from the five SDKs (scripts/lib/sdk-signatures.mjs)
//   examples     regions of the files under examples/, which are run against
//                the SDKs by scripts/verify-examples.mjs
//
// It stops if the SDKs and the contract disagree: an operation that an SDK
// does not implement, an SDK method that the contract does not list, or a
// contract fixture operation that the page does not document.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { ERRORS, GROUPS, OPERATIONS, SDKS } from "./api/operations.mjs";
import { REPOS, ROOT } from "./lib/common.mjs";
import { collect, methodNames } from "./lib/sdk-signatures.mjs";

const target = join(ROOT, "docs", "reference", "api.md");
const signatures = collect();
const problems = [];

// ---- The contract, the page and the SDKs must list the same operations -----

const fixtures = JSON.parse(readFileSync(join(REPOS.data, "fixtures", "contract.json"), "utf8"));
const cases = Array.isArray(fixtures) ? fixtures : fixtures.cases;
const contractOperations = new Set(cases.map((c) => c.op));
const documented = new Set(OPERATIONS.map((operation) => operation.id));

for (const operation of contractOperations) {
  if (!documented.has(operation)) problems.push(`the contract fixtures use "${operation}", which the page does not document`);
}
for (const operation of documented) {
  if (!contractOperations.has(operation)) problems.push(`the page documents "${operation}", which no contract fixture uses`);
}
for (const sdk of SDKS) {
  const expected = new Set(OPERATIONS.map((operation) => methodNames(operation.id)[sdk.key]));
  for (const name of expected) {
    if (!signatures[sdk.key][name]) problems.push(`${sdk.label} has no method "${name}"`);
  }
  for (const name of Object.keys(signatures[sdk.key])) {
    if (!expected.has(name)) problems.push(`${sdk.label} has a method "${name}" that the page does not document`);
  }
}

// ---- Every example the page imports must exist ------------------------------

for (const sdk of SDKS) {
  const path = join(ROOT, "examples", sdk.file);
  const source = existsSync(path) ? readFileSync(path, "utf8") : "";
  for (const operation of OPERATIONS) {
    if (!new RegExp(`#?region ${operation.id}\\b`).test(source)) {
      problems.push(`examples/${sdk.file} has no region "${operation.id}"`);
    }
  }
}

if (problems.length) {
  console.error(`The API reference cannot be generated:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}

// ---- The page ---------------------------------------------------------------

const cell = (text) => text.replaceAll("|", "\\|");
const code = (text) => `\`${cell(text)}\``;
const anchor = (id) => id.replaceAll("_", "-");

function operationSection(operation) {
  const names = methodNames(operation.id);
  const lines = [`### ${operation.id} {#${anchor(operation.id)}}`, "", operation.summary, ""];

  lines.push("| | |", "|---|---|");
  if (operation.params.length) {
    const params = operation.params
      .map((p) => `${code(p.name)}${p.optional ? " *(optional)*" : ""}: ${cell(p.text)}`)
      .join("<br>");
    lines.push(`| **Parameters** | ${params} |`);
  } else {
    lines.push("| **Parameters** | None |");
  }
  lines.push(`| **Returns** | ${cell(operation.returns)} |`);
  const errors = (operation.errors ?? []).map((error) => `[${ERRORS[error].title}](#errors): ${ERRORS[error].when}`);
  lines.push(`| **Errors** | ${errors.length ? cell(errors.join("<br>")) : "None"} |`, "");

  lines.push("| SDK | Signature |", "|---|---|");
  for (const sdk of SDKS) {
    lines.push(`| ${sdk.label} | ${code(sdk.prefix + signatures[sdk.key][names[sdk.key]].signature)} |`);
  }
  lines.push("", "::: code-group", "");
  for (const sdk of SDKS) {
    lines.push(`<<< @/../examples/${sdk.file}#${operation.id}${sdk.lang ? `{${sdk.lang}}` : ""} [${sdk.tab}]`, "");
  }
  lines.push(":::", "");
  if (operation.notes) lines.push(operation.notes, "");
  return lines.join("\n");
}

function summaryTable() {
  const lines = ["| Operation | " + SDKS.map((sdk) => sdk.tab).join(" | ") + " |", "|---|" + SDKS.map(() => "---|").join("")];
  for (const operation of OPERATIONS) {
    const names = methodNames(operation.id);
    lines.push(`| [${operation.id}](#${anchor(operation.id)}) | ${SDKS.map((sdk) => code(names[sdk.key])).join(" | ")} |`);
  }
  return lines.join("\n");
}

function errorTable() {
  const lines = ["| Error | When | " + SDKS.map((sdk) => sdk.tab).join(" | ") + " |", "|---|---|" + SDKS.map(() => "---|").join("")];
  for (const error of Object.values(ERRORS)) {
    lines.push(`| **${error.title}** | ${cell(error.when)} | ${SDKS.map((sdk) => cell(error.sdk[sdk.key])).join(" | ")} |`);
  }
  return lines.join("\n");
}

const page = `---
title: API reference
description: Every operation of the TanzaniaGeo API contract, with its parameters, return value, errors, an example and its signature in the JavaScript, Python, PHP, Laravel and Dart SDKs.
outline: [2, 3]
editLink: false
---

<!--
  Generated by scripts/generate-api.mjs. Do not edit by hand.
  Prose: scripts/api/operations.mjs. Signatures: read from the SDKs.
  Examples: examples/, run by scripts/verify-examples.mjs.
-->

# API reference

All five SDKs implement **API contract ${fixtures.contract_version ?? "1.0.0"}**: the same ${OPERATIONS.length} operations with the same results. This page documents each operation once and gives its signature in every SDK.

Operations are named here as the contract names them, in \`snake_case\`. Each SDK uses its own language's convention, shown in the table below. The signatures on this page are read from the SDKs themselves when the page is generated, and every example is a piece of a program that is run against the real SDK.

::: info Install from source for now
The SDKs implement this contract today. They are not on the package registries yet, so they install from source. See [Installation](/guide/installation).
:::

## Calling the API

::: code-group

\`\`\`js [JavaScript]
// Functions are named exports. Import the ones you use.
import { getRegions, getWardById, searchLocations } from "tanzania-geo";
\`\`\`

\`\`\`python [Python]
# Functions are module-level. Import the ones you use.
from tanzania_geo import get_regions, get_ward_by_id, search_locations
\`\`\`

\`\`\`php [PHP]
// Every operation is a static method of one class.
use TanzaniaDevKit\\TanzaniaGeo\\TanzaniaGeo;

TanzaniaGeo::getRegions();
\`\`\`

\`\`\`php [Laravel]
// Every operation is a method of the Geo facade, or of an injected GeoService.
use TanzaniaDevKit\\LaravelGeo\\Facades\\Geo;

Geo::regions();
\`\`\`

\`\`\`dart [Dart]
// Every operation is a static method of one class.
import 'package:tanzania_geo/tanzania_geo.dart';

TanzaniaGeo.getRegions();
\`\`\`

:::

The examples below leave these imports out.

## All operations

${summaryTable()}

The Laravel package forwards every call to the PHP package and returns what it returns. Its method names are the PHP names without the leading \`get\`.

## Conventions

- **Offline.** No operation uses the network or a database. The data is embedded in the package.
- **Identifiers are matched exactly.** \`tz-reg-arusha\` is not found. See [Location identifiers](/data/identifiers).
- **Names are matched by search key**: case, accents, apostrophes and punctuation are ignored. See [search_key](#search-key).
- **Not found is not an error.** A lookup returns null; a listing returns an empty list.
- **Lists are in name order** unless stated otherwise, and each call returns a new list you may sort or change.
- **Records are immutable.**
- **Optional parameters are passed by name.** JavaScript takes an options object as the last argument (\`{ within, limit, fuzzy }\`); Python takes keyword-only arguments; PHP and Laravel take named arguments; Dart takes named parameters.

Records have the fields \`id\`, \`name\`, \`level\`, \`country_code\` and \`parent_id\`; districts add \`region_id\`, and wards add \`district_id\` and \`region_id\`. JavaScript, PHP and Dart spell these in \`camelCase\` (\`regionId\`); Python uses \`snake_case\`. See [Dataset structure](/data/structure).

## Errors

The contract defines two errors. Everything else that looks like a failure (an unknown identifier, a name nobody has, an empty query) is an ordinary empty result.

${errorTable()}

A value of the wrong type, such as a number where an identifier is expected, is handled by each language's own conventions and is outside the contract: JavaScript and Python raise \`TypeError\`, PHP follows its \`strict_types\` rules, and Dart does not compile.

${GROUPS.map((group) => `## ${group.title}\n\n${group.intro ? `${group.intro}\n\n` : ""}${group.operations.map(operationSection).join("\n")}`).join("\n")}
## Versions

| | Version |
|---|---|
| API contract | ${fixtures.contract_version ?? "1.0.0"} |
| Shared test cases | ${cases.length} |
| Operations | ${OPERATIONS.length} |

The contract's own text and its shared test cases are kept with the canonical dataset, in \`docs/api-contract.md\` and \`fixtures/contract.json\` of the [tanzania-geo-data](https://github.com/TanzaniaDevKit/tanzania-geo-data) repository. A change to any result is a new contract version, agreed there first and then implemented in every SDK.
`;

// ---- One method table per SDK, included by the SDK pages --------------------

function methodTable(sdk) {
  const lines = [
    "<!-- Generated by scripts/generate-api.mjs. Do not edit by hand. -->",
    "",
    "| Method | Contract operation | Does |",
    "|---|---|---|",
  ];
  for (const operation of OPERATIONS) {
    const name = methodNames(operation.id)[sdk.key];
    lines.push(
      `| ${code(signatures[sdk.key][name].signature)} | [${operation.id}](/reference/api#${anchor(operation.id)}) | ${cell(operation.summary)} |`,
    );
  }
  return `${lines.join("\n")}\n`;
}

const outputs = new Map([[target, page]]);
for (const sdk of SDKS) outputs.set(join(ROOT, "docs", "_generated", `methods-${sdk.key}.md`), methodTable(sdk));

if (process.argv.includes("--check")) {
  const stale = [...outputs].filter(([path, text]) => !existsSync(path) || readFileSync(path, "utf8") !== text);
  if (stale.length) {
    console.error(`Out of date: ${stale.map(([path]) => relative(ROOT, path)).join(", ")}. Run: node scripts/generate-api.mjs`);
    process.exit(1);
  }
  console.log(`docs/reference/api.md and ${SDKS.length} method tables are current: ${OPERATIONS.length} operations, ${SDKS.length} SDKs, ${OPERATIONS.length * SDKS.length} signatures read from the SDKs.`);
} else {
  for (const [path, text] of outputs) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }
  console.log(`Wrote docs/reference/api.md and ${SDKS.length} method tables: ${OPERATIONS.length} operations, ${SDKS.length} SDKs.`);
}
