---
title: Dart / Flutter SDK
description: The tanzania_geo package for Dart and Flutter. Tanzania's regions, districts and wards as an offline, sound null-safe library with no dependencies, for mobile, web, desktop and server.
---

# Dart / Flutter SDK

`tanzania_geo` gives Dart and Flutter programs Tanzania's regions, districts and wards through one class of static methods that return immutable records. The data is compiled into the package, so a Flutter app has it on first launch with no connection. The package has no dependencies and no Flutter dependency, so it also works in servers and command-line tools.

::: info Not on pub.dev yet
Version 0.1.0 has not been released to pub.dev. `dart pub add tanzania_geo` will work once the package is released; until then, depend on its [GitHub repository](https://github.com/TanzaniaDevKit/tanzania-geo-dart), as shown below.
:::

| | |
|---|---|
| Package | `tanzania_geo` (pub.dev, not yet released) |
| Source | [tanzania-geo-dart](https://github.com/TanzaniaDevKit/tanzania-geo-dart) |
| Version | 0.1.0, with dataset 0.1.0 and API contract 1.0.0 |
| Dart | 3.0 and later (the Dart that shipped with Flutter 3.10) |
| Dependencies | None |

## Install

```bash
dart pub add tanzania_geo        # or: flutter pub add tanzania_geo — once published
```

Until then, depend on the `main` branch on GitHub, in `pubspec.yaml`:

```yaml
dependencies:
  tanzania_geo:
    git:
      url: https://github.com/TanzaniaDevKit/tanzania-geo-dart.git
```

[Installation](/guide/installation#using-a-local-checkout) shows how to depend on a local checkout instead.

## Quick start

<<< @/../examples/dart/quick_start.dart#quick-start

Every operation is a static method of `TanzaniaGeo`. The names keep the `get` prefix that Dart style usually drops, so that they match the other SDKs.

## Records

`Region`, `District` and `Ward` extend the sealed class `Location`.

| Property | Region | District | Ward |
|---|---|---|---|
| `id` | `String` | `String` | `String` |
| `name` | `String` | `String` | `String` |
| `level` | `LocationLevel.region` | `LocationLevel.district` | `LocationLevel.ward` |
| `countryCode` | `'TZ'` | `'TZ'` | `'TZ'` |
| `parentId` | `null` | the region's `id` | the district's `id` |
| `regionId` | | `String` | `String` |
| `districtId` | | | `String` |

Records are immutable and compare by value. `toJson()` uses the field names of the canonical dataset (`region_id`). There is no `fromJson`: store the `id` and look the record up again.

<<< @/../examples/dart/sdk.dart#records

Because `Location` is sealed, a `switch` over the three types is checked for completeness by the compiler:

<<< @/../examples/dart/sdk.dart#narrowing

## Methods

All 23 operations of the API contract are available. The signatures below are read from the package's source.

<!--@include: ../_generated/methods-dart.md-->

`TanzaniaGeo.version` is the package version.

## Options

`within`, `limit` and `fuzzy` are named parameters.

<<< @/../examples/dart/sdk.dart#options

## Errors

| Thrown | When |
|---|---|
| `AmbiguousNameException` (a `TanzaniaGeoException`) | A by-name lookup matches more than one record. It carries `query` and `matches`. |
| `RangeError` (an `ArgumentError`) | `limit` is below 1, even if the query is empty. |

Nothing else is thrown. A wrong type, such as a `double` for `limit`, does not compile. Not finding something is not an error: lookups return `null` and listings return an empty list.

<<< @/../examples/dart/sdk.dart#errors

Exception messages are written for developers, not for showing to users.

## Flutter

The package ships no widgets. A dropdown is a few lines, and the form is yours to design. [Use geographical data in Flutter applications](/guide/recipes#use-geographical-data-in-flutter-applications) has three complete, tested widgets: a region, district and ward form, a label for a stored identifier, and search as you type.

### First use {#first-use}

Each level is decoded the first time it is needed. Regions and districts take well under a millisecond. The first call that touches wards decodes and sorts all 4,080 of them, which took 4 to 8 ms compiled ahead of time on a laptop and will take longer on a slow phone. To move that out of the way of an animation, touch the wards once at a quiet moment:

```dart
WidgetsBinding.instance.addPostFrameCallback((_) => TanzaniaGeo.getWards());
```

Each isolate decodes its own copy of the data on first use.

## Dataset information

<<< @/../examples/dart/sdk.dart#info

## Size and speed

Measured by the project with Dart 3.14.2 on an Apple silicon laptop, compiled ahead of time, which is also how a Flutter release build is compiled. **Phones were not measured.**

| | |
|---|---|
| First use of wards (once per run) | 4 to 8 ms |
| Lookup by `id` | 0.02 µs |
| Search across every level | 0.2 ms (0.5 ms with `fuzzy`) |
| Added to a web build, JavaScript (minified) | 9 kB (3 kB gzipped) if only regions are used; 85 kB (39 kB gzipped) with all three levels |
| Added to a web build, WebAssembly | 9 kB if only regions are used; 88 kB with all three levels |
| Added to a native executable | 16 kB if only regions are used; 115 kB with all three levels |

Unused levels are removed by the compiler: an application that never asks for wards does not ship them.

## Tested platforms {#compatibility}

Tested, not assumed. Anything not in this table has not been run.

| | Tested |
|---|---|
| Dart SDK | 3.0.7, 3.3.4, 3.5.4, 3.8.3 and 3.11.6 on Linux (arm64); 3.14.2 on macOS (arm64) |
| Dart on the web | Chrome: the test suite compiled to JavaScript and to WebAssembly. Node.js 26: JavaScript |
| Native executables | `dart compile exe` on macOS and Linux |
| Flutter | 3.50.2 only |
| Flutter targets | macOS desktop and the iOS simulator: the contract cases, the checksum comparison and the example form, inside the running application. Chrome: the example's widget tests. Web release builds compile as JavaScript and as WebAssembly |

::: danger Not tested
**Android**, Windows, Linux desktop under Flutter, physical phones, Flutter versions other than 3.50.2, and browsers other than Chrome. The Android example could not be built on the test machine, which lacked the Android NDK.

The package uses no platform library, no plugin and no native code, so there is no known reason for these to differ. That is an expectation, not a test result.
:::

## See also

- [API reference](/reference/api): every operation in detail
- [Examples and recipes](/guide/recipes)
- [Offline usage](/guide/offline)
