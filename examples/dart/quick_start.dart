// Run by scripts/verify-examples.mjs. The site shows the part between the
// region markers; the checks in main() keep the comments true.
// ignore_for_file: avoid_print

// #region quick-start
import 'package:tanzania_geo/tanzania_geo.dart';

final regions = TanzaniaGeo.getRegions();
// 31 regions in name order: Arusha, Dar es Salaam, Dodoma, ...

final districts = TanzaniaGeo.getDistrictsByRegion('TZ-REG-ARUSHA');
// Arumeru, Arusha, Karatu, Longido, Monduli, Ngorongoro

final wards = TanzaniaGeo.getWardsByDistrict('TZ-DIS-ARUSHA-ARUMERU');
// 53 wards in name order, starting with Akheri

final results = TanzaniaGeo.searchLocations('Morogoro');
// the region Morogoro, then the district Morogoro
// #endregion quick-start

// #region record
final ward = wards.first;
// Ward(TZ-WRD-ARUSHA-ARUMERU-AKHERI, Akheri)

final name = ward.name; // 'Akheri'
final districtId = ward.districtId; // 'TZ-DIS-ARUSHA-ARUMERU'
final json = ward.toJson();
// {id: TZ-WRD-ARUSHA-ARUMERU-AKHERI, name: Akheri, level: ward, country_code: TZ,
//  parent_id: TZ-DIS-ARUSHA-ARUMERU, district_id: TZ-DIS-ARUSHA-ARUMERU, region_id: TZ-REG-ARUSHA}
// #endregion record

void same(Object? actual, Object? expected) {
  if ('$actual' != '$expected') {
    throw StateError('expected $expected\nreceived $actual');
  }
}

void main() {
  same(regions.length, 31);
  same(regions.take(3).map((r) => r.name).toList(), ['Arusha', 'Dar es Salaam', 'Dodoma']);
  same(districts.map((d) => d.name).toList(),
      ['Arumeru', 'Arusha', 'Karatu', 'Longido', 'Monduli', 'Ngorongoro']);
  same(wards.length, 53);
  same(wards.first.name, 'Akheri');
  same(results.map((r) => r.id).toList(), ['TZ-REG-MOROGORO', 'TZ-DIS-MOROGORO-MOROGORO']);
  same(ward, 'Ward(TZ-WRD-ARUSHA-ARUMERU-AKHERI, Akheri)');
  same(name, 'Akheri');
  same(districtId, 'TZ-DIS-ARUSHA-ARUMERU');
  same(
    json,
    '{id: TZ-WRD-ARUSHA-ARUMERU-AKHERI, name: Akheri, level: ward, country_code: TZ, '
    'parent_id: TZ-DIS-ARUSHA-ARUMERU, district_id: TZ-DIS-ARUSHA-ARUMERU, region_id: TZ-REG-ARUSHA}',
  );
  print('dart/quick_start: ok');
}
