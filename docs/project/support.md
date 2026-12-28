---
title: Support
description: Where to find answers about TanzaniaGeo, and where to report a data problem, an SDK bug or a documentation error.
---

# Support

## Find an answer

| Looking for | Go to |
|---|---|
| How to do a common task | [Examples and recipes](/guide/recipes) |
| What a method does, in your language | [API reference](/reference/api) |
| Why a lookup raised an ambiguous-name error | [Ambiguous locations](/guide/ambiguous-locations) |
| Why a search returned what it did | [Search and lookup](/guide/search-and-lookup) |
| A particular place | [Data explorer](/explorer) |
| Whether the data has what you need | [Data quality and limitations](/data/quality) |
| Whether you can install or ship it | [Licensing and status](/project/licensing) |
| Anything else | [Frequently asked questions](/project/faq) |

The search box at the top of every page searches the whole site, and works offline.

## Report an issue {#report-an-issue}

TanzaniaGeo is a free, community-driven project, and support is given through the issue trackers of its repositories, which are in the [TanzaniaDevKit](https://github.com/TanzaniaDevKit) organization on GitHub. Open the issue in the repository the problem belongs to; each one has templates that ask for what is needed.

| The problem is with | Repository | Template |
|---|---|---|
| A place: misspelled, missing, duplicated or under the wrong parent | [tanzania-geo-data](https://github.com/TanzaniaDevKit/tanzania-geo-data/issues) | Data correction |
| The JavaScript / TypeScript SDK | [tanzania-geo-js](https://github.com/TanzaniaDevKit/tanzania-geo-js/issues) | Bug report |
| The Python SDK | [tanzania-geo-python](https://github.com/TanzaniaDevKit/tanzania-geo-python/issues) | Bug report |
| The PHP SDK | [tanzania-geo-php](https://github.com/TanzaniaDevKit/tanzania-geo-php/issues) | Bug report |
| The Laravel package | [tanzania-geo-laravel](https://github.com/TanzaniaDevKit/tanzania-geo-laravel/issues) | Bug report |
| The Dart / Flutter SDK | [tanzania-geo-dart](https://github.com/TanzaniaDevKit/tanzania-geo-dart/issues) | Bug report |
| This website or the data explorer | [tanzania-geo-docs](https://github.com/TanzaniaDevKit/tanzania-geo-docs/issues) | Documentation problem |
| An idea or a feature request | The repository it concerns | Feature request |

Security problems are not reported in a public issue. See the [Security policy](/project/security).

There is no discussion forum, chat, mailing list or support email address, and no commercial support is offered.

## What to include

- **A data problem:** the record's `id`, what is wrong, what it should be, and a public document as evidence.
- **An SDK problem:** the SDK and its version, the dataset version from [`get_dataset_info`](/reference/api#get-dataset-info), your language or framework version, a few lines of code that show the problem, what you expected and what happened.
- **A documentation problem:** the page address and the sentence or sample that is wrong.

## What the project cannot help with

- Confirming officially that a place exists, or which district a place is in. TanzaniaGeo is not an official register. For authoritative information, consult the relevant government authority.
- Coordinates, boundaries, postcodes, populations or official codes. The dataset does not contain them.
