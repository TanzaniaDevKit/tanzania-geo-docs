// Checks what the site says about the repositories and about installing the
// SDKs against the SDKs' own manifests.
//
//     node scripts/verify-repos.mjs             offline
//     node scripts/verify-repos.mjs --online    also fetches every GitHub address
//
// Three things are checked:
//
//   1. every manifest names its permanent repository, in the TanzaniaDevKit
//      organization on GitHub;
//   2. the package names, versions and platform requirements the site states
//      are the ones in the manifests, and the install-from-GitHub commands on
//      the installation page, on each SDK page and in each SDK's README agree;
//   3. every GitHub address written in this repository is one of the seven
//      repositories, and all seven are listed where a visitor looks for them.
//
// A repository that is not checked out beside this one is reported as a skip.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { REPOS, ROOT, Report, walk } from "./lib/common.mjs";

const online = process.argv.includes("--online");
const allowSkips = process.argv.includes("--allow-skips");
const report = new Report("Repositories");
// The detail says what went wrong, so it is printed only for a failure.
const check = (ok, what, detail = "") => report.check(ok, what, ok ? "" : detail);

const ORG = "https://github.com/TanzaniaDevKit";
const NAMES = ["data", "js", "python", "php", "laravel", "dart", "docs"];
const url = (name) => `${ORG}/tanzania-geo-${name}`;
const read = (...parts) => readFileSync(join(...parts), "utf8");
const page = (path) => read(ROOT, "docs", path);

// ---- 1. Manifests -------------------------------------------------------------

const sdks = [
  {
    key: "js",
    title: "JavaScript",
    folder: REPOS.javascript,
    manifest: "package.json",
    page: "sdk/javascript.md",
    read(text) {
      const json = JSON.parse(text);
      return { name: json.name, version: json.version, repository: json.repository?.url?.replace(/^git\+/, "").replace(/\.git$/, ""), issues: json.bugs?.url, requires: json.engines?.node };
    },
    registryCommand: "npm install tanzania-geo",
    requirement: [">=18", "Node.js 18 or later"],
    github: [`git clone ${url("js")}.git`, "npm install && npm run build", "npm install ../tanzania-geo-js"],
  },
  {
    key: "python",
    title: "Python",
    folder: REPOS.python,
    manifest: "pyproject.toml",
    page: "sdk/python.md",
    read(text, folder) {
      const urls = text.slice(text.indexOf("[project.urls]"));
      return {
        name: text.match(/^name = "([^"]+)"/m)?.[1],
        version: read(folder, "src", "tanzania_geo", "_version.py").match(/__version__ = "([^"]+)"/)?.[1],
        repository: urls.match(/^Repository = "([^"]+)"/m)?.[1],
        issues: urls.match(/^Issues = "([^"]+)"/m)?.[1],
        requires: text.match(/^requires-python = "([^"]+)"/m)?.[1],
      };
    },
    registryCommand: "pip install tanzania-geo",
    requirement: [">=3.10", "Python 3.10 or later"],
    github: [`pip install "git+${url("python")}.git"`],
  },
  {
    key: "php",
    title: "PHP",
    folder: REPOS.php,
    manifest: "composer.json",
    page: "sdk/php.md",
    read(text) {
      const json = JSON.parse(text);
      return { name: json.name, version: null, repository: json.support?.source, issues: json.support?.issues, requires: json.require?.php };
    },
    registryCommand: "composer require tanzaniadevkit/tanzania-geo",
    requirement: [">=8.2", "PHP 8.2 or later"],
    github: [`{ "type": "vcs", "url": "${url("php")}" }`, "composer require tanzaniadevkit/tanzania-geo:dev-main"],
  },
  {
    key: "laravel",
    title: "Laravel",
    folder: REPOS.laravel,
    manifest: "composer.json",
    page: "sdk/laravel.md",
    read(text) {
      const json = JSON.parse(text);
      return {
        name: json.name,
        version: null,
        repository: json.support?.source,
        issues: json.support?.issues,
        requires: json.require?.["illuminate/support"],
        needs: json.require?.["tanzaniadevkit/tanzania-geo"],
      };
    },
    registryCommand: "composer require tanzaniadevkit/laravel-geo",
    requirement: ["^12.0 || ^13.0", "Laravel 12 or 13"],
    github: [
      `{ "type": "vcs", "url": "${url("php")}" }`,
      `{ "type": "vcs", "url": "${url("laravel")}" }`,
      'composer require "tanzaniadevkit/tanzania-geo:dev-main as 0.1.0" tanzaniadevkit/laravel-geo:dev-main',
    ],
  },
  {
    key: "dart",
    title: "Dart",
    folder: REPOS.dart,
    manifest: "pubspec.yaml",
    page: "sdk/dart.md",
    read(text) {
      const field = (name) => text.match(new RegExp(`^${name}: (.+)$`, "m"))?.[1].trim();
      return { name: field("name"), version: field("version"), repository: field("repository"), issues: field("issue_tracker"), requires: text.match(/^ {2}sdk: (.+)$/m)?.[1].trim() };
    },
    registryCommand: "dart pub add tanzania_geo",
    requirement: ["^3.0.0", "Dart 3.0 or later"],
    github: [`url: ${url("dart")}.git`],
  },
];

const installation = page("guide/installation.md");
const flat = (text) => text.replace(/\s+/g, " ");

for (const sdk of sdks) {
  if (!existsSync(join(sdk.folder, sdk.manifest))) {
    report.skip(`${sdk.title}: manifest and install instructions`, `${sdk.folder} is not checked out`);
    continue;
  }
  const manifest = sdk.read(read(sdk.folder, sdk.manifest), sdk.folder);
  const readme = read(sdk.folder, "README.md");
  const sdkPage = page(sdk.page);

  check(manifest.repository === url(sdk.key) && manifest.issues === `${url(sdk.key)}/issues`, `${sdk.title}: ${sdk.manifest} names ${url(sdk.key)} and its issue tracker`, `repository ${manifest.repository}, issues ${manifest.issues}`);

  const packageName = sdk.registryCommand.split(" ").at(-1);
  check(manifest.name === packageName && (manifest.version ?? "0.1.0") === "0.1.0", `${sdk.title}: the package is ${packageName} 0.1.0, as the site's install command says`, `manifest says ${manifest.name} ${manifest.version}`);
  check([installation, sdkPage, readme].every((text) => text.includes(sdk.registryCommand)), `${sdk.title}: "${sdk.registryCommand}" is the registry command on the installation page, the SDK page and the README`);

  check(manifest.requires === sdk.requirement[0] && installation.includes(sdk.requirement[1]), `${sdk.title}: the site says "${sdk.requirement[1]}" and the manifest requires ${sdk.requirement[0]}`, `manifest requires ${manifest.requires}`);
  if (sdk.key === "laravel") {
    check(manifest.needs === "^0.1.0", 'Laravel: the package requires tanzaniadevkit/tanzania-geo ^0.1.0, which is why the GitHub install says "as 0.1.0"', `it requires ${manifest.needs}`);
  }

  const absent = [];
  for (const [where, text] of [["the installation page", installation], [`docs/${sdk.page}`, sdkPage], ["the README", readme]]) {
    for (const piece of sdk.github) if (!flat(text).includes(flat(piece))) absent.push(`${where} lacks: ${piece}`);
  }
  check(absent.length === 0, `${sdk.title}: the install-from-GitHub instructions are the same on the installation page, the SDK page and the README`, absent.join("; "));
}

// The documentation repository's own manifest.
const own = JSON.parse(read(ROOT, "package.json"));
check(own.repository?.url === `git+${url("docs")}.git` && own.bugs?.url === `${url("docs")}/issues` && own.private === true, "this repository's package.json names its repository and is still private");

// ---- 2. Every GitHub address written here --------------------------------------

const sources = [
  ...walk(join(ROOT, "docs"), (path) => /\.(md|vue|ts)$/.test(path) && !path.startsWith("_generated/")).map((path) => join("docs", path)),
  "docs/.vitepress/config.ts",
  ...walk(join(ROOT, "docs", ".vitepress", "theme"), (path) => /\.(vue|ts)$/.test(path)).map((path) => join("docs", ".vitepress", "theme", path)),
  "README.md", "CONTRIBUTING.md", "SECURITY.md", "LICENSING.md", "CHANGELOG.md", "package.json",
  ...walk(join(ROOT, ".github"), () => true).map((path) => join(".github", path)),
];
const found = new Map();
for (const path of new Set(sources)) {
  for (const [address] of read(ROOT, path).matchAll(/https?:\/\/(?:www\.)?github\.com\/[^\s"'`)<>\]}|]*/g)) {
    const clean = address.replace(/[.,;:]+$/, "");
    if (!found.has(clean)) found.set(clean, []);
    found.get(clean).push(path);
  }
}
const known = new RegExp(`^${ORG.replaceAll(".", "\\.")}(?:/tanzania-geo-(?:${NAMES.join("|")})(?:\\.git)?(?:[/#].*)?)?$`);
const foreign = [...found].filter(([address]) => !known.test(address) && !address.includes("${")).map(([address, paths]) => `${address} (${paths[0]})`);
check(found.size > 0 && foreign.length === 0, `all ${found.size} different GitHub addresses in this repository are in the TanzaniaDevKit organization and name one of the seven repositories`, foreign.join(", "));

// ---- 3. All seven repositories, where a visitor looks ---------------------------

const introduction = page("guide/introduction.md");
const missingIntro = NAMES.filter((name) => !introduction.includes(`](${url(name)})`));
check(missingIntro.length === 0, "the introduction links all seven repositories", missingIntro.join(", "));
const support = page("project/support.md");
const missingSupport = NAMES.filter((name) => !support.includes(`](${url(name)}/issues)`));
check(missingSupport.length === 0, "the support page links the issue tracker of all seven repositories", missingSupport.join(", "));
const home = read(ROOT, "docs", ".vitepress", "theme", "components", "HomePage.vue");
const missingHome = ["js", "python", "php", "laravel", "dart"].filter((name) => !home.includes(`repository: "${url(name)}"`));
check(missingHome.length === 0, "the landing page links the source of all five SDKs", missingHome.join(", "));
const config = read(ROOT, "docs", ".vitepress", "config.ts");
check(config.includes(`const github = "${ORG}"`) && config.includes("socialLinks") && config.includes("/tanzania-geo-docs/edit/main/docs/:path"), "the navigation links the organization, and the edit link points at this repository's main branch");

// ---- Online: the addresses exist -------------------------------------------------

if (online) {
  const addresses = new Set();
  for (const address of found.keys()) {
    if (address.includes("${") || address.includes(":path")) continue;
    addresses.add(address.replace(/\.git$/, "").replace(/^git\+/, "").replace(/#.*$/, ""));
  }
  for (const name of NAMES) {
    addresses.add(url(name));
    addresses.add(`${url(name)}/issues`);
  }
  // Pages that GitHub shows only to a signed-in visitor cannot be fetched.
  const needsSignIn = (address) => /\/(issues\/new|security\/advisories\/new)(\/|$)/.test(address);
  const dead = [];
  let fetched = 0;
  for (const address of [...addresses].sort()) {
    if (needsSignIn(address)) continue;
    let status = 0;
    for (let attempt = 0; attempt < 3 && status !== 200; attempt += 1) {
      try {
        status = (await fetch(address, { redirect: "follow", headers: { "user-agent": "link-check" } })).status;
      } catch {
        status = 0;
      }
    }
    fetched += 1;
    if (status !== 200) dead.push(`${address} (${status || "no answer"})`);
  }
  check(dead.length === 0, `all ${fetched} GitHub addresses that can be fetched without signing in answer`, dead.join(", "));
} else {
  console.log("  note  the addresses were not fetched; pass --online to fetch them");
}

report.finish({ allowSkips });
