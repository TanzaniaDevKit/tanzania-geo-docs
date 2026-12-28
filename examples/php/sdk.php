<?php

// Shown on the PHP SDK page. Run by scripts/verify-examples.mjs.

declare(strict_types=1);

require __DIR__ . '/_support.php';

use TanzaniaDevKit\TanzaniaGeo\District;
use TanzaniaDevKit\TanzaniaGeo\Exception\AmbiguousNameException;
use TanzaniaDevKit\TanzaniaGeo\Exception\TanzaniaGeoException;
use TanzaniaDevKit\TanzaniaGeo\Location;
use TanzaniaDevKit\TanzaniaGeo\Region;
use TanzaniaDevKit\TanzaniaGeo\TanzaniaGeo;
use TanzaniaDevKit\TanzaniaGeo\Ward;

// #region narrowing
function describe(Location $location): string
{
    return match (true) {
        $location instanceof Region => "{$location->name} region",
        $location instanceof District => "{$location->name} district, in "
            . TanzaniaGeo::getRegionById($location->regionId)->name,
        $location instanceof Ward => "{$location->name} ward, in "
            . TanzaniaGeo::getDistrictById($location->districtId)->name,
    };
}

describe(TanzaniaGeo::getLocationById('TZ-WRD-ARUSHA-ARUMERU-AKHERI'));
// 'Akheri ward, in Arumeru'
// #endregion narrowing
same(describe(TanzaniaGeo::getLocationById('TZ-WRD-ARUSHA-ARUMERU-AKHERI')), 'Akheri ward, in Arumeru');
same(describe(TanzaniaGeo::getLocationById('TZ-DIS-ARUSHA-ARUMERU')), 'Arumeru district, in Arusha');
same(describe(TanzaniaGeo::getLocationById('TZ-REG-ARUSHA')), 'Arusha region');

// #region records
$ward = TanzaniaGeo::getWardById('TZ-WRD-ARUSHA-ARUMERU-AKHERI');

$ward->name;       // 'Akheri'
$ward->districtId; // 'TZ-DIS-ARUSHA-ARUMERU'
$ward->regionId;   // 'TZ-REG-ARUSHA'

// Arrays and JSON use the dataset's own field names.
$ward->toArray();
// ['id' => 'TZ-WRD-ARUSHA-ARUMERU-AKHERI', 'name' => 'Akheri', 'level' => 'ward', 'country_code' => 'TZ',
//  'parent_id' => 'TZ-DIS-ARUSHA-ARUMERU', 'district_id' => 'TZ-DIS-ARUSHA-ARUMERU', 'region_id' => 'TZ-REG-ARUSHA']

json_encode(TanzaniaGeo::getRegionById('TZ-REG-ARUSHA'));
// '{"id":"TZ-REG-ARUSHA","name":"Arusha","level":"region","country_code":"TZ","parent_id":null}'

// Within one process the same record is the same object.
$ward === TanzaniaGeo::getWardById('TZ-WRD-ARUSHA-ARUMERU-AKHERI'); // true
// #endregion records
same($ward->toArray(), [
    'id' => 'TZ-WRD-ARUSHA-ARUMERU-AKHERI', 'name' => 'Akheri', 'level' => 'ward', 'country_code' => 'TZ',
    'parent_id' => 'TZ-DIS-ARUSHA-ARUMERU', 'district_id' => 'TZ-DIS-ARUSHA-ARUMERU', 'region_id' => 'TZ-REG-ARUSHA',
]);
same(
    json_encode(TanzaniaGeo::getRegionById('TZ-REG-ARUSHA')),
    '{"id":"TZ-REG-ARUSHA","name":"Arusha","level":"region","country_code":"TZ","parent_id":null}',
);
same($ward === TanzaniaGeo::getWardById('TZ-WRD-ARUSHA-ARUMERU-AKHERI'), true);
try {
    $ward->name = 'x';
    same('assignment succeeded', 'assignment throws');
} catch (Error) {
}

// #region options
TanzaniaGeo::searchWards('ma', within: 'TZ-REG-TANGA', limit: 10);       // 10 wards of Tanga region
TanzaniaGeo::searchLocations('morogro', fuzzy: true);                    // the region Morogoro, then the district
TanzaniaGeo::getWardByName('Majengo', within: 'TZ-DIS-TANGA-TANGA');     // the Majengo in Tanga district
// #endregion options
same(count(TanzaniaGeo::searchWards('ma', within: 'TZ-REG-TANGA', limit: 10)), 10);
same(
    array_map(static fn ($l) => $l->id, TanzaniaGeo::searchLocations('morogro', fuzzy: true)),
    ['TZ-REG-MOROGORO', 'TZ-DIS-MOROGORO-MOROGORO'],
);
same(TanzaniaGeo::getWardByName('Majengo', within: 'TZ-DIS-TANGA-TANGA')->id, 'TZ-WRD-TANGA-TANGA-MAJENGO');

/** @param class-string<Throwable> $kind */
function raises(string $kind, callable $call): bool
{
    try {
        $call();
    } catch (Throwable $error) {
        return $error instanceof $kind;
    }

    return false;
}

// #region errors
try {
    TanzaniaGeo::getWardByName('Majengo');
} catch (AmbiguousNameException $error) {
    $error->query;          // 'Majengo'
    count($error->matches); // 20 wards, each with its districtId and regionId
    $caught = $error;
}

// limit must be 1 or more, even when the query is empty.
raises(InvalidArgumentException::class, fn () => TanzaniaGeo::searchWards('ma', limit: 0)); // true
raises(InvalidArgumentException::class, fn () => TanzaniaGeo::searchWards('', limit: 0));   // true

// This file declares strict_types, so a wrong type is a TypeError.
raises(TypeError::class, fn () => TanzaniaGeo::searchWards('ma', limit: 1.5)); // true
raises(TypeError::class, fn () => TanzaniaGeo::getWardById(42));               // true
// #endregion errors
same($caught instanceof TanzaniaGeoException, true);
same($caught instanceof RuntimeException, true);
same($caught->query, 'Majengo');
same(count($caught->matches), 20);
same(raises(InvalidArgumentException::class, fn () => TanzaniaGeo::searchWards('ma', limit: 0)), true);
same(raises(InvalidArgumentException::class, fn () => TanzaniaGeo::searchWards('', limit: 0)), true);
same(raises(TypeError::class, fn () => TanzaniaGeo::searchWards('ma', limit: 1.5)), true);
same(raises(TypeError::class, fn () => TanzaniaGeo::getWardById(42)), true);

// #region info
$info = TanzaniaGeo::getDatasetInfo();

$info->datasetVersion;  // '0.1.0'
$info->schemaVersion;   // '1.0.0'
$info->contractVersion; // '1.0.0'
$info->recordCounts;    // ['regions' => 31, 'districts' => 154, 'wards' => 4080]
TanzaniaGeo::VERSION;   // '0.1.0', the package itself
// #endregion info
same([$info->datasetVersion, $info->schemaVersion, $info->contractVersion], ['0.1.0', '1.0.0', '1.0.0']);
same($info->recordCounts, ['regions' => 31, 'districts' => 154, 'wards' => 4080]);
same(TanzaniaGeo::VERSION, '0.1.0');

echo "php/sdk: ok\n";
