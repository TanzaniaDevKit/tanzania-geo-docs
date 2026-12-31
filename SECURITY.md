# Security

## Scope

This repository builds a static website. The site has no server-side code, no
accounts, no cookies, no analytics and no forms that submit anywhere. The
explorer and the search run in the visitor's browser; what is typed is not sent
anywhere.

Worth reporting:

- A way to make the site run script it should not, for example through the
  explorer's address parameters (`id`, `q`, `level`, `fuzzy`).
- A vulnerable dependency that reaches the built site.
- A weakness in the build or in how the data is verified.
- A credential committed by mistake.

A wrong place name is a data issue, not a security issue. It belongs to the
[tanzania-geo-data](https://github.com/TanzaniaDevKit/tanzania-geo-data) repository.

## Reporting

Please do not open a public issue for a security problem. Use **Security →
Report a vulnerability** in this repository (GitHub private vulnerability
reporting). The report is visible only to the maintainers.

## Supply chain

- Development dependencies are pinned to exact versions. `npm audit` reported
  no known vulnerabilities when the site was built.
- The `tanzania-geo` package is installed from the sibling repository, and
  `npm run verify:data` checks it against that repository's build and against
  the canonical dataset's SHA-256 checksums.
- The deployment workflow (`.github/workflows/deploy.yml`) stores no credential:
  GitHub Pages accepts the workflow's own short-lived token. No deployment
  credential has been created.
