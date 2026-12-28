<?php

// One example per operation of the API contract, shown in the API reference.
// Run by scripts/verify-examples.mjs inside a Laravel application.

declare(strict_types=1);

require __DIR__ . '/_boot.php';

use TanzaniaDevKit\LaravelGeo\Facades\Geo;
use TanzaniaDevKit\TanzaniaGeo\Exception\AmbiguousNameException;

// #region get_regions
$regions = Geo::regions();

count($regions);       // 31
$regions[0]->id;       // 'TZ-REG-ARUSHA'
$regions[0]->name;     // 'Arusha'
$regions[0]->parentId; // null
// #endregion get_regions
same(count($regions), 31);
same([$regions[0]->id, $regions[0]->name, $regions[0]->parentId], ['TZ-REG-ARUSHA', 'Arusha', null]);

// #region get_districts
$districts = Geo::districts();

count($districts);    // 154
$districts[0]->name;  // 'Arumeru'
// #endregion get_districts
same(count($districts), 154);
same($districts[0]->name, 'Arumeru');

// #region get_wards
$wards = Geo::wards();

count($wards);   // 4080
$wards[0]->id;   // 'TZ-WRD-SINGIDA-MANYONI-AGHONDI': name order, not grouped by district
// #endregion get_wards
same(count($wards), 4080);
same($wards[0]->id, 'TZ-WRD-SINGIDA-MANYONI-AGHONDI');

// #region get_all_locations
$all = Geo::allLocations();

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
$districts = Geo::districtsByRegion('TZ-REG-ARUSHA');
// Arumeru, Arusha, Karatu, Longido, Monduli, Ngorongoro

Geo::districtsByRegion('TZ-REG-NOWHERE');  // []
// #endregion get_districts_by_region
same(names($districts), ['Arumeru', 'Arusha', 'Karatu', 'Longido', 'Monduli', 'Ngorongoro']);
same(Geo::districtsByRegion('TZ-REG-NOWHERE'), []);

// #region get_wards_by_district
$wards = Geo::wardsByDistrict('TZ-DIS-ARUSHA-ARUMERU');

count($wards);     // 53
$wards[0]->name;   // 'Akheri'
// #endregion get_wards_by_district
same(count($wards), 53);
same($wards[0]->name, 'Akheri');

// #region get_wards_by_region
$wards = Geo::wardsByRegion('TZ-REG-ARUSHA');

count($wards);  // 158, from all six districts of Arusha
// #endregion get_wards_by_region
same(count($wards), 158);
same(count(array_unique(array_map(static fn ($w) => $w->districtId, $wards))), 6);

// #region get_children
count(Geo::children('TZ-REG-ARUSHA'));           // 6 districts
count(Geo::children('TZ-DIS-ARUSHA-ARUMERU'));   // 53 wards
Geo::children('TZ-WRD-ARUSHA-ARUMERU-AKHERI');   // []: a ward has no children
// #endregion get_children
same(count(Geo::children('TZ-REG-ARUSHA')), 6);
same(count(Geo::children('TZ-DIS-ARUSHA-ARUMERU')), 53);
same(Geo::children('TZ-WRD-ARUSHA-ARUMERU-AKHERI'), []);

// #region get_region_by_id
Geo::regionById('TZ-REG-ARUSHA')?->name;     // 'Arusha'
Geo::regionById('tz-reg-arusha');            // null: identifiers are matched exactly
Geo::regionById('TZ-DIS-ARUSHA-ARUMERU');    // null: that is a district
// #endregion get_region_by_id
same(Geo::regionById('TZ-REG-ARUSHA')?->name, 'Arusha');
same(Geo::regionById('tz-reg-arusha'), null);
same(Geo::regionById('TZ-DIS-ARUSHA-ARUMERU'), null);

// #region get_district_by_id
$district = Geo::districtById('TZ-DIS-ARUSHA-ARUMERU');

$district?->name;      // 'Arumeru'
$district?->regionId;  // 'TZ-REG-ARUSHA'
// #endregion get_district_by_id
same([$district?->name, $district?->regionId], ['Arumeru', 'TZ-REG-ARUSHA']);

// #region get_ward_by_id
$ward = Geo::wardById('TZ-WRD-ARUSHA-ARUMERU-AKHERI');

$ward?->name;        // 'Akheri'
$ward?->districtId;  // 'TZ-DIS-ARUSHA-ARUMERU'
$ward?->regionId;    // 'TZ-REG-ARUSHA'
// #endregion get_ward_by_id
same([$ward?->name, $ward?->districtId, $ward?->regionId], ['Akheri', 'TZ-DIS-ARUSHA-ARUMERU', 'TZ-REG-ARUSHA']);

// #region get_location_by_id
Geo::locationById('TZ-REG-ARUSHA')?->level;          // 'region'
Geo::locationById('TZ-DIS-ARUSHA-ARUMERU')?->level;  // 'district'
Geo::locationById('not-an-id');                      // null
// #endregion get_location_by_id
same(Geo::locationById('TZ-REG-ARUSHA')?->level, 'region');
same(Geo::locationById('TZ-DIS-ARUSHA-ARUMERU')?->level, 'district');
same(Geo::locationById('not-an-id'), null);

// #region get_parent
Geo::parent('TZ-WRD-ARUSHA-ARUMERU-AKHERI')?->id;  // 'TZ-DIS-ARUSHA-ARUMERU'
Geo::parent('TZ-DIS-ARUSHA-ARUMERU')?->id;         // 'TZ-REG-ARUSHA'
Geo::parent('TZ-REG-ARUSHA');                      // null: a region has no parent
// #endregion get_parent
same(Geo::parent('TZ-WRD-ARUSHA-ARUMERU-AKHERI')?->id, 'TZ-DIS-ARUSHA-ARUMERU');
same(Geo::parent('TZ-DIS-ARUSHA-ARUMERU')?->id, 'TZ-REG-ARUSHA');
same(Geo::parent('TZ-REG-ARUSHA'), null);

// #region get_location_hierarchy
$path = Geo::locationHierarchy('TZ-WRD-ARUSHA-ARUMERU-AKHERI') ?? [];
// [region Arusha, district Arumeru, ward Akheri]

implode(', ', array_map(fn ($location) => $location->name, array_reverse($path)));
// 'Akheri, Arumeru, Arusha'

Geo::locationHierarchy('not-an-id');  // null
// #endregion get_location_hierarchy
same(names($path), ['Arusha', 'Arumeru', 'Akheri']);
same(implode(', ', array_map(fn ($location) => $location->name, array_reverse($path))), 'Akheri, Arumeru, Arusha');
same(Geo::locationHierarchy('not-an-id'), null);

// #region get_region_by_name
Geo::regionByName('Dar es Salaam')?->id;  // 'TZ-REG-DAR-ES-SALAAM'
Geo::regionByName('DAR-ES-SALAAM')?->id;  // the same: case and punctuation are ignored
Geo::regionByName('Atlantis');            // null
// #endregion get_region_by_name
same(Geo::regionByName('Dar es Salaam')?->id, 'TZ-REG-DAR-ES-SALAAM');
same(Geo::regionByName('DAR-ES-SALAAM')?->id, 'TZ-REG-DAR-ES-SALAAM');
same(Geo::regionByName('Atlantis'), null);

// #region get_district_by_name
Geo::districtByName('hanang')?->name;                         // "Hanang'": the apostrophe is ignored
Geo::districtByName('Arusha', within: 'TZ-REG-ARUSHA')?->id;  // 'TZ-DIS-ARUSHA-ARUSHA'
Geo::districtByName('Arusha', within: 'TZ-REG-TANGA');        // null: Tanga has no such district
// #endregion get_district_by_name
same(Geo::districtByName('hanang')?->name, "Hanang'");
same(Geo::districtByName('Arusha', within: 'TZ-REG-ARUSHA')?->id, 'TZ-DIS-ARUSHA-ARUSHA');
same(Geo::districtByName('Arusha', within: 'TZ-REG-TANGA'), null);

// #region get_ward_by_name
Geo::wardByName('Akheri')?->id;  // 'TZ-WRD-ARUSHA-ARUMERU-AKHERI': only one ward has this name

try {
    Geo::wardByName('Majengo');
} catch (AmbiguousNameException $exception) {
    count($exception->matches);  // 20 wards are named Majengo
}

Geo::wardByName('Majengo', within: 'TZ-DIS-TANGA-TANGA')?->id;  // 'TZ-WRD-TANGA-TANGA-MAJENGO'
// #endregion get_ward_by_name
same(Geo::wardByName('Akheri')?->id, 'TZ-WRD-ARUSHA-ARUMERU-AKHERI');
$caught = null;
try {
    Geo::wardByName('Majengo');
} catch (AmbiguousNameException $exception) {
    $caught = count($exception->matches);
}
same($caught, 20);
same(Geo::wardByName('Majengo', within: 'TZ-DIS-TANGA-TANGA')?->id, 'TZ-WRD-TANGA-TANGA-MAJENGO');

// #region search_regions
$regions = Geo::searchRegions('kusini');
// Kusini Pemba, Kusini Unguja

Geo::searchRegions('pemba');  // Kaskazini Pemba, Kusini Pemba: a later word matches too
// #endregion search_regions
same(names($regions), ['Kusini Pemba', 'Kusini Unguja']);
same(names(Geo::searchRegions('pemba')), ['Kaskazini Pemba', 'Kusini Pemba']);

// #region search_districts
$districts = Geo::searchDistricts('mo');
// Momba, Monduli, Morogoro, Moshi, then Bagamoyo, which only contains "mo"

Geo::searchDistricts('mo', within: 'TZ-REG-KILIMANJARO');  // Moshi
// #endregion search_districts
same(names($districts), ['Momba', 'Monduli', 'Morogoro', 'Moshi', 'Bagamoyo']);
same(names(Geo::searchDistricts('mo', within: 'TZ-REG-KILIMANJARO')), ['Moshi']);

// #region search_wards
$wards = Geo::searchWards('kino');
// Kinole, Kinondoni

count(Geo::searchWards('ma', within: 'TZ-REG-TANGA', limit: 10));  // 10 of the 60 matches in Tanga
Geo::searchWards('kariako', fuzzy: true);                          // Kariakoo: one letter is missing
// #endregion search_wards
same(names($wards), ['Kinole', 'Kinondoni']);
same(count(Geo::searchWards('ma', within: 'TZ-REG-TANGA')), 60);
same(count(Geo::searchWards('ma', within: 'TZ-REG-TANGA', limit: 10)), 10);
same(names(Geo::searchWards('kariako', fuzzy: true)), ['Kariakoo']);

// #region search_locations
$results = Geo::searchLocations('moro');
// region Morogoro, district Morogoro, ward Morotonga, ward Mchomoro

Geo::searchLocations('morogro');                 // []: no name contains this spelling
Geo::searchLocations('morogro', fuzzy: true);    // region Morogoro, district Morogoro
count(Geo::searchLocations('ma', limit: 8));     // 8 of 729
// #endregion search_locations
$describe = static fn (array $list): array => array_map(static fn ($r) => "{$r->level} {$r->name}", $list);
same($describe($results), ['region Morogoro', 'district Morogoro', 'ward Morotonga', 'ward Mchomoro']);
same(Geo::searchLocations('morogro'), []);
same($describe(Geo::searchLocations('morogro', fuzzy: true)), ['region Morogoro', 'district Morogoro']);
same(count(Geo::searchLocations('ma')), 729);
same(count(Geo::searchLocations('ma', limit: 8)), 8);
$threw = false;
try {
    Geo::searchLocations('ma', limit: 0);
} catch (InvalidArgumentException) {
    $threw = true;
}
same($threw, true);

// #region get_dataset_info
$info = Geo::datasetInfo();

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
Geo::searchKey('NG’APA');         // 'ngapa'
Geo::searchKey('Dar-es-Salaam');  // 'dar es salaam'
Geo::searchKey("Hanang'") === Geo::searchKey('hanang');  // true
// #endregion search_key
same(Geo::searchKey('NG’APA'), 'ngapa');
same(Geo::searchKey('Dar-es-Salaam'), 'dar es salaam');
same(Geo::searchKey("Hanang'"), Geo::searchKey('hanang'));

echo "laravel/reference: ok\n";
