// The recipes shown in the guide, as running code.
// Run by scripts/verify-examples.mjs.
import assert from "node:assert/strict";
import {
  getDistrictsByRegion,
  getLocationById,
  getLocationHierarchy,
  getRegions,
  getWardById,
  getWardsByDistrict,
  searchLocations,
} from "tanzania-geo";

// ---- A stand-in for the browser, so the dropdown code below can run here. ----
class Option {
  constructor(text, value) {
    this.text = text;
    this.value = value;
  }
}
class Select {
  options = [];
  value = "";
  listeners = [];
  replaceChildren(...options) {
    this.options = options;
    this.value = "";
  }
  addEventListener(type, listener) {
    this.listeners.push(listener);
  }
  choose(value) {
    this.value = value;
    for (const listener of this.listeners) listener();
  }
}
const selects = { "#region": new Select(), "#district": new Select(), "#ward": new Select() };
const document = { querySelector: (selector) => selects[selector] };

// #region dropdowns
const regionSelect = document.querySelector("#region");
const districtSelect = document.querySelector("#district");
const wardSelect = document.querySelector("#ward");

function fill(select, placeholder, locations) {
  select.replaceChildren(
    new Option(placeholder, ""),
    ...locations.map((location) => new Option(location.name, location.id)),
  );
}

// 1. Regions: filled once.
fill(regionSelect, "Choose a region", getRegions());

// 2. Districts: refilled whenever the region changes.
regionSelect.addEventListener("change", () => {
  fill(districtSelect, "Choose a district", getDistrictsByRegion(regionSelect.value));
  fill(wardSelect, "Choose a ward", []);
});

// 3. Wards: refilled whenever the district changes.
districtSelect.addEventListener("change", () => {
  fill(wardSelect, "Choose a ward", getWardsByDistrict(districtSelect.value));
});
// #endregion dropdowns

assert.equal(selects["#region"].options.length, 32);
assert.deepEqual({ ...selects["#region"].options[1] }, { text: "Arusha", value: "TZ-REG-ARUSHA" });
selects["#region"].choose("TZ-REG-ARUSHA");
assert.deepEqual(
  selects["#district"].options.map((o) => o.text),
  ["Choose a district", "Arumeru", "Arusha", "Karatu", "Longido", "Monduli", "Ngorongoro"],
);
assert.equal(selects["#ward"].options.length, 1);
selects["#district"].choose("TZ-DIS-ARUSHA-ARUMERU");
assert.equal(selects["#ward"].options.length, 54);
// Back to "Choose a region": the value is "", which is not an identifier.
selects["#region"].choose("");
assert.equal(selects["#district"].options.length, 1);

{
  // #region region-options
  const regionOptions = getRegions().map((region) => ({
    value: region.id,
    label: region.name,
  }));
  // [{ value: "TZ-REG-ARUSHA", label: "Arusha" }, ... 31 in all]
  // #endregion region-options
  assert.equal(regionOptions.length, 31);
  assert.deepEqual(regionOptions[0], { value: "TZ-REG-ARUSHA", label: "Arusha" });
}

{
  // #region district-options
  function districtOptions(regionId) {
    return getDistrictsByRegion(regionId).map((district) => ({
      value: district.id,
      label: district.name,
    }));
  }

  districtOptions("TZ-REG-ARUSHA").length; // 6
  districtOptions(""); // []: nothing selected yet, and no special case needed
  // #endregion district-options
  assert.equal(districtOptions("TZ-REG-ARUSHA").length, 6);
  assert.deepEqual(districtOptions(""), []);
}

{
  // #region ward-options
  function wardOptions(districtId) {
    return getWardsByDistrict(districtId).map((ward) => ({
      value: ward.id,
      label: ward.name,
    }));
  }

  wardOptions("TZ-DIS-ARUSHA-ARUMERU").length; // 53
  // #endregion ward-options
  assert.equal(wardOptions("TZ-DIS-ARUSHA-ARUMERU").length, 53);
}

{
  // #region validate-id
  // Is this an identifier in the dataset at all?
  function isLocationId(value) {
    return typeof value === "string" && getLocationById(value) !== null;
  }

  // Do the three identifiers a form sent belong together?
  function isValidAddress({ regionId, districtId, wardId }) {
    const ward = typeof wardId === "string" ? getWardById(wardId) : null;
    return ward !== null && ward.districtId === districtId && ward.regionId === regionId;
  }

  isLocationId("TZ-REG-ARUSHA"); // true
  isLocationId("Arusha"); // false: that is a name, not an identifier

  isValidAddress({
    regionId: "TZ-REG-ARUSHA",
    districtId: "TZ-DIS-ARUSHA-ARUMERU",
    wardId: "TZ-WRD-ARUSHA-ARUMERU-AKHERI",
  }); // true

  isValidAddress({
    regionId: "TZ-REG-TANGA", // not the region this ward is in
    districtId: "TZ-DIS-ARUSHA-ARUMERU",
    wardId: "TZ-WRD-ARUSHA-ARUMERU-AKHERI",
  }); // false
  // #endregion validate-id
  assert.equal(isLocationId("TZ-REG-ARUSHA"), true);
  assert.equal(isLocationId("Arusha"), false);
  assert.equal(isLocationId(42), false);
  assert.equal(
    isValidAddress({
      regionId: "TZ-REG-ARUSHA",
      districtId: "TZ-DIS-ARUSHA-ARUMERU",
      wardId: "TZ-WRD-ARUSHA-ARUMERU-AKHERI",
    }),
    true,
  );
  assert.equal(
    isValidAddress({
      regionId: "TZ-REG-TANGA",
      districtId: "TZ-DIS-ARUSHA-ARUMERU",
      wardId: "TZ-WRD-ARUSHA-ARUMERU-AKHERI",
    }),
    false,
  );
  assert.equal(isValidAddress({ regionId: "a", districtId: "b", wardId: undefined }), false);
}

{
  // #region search
  function suggest(text) {
    return searchLocations(text, { limit: 8, fuzzy: true }).map((location) => ({
      id: location.id,
      label: getLocationHierarchy(location.id)
        .map((part) => part.name)
        .reverse()
        .join(", "),
    }));
  }

  suggest("kariako");
  // [{ id: "TZ-WRD-DAR-ES-SALAAM-ILALA-KARIAKOO", label: "Kariakoo, Ilala, Dar es Salaam" }]
  // #endregion search
  assert.deepEqual(suggest("kariako"), [
    { id: "TZ-WRD-DAR-ES-SALAAM-ILALA-KARIAKOO", label: "Kariakoo, Ilala, Dar es Salaam" },
  ]);
  assert.equal(suggest("ma").length, 8);
  assert.deepEqual(suggest(""), []);
}

{
  // #region districts-in-region
  const districts = getDistrictsByRegion("TZ-REG-DAR-ES-SALAAM");

  districts.map((district) => district.name);
  // ["Ilala", "Kigamboni", "Kinondoni", "Temeke", "Ubungo"]
  // #endregion districts-in-region
  assert.deepEqual(
    districts.map((district) => district.name),
    ["Ilala", "Kigamboni", "Kinondoni", "Temeke", "Ubungo"],
  );
}

{
  // #region wards-in-district
  const wards = getWardsByDistrict("TZ-DIS-DAR-ES-SALAAM-ILALA");

  wards.length; // 36
  wards.some((ward) => ward.name === "Kariakoo"); // true
  // #endregion wards-in-district
  assert.equal(wards.length, 36);
  assert.equal(
    wards.some((ward) => ward.name === "Kariakoo"),
    true,
  );
}

{
  // #region display-stored
  // Your database holds only the ward's identifier.
  const order = { wardId: "TZ-WRD-ARUSHA-ARUMERU-AKHERI" };

  const path = getLocationHierarchy(order.wardId);
  const address = path
    ? path
        .map((location) => location.name)
        .reverse()
        .join(", ")
    : "Unknown location";
  // "Akheri, Arumeru, Arusha"
  // #endregion display-stored
  assert.equal(address, "Akheri, Arumeru, Arusha");
}

console.log("javascript/recipes: ok");
