---
title: Examples and recipes
description: Working TanzaniaGeo code for common tasks, including dependent region, district and ward dropdowns, validating identifiers, search, storing identifiers in a database, Laravel forms and Flutter widgets.
---

# Examples and recipes

Every sample on this page is part of a file in this site's `examples/` folder that is run against the real SDKs before the site is built. The results shown in comments are asserted by those files.

[[toc]]

## The pattern behind every form

Almost every use of TanzaniaGeo is the same four steps:

1. **List** the regions, then the districts of the chosen region, then the wards of the chosen district.
2. Use each record's `id` as the option's value and its `name` as the label.
3. **Validate** the identifiers on the server when the form is submitted.
4. **Store** the identifiers, and look the names up again when you display them.

## Populate a region dropdown

There are 31 regions, already in name order.

::: code-group

<<< @/../examples/javascript/recipes.mjs#region-options{js} [JavaScript]

<<< @/../examples/python/recipes.py#region-options [Python]

<<< @/../examples/php/recipes.php#region-options [PHP]

<<< @/../examples/dart/recipes.dart#region-options [Dart]

:::

## Populate a district dropdown after a region is selected

Pass the selected region's identifier. An identifier that is not a region gives an empty list, so the placeholder value of an unselected dropdown needs no special handling.

::: code-group

<<< @/../examples/javascript/recipes.mjs#district-options{js} [JavaScript]

<<< @/../examples/python/recipes.py#district-options [Python]

<<< @/../examples/dart/recipes.dart#district-options [Dart]

:::

## Populate a ward dropdown after a district is selected

::: code-group

<<< @/../examples/javascript/recipes.mjs#ward-options{js} [JavaScript]

<<< @/../examples/python/recipes.py#ward-options [Python]

<<< @/../examples/dart/recipes.dart#ward-options [Dart]

:::

### All three together

In a web page, with the SDK bundled into the page, the three dropdowns need no server at all:

<<< @/../examples/javascript/recipes.mjs#dropdowns{js}

When the page should not carry the data, serve the options from the server instead. One small endpoint is enough for all three dropdowns:

<<< @/../examples/php/recipes.php#dropdown-endpoint

## Validate a location ID

A form can be submitted by anything, so check on the server that an identifier exists, that it is of the expected level, and that it sits inside the parent that was submitted with it.

::: code-group

<<< @/../examples/javascript/recipes.mjs#validate-id{js} [JavaScript]

<<< @/../examples/python/recipes.py#validate-id [Python]

<<< @/../examples/php/recipes.php#validate-id [PHP]

<<< @/../examples/dart/recipes.dart#validate-id [Dart]

:::

Three points apply in every language:

- Use the level-specific lookup. `get_ward_by_id` returns null for a district's identifier, which `get_location_by_id` would accept.
- Compare `district_id` and `region_id` on the record with the submitted parents. Do not take the parent out of the identifier's text.
- Identifiers are matched exactly. `tz-reg-arusha` is not found.

In Laravel this is one validation rule: see [Build location forms in Laravel](#build-location-forms-in-laravel).

## Search for a location

Search suits a single "type your ward" box. Results come back best match first, and each one knows its district and region, which you need for the label because ward names repeat.

::: code-group

<<< @/../examples/javascript/recipes.mjs#search{js} [JavaScript]

<<< @/../examples/python/recipes.py#search [Python]

<<< @/../examples/php/recipes.php#search [PHP]

<<< @/../examples/dart/recipes.dart#search [Dart]

:::

Always pass a `limit` for a suggestion list, and label each ward with where it is. [Search and lookup](/guide/search-and-lookup) explains the ranking and the `fuzzy` option.

## Retrieve all districts in a region

::: code-group

<<< @/../examples/javascript/recipes.mjs#districts-in-region{js} [JavaScript]

<<< @/../examples/python/recipes.py#districts-in-region [Python]

<<< @/../examples/php/recipes.php#districts-in-region [PHP]

<<< @/../examples/dart/recipes.dart#districts-in-region [Dart]

:::

## Retrieve all wards in a district

::: code-group

<<< @/../examples/javascript/recipes.mjs#wards-in-district{js} [JavaScript]

<<< @/../examples/python/recipes.py#wards-in-district [Python]

<<< @/../examples/php/recipes.php#wards-in-district [PHP]

<<< @/../examples/dart/recipes.dart#wards-in-district [Dart]

:::

To get every ward of a region in one call, use [`get_wards_by_region`](/reference/api#get-wards-by-region).

## Store location IDs in your application's database

Store the identifier, never the name. A name may be corrected in a later dataset release and is not unique; an identifier is what the dataset promises to keep.

- **Column type:** a string. The longest identifier in dataset 0.1.0 is 48 characters, so `VARCHAR(64)` leaves room.
- **What to store:** the ward's identifier is enough to recover everything. Storing the district and region identifiers beside it as well makes filtering and reporting an ordinary indexed comparison.
- **What not to store:** the name as your key. You may copy names into your own tables for joins and reports, but treat them as a cache that an upgrade can refresh.

::: code-group

<<< @/../examples/python/recipes.py#store-ids [Python]

<<< @/../examples/php/recipes.php#store-ids [PHP]

:::

When you show a stored location, turn the identifier back into names. A null result means the installed dataset does not contain that identifier, so decide what to show in that case:

::: code-group

<<< @/../examples/javascript/recipes.mjs#display-stored{js} [JavaScript]

<<< @/../examples/php/recipes.php#display-stored [PHP]

<<< @/../examples/dart/recipes.dart#display-stored [Dart]

:::

If you stored only the ward, you can still filter your records by region by asking for that region's ward identifiers:

<<< @/../examples/python/recipes.py#filter-by-region

::: warning Dataset 0.1.0 is a draft
Identifier stability is promised from dataset 1.0.0. Until then an identifier may still change between releases, so treat data stored against 0.1.0 as test data. See [Location identifiers](/data/identifiers#stability).
:::

## Build location forms in Laravel

This is a complete address form: a table, three dropdown endpoints, validation and display. It runs under Laravel 13 as part of this site's checks.

**1. The table.** Identifiers are plain strings.

<<< @/../examples/laravel/forms.php#migration

**2. Endpoints for the dependent dropdowns.** A parent that does not exist gives an empty list, not an error.

<<< @/../examples/laravel/forms.php#routes

**3. The form.** The region list is rendered on the server; the other two are filled from the endpoints above when the selection changes.

<<< @/../examples/laravel/address-form.blade.php{blade}

**4. Validation and saving.** `LocationId` checks that each identifier exists at the right level, and `withinField` checks that it lies inside the parent submitted in another field. A ward from one district submitted with another district fails validation on `ward_id`.

<<< @/../examples/laravel/forms.php#store

**5. Display.** Names are looked up when shown.

<<< @/../examples/laravel/forms.php#show

The rule and its options are described on the [Laravel integration](/sdk/laravel#validation) page.

## Use geographical data in Flutter applications

The Dart package has no Flutter dependency and ships no widgets, so the form is yours to design. These three widgets are complete, and are analysed and tested with `flutter test` as part of this site's checks.

**A region, district and ward form.** Choosing a region clears the district and ward; choosing a district clears the ward.

<<< @/../examples/flutter/lib/location_form.dart#form

**Showing a stored identifier.**

<<< @/../examples/flutter/lib/location_form.dart#label

**Search as you type.** The search runs synchronously on each keystroke; no debounce or loading state is needed.

<<< @/../examples/flutter/lib/location_form.dart#search

::: info Which Material import?
These widgets were written and tested with Flutter 3.50.2, where the Material widgets are imported from `package:material_ui/material_ui.dart`. On Flutter versions where Material is still part of the framework, import `package:flutter/material.dart` instead. Nothing else changes. Only Flutter 3.50.2 has been tested.
:::
