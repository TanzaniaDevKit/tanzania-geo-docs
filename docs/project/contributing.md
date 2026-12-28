---
title: Contributing
description: How to contribute to TanzaniaGeo. Corrections, improvements, tests, documentation and integrations are welcome; this page says where each belongs and what it needs.
---

# Contributing

TanzaniaGeo is a free, community-driven project. Developers can contribute corrections, improvements, tests, documentation and integrations, and every kind of contribution is welcome.

## Ways to take part

| You want to | Do this |
|---|---|
| Report a wrong, missing or misplaced place | Open a *Data correction* issue in [tanzania-geo-data](https://github.com/TanzaniaDevKit/tanzania-geo-data), with evidence |
| Report a bug in an SDK | Open a *Bug report* issue in that SDK's repository |
| Suggest an improvement or a feature | Open a *Feature request* issue in the repository it concerns |
| Fix something yourself | Open a pull request. Each repository's `CONTRIBUTING.md` has the setup steps and what a change needs |
| Build an integration for another framework | Build it on an SDK, and tell the project about it in an issue |
| Improve this documentation | Open an issue or a pull request in [tanzania-geo-docs](https://github.com/TanzaniaDevKit/tanzania-geo-docs) |

[Support](/project/support#report-an-issue) lists which repository each kind of report belongs in.

The most valuable contribution is **local knowledge backed by a source that others can check**: a ward that is misspelled, missing, duplicated or under the wrong district.

## The one rule for data

**Every change to the data needs evidence**: a public document, an official notice, a published list. "I live there" is welcome context but cannot be the only basis, because the next person has to be able to verify it.

The project does not invent data. Coordinates, codes, populations and places are never added from memory.

## Reporting a data problem {#reporting-a-data-problem}

Data problems are fixed in the canonical dataset, not in an SDK, and reach every SDK through a new dataset release. A useful report gives:

1. The record's `id`. The [data explorer](/explorer) shows it and can copy it.
2. What is wrong.
3. What it should be.
4. Your evidence: a public document that others can check.

Corrections never change an identifier. A corrected name keeps its `id`.

## Where each kind of change belongs

| Change | Belongs in |
|---|---|
| A name, a missing or misplaced record | The canonical dataset ([tanzania-geo-data](https://github.com/TanzaniaDevKit/tanzania-geo-data)), as a declared correction with evidence |
| What an operation returns | The API contract in the data repository first: its text, the reference implementation and the shared test cases. Then every SDK |
| A bug or improvement in one language | That SDK's repository, with a test |
| This website | The documentation repository ([tanzania-geo-docs](https://github.com/TanzaniaDevKit/tanzania-geo-docs)) |

SDKs never edit the data and never diverge from the contract. A behaviour change that reaches only one SDK is a bug.

## Working on this website

The site is built with VitePress. It needs Node.js 22.18 or later, and the SDK repositories checked out beside it.

```bash
npm install
npm run dev        # the site, with live reload
npm run build      # the static site, in docs/.vitepress/dist
npm run preview    # serve the built site
npm run check      # every check below, in order
```

| Script | Checks |
|---|---|
| `npm run verify:data` | The data the site serves is identical to the canonical dataset, by checksum |
| `npm run verify:facts` | Every figure quoted in the pages matches a value recomputed from the canonical dataset |
| `npm run verify:api` | The API reference is current with the contract and with the five SDKs' real signatures |
| `npm run verify:examples` | Every code sample runs against the real SDKs and gives the results its comments claim |
| `npm run test:unit` | The explorer's logic |
| `npm run build` | The production build |
| `npm run verify:links` | Every internal link and anchor in the built site resolves |
| `npm run test:e2e` | The explorer, navigation, search, themes, mobile layout and accessibility, in a real browser |

### Rules for documentation

- **Never type a code sample into a page.** Add it to a file under `examples/`, between region markers, with assertions that keep its comments true, and import the region into the page.
- **Never type a signature.** The API reference and the method tables are generated from the SDKs by `npm run api`.
- **Never copy data into the site.** The explorer reads the JavaScript SDK; nothing else may hold geographical records.
- **Never claim more than has been tested.** Say what was run and on what.
- **Do not describe the data as official**, and do not imply endorsement by the National Bureau of Statistics or any other body.

## Conduct

Everyone taking part is expected to follow the [Code of conduct](/project/code-of-conduct).
