---
title: Licensing and status
description: Where TanzaniaGeo stands today. A free, community-driven project at version 0.1.0. The software is MIT licensed; the dataset has no licence assigned, and registry releases are still to come.
---

# Licensing and status

TanzaniaGeo is a free, community-driven developer project created by Fikiri SM. This page says where it stands today.

## Status

| | Status |
|---|---|
| Dataset 0.1.0 | Draft. No release has been tagged; [open questions](/data/quality) are listed |
| JavaScript, Python, PHP, Laravel and Dart SDKs, all 0.1.0 | Built and tested. Not yet on npm, PyPI, Packagist or pub.dev; they install from source |
| This website | Built from the [tanzania-geo-docs](https://github.com/TanzaniaDevKit/tanzania-geo-docs) repository and deployed from its `main` branch, after the site's checks pass |
| Software licence | MIT |
| Data licence | Not assigned. The MIT licence does not cover the dataset |

The install commands on this site are the ones the packages will use once they are on the registries. Until then, [Installation](/guide/installation) shows how to install each SDK from its GitHub repository.

## Software and data are separate

Software and data are treated separately, because they have different origins. Settling one does not settle the other.

### The software

The SDKs, the build tooling, the schemas, the tests and this website were written for the project. They are released under the **MIT License**, copyright (c) 2026 Fikiri SM. Each repository carries the licence text in its `LICENSE` file.

The MIT licence covers the software and its documentation. **It does not cover the geographical dataset**, in the data repository, inside an SDK package, or in this site's data explorer.

### The geographical data

The TanzaniaGeo geographical dataset was compiled by consulting geographical information published in National Bureau of Statistics (NBS) books and publications. The project structures this information into developer-friendly formats to make Tanzanian geographical data easier to access and integrate into software applications. See [Origin and methodology](/data/origin).

That statement describes where the information comes from. It does not by itself settle on what terms the compiled dataset may be redistributed, and the project does not claim that it does. **No licence has been assigned to the dataset.** Every repository that holds a copy of it carries a `DATA-NOTICE.md` file with the source attribution and this status. What is still needed:

1. A list of the specific publications that were consulted, with editions and dates.
2. The terms under which those publications allow their content to be reused and redistributed.
3. Any attribution wording those terms require.

::: info No endorsement
Consulting NBS publications does not make TanzaniaGeo an NBS product. NBS does not endorse, own, maintain or sponsor TanzaniaGeo, and TanzaniaGeo is not an official register.
:::

## What the first releases need

1. **Source material and redistribution terms** for the data, as listed above.
2. **A data licence**, consistent with those terms, stated separately from the software licence.
3. **A release decision** for each package. Nothing is released automatically.

The software licence is settled: it is MIT.

A review of the dataset against a dated reference list is strongly recommended before a 1.0.0 dataset release, because identifier stability is promised from that version. See [Data quality and limitations](/data/quality).

## Release guards {#release-guards}

Each repository contains a guard that makes an accidental release fail. They are deliberate, and they stay in place until the items above are settled.

| Repository | Guard |
|---|---|
| Canonical dataset | The release check refuses while the data licence is unresolved or the release status is not `released`. The release workflow only ever creates a draft for a person to review |
| JavaScript SDK | `package.json` is marked `"private": true`, so `npm publish` refuses |
| Python SDK | The classifier `Private :: Do Not Upload` makes PyPI reject any upload |
| PHP SDK | The package is not registered on Packagist, and `composer release:check` refuses while the licence of the bundled dataset is unresolved |
| Laravel package | As the PHP SDK; it also requires the PHP package to be released first |
| Dart SDK | `publish_to: none` makes `dart pub publish` refuse, and the release check refuses while the licence of the bundled dataset is unresolved |
| This website | It is deployed only by a workflow that runs from the `main` branch, after the site's checks pass. The workflow publishes no package |

## Using TanzaniaGeo today

You can read this documentation, browse the [data explorer](/explorer), install the SDKs from source and build against them. Two things to keep in mind until the first releases:

- **The dataset has no licence yet.** The software is MIT licensed, so you may use, change and ship it. The terms for redistributing the data itself, for example inside a product you ship, are not set. If that matters for your use, wait for the release or ask in the data repository.
- **Identifiers may still change before dataset 1.0.0.** Treat data stored against 0.1.0 as test data. See [Location identifiers](/data/identifiers#stability).
