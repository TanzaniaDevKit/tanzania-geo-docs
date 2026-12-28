---
title: Laravel integration
description: The tanzaniadevkit/laravel-geo package. A Geo facade, an injectable service, a LocationId validation rule and an optional result cache for Tanzania's regions, districts and wards in Laravel 12 and 13.
---

# Laravel integration

`tanzaniadevkit/laravel-geo` makes the [PHP SDK](/sdk/php) feel native in Laravel: a `Geo` facade, an injectable `GeoService`, a `LocationId` validation rule and an optional result cache. It contains no data of its own and needs no database, migrations or routes.

::: info Not on Packagist yet
Version 0.1.0 has not been released to Packagist. `composer require tanzaniadevkit/laravel-geo` will work once both packages are released; until then, install both from their GitHub repositories, as shown below.
:::

| | |
|---|---|
| Package | `tanzaniadevkit/laravel-geo` (Packagist, not yet released) |
| Source | [tanzania-geo-laravel](https://github.com/TanzaniaDevKit/tanzania-geo-laravel) |
| Version | 0.1.0, requiring `tanzaniadevkit/tanzania-geo` ^0.1.0 (dataset 0.1.0, API contract 1.0.0) |
| Laravel | 12 and 13. [Laravel 11 is not supported](#supported-versions) |
| PHP | 8.2 and later, as the Laravel release allows |

## Install

```bash
composer require tanzaniadevkit/laravel-geo        # once released
```

Until then, install both packages from GitHub. In your application's `composer.json`:

```json
"repositories": [
    { "type": "vcs", "url": "https://github.com/TanzaniaDevKit/tanzania-geo-php" },
    { "type": "vcs", "url": "https://github.com/TanzaniaDevKit/tanzania-geo-laravel" }
]
```

```bash
composer require "tanzaniadevkit/tanzania-geo:dev-main as 0.1.0" tanzaniadevkit/laravel-geo:dev-main
```

`dev-main` is the `main` branch, because no release has been tagged; `as 0.1.0` lets the PHP package satisfy this package's `^0.1.0` requirement. [Installation](/guide/installation#using-a-local-checkout) shows how to install from local checkouts instead.

There is nothing else to do. Laravel discovers the service provider and the `Geo` alias, and the configuration file is optional.

## Quick start

<<< @/../examples/laravel/quick-start.php#quick-start

The same methods are available on an injected `GeoService`, which is the object behind the facade:

<<< @/../examples/laravel/quick-start.php#service

## Methods

Every method forwards to the PHP package and returns what it returns. The name here is the PHP name without the leading `get`: `TanzaniaGeo::getWardById()` is `Geo::wardById()`. The signatures below are read from `GeoService` by reflection.

<!--@include: ../_generated/methods-laravel.md-->

Optional parameters are best passed by name:

<<< @/../examples/laravel/sdk.php#options

## Records and collections

Records are the PHP package's read-only objects (`Region`, `District`, `Ward`, all extending `Location`) in the namespace `TanzaniaDevKit\TanzaniaGeo`. Lists are plain PHP arrays in name order, not collections.

<<< @/../examples/laravel/sdk.php#collections

## Validation

`LocationId` checks that a submitted value is an identifier in the dataset, at the level you expect, and inside the parent you expect.

<<< @/../examples/laravel/sdk.php#validation

| | |
|---|---|
| `LocationId::region()` | The identifier of a region |
| `LocationId::district()` | The identifier of a district |
| `LocationId::ward()` | The identifier of a ward |
| `LocationId::any()` | The identifier of a record of any level |
| `->within($id)` | The record lies inside this region or district |
| `->withinField($field)` | The record lies inside the region or district submitted in another field |

<<< @/../examples/laravel/sdk.php#rules

A ward is inside its district and its region; a district is inside its region. A region is inside nothing, so `LocationId::region()->within(...)` always fails. With `withinField()`, validation fails when the other field is missing or is not a string. In an array of items, write the other field with `*` and it is read from the same item:

```php
'addresses.*.ward_id' => ['required', LocationId::ward()->withinField('addresses.*.district_id')],
```

The rule answers one question: is this identifier in the embedded dataset, in the right place. It does not verify anything with a government register.

Messages are in English. To change or translate them, publish them:

```bash
php artisan vendor:publish --tag=tanzania-geo-lang
```

which copies them to `lang/vendor/tanzania-geo/en/validation.php`.

A complete form, from migration to display, is in [Build location forms in Laravel](/guide/recipes#build-location-forms-in-laravel).

## Errors

<<< @/../examples/laravel/sdk.php#errors

| Exception | When |
|---|---|
| `TanzaniaDevKit\TanzaniaGeo\Exception\AmbiguousNameException` | A by-name lookup matches more than one record. It carries `query` and `matches`. |
| `InvalidArgumentException` | `limit` is less than 1, or a cache setting has an impossible value. |

Not finding something is not an error: lookups return `null` and listings return `[]`, also for a parent that does not exist.

### Argument types {#argument-types}

Wrong argument types are handled by PHP, and **the facade is more lenient than the service**.

On an injected `GeoService`, PHP's rules for your file apply: with `declare(strict_types=1)`, `limit: '3'` and `limit: 1.5` throw `TypeError`; without it, `'3'` is accepted as 3 and `1.5` is truncated to 1 with a deprecation notice. Through the `Geo` facade the lenient behaviour applies whatever your file declares, because Laravel's facade forwards the call from its own file.

<<< @/../examples/laravel/sdk.php#argument-types

The shared API contract asks for an error on a non-integer `limit`, so this is a known difference between the facade and the other SDKs. A `limit` below 1 throws `InvalidArgumentException` in every case. Where the distinction matters, use the service in a file that declares strict types, or validate `limit` as an integer before the call.

## Configuration {#configuration}

The package works without a configuration file. To change a setting:

```bash
php artisan vendor:publish --tag=tanzania-geo-config
```

which creates `config/tanzania-geo.php`. Every setting concerns the result cache.

| Setting | Environment variable | Default | |
|---|---|---|---|
| `cache.enabled` | `TANZANIA_GEO_CACHE` | `false` | Turn the result cache on |
| `cache.store` | `TANZANIA_GEO_CACHE_STORE` | `null` | A store from `config/cache.php`; `null` is the application's default store |
| `cache.ttl` | | `86400` | Seconds an entry is kept; `null` keeps it until the store evicts it |
| `cache.prefix` | | `'tanzania-geo'` | First part of every cache key |
| `cache.scope` | `TANZANIA_GEO_CACHE_SCOPE` | `'search'` | `'search'`: the four search methods. `'all'`: also every lookup and listing that takes an argument |

A setting with an impossible value (a `ttl` of 0, an unknown `scope`) throws `InvalidArgumentException` the first time the service is used, naming the setting.

### Should you turn the cache on?

Usually not. The data is compiled into PHP classes that OPcache keeps in shared memory, so a lookup is faster than a round trip to any cache store. Measured by the project on PHP 8.6 with OPcache and Laravel's `file` cache store:

| | Cache off | Cache on |
|---|---|---|
| Lookup by `id` | 0.004 ms | 0.07 ms (with `scope` `'all'`) |
| Search across every level | 0.46 ms | 0.12 ms |
| The same with `fuzzy` | 1.26 ms | 0.07 ms |

So the cache helps a busy search or autocomplete endpoint, and with the default `scope` that is all it touches. `'all'` is for servers that run without OPcache. Network stores such as Redis were not measured.

What the cache does and does not do:

- Keys contain the package and dataset versions, so an upgrade never serves old answers and nothing needs clearing.
- Only results that were found are stored. A search with no matches, an empty query, and a query longer than 64 characters after normalising are answered without the cache, so junk input cannot fill the store.
- Exceptions are never cached.
- If the store fails, the failure is reported once through Laravel's exception handler, the cache is skipped for 30 seconds, and every call is still answered from the data.
- `regions()`, `districts()`, `wards()`, `allLocations()`, `datasetInfo()` and `searchKey()` are never cached.
- A record read from the cache is equal to (`==`) but not the same object as (`===`) one read without it. Compare records by `id`.

### `php artisan about`

The package adds a section to Laravel's `about` command:

```text
Tanzania Geo
Laravel package ........ 0.1.0
PHP package ............ 0.1.0
Dataset ................ 0.1.0
API contract ........... 1.0.0
Records ................ 31 regions, 154 districts, 4080 wards
Result cache ........... off
```

## Dataset information

<<< @/../examples/laravel/sdk.php#info

## Supported versions {#supported-versions}

| Laravel | PHP | Tested with |
|---|---|---|
| 13 | 8.3, 8.4, 8.5, 8.6 | Orchestra Testbench 11 |
| 12 | 8.2, 8.3, 8.4, 8.5 | Orchestra Testbench 10 |

**Laravel 11 is not supported.** When the package was built, Composer refused to install any Laravel 11 release because of published security advisories, unless told to ignore them. A package that could only be installed by switching that protection off should not claim to support it.

Laravel 12 on PHP 8.6 is left out because Laravel 12 itself emits PHP 8.6 deprecation notices there.

## Limitations

- **Lists are arrays, not collections**, and there are no Eloquent casts, Blade components, routes or migrations. The [recipes](/guide/recipes#build-location-forms-in-laravel) are a few lines each, and routes in particular are your application's decision.
- **`children()` is typed `list<Location>`.** Narrow with `instanceof`.
- **Validation messages ship in English only.** Publish and translate them.
- **The `Geo` alias is global.** If another package or your own code already defines a `Geo` class alias, import `TanzaniaDevKit\LaravelGeo\Facades\Geo` explicitly.
- **The facade is lenient about argument types**, as [described above](#argument-types).

## See also

- [PHP SDK](/sdk/php): the package underneath
- [API reference](/reference/api): every operation in detail
- [Examples and recipes](/guide/recipes)
