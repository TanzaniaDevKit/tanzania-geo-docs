# Changelog

The site documents dataset 0.1.0, API contract 1.0.0 and the five SDKs at
0.1.0. It has its own version because it can change without any of them
changing.

## [0.1.0] - deployed 2026-12-31

### Added

- Landing page: brand, problem, solution, the five SDKs with install commands
  marked as not yet released, dataset statistics read from the SDK, the hierarchy,
  verified examples, an in-page search demonstration, the project's purpose,
  creator and community sections.
- Data explorer: region, district and ward browser with filters; global search
  using the contract's search operations; ambiguity notices; details with
  identifier, parent, children, JSON preview in dataset or JavaScript field
  names and a lookup snippet for each SDK; copy buttons; keyboard operation;
  shareable addresses; a one-section-at-a-time layout on phones.
- Guides: introduction, installation, quick start, search and lookup, ambiguous
  locations, offline usage, examples and recipes.
- SDK pages: JavaScript/TypeScript, Python, PHP, Laravel, Dart/Flutter.
- API reference for all 23 operations, generated from the contract and from
  signatures read from the SDKs.
- Dataset pages: structure, identifiers, origin and methodology, data quality
  and limitations.
- Project pages: roadmap, changelog, FAQ, contributing, licensing and status,
  security policy, code of conduct, support.
- Runnable examples for every code sample, and checks for data, facts, API
  signatures, examples, links, behaviour in the browser and accessibility.
- Links to the seven TanzaniaGeo repositories in the TanzaniaDevKit
  organization on GitHub, a GitHub link in the navigation and an "Edit this
  page" link on every written page.
- Instructions for installing each SDK from its GitHub repository until the
  first registry releases.
- Preparation for GitHub Pages: a configurable base path and public address, a
  sitemap and canonical addresses when the address is known, and
  `npm run check:pages`, which builds the site for its base path and checks
  every page on a server that behaves as GitHub Pages does.
- A deployment workflow for GitHub Pages (`.github/workflows/deploy.yml`) that
  runs only from `main`, after the checks pass, and publishes no package.
- The website's software and text are released under the MIT License
  (`LICENSE`). The licence does not cover the geographical dataset, and the data
  explorer now carries the dataset's source attribution and licence status.
- First deployment to GitHub Pages, at <https://tanzaniadevkit.github.io/tanzania-geo-docs/>.
