// Checks that the built site works on a static host that serves it under a
// base path, as GitHub Pages does.
//
//     DOCS_BASE=/tanzania-geo-docs/ npm run build
//     DOCS_BASE=/tanzania-geo-docs/ node scripts/verify-pages.mjs
//
// It serves the build with scripts/serve-pages.mjs, which behaves as GitHub
// Pages does, and asks for every page by the address a visitor would type or
// refresh, and for every file a page loads. Nothing is fetched from the
// network. `npm run check:pages` runs this and then the same in a browser.
//
// With the default base path ("/") it checks the same things at the root.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { BASE, DIST, Report, SITE_URL } from "./lib/common.mjs";
import { serve } from "./serve-pages.mjs";

const report = new Report("Static hosting");
// The detail says what went wrong, so it is printed only for a failure.
const check = (ok, what, detail = "") => report.check(ok, what, ok ? "" : detail);

if (!existsSync(join(DIST, "index.html"))) {
  check(false, "the site has been built", `${join(DIST, "index.html")} not found. Run: npm run build`);
  report.finish();
}

const decode = (text) => text.replaceAll("&amp;", "&").replaceAll("&#39;", "'").replaceAll("&quot;", '"');
const pages = [];
(function collect(folder, prefix) {
  for (const name of readdirSync(folder).sort()) {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) {
      if (name !== "assets") collect(path, `${prefix}${name}/`);
    } else if (name.endsWith(".html")) {
      const html = readFileSync(path, "utf8");
      pages.push({
        file: `${prefix}${name}`,
        // The address a visitor uses: no ".html", and a folder for an index.
        address: `${BASE}${prefix}${name.replace(/\.html$/, "")}`.replace(/(^|\/)index$/, "$1"),
        html,
        title: html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "",
        links: [...html.matchAll(/<a\s[^>]*?href="([^"]*)"/g)].map(([, href]) => decode(href)),
        resources: [...html.matchAll(/<(?:link|script|img|source)\s[^>]*?(?:href|src)="([^"]*)"/g)].map(([, href]) => decode(href)),
      });
    }
  }
})(DIST, "");
const notFoundPage = pages.find((page) => page.file === "404.html");
const real = pages.filter((page) => page !== notFoundPage);

const server = await serve();
const origin = `http://127.0.0.1:${server.address().port}`;
const get = (path) => fetch(`${origin}${path}`, { redirect: "manual" });

try {
  console.log(`  note  base path ${BASE}, ${real.length} pages, served from ${DIST}`);

  // The build itself was made for this base path.
  const home = real.find((page) => page.file === "index.html");
  const stylesheet = home.resources.find((href) => href.endsWith(".css")) ?? "";
  check(stylesheet.startsWith(`${BASE}assets/`), `the build was made for the base path ${BASE}`, `the home page loads ${stylesheet || "no stylesheet"}. Build with the same DOCS_BASE`);

  // Direct navigation and refresh: every page by its own address.
  const failed = [];
  for (const page of real) {
    for (const address of new Set([page.address, `${BASE}${page.file}`])) {
      const response = await get(address);
      const body = await response.text();
      if (response.status !== 200 || !body.includes(`<title>${page.title}</title>`)) failed.push(`${address} (${response.status})`);
    }
  }
  check(failed.length === 0, `all ${real.length} pages open at their own address, with and without ".html"`, failed.join(", "));

  // Everything a page loads is under the base path and is served.
  const resources = new Set();
  const outside = new Set();
  for (const page of pages) {
    for (const href of page.resources) {
      if (/^(https?:|data:)/.test(href)) continue;
      const path = new URL(href, `http://site${BASE}${page.file}`).pathname;
      if (path.startsWith(BASE)) resources.add(path);
      else outside.add(`${page.file}: ${href}`);
    }
  }
  const missing = [];
  for (const path of resources) {
    const response = await get(path);
    await response.arrayBuffer();
    if (response.status !== 200) missing.push(`${path} (${response.status})`);
  }
  check(outside.size === 0, "no page loads a file from outside the base path", [...outside].slice(0, 10).join("; "));
  check(missing.length === 0, `all ${resources.size} scripts, stylesheets and images the pages load are served`, missing.slice(0, 10).join(", "));

  // No link leaves the site by forgetting the base path.
  const escaping = new Set();
  for (const page of pages) {
    for (const href of page.links) {
      if (/^(https?:|mailto:|tel:|#)/.test(href)) continue;
      const path = new URL(href, `http://site${BASE}${page.file}`).pathname;
      if (!path.startsWith(BASE)) escaping.add(`${page.file}: ${href}`);
    }
  }
  check(escaping.size === 0, "every internal link stays under the base path", [...escaping].slice(0, 10).join("; "));

  // An address with no page: the not-found page, with the status 404.
  const unknown = await get(`${BASE}no-such-page`);
  const unknownBody = await unknown.text();
  check(Boolean(notFoundPage) && unknown.status === 404 && unknownBody === notFoundPage.html, "an unknown address gets the site's not-found page, with status 404", `status ${unknown.status}`);
  const deep = await get(`${BASE}guide/no-such-page/deeper`);
  check(deep.status === 404 && (await deep.text()) === notFoundPage?.html, "so does an unknown address two folders down");

  if (BASE !== "/") {
    const bare = await get(BASE.slice(0, -1));
    check(bare.status === 301 && bare.headers.get("location") === BASE, `${BASE.slice(0, -1)} redirects to ${BASE}`, `status ${bare.status}`);
    const root = await get("/guide/introduction");
    await root.arrayBuffer();
    check(root.status === 404, "the site answers only under its base path", `/guide/introduction gave ${root.status}`);
  }

  // The explorer's deep link is a query on a page, so the host serves the page.
  const explorer = await get(`${BASE}explorer?id=TZ-WRD-ARUSHA-ARUMERU-AKHERI`);
  await explorer.arrayBuffer();
  check(explorer.status === 200, "an explorer deep link opens the explorer page", `status ${explorer.status}`);

  // Canonical addresses and the sitemap, when the build was given its address.
  if (SITE_URL) {
    const expected = (page) => new URL(page.address.slice(BASE.length), SITE_URL).href;
    const wrong = real.filter((page) => !page.html.includes(`<link rel="canonical" href="${expected(page)}">`)).map((page) => page.file);
    check(wrong.length === 0, `every page names its canonical address under ${SITE_URL}`, wrong.join(", "));
    check(!notFoundPage.html.includes('rel="canonical"'), "the not-found page has no canonical address");

    const sitemapFile = join(DIST, "sitemap.xml");
    const sitemap = existsSync(sitemapFile) ? readFileSync(sitemapFile, "utf8") : "";
    const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => decode(loc)).sort();
    const wanted = real.map(expected).sort();
    check(JSON.stringify(listed) === JSON.stringify(wanted), `sitemap.xml lists exactly the ${real.length} pages, at their canonical addresses`, `listed ${listed.length}; first difference: ${listed.find((loc) => !wanted.includes(loc)) ?? wanted.find((loc) => !listed.includes(loc)) ?? "order"}`);
  } else {
    check(!existsSync(join(DIST, "sitemap.xml")) && !real.some((page) => page.html.includes('rel="canonical"')), "no public address was given, so no sitemap or canonical address was written");
  }
} finally {
  server.close();
}

report.finish();
