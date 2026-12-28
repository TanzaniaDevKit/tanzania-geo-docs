---
title: Dataset structure
description: The shape of the TanzaniaGeo canonical dataset. The Region, District and Ward hierarchy, the fields of every record, the files, their checksums and the three version numbers.
---

# Dataset structure

Every SDK embeds the same **canonical dataset**: one set of JSON files, maintained in the [tanzania-geo-data](https://github.com/TanzaniaDevKit/tanzania-geo-data) repository. This page describes what is in it.

| | |
|---|---|
| Dataset version | 0.1.0 (draft: not reviewed, not released) |
| Schema version | 1.0.0 |
| API contract version | 1.0.0 |
| Country | Tanzania (`TZ`) |
| Records | 31 regions, 154 districts, 4,080 wards: 4,265 in all |

You can browse every record in the [data explorer](/explorer).

## Hierarchy

```text
Tanzania (country_code "TZ")
  └── Region      31
       └── District   154
            └── Ward     4,080
```

Each district belongs to exactly one region, and each ward to exactly one district. Only these three levels are modelled. Nothing below the ward (village, street, hamlet, shehia) is included, because the source file the dataset is built from has none.

| Level | Example | Identifier |
|---|---|---|
| Region | Arusha | `TZ-REG-ARUSHA` |
| District | Arumeru | `TZ-DIS-ARUSHA-ARUMERU` |
| Ward | Akheri | `TZ-WRD-ARUSHA-ARUMERU-AKHERI` |

### What "district" means here

The second level is called `district`, and its contents are not uniform:

- Five entries are named `… CBD` (Kibaha, Kigoma, Mbeya, Mpanda and Tabora). "CBD" is not an official administrative term. These are probably urban councils.
- Elsewhere a town and its surrounding rural area appear as one entry.

So an entry at this level may be a district, a council, or two councils together. Treat `level: "district"` as "the second level of this dataset", not as a legal category. See [Data quality and limitations](/data/quality#districts-labelled-cbd).

### Mainland and Zanzibar

The dataset does not distinguish Mainland Tanzania from Zanzibar. Zanzibar's administrative structure differs from the Mainland's, and whether the entries under its five regions are complete, or are the same kind of unit as a Mainland ward, has not been verified. See [Data quality and limitations](/data/quality#zanzibar).

## Records

Every record, at every level, has the same five fields:

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Stable identifier. Opaque. See [Location identifiers](/data/identifiers). |
| `name` | string | Display name. |
| `level` | string | `region`, `district` or `ward`. |
| `country_code` | string | Always `TZ`. |
| `parent_id` | string or null | `id` of the record one level up; `null` for a region. |

Districts and wards add convenience references:

| Field | On | Meaning |
|---|---|---|
| `region_id` | district, ward | The region it belongs to. |
| `district_id` | ward | The district it belongs to. |

`parent_id` always equals `region_id` on a district and `district_id` on a ward. It is repeated so that generic code can walk the tree using only `level` and `parent_id`.

```json
{"id": "TZ-REG-ARUSHA", "name": "Arusha", "level": "region", "country_code": "TZ", "parent_id": null}
{"id": "TZ-DIS-ARUSHA-ARUMERU", "name": "Arumeru", "level": "district", "country_code": "TZ", "parent_id": "TZ-REG-ARUSHA", "region_id": "TZ-REG-ARUSHA"}
{"id": "TZ-WRD-ARUSHA-ARUMERU-AKHERI", "name": "Akheri", "level": "ward", "country_code": "TZ", "parent_id": "TZ-DIS-ARUSHA-ARUMERU", "district_id": "TZ-DIS-ARUSHA-ARUMERU", "region_id": "TZ-REG-ARUSHA"}
```

That is all a record holds. There are **no coordinates, boundaries, postcodes, populations or official codes**. See [what the dataset does not contain](/data/quality#what-the-dataset-does-not-contain).

### Field names in each SDK

| Dataset | JavaScript | Python | PHP and Laravel | Dart |
|---|---|---|---|---|
| `country_code` | `countryCode` | `country_code` | `countryCode` | `countryCode` |
| `parent_id` | `parentId` | `parent_id` | `parentId` | `parentId` |
| `region_id` | `regionId` | `region_id` | `regionId` | `regionId` |
| `district_id` | `districtId` | `district_id` | `districtId` | `districtId` |

PHP's `toArray()` and `json_encode()`, and Dart's `toJson()`, write the dataset's own `snake_case` names, so JSON from those SDKs matches the canonical files. In Dart `level` is the enum `LocationLevel`; elsewhere it is the string.

## Uniqueness

- `id` is unique across the whole dataset.
- `name` is unique only among records with the same parent.
- Region names are unique, and no two districts share a name.
- 14 districts share their region's name (Arusha region, Arusha district).
- **244** ward names occur in more than one district (`Majengo` in 20). 570 of the 4,080 wards have such a name.
- **246** ward names are ambiguous to a lookup by name (574 wards), because a lookup ignores apostrophes.

The last two figures answer different questions. [Ambiguous locations](/guide/ambiguous-locations#the-numbers) explains the difference.

## Names

`name` is the display form of the name as it was compiled: capitalised as an ordinary name (`Dar es Salaam`, `Ng'apa`), with spelling untouched. The rules that produce it are listed under [Origin and methodology](/data/origin#name-rules). The spelling originally recorded for every record is kept in the dataset's identifier registry, so it is never lost.

Names are never replaced by a normalised form. Matching and sorting use a separate [search key](/guide/search-and-lookup#how-names-are-matched).

## Files and checksums {#files-and-checksums}

| File | Records | SHA-256 |
|---|---|---|
| `data/generated/regions.json` | 31 | `843add5c703e7b1cd05be73d1f144fd569d446a76d43fbf717a4f545e20c423f` |
| `data/generated/districts.json` | 154 | `e27db0b006ae22f7f967920b61fe606af2c641bca538a4b1df38a6fb593de187` |
| `data/generated/wards.json` | 4,080 | `b754fc7f8f15e4413109e0a5a2e6039e206ab8fe680a135da4eedf872abfb32b` |
| `data/generated/locations.json` | 4,265 | `4dc31e61f1ce3eba8deee46ec657521b2b6646d3124c03d39bd567914e2ea0bd` |

Each JSON file is an array with one record per line, sorted by `id`. `locations.json` is the other three concatenated: regions, then districts, then wards. The same records are also written as CSV. The checksums are recorded in `data/metadata/dataset.json`, and JSON Schemas for the records are in `schemas/`.

**No SDK is a second source of truth.** Each one copies these files, verifies the checksums, and generates its embedded form from them. Each SDK's tests then rebuild the canonical files from the records the package returns and compare checksums again. This website does the same: the explorer reads the JavaScript SDK, and the site's checks confirm that what it serves is identical to the three files above.

::: info Where the files are
The files are in the [tanzania-geo-data](https://github.com/TanzaniaDevKit/tanzania-geo-data) repository, at the paths shown above. No dataset release has been tagged yet, so there is no versioned download. See [Licensing and status](/project/licensing).
:::

## Versions

Three version numbers move independently.

| Version | Describes | Changes when |
|---|---|---|
| **Dataset** 0.1.0 | The records: which places exist, their names and parents | A record is added, renamed, moved or retired |
| **Schema** 1.0.0 | The shape of a record: its fields and their meaning | A field is added, removed or redefined |
| **API contract** 1.0.0 | What every SDK operation returns for every input | Any result of any operation changes |

Each SDK has its own package version as well, and reports all of these through [`get_dataset_info`](/reference/api#get-dataset-info).

For the dataset version:

| Change | Version |
|---|---|
| An identifier is retired, merged or split | major |
| A record moves to a different parent | major |
| A field is removed, renamed, or changes meaning | major (and a major schema version) |
| Records are added | minor |
| A name is corrected (identifier unchanged) | minor |
| An optional field is added | minor (and a minor schema version) |

Versions below 1.0.0 are drafts: anything may change, including identifiers.

## Extending the model

The model is designed so that it can grow without breaking applications:

- **A new level** (for example villages) would get a new `level` value, a new identifier prefix and its own file. Existing records would not change, and code that walks `parent_id` would keep working.
- **A new field** would be added as optional first. Consumers must ignore fields they do not know.

Neither is planned for a particular date. Both need a source the project does not have. See the [Roadmap](/project/roadmap).
