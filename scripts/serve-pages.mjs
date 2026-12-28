// Serves the built site the way GitHub Pages serves a project site.
//
//     DOCS_BASE=/tanzania-geo-docs/ node scripts/serve-pages.mjs --port 4174
//
// `vitepress preview` is more forgiving than a static host, so it cannot show
// whether the site survives one. This server does only what GitHub Pages does:
//
//   - the site exists only under its base path; anything else is not found;
//   - /page is answered with page.html, and /folder/ with folder/index.html;
//   - /folder is redirected to /folder/ when the folder has an index.html;
//   - nothing is rewritten to the home page: an address with no file gets the
//     404 page and the status 404.
//
// It is a test tool. It listens on localhost only and serves only the build.

import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { BASE, DIST } from "./lib/common.mjs";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

const isFile = (path) => existsSync(path) && statSync(path).isFile();

/** What GitHub Pages would answer for a request path. */
export function answer(pathname, { dist = DIST, base = BASE } = {}) {
  const notFound = () => {
    const page = join(dist, "404.html");
    return { status: 404, file: isFile(page) ? page : null };
  };
  if (`${pathname}/` === base) return { status: 301, location: base };
  if (!pathname.startsWith(base)) return { status: 404, file: null };

  let relative;
  try {
    relative = decodeURIComponent(pathname.slice(base.length));
  } catch {
    return notFound();
  }
  const target = normalize(join(dist, relative));
  if (target !== dist && !target.startsWith(dist + sep)) return notFound();

  if (relative === "" || relative.endsWith("/")) {
    const index = join(target, "index.html");
    return isFile(index) ? { status: 200, file: index } : notFound();
  }
  if (isFile(target)) return { status: 200, file: target };
  if (isFile(`${target}.html`)) return { status: 200, file: `${target}.html` };
  if (isFile(join(target, "index.html"))) return { status: 301, location: `${pathname}/` };
  return notFound();
}

/** Starts the server and resolves with it once it is listening. */
export function serve({ port = 0, dist = DIST, base = BASE } = {}) {
  const server = createServer((request, response) => {
    const url = new URL(request.url, "http://localhost");
    const result = answer(url.pathname, { dist, base });
    if (result.status === 301) {
      response.writeHead(301, { location: `${result.location}${url.search}` });
      response.end();
      return;
    }
    if (!result.file) {
      response.writeHead(result.status, { "content-type": "text/plain; charset=utf-8" });
      response.end("Not found\n");
      return;
    }
    const body = readFileSync(result.file);
    response.writeHead(result.status, {
      "content-type": TYPES[extname(result.file)] ?? "application/octet-stream",
      "content-length": body.length,
    });
    response.end(request.method === "HEAD" ? undefined : body);
  });
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => resolve(server));
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const at = process.argv.indexOf("--port");
  const port = at === -1 ? 4174 : Number(process.argv[at + 1]);
  if (!isFile(join(DIST, "index.html"))) {
    console.error(`${join(DIST, "index.html")} not found. Build the site first.`);
    process.exit(1);
  }
  const server = await serve({ port });
  console.log(`Serving ${DIST} at http://localhost:${server.address().port}${BASE}`);
}
