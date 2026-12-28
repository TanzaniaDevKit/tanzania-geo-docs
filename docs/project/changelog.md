---
title: Changelog
description: What each part of TanzaniaGeo contains at its current version. Every part is at its first version; no registry release has been made yet.
---

# Changelog

Every part of TanzaniaGeo has its own version and its own changelog file in its repository. This page summarises them. Every entry is a first version that has not been released to a registry yet.

| Part | Version | Embeds |
|---|---|---|
| Canonical dataset | 0.1.0 | Schema 1.0.0 |
| API contract | 1.0.0 | 433 shared test cases |
| JavaScript / TypeScript SDK (`tanzania-geo`) | 0.1.0 | Dataset 0.1.0, contract 1.0.0 |
| Python SDK (`tanzania-geo`) | 0.1.0 | Dataset 0.1.0, contract 1.0.0 |
| PHP SDK (`tanzaniadevkit/tanzania-geo`) | 0.1.0 | Dataset 0.1.0, contract 1.0.0 |
| Laravel package (`tanzaniadevkit/laravel-geo`) | 0.1.0 | PHP SDK ^0.1.0 |
| Dart / Flutter SDK (`tanzania_geo`) | 0.1.0 | Dataset 0.1.0, contract 1.0.0 |

## Canonical dataset 0.1.0 — draft

First import. No release has been tagged.

**Added**

- 31 regions, 154 districts and 4,080 wards.
- Stable identifiers for every record, frozen in a registry.
- JSON and CSV outputs, JSON Schemas, and dataset metadata with file checksums.
- A source audit and a data-quality report. The report counts ward names used in more than one district three ways: 232 as the source file spells them, 244 by published name, and 246 as a lookup by name compares them.
- API contract 1.0.0, with 433 shared test cases generated from a reference implementation.
- Cross-SDK integration checks for the five SDKs.

**Source rows handled by a documented correction**

- `C-0001`: `NJOMBE / NJOMBE / MJIMWEMA` appears on two lines; published once.
- `C-0002` and `C-0003`: two Mtwara rows with no ward; quarantined.

**Names**

- Display casing applied to every name (`ARUSHA` → `Arusha`).
- Six typographic apostrophes normalised (`NG’ANZO` → `Ng'anzo`).
- No spelling was changed. No records were merged.

**Known limitations**

- The dataset was compiled by consulting NBS books and publications; the specific publications are not itemised and their redistribution terms are not yet verified.
- Eight items open for verification. See [Data quality and limitations](/data/quality).

## SDKs 0.1.0 — not yet released to a registry

All five implement API contract 1.0.0 over dataset 0.1.0.

**Every SDK**

- The 23 operations of the contract: listing, lookup by identifier, lookup by name, search, dataset information and the search key. See the [API reference](/reference/api).
- Search options `within`, `limit` and `fuzzy`.
- Immutable records for regions, districts and wards.
- An ambiguous-name error that carries every match.

**JavaScript / TypeScript**

- ESM and CommonJS builds with type declarations; tree-shakeable.

**Python**

- Frozen dataclass records; inline type hints (`py.typed`).

**PHP**

- Static methods of `TanzaniaDevKit\TanzaniaGeo\TanzaniaGeo`; `toArray()` and JSON encoding in the canonical field names; `TanzaniaGeo::VERSION`.

**Laravel**

- `GeoService`, the `Geo` facade and the `tanzania-geo` container alias, registered through package discovery.
- `Rules\LocationId`, a validation rule with `within()` and `withinField()`, and translatable messages.
- An optional result cache, off by default; publishable configuration and translations.
- A "Tanzania Geo" section in `php artisan about`.
- Laravel 12 and 13.

**Dart / Flutter**

- Static methods of `TanzaniaGeo`; sealed `Location` with value equality and `toJson()` in the canonical field names; `LocationLevel`, `DatasetInfo`, `RecordCounts`; `TanzaniaGeo.version`.

## Documentation site

- Landing page, data explorer, guides, SDK pages, generated API reference, dataset documentation and project pages.
- Every code sample is taken from a file that is run against the real SDKs.
