---
title: Location identifiers
description: TanzaniaGeo identifiers such as TZ-WRD-ARUSHA-ARUMERU-AKHERI. What they are, why they are opaque, why they are not government codes, and what is promised about their stability.
---

# Location identifiers

Every record has an `id` that an application can store.

```text
TZ-REG-ARUSHA                     region
TZ-DIS-ARUSHA-ARUMERU             district
TZ-WRD-ARUSHA-ARUMERU-AKHERI      ward
```

## Three rules

1. **Store `id`, not `name`.** Names are not unique, and a name may be corrected in a later release.
2. **Never parse an `id`.** It is opaque. Use `parent_id`, `region_id`, `district_id` and `name`.
3. **An `id` is not a government code.** It is a TanzaniaGeo identifier and has no official standing.

## Not official codes

::: danger These identifiers are TanzaniaGeo's own
They were assigned by this project. They are not National Bureau of Statistics codes, census codes, postcodes or any other official code, and they do not correspond to one. The dataset contains no official codes at all. Do not present a TanzaniaGeo identifier to anyone as an official reference.
:::

If your system needs an official code, you must obtain it from the authority that issues it and keep it beside the TanzaniaGeo identifier.

## Opaque

An identifier resembles the place's name on the day it was assigned, and nothing more. The resemblance is there so that a person can recognise an identifier in a database, a log or a bug report.

Do not split an identifier on its hyphens, and do not derive a parent or a name from it:

- Names contain hyphens and spaces of their own, so the parts cannot be separated reliably. `TZ-REG-DAR-ES-SALAAM` is one region.
- After a name is corrected, the identifier stays as it was and no longer matches the name. That is intended.
- A record's parents are given by its fields, which are always right.

To find where a record sits, read `region_id` and `district_id`, or call [`get_location_hierarchy`](/reference/api#get-location-hierarchy).

## Format

`TZ-`, then a level prefix (`REG`, `DIS` or `WRD`), then upper-case letters, digits and single hyphens. The longest identifier in dataset 0.1.0 is 48 characters; a `VARCHAR(64)` column leaves room.

Identifiers are matched **exactly**: they are case-sensitive, and nothing is trimmed. `tz-reg-arusha` is not found.

| Name in the source file | Identifier |
|---|---|
| `DAR ES SALAAM` | `TZ-REG-DAR-ES-SALAAM` |
| `MANYARA` / `HANANG'` | `TZ-DIS-MANYARA-HANANG` |
| `TANGA` / `LUSHOTO` / `DULE "B"` | `TZ-WRD-TANGA-LUSHOTO-DULE-B` |

An identifier is assigned once, when a record is first seen, and is then frozen in a registry file (`data/registry/ids.csv`). The build never works an identifier out again for a registered record; it looks it up. That is why renaming a place does not change its identity.

## Stability {#stability}

The promise, **from dataset 1.0.0**:

- An identifier never changes.
- An identifier is never reused for another place.
- A place that is removed has its identifier retired, and the retired identifier stays in the registry for ever. Retiring an identifier requires a new major dataset version.
- A corrected name keeps its identifier.
- A place that moves to another district or region keeps its identifier; its `district_id` and `region_id` change.

::: warning Dataset 0.1.0 is a draft
Versions below 1.0.0 are drafts: anything may change, including identifiers. The identifier scheme itself can still be revised before the first public release. Build and test against 0.1.0, but do not treat identifiers stored today as permanent.
:::

## When the dataset changes

Because every SDK works offline, an application sees a new dataset only when it upgrades the package. After an upgrade:

- A lookup by an identifier that was retired returns null. Handle null wherever you turn a stored identifier into a name.
- The dataset's changelog will list every retired, merged or split identifier, and the registry records a successor where there is one. No SDK resolves successors automatically today.

## Validating an identifier

Check that it exists, at the level you expect, inside the parent you expect. [Validate a location ID](/guide/recipes#validate-a-location-id) shows this in each language, and the Laravel package provides it as a [validation rule](/sdk/laravel#validation).
