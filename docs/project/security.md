---
title: Security policy
description: What counts as a security issue in TanzaniaGeo, how to report one privately, and how the packages limit their attack surface.
---

# Security policy

## Scope

The TanzaniaGeo SDKs are data lookup libraries. They have no runtime dependencies, make no network requests, read no files while running and execute nothing at import time beyond defining their functions.

Worth reporting as a security issue:

- Input to any public function that causes excessive CPU or memory use.
- A weakness in a build or publishing workflow, or in how an embedded dataset is verified.
- A credential committed by mistake.
- A way to make this website run script it should not.

A wrong, missing or misplaced place name is a data issue, not a security issue. See [Contributing](/project/contributing#reporting-a-data-problem).

## Reporting a vulnerability

**Do not open a public issue for a security problem.** Use **Security → Report a vulnerability** in the repository the problem belongs to (GitHub private vulnerability reporting). The report is visible only to the maintainers.

Say which package and version is affected and how to reproduce the problem. You will get a reply in the same private thread.

## How the packages limit risk

- **No runtime dependencies** in any SDK, so there is no dependency chain to compromise. The Laravel package depends only on the PHP SDK and Laravel itself.
- **Verified data.** Each SDK checks the dataset files against SHA-256 checksums when they are copied in and again in its tests, and its tests rebuild the canonical files from the package's output and compare checksums.
- **Bounded work.** Search is a linear scan of at most 4,265 short names. Fuzzy matching is limited to one or two edits.
- **No publishing credentials.** No publishing token exists in any repository. The release workflows are designed to publish from CI without long-lived tokens.
- **Release guards.** Each repository refuses an accidental release. See [Licensing and status](/project/licensing#release-guards).

## This website

- It is a static site. It has no server-side code, no accounts, no forms that submit anywhere, no cookies and no analytics.
- The data explorer and the search box run entirely in your browser. What you type is not sent anywhere.
- The explorer keeps your current selection in the page address so that a view can be shared as a link. Nothing else is stored.
- The site's development dependencies are pinned to exact versions, and `npm audit` reported no known vulnerabilities when the site was built.
