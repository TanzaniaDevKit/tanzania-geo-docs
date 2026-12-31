---
title: Roadmap
description: What stands between TanzaniaGeo 0.1.0 and a 1.0 with frozen identifiers, and what is deliberately not planned. No dates are promised.
---

# Roadmap

This roadmap is a list of intentions, in order. **No dates are promised.** For what exists today, see [Licensing and status](/project/licensing). Help with any item is welcome; see [Contributing](/project/contributing).

## Done

- Canonical dataset 0.1.0 (draft): 31 regions, 154 districts, 4,080 wards, with stable identifiers, schemas, checksums and a data-quality report.
- API contract 1.0.0: 23 operations and 433 shared test cases.
- Five SDKs at 0.1.0 that pass the contract: JavaScript/TypeScript, Python, PHP, Laravel and Dart/Flutter.
- Cross-SDK integration checks comparing all five with a reference implementation.
- This documentation site and data explorer.
- The dataset's provenance recorded in its metadata and carried by every SDK.

## 1. Settle the source details and the data licence

- Record the specific NBS publications consulted, with editions and dates.
- Establish the redistribution terms that apply and any required attribution.
- Choose and state a data licence consistent with those terms. The software licence is settled: it is MIT.

## 2. Review the data

- Compare the dataset with a dated reference list: missing wards, misplaced wards, current names.
- Resolve the eight [open data-quality questions](/data/quality#open-questions-in-dataset-0-1-0), each with evidence.
- Decide how the "CBD" districts and the Zanzibar entries should be represented.
- Record a reference date for the dataset.

## 3. Release

- Release the dataset, then the SDKs, to npm, PyPI, Packagist and pub.dev.
- Give this website a public address.
- Set up a dedicated contact for conduct reports.

## 4. Dataset 1.0.0

- Freeze identifiers. From 1.0.0 an identifier never changes and is never reused.
- Finalise the identifier scheme, which can still be revised until then.

## Platform coverage still to test

- Flutter on **Android**, Windows and Linux desktop, and on physical phones.
- Flutter versions other than 3.50.2.
- The JavaScript SDK in browsers other than Chrome.
- The Laravel result cache with network stores such as Redis.
- Python implementations other than CPython.

## Under consideration

These are ideas, not commitments. Each depends on a source the project does not have today.

- A reference date and validity information for records.
- Additional levels below the ward, such as villages or streets.
- Swahili and other alternative names.
- A way for SDKs to resolve a retired identifier to its successor.
- Translated validation messages for the Laravel package.

## Not planned

- **Coordinates, boundaries or maps.** The project will not invent positions. They would be added only from a source whose terms allow it.
- **Official codes.** The project will not generate codes that look official. Real codes would be added only from the authority that issues them.
- **A hosted API.** The SDKs are offline by design; a network service would add a dependency that the project exists to remove.
- **A database requirement.** No SDK will need one.
