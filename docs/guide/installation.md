---
title: Installation
description: How to install each TanzaniaGeo SDK. The packages are not on the registries yet, so this page gives both the registry install command and how to install from a clone today.
---

# Installation

::: info Install from source for now
The packages are not on npm, PyPI, Packagist or pub.dev yet. Until their first releases, install each SDK from a clone of its repository, as shown under [Using a local checkout](#using-a-local-checkout). The commands in the first table are the ones the packages will use once released.
:::

## Install commands once released

| SDK | Package | Command |
|---|---|---|
| JavaScript / TypeScript | `tanzania-geo` on npm | `npm install tanzania-geo` |
| Python | `tanzania-geo` on PyPI | `pip install tanzania-geo` |
| PHP | `tanzaniadevkit/tanzania-geo` on Packagist | `composer require tanzaniadevkit/tanzania-geo` |
| Laravel | `tanzaniadevkit/laravel-geo` on Packagist | `composer require tanzaniadevkit/laravel-geo` |
| Dart / Flutter | `tanzania_geo` on pub.dev | `dart pub add tanzania_geo` |

::: code-group

```bash [JavaScript]
npm install tanzania-geo
```

```bash [Python]
pip install tanzania-geo
```

```bash [PHP]
composer require tanzaniadevkit/tanzania-geo
```

```bash [Laravel]
composer require tanzaniadevkit/laravel-geo
```

```bash [Dart]
dart pub add tanzania_geo        # or: flutter pub add tanzania_geo
```

:::

## Requirements

| SDK | Requires | Runtime dependencies |
|---|---|---|
| JavaScript / TypeScript | Node.js 18 or later, or any browser that supports ES2021 | None |
| Python | Python 3.10 or later | None |
| PHP | PHP 8.2 or later. No extensions | None |
| Laravel | Laravel 12 or 13, on a PHP version that Laravel release supports | The PHP package |
| Dart / Flutter | Dart 3.0 or later (Flutter 3.10 or later) | None |

Each SDK page lists exactly which versions and platforms have been tested, and which have not.

## Using a local checkout

The SDKs live in separate repositories: `tanzania-geo-js`, `tanzania-geo-python`, `tanzania-geo-php`, `tanzania-geo-laravel` and `tanzania-geo-dart`. Clone the ones you need beside your project. The examples assume this layout:

```text
your-workspace/
├── tanzania-geo-js/
├── tanzania-geo-python/
├── tanzania-geo-php/
├── tanzania-geo-laravel/
├── tanzania-geo-dart/
└── your-app/
```

### JavaScript / TypeScript

Build the package once, then install it from its folder:

```bash
cd tanzania-geo-js && npm install && npm run build
cd ../your-app && npm install ../tanzania-geo-js
```

### Python

```bash
pip install ../tanzania-geo-python
```

### PHP

No release has been tagged yet, so tell Composer which version the folder holds. In your `composer.json`:

```json
"repositories": [
    {
        "type": "path",
        "url": "../tanzania-geo-php",
        "options": { "versions": { "tanzaniadevkit/tanzania-geo": "0.1.0" } }
    }
]
```

```bash
composer require tanzaniadevkit/tanzania-geo:^0.1.0
```

### Laravel

The Laravel package needs the PHP package, so add both:

```json
"repositories": [
    {
        "type": "path",
        "url": "../tanzania-geo-php",
        "options": { "versions": { "tanzaniadevkit/tanzania-geo": "0.1.0" } }
    },
    {
        "type": "path",
        "url": "../tanzania-geo-laravel",
        "options": { "versions": { "tanzaniadevkit/laravel-geo": "0.1.0" } }
    }
]
```

```bash
composer require tanzaniadevkit/laravel-geo:^0.1.0
```

Laravel discovers the service provider and the `Geo` alias on its own. There are no migrations, and the configuration file is optional.

### Dart / Flutter

In `pubspec.yaml`:

```yaml
dependencies:
  tanzania_geo:
    path: ../tanzania-geo-dart
```

```bash
dart pub get        # or: flutter pub get
```

## Check the installation

Ask the package which dataset it carries. Every SDK should report dataset `0.1.0`, API contract `1.0.0` and 31 regions, 154 districts and 4,080 wards.

::: code-group

<<< @/../examples/javascript/reference.mjs#get_dataset_info{js} [JavaScript]

<<< @/../examples/python/reference.py#get_dataset_info [Python]

<<< @/../examples/php/reference.php#get_dataset_info [PHP]

<<< @/../examples/laravel/reference.php#get_dataset_info [Laravel]

<<< @/../examples/dart/reference.dart#get_dataset_info [Dart]

:::

In a Laravel application, `php artisan about` also shows a "Tanzania Geo" section with the same versions.

## No setup after installing

There is nothing to configure, download or initialise. The data is part of the package, so the first call works at once and works [offline](/guide/offline).

Next: [Quick start](/guide/quick-start).
