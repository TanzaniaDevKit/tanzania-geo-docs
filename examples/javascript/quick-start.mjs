// Run by scripts/verify-examples.mjs. The site shows the part between the
// region markers; the assertions after it keep the comments true.
import assert from "node:assert/strict";

// #region quick-start
import {
  getRegions,
  getDistrictsByRegion,
  getWardsByDistrict,
  searchLocations,
} from "tanzania-geo";

const regions = getRegions();
// 31 regions in name order: Arusha, Dar es Salaam, Dodoma, ...

const districts = getDistrictsByRegion("TZ-REG-ARUSHA");
// Arumeru, Arusha, Karatu, Longido, Monduli, Ngorongoro

const wards = getWardsByDistrict("TZ-DIS-ARUSHA-ARUMERU");
// 53 wards in name order, starting with Akheri

const results = searchLocations("Morogoro");
// the region Morogoro, then the district Morogoro
// #endregion quick-start

assert.equal(regions.length, 31);
assert.deepEqual(
  regions.slice(0, 3).map((r) => r.name),
  ["Arusha", "Dar es Salaam", "Dodoma"],
);
assert.deepEqual(
  districts.map((d) => d.name),
  ["Arumeru", "Arusha", "Karatu", "Longido", "Monduli", "Ngorongoro"],
);
assert.equal(wards.length, 53);
assert.equal(wards[0].name, "Akheri");
assert.deepEqual(
  results.map((r) => r.id),
  ["TZ-REG-MOROGORO", "TZ-DIS-MOROGORO-MOROGORO"],
);

{
  // #region record
  const ward = wards[0];
  // {
  //   id: "TZ-WRD-ARUSHA-ARUMERU-AKHERI",
  //   name: "Akheri",
  //   level: "ward",
  //   countryCode: "TZ",
  //   parentId: "TZ-DIS-ARUSHA-ARUMERU",
  //   districtId: "TZ-DIS-ARUSHA-ARUMERU",
  //   regionId: "TZ-REG-ARUSHA"
  // }
  // #endregion record
  assert.deepEqual(ward, {
    id: "TZ-WRD-ARUSHA-ARUMERU-AKHERI",
    name: "Akheri",
    level: "ward",
    countryCode: "TZ",
    parentId: "TZ-DIS-ARUSHA-ARUMERU",
    districtId: "TZ-DIS-ARUSHA-ARUMERU",
    regionId: "TZ-REG-ARUSHA",
  });
}

console.log("javascript/quick-start: ok");
