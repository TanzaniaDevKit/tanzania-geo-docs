# tanzania-geo-docs

The documentation website and data explorer for **TanzaniaGeo — Geographical
data made simple.**

TanzaniaGeo is a free, community-driven developer project that provides
consistent, developer-friendly geographical data for Tanzania. It helps
developers integrate standardized location information into their applications,
reduce inconsistencies across systems, and accelerate software development.

Created by Fikiri SM.

This repository contains:

- A landing page, guides, one page per SDK, a generated API reference, dataset
  documentation and project pages: 27 pages.
- An interactive explorer for Tanzania's 31 regions, 154 districts and 4,080
  wards, running entirely in the browser on the JavaScript SDK.
- Every code sample as a piece of a program that is run against the real SDKs.

> **Status: 0.1.0.** The site is live at <https://tanzaniadevkit.github.io/tanzania-geo-docs/>.
> The SDKs it documents install from source until their first registry
> releases.

The TanzaniaGeo geographical dataset was compiled by consulting geographical
information published in National Bureau of Statistics (NBS) books and
publications. The project structures this information into developer-friendly
formats to make Tanzanian geographical data easier to access and integrate into
software applications. TanzaniaGeo is an independent community project; NBS
does not endorse, own, maintain or sponsor it.

## Run it

Needs Node.js 22.18 or later, and the sibling repositories checked out beside
this one. All seven are in the [TanzaniaDevKit](https://github.com/TanzaniaDevKit) organization on
GitHub:

```text
your-workspace/
├── tanzania-geo-data/      canonical dataset, API contract, fixtures
├── tanzania-geo-js/        built (npm install && npm run build)
├── tanzania-geo-python/    with its .venv
├── tanzania-geo-php/       with vendor/
├── tanzania-geo-laravel/   with vendor/
├── tanzania-geo-dart/      after dart pub get
└── tanzania-geo-docs/      this repository
```

```bash
npm install
npm run dev        # http://localhost:5173, with live reload
npm run build      # the static site, in docs/.vitepress/dist
npm run preview    # serve the built site at http://localhost:4173
```

Only `tanzania-geo-js` is needed to run or build the site. The others are
needed by the checks.

## Checks

```bash
npm run check      # everything below, in this order
```

| Script | Checks |
| --- | --- |
| `npm run verify:data` | The SDK copy the site is built with is the SDK; the records it returns rebuild the canonical JSON files with their recorded SHA-256; no data file exists under `docs/` |
| `npm run verify:facts` | Every figure quoted in a page equals a value recomputed from the canonical dataset |
| `npm run verify:api` | `docs/reference/api.md` and the method tables are current with the contract fixtures and with signatures read from the five SDKs |
| `npm run verify:repos` | Every SDK manifest names its permanent repository; the package names, versions, requirements and install-from-GitHub commands on the site are the ones in the manifests and READMEs; every GitHub address is one of the seven repositories. `-- --online` also fetches them |
| `npm run verify:examples` | Every program under `examples/` runs against the real SDK and its assertions hold; every snippet a page imports exists |
| `npm run test:unit` | The explorer's logic, against the canonical files |
| `npm run build` | The production build, which also fails on a dead link |
| `npm run verify:links` | Every internal link, anchor and resource in the built site |
| `npm run test:e2e` | The explorer, navigation, site search, themes, phone layout and an axe accessibility scan of every page, in Google Chrome |

One more check is separate, because it makes its own build:

| Script | Checks |
| --- | --- |
| `npm run check:pages` | Builds the site for the GitHub Pages base path into `docs/.vitepress/dist-pages`, then checks its links, serves it as GitHub Pages does (`verify:pages`) and opens every page directly and after a refresh in Google Chrome. `-- --no-browser` leaves the browser out |

`verify:examples` needs Node.js, Python, PHP with Composer, Dart and Flutter. A
toolchain that is missing is reported as a skip, and a skip fails the run
unless `--allow-skips` is passed: a check that did not run is not a pass.

The browser tests use the Google Chrome installed on the machine, so no
browser is downloaded. Install dependencies with
`PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install` to make sure of that.

The CI workflow (`.github/workflows/ci.yml`) runs the checks that need only
the dataset and the JavaScript SDK: `verify:data`, `verify:facts`, `test:unit`,
the build and `verify:links`. `verify:api`, `verify:repos`, `verify:examples` and `test:e2e`
need every SDK, its toolchain or a browser, and are run locally with
`npm run check`. The deployment workflow runs the same checks as CI, and
`verify:pages`, on the build it deploys; see [Deployment](#deployment).

## How it is put together

```text
docs/                         the site (VitePress)
  index.md  explorer.md       landing page and explorer: one component each
  guide/ sdk/ data/ project/  written pages
  reference/api.md            GENERATED. Do not edit.
  _generated/                 GENERATED method tables, included by sdk/*.md
  .vitepress/
    config.ts                 navigation, sidebar, search, base path
    theme/
      Layout.vue              status banner, skip link
      components/             HomePage, GeoExplorer, ExplorerList, ExplorerDetails, LiveSearch
      explorer/model.ts       the explorer's logic: pure functions over the SDK
examples/                     runnable programs; pages show regions of them
  javascript/ python/ php/ laravel/ dart/ flutter/
scripts/
  generate-api.mjs            writes the API reference from the SDKs
  api/operations.mjs          the reference's prose, following the contract
  lib/sdk-signatures.mjs      reads real signatures from each SDK
  verify-*.mjs                the checks above
  serve-pages.mjs             serves a build as GitHub Pages does, for the checks
  check-pages.mjs             npm run check:pages
tests/
  unit/                       node --test
  e2e/                        Playwright, against the ordinary build
  pages/                      Playwright, against the GitHub Pages build
.github/workflows/
  ci.yml                      the checks, on every push and pull request
  deploy.yml                  the checks, then GitHub Pages, from main only
```

### One source of truth

The site holds no geographical data. The explorer and the landing page import
the `tanzania-geo` JavaScript package (`"file:../tanzania-geo-js"`, installed as
a copy), which embeds the canonical dataset. `npm run verify:data` proves that
what the package returns is byte-for-byte the canonical files.

### Verified examples

A page never contains typed-in code. It imports a region of a file:

```md
<<< @/../examples/python/recipes.py#validate-id
```

The file is a complete program. The code outside the region asserts what the
comments inside it claim, so a comment such as `# 53 wards` cannot go stale
without `npm run verify:examples` failing.

### Generated reference

`npm run api` rebuilds `docs/reference/api.md` and `docs/_generated/`. Method
signatures are read from the SDKs: the JavaScript type declarations,
`inspect.signature` in Python, reflection in PHP and Laravel, and the Dart
source. The generator stops if the contract fixtures, the page and the five
SDKs do not list the same 23 operations.

## Technology

| | Version | Why |
| --- | --- | --- |
| VitePress | 2.0.0-alpha.21 | Static output, built-in offline search, light and dark themes, Markdown with Vue components. See the note below |
| Vue | 3.5.48 | The explorer and landing page |
| Playwright | 1.66.1 | Browser tests, using the installed Chrome |
| axe-core | 4.14.1 | Accessibility scan |

All four are development tools and are pinned to exact versions. The built
site's only runtime code is Vue, VitePress's client and the `tanzania-geo`
package.

**Why a pre-release of VitePress.** The stable release, 1.6.4, depends on
Vite 5, for which `npm audit` reported three advisories, one critical, with no
fix available in that line. 2.0.0-alpha.21 uses Vite 8 and `npm audit` reports
no known vulnerabilities. The cost is depending on an alpha, which is why the
version is pinned exactly. Move to the stable 2.0 when it is released.

## Deployment

The site is live at <https://tanzaniadevkit.github.io/tanzania-geo-docs/>, first deployed on
2026-12-31.

`.github/workflows/deploy.yml` builds the site and deploys it to GitHub Pages.
It runs when `main` changes and can be started by hand. It deploys only from
`main` of this repository, and only after the checks that CI runs, and
`verify:pages`, have passed on the build it is about to deploy. It uses no
secret and publishes no package.

GitHub Pages serves a project site under a path, not at the root. For this
repository the address is `https://tanzaniadevkit.github.io/tanzania-geo-docs/`
and the path is `/tanzania-geo-docs/`. The workflow reads both from the
repository's Pages settings and passes them to the build:

| Variable | Meaning | Unset |
| --- | --- | --- |
| `DOCS_BASE` | The path the site is served under | `/` |
| `DOCS_SITE_URL` | The public address; turns on `sitemap.xml` and canonical addresses | Neither is written |
| `DOCS_OUT_DIR` | Where the build is written, relative to `docs/` | `.vitepress/dist` |

A local build sets none of them, so `npm run dev`, `npm run build` and the
browser tests work at the root. `npm run check:pages` makes the GitHub Pages
build locally and checks it: every page by its own address, with and without a
refresh, on a server that rewrites nothing.

The built site contains the dataset, which the MIT License does not cover; see
[LICENSING.md](LICENSING.md).

## Contributing

Corrections, clearer explanations, new recipes and fixes to the explorer are
welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). A wrong place name belongs in
the [tanzania-geo-data](https://github.com/TanzaniaDevKit/tanzania-geo-data) repository; a bug
in an SDK belongs in that SDK's repository.

## Licence

The website's software and text are released under the [MIT License](LICENSE).
Copyright (c) 2026 Fikiri SM.

**The MIT License does not cover the geographical dataset**, which the built
site contains because the explorer bundles the JavaScript SDK. No licence has
been assigned to the dataset. See [LICENSING.md](LICENSING.md).
