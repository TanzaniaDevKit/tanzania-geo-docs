// The recipes shown in the guide, as running code.
// Run by scripts/verify-examples.mjs.
// ignore_for_file: avoid_print, unnecessary_statements

import 'package:tanzania_geo/tanzania_geo.dart';

void same(Object? actual, Object? expected) {
  if ('$actual' != '$expected') {
    throw StateError('expected $expected\nreceived $actual');
  }
}

// #region validate-id
/// Is this an identifier in the dataset at all?
bool isLocationId(Object? value) =>
    value is String && TanzaniaGeo.getLocationById(value) != null;

/// Do the three identifiers a client sent belong together?
bool isValidAddress({
  required String regionId,
  required String districtId,
  required String wardId,
}) {
  final ward = TanzaniaGeo.getWardById(wardId);
  return ward != null && ward.districtId == districtId && ward.regionId == regionId;
}
// #endregion validate-id

// #region search
/// The eight best matches for what the user has typed, each with its full path.
List<({String id, String label})> suggest(String text) => [
      for (final location in TanzaniaGeo.searchLocations(text, limit: 8, fuzzy: true))
        (
          id: location.id,
          label: TanzaniaGeo.getLocationHierarchy(location.id)!
              .reversed
              .map((part) => part.name)
              .join(', '),
        ),
    ];
// #endregion search

void main() {
  {
    // #region region-options
    final regionOptions = [
      for (final region in TanzaniaGeo.getRegions()) (value: region.id, label: region.name),
    ];
    // [(label: Arusha, value: TZ-REG-ARUSHA), ... 31 in all]
    // #endregion region-options
    same(regionOptions.length, 31);
    same(regionOptions.first, '(label: Arusha, value: TZ-REG-ARUSHA)');
  }

  {
    // #region district-options
    final districts = TanzaniaGeo.getDistrictsByRegion('TZ-REG-ARUSHA');
    districts.length; // 6

    TanzaniaGeo.getDistrictsByRegion(''); // []: nothing selected yet, and no special case needed
    // #endregion district-options
    same(districts.length, 6);
    same(TanzaniaGeo.getDistrictsByRegion(''), []);
  }

  {
    // #region ward-options
    final wards = TanzaniaGeo.getWardsByDistrict('TZ-DIS-ARUSHA-ARUMERU');
    wards.length; // 53
    // #endregion ward-options
    same(wards.length, 53);
  }

  same(isLocationId('TZ-REG-ARUSHA'), true);
  same(isLocationId('Arusha'), false);
  same(isLocationId(42), false);
  same(
    isValidAddress(
      regionId: 'TZ-REG-ARUSHA',
      districtId: 'TZ-DIS-ARUSHA-ARUMERU',
      wardId: 'TZ-WRD-ARUSHA-ARUMERU-AKHERI',
    ),
    true,
  );
  same(
    isValidAddress(
      regionId: 'TZ-REG-TANGA',
      districtId: 'TZ-DIS-ARUSHA-ARUMERU',
      wardId: 'TZ-WRD-ARUSHA-ARUMERU-AKHERI',
    ),
    false,
  );

  same(suggest('kariako'),
      '[(id: TZ-WRD-DAR-ES-SALAAM-ILALA-KARIAKOO, label: Kariakoo, Ilala, Dar es Salaam)]');
  same(suggest('ma').length, 8);
  same(suggest(''), []);

  {
    // #region districts-in-region
    final districts = TanzaniaGeo.getDistrictsByRegion('TZ-REG-DAR-ES-SALAAM');

    districts.map((district) => district.name).toList();
    // [Ilala, Kigamboni, Kinondoni, Temeke, Ubungo]
    // #endregion districts-in-region
    same(districts.map((district) => district.name).toList(),
        ['Ilala', 'Kigamboni', 'Kinondoni', 'Temeke', 'Ubungo']);
  }

  {
    // #region wards-in-district
    final wards = TanzaniaGeo.getWardsByDistrict('TZ-DIS-DAR-ES-SALAAM-ILALA');

    wards.length; // 36
    wards.any((ward) => ward.name == 'Kariakoo'); // true
    // #endregion wards-in-district
    same(wards.length, 36);
    same(wards.any((ward) => ward.name == 'Kariakoo'), true);
  }

  {
    // #region display-stored
    // Your database holds only the ward's identifier.
    const storedWardId = 'TZ-WRD-ARUSHA-ARUMERU-AKHERI';

    final path = TanzaniaGeo.getLocationHierarchy(storedWardId);
    final address = path == null
        ? 'Unknown location'
        : path.reversed.map((location) => location.name).join(', ');
    // 'Akheri, Arumeru, Arusha'
    // #endregion display-stored
    same(address, 'Akheri, Arumeru, Arusha');
  }

  print('dart/recipes: ok');
}
