---
title: Python SDK
description: The tanzania-geo package for Python. Tanzania's regions, districts and wards as an offline, fully typed library with immutable records and no dependencies.
---

# Python SDK

`tanzania-geo` gives Python programs Tanzania's regions, districts and wards as module-level functions that return immutable, typed records. The data is inside the package: no network, no database and no dependencies.

::: info Not on PyPI yet
Version 0.1.0 has not been released to PyPI. `pip install tanzania-geo` will work once the package is released; until then, install it from its [GitHub repository](https://github.com/TanzaniaDevKit/tanzania-geo-python), as shown below.
:::

| | |
|---|---|
| Package | `tanzania-geo` (PyPI, not yet released); import name `tanzania_geo` |
| Source | [tanzania-geo-python](https://github.com/TanzaniaDevKit/tanzania-geo-python) |
| Version | 0.1.0, with dataset 0.1.0 and API contract 1.0.0 |
| Python | 3.10 and later |
| Types | Ships `py.typed`; checked with mypy in strict mode |
| Dependencies | None |

## Install

```bash
pip install tanzania-geo        # once released
```

Until then, install the `main` branch from GitHub:

```bash
pip install "git+https://github.com/TanzaniaDevKit/tanzania-geo-python.git"
```

[Installation](/guide/installation#using-a-local-checkout) shows how to install from a local checkout instead.

## Quick start

<<< @/../examples/python/quick_start.py#quick-start

## Records

`Region`, `District` and `Ward` are frozen dataclasses. `Location` is the union `Region | District | Ward`.

| Field | Region | District | Ward |
|---|---|---|---|
| `id` | `str` | `str` | `str` |
| `name` | `str` | `str` | `str` |
| `level` | `"region"` | `"district"` | `"ward"` |
| `country_code` | `"TZ"` | `"TZ"` | `"TZ"` |
| `parent_id` | `None` | the region's `id` | the district's `id` |
| `region_id` | | `str` | `str` |
| `district_id` | | | `str` |

The field names are exactly those of the canonical dataset.

<<< @/../examples/python/sdk.py#records

Use `match`, `isinstance` or `level` to tell the three apart:

<<< @/../examples/python/sdk.py#narrowing

## Methods

All 23 operations of the API contract are available. The signatures below are read from the installed package with `inspect.signature`.

<!--@include: ../_generated/methods-python.md-->

## Options

`within`, `limit` and `fuzzy` are keyword-only.

<<< @/../examples/python/sdk.py#options

## Errors

| Exception | When |
|---|---|
| `AmbiguousNameError` (a `TanzaniaGeoError`) | A by-name lookup matches more than one record. It carries `query` and `matches`. |
| `ValueError` | `limit` is less than 1. |
| `TypeError` | An argument has the wrong type: an `int` for an identifier, or a `float`, `str` or `bool` for `limit`. |

Not finding something is not an error: lookups return `None` and listings return `[]`.

<<< @/../examples/python/sdk.py#errors

See [Ambiguous locations](/guide/ambiguous-locations) for what to do with `matches`.

## Dataset information

<<< @/../examples/python/sdk.py#info

## Size and speed

Measured by the project on Python 3.15, Apple silicon.

| | |
|---|---|
| Wheel | 45 kB |
| `import tanzania_geo` | about 15 ms |
| First use of wards (decodes districts and wards, once) | about 25 ms, 1.5 MB |
| Lookup by `id` | about 0.1 µs |
| Search across every level | about 0.5 ms (about 6 ms with `fuzzy`) |

Data is decoded on first use, per level, and first use is thread-safe. A program that only lists regions never builds the ward records.

## Compatibility

| | |
|---|---|
| Python | 3.10, 3.11, 3.12, 3.13, 3.14 and 3.15 |
| Implementations | CPython. There are no C extensions, so others should work, but none has been tested. |
| Frameworks | Any or none. The [recipes](/guide/recipes) use only the standard library. |

## See also

- [API reference](/reference/api): every operation in detail
- [Examples and recipes](/guide/recipes)
- [Search and lookup](/guide/search-and-lookup)
