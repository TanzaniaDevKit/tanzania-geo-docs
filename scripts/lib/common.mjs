// Shared by the scripts in this folder.

import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** The root of this repository. */
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");

/**
 * The folder that holds the sibling TanzaniaGeo repositories. By default the
 * parent of this repository; set TANZANIA_GEO_SDK_DIR to use another.
 */
export const SDK_DIR = resolve(process.env.TANZANIA_GEO_SDK_DIR ?? join(ROOT, ".."));

/**
 * The path the built site is served under. "/" for a local build; a
 * build for a host such as GitHub Pages sets DOCS_BASE, for example to
 * /tanzania-geo-docs/.
 */
export const BASE = `/${process.env.DOCS_BASE ?? "/"}/`.replace(/\/{2,}/g, "/");

/** The public address of the site, when the build was given one. */
export const SITE_URL = process.env.DOCS_SITE_URL ? process.env.DOCS_SITE_URL.replace(/\/*$/, "/") : null;

/** The built site: docs/.vitepress/dist unless DOCS_OUT_DIR names another folder. */
export const DIST = resolve(ROOT, "docs", process.env.DOCS_OUT_DIR ?? ".vitepress/dist");

export const REPOS = {
  data: join(SDK_DIR, "tanzania-geo-data"),
  javascript: join(SDK_DIR, "tanzania-geo-js"),
  python: join(SDK_DIR, "tanzania-geo-python"),
  php: join(SDK_DIR, "tanzania-geo-php"),
  laravel: join(SDK_DIR, "tanzania-geo-laravel"),
  dart: join(SDK_DIR, "tanzania-geo-dart"),
};

/** The Python that has the SDK installed: its repository's virtual environment. */
export function python() {
  const local = join(REPOS.python, ".venv", "bin", "python");
  return existsSync(local) ? local : "python3";
}

/** Runs a command and returns its exit code and combined output. Never throws. */
export function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: options.cwd ?? ROOT,
    env: { ...process.env, ...options.env },
    encoding: "utf8",
    timeout: options.timeout ?? 600_000,
    maxBuffer: 64 * 1024 * 1024,
  });
  const output = `${result.stdout ?? ""}${result.stderr ?? ""}`;
  if (result.error) return { code: 127, output: `${result.error.message}\n${output}` };
  return { code: result.status ?? 1, output };
}

/** Whether a program can be started at all. */
export function available(command) {
  return run(command, ["--version"], { timeout: 60_000 }).code === 0;
}

/** Every file under a folder, as paths relative to it, in a stable order. */
export function walk(folder, keep = () => true, prefix = "") {
  const found = [];
  for (const name of readdirSync(folder).sort()) {
    // Dependencies, caches and build output, including the GitHub Pages build
    // that scripts/check-pages.mjs writes to docs/.vitepress/dist-pages.
    if (name === "node_modules" || name === ".dart_tool" || name === "build" || name === "dist" || name === "dist-pages" || name === "cache") continue;
    const path = join(folder, name);
    const relative = prefix ? `${prefix}/${name}` : name;
    if (statSync(path).isDirectory()) found.push(...walk(path, keep, relative));
    else if (keep(relative)) found.push(relative);
  }
  return found;
}

/** Collects results and prints them the same way in every script. */
export class Report {
  constructor(title) {
    this.title = title;
    this.passed = 0;
    this.failed = 0;
    this.skipped = 0;
    console.log(`== ${title}`);
  }

  check(ok, what, detail = "") {
    if (ok) this.passed += 1;
    else this.failed += 1;
    console.log(`  ${ok ? "ok  " : "FAIL"}  ${what}${detail ? `: ${detail}` : ""}`);
    return ok;
  }

  skip(what, why) {
    this.skipped += 1;
    console.log(`  skip  ${what}: ${why}`);
  }

  /** Prints the totals and exits. A skip is a failure unless skips are allowed. */
  finish({ allowSkips = false } = {}) {
    console.log(`${this.title}: ${this.passed} passed, ${this.failed} failed, ${this.skipped} skipped`);
    const bad = this.failed > 0 || (this.skipped > 0 && !allowSkips);
    if (this.skipped > 0 && !allowSkips) {
      console.log("A skipped check is not a passed check. Pass --allow-skips to accept it.");
    }
    process.exit(bad ? 1 : 0);
  }
}
