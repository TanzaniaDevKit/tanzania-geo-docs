---
title: Introduction
description: What TanzaniaGeo is, the problem it solves, what you get from it and what it is not.
---

# Introduction

**TanzaniaGeo** is a free, community-driven developer project that provides consistent, developer-friendly geographical data for Tanzania. It helps developers integrate standardized location information into their applications, reduce inconsistencies across systems, and accelerate software development.

> Geographical data made simple.

In practice it is a canonical dataset of Tanzania's regions, districts and wards with stable identifiers, embedded in an SDK for each of five languages, so that listing a region's districts or validating a ward is one function call that works offline.

TanzaniaGeo was created by Fikiri SM.

## Why it exists

TanzaniaGeo exists to help developers maintain consistency when working with geographical location data in Tanzania, and to accelerate software development. It is built on a few principles:

- **Consistency of geographical data.** One dataset and one set of identifiers for every system.
- **Faster software development.** The list of places, the hierarchy, lookup and search are already built.
- **Developer-friendly APIs and SDKs.** Small, typed, documented functions in the language you already use.
- **Free accessibility.** The project is free. It is not a paid product or a hosted service.
- **Community participation.** Corrections, improvements, tests, documentation and integrations are welcome.
- **Cross-language consistency.** Every SDK gives the same answer to the same question.
- **Offline-capable lookup.** The data is inside each package. Nothing is fetched at run time.

## Who it is for

Developers who build software that asks "where?" in Tanzania:

- **Web and backend developers** building registration, checkout, delivery or address forms.
- **Mobile developers** who need region, district and ward pickers that work with no connection.
- **Data and platform teams** who need the same location identifiers in every system, so that records can be matched between them.

## The problem

Tanzania's administrative places are listed in National Bureau of Statistics (NBS) books and publications. That is useful to a reader and awkward for a program. A developer who needs a region, district and ward picker has to:

1. find the publications and read the tables;
2. extract several thousand names by hand;
3. give them a structure, parent links and identifiers;
4. deal with duplicate names, apostrophes and inconsistent capitalisation;
5. write lookup and search code on top.

Every team does this again, and no two results agree. One application's "ward 214" is another's "Akheri", and records cannot be matched between systems.

## What TanzaniaGeo provides

| | |
|---|---|
| **One canonical dataset** | 31 regions, 154 districts and 4,080 wards, built by a documented, reproducible process. |
| **Stable identifiers** | Every place has an ID such as `TZ-WRD-ARUSHA-ARUMERU-AKHERI` that your application can store. |
| **Five SDKs** | [JavaScript / TypeScript](/sdk/javascript), [Python](/sdk/python), [PHP](/sdk/php), [Laravel](/sdk/laravel) and [Dart / Flutter](/sdk/dart). |
| **One API contract** | The same 23 operations with the same results in every SDK, enforced by 433 shared test cases. |
| **Offline by design** | The data is inside each package. No server, no API key, no network. |
| **A data explorer** | [Browse and search the dataset](/explorer) in your browser without installing anything. |

The hierarchy has three levels, each inside the one above:

```text
Region  →  District  →  Ward
  31         154        4,080
```

## A first look

::: code-group

<<< @/../examples/javascript/quick-start.mjs#quick-start{js} [JavaScript]

<<< @/../examples/python/quick_start.py#quick-start [Python]

<<< @/../examples/php/quick-start.php#quick-start [PHP]

<<< @/../examples/laravel/quick-start.php#quick-start [Laravel]

<<< @/../examples/dart/quick_start.dart#quick-start [Dart]

:::

## Three rules

These apply in every language, and following them avoids most mistakes.

1. **Store the `id`, not the name.** A name can be corrected in a later release of the dataset. The identifier stays the same.
2. **Never take an `id` apart.** It is opaque, and it is not a government code. To find a ward's district or region, read the fields provided for that.
3. **Never identify a ward by name alone.** 244 ward names are used in more than one district; `Majengo` is the name of 20 different wards. See [Ambiguous locations](/guide/ambiguous-locations).

## What it is not

TanzaniaGeo is an independent community project. Be clear about its limits before you build on it:

- **It is not an official register.** The dataset was compiled by consulting geographical information published in NBS books and publications. NBS does not endorse, own, maintain or sponsor TanzaniaGeo, and neither does any other government body. See [Origin and methodology](/data/origin).
- **It does not verify addresses.** A lookup tells you that an identifier is in the dataset, and nothing more.
- **It holds names and their hierarchy only.** There are no coordinates, boundaries, official codes, postcodes, populations, villages or streets.
- **It is at version 0.1.0.** The dataset is a draft with [open questions](/data/quality), and the SDKs install from source until their first registry releases. See [Licensing and status](/project/licensing).

## The repositories {#repositories}

TanzaniaGeo is seven repositories in the [TanzaniaDevKit](https://github.com/TanzaniaDevKit) organization on GitHub.

| Repository | What it is |
|---|---|
| [tanzania-geo-data](https://github.com/TanzaniaDevKit/tanzania-geo-data) | The canonical dataset, the API contract and the checks that every SDK agrees |
| [tanzania-geo-js](https://github.com/TanzaniaDevKit/tanzania-geo-js) | The [JavaScript and TypeScript SDK](/sdk/javascript) |
| [tanzania-geo-python](https://github.com/TanzaniaDevKit/tanzania-geo-python) | The [Python SDK](/sdk/python) |
| [tanzania-geo-php](https://github.com/TanzaniaDevKit/tanzania-geo-php) | The [PHP SDK](/sdk/php) |
| [tanzania-geo-laravel](https://github.com/TanzaniaDevKit/tanzania-geo-laravel) | The [Laravel integration](/sdk/laravel) |
| [tanzania-geo-dart](https://github.com/TanzaniaDevKit/tanzania-geo-dart) | The [Dart and Flutter SDK](/sdk/dart) |
| [tanzania-geo-docs](https://github.com/TanzaniaDevKit/tanzania-geo-docs) | This website and the data explorer |

## Where to go next

- [Explore the data](/explorer) to see what is in the dataset.
- [Install an SDK](/guide/installation) and follow the [quick start](/guide/quick-start).
- Read the [API reference](/reference/api) for every operation.
- Read [Data quality and limitations](/data/quality) before relying on the data.
- [Contribute](/project/contributing) a correction, an improvement or an integration.
