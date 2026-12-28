// One example per operation of the API contract, shown in the API reference.
// Run by scripts/verify-examples.mjs.
import assert from "node:assert/strict";
import {
  AmbiguousNameError,
  getAllLocations,
  getChildren,
  getDatasetInfo,
  getDistrictById,
  getDistrictByName,
  getDistricts,
  getDistrictsByRegion,
  getLocationById,
  getLocationHierarchy,
  getParent,
  getRegionById,
  getRegionByName,
  getRegions,
  getWardById,
  getWardByName,
  getWards,
  getWardsByDistrict,
  getWardsByRegion,
  searchDistricts,
  searchKey,
  searchLocations,
  searchRegions,
  searchWards,
} from "tanzania-geo";

const names = (list) => list.map((location) => location.name);

{
  // #region get_regions
  const regions = getRegions();

  regions.length; // 31
  regions[0]; // { id: "TZ-REG-ARUSHA", name: "Arusha", level: "region", countryCode: "TZ", parentId: null }
  // #endregion get_regions
  assert.equal(regions.length, 31);
  assert.deepEqual(regions[0], {
    id: "TZ-REG-ARUSHA",
    name: "Arusha",
    level: "region",
    countryCode: "TZ",
    parentId: null,
  });
}

{
  // #region get_districts
  const districts = getDistricts();

  districts.length; // 154
  districts[0].name; // "Arumeru"
  // #endregion get_districts
  assert.equal(districts.length, 154);
  assert.equal(districts[0].name, "Arumeru");
}

{
  // #region get_wards
  const wards = getWards();

  wards.length; // 4080
  wards[0].id; // "TZ-WRD-SINGIDA-MANYONI-AGHONDI": name order, not grouped by district
  // #endregion get_wards
  assert.equal(wards.length, 4080);
  assert.equal(wards[0].id, "TZ-WRD-SINGIDA-MANYONI-AGHONDI");
}

{
  // #region get_all_locations
  const all = getAllLocations();

  all.length; // 4265
  all[0].level; // "region": the 31 regions come first
  all[31].level; // "district": then the 154 districts
  all[185].level; // "ward": then the 4,080 wards
  // #endregion get_all_locations
  assert.equal(all.length, 4265);
  assert.deepEqual([all[0].level, all[30].level, all[31].level, all[184].level, all[185].level], [
    "region",
    "region",
    "district",
    "district",
    "ward",
  ]);
}

{
  // #region get_districts_by_region
  const districts = getDistrictsByRegion("TZ-REG-ARUSHA");
  // Arumeru, Arusha, Karatu, Longido, Monduli, Ngorongoro

  getDistrictsByRegion("TZ-REG-NOWHERE"); // []
  // #endregion get_districts_by_region
  assert.deepEqual(names(districts), ["Arumeru", "Arusha", "Karatu", "Longido", "Monduli", "Ngorongoro"]);
  assert.deepEqual(getDistrictsByRegion("TZ-REG-NOWHERE"), []);
}

{
  // #region get_wards_by_district
  const wards = getWardsByDistrict("TZ-DIS-ARUSHA-ARUMERU");

  wards.length; // 53
  wards[0].name; // "Akheri"
  // #endregion get_wards_by_district
  assert.equal(wards.length, 53);
  assert.equal(wards[0].name, "Akheri");
}

{
  // #region get_wards_by_region
  const wards = getWardsByRegion("TZ-REG-ARUSHA");

  wards.length; // 158, from all six districts of Arusha
  // #endregion get_wards_by_region
  assert.equal(wards.length, 158);
  assert.equal(new Set(wards.map((w) => w.districtId)).size, 6);
}

{
  // #region get_children
  getChildren("TZ-REG-ARUSHA").length; // 6 districts
  getChildren("TZ-DIS-ARUSHA-ARUMERU").length; // 53 wards
  getChildren("TZ-WRD-ARUSHA-ARUMERU-AKHERI"); // []: a ward has no children
  // #endregion get_children
  assert.equal(getChildren("TZ-REG-ARUSHA").length, 6);
  assert.equal(getChildren("TZ-DIS-ARUSHA-ARUMERU").length, 53);
  assert.deepEqual(getChildren("TZ-WRD-ARUSHA-ARUMERU-AKHERI"), []);
}

{
  // #region get_region_by_id
  getRegionById("TZ-REG-ARUSHA")?.name; // "Arusha"
  getRegionById("tz-reg-arusha"); // null: identifiers are matched exactly
  getRegionById("TZ-DIS-ARUSHA-ARUMERU"); // null: that is a district
  // #endregion get_region_by_id
  assert.equal(getRegionById("TZ-REG-ARUSHA")?.name, "Arusha");
  assert.equal(getRegionById("tz-reg-arusha"), null);
  assert.equal(getRegionById("TZ-DIS-ARUSHA-ARUMERU"), null);
}

{
  // #region get_district_by_id
  const district = getDistrictById("TZ-DIS-ARUSHA-ARUMERU");

  district?.name; // "Arumeru"
  district?.regionId; // "TZ-REG-ARUSHA"
  // #endregion get_district_by_id
  assert.equal(district?.name, "Arumeru");
  assert.equal(district?.regionId, "TZ-REG-ARUSHA");
}

{
  // #region get_ward_by_id
  const ward = getWardById("TZ-WRD-ARUSHA-ARUMERU-AKHERI");

  ward?.name; // "Akheri"
  ward?.districtId; // "TZ-DIS-ARUSHA-ARUMERU"
  ward?.regionId; // "TZ-REG-ARUSHA"
  // #endregion get_ward_by_id
  assert.equal(ward?.name, "Akheri");
  assert.equal(ward?.districtId, "TZ-DIS-ARUSHA-ARUMERU");
  assert.equal(ward?.regionId, "TZ-REG-ARUSHA");
}

{
  // #region get_location_by_id
  getLocationById("TZ-REG-ARUSHA")?.level; // "region"
  getLocationById("TZ-DIS-ARUSHA-ARUMERU")?.level; // "district"
  getLocationById("not-an-id"); // null
  // #endregion get_location_by_id
  assert.equal(getLocationById("TZ-REG-ARUSHA")?.level, "region");
  assert.equal(getLocationById("TZ-DIS-ARUSHA-ARUMERU")?.level, "district");
  assert.equal(getLocationById("not-an-id"), null);
}

{
  // #region get_parent
  getParent("TZ-WRD-ARUSHA-ARUMERU-AKHERI")?.id; // "TZ-DIS-ARUSHA-ARUMERU"
  getParent("TZ-DIS-ARUSHA-ARUMERU")?.id; // "TZ-REG-ARUSHA"
  getParent("TZ-REG-ARUSHA"); // null: a region has no parent
  // #endregion get_parent
  assert.equal(getParent("TZ-WRD-ARUSHA-ARUMERU-AKHERI")?.id, "TZ-DIS-ARUSHA-ARUMERU");
  assert.equal(getParent("TZ-DIS-ARUSHA-ARUMERU")?.id, "TZ-REG-ARUSHA");
  assert.equal(getParent("TZ-REG-ARUSHA"), null);
}

{
  // #region get_location_hierarchy
  const path = getLocationHierarchy("TZ-WRD-ARUSHA-ARUMERU-AKHERI");
  // [region Arusha, district Arumeru, ward Akheri]

  path?.map((location) => location.name).reverse().join(", "); // "Akheri, Arumeru, Arusha"
  getLocationHierarchy("not-an-id"); // null
  // #endregion get_location_hierarchy
  assert.deepEqual(names(path), ["Arusha", "Arumeru", "Akheri"]);
  assert.equal(names(path).reverse().join(", "), "Akheri, Arumeru, Arusha");
  assert.equal(getLocationHierarchy("not-an-id"), null);
}

{
  // #region get_region_by_name
  getRegionByName("Dar es Salaam")?.id; // "TZ-REG-DAR-ES-SALAAM"
  getRegionByName("DAR-ES-SALAAM")?.id; // the same: case and punctuation are ignored
  getRegionByName("Atlantis"); // null
  // #endregion get_region_by_name
  assert.equal(getRegionByName("Dar es Salaam")?.id, "TZ-REG-DAR-ES-SALAAM");
  assert.equal(getRegionByName("DAR-ES-SALAAM")?.id, "TZ-REG-DAR-ES-SALAAM");
  assert.equal(getRegionByName("Atlantis"), null);
}

{
  // #region get_district_by_name
  getDistrictByName("hanang")?.name; // "Hanang'": the apostrophe is ignored
  getDistrictByName("Arusha", { within: "TZ-REG-ARUSHA" })?.id; // "TZ-DIS-ARUSHA-ARUSHA"
  getDistrictByName("Arusha", { within: "TZ-REG-TANGA" }); // null: Tanga has no such district
  // #endregion get_district_by_name
  assert.equal(getDistrictByName("hanang")?.name, "Hanang'");
  assert.equal(getDistrictByName("Arusha", { within: "TZ-REG-ARUSHA" })?.id, "TZ-DIS-ARUSHA-ARUSHA");
  assert.equal(getDistrictByName("Arusha", { within: "TZ-REG-TANGA" }), null);
}

{
  // #region get_ward_by_name
  getWardByName("Akheri")?.id; // "TZ-WRD-ARUSHA-ARUMERU-AKHERI": only one ward has this name

  try {
    getWardByName("Majengo");
  } catch (error) {
    if (!(error instanceof AmbiguousNameError)) throw error;
    error.matches.length; // 20 wards are named Majengo
  }

  getWardByName("Majengo", { within: "TZ-DIS-TANGA-TANGA" })?.id; // "TZ-WRD-TANGA-TANGA-MAJENGO"
  // #endregion get_ward_by_name
  assert.equal(getWardByName("Akheri")?.id, "TZ-WRD-ARUSHA-ARUMERU-AKHERI");
  assert.throws(
    () => getWardByName("Majengo"),
    (error) => error instanceof AmbiguousNameError && error.matches.length === 20,
  );
  assert.equal(getWardByName("Majengo", { within: "TZ-DIS-TANGA-TANGA" })?.id, "TZ-WRD-TANGA-TANGA-MAJENGO");
}

{
  // #region search_regions
  const regions = searchRegions("kusini");
  // Kusini Pemba, Kusini Unguja

  searchRegions("pemba"); // Kaskazini Pemba, Kusini Pemba: a later word matches too
  // #endregion search_regions
  assert.deepEqual(names(regions), ["Kusini Pemba", "Kusini Unguja"]);
  assert.deepEqual(names(searchRegions("pemba")), ["Kaskazini Pemba", "Kusini Pemba"]);
}

{
  // #region search_districts
  const districts = searchDistricts("mo");
  // Momba, Monduli, Morogoro, Moshi, then Bagamoyo, which only contains "mo"

  searchDistricts("mo", { within: "TZ-REG-KILIMANJARO" }); // Moshi
  // #endregion search_districts
  assert.deepEqual(names(districts), ["Momba", "Monduli", "Morogoro", "Moshi", "Bagamoyo"]);
  assert.deepEqual(names(searchDistricts("mo", { within: "TZ-REG-KILIMANJARO" })), ["Moshi"]);
}

{
  // #region search_wards
  const wards = searchWards("kino");
  // Kinole, Kinondoni

  searchWards("ma", { within: "TZ-REG-TANGA", limit: 10 }).length; // 10 of the 60 matches in Tanga
  searchWards("kariako", { fuzzy: true }); // Kariakoo: one letter is missing
  // #endregion search_wards
  assert.deepEqual(names(wards), ["Kinole", "Kinondoni"]);
  assert.equal(searchWards("ma", { within: "TZ-REG-TANGA" }).length, 60);
  assert.equal(searchWards("ma", { within: "TZ-REG-TANGA", limit: 10 }).length, 10);
  assert.deepEqual(names(searchWards("kariako", { fuzzy: true })), ["Kariakoo"]);
}

{
  // #region search_locations
  const results = searchLocations("moro");
  // region Morogoro, district Morogoro, ward Morotonga, ward Mchomoro

  searchLocations("morogro"); // []: no name contains this spelling
  searchLocations("morogro", { fuzzy: true }); // region Morogoro, district Morogoro
  searchLocations("ma", { limit: 8 }).length; // 8 of 729
  // #endregion search_locations
  assert.deepEqual(
    results.map((r) => `${r.level} ${r.name}`),
    ["region Morogoro", "district Morogoro", "ward Morotonga", "ward Mchomoro"],
  );
  assert.deepEqual(searchLocations("morogro"), []);
  assert.deepEqual(
    searchLocations("morogro", { fuzzy: true }).map((r) => `${r.level} ${r.name}`),
    ["region Morogoro", "district Morogoro"],
  );
  assert.equal(searchLocations("ma").length, 729);
  assert.equal(searchLocations("ma", { limit: 8 }).length, 8);
  assert.throws(() => searchLocations("ma", { limit: 0 }), RangeError);
}

{
  // #region get_dataset_info
  const info = getDatasetInfo();
  // {
  //   datasetVersion: "0.1.0",
  //   schemaVersion: "1.0.0",
  //   contractVersion: "1.0.0",
  //   countryCode: "TZ",
  //   recordCounts: { regions: 31, districts: 154, wards: 4080 }
  // }
  // #endregion get_dataset_info
  assert.deepEqual(info, {
    datasetVersion: "0.1.0",
    schemaVersion: "1.0.0",
    contractVersion: "1.0.0",
    countryCode: "TZ",
    recordCounts: { regions: 31, districts: 154, wards: 4080 },
  });
}

{
  // #region search_key
  searchKey("NG’APA"); // "ngapa"
  searchKey("Dar-es-Salaam"); // "dar es salaam"
  searchKey("Hanang'") === searchKey("hanang"); // true
  // #endregion search_key
  assert.equal(searchKey("NG’APA"), "ngapa");
  assert.equal(searchKey("Dar-es-Salaam"), "dar es salaam");
  assert.equal(searchKey("Hanang'"), searchKey("hanang"));
}

console.log("javascript/reference: ok");
