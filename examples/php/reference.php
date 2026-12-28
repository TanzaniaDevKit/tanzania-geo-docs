<?php

// One example per operation of the API contract, shown in the API reference.
// Run by scripts/verify-examples.mjs.

declare(strict_types=1);

require __DIR__ . '/_support.php';

use TanzaniaDevKit\TanzaniaGeo\Exception\AmbiguousNameException;
use TanzaniaDevKit\TanzaniaGeo\TanzaniaGeo;

// #region get_regions
$regions = TanzaniaGeo::getRegions();

count($regions);       // 31
$regions[0]->id;       // 'TZ-REG-ARUSHA'
$regions[0]->name;     // 'Arusha'
$regions[0]->parentId; // null
// #endregion get_regions
same(count($regions), 31);
same([$regions[0]->id, $regions[0]->name, $regions[0]->parentId], ['TZ-REG-ARUSHA', 'Arusha', null]);

// #region get_districts
$districts = TanzaniaGeo::getDistricts();

count($districts);    // 154
$districts[0]->name;  // 'Arumeru'
// #endregion get_districts
same(count($districts), 154);
same($districts[0]->name, 'Arumeru');

// #region get_wards
$wards = TanzaniaGeo::getWards();

count($wards);   // 4080
$wards[0]->id;   // 'TZ-WRD-SINGIDA-MANYONI-AGHONDI': name order, not grouped by district
// #endregion get_wards
same(count($wards), 4080);
same($wards[0]->id, 'TZ-WRD-SINGIDA-MANYONI-AGHONDI');

// #region get_all_locations
$all = TanzaniaGeo::getAllLocations();

count($all);         // 4265
$all[0]->level;      // 'region': the 31 regions come first
$all[31]->level;     // 'district': then the 154 districts
$all[185]->level;    // 'ward': then the 4,080 wards
// #endregion get_all_locations
same(count($all), 4265);
same(
    [$all[0]->level, $all[30]->level, $all[31]->level, $all[184]->level, $all[185]->level],
    ['region', 'region', 'district', 'district', 'ward'],
);

// #region get_districts_by_region
$districts = TanzaniaGeo::getDistrictsByRegion('TZ-REG-ARUSHA');
// Arumeru, Arusha, Karatu, Longido, Monduli, Ngorongoro

TanzaniaGeo::getDistrictsByRegion('TZ-REG-NOWHERE');  // []
// #endregion get_districts_by_region
same(names($districts), ['Arumeru', 'Arusha', 'Karatu', 'Longido', 'Monduli', 'Ngorongoro']);
same(TanzaniaGeo::getDistrictsByRegion('TZ-REG-NOWHERE'), []);

// #region get_wards_by_district
$wards = TanzaniaGeo::getWardsByDistrict('TZ-DIS-ARUSHA-ARUMERU');

count($wards);     // 53
$wards[0]->name;   // 'Akheri'
// #endregion get_wards_by_district
same(count($wards), 53);
same($wards[0]->name, 'Akheri');

// #region get_wards_by_region
$wards = TanzaniaGeo::getWardsByRegion('TZ-REG-ARUSHA');

count($wards);  // 158, from all six districts of Arusha
// #endregion get_wards_by_region
same(count($wards), 158);
same(count(array_unique(array_map(static fn ($w) => $w->districtId, $wards))), 6);

// #region get_children
count(TanzaniaGeo::getChildren('TZ-REG-ARUSHA'));           // 6 districts
count(TanzaniaGeo::getChildren('TZ-DIS-ARUSHA-ARUMERU'));   // 53 wards
TanzaniaGeo::getChildren('TZ-WRD-ARUSHA-ARUMERU-AKHERI');   // []: a ward has no children
// #endregion get_children
same(count(TanzaniaGeo::getChildren('TZ-REG-ARUSHA')), 6);
same(count(TanzaniaGeo::getChildren('TZ-DIS-ARUSHA-ARUMERU')), 53);
same(TanzaniaGeo::getChildren('TZ-WRD-ARUSHA-ARUMERU-AKHERI'), []);

// #region get_region_by_id
TanzaniaGeo::getRegionById('TZ-REG-ARUSHA')?->name;     // 'Arusha'
TanzaniaGeo::getRegionById('tz-reg-arusha');            // null: identifiers are matched exactly
TanzaniaGeo::getRegionById('TZ-DIS-ARUSHA-ARUMERU');    // null: that is a district
// #endregion get_region_by_id
same(TanzaniaGeo::getRegionById('TZ-REG-ARUSHA')?->name, 'Arusha');
same(TanzaniaGeo::getRegionById('tz-reg-arusha'), null);
same(TanzaniaGeo::getRegionById('TZ-DIS-ARUSHA-ARUMERU'), null);

// #region get_district_by_id
$district = TanzaniaGeo::getDistrictById('TZ-DIS-ARUSHA-ARUMERU');

$district?->name;      // 'Arumeru'
$district?->regionId;  // 'TZ-REG-ARUSHA'
// #endregion get_district_by_id
same([$district?->name, $district?->regionId], ['Arumeru', 'TZ-REG-ARUSHA']);

// #region get_ward_by_id
$ward = TanzaniaGeo::getWardById('TZ-WRD-ARUSHA-ARUMERU-AKHERI');

$ward?->name;        // 'Akheri'
$ward?->districtId;  // 'TZ-DIS-ARUSHA-ARUMERU'
$ward?->regionId;    // 'TZ-REG-ARUSHA'
// #endregion get_ward_by_id
same([$ward?->name, $ward?->districtId, $ward?->regionId], ['Akheri', 'TZ-DIS-ARUSHA-ARUMERU', 'TZ-REG-ARUSHA']);

// #region get_location_by_id
TanzaniaGeo::getLocationById('TZ-REG-ARUSHA')?->level;          // 'region'
TanzaniaGeo::getLocationById('TZ-DIS-ARUSHA-ARUMERU')?->level;  // 'district'
TanzaniaGeo::getLocationById('not-an-id');                      // null
// #endregion get_location_by_id
same(TanzaniaGeo::getLocationById('TZ-REG-ARUSHA')?->level, 'region');
same(TanzaniaGeo::getLocationById('TZ-DIS-ARUSHA-ARUMERU')?->level, 'district');
same(TanzaniaGeo::getLocationById('not-an-id'), null);

// #region get_parent
TanzaniaGeo::getParent('TZ-WRD-ARUSHA-ARUMERU-AKHERI')?->id;  // 'TZ-DIS-ARUSHA-ARUMERU'
TanzaniaGeo::getParent('TZ-DIS-ARUSHA-ARUMERU')?->id;         // 'TZ-REG-ARUSHA'
TanzaniaGeo::getParent('TZ-REG-ARUSHA');                      // null: a region has no parent
// #endregion get_parent
same(TanzaniaGeo::getParent('TZ-WRD-ARUSHA-ARUMERU-AKHERI')?->id, 'TZ-DIS-ARUSHA-ARUMERU');
same(TanzaniaGeo::getParent('TZ-DIS-ARUSHA-ARUMERU')?->id, 'TZ-REG-ARUSHA');
same(TanzaniaGeo::getParent('TZ-REG-ARUSHA'), null);

// #region get_location_hierarchy
$path = TanzaniaGeo::getLocationHierarchy('TZ-WRD-ARUSHA-ARUMERU-AKHERI') ?? [];
// [region Arusha, district Arumeru, ward Akheri]

implode(', ', array_map(static fn ($location) => $location->name, array_reverse($path)));
// 'Akheri, Arumeru, Arusha'

TanzaniaGeo::getLocationHierarchy('not-an-id');  // null
// #endregion get_location_hierarchy
same(names($path), ['Arusha', 'Arumeru', 'Akheri']);
same(implode(', ', array_map(static fn ($location) => $location->name, array_reverse($path))), 'Akheri, Arumeru, Arusha');
same(TanzaniaGeo::getLocationHierarchy('not-an-id'), null);

// #region get_region_by_name
TanzaniaGeo::getRegionByName('Dar es Salaam')?->id;  // 'TZ-REG-DAR-ES-SALAAM'
TanzaniaGeo::getRegionByName('DAR-ES-SALAAM')?->id;  // the same: case and punctuation are ignored
TanzaniaGeo::getRegionByName('Atlantis');            // null
// #endregion get_region_by_name
same(TanzaniaGeo::getRegionByName('Dar es Salaam')?->id, 'TZ-REG-DAR-ES-SALAAM');
same(TanzaniaGeo::getRegionByName('DAR-ES-SALAAM')?->id, 'TZ-REG-DAR-ES-SALAAM');
same(TanzaniaGeo::getRegionByName('Atlantis'), null);

// #region get_district_by_name
TanzaniaGeo::getDistrictByName('hanang')?->name;                         // "Hanang'": the apostrophe is ignored
TanzaniaGeo::getDistrictByName('Arusha', within: 'TZ-REG-ARUSHA')?->id;  // 'TZ-DIS-ARUSHA-ARUSHA'
TanzaniaGeo::getDistrictByName('Arusha', within: 'TZ-REG-TANGA');        // null: Tanga has no such district
// #endregion get_district_by_name
same(TanzaniaGeo::getDistrictByName('hanang')?->name, "Hanang'");
same(TanzaniaGeo::getDistrictByName('Arusha', within: 'TZ-REG-ARUSHA')?->id, 'TZ-DIS-ARUSHA-ARUSHA');
same(TanzaniaGeo::getDistrictByName('Arusha', within: 'TZ-REG-TANGA'), null);

// #region get_ward_by_name
TanzaniaGeo::getWardByName('Akheri')?->id;  // 'TZ-WRD-ARUSHA-ARUMERU-AKHERI': only one ward has this name

try {
    TanzaniaGeo::getWardByName('Majengo');
} catch (AmbiguousNameException $exception) {
    count($exception->matches);  // 20 wards are named Majengo
}

TanzaniaGeo::getWardByName('Majengo', within: 'TZ-DIS-TANGA-TANGA')?->id;  // 'TZ-WRD-TANGA-TANGA-MAJENGO'
// #endregion get_ward_by_name
same(TanzaniaGeo::getWardByName('Akheri')?->id, 'TZ-WRD-ARUSHA-ARUMERU-AKHERI');
$caught = null;
try {
    TanzaniaGeo::getWardByName('Majengo');
} catch (AmbiguousNameException $exception) {
    $caught = count($exception->matches);
}
same($caught, 20);
same(TanzaniaGeo::getWardByName('Majengo', within: 'TZ-DIS-TANGA-TANGA')?->id, 'TZ-WRD-TANGA-TANGA-MAJENGO');

// #region search_regions
$regions = TanzaniaGeo::searchRegions('kusini');
// Kusini Pemba, Kusini Unguja

TanzaniaGeo::searchRegions('pemba');  // Kaskazini Pemba, Kusini Pemba: a later word matches too
// #endregion search_regions
same(names($regions), ['Kusini Pemba', 'Kusini Unguja']);
same(names(TanzaniaGeo::searchRegions('pemba')), ['Kaskazini Pemba', 'Kusini Pemba']);

// #region search_districts
$districts = TanzaniaGeo::searchDistricts('mo');
// Momba, Monduli, Morogoro, Moshi, then Bagamoyo, which only contains "mo"

TanzaniaGeo::searchDistricts('mo', within: 'TZ-REG-KILIMANJARO');  // Moshi
// #endregion search_districts
same(names($districts), ['Momba', 'Monduli', 'Morogoro', 'Moshi', 'Bagamoyo']);
same(names(TanzaniaGeo::searchDistricts('mo', within: 'TZ-REG-KILIMANJARO')), ['Moshi']);

// #region search_wards
$wards = TanzaniaGeo::searchWards('kino');
// Kinole, Kinondoni

count(TanzaniaGeo::searchWards('ma', within: 'TZ-REG-TANGA', limit: 10));  // 10 of the 60 matches in Tanga
TanzaniaGeo::searchWards('kariako', fuzzy: true);                          // Kariakoo: one letter is missing
// #endregion search_wards
same(names($wards), ['Kinole', 'Kinondoni']);
same(count(TanzaniaGeo::searchWards('ma', within: 'TZ-REG-TANGA')), 60);
same(count(TanzaniaGeo::searchWards('ma', within: 'TZ-REG-TANGA', limit: 10)), 10);
same(names(TanzaniaGeo::searchWards('kariako', fuzzy: true)), ['Kariakoo']);

// #region search_locations
$results = TanzaniaGeo::searchLocations('moro');
// region Morogoro, district Morogoro, ward Morotonga, ward Mchomoro

TanzaniaGeo::searchLocations('morogro');                 // []: no name contains this spelling
TanzaniaGeo::searchLocations('morogro', fuzzy: true);    // region Morogoro, district Morogoro
count(TanzaniaGeo::searchLocations('ma', limit: 8));     // 8 of 729
// #endregion search_locations
$describe = static fn (array $list): array => array_map(static fn ($r) => "{$r->level} {$r->name}", $list);
same($describe($results), ['region Morogoro', 'district Morogoro', 'ward Morotonga', 'ward Mchomoro']);
same(TanzaniaGeo::searchLocations('morogro'), []);
same($describe(TanzaniaGeo::searchLocations('morogro', fuzzy: true)), ['region Morogoro', 'district Morogoro']);
same(count(TanzaniaGeo::searchLocations('ma')), 729);
same(count(TanzaniaGeo::searchLocations('ma', limit: 8)), 8);
$threw = false;
try {
    TanzaniaGeo::searchLocations('ma', limit: 0);
} catch (InvalidArgumentException) {
    $threw = true;
}
same($threw, true);

// #region get_dataset_info
$info = TanzaniaGeo::getDatasetInfo();

$info->datasetVersion;   // '0.1.0'
$info->schemaVersion;    // '1.0.0'
$info->contractVersion;  // '1.0.0'
$info->countryCode;      // 'TZ'
$info->recordCounts;     // ['regions' => 31, 'districts' => 154, 'wards' => 4080]
// #endregion get_dataset_info
same(
    [$info->datasetVersion, $info->schemaVersion, $info->contractVersion, $info->countryCode],
    ['0.1.0', '1.0.0', '1.0.0', 'TZ'],
);
same($info->recordCounts, ['regions' => 31, 'districts' => 154, 'wards' => 4080]);

// #region search_key
TanzaniaGeo::searchKey('NG’APA');         // 'ngapa'
TanzaniaGeo::searchKey('Dar-es-Salaam');  // 'dar es salaam'
TanzaniaGeo::searchKey("Hanang'") === TanzaniaGeo::searchKey('hanang');  // true
// #endregion search_key
same(TanzaniaGeo::searchKey('NG’APA'), 'ngapa');
same(TanzaniaGeo::searchKey('Dar-es-Salaam'), 'dar es salaam');
same(TanzaniaGeo::searchKey("Hanang'"), TanzaniaGeo::searchKey('hanang'));

echo "php/reference: ok\n";
