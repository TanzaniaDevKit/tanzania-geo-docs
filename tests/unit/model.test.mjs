// The explorer's logic, tested against the canonical dataset files.
//
//     node --test tests/unit/
//
// The explorer reads the JavaScript SDK. These tests compare what it shows
// with the canonical JSON files of tanzania-geo-data, read independently.

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "node:test";
import * as geo from "tanzania-geo";
import * as model from "../../docs/.vitepress/theme/explorer/model.ts";
import { REPOS } from "../../scripts/lib/common.mjs";
import { collect, methodNames } from "../../scripts/lib/sdk-signatures.mjs";

const dataDir = join(REPOS.data, "data", "generated");
const haveData = existsSync(join(dataDir, "wards.json"));
const canonical = (name) => JSON.parse(readFileSync(join(dataDir, `${name}.json`), "utf8"));
const skip = haveData ? false : "tanzania-geo-data is not checked out beside this repository";

describe("records", { skip }, () => {
  test("every record, in dataset form, equals its canonical record", () => {
    const expected = new Map(canonical("locations").map((record) => [record.id, record]));
    const all = geo.getAllLocations();
    assert.equal(all.length, expected.size);
    for (const location of all) {
      assert.deepEqual(model.canonicalRecord(location), expected.get(location.id));
      // Field order matters too: the JSON preview shows the dataset's own order.
      assert.deepEqual(Object.keys(model.canonicalRecord(location)), Object.keys(expected.get(location.id)));
    }
  });

  test("the two JSON previews are valid JSON for the same record", () => {
    const ward = geo.getWardById("TZ-WRD-ARUSHA-ARUMERU-AKHERI");
    assert.deepEqual(JSON.parse(model.canonicalJson(ward)), {
      id: "TZ-WRD-ARUSHA-ARUMERU-AKHERI",
      name: "Akheri",
      level: "ward",
      country_code: "TZ",
      parent_id: "TZ-DIS-ARUSHA-ARUMERU",
      district_id: "TZ-DIS-ARUSHA-ARUMERU",
      region_id: "TZ-REG-ARUSHA",
    });
    assert.deepEqual(JSON.parse(model.javascriptJson(ward)), { ...ward });
    assert.deepEqual(JSON.parse(model.canonicalJson(geo.getRegionById("TZ-REG-ARUSHA"))).parent_id, null);
  });
});

describe("hierarchy", { skip }, () => {
  test("the three columns show exactly the canonical children", () => {
    const districts = canonical("districts");
    const wards = canonical("wards");
    assert.equal(model.regionColumn("").length, 31);
    let shownDistricts = 0;
    let shownWards = 0;
    for (const region of model.regionColumn("")) {
      const column = model.districtColumn(region.id, "");
      assert.deepEqual(column.map((d) => d.id).sort(), districts.filter((d) => d.region_id === region.id).map((d) => d.id).sort());
      assert.equal(model.childCount(region), column.length);
      shownDistricts += column.length;
      for (const district of column) {
        const wardColumn = model.wardColumn(district.id, "");
        assert.deepEqual(wardColumn.map((w) => w.id).sort(), wards.filter((w) => w.district_id === district.id).map((w) => w.id).sort());
        assert.equal(model.childCount(district), wardColumn.length);
        shownWards += wardColumn.length;
      }
    }
    assert.equal(shownDistricts, 154);
    assert.equal(shownWards, 4080);
  });

  test("columns are empty until a parent is chosen", () => {
    assert.deepEqual(model.districtColumn(null, ""), []);
    assert.deepEqual(model.wardColumn(null, ""), []);
    assert.deepEqual(model.districtColumn("TZ-REG-NOWHERE", ""), []);
  });

  test("the path to every record names its real parents", () => {
    for (const ward of geo.getWards()) {
      const path = model.pathTo(ward.id);
      assert.equal(path.ward.id, ward.id);
      assert.equal(path.district.id, ward.districtId);
      assert.equal(path.region.id, ward.regionId);
    }
    assert.deepEqual(model.pathTo("TZ-DIS-ARUSHA-ARUMERU"), {
      region: geo.getRegionById("TZ-REG-ARUSHA"),
      district: geo.getDistrictById("TZ-DIS-ARUSHA-ARUMERU"),
      ward: null,
    });
    assert.deepEqual(model.pathTo(null), { region: null, district: null, ward: null });
    assert.deepEqual(model.pathTo("not-an-id"), { region: null, district: null, ward: null });
  });

  test("context, children and child level", () => {
    assert.equal(model.contextOf(geo.getWardById("TZ-WRD-ARUSHA-ARUMERU-AKHERI")), "Arumeru, Arusha");
    assert.equal(model.contextOf(geo.getDistrictById("TZ-DIS-ARUSHA-ARUMERU")), "Arusha");
    assert.equal(model.contextOf(geo.getRegionById("TZ-REG-ARUSHA")), "");
    assert.equal(model.childrenOf(geo.getRegionById("TZ-REG-ARUSHA")).length, 6);
    assert.equal(model.childrenOf(geo.getDistrictById("TZ-DIS-ARUSHA-ARUMERU")).length, 53);
    assert.deepEqual(model.childrenOf(geo.getWardById("TZ-WRD-ARUSHA-ARUMERU-AKHERI")), []);
    assert.equal(model.childCount(geo.getWardById("TZ-WRD-ARUSHA-ARUMERU-AKHERI")), 0);
    assert.deepEqual(["region", "district", "ward"].map(model.childLevel), ["district", "ward", null]);
  });

  test("locationById", () => {
    assert.equal(model.locationById("TZ-REG-ARUSHA").name, "Arusha");
    assert.equal(model.locationById("tz-reg-arusha"), null);
    assert.equal(model.locationById(null), null);
    assert.equal(model.locationById(""), null);
  });
});

describe("filters and search", () => {
  test("a column filter is the SDK's own search, inside the parent", () => {
    assert.deepEqual(model.regionColumn("pemba").map((r) => r.name), ["Kaskazini Pemba", "Kusini Pemba"]);
    assert.deepEqual(model.districtColumn("TZ-REG-KILIMANJARO", "mo").map((d) => d.name), ["Moshi"]);
    assert.deepEqual(model.wardColumn("TZ-DIS-ARUSHA-ARUMERU", "akh").map((w) => w.name), ["Akheri"]);
    assert.ok(model.wardColumn("TZ-DIS-ARUSHA-ARUMERU", "a").every((w) => w.districtId === "TZ-DIS-ARUSHA-ARUMERU"));
    assert.deepEqual(model.regionColumn("zzzz"), []);
  });

  test("a filter of spaces shows everything; one of punctuation shows nothing", () => {
    assert.equal(model.regionColumn("   ").length, 31);
    assert.deepEqual(model.regionColumn("'"), []);
    assert.deepEqual(model.districtColumn("TZ-REG-ARUSHA", "--"), []);
  });

  test("global search returns exactly what the contract's search operations return", () => {
    for (const query of ["Morogoro", "moro", "ma", "Majengo", "ng'apa", "", "   ", "zzzz"]) {
      for (const fuzzy of [false, true]) {
        assert.deepEqual(model.search(query, "all", fuzzy), geo.searchLocations(query, { fuzzy }));
        assert.deepEqual(model.search(query, "region", fuzzy), geo.searchRegions(query, { fuzzy }));
        assert.deepEqual(model.search(query, "district", fuzzy), geo.searchDistricts(query, { fuzzy }));
        assert.deepEqual(model.search(query, "ward", fuzzy), geo.searchWards(query, { fuzzy }));
      }
    }
    assert.deepEqual(model.search("Morogoro", "all", false).map((l) => l.id), ["TZ-REG-MOROGORO", "TZ-DIS-MOROGORO-MOROGORO"]);
    assert.equal(model.search("morogro", "all", false).length, 0);
    assert.equal(model.search("morogro", "all", true)[0].name, "Morogoro");
  });
});

describe("ambiguity", { skip }, () => {
  const report = (query, level = "all") => model.ambiguities(query, model.search(query, level, false));

  test("Majengo is reported as 20 wards", () => {
    assert.deepEqual(report("Majengo"), [{ level: "ward", total: 20, spellings: ["Majengo"] }]);
    assert.deepEqual(report("MAJENGO  "), [{ level: "ward", total: 20, spellings: ["Majengo"] }]);
  });

  test("the apostrophe pairs are reported with both spellings", () => {
    assert.deepEqual(report("ngapa").map((a) => [a.level, a.total, [...a.spellings].sort()]), [["ward", 2, ["Ng'apa", "Ngapa"]]]);
    assert.deepEqual(report("Kimang'a").map((a) => [a.level, a.total, [...a.spellings].sort()]), [["ward", 2, ["Kimang'a", "Kimanga"]]]);
  });

  test("a name shared across levels only is not an ambiguity", () => {
    // Morogoro is one region and one district: each by-name lookup finds one.
    assert.deepEqual(report("Morogoro"), []);
    assert.deepEqual(report("Akheri"), []);
    assert.deepEqual(report(""), []);
    assert.deepEqual(report("maj"), []);
  });

  test("the explorer reports an ambiguity exactly when the SDK's lookup raises one", () => {
    const wards = canonical("wards");
    const names = [...new Set(wards.map((w) => w.name))];
    let ambiguous = 0;
    for (const name of names) {
      let raised = null;
      try {
        geo.getWardByName(name);
      } catch (error) {
        if (!(error instanceof geo.AmbiguousNameError)) throw error;
        raised = error;
      }
      const reported = report(name, "ward");
      assert.equal(reported.length === 1, raised !== null, name);
      if (raised) {
        ambiguous += 1;
        assert.equal(reported[0].total, raised.matches.length, name);
      }
    }
    // 244 names repeat exactly; the four apostrophe spellings add four more
    // names that a lookup cannot resolve, making 246 distinct search keys.
    assert.equal(new Set(names.filter((name) => report(name, "ward").length).map((name) => geo.searchKey(name))).size, 246);
    assert.equal(names.filter((name) => wards.filter((w) => w.name === name).length > 1).length, 244);
    assert.equal(ambiguous, 248);
  });

  test("sameNameCount agrees with the canonical files", () => {
    const wards = canonical("wards");
    const byKey = new Map();
    for (const ward of wards) byKey.set(geo.searchKey(ward.name), (byKey.get(geo.searchKey(ward.name)) ?? 0) + 1);
    for (const ward of geo.getWards()) assert.equal(model.sameNameCount(ward), byKey.get(geo.searchKey(ward.name)));
    assert.equal(model.sameNameCount(geo.getWardById("TZ-WRD-TANGA-TANGA-MAJENGO")), 20);
    assert.equal(model.sameNameCount(geo.getWardById("TZ-WRD-LINDI-LINDI-NGAPA")), 2);
    assert.equal(model.sameNameCount(geo.getRegionById("TZ-REG-MOROGORO")), 1);
    assert.equal(model.sameNameCount(geo.getDistrictById("TZ-DIS-MOROGORO-MOROGORO")), 1);
    assert.equal(geo.getWards().filter((w) => model.sameNameCount(w) > 1).length, 574);
  });
});

describe("labels", () => {
  test("count", () => {
    assert.equal(model.count(1, "ward"), "1 ward");
    assert.equal(model.count(53, "ward"), "53 wards");
    assert.equal(model.count(4080, "ward"), "4,080 wards");
    assert.equal(model.count(0, "district"), "0 districts");
    assert.equal(model.count(31, "region"), "31 regions");
  });
});

describe("lookup snippets", () => {
  const samples = ["TZ-REG-ARUSHA", "TZ-DIS-ARUSHA-ARUMERU", "TZ-WRD-ARUSHA-ARUMERU-AKHERI"].map((id) => geo.getLocationById(id));

  test("one snippet per SDK, each naming the record's identifier", () => {
    for (const location of samples) {
      const snippets = model.lookupSnippets(location);
      assert.deepEqual(snippets.map((s) => s.label), ["JavaScript", "Python", "PHP", "Laravel", "Dart"]);
      for (const snippet of snippets) assert.ok(snippet.code.includes(location.id), snippet.label);
    }
  });

  test("the JavaScript snippet runs and returns the record", async () => {
    for (const location of samples) {
      const { code } = model.lookupSnippets(location)[0];
      const name = /const (\w+) =/.exec(code)[1];
      const module = await import(`data:text/javascript,${encodeURIComponent(code.replace('"tanzania-geo"', JSON.stringify(import.meta.resolve("tanzania-geo"))) + `\nexport default ${name};`)}`);
      assert.deepEqual(module.default, location);
    }
  });

  test("every method a snippet calls exists in that SDK, with one string parameter", (t) => {
    let signatures;
    try {
      signatures = collect();
    } catch (error) {
      t.skip(`the SDK toolchains are not all available: ${error.message}`);
      return;
    }
    for (const location of samples) {
      const names = methodNames(`get_${location.level}_by_id`);
      for (const snippet of model.lookupSnippets(location)) {
        const method = names[snippet.language];
        assert.ok(signatures[snippet.language][method], `${snippet.label} has ${method}`);
        assert.ok(new RegExp(`\\b${method}\\(["']${location.id}["']\\)`).test(snippet.code), `${snippet.label} snippet calls ${method}`);
        assert.equal(signatures[snippet.language][method].signature.split(",").length, 1, `${method} takes one parameter`);
      }
    }
  });
});
