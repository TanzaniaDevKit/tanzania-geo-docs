<?php

// A location form in Laravel: the endpoints that feed three dependent
// dropdowns, the validation of what the form submits, the table that stores
// it, and the Blade template. Run by scripts/verify-examples.mjs inside a
// Laravel application, with requests sent through the HTTP kernel.

declare(strict_types=1);

$app = require __DIR__ . '/_boot.php';

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use TanzaniaDevKit\LaravelGeo\Facades\Geo;
use TanzaniaDevKit\LaravelGeo\Rules\LocationId;

// #region migration
Schema::create('addresses', function (Blueprint $table) {
    $table->id();
    $table->string('street')->nullable();
    // TanzaniaGeo identifiers are plain strings. The longest in dataset 0.1.0
    // is 48 characters; 64 leaves room.
    $table->string('ward_id', 64)->index();
    $table->string('district_id', 64)->index();
    $table->string('region_id', 64)->index();
    $table->timestamps();
});
// #endregion migration

// #region routes
// routes/web.php
$options = fn (array $locations) => array_map(
    fn ($location) => ['id' => $location->id, 'name' => $location->name],
    $locations,
);

Route::get('/geo/regions', fn () => response()->json($options(Geo::regions())));

Route::get('/geo/regions/{region}/districts', fn (string $region) =>
    response()->json($options(Geo::districtsByRegion($region))));

Route::get('/geo/districts/{district}/wards', fn (string $district) =>
    response()->json($options(Geo::wardsByDistrict($district))));
// #endregion routes

// #region store
Route::post('/addresses', function (Request $request) {
    $validated = $request->validate([
        'street' => ['nullable', 'string', 'max:255'],
        'region_id' => ['required', LocationId::region()],
        'district_id' => ['required', LocationId::district()->withinField('region_id')],
        'ward_id' => ['required', LocationId::ward()->withinField('district_id')],
    ]);

    // The rule has already shown that the ward exists inside that district and
    // region, so the three identifiers can be stored as they came.
    $id = DB::table('addresses')->insertGetId([
        'street' => $validated['street'] ?? null,
        'ward_id' => $validated['ward_id'],
        'district_id' => $validated['district_id'],
        'region_id' => $validated['region_id'],
        'created_at' => now(),
        'updated_at' => now(),
    ]);

    return response()->json(['id' => $id], 201);
});
// #endregion store

// #region show
Route::get('/addresses/{id}', function (int $id) {
    $address = DB::table('addresses')->find($id);
    abort_if($address === null, 404);

    // Names are looked up when shown. null means the identifier is not in the
    // installed dataset, which can happen to a stored value after an upgrade.
    $path = Geo::locationHierarchy($address->ward_id) ?? [];

    return response()->json([
        'street' => $address->street,
        'location' => implode(', ', array_map(fn ($part) => $part->name, array_reverse($path))),
    ]);
});
// #endregion show

// ---- The dropdown endpoints ---------------------------------------------------

$regions = json_decode(request('GET', '/geo/regions')->getContent(), true);
same(count($regions), 31);
same($regions[0], ['id' => 'TZ-REG-ARUSHA', 'name' => 'Arusha']);

$districts = json_decode(request('GET', '/geo/regions/TZ-REG-ARUSHA/districts')->getContent(), true);
same(array_column($districts, 'name'), ['Arumeru', 'Arusha', 'Karatu', 'Longido', 'Monduli', 'Ngorongoro']);

$wards = json_decode(request('GET', '/geo/districts/TZ-DIS-ARUSHA-ARUMERU/wards')->getContent(), true);
same(count($wards), 53);

// An unknown parent is an empty list, not a 404.
$none = request('GET', '/geo/regions/TZ-REG-NOWHERE/districts');
same([$none->getStatusCode(), $none->getContent()], [200, '[]']);

// ---- Saving and showing ---------------------------------------------------------

$saved = request('POST', '/addresses', [
    'street' => 'Plot 12',
    'region_id' => 'TZ-REG-ARUSHA',
    'district_id' => 'TZ-DIS-ARUSHA-ARUMERU',
    'ward_id' => 'TZ-WRD-ARUSHA-ARUMERU-AKHERI',
]);
same($saved->getStatusCode(), 201);
$id = json_decode($saved->getContent(), true)['id'];

$shown = json_decode(request('GET', "/addresses/{$id}")->getContent(), true);
same($shown, ['street' => 'Plot 12', 'location' => 'Akheri, Arumeru, Arusha']);

// A ward that exists, sent with a district it does not belong to, is refused.
$mismatch = request('POST', '/addresses', [
    'region_id' => 'TZ-REG-ARUSHA',
    'district_id' => 'TZ-DIS-ARUSHA-ARUSHA',
    'ward_id' => 'TZ-WRD-ARUSHA-ARUMERU-AKHERI',
]);
same($mismatch->getStatusCode(), 422);
same(array_keys(json_decode($mismatch->getContent(), true)['errors']), ['ward_id']);

// A name where an identifier belongs is refused.
$name = request('POST', '/addresses', [
    'region_id' => 'Arusha',
    'district_id' => 'TZ-DIS-ARUSHA-ARUMERU',
    'ward_id' => 'TZ-WRD-ARUSHA-ARUMERU-AKHERI',
]);
same($name->getStatusCode(), 422);
same(json_decode($name->getContent(), true)['errors']['region_id'], ['The selected region id is not a known region.']);
same(DB::table('addresses')->count(), 1);
same(request('GET', '/addresses/999')->getStatusCode(), 404);

// ---- The Blade template ---------------------------------------------------------

$template = file_get_contents(__DIR__ . '/address-form.blade.php');

$html = Blade::render($template);
same(substr_count($html, '<option'), 34);
same(str_contains($html, '<option value="TZ-REG-DAR-ES-SALAAM" >'), true);
same(str_contains($html, 'Dar es Salaam'), true);

echo "laravel/forms: ok\n";
