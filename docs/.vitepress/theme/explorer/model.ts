/**
 * Everything the explorer knows about the data, as plain functions.
 *
 * Nothing here holds geographical data of its own. Every record, every
 * parent-child link and every search result comes from the `tanzania-geo`
 * JavaScript SDK, which embeds the canonical dataset and implements the
 * shared API contract. The explorer is therefore a view of the SDK, not a
 * second implementation: what a developer sees here is what the SDK returns.
 */

import {
  getChildren,
  getDistricts,
  getDistrictsByRegion,
  getLocationById,
  getLocationHierarchy,
  getRegions,
  getWards,
  getWardsByDistrict,
  searchDistricts,
  searchKey,
  searchLocations,
  searchRegions,
  searchWards,
} from "tanzania-geo";
import type { District, Level, Location, Region, Ward } from "tanzania-geo";

export type { District, Level, Location, Region, Ward };

export type LevelFilter = "all" | Level;

export const LEVELS: readonly Level[] = ["region", "district", "ward"];

export const LEVEL_LABEL: Record<Level, string> = {
  region: "Region",
  district: "District",
  ward: "Ward",
};

export const LEVEL_PLURAL: Record<Level, string> = {
  region: "regions",
  district: "districts",
  ward: "wards",
};

/** `1 ward`, `53 wards`, `4,080 wards`. */
export function count(n: number, level: Level): string {
  const noun = n === 1 ? LEVEL_LABEL[level].toLowerCase() : LEVEL_PLURAL[level];
  return `${n.toLocaleString("en-US")} ${noun}`;
}

/**
 * The record as the canonical dataset writes it: `snake_case` field names, in
 * the order of the dataset's JSON files. PHP's `json_encode`, Dart's
 * `toJson()` and Python's field names all use this form.
 */
export function canonicalRecord(location: Location): Record<string, string | null> {
  const record: Record<string, string | null> = {
    id: location.id,
    name: location.name,
    level: location.level,
    country_code: location.countryCode,
    parent_id: location.parentId,
  };
  if (location.level === "ward") record.district_id = location.districtId;
  if (location.level !== "region") record.region_id = location.regionId;
  return record;
}

export function canonicalJson(location: Location): string {
  return JSON.stringify(canonicalRecord(location), null, 2);
}

/** The record as the JavaScript SDK returns it (`camelCase`). */
export function javascriptJson(location: Location): string {
  return JSON.stringify(location, null, 2);
}

/** The region, district and ward on the path to a record; `null` where the path stops. */
export interface Path {
  region: Region | null;
  district: District | null;
  ward: Ward | null;
}

export function pathTo(id: string | null): Path {
  const path: Path = { region: null, district: null, ward: null };
  for (const location of (id && getLocationHierarchy(id)) || []) {
    if (location.level === "region") path.region = location;
    else if (location.level === "district") path.district = location;
    else path.ward = location;
  }
  return path;
}

/** `"Arumeru, Arusha"` for a ward; `"Arusha"` for a district; `""` for a region. */
export function contextOf(location: Location): string {
  const path = getLocationHierarchy(location.id) ?? [];
  return path
    .slice(0, -1)
    .reverse()
    .map((part) => part.name)
    .join(", ");
}

export function childrenOf(location: Location): Location[] {
  return getChildren(location.id);
}

/** The level one step down, or `null` for a ward. */
export function childLevel(level: Level): Level | null {
  return level === "region" ? "district" : level === "district" ? "ward" : null;
}

export function childCount(location: Location): number {
  if (location.level === "region") return getDistrictsByRegion(location.id).length;
  if (location.level === "district") return getWardsByDistrict(location.id).length;
  return 0;
}

/** One column of the browser, narrowed by its filter box with the SDK's own search. */
export function regionColumn(filter: string): Region[] {
  return searchKey(filter) ? searchRegions(filter) : filter.trim() ? [] : getRegions();
}

export function districtColumn(regionId: string | null, filter: string): District[] {
  if (!regionId) return [];
  if (searchKey(filter)) return searchDistricts(filter, { within: regionId });
  return filter.trim() ? [] : getDistrictsByRegion(regionId);
}

export function wardColumn(districtId: string | null, filter: string): Ward[] {
  if (!districtId) return [];
  if (searchKey(filter)) return searchWards(filter, { within: districtId });
  return filter.trim() ? [] : getWardsByDistrict(districtId);
}

/** The global search: the contract's `search_*` operations, unchanged. */
export function search(query: string, level: LevelFilter, fuzzy: boolean): Location[] {
  const options = { fuzzy };
  if (level === "region") return searchRegions(query, options);
  if (level === "district") return searchDistricts(query, options);
  if (level === "ward") return searchWards(query, options);
  return searchLocations(query, options);
}

/** A name that a by-name lookup could not resolve to one record. */
export interface Ambiguity {
  level: Level;
  /** How many records of this level share the name. */
  total: number;
  /** The distinct spellings involved, for example `Ngapa` and `Ng'apa`. */
  spellings: string[];
}

/**
 * Which levels have more than one record whose name equals the query, as a
 * by-name lookup compares names (by search key). These are the cases in which
 * `get_ward_by_name` and its siblings raise an ambiguous-name error.
 */
export function ambiguities(query: string, results: readonly Location[]): Ambiguity[] {
  const key = searchKey(query);
  if (!key) return [];
  const found: Ambiguity[] = [];
  for (const level of LEVELS) {
    const exact = results.filter((r) => r.level === level && searchKey(r.name) === key);
    if (exact.length > 1) {
      found.push({
        level,
        total: exact.length,
        spellings: [...new Set(exact.map((r) => r.name))],
      });
    }
  }
  return found;
}

let sharedNames: Map<string, number> | null = null;

/**
 * How many records of the same level have the same name as this one, counting
 * itself, compared as a by-name lookup compares them. 1 means the name is
 * unique at its level.
 */
export function sameNameCount(location: Location): number {
  if (!sharedNames) {
    sharedNames = new Map();
    for (const record of [...getRegions(), ...getDistricts(), ...getWards()]) {
      const key = `${record.level}:${searchKey(record.name)}`;
      sharedNames.set(key, (sharedNames.get(key) ?? 0) + 1);
    }
  }
  return sharedNames.get(`${location.level}:${searchKey(location.name)}`) ?? 1;
}

export interface Snippet {
  language: string;
  label: string;
  code: string;
}

/** How to fetch this record by identifier in each SDK. Method names are the SDKs' own. */
export function lookupSnippets(location: Location): Snippet[] {
  const { id, level } = location;
  const Level = LEVEL_LABEL[level];
  return [
    {
      language: "javascript",
      label: "JavaScript",
      code: `import { get${Level}ById } from "tanzania-geo";\n\nconst ${level} = get${Level}ById("${id}");`,
    },
    {
      language: "python",
      label: "Python",
      code: `from tanzania_geo import get_${level}_by_id\n\n${level} = get_${level}_by_id("${id}")`,
    },
    {
      language: "php",
      label: "PHP",
      code: `use TanzaniaDevKit\\TanzaniaGeo\\TanzaniaGeo;\n\n$${level} = TanzaniaGeo::get${Level}ById('${id}');`,
    },
    {
      language: "laravel",
      label: "Laravel",
      code: `use TanzaniaDevKit\\LaravelGeo\\Facades\\Geo;\n\n$${level} = Geo::${level}ById('${id}');`,
    },
    {
      language: "dart",
      label: "Dart",
      code: `import 'package:tanzania_geo/tanzania_geo.dart';\n\nfinal ${level} = TanzaniaGeo.get${Level}ById('${id}');`,
    },
  ];
}

export function locationById(id: string | null): Location | null {
  return id ? getLocationById(id) : null;
}
