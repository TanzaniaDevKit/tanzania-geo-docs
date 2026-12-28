<?php

// The recipes shown in the guide, as running code.
// Run by scripts/verify-examples.mjs.

declare(strict_types=1);

require __DIR__ . '/_support.php';

use TanzaniaDevKit\TanzaniaGeo\TanzaniaGeo;

// #region region-options
$regionOptions = array_map(
    static fn ($region) => ['value' => $region->id, 'label' => $region->name],
    TanzaniaGeo::getRegions(),
);
// [['value' => 'TZ-REG-ARUSHA', 'label' => 'Arusha'], ... 31 in all]
// #endregion region-options
same(count($regionOptions), 31);
same($regionOptions[0], ['value' => 'TZ-REG-ARUSHA', 'label' => 'Arusha']);

// #region dropdown-endpoint
// One small JSON endpoint serves all three dropdowns:
//   locations.php                           -> regions
//   locations.php?region=TZ-REG-ARUSHA      -> districts of Arusha
//   locations.php?district=TZ-DIS-ARUSHA-…  -> wards of that district
function locationOptions(array $query): array
{
    $region = $query['region'] ?? null;
    $district = $query['district'] ?? null;

    $locations = match (true) {
        is_string($district) => TanzaniaGeo::getWardsByDistrict($district),
        is_string($region) => TanzaniaGeo::getDistrictsByRegion($region),
        default => TanzaniaGeo::getRegions(),
    };

    return array_map(
        static fn ($location) => ['id' => $location->id, 'name' => $location->name],
        $locations,
    );
}

// In the endpoint itself:
//   header('Content-Type: application/json');
//   echo json_encode(locationOptions($_GET));
// #endregion dropdown-endpoint
same(count(locationOptions([])), 31);
same(count(locationOptions(['region' => 'TZ-REG-ARUSHA'])), 6);
same(count(locationOptions(['district' => 'TZ-DIS-ARUSHA-ARUMERU'])), 53);
same(locationOptions(['region' => 'nothing']), []);
same(locationOptions(['region' => 'TZ-REG-ARUSHA'])[0], ['id' => 'TZ-DIS-ARUSHA-ARUMERU', 'name' => 'Arumeru']);

// #region validate-id
// Is this an identifier in the dataset at all?
function isLocationId(mixed $value): bool
{
    return is_string($value) && TanzaniaGeo::getLocationById($value) !== null;
}

// Do the three identifiers a form sent belong together?
function isValidAddress(string $regionId, string $districtId, string $wardId): bool
{
    $ward = TanzaniaGeo::getWardById($wardId);

    return $ward !== null && $ward->districtId === $districtId && $ward->regionId === $regionId;
}

isLocationId('TZ-REG-ARUSHA');  // true
isLocationId('Arusha');         // false: that is a name, not an identifier

isValidAddress('TZ-REG-ARUSHA', 'TZ-DIS-ARUSHA-ARUMERU', 'TZ-WRD-ARUSHA-ARUMERU-AKHERI');  // true
isValidAddress('TZ-REG-TANGA', 'TZ-DIS-ARUSHA-ARUMERU', 'TZ-WRD-ARUSHA-ARUMERU-AKHERI');   // false
// #endregion validate-id
same(isLocationId('TZ-REG-ARUSHA'), true);
same(isLocationId('Arusha'), false);
same(isLocationId(42), false);
same(isValidAddress('TZ-REG-ARUSHA', 'TZ-DIS-ARUSHA-ARUMERU', 'TZ-WRD-ARUSHA-ARUMERU-AKHERI'), true);
same(isValidAddress('TZ-REG-TANGA', 'TZ-DIS-ARUSHA-ARUMERU', 'TZ-WRD-ARUSHA-ARUMERU-AKHERI'), false);

// #region search
function suggest(string $text): array
{
    $suggestions = [];
    foreach (TanzaniaGeo::searchLocations($text, limit: 8, fuzzy: true) as $location) {
        $path = TanzaniaGeo::getLocationHierarchy($location->id) ?? [];
        $suggestions[] = [
            'id' => $location->id,
            'label' => implode(', ', array_map(static fn ($part) => $part->name, array_reverse($path))),
        ];
    }

    return $suggestions;
}

suggest('kariako');
// [['id' => 'TZ-WRD-DAR-ES-SALAAM-ILALA-KARIAKOO', 'label' => 'Kariakoo, Ilala, Dar es Salaam']]
// #endregion search
same(suggest('kariako'), [['id' => 'TZ-WRD-DAR-ES-SALAAM-ILALA-KARIAKOO', 'label' => 'Kariakoo, Ilala, Dar es Salaam']]);
same(count(suggest('ma')), 8);
same(suggest(''), []);

// #region districts-in-region
$districts = TanzaniaGeo::getDistrictsByRegion('TZ-REG-DAR-ES-SALAAM');

array_map(static fn ($district) => $district->name, $districts);
// ['Ilala', 'Kigamboni', 'Kinondoni', 'Temeke', 'Ubungo']
// #endregion districts-in-region
same(names($districts), ['Ilala', 'Kigamboni', 'Kinondoni', 'Temeke', 'Ubungo']);

// #region wards-in-district
$wards = TanzaniaGeo::getWardsByDistrict('TZ-DIS-DAR-ES-SALAAM-ILALA');

count($wards);  // 36
// #endregion wards-in-district
same(count($wards), 36);
same(in_array('Kariakoo', names($wards), true), true);

// #region store-ids
$pdo = new PDO('sqlite::memory:');
$pdo->exec('CREATE TABLE customers (
    id          INTEGER PRIMARY KEY,
    name        TEXT NOT NULL,
    ward_id     VARCHAR(64) NOT NULL,
    district_id VARCHAR(64) NOT NULL,
    region_id   VARCHAR(64) NOT NULL
)');

// Saving: look the ward up once and copy its three identifiers.
$ward = TanzaniaGeo::getWardById('TZ-WRD-ARUSHA-ARUMERU-AKHERI');
$pdo->prepare('INSERT INTO customers (name, ward_id, district_id, region_id) VALUES (?, ?, ?, ?)')
    ->execute(['Neema', $ward->id, $ward->districtId, $ward->regionId]);

// Filtering by region is then an ordinary comparison.
$statement = $pdo->prepare('SELECT name FROM customers WHERE region_id = ?');
$statement->execute(['TZ-REG-ARUSHA']);
$inArusha = $statement->fetchAll(PDO::FETCH_COLUMN);
// ['Neema']
// #endregion store-ids
same($inArusha, ['Neema']);

// #region display-stored
$path = TanzaniaGeo::getLocationHierarchy('TZ-WRD-ARUSHA-ARUMERU-AKHERI') ?? [];

$address = implode(', ', array_map(static fn ($location) => $location->name, array_reverse($path)));
// 'Akheri, Arumeru, Arusha'
// #endregion display-stored
same($address, 'Akheri, Arumeru, Arusha');

echo "php/recipes: ok\n";
