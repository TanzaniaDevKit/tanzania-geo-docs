// Builds the site for a base path and checks it as a static host would serve
// it. The site is not deployed; this shows that it could be.
//
//     npm run check:pages               build, links, static hosting, browser
//     npm run check:pages -- --no-browser
//
// It uses the base path and the address GitHub Pages would give a project site
// of this repository, and builds into its own folder so that the ordinary
// build in docs/.vitepress/dist is left alone.

import { spawnSync } from "node:child_process";
import { ROOT } from "./lib/common.mjs";

export const PAGES = {
  DOCS_BASE: "/tanzania-geo-docs/",
  DOCS_SITE_URL: "https://tanzaniadevkit.github.io/tanzania-geo-docs/",
  DOCS_OUT_DIR: ".vitepress/dist-pages",
};

const env = { ...process.env, ...PAGES };
const steps = [
  ["Build for GitHub Pages", "npx", ["vitepress", "build", "docs"]],
  ["Internal links", "node", ["scripts/verify-links.mjs"]],
  ["Static hosting", "node", ["scripts/verify-pages.mjs"]],
];
if (!process.argv.includes("--no-browser")) {
  steps.push(["In a browser", "npx", ["playwright", "test", "--config", "playwright.pages.config.mjs"]]);
}

for (const [title, command, args] of steps) {
  console.log(`\n---- ${title}: ${command} ${args.join(" ")}`);
  const result = spawnSync(command, args, { cwd: ROOT, env, stdio: "inherit" });
  if (result.status !== 0) {
    console.error(`\n${title} failed.`);
    process.exit(result.status ?? 1);
  }
}
console.log(`\nThe site works under ${PAGES.DOCS_BASE} as a static host serves it.`);
