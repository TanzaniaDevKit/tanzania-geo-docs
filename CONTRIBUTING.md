# Contributing

Thank you for helping to improve TanzaniaGeo's documentation. TanzaniaGeo is a
free, community-driven project, and contributions of every kind are welcome:
corrections, clearer explanations, new recipes and examples, fixes to the
explorer, and tests.

## Ways to contribute

| You want to | Do this |
| --- | --- |
| Report a mistake on a page, or a problem with the explorer | Open an issue with the *Documentation problem* template |
| Suggest a new page, recipe or feature | Open an issue with the *Feature request* template |
| Report a wrong, missing or misplaced place name | Open a *Data correction* issue in [tanzania-geo-data](https://github.com/TanzaniaDevKit/tanzania-geo-data) |
| Report a bug in an SDK | Open an issue in that SDK's repository |
| Fix or add something yourself | Open a pull request; the rules below say what it needs |
| Report a security problem | Follow [SECURITY.md](SECURITY.md); do not open a public issue |

## Setup

See [README.md](README.md#run-it). Then:

```bash
npm run check
```

must pass before and after your change.

## Rules

1. **Never type a code sample into a page.** Add it to a program under
   `examples/`, between region markers, with assertions outside the region that
   keep its comments true. Import the region into the page.
2. **Never type a method signature.** Run `npm run api`; signatures are read
   from the SDKs.
3. **Never copy geographical data into this repository.** The explorer reads
   the JavaScript SDK. `npm run verify:data` fails if a data file appears.
4. **Never quote a figure you did not recompute.** Add it to
   `scripts/verify-facts.mjs` so the page is checked against the dataset.
5. **Never claim more than was tested.** Say what was run, and on what.
6. **Never describe the data as official**, and never imply that the National
   Bureau of Statistics or any other body endorses TanzaniaGeo.
7. **Never invent a support channel, a repository address or a release date.**
8. Do not add a runtime dependency. Development dependencies are pinned to
   exact versions.

## Where a change belongs

| Change | Where |
| --- | --- |
| A place name, a missing or misplaced record | `tanzania-geo-data`, as a documented correction with evidence |
| What an operation returns | The API contract in `tanzania-geo-data`, then every SDK, then `scripts/api/operations.mjs` here |
| A new SDK method or option | The SDK; then `npm run api` here |
| Wording, layout, the explorer | Here |

## Adding a page

1. Write `docs/<section>/<name>.md` with `title` and `description` front matter.
2. Add it to the sidebar in `docs/.vitepress/config.ts`.
3. Update the page count in `tests/e2e/site.spec.mjs` and in `README.md`.

## Accessibility

Every page is scanned with axe against WCAG 2.1 A and AA in both themes and at
two viewport sizes. A new component needs keyboard operation, visible focus and
names for its controls, and a test for each.
