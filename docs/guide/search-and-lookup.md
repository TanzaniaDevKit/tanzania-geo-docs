---
title: Search and lookup
description: The three ways to find a place in TanzaniaGeo (by identifier, by exact name, by search), how names are matched, and how search results are ranked.
---

# Search and lookup

There are three ways to find a place. Choose by what you hold.

| You have | Use | Result |
|---|---|---|
| An identifier, from your database or a form | [Lookup by identifier](#lookup-by-identifier) | One record or null |
| A complete name, from an import or another system | [Lookup by name](#lookup-by-name) | One record, null, or an ambiguous-name error |
| Whatever a person has typed so far | [Search](#search) | A ranked list |

All three behave identically in every SDK. The rules on this page are those of the [API contract](/reference/api), which each SDK is tested against.

## Lookup by identifier

Identifiers are matched **exactly**. They are case-sensitive, and nothing is trimmed or corrected.

::: code-group

<<< @/../examples/javascript/reference.mjs#get_region_by_id{js} [JavaScript]

<<< @/../examples/python/reference.py#get_region_by_id [Python]

<<< @/../examples/php/reference.php#get_region_by_id [PHP]

<<< @/../examples/laravel/reference.php#get_region_by_id [Laravel]

<<< @/../examples/dart/reference.dart#get_region_by_id [Dart]

:::

Use the level-specific lookups (`get_region_by_id`, `get_district_by_id`, `get_ward_by_id`) when you know which level you expect: they return null for an identifier of another level, which catches a district sent where a ward belongs. Use `get_location_by_id` when any level will do.

## How names are matched

Names are never compared as written. Both sides are first reduced to a **search key**:

1. Accents are removed (`é` becomes `e`).
2. Letters are lower-cased.
3. Apostrophes and quotation marks are deleted.
4. Every other run of characters that are not letters or digits becomes one space, and the ends are trimmed.

| Typed | Search key |
|---|---|
| `Ng'apa`, `NG’APA`, `ngapa` | `ngapa` |
| `Dar es Salaam`, `dar-es-salaam`, `  DAR ES SALAAM ` | `dar es salaam` |
| `Hanang'`, `hanang` | `hanang` |
| `Dule "B"` | `dule b` |

So a user does not need to know whether a name has an apostrophe, and data typed in capitals matches. The rule is deliberately simple and is the same in every language: it does not depend on the platform's locale or Unicode tables.

The search key is available as an operation of its own, [`search_key`](/reference/api#search-key), for comparing a name you hold with one from the dataset.

::: tip Names are never replaced
The search key is used only for matching and sorting. The `name` you get back is always the dataset's own spelling, apostrophe included.
:::

## Lookup by name

A by-name lookup returns the record whose search key equals the search key of the name you give.

::: code-group

<<< @/../examples/javascript/reference.mjs#get_district_by_name{js} [JavaScript]

<<< @/../examples/python/reference.py#get_district_by_name [Python]

<<< @/../examples/php/reference.php#get_district_by_name [PHP]

<<< @/../examples/laravel/reference.php#get_district_by_name [Laravel]

<<< @/../examples/dart/reference.dart#get_district_by_name [Dart]

:::

There are three possible outcomes:

- **No record has that name:** null.
- **Exactly one has it:** that record.
- **More than one has it:** an ambiguous-name error that carries every match. The SDK never chooses for you.

The third case is common for wards. [Ambiguous locations](/guide/ambiguous-locations) explains it and shows how to handle it. The `within` option narrows a lookup to one region or district, which is usually enough to make a ward name unique.

## Search

Search is for text a person is typing. It returns every record whose name matches, best match first.

::: code-group

<<< @/../examples/javascript/reference.mjs#search_wards{js} [JavaScript]

<<< @/../examples/python/reference.py#search_wards [Python]

<<< @/../examples/php/reference.php#search_wards [PHP]

<<< @/../examples/laravel/reference.php#search_wards [Laravel]

<<< @/../examples/dart/reference.dart#search_wards [Dart]

:::

There are four search operations: `search_regions`, `search_districts` and `search_wards` search one level, and `search_locations` searches all three.

### Ranking

With `q` as the search key of the query and `k` as the search key of a name, a record gets the first rank that applies:

| Rank | Condition | Query `moro` finds |
|---|---|---|
| 0 | `k` equals `q` | |
| 1 | `k` starts with `q` | Morogoro (region), Morogoro (district), Morotonga |
| 2 | a later word of `k` starts with `q` | |
| 3 | `k` contains `q` anywhere | Mchomoro |
| 4 | only with `fuzzy`: `k` is within a few edits of `q` | |

Records with no rank are not returned. Results are ordered by rank, then by edit distance, then by level (region, district, ward), then by name. That is why a search for `Morogoro` lists the region before the district of the same name.

A later word counts: `salaam` finds Dar es Salaam at rank 2, and `pemba` finds both Kaskazini Pemba and Kusini Pemba.

### Options

| Option | Meaning | Default |
|---|---|---|
| `within` | The identifier of a region or district. Only records inside it are returned. An unknown identifier matches nothing. | everywhere |
| `limit` | Return at most this many results. An integer of 1 or more. | no limit |
| `fuzzy` | Also return near-misses (rank 4). | off |

`limit` is applied last, so you always get the best matches. Pass one whenever the results feed a suggestion list: the two letters `ma` match 729 records.

A `limit` that is not an integer of 1 or more is an error, even when the query is empty. See [Errors](/reference/api#errors) for the error type in each SDK.

### Fuzzy matching

With `fuzzy` on, a name that does not contain the query can still match if it is close to it. Closeness is edit distance: the number of single-character insertions, deletions and substitutions needed to turn the query into the whole name.

| Length of the query's search key | Edits allowed |
|---|---|
| fewer than 4 characters | none: no fuzzy matches |
| 4 to 7 | 1 |
| 8 or more | 2 |

`morogro` (7 characters, one letter missing) finds Morogoro. `kilimanjro` (10 characters) finds Kilimanjaro. Exact, prefix and substring matches always rank above fuzzy ones.

Fuzzy matching compares the query with the **whole** name, so it corrects a mistyped name, not a mistyped beginning of one: `morgo` does not find Morogoro.

### An empty query

A query whose search key is empty (an empty string, spaces, punctuation only) returns an empty list. To show everything, call a listing operation such as `get_regions`.

## Order of lists

Every list an SDK returns is in **name order**: ascending by search key, with ties broken by identifier. Case and apostrophes therefore do not affect the order, and the order is the same on every platform because no locale-dependent sorting is used.

Each call returns a new list. Sort it, filter it or change it as you like.

## Try it

The [data explorer](/explorer) runs these exact operations in your browser. Type a query there to see the ranking, turn near-misses on and off, and see how an ambiguous name is reported.
