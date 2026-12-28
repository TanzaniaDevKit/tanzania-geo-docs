---
title: Installation
description: How to install each TanzaniaGeo SDK. The packages are not on the registries yet, so this page gives both the registry install command and how to install from GitHub today.
---

# Installation

::: info Install from source for now
The packages are not on npm, PyPI, Packagist or pub.dev yet. Until their first releases, install each SDK from its GitHub repository, as shown under [Install from GitHub](#install-from-github). The commands in the first table are the ones the packages will use once released.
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

## Install from GitHub {#install-from-github}

Each SDK has its own repository in the [TanzaniaDevKit](https://github.com/TanzaniaDevKit) organization on GitHub. No release has been tagged yet, so these commands install the current `main` branch.

| SDK | Repository |
|---|---|
| JavaScript / TypeScript | [tanzania-geo-js](https://github.com/TanzaniaDevKit/tanzania-geo-js) |
| Python | [tanzania-geo-python](https://github.com/TanzaniaDevKit/tanzania-geo-python) |
| PHP | [tanzania-geo-php](https://github.com/TanzaniaDevKit/tanzania-geo-php) |
| Laravel | [tanzania-geo-laravel](https://github.com/TanzaniaDevKit/tanzania-geo-laravel) |
| Dart / Flutter | [tanzania-geo-dart](https://github.com/TanzaniaDevKit/tanzania-geo-dart) |

### JavaScript / TypeScript {#github-javascript}

The repository holds the source, not the built package, so clone it, build it once, and install it from its folder:

```bash
git clone https://github.com/TanzaniaDevKit/tanzania-geo-js.git
cd tanzania-geo-js && npm install && npm run build
cd ../your-app && npm install ../tanzania-geo-js
```

### Python {#github-python}

```bash
pip install "git+https://github.com/TanzaniaDevKit/tanzania-geo-python.git"
```

### PHP {#github-php}

Tell Composer where the repository is, in your application's `composer.json`:

```json
"repositories": [
    { "type": "vcs", "url": "https://github.com/TanzaniaDevKit/tanzania-geo-php" }
]
```

```bash
composer require tanzaniadevkit/tanzania-geo:dev-main
```

`dev-main` is the `main` branch.

### Laravel {#github-laravel}

The Laravel package needs the PHP package, so add both repositories:

```json
"repositories": [
    { "type": "vcs", "url": "https://github.com/TanzaniaDevKit/tanzania-geo-php" },
    { "type": "vcs", "url": "https://github.com/TanzaniaDevKit/tanzania-geo-laravel" }
]
```

```bash
composer require "tanzaniadevkit/tanzania-geo:dev-main as 0.1.0" tanzaniadevkit/laravel-geo:dev-main
```

`as 0.1.0` lets the `main` branch of the PHP package satisfy the Laravel package's `^0.1.0` requirement. Laravel discovers the service provider and the `Geo` alias on its own. There are no migrations, and the configuration file is optional.

### Dart / Flutter {#github-dart}

In `pubspec.yaml`:

```yaml
dependencies:
  tanzania_geo:
    git:
      url: https://github.com/TanzaniaDevKit/tanzania-geo-dart.git
```

```bash
dart pub get        # or: flutter pub get
```

## Using a local checkout

To work on an SDK, or to install without a network, clone the repositories you need beside your project and install from the folders. The examples assume this layout:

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

Tell Composer which version the folder holds. In your `composer.json`:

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
