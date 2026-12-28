// Runs every example the site shows against the real SDKs.
//
//     node scripts/verify-examples.mjs [--allow-skips]
//
// Each file under examples/ is a program. The site displays the parts between
// `#region` markers; the rest of the file checks that the results stated in
// those parts are what the SDK returns. A file that exits non-zero fails.
//
// It also checks that every snippet the pages import exists, so a renamed file
// or region cannot leave a page showing nothing.
//
// The SDKs are used from the sibling repositories (see scripts/lib/common.mjs):
// they are not on the package registries yet, so there is nowhere else to get them.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { REPOS, ROOT, Report, available, python, run, walk } from "./lib/common.mjs";

const report = new Report("Examples");
const examples = join(ROOT, "examples");

const first = (output) => output.trim().split("\n").slice(-12).join("\n      ");

function runAll(language, files, command, args = [], env = {}) {
  for (const file of files) {
    const result = run(command, [...args, file], { cwd: join(examples, language), env });
    report.check(result.code === 0, `${language}/${file}`, result.code === 0 ? "" : `\n      ${first(result.output)}`);
  }
}

// A Blade template is not a program: running it with php would only print it
// and prove nothing. laravel/forms.php renders it inside Laravel instead.
const programs = (language, extension) =>
  walk(join(examples, language), (name) => name.endsWith(extension) && !name.startsWith("_") && !name.endsWith(".blade.php"));

// ---- JavaScript: the copy of the SDK installed in this repository ----------
runAll("javascript", programs("javascript", "js"), process.execPath);

// ---- Python -----------------------------------------------------------------
if (run(python(), ["-c", "import tanzania_geo"]).code === 0) {
  runAll("python", programs("python", ".py"), python());
} else {
  report.skip("python", `tanzania_geo is not importable by ${python()}`);
}

// ---- PHP ----------------------------------------------------------------------
const phpAutoload = join(REPOS.php, "vendor", "autoload.php");
if (available("php") && existsSync(phpAutoload)) {
  runAll("php", programs("php", ".php"), "php", [], { TANZANIA_GEO_AUTOLOAD: phpAutoload });
} else {
  report.skip("php", "PHP or the PHP SDK's vendor folder is missing");
}

// ---- Laravel: inside an application made by Orchestra Testbench -----------
const laravelAutoload = join(REPOS.laravel, "vendor", "autoload.php");
if (available("php") && existsSync(laravelAutoload)) {
  runAll("laravel", programs("laravel", ".php"), "php", [], { TANZANIA_GEO_LARAVEL_AUTOLOAD: laravelAutoload });
  const forms = readFileSync(join(examples, "laravel", "forms.php"), "utf8");
  report.check(forms.includes("address-form.blade.php"), "laravel/address-form.blade.php is rendered and checked by laravel/forms.php");
} else {
  report.skip("laravel", "PHP or the Laravel package's vendor folder is missing");
}

// ---- Dart -----------------------------------------------------------------------
const packageConfig = join(REPOS.dart, ".dart_tool", "package_config.json");
if (available("dart") && existsSync(packageConfig)) {
  runAll("dart", programs("dart", ".dart"), "dart", [`--packages=${packageConfig}`]);
} else {
  report.skip("dart", "Dart or the Dart package's package_config.json is missing");
}

// ---- Flutter: analyse the widgets and run their tests ---------------------
if (available("flutter") && existsSync(REPOS.dart)) {
  const cwd = join(examples, "flutter");
  const get = run("flutter", ["pub", "get", "--offline"], { cwd });
  if (report.check(get.code === 0, "flutter pub get --offline", get.code === 0 ? "" : first(get.output))) {
    const analyze = run("flutter", ["analyze"], { cwd });
    report.check(analyze.code === 0, "flutter analyze", analyze.code === 0 ? "no issues" : `\n      ${first(analyze.output)}`);
    const test = run("flutter", ["test"], { cwd });
    const passed = /\+(\d+): All tests passed!/.exec(test.output);
    report.check(test.code === 0 && passed !== null, "flutter test", passed ? `${passed[1]} widget tests` : `\n      ${first(test.output)}`);
  }
} else {
  report.skip("flutter", "Flutter or the Dart package checkout is missing");
}

// ---- Every snippet a page imports exists -----------------------------------
const docs = join(ROOT, "docs");
const snippet = /^<<<\s+@\/([^\s#{[]+)(?:#([\w*-]+))?/gm;
let imports = 0;
const missing = [];
const used = new Set();
for (const page of walk(docs, (name) => name.endsWith(".md"))) {
  const text = readFileSync(join(docs, page), "utf8");
  for (const [, path, region] of text.matchAll(snippet)) {
    imports += 1;
    const file = join(docs, path);
    if (!existsSync(file)) {
      missing.push(`${page}: no file ${path}`);
      continue;
    }
    used.add(file);
    if (region) {
      const source = readFileSync(file, "utf8");
      const marker = new RegExp(`^\\s*(?://|#|\\{\\{--)\\s*#?region ${region}\\b`, "m");
      if (!marker.test(source)) missing.push(`${page}: no region "${region}" in ${path}`);
    }
  }
}
report.check(missing.length === 0, "every snippet a page imports exists", missing.length ? `\n      ${missing.join("\n      ")}` : `${imports} imports from ${used.size} files`);

report.finish({ allowSkips: process.argv.includes("--allow-skips") });
