// Reads the public method signatures out of the five SDKs themselves, so the
// API reference never states a signature that somebody typed from memory.
//
//   JavaScript  the published type declarations (dist/index.d.ts)
//   Python      inspect.signature on the installed package
//   PHP         reflection on the TanzaniaGeo class
//   Laravel     reflection on GeoService, cross-checked against the facade
//   Dart        the source of the TanzaniaGeo class
//
// Every function returns { methodName: { signature, params: [names] } }.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { REPOS, ROOT, python, run } from "./common.mjs";

function fail(sdk, output) {
  throw new Error(`Could not read the ${sdk} SDK's signatures:\n${output}`);
}

export function javascript() {
  // The copy installed in this repository: the one the explorer runs on.
  const text = readFileSync(join(ROOT, "node_modules", "tanzania-geo", "dist", "index.d.ts"), "utf8");
  const found = {};
  for (const [, name, params, returns] of text.matchAll(/^export declare function (\w+)\(([^)]*)\): (.+);$/gm)) {
    found[name] = {
      signature: `${name}(${params}): ${returns}`,
      params: params ? params.split(",").map((p) => p.trim().split(/[?:]/)[0]) : [],
    };
  }
  return found;
}

const PYTHON = String.raw`
import inspect, json
import tanzania_geo

def text(annotation):
    return annotation if isinstance(annotation, str) else getattr(annotation, "__name__", str(annotation))

found = {}
for name in tanzania_geo.__all__:
    function = getattr(tanzania_geo, name)
    if not inspect.isfunction(function):
        continue
    signature = inspect.signature(function)
    parts, keyword_only = [], False
    for parameter in signature.parameters.values():
        if parameter.kind is parameter.KEYWORD_ONLY and not keyword_only:
            parts.append("*")
            keyword_only = True
        part = f"{parameter.name}: {text(parameter.annotation)}"
        if parameter.default is not parameter.empty:
            part += f" = {parameter.default!r}"
        parts.append(part)
    found[name] = {
        "signature": f"{name}({', '.join(parts)}) -> {text(signature.return_annotation)}",
        "params": list(signature.parameters),
    }
print(json.dumps(found))
`;

export function pythonSdk() {
  const result = run(python(), ["-c", PYTHON]);
  if (result.code !== 0) fail("Python", result.output);
  return JSON.parse(result.output);
}

const PHP = String.raw`
require $argv[1];
$class = new ReflectionClass($argv[2]);
$static = $argv[3] === 'static';
$short = static fn (string $type): string => preg_replace('/(?:[A-Za-z_]+\\\\)+/', '', $type);
$found = [];
foreach ($class->getMethods(ReflectionMethod::IS_PUBLIC) as $method) {
    if ($method->isConstructor() || $method->isStatic() !== $static || $method->class !== $class->name) {
        continue;
    }
    $parts = [];
    foreach ($method->getParameters() as $parameter) {
        $part = $short((string) $parameter->getType()) . ' $' . $parameter->getName();
        if ($parameter->isDefaultValueAvailable()) {
            $part .= ' = ' . strtolower(var_export($parameter->getDefaultValue(), true));
        }
        $parts[] = $part;
    }
    // A list is declared "array" in PHP; the docblock says what it holds.
    $returns = $short((string) $method->getReturnType());
    if (preg_match('/@return\s+(\S+)/', (string) $method->getDocComment(), $match)) {
        $returns = $short($match[1]);
    }
    $found[$method->getName()] = [
        'signature' => $method->getName() . '(' . implode(', ', $parts) . '): ' . $returns,
        'params' => array_map(static fn ($p) => $p->getName(), $method->getParameters()),
    ];
}
echo json_encode($found);
`;

function reflect(sdk, autoload, className, kind) {
  const result = run("php", ["-r", PHP, autoload, className, kind]);
  if (result.code !== 0) fail(sdk, result.output);
  return JSON.parse(result.output);
}

export function php() {
  return reflect("PHP", join(REPOS.php, "vendor", "autoload.php"), "TanzaniaDevKit\\TanzaniaGeo\\TanzaniaGeo", "static");
}

export function laravel() {
  const found = reflect(
    "Laravel",
    join(REPOS.laravel, "vendor", "autoload.php"),
    "TanzaniaDevKit\\LaravelGeo\\GeoService",
    "instance",
  );
  // The facade documents each method it forwards. It must list the same ones.
  const facade = readFileSync(join(REPOS.laravel, "src", "Facades", "Geo.php"), "utf8");
  const documented = new Set([...facade.matchAll(/@method static \S+ (\w+)\(/g)].map((m) => m[1]));
  const service = new Set(Object.keys(found));
  const difference = [...service].filter((m) => !documented.has(m)).concat([...documented].filter((m) => !service.has(m)));
  if (difference.length) fail("Laravel", `GeoService and the Geo facade disagree about: ${difference.join(", ")}`);
  return found;
}

export function dart() {
  const text = readFileSync(join(REPOS.dart, "lib", "src", "tanzania_geo.dart"), "utf8");
  const found = {};
  for (const [, returns, name, raw] of text.matchAll(/^ {2}static ([\w<>?, ]+?) (\w+)\(([^)]*)\)/gm)) {
    const params = raw
      .replace(/\s+/g, " ")
      .replace(/,\s*}/g, " }")
      .replace(/,\s*$/, "")
      .replace(/{\s+/g, "{")
      .replace(/\s+}/g, "}")
      .trim();
    const names = [...params.matchAll(/(\w+)(?:\s*=\s*[^,}]+)?\s*(?:,|}|$)/g)].map((m) => m[1]);
    found[name] = { signature: `${name}(${params}) → ${returns}`, params: names };
  }
  return found;
}

/** Signatures of all five SDKs. Needs the sibling repositories and their toolchains. */
export function collect() {
  return { javascript: javascript(), python: pythonSdk(), php: php(), laravel: laravel(), dart: dart() };
}

const camel = (operation) => operation.replace(/_(\w)/g, (_, letter) => letter.toUpperCase());

/** The method that implements a contract operation in each SDK. */
export function methodNames(operation) {
  const name = camel(operation);
  return {
    javascript: name,
    python: operation,
    php: name,
    // The Laravel package drops the leading "get": getWardById is wardById.
    laravel: name.startsWith("get") ? name[3].toLowerCase() + name.slice(4) : name,
    dart: name,
  };
}
