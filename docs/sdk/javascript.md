---
title: JavaScript / TypeScript SDK
description: The tanzania-geo package for JavaScript and TypeScript. Tanzania's regions, districts and wards as an offline, typed, tree-shakeable library for Node.js and browsers.
---

# JavaScript / TypeScript SDK

`tanzania-geo` gives JavaScript and TypeScript programs Tanzania's regions, districts and wards as plain functions. The data is inside the package, so it works in Node.js and in the browser with no network and no dependencies.

::: info Not on npm yet
Version 0.1.0 has not been released to npm. `npm install tanzania-geo` will work once the package is released; until then, install it from its [GitHub repository](https://github.com/TanzaniaDevKit/tanzania-geo-js), as shown below.
:::

| | |
|---|---|
| Package | `tanzania-geo` (npm, not yet released) |
| Source | [tanzania-geo-js](https://github.com/TanzaniaDevKit/tanzania-geo-js) |
| Version | 0.1.0, with dataset 0.1.0 and API contract 1.0.0 |
| Module systems | ESM (`import`) and CommonJS (`require`) |
| Types | TypeScript declarations included |
| Dependencies | None |

## Install

```bash
npm install tanzania-geo        # once released
```

Until then, clone the [repository](https://github.com/TanzaniaDevKit/tanzania-geo-js), build it once, and install it from its folder:

```bash
git clone https://github.com/TanzaniaDevKit/tanzania-geo-js.git
cd tanzania-geo-js && npm install && npm run build
cd ../your-app && npm install ../tanzania-geo-js
```

## Quick start

<<< @/../examples/javascript/quick-start.mjs#quick-start{js}

Every function is a named export, so a bundler keeps only what you import. With CommonJS:

<<< @/../examples/javascript/commonjs.cjs#commonjs{js}

## Records

Three record types are exported, with the union `Location = Region | District | Ward`.

| Property | Region | District | Ward |
|---|---|---|---|
| `id` | string | string | string |
| `name` | string | string | string |
| `level` | `"region"` | `"district"` | `"ward"` |
| `countryCode` | `"TZ"` | `"TZ"` | `"TZ"` |
| `parentId` | `null` | the region's `id` | the district's `id` |
| `regionId` | | string | string |
| `districtId` | | | string |

Records are frozen, and every list is a new array that you may sort or filter.

<<< @/../examples/javascript/sdk.mjs#records{js}

`level` is a literal type, so TypeScript narrows a `Location` when you test it:

<<< @/../examples/javascript/sdk.mjs#narrowing{js}

::: tip Property names
This SDK spells properties in `camelCase` (`regionId`), as JavaScript does. The canonical dataset and the PHP and Dart JSON output use `snake_case` (`region_id`). Identifiers and names are the same everywhere.
:::

## Methods

All 23 operations of the API contract are available. The signatures below are read from the package's own type declarations.

<!--@include: ../_generated/methods-javascript.md-->

## Options

Optional parameters are passed in an options object as the last argument. The exported types are `NameOptions` (`within`) for the by-name lookups and `SearchOptions` (`within`, `limit`, `fuzzy`) for search.

<<< @/../examples/javascript/sdk.mjs#options{js}

## Errors

| Error | When |
|---|---|
| `AmbiguousNameError` (extends `TanzaniaGeoError`) | A by-name lookup matches more than one record. It carries `query` and `matches`. |
| `RangeError` | `limit` is not an integer of 1 or more. |
| `TypeError` | An argument has the wrong type, such as a number for an identifier. |

Not finding something is not an error: lookups return `null` and listings return `[]`.

<<< @/../examples/javascript/sdk.mjs#errors{js}

See [Ambiguous locations](/guide/ambiguous-locations) for what to do with `matches`.

## Dataset information

<<< @/../examples/javascript/sdk.mjs#info{js}

## Size and speed

Measured by the project on the built package (Node.js 26, Apple silicon).

| What you import | Minified bundle |
|---|---|
| `getRegions` only | 2.8 kB |
| Regions and districts | 5.6 kB |
| Everything | 79 kB (about 40 kB gzipped) |

Data is decoded on first use, per level: about 8 ms for all 4,265 records. After that a lookup by identifier is a map read, and a search over every level takes about 0.2 ms (about 1 ms with `fuzzy`).

## Compatibility

| | |
|---|---|
| Language level | ES2021 |
| Node.js | 18 and later declared. Tested on 22, 24 and 26, which the repository's CI workflow runs on every change. |
| Browsers | Any that support ES2021. The package itself was tested by running the bundle in a context with no Node.js or browser globals. This site runs it in the browser: the [data explorer](/explorer) is built on it and is tested in Chrome. |
| TypeScript | Types resolve under `node10`, `node16` and `bundler` module resolution. |

## In a browser

The package has no Node.js dependency, so a bundler can ship it to the browser, where dropdowns and search then need no server. The whole dataset adds about 40 kB gzipped. The [recipes](/guide/recipes#all-three-together) show a complete dependent-dropdown form.

## See also

- [API reference](/reference/api): every operation in detail
- [Examples and recipes](/guide/recipes)
- [Search and lookup](/guide/search-and-lookup)
