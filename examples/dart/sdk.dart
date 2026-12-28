// Shown on the Dart SDK page. Run by scripts/verify-examples.mjs.
// ignore_for_file: avoid_print, unnecessary_statements, unused_local_variable

import 'dart:convert';

import 'package:tanzania_geo/tanzania_geo.dart';

void same(Object? actual, Object? expected) {
  if ('$actual' != '$expected') {
    throw StateError('expected $expected\nreceived $actual');
  }
}

// #region narrowing
String describe(Location location) => switch (location) {
      Region() => '${location.name} region',
      District(:final regionId) =>
        '${location.name} district, in ${TanzaniaGeo.getRegionById(regionId)!.name}',
      Ward(:final districtId) =>
        '${location.name} ward, in ${TanzaniaGeo.getDistrictById(districtId)!.name}',
    };
// #endregion narrowing

bool throwsA<T>(void Function() call) {
  try {
    call();
  } on Object catch (error) {
    return error is T;
  }
  return false;
}

void main() {
  same(describe(TanzaniaGeo.getLocationById('TZ-WRD-ARUSHA-ARUMERU-AKHERI')!), 'Akheri ward, in Arumeru');
  same(describe(TanzaniaGeo.getLocationById('TZ-DIS-ARUSHA-ARUMERU')!), 'Arumeru district, in Arusha');
  same(describe(TanzaniaGeo.getLocationById('TZ-REG-ARUSHA')!), 'Arusha region');

  {
    // #region records
    final ward = TanzaniaGeo.getWardById('TZ-WRD-ARUSHA-ARUMERU-AKHERI')!;

    ward.name; // 'Akheri'
    ward.level; // LocationLevel.ward
    ward.districtId; // 'TZ-DIS-ARUSHA-ARUMERU'
    ward.regionId; // 'TZ-REG-ARUSHA'

    // Records compare by value, so they work in sets and as map keys.
    ward == TanzaniaGeo.getWardById('TZ-WRD-ARUSHA-ARUMERU-AKHERI'); // true

    // toJson() uses the dataset's own field names.
    jsonEncode(TanzaniaGeo.getRegionById('TZ-REG-ARUSHA'));
    // '{"id":"TZ-REG-ARUSHA","name":"Arusha","level":"region","country_code":"TZ","parent_id":null}'
    // #endregion records
    same(ward.level, LocationLevel.ward);
    same(ward == TanzaniaGeo.getWardById('TZ-WRD-ARUSHA-ARUMERU-AKHERI'), true);
    same({ward}.contains(TanzaniaGeo.getWardById('TZ-WRD-ARUSHA-ARUMERU-AKHERI')), true);
    same(
      jsonEncode(TanzaniaGeo.getRegionById('TZ-REG-ARUSHA')),
      '{"id":"TZ-REG-ARUSHA","name":"Arusha","level":"region","country_code":"TZ","parent_id":null}',
    );
    same(
      jsonEncode(ward),
      '{"id":"TZ-WRD-ARUSHA-ARUMERU-AKHERI","name":"Akheri","level":"ward","country_code":"TZ",'
          '"parent_id":"TZ-DIS-ARUSHA-ARUMERU","district_id":"TZ-DIS-ARUSHA-ARUMERU","region_id":"TZ-REG-ARUSHA"}',
    );
  }

  {
    // #region options
    TanzaniaGeo.searchWards('ma', within: 'TZ-REG-TANGA', limit: 10); // 10 wards of Tanga region
    TanzaniaGeo.searchLocations('morogro', fuzzy: true); // the region Morogoro, then the district
    TanzaniaGeo.getWardByName('Majengo', within: 'TZ-DIS-TANGA-TANGA'); // the Majengo in Tanga district
    // #endregion options
    same(TanzaniaGeo.searchWards('ma', within: 'TZ-REG-TANGA', limit: 10).length, 10);
    same(
      [for (final l in TanzaniaGeo.searchLocations('morogro', fuzzy: true)) l.id],
      ['TZ-REG-MOROGORO', 'TZ-DIS-MOROGORO-MOROGORO'],
    );
    same(
      TanzaniaGeo.getWardByName('Majengo', within: 'TZ-DIS-TANGA-TANGA')!.id,
      'TZ-WRD-TANGA-TANGA-MAJENGO',
    );
  }

  {
    AmbiguousNameException? caught;
    // #region errors
    try {
      TanzaniaGeo.getWardByName('Majengo');
    } on AmbiguousNameException catch (error) {
      error.query; // 'Majengo'
      error.matches.length; // 20 wards, each with its districtId and regionId
      caught = error;
    }

    // limit must be 1 or more, even when the query is empty.
    throwsA<RangeError>(() => TanzaniaGeo.searchWards('ma', limit: 0)); // true
    throwsA<RangeError>(() => TanzaniaGeo.searchWards('', limit: 0)); // true
    // #endregion errors
    same(caught is TanzaniaGeoException, true);
    same(caught!.query, 'Majengo');
    same(caught.matches.length, 20);
    same(throwsA<RangeError>(() => TanzaniaGeo.searchWards('ma', limit: 0)), true);
    same(throwsA<RangeError>(() => TanzaniaGeo.searchWards('', limit: 0)), true);
    same(throwsA<ArgumentError>(() => TanzaniaGeo.searchWards('ma', limit: 0)), true);
  }

  {
    // #region info
    final info = TanzaniaGeo.getDatasetInfo();

    info.datasetVersion; // '0.1.0'
    info.schemaVersion; // '1.0.0'
    info.contractVersion; // '1.0.0'
    info.recordCounts.wards; // 4080
    TanzaniaGeo.version; // '0.1.0', the package itself
    // #endregion info
    same([info.datasetVersion, info.schemaVersion, info.contractVersion], ['0.1.0', '1.0.0', '1.0.0']);
    same(
      [info.recordCounts.regions, info.recordCounts.districts, info.recordCounts.wards],
      [31, 154, 4080],
    );
    same(TanzaniaGeo.version, '0.1.0');
  }

  print('dart/sdk: ok');
}
