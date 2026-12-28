<?php

// Run by scripts/verify-examples.mjs inside a Laravel application.

declare(strict_types=1);

$app = require __DIR__ . '/_boot.php';

// #region quick-start
use TanzaniaDevKit\LaravelGeo\Facades\Geo;

$regions = Geo::regions();
// 31 regions in name order: Arusha, Dar es Salaam, Dodoma, ...

$districts = Geo::districtsByRegion('TZ-REG-ARUSHA');
// Arumeru, Arusha, Karatu, Longido, Monduli, Ngorongoro

$wards = Geo::wardsByDistrict('TZ-DIS-ARUSHA-ARUMERU');
// 53 wards in name order, starting with Akheri

$results = Geo::searchLocations('Morogoro');
// the region Morogoro, then the district Morogoro
// #endregion quick-start

same(count($regions), 31);
same(names(array_slice($regions, 0, 3)), ['Arusha', 'Dar es Salaam', 'Dodoma']);
same(names($districts), ['Arumeru', 'Arusha', 'Karatu', 'Longido', 'Monduli', 'Ngorongoro']);
same(count($wards), 53);
same($wards[0]->name, 'Akheri');
same(array_map(static fn ($r) => $r->id, $results), ['TZ-REG-MOROGORO', 'TZ-DIS-MOROGORO-MOROGORO']);

// #region service
use TanzaniaDevKit\LaravelGeo\GeoService;

class RegionController
{
    public function index(GeoService $geo)
    {
        return response()->json($geo->regions());
    }
}
// #endregion service

$response = $app->call([new RegionController(), 'index']);
same(count($response->getData(true)), 31);
same($response->getData(true)[0], [
    'id' => 'TZ-REG-ARUSHA', 'name' => 'Arusha', 'level' => 'region', 'country_code' => 'TZ', 'parent_id' => null,
]);

// The facade, the injected service and the container binding are one instance.
same(app(GeoService::class) === app('tanzania-geo'), true);
same(Geo::getFacadeRoot() === app(GeoService::class), true);

echo "laravel/quick-start: ok\n";
