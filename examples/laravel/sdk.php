<?php

// Shown on the Laravel integration page. Run by scripts/verify-examples.mjs
// inside a Laravel application.

declare(strict_types=1);

$app = require __DIR__ . '/_boot.php';

use Illuminate\Support\Facades\Validator;
use TanzaniaDevKit\LaravelGeo\Facades\Geo;
use TanzaniaDevKit\LaravelGeo\GeoService;
use TanzaniaDevKit\LaravelGeo\Rules\LocationId;
use TanzaniaDevKit\TanzaniaGeo\Exception\AmbiguousNameException;
use TanzaniaDevKit\TanzaniaGeo\Ward;

// #region collections
// Lists are plain PHP arrays in name order. Wrap one for collection methods.
$options = collect(Geo::districtsByRegion('TZ-REG-ARUSHA'))->pluck('name', 'id');
// ['TZ-DIS-ARUSHA-ARUMERU' => 'Arumeru', 'TZ-DIS-ARUSHA-ARUSHA' => 'Arusha', ...]

// Records are JSON-serialisable, with the dataset's own field names.
$json = response()->json(Geo::regionById('TZ-REG-ARUSHA'))->getContent();
// '{"id":"TZ-REG-ARUSHA","name":"Arusha","level":"region","country_code":"TZ","parent_id":null}'
// #endregion collections
same($options->count(), 6);
same($options->first(), 'Arumeru');
same($options->keys()->first(), 'TZ-DIS-ARUSHA-ARUMERU');
same($json, '{"id":"TZ-REG-ARUSHA","name":"Arusha","level":"region","country_code":"TZ","parent_id":null}');

// #region options
Geo::searchWards('ma', within: 'TZ-REG-TANGA', limit: 10);     // 10 wards of Tanga region
Geo::searchLocations('morogro', fuzzy: true);                  // the region Morogoro, then the district
Geo::wardByName('Majengo', within: 'TZ-DIS-TANGA-TANGA');      // the Majengo in Tanga district
// #endregion options
same(count(Geo::searchWards('ma', within: 'TZ-REG-TANGA', limit: 10)), 10);
same(
    array_map(static fn ($l) => $l->id, Geo::searchLocations('morogro', fuzzy: true)),
    ['TZ-REG-MOROGORO', 'TZ-DIS-MOROGORO-MOROGORO'],
);
same(Geo::wardByName('Majengo', within: 'TZ-DIS-TANGA-TANGA')->id, 'TZ-WRD-TANGA-TANGA-MAJENGO');

// #region validation
$validator = Validator::make(
    [
        'region_id' => 'TZ-REG-ARUSHA',
        'district_id' => 'TZ-DIS-ARUSHA-ARUMERU',
        'ward_id' => 'TZ-WRD-TANGA-TANGA-MAJENGO',   // a real ward, but of another district
    ],
    [
        'region_id' => ['required', LocationId::region()],
        'district_id' => ['required', LocationId::district()->withinField('region_id')],
        'ward_id' => ['required', LocationId::ward()->withinField('district_id')],
    ],
);

$validator->fails();              // true
$validator->errors()->toArray();
// ['ward_id' => ['The selected ward id does not belong to the selected district id.']]
// #endregion validation
same($validator->fails(), true);
same($validator->errors()->toArray(), [
    'ward_id' => ['The selected ward id does not belong to the selected district id.'],
]);

$check = static fn (mixed $value, LocationId $rule): array => Validator::make(
    ['place' => $value],
    ['place' => [$rule]],
)->errors()->all();

// #region rules
// Any level, anywhere.
LocationId::any();

// A ward that must lie inside a region or district you already know.
LocationId::ward()->within('TZ-REG-ARUSHA');
// #endregion rules
same($check('TZ-DIS-ARUSHA-ARUMERU', LocationId::any()), []);
same($check('TZ-WRD-ARUSHA-ARUMERU-AKHERI', LocationId::any()), []);
same($check('Arusha', LocationId::any()), ['The selected place is not a known location.']);
same($check('TZ-WRD-ARUSHA-ARUMERU-AKHERI', LocationId::ward()->within('TZ-REG-ARUSHA')), []);
same(count($check('TZ-WRD-TANGA-TANGA-MAJENGO', LocationId::ward()->within('TZ-REG-ARUSHA'))), 1);
same($check('TZ-DIS-ARUSHA-ARUMERU', LocationId::ward()), ['The selected place is not a known ward.']);
same($check('Arusha', LocationId::region()), ['The selected place is not a known region.']);
same(count($check('TZ-REG-ARUSHA', LocationId::region()->within('TZ-REG-ARUSHA'))), 1);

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
    Geo::wardByName('Majengo');
} catch (AmbiguousNameException $error) {
    $error->query;          // 'Majengo'
    count($error->matches); // 20 wards
    $caught = $error;
}

raises(InvalidArgumentException::class, fn () => Geo::searchWards('ma', limit: 0)); // true
// #endregion errors
same($caught->query, 'Majengo');
same(count($caught->matches), 20);
same($caught->matches[0] instanceof Ward, true);
same(raises(InvalidArgumentException::class, fn () => Geo::searchWards('ma', limit: 0)), true);

// #region argument-types
// This file declares strict_types=1.
$geo = app(GeoService::class);

// On the service, PHP applies this file's rules: a float is not an int.
raises(TypeError::class, fn () => $geo->searchWards('ma', limit: 1.5)); // true

// Through the facade the call is forwarded from Laravel's own file, which does
// not declare strict types, so PHP converts 1.5 to 1 (with a deprecation
// notice) and the search runs.
$lenient = @Geo::searchWards('ma', limit: 1.5);
count($lenient); // 1
// #endregion argument-types
same(raises(TypeError::class, fn () => $geo->searchWards('ma', limit: 1.5)), true);
same(count($lenient), 1);

// #region info
$info = Geo::datasetInfo();

$info->datasetVersion;  // '0.1.0'
$info->contractVersion; // '1.0.0'
$info->recordCounts;    // ['regions' => 31, 'districts' => 154, 'wards' => 4080]
// #endregion info
same([$info->datasetVersion, $info->contractVersion], ['0.1.0', '1.0.0']);
same($info->recordCounts, ['regions' => 31, 'districts' => 154, 'wards' => 4080]);

// The defaults the page quotes for the result cache.
same(config('tanzania-geo.cache.enabled'), false);
same(config('tanzania-geo.cache.ttl'), 86400);
same(config('tanzania-geo.cache.prefix'), 'tanzania-geo');
same(config('tanzania-geo.cache.scope'), 'search');
same(config('tanzania-geo.cache.store'), null);

echo "laravel/sdk: ok\n";
