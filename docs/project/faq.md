---
title: Frequently asked questions
description: Answers to common questions about TanzaniaGeo. Who made it, whether it is free and official, how to install it, what the data contains, how identifiers work and how to handle repeated ward names.
---

# Frequently asked questions

## About the project

### What is TanzaniaGeo?

A free, community-driven developer project that provides consistent, developer-friendly geographical data for Tanzania. In practice it is a set of libraries that give a program Tanzania's regions, districts and wards through simple, consistent functions. The same dataset and the same 23 operations are available in JavaScript/TypeScript, Python, PHP, Laravel and Dart/Flutter, and everything works offline.

### Who made it?

TanzaniaGeo was created by Fikiri SM. It is developed in the open, and contributions are welcome. See [Contributing](/project/contributing).

### Is it free?

Yes. TanzaniaGeo is a free, community-driven project. It is not a paid product, a subscription or a hosted service, and no commercial support is offered.

### Is this official government data?

No. TanzaniaGeo is an independent community project. The dataset was compiled by consulting geographical information published in National Bureau of Statistics (NBS) books and publications, but NBS does not endorse, own, maintain or sponsor TanzaniaGeo, and it is not an official register. See [Origin and methodology](/data/origin).

### Can I install it today?

Yes, from source. The packages are not on npm, PyPI, Packagist or pub.dev yet, so each SDK installs from its GitHub repository; [Installation](/guide/installation) shows how. The registry install commands on this site are the ones the packages will use once released.

### Can I use it in production?

Build and test against it freely, and weigh three things before shipping: the software is MIT licensed, but the dataset has no licence assigned yet, the dataset is a draft that has not been checked record by record against a current official list, and identifiers may still change before dataset 1.0.0. See [Licensing and status](/project/licensing).

### What licence is it under?

The software is released under the MIT License, copyright (c) 2026 Fikiri SM. The MIT licence does not cover the geographical dataset. For the data, the redistribution terms of the source publications have not been verified yet, so no data licence has been chosen. The two are separate questions. See [Licensing and status](/project/licensing).

### When will it be released?

There is no date for the registry releases. They follow recording the source publications and settling the licensing of the data. See the [Roadmap](/project/roadmap).

## About the data

### What does the dataset contain?

The names of 31 regions, 154 districts and 4,080 wards, which region each district belongs to, which district each ward belongs to, and a stable identifier for each. Nothing else.

### Does it include coordinates, boundaries or a map?

No. The dataset has no coordinates, and the project will not invent them. That is why the [data explorer](/explorer) has no map.

### Does it include postcodes, populations or official codes?

No. See [what the dataset does not contain](/data/quality#what-the-dataset-does-not-contain).

### Does it include villages or streets?

No. The ward is the lowest level.

### How current is it?

Unknown. The source file carries no reference date, and the dataset has not been compared with a dated official list. Administrative areas in Tanzania are revised from time to time, so some names or placements may be out of date.

### Is every ward in Tanzania included?

That has not been verified. Design your forms so that a user whose ward is missing can still proceed.

### Why are some districts called "CBD"?

Five entries at the district level are named that way in the compiled source (Kibaha, Kigoma, Mbeya, Mpanda and Tabora). They are probably urban councils. The project publishes them as compiled and has not renamed them, because renaming needs evidence. See [Data quality and limitations](/data/quality#districts-labelled-cbd).

### Is Zanzibar included?

Its five regions are, with 11 districts and 112 wards. Whether those entries are complete, or are the same kind of unit as a Mainland ward, has not been verified. See [Data quality and limitations](/data/quality#zanzibar).

### I found a mistake. How do I report it?

Open a *Data correction* issue in the [tanzania-geo-data](https://github.com/TanzaniaDevKit/tanzania-geo-data) repository. Corrections are made in the canonical dataset and need a public document as evidence. See [Contributing](/project/contributing#reporting-a-data-problem) and [Support](/project/support#report-an-issue).

### How can I contribute?

With corrections, improvements, tests, documentation or integrations. See [Contributing](/project/contributing).

## Using the SDKs

### Do the SDKs need an internet connection or an API key?

No. The data is inside each package. No SDK makes a network request. See [Offline usage](/guide/offline).

### Do I need a database?

No. If you want the names in your own database for joins and reports, you can copy them in, keyed by identifier.

### What should I store in my database?

The identifier (`id`), never the name. See [Store location IDs](/guide/recipes#store-location-ids-in-your-application-s-database).

### Are the identifiers official codes?

No. They are TanzaniaGeo's own, and they are opaque: do not split them or read meaning into them. See [Location identifiers](/data/identifiers).

### Will identifiers change?

From dataset 1.0.0, never. Dataset 0.1.0 is a draft, and identifiers may still change before 1.0.0.

### Why does looking up "Majengo" raise an error?

Because 20 wards are named Majengo, and the SDK will not guess which one you mean. Pass `within` to narrow the lookup to a district or region, or use search and let the user choose. See [Ambiguous locations](/guide/ambiguous-locations).

### Why do I see both 244 and 246 for repeated ward names?

244 ward names occur in more than one district when compared exactly as spelled. A lookup by name ignores apostrophes, which makes two more pairs indistinguishable, so it treats 246 as ambiguous. See [the numbers](/guide/ambiguous-locations#the-numbers).

### Do all five SDKs really behave the same?

They implement one API contract and pass the same 433 shared test cases, and they were compared with a reference implementation across 157,530 generated requests. One documented difference exists: through the Laravel `Geo` facade a non-integer `limit` is converted by PHP instead of being rejected. See [Laravel integration](/sdk/laravel#argument-types).

### Why is the Laravel facade method `regions()` and not `getRegions()`?

The Laravel package drops the leading `get` to follow Laravel's conventions. Every method still maps one-to-one to a contract operation. See the [API reference](/reference/api#all-operations).

### Does the JavaScript SDK work in the browser?

Yes. This site's explorer runs on it. The whole dataset adds about 40 kB gzipped, and a bundler removes the levels you do not import.

### Does the Dart SDK work on Android?

It is expected to, since the package has no platform code, but **it has not been tested on Android**. See [tested platforms](/sdk/dart#compatibility).

### Which Laravel versions are supported?

12 and 13. Laravel 11 is not supported. See [supported versions](/sdk/laravel#supported-versions).

### Is there an SDK for another language?

No. The five listed are the only ones. The API contract and its test cases are written so that another SDK could be built to the same standard.

### How do I get a newer dataset?

Upgrade the package. Each SDK version embeds one dataset version, which [`get_dataset_info`](/reference/api#get-dataset-info) reports.
