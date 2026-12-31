# Licensing

TanzaniaGeo is a free, community-driven project. Three things are involved
here, and they are separate.

| | Status |
|---|---|
| The website's software and text | **MIT License.** Copyright (c) 2026 Fikiri SM. See [LICENSE](LICENSE) |
| The geographical dataset | **No license assigned.** Not covered by the MIT License. This repository holds no data files, but the built site contains the dataset |
| Third-party software | Each under its own licence |

`package.json` says `"private": true` because this is a website, not a package
for the npm registry.

## The website's software and text

The theme, the components, the explorer, the scripts, the tests, the example
programs and the documentation text were written for the TanzaniaGeo project.
They are released under the MIT License; the full text is in
[LICENSE](LICENSE).

## The geographical data

This repository contains no data files. The built site does contain the
dataset, because the explorer bundles the `tanzania-geo` JavaScript package,
which embeds it. Deploying the site therefore distributes the dataset, exactly
as publishing an SDK does. **The MIT License does not cover the dataset**,
in this repository's build or anywhere else.

The TanzaniaGeo geographical dataset was compiled by consulting geographical
information published in National Bureau of Statistics (NBS) books and
publications. The project structures this information into developer-friendly
formats to make Tanzanian geographical data easier to access and integrate into
software applications.

The specific publications are not itemised, the terms under which their content
may be redistributed have not been verified, and no data licence has been
chosen. The project does not claim unrestricted redistribution rights. These
questions are tracked in
[`LICENSING.md`](https://github.com/TanzaniaDevKit/tanzania-geo-data/blob/main/LICENSING.md)
in the `tanzania-geo-data` repository
and summarised on the site's "Licensing and status" page. They are not settled.
The project's creator has decided to deploy the site as documentation of a
draft dataset, on the condition that no licence is claimed for the data:
deploying the site does not assign one, and the site says so wherever it shows
the data.

Nothing here should be read as a claim that the data is official, or that NBS
or any other body endorses, owns, maintains or sponsors TanzaniaGeo.

## Third-party software

The site is built with VitePress, Vue, Playwright and axe-core, each under its
own licence. None of their source is copied into this repository. The built
site includes VitePress's client code, Vue and the Inter typeface that
VitePress bundles.
