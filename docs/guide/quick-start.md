---
title: Quick start
description: List regions, a region's districts and a district's wards, and search for a place, in JavaScript, Python, PHP, Laravel and Dart.
---

# Quick start

This page takes you from an installed SDK to a working region, district and ward lookup. If you have not installed an SDK yet, see [Installation](/guide/installation): the packages are not on the registries yet, so each SDK is installed from a clone of its repository for now.

## List regions, districts and wards

Everything follows the hierarchy. Ask for the regions, then for the districts of one region, then for the wards of one district.

::: code-group

<<< @/../examples/javascript/quick-start.mjs#quick-start{js} [JavaScript]

<<< @/../examples/python/quick_start.py#quick-start [Python]

<<< @/../examples/php/quick-start.php#quick-start [PHP]

<<< @/../examples/laravel/quick-start.php#quick-start [Laravel]

<<< @/../examples/dart/quick_start.dart#quick-start [Dart]

:::

The calls are synchronous and need no setup. Lists come back in name order.

## What a record looks like

Each place is a small immutable record. A ward carries the identifiers of its district and its region, so you never need a second lookup to find them.

::: code-group

<<< @/../examples/javascript/quick-start.mjs#record{js} [JavaScript]

<<< @/../examples/python/quick_start.py#record [Python]

<<< @/../examples/php/quick-start.php#record [PHP]

<<< @/../examples/dart/quick_start.dart#record [Dart]

:::

| Field | On | Meaning |
|---|---|---|
| `id` | all | The stable identifier. Store this. |
| `name` | all | The name to show to people. |
| `level` | all | `region`, `district` or `ward`. |
| `country_code` | all | Always `TZ`. |
| `parent_id` | all | The record one level up; null for a region. |
| `region_id` | districts, wards | The region it belongs to. |
| `district_id` | wards | The district it belongs to. |

JavaScript, PHP and Dart spell the fields in `camelCase` (`districtId`); Python uses `snake_case` (`district_id`). When PHP or Dart turn a record into JSON, they use the dataset's `snake_case` names. See [Dataset structure](/data/structure).

## Find a place by its identifier

This is the lookup you will use most: your database holds an identifier, and you need the record.

::: code-group

<<< @/../examples/javascript/reference.mjs#get_ward_by_id{js} [JavaScript]

<<< @/../examples/python/reference.py#get_ward_by_id [Python]

<<< @/../examples/php/reference.php#get_ward_by_id [PHP]

<<< @/../examples/laravel/reference.php#get_ward_by_id [Laravel]

<<< @/../examples/dart/reference.dart#get_ward_by_id [Dart]

:::

An identifier that is not in the dataset gives null, not an error.

## Search by name

Search ignores case, accents and apostrophes, ranks the best match first and can forgive typing mistakes.

::: code-group

<<< @/../examples/javascript/reference.mjs#search_locations{js} [JavaScript]

<<< @/../examples/python/reference.py#search_locations [Python]

<<< @/../examples/php/reference.php#search_locations [PHP]

<<< @/../examples/laravel/reference.php#search_locations [Laravel]

<<< @/../examples/dart/reference.dart#search_locations [Dart]

:::

## Three rules to keep

1. **Store the `id`, not the name.** Names can be corrected; identifiers stay.
2. **Never take an `id` apart.** Use the `region_id`, `district_id` and `parent_id` fields.
3. **Never identify a ward by name alone.** Many ward names are shared. See [Ambiguous locations](/guide/ambiguous-locations).

## Next steps

- [Examples and recipes](/guide/recipes): dropdowns, validation, storing identifiers, Laravel forms, Flutter widgets.
- [Search and lookup](/guide/search-and-lookup): how matching and ranking work.
- [API reference](/reference/api): every operation in every SDK.
- [Data explorer](/explorer): find the identifier of any place.
