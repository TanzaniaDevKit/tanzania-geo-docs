import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const dist = join(ROOT, "docs", ".vitepress", "dist");

/** Every page of the built site, as the path a visitor would open. */
export function sitePaths() {
  const found = [];
  (function collect(folder, prefix) {
    for (const name of readdirSync(folder).sort()) {
      const path = join(folder, name);
      if (statSync(path).isDirectory()) {
        if (name !== "assets") collect(path, `${prefix}${name}/`);
      } else if (name.endsWith(".html") && name !== "404.html") {
        found.push(`/${prefix}${name.replace(/\.html$/, "")}`.replace(/\/index$/, "/"));
      }
    }
  })(dist, "");
  return found;
}

/** The canonical dataset, read independently of the site. */
export function canonical(name) {
  const folder = process.env.TANZANIA_GEO_SDK_DIR ?? join(ROOT, "..");
  return JSON.parse(readFileSync(join(folder, "tanzania-geo-data", "data", "generated", `${name}.json`), "utf8"));
}

/** Collects what goes wrong in a page while a test uses it. */
export function watch(page) {
  const problems = [];
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(`console: ${message.text()}`);
  });
  page.on("pageerror", (error) => problems.push(`error: ${error.message}`));
  page.on("requestfailed", (request) => problems.push(`failed: ${request.url()}`));
  page.on("response", (response) => {
    if (response.status() >= 400) problems.push(`${response.status()}: ${response.url()}`);
  });
  return problems;
}

/** Opens the explorer and waits until it is interactive. */
export async function openExplorer(page, search = "") {
  await page.goto(`/explorer${search}`);
  await page.locator(".tg-explorer").waitFor();
  await page.locator(".tg-body").waitFor();
  // The page is server-rendered; wait until the scripts that make it
  // interactive have loaded.
  await page.waitForLoadState("networkidle");
}

export const list = (page, label) => page.getByRole("listbox", { name: label, exact: true });
export const row = (page, label, name) => list(page, label).locator(".tg-row", { has: page.locator(".tg-row-name", { hasText: new RegExp(`^${name}$`) }) });
export const field = (page, name) => page.locator(`.tg-details [data-field="${name}"]`);
