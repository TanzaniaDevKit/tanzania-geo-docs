<?php

// Run by scripts/verify-examples.mjs. The site shows the part between the
// region markers; the checks after it keep the comments true.

declare(strict_types=1);

require __DIR__ . '/_support.php';

// #region quick-start
use TanzaniaDevKit\TanzaniaGeo\TanzaniaGeo;

$regions = TanzaniaGeo::getRegions();
// 31 regions in name order: Arusha, Dar es Salaam, Dodoma, ...

$districts = TanzaniaGeo::getDistrictsByRegion('TZ-REG-ARUSHA');
// Arumeru, Arusha, Karatu, Longido, Monduli, Ngorongoro

$wards = TanzaniaGeo::getWardsByDistrict('TZ-DIS-ARUSHA-ARUMERU');
// 53 wards in name order, starting with Akheri

$results = TanzaniaGeo::searchLocations('Morogoro');
// the region Morogoro, then the district Morogoro
// #endregion quick-start

same(count($regions), 31);
same(names(array_slice($regions, 0, 3)), ['Arusha', 'Dar es Salaam', 'Dodoma']);
same(names($districts), ['Arumeru', 'Arusha', 'Karatu', 'Longido', 'Monduli', 'Ngorongoro']);
same(count($wards), 53);
same($wards[0]->name, 'Akheri');
same(array_map(static fn ($r) => $r->id, $results), ['TZ-REG-MOROGORO', 'TZ-DIS-MOROGORO-MOROGORO']);

// #region record
$ward = $wards[0];

$ward->name;        // 'Akheri'
$ward->districtId;  // 'TZ-DIS-ARUSHA-ARUMERU'

json_encode($ward);
// {"id":"TZ-WRD-ARUSHA-ARUMERU-AKHERI","name":"Akheri","level":"ward","country_code":"TZ",
//  "parent_id":"TZ-DIS-ARUSHA-ARUMERU","district_id":"TZ-DIS-ARUSHA-ARUMERU","region_id":"TZ-REG-ARUSHA"}
// #endregion record

same($ward->name, 'Akheri');
same($ward->districtId, 'TZ-DIS-ARUSHA-ARUMERU');
same(
    json_encode($ward),
    '{"id":"TZ-WRD-ARUSHA-ARUMERU-AKHERI","name":"Akheri","level":"ward","country_code":"TZ",'
    . '"parent_id":"TZ-DIS-ARUSHA-ARUMERU","district_id":"TZ-DIS-ARUSHA-ARUMERU","region_id":"TZ-REG-ARUSHA"}',
);

echo "php/quick-start: ok\n";
