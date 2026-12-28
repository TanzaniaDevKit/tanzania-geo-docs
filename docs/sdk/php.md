---
title: PHP SDK
description: The tanzaniadevkit/tanzania-geo package for PHP. Tanzania's regions, districts and wards as an offline, fully typed library with no extensions and no dependencies.
---

# PHP SDK

`tanzaniadevkit/tanzania-geo` gives PHP programs Tanzania's regions, districts and wards through one class of static methods that return read-only record objects. The data is inside the package: no network, no database, no extensions and no dependencies.

Using Laravel? The [Laravel integration](/sdk/laravel) wraps this package with a facade, a validation rule and an optional cache.

::: info Not on Packagist yet
Version 0.1.0 has not been released to Packagist. `composer require tanzaniadevkit/tanzania-geo` will work once the package is released; until then, install it from its [GitHub repository](https://github.com/TanzaniaDevKit/tanzania-geo-php), as shown below.
:::

| | |
|---|---|
| Package | `tanzaniadevkit/tanzania-geo` (Packagist, not yet released) |
| Source | [tanzania-geo-php](https://github.com/TanzaniaDevKit/tanzania-geo-php) |
| Version | 0.1.0, with dataset 0.1.0 and API contract 1.0.0 |
| PHP | 8.2 and later |
| Extensions | None. `mbstring` and `intl` are not needed |
| Dependencies | None |

## Install

```bash
composer require tanzaniadevkit/tanzania-geo        # once released
```

Until then, tell Composer where the repository is, in your application's `composer.json`:

```json
"repositories": [
    { "type": "vcs", "url": "https://github.com/TanzaniaDevKit/tanzania-geo-php" }
]
```

```bash
composer require tanzaniadevkit/tanzania-geo:dev-main
```

`dev-main` is the `main` branch, because no release has been tagged. [Installation](/guide/installation#using-a-local-checkout) shows how to install from a local checkout instead.

## Quick start

<<< @/../examples/php/quick-start.php#quick-start

Every operation is a static method of `TanzaniaDevKit\TanzaniaGeo\TanzaniaGeo`.

## Records

`Region`, `District` and `Ward` are in the namespace `TanzaniaDevKit\TanzaniaGeo`, and all three extend `Location`.

| Property | Region | District | Ward |
|---|---|---|---|
| `id` | string | string | string |
| `name` | string | string | string |
| `level` | `'region'` | `'district'` | `'ward'` |
| `countryCode` | `'TZ'` | `'TZ'` | `'TZ'` |
| `parentId` | `null` | the region's `id` | the district's `id` |
| `regionId` | | string | string |
| `districtId` | | | string |

Records are `readonly`: assigning to a property throws. `toArray()` and `json_encode()` use the field names of the canonical dataset (`region_id`), which are the same in every SDK.

<<< @/../examples/php/sdk.php#records

Tell the three apart with `instanceof`, or read `level`:

<<< @/../examples/php/sdk.php#narrowing

## Methods

All 23 operations of the API contract are available. The signatures below are read from the package by reflection.

<!--@include: ../_generated/methods-php.md-->

`TanzaniaGeo::VERSION` is the package version.

## Options

`within`, `limit` and `fuzzy` are ordinary optional parameters, best passed by name.

<<< @/../examples/php/sdk.php#options

## Errors

| Exception | When |
|---|---|
| `Exception\AmbiguousNameException` (a `Exception\TanzaniaGeoException`, a `RuntimeException`) | A by-name lookup matches more than one record. It carries `query` and `matches`. |
| `InvalidArgumentException` | `limit` is less than 1. |
| `TypeError` | An argument has the wrong type. |

Not finding something is not an error: lookups return `null` and listings return `[]`.

<<< @/../examples/php/sdk.php#errors

### Argument types {#argument-types}

Argument types are enforced by PHP itself, so they follow PHP's rules. In a file with `declare(strict_types=1)`, any wrong type is a `TypeError`. Without it, PHP converts what it can before the library sees it: the string `'3'` is accepted as `limit: 3`, and the integer `123` as the identifier `'123'`, which is not found. Declare strict types in the files that call the library if you want every wrong type reported.

## Dataset information

<<< @/../examples/php/sdk.php#info

## Size and speed

Measured by the project on PHP 8.6, Apple silicon.

| | With OPcache (a web request) | Without (the command line) |
|---|---|---|
| The three dropdown calls: regions, a region's districts, a district's wards | about 0.15 ms, 30 kB | about 4 ms, 3 MB |
| Lookup by `id` | about 1 µs | about 2 µs |
| Search across every level | about 0.3 ms | about 0.8 ms |
| The same with `fuzzy` | about 0.7 ms | about 0.7 ms |

Installed size is 450 kB (92 kB zipped).

PHP starts from nothing on every request, so the data is stored as constant arrays, already sorted and with search keys precomputed. OPcache keeps them in shared memory: a request does not parse, decode or copy them, and a record object is created only when a method returns it.

## Compatibility

| | |
|---|---|
| PHP | 8.2, 8.3, 8.4, 8.5 and 8.6 |
| Frameworks | Any or none |
| Static analysis | Fully typed; analysed with PHPStan at level `max` |
| Long-running processes | Octane, Swoole, RoadRunner and queue workers are fine. The library holds at most one object per record, about 1 MB if every ward has been returned at least once. |

## See also

- [Laravel integration](/sdk/laravel)
- [API reference](/reference/api): every operation in detail
- [Examples and recipes](/guide/recipes)
