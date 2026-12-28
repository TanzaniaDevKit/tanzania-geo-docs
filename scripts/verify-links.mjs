// Checks every internal link of the built site.
//
//     npm run build && node scripts/verify-links.mjs
//
// Reads the HTML that `vitepress build` wrote. For every link and resource
// reference in every page it checks that the target file exists and, where the
// link names an anchor, that the target page has an element with that id. It
// also checks that every page can be reached from the home page. External
// links are listed, not fetched: the checks run without a network.
//
// A site built for a base path (DOCS_BASE) must be
// checked with the same DOCS_BASE: every internal link then has to start with
// it, because a link outside it leaves the site.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { BASE, DIST, ROOT, Report } from "./lib/common.mjs";
import { readdirSync, statSync } from "node:fs";

const dist = DIST;
const report = new Report("Links");

if (!existsSync(join(dist, "index.html"))) {
  report.check(false, "the site has been built", `${join(dist, "index.html")} not found. Run: npm run build`);
  report.finish();
}

function htmlFiles(folder, prefix = "") {
  const found = [];
  for (const name of readdirSync(folder).sort()) {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) {
      if (name !== "assets") found.push(...htmlFiles(path, `${prefix}${name}/`));
    } else if (name.endsWith(".html")) {
      found.push(`${prefix}${name}`);
    }
  }
  return found;
}

const decode = (text) => text.replaceAll("&amp;", "&").replaceAll("&#39;", "'").replaceAll("&quot;", '"');
const pages = new Map();
for (const file of htmlFiles(dist)) {
  const html = readFileSync(join(dist, file), "utf8");
  pages.set(file, {
    html,
    ids: new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => decode(id))),
    links: [...html.matchAll(/<a\s[^>]*?href="([^"]*)"/g)].map(([, href]) => decode(href)),
    resources: [...html.matchAll(/<(?:link|script|img|source)\s[^>]*?(?:href|src)="([^"]*)"/g)].map(([, href]) => decode(href)),
  });
}

/** The built file a site path refers to, or null. */
function resolve(path) {
  if (!path.startsWith(BASE)) return null;
  const clean = decodeURIComponent(path.slice(BASE.length));
  for (const candidate of [clean, `${clean}.html`, join(clean, "index.html"), clean === "" ? "index.html" : null]) {
    if (candidate && existsSync(join(dist, candidate)) && statSync(join(dist, candidate)).isFile()) return candidate.replaceAll("\\", "/");
  }
  return null;
}

const broken = [];
const brokenAnchors = [];
const external = new Set();
const edges = new Map();
let internal = 0;
let anchors = 0;
let resources = 0;

for (const [file, page] of pages) {
  const from = `${BASE}${file}`;
  edges.set(file, new Set());
  for (const href of page.links) {
    if (/^(https?:|mailto:|tel:)/.test(href)) {
      external.add(href);
      continue;
    }
    if (href === "" || href.startsWith("javascript:")) {
      broken.push(`${from}: empty or script link "${href}"`);
      continue;
    }
    const url = new URL(href, `http://site${from}`);
    const target = url.pathname === from ? file : resolve(url.pathname);
    internal += 1;
    if (!target) {
      broken.push(`${from}: ${href}`);
      continue;
    }
    if (target.endsWith(".html")) edges.get(file).add(target);
    if (url.hash.length > 1 && target.endsWith(".html")) {
      anchors += 1;
      const id = decodeURIComponent(url.hash.slice(1));
      if (!pages.get(target).ids.has(id)) brokenAnchors.push(`${from}: ${href} (no element with id "${id}" in ${BASE}${target})`);
    }
  }
  for (const href of page.resources) {
    if (/^(https?:|data:)/.test(href)) continue;
    resources += 1;
    if (!resolve(new URL(href, `http://site${from}`).pathname)) broken.push(`${from}: resource ${href}`);
  }
}

if (BASE !== "/") console.log(`  note  checked for the base path ${BASE}`);
report.check(broken.length === 0, `${internal} internal links and ${resources} resource references in ${pages.size} pages resolve to a built file`, broken.slice(0, 20).join("; "));
report.check(brokenAnchors.length === 0, `${anchors} links to an anchor find an element with that id`, brokenAnchors.slice(0, 20).join("; "));

// Every page reachable from the home page (404.html is reached by the server).
const seen = new Set(["index.html"]);
const queue = ["index.html"];
while (queue.length) for (const next of edges.get(queue.pop()) ?? []) if (!seen.has(next)) { seen.add(next); queue.push(next); }
const orphans = [...pages.keys()].filter((file) => !seen.has(file) && file !== "404.html");
report.check(orphans.length === 0, `all ${pages.size - 1} pages can be reached from the home page`, orphans.join(", "));

// Every Markdown page was built.
const expected = [];
(function collect(folder, prefix = "") {
  for (const name of readdirSync(folder).sort()) {
    if (name.startsWith(".") || name.startsWith("_") || name === "public") continue;
    const path = join(folder, name);
    if (statSync(path).isDirectory()) collect(path, `${prefix}${name}/`);
    else if (name.endsWith(".md")) expected.push(`${prefix}${name.replace(/\.md$/, ".html")}`);
  }
})(join(ROOT, "docs"));
const missing = expected.filter((file) => !pages.has(file));
report.check(missing.length === 0, `all ${expected.length} Markdown pages were built`, missing.join(", "));

// Each page has exactly one h1, a title and a description.
const untitled = [...pages].filter(([file, page]) => file !== "404.html" && ((page.html.match(/<h1[\s>]/g) ?? []).length !== 1 || !/<title>[^<]+<\/title>/.test(page.html) || !/<meta name="description" content="[^"]{20,}"/.test(page.html))).map(([file]) => file);
report.check(untitled.length === 0, "every page has one h1, a title and a description", untitled.join(", "));

console.log(`  note  ${external.size} external links were not fetched: ${[...external].sort().join(", ")}`);
report.finish();
