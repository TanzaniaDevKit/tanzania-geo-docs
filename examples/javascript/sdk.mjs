// Shown on the JavaScript SDK page. Run by scripts/verify-examples.mjs.
import assert from "node:assert/strict";
import {
  AmbiguousNameError,
  TanzaniaGeoError,
  getDatasetInfo,
  getLocationById,
  getRegionById,
  getRegions,
  getWardById,
  getWardByName,
  searchLocations,
  searchWards,
} from "tanzania-geo";

// #region narrowing
function describe(location) {
  switch (location.level) {
    case "region":
      return `${location.name} region`;
    case "district":
      return `${location.name} district, in ${getRegionById(location.regionId).name}`;
    case "ward":
      return `${location.name} ward, in ${getLocationById(location.districtId).name}`;
  }
}

describe(getLocationById("TZ-WRD-ARUSHA-ARUMERU-AKHERI"));
// 'Akheri ward, in Arumeru'
// #endregion narrowing
assert.equal(describe(getLocationById("TZ-WRD-ARUSHA-ARUMERU-AKHERI")), "Akheri ward, in Arumeru");
assert.equal(describe(getLocationById("TZ-DIS-ARUSHA-ARUMERU")), "Arumeru district, in Arusha");
assert.equal(describe(getLocationById("TZ-REG-ARUSHA")), "Arusha region");

{
  // #region records
  const ward = getWardById("TZ-WRD-ARUSHA-ARUMERU-AKHERI");

  Object.isFrozen(ward); // true: records cannot be changed

  JSON.stringify(ward);
  // '{"id":"TZ-WRD-ARUSHA-ARUMERU-AKHERI","name":"Akheri","level":"ward","countryCode":"TZ",
  //   "parentId":"TZ-DIS-ARUSHA-ARUMERU","districtId":"TZ-DIS-ARUSHA-ARUMERU","regionId":"TZ-REG-ARUSHA"}'

  // Every call returns a new array, so sorting one does not affect the next.
  const byNameDescending = getRegions().reverse();
  getRegions()[0].name; // still 'Arusha'
  // #endregion records
  assert.equal(Object.isFrozen(ward), true);
  assert.equal(
    JSON.stringify(ward),
    '{"id":"TZ-WRD-ARUSHA-ARUMERU-AKHERI","name":"Akheri","level":"ward","countryCode":"TZ","parentId":"TZ-DIS-ARUSHA-ARUMERU","districtId":"TZ-DIS-ARUSHA-ARUMERU","regionId":"TZ-REG-ARUSHA"}',
  );
  assert.equal(byNameDescending[0].name, "Tanga");
  assert.equal(getRegions()[0].name, "Arusha");
  assert.throws(() => {
    "use strict";
    ward.name = "x";
  }, TypeError);
}

{
  // #region options
  searchWards("ma", { within: "TZ-REG-TANGA", limit: 10 }); // 10 wards of Tanga region
  searchLocations("morogro", { fuzzy: true }); // the region Morogoro, then the district
  getWardByName("Majengo", { within: "TZ-DIS-TANGA-TANGA" }); // the Majengo in Tanga district
  // #endregion options
  assert.equal(searchWards("ma", { within: "TZ-REG-TANGA", limit: 10 }).length, 10);
  assert.ok(searchWards("ma", { within: "TZ-REG-TANGA" }).every((w) => w.regionId === "TZ-REG-TANGA"));
  assert.deepEqual(
    searchLocations("morogro", { fuzzy: true }).map((l) => l.id),
    ["TZ-REG-MOROGORO", "TZ-DIS-MOROGORO-MOROGORO"],
  );
  assert.equal(getWardByName("Majengo", { within: "TZ-DIS-TANGA-TANGA" }).id, "TZ-WRD-TANGA-TANGA-MAJENGO");
}

{
  const seen = [];
  // #region errors
  try {
    getWardByName("Majengo");
  } catch (error) {
    if (error instanceof AmbiguousNameError) {
      error.query; // 'Majengo'
      error.matches.length; // 20 wards, each with its districtId and regionId
      seen.push(error);
    } else {
      throw error;
    }
  }

  // limit must be an integer of 1 or more, even when the query is empty.
  assert.throws(() => searchWards("ma", { limit: 0 }), RangeError);
  assert.throws(() => searchWards("ma", { limit: 1.5 }), RangeError);
  assert.throws(() => searchWards("", { limit: 0 }), RangeError);

  // A value of the wrong type is a TypeError.
  assert.throws(() => getWardById(42), TypeError);
  // #endregion errors
  assert.equal(seen.length, 1);
}

{
  let error;
  try {
    getWardByName("Majengo");
  } catch (caught) {
    error = caught;
  }
  assert.ok(error instanceof AmbiguousNameError);
  assert.ok(error instanceof TanzaniaGeoError);
  assert.equal(error.query, "Majengo");
  assert.equal(error.matches.length, 20);
  assert.throws(() => searchWards("ma", { limit: 0 }), RangeError);
  assert.throws(() => searchWards("ma", { limit: 1.5 }), RangeError);
  assert.throws(() => searchWards("", { limit: 0 }), RangeError);
  assert.throws(() => getWardById(42), TypeError);
}

{
  // #region info
  const info = getDatasetInfo();

  info.datasetVersion; // '0.1.0'
  info.schemaVersion; // '1.0.0'
  info.contractVersion; // '1.0.0'
  info.recordCounts; // { regions: 31, districts: 154, wards: 4080 }
  // #endregion info
  assert.deepEqual(info, {
    datasetVersion: "0.1.0",
    schemaVersion: "1.0.0",
    contractVersion: "1.0.0",
    countryCode: "TZ",
    recordCounts: { regions: 31, districts: 154, wards: 4080 },
  });
}

console.log("javascript/sdk: ok");
