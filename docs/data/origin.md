---
title: Origin and methodology
description: Where the TanzaniaGeo dataset comes from, how the source file is turned into the published records, and what is and is not recorded about its provenance.
---

# Origin and methodology

## Where the data came from

**The TanzaniaGeo geographical dataset was compiled by consulting geographical information published in National Bureau of Statistics (NBS) books and publications. The project structures this information into developer-friendly formats to make Tanzanian geographical data easier to access and integrate into software applications.**

A developer who needs this information normally has to read the publications, extract the names, structure them and build a lookup system. TanzaniaGeo does that work once.

::: warning An independent project
TanzaniaGeo is an independent community project. **NBS does not endorse, own, maintain or sponsor it**, and neither does any other government body. The dataset is a compilation made by the project. It is not an official register of administrative areas, and nothing in it is an official code or an official statement of any boundary.
:::

### What is recorded, and what is not

| Question | Status |
|---|---|
| What kind of material was consulted? | NBS books and publications |
| Which publications, editions and dates? | **Not recorded** |
| What date do the names reflect? | **Not recorded.** The source file carries no reference date |
| Has the dataset been compared, record by record, with an official list? | **No** |
| Under what terms may the compiled data be redistributed? | **Not yet verified.** See [Licensing and status](/project/licensing) |

Until the publications are listed, a reader cannot trace a given record to a page of a given book. Listing them is the first item on the [Roadmap](/project/roadmap).

The same statement is recorded in the dataset's own metadata (`sources.json` and `dataset.json` in the [tanzania-geo-data](https://github.com/TanzaniaDevKit/tanzania-geo-data) repository), which every SDK embeds and verifies by checksum.

## From source file to dataset

The compilation exists as one file: a three-column CSV (`region`, `district`, `ward`) with 4,083 data rows. Everything after that is automatic, repeatable and documented.

```text
source CSV (never edited; SHA-256 pinned)
   │
   ├─ audit            every anomaly listed, before anything is handled
   ├─ corrections      3 rows handled by a declared, documented correction
   ├─ name rules       display casing and apostrophe style; spelling untouched
   ├─ identifiers      looked up in the registry, never recomputed
   │
   ▼
regions.json · districts.json · wards.json   (31 · 154 · 4,080 records)
   │
   ├─ validation       JSON Schemas, referential integrity, checksums
   ├─ reports          source audit and data-quality report
   ▼
SDKs embed the files and verify the checksums
```

**The source file is never edited.** Its SHA-256 checksum is pinned, and the build stops if the file changes:

```text
628c83ac66ab162400bdac81844aacad177fb37839f04c8af063b3f61841a11e
```

The 4,083 rows become 4,080 wards: two rows are set aside and one duplicated row is published once, as described next. The 31 regions and 154 districts are the distinct values of the first two columns.

## Record corrections

A correction removes or merges a source row. Each one is declared in a file with its source line numbers, the exact values expected on those lines, a reason and the evidence. A duplicate row or an empty value with no declared correction stops the build.

| ID | Source lines | Source row | Action |
|---|---|---|---|
| C-0001 | 2694, 2695 | `NJOMBE / NJOMBE / MJIMWEMA`, twice | Published as one ward |
| C-0002 | 2236 | `MTWARA / DINDUMA SHULENI /` (no ward) | Quarantined |
| C-0003 | 2237 | `MTWARA / MAGOMBYA /` (no ward) | Quarantined |

Quarantine is not deletion. The row stays in the source file and is listed in the data-quality report, and lifting the quarantine is a one-entry change once the facts are known. All three corrections are marked as pending review. See [Data quality and limitations](/data/quality).

## Name rules {#name-rules}

The source file is almost entirely in capitals. Three rules turn each source value into the published `name`. The value originally recorded is kept for every record in the identifier registry.

| Rule | What it does | Example |
|---|---|---|
| Apostrophes | Typographic quotes `‘` and `’` become the plain apostrophe `'`. Six ward names are affected | `NG’ANZO` → `Ng'anzo` |
| Whitespace | Leading and trailing spaces are removed and runs of spaces become one. No record in the current source is affected | |
| Display case | Each word starts with a capital. Letters after an apostrophe stay lower-case; `CBD`, `II`, `III` and `IV` stay upper-case; connectives such as `ya`, `wa` and `es` are lower-case between two words | `DAR ES SALAAM` → `Dar es Salaam`, `MAJI YA CHAI` → `Maji ya Chai` |

**The rules never change, add or remove a letter, digit or punctuation mark**, other than the quotation characters named above.

Casing cannot recover information the source does not hold: a name that is properly an acronym is published as an ordinary word. `KIA`, in Hai district, becomes `Kia`. No exception has been added without evidence.

## What is deliberately not done

- Similar-looking names are not merged. `Sanu Baray` and `Sanubaray` are both published.
- Spellings are not corrected.
- "CBD" districts are not renamed or merged with a neighbour.
- Missing districts, wards or levels are not filled in.
- No codes, coordinates or other attributes are added.

Each of these would need evidence from a reference source. Where a correction is made in future, it will be declared with the public document that supports it, and the record will keep its identifier.

## Identifiers

Each record's identifier is assigned once and frozen in a registry, which also holds the source values the identifier stands for. The registry is therefore the crosswalk from any published record back to its row in the source file. See [Location identifiers](/data/identifiers).

## Checks

Every build of the dataset:

- compares the source file with its pinned checksum;
- stops on any anomaly that has no declared correction;
- validates every record against the JSON Schemas and checks that every parent exists;
- reconciles the output with the source, row by row;
- writes the checksums of the generated files, which every SDK then verifies.

The shared API contract has 433 test cases generated from a reference implementation, and every SDK must pass all of them. The project's cross-SDK integration run additionally compared the five SDKs with the reference implementation on 157,530 generated requests. The answers were identical, apart from one documented difference in how the Laravel facade treats a non-integer `limit` (see [Laravel integration](/sdk/laravel#argument-types)).

These checks show that the published dataset is a faithful, traceable transformation of the source file, and that every SDK serves that dataset unchanged. They do **not** show that the source file is complete or current. Only a comparison with a dated reference list can do that, and it has not been made.
