# Licensing

TanzaniaGeo is a free, community-driven project. **No licence has been assigned
to this repository yet.** `package.json` says `UNLICENSED` and
`"private": true` until one is; those are npm's markers for "no licence
assigned" and "not for the registry", nothing more.

Three things are involved, and they are separate.

## The website's software and text

Written for the TanzaniaGeo project. MIT is proposed for the software, as for
the SDKs. It has not been assigned yet; the choice is the project creator's to
make. The licence for the documentation text is likewise undecided.

## The geographical data

This repository contains no data files. The built site does contain the
dataset, because the explorer bundles the `tanzania-geo` JavaScript package,
which embeds it. Deploying the site therefore distributes the dataset, exactly
as publishing an SDK does.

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
and summarised on the site's "Licensing and status" page, and they should be
settled before the site is deployed.

Nothing here should be read as a claim that the data is official, or that NBS
or any other body endorses, owns, maintains or sponsors TanzaniaGeo.

## Third-party software

The site is built with VitePress, Vue, Playwright and axe-core, each under its
own licence. None of their source is copied into this repository. The built
site includes VitePress's client code, Vue and the Inter typeface that
VitePress bundles.
