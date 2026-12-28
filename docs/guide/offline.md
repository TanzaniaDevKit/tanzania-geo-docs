---
title: Offline usage
description: Every TanzaniaGeo SDK carries the whole dataset inside the package and answers from memory. What that means for network access, size, speed, updates and privacy.
---

# Offline usage

Every TanzaniaGeo SDK carries the whole dataset inside the package. There is no API to call, no key to obtain, no file to download at run time and no database to set up. A lookup is a function call that returns immediately.

## What "offline" means here

- **No network requests, ever.** No SDK contains any networking code. A lookup works on an aeroplane, behind a firewall, in a build pipeline with no internet, and in a mobile app with no signal.
- **No setup step.** Installing the package is the whole installation. There are no migrations, seed files or data downloads.
- **No runtime dependencies.** Each SDK depends on nothing but its language's standard library. The Laravel package depends only on the PHP package and Laravel itself.
- **Nothing leaves the device.** What your users type or select is never sent anywhere by TanzaniaGeo, because there is nowhere for it to go.
- **The answer cannot change under you.** The data is fixed by the package version you installed. It changes only when you upgrade.

The search box on the [home page](/) and the whole [data explorer](/explorer) demonstrate this: they run the JavaScript SDK inside your browser tab. Open your browser's network panel and type: no request is made.

## How the data is packaged

Each SDK embeds the same release of the canonical dataset, converted at build time into a form its language loads quickly. None of them reads a JSON file while your program runs.

| SDK | How the data is stored | When it is loaded |
|---|---|---|
| JavaScript / TypeScript | Generated modules, one per level | On first use of a level. A bundler removes the levels you never import |
| Python | A generated module inside the wheel | On first use of a level |
| PHP | Constant arrays in PHP classes, already sorted, with search keys precomputed | On first use of a level. OPcache keeps them in shared memory between requests |
| Laravel | Nothing of its own: it uses the PHP package | As PHP |
| Dart / Flutter | Generated Dart source | On first use of a level. The compiler removes the levels you never use |

"On first use of a level" means that a program that only lists regions never builds the 4,080 ward records.

Each SDK's tests rebuild the canonical files from the records the package returns and compare SHA-256 checksums with the dataset's own, so the embedded copy is known to be identical to the canonical one. See [Dataset structure](/data/structure#files-and-checksums).

## Size and speed

These figures are from each SDK's own README. They were measured by the project on one Apple silicon laptop and are given as an indication, not a guarantee. Phones were not measured.

| SDK | Size | First use | Lookup by identifier | Search, every level |
|---|---|---|---|---|
| JavaScript / TypeScript | 79 kB minified (about 40 kB gzipped) for everything; 2.8 kB for regions only | about 8 ms to decode all 4,265 records | a map read | about 0.2 ms (about 1 ms with `fuzzy`) |
| Python | 45 kB wheel | about 25 ms for wards | about 0.1 µs | about 0.5 ms (about 6 ms with `fuzzy`) |
| PHP | 450 kB installed (92 kB zipped) | about 0.15 ms for the three dropdown calls with OPcache | about 1 µs | about 0.3 ms (about 0.7 ms with `fuzzy`) |
| Dart / Flutter | 85 kB added to a web build with all three levels (39 kB gzipped); 115 kB to a native executable | 4 to 8 ms for wards, compiled ahead of time | 0.02 µs | about 0.2 ms (about 0.5 ms with `fuzzy`) |

Search is fast enough to run on every keystroke without a debounce.

## In the browser and in mobile apps

The JavaScript SDK has no Node.js dependency, so it can be bundled into a web page. The Dart SDK has no Flutter dependency and no platform code, so the same package serves Flutter apps, servers and command-line tools.

Shipping the data inside the app means dropdowns work on first launch with no connection. The cost is the size shown above, paid once in the download.

In Flutter, the first call that touches wards decodes all of them. To keep that away from an animation, call `TanzaniaGeo.getWards()` once at a quiet moment, as the [Dart SDK page](/sdk/dart#first-use) shows.

## On a server

In PHP, enable OPcache as you would for any production application: the data then lives in shared memory and a request does not parse or copy it. The Laravel package has an optional result cache, off by default, that mainly helps a busy search endpoint. See [Laravel integration](/sdk/laravel#configuration).

Long-running processes (Node.js servers, Python workers, Laravel Octane, queue workers) hold one copy of the data per process, or per isolate in Dart.

## Keeping the data current

Offline data does not update itself. To get corrections you upgrade the package.

- [`get_dataset_info`](/reference/api#get-dataset-info) reports which dataset, schema and API contract versions your installed package contains.
- Store **identifiers**, not names. From dataset 1.0.0 an identifier will never change or be reused, so stored values survive upgrades. Dataset 0.1.0 is a draft, and its identifiers may still change before 1.0.0. See [Location identifiers](/data/identifiers#stability).
- A lookup by identifier returns null when the installed dataset does not contain it. Handle null wherever you turn a stored identifier back into a name.
- If your web front end and your server both embed the dataset, upgrade them together so that every identifier the form can send is one the server knows.

## What offline cannot give you

The dataset contains names and the hierarchy, and nothing else. No SDK can answer questions about coordinates, boundaries, postcodes, populations or official codes, online or offline, because the dataset does not hold them. See [Data quality and limitations](/data/quality).
