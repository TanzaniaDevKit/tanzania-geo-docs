---
title: Ambiguous locations
description: Why a ward name does not identify a ward in Tanzania, what the 244 and 246 figures mean, and how each TanzaniaGeo SDK reports and resolves an ambiguous name.
---

# Ambiguous locations

In Tanzania a ward's name is unique only inside its district. The same name is used again and again across the country, so a name on its own does not tell you which ward is meant.

**`Majengo` is the name of 20 different wards.** `Muungano` names 10, and `Magomeni` names 5.

TanzaniaGeo never guesses. When a name could mean more than one record, a lookup by name raises an error that lists every candidate, and it is your application or your user that chooses.

## The numbers

Two figures describe this in dataset 0.1.0. They answer different questions, and both are correct.

| Figure | What it counts |
|---|---|
| **244** | Ward names that occur in more than one district, compared exactly as the dataset spells them. 570 of the 4,080 wards have such a name. |
| **246** | Ward names that a **lookup by name** finds ambiguous. 574 wards are affected. |

The difference is two pairs of wards whose names differ only by an apostrophe:

| Spelling | Ward | Spelling | Ward |
|---|---|---|---|
| `Kimanga` | in Ilala, Dar es Salaam | `Kimang'a` | in Pangani, Tanga |
| `Ngapa` | in Tunduru, Ruvuma | `Ng'apa` | in Lindi, Lindi |

These are four separate wards with four separate identifiers and two different spellings each side, so they are not duplicate names in the dataset. But a lookup [ignores apostrophes](/guide/search-and-lookup#how-names-are-matched), so that a user need not know where they go. To a lookup, `Kimanga` and `Kimang'a` are the same text, and it cannot tell which ward you mean.

Use **244** when you describe the dataset and **246** when you describe what `get_ward_by_name` will refuse to resolve. Nothing was merged or respelled to produce either figure.

Region names are unique, and no two districts share a name. 14 districts do have the same name as the region they are in (Arusha district is in Arusha region), which is not an ambiguity because the levels differ.

## What an SDK does

::: code-group

<<< @/../examples/javascript/reference.mjs#get_ward_by_name{js} [JavaScript]

<<< @/../examples/python/reference.py#get_ward_by_name [Python]

<<< @/../examples/php/reference.php#get_ward_by_name [PHP]

<<< @/../examples/laravel/reference.php#get_ward_by_name [Laravel]

<<< @/../examples/dart/reference.dart#get_ward_by_name [Dart]

:::

| SDK | Error | Carries |
|---|---|---|
| JavaScript / TypeScript | `AmbiguousNameError` (extends `TanzaniaGeoError`) | `query`, `matches` |
| Python | `AmbiguousNameError` (a `TanzaniaGeoError`) | `query`, `matches` |
| PHP and Laravel | `Exception\AmbiguousNameException` (a `TanzaniaGeoException`) | `query`, `matches` |
| Dart / Flutter | `AmbiguousNameException` (a `TanzaniaGeoException`) | `query`, `matches` |

`matches` holds every record with that name, in name order. Each is a full record, so it carries its district and region.

Only the three by-name lookups can raise this error. Search never does: it simply returns all the matches.

## How to handle it

### Best: do not look wards up by name

If a person is choosing a place, give them dependent dropdowns or a search box and keep the **identifier** of what they chose. A name then never needs resolving. See [Examples and recipes](/guide/recipes).

### When you know the district or region: use `within`

Data from another system often has a ward name together with a district or region name. Resolve the larger place first, then look the ward up inside it:

```text
region  = get_region_by_name("Tanga")
district = get_district_by_name("Tanga", within = region.id)
ward     = get_ward_by_name("Majengo", within = district.id)
```

A ward name is unique within its district, so the last step cannot be ambiguous. Narrowing to a region alone is often enough but not always: 66 ward names are used by more than one ward of the same region.

### When you know nothing else: ask

Catch the error and present `matches` to a person, labelling each with its district and region. The [data explorer](/explorer?q=Majengo) does exactly this: search for `Majengo` and it explains the ambiguity and lists the 20 wards with where each one is.

### Never: take the first match

Picking the first of several candidates assigns people and records to the wrong ward without any sign that something went wrong. If an import cannot resolve a name, record it as unresolved and have someone review it.

## Importing existing data

When you bring names from a spreadsheet or an older system into identifiers:

1. Resolve regions by name first. Region names are unique.
2. Resolve districts by name `within` their region.
3. Resolve wards by name `within` their district.
4. Treat null (no such name) and an ambiguous-name error as rows for a person to check. Do not drop them and do not guess.
5. Store the identifiers you resolved, and stop using the names as keys.

Spelling differences between your data and the dataset will produce nulls. Search with `fuzzy` on can suggest candidates for a person to confirm, but a fuzzy match is a suggestion and should not be accepted automatically.
