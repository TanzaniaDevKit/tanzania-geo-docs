// One example per operation of the API contract, shown in the API reference.
// Run by scripts/verify-examples.mjs.
// ignore_for_file: avoid_print, unnecessary_statements

import 'package:tanzania_geo/tanzania_geo.dart';

void same(Object? actual, Object? expected) {
  if ('$actual' != '$expected') {
    throw StateError('expected $expected\nreceived $actual');
  }
}

List<String> names(Iterable<Location> locations) => [for (final l in locations) l.name];

void main() {
  {
    // #region get_regions
    final regions = TanzaniaGeo.getRegions();

    regions.length; // 31
    regions.first; // Region(TZ-REG-ARUSHA, Arusha)
    regions.first.parentId; // null
    // #endregion get_regions
    same(regions.length, 31);
    same(regions.first, 'Region(TZ-REG-ARUSHA, Arusha)');
    same(regions.first.parentId, null);
  }

  {
    // #region get_districts
    final districts = TanzaniaGeo.getDistricts();

    districts.length; // 154
    districts.first.name; // 'Arumeru'
    // #endregion get_districts
    same(districts.length, 154);
    same(districts.first.name, 'Arumeru');
  }

  {
    // #region get_wards
    final wards = TanzaniaGeo.getWards();

    wards.length; // 4080
    wards.first.id; // 'TZ-WRD-SINGIDA-MANYONI-AGHONDI': name order, not grouped by district
    // #endregion get_wards
    same(wards.length, 4080);
    same(wards.first.id, 'TZ-WRD-SINGIDA-MANYONI-AGHONDI');
  }

  {
    // #region get_all_locations
    final all = TanzaniaGeo.getAllLocations();

    all.length; // 4265
    all[0].level; // LocationLevel.region: the 31 regions come first
    all[31].level; // LocationLevel.district: then the 154 districts
    all[185].level; // LocationLevel.ward: then the 4,080 wards
    // #endregion get_all_locations
    same(all.length, 4265);
    same([all[0].level, all[30].level, all[31].level, all[184].level, all[185].level], [
      LocationLevel.region,
      LocationLevel.region,
      LocationLevel.district,
      LocationLevel.district,
      LocationLevel.ward,
    ]);
  }

  {
    // #region get_districts_by_region
    final districts = TanzaniaGeo.getDistrictsByRegion('TZ-REG-ARUSHA');
    // Arumeru, Arusha, Karatu, Longido, Monduli, Ngorongoro

    TanzaniaGeo.getDistrictsByRegion('TZ-REG-NOWHERE'); // []
    // #endregion get_districts_by_region
    same(names(districts), ['Arumeru', 'Arusha', 'Karatu', 'Longido', 'Monduli', 'Ngorongoro']);
    same(TanzaniaGeo.getDistrictsByRegion('TZ-REG-NOWHERE'), []);
  }

  {
    // #region get_wards_by_district
    final wards = TanzaniaGeo.getWardsByDistrict('TZ-DIS-ARUSHA-ARUMERU');

    wards.length; // 53
    wards.first.name; // 'Akheri'
    // #endregion get_wards_by_district
    same(wards.length, 53);
    same(wards.first.name, 'Akheri');
  }

  {
    // #region get_wards_by_region
    final wards = TanzaniaGeo.getWardsByRegion('TZ-REG-ARUSHA');

    wards.length; // 158, from all six districts of Arusha
    // #endregion get_wards_by_region
    same(wards.length, 158);
    same({for (final w in wards) w.districtId}.length, 6);
  }

  {
    // #region get_children
    TanzaniaGeo.getChildren('TZ-REG-ARUSHA').length; // 6 districts
    TanzaniaGeo.getChildren('TZ-DIS-ARUSHA-ARUMERU').length; // 53 wards
    TanzaniaGeo.getChildren('TZ-WRD-ARUSHA-ARUMERU-AKHERI'); // []: a ward has no children
    // #endregion get_children
    same(TanzaniaGeo.getChildren('TZ-REG-ARUSHA').length, 6);
    same(TanzaniaGeo.getChildren('TZ-DIS-ARUSHA-ARUMERU').length, 53);
    same(TanzaniaGeo.getChildren('TZ-WRD-ARUSHA-ARUMERU-AKHERI'), []);
  }

  {
    // #region get_region_by_id
    TanzaniaGeo.getRegionById('TZ-REG-ARUSHA')?.name; // 'Arusha'
    TanzaniaGeo.getRegionById('tz-reg-arusha'); // null: identifiers are matched exactly
    TanzaniaGeo.getRegionById('TZ-DIS-ARUSHA-ARUMERU'); // null: that is a district
    // #endregion get_region_by_id
    same(TanzaniaGeo.getRegionById('TZ-REG-ARUSHA')?.name, 'Arusha');
    same(TanzaniaGeo.getRegionById('tz-reg-arusha'), null);
    same(TanzaniaGeo.getRegionById('TZ-DIS-ARUSHA-ARUMERU'), null);
  }

  {
    // #region get_district_by_id
    final district = TanzaniaGeo.getDistrictById('TZ-DIS-ARUSHA-ARUMERU');

    district?.name; // 'Arumeru'
    district?.regionId; // 'TZ-REG-ARUSHA'
    // #endregion get_district_by_id
    same([district?.name, district?.regionId], ['Arumeru', 'TZ-REG-ARUSHA']);
  }

  {
    // #region get_ward_by_id
    final ward = TanzaniaGeo.getWardById('TZ-WRD-ARUSHA-ARUMERU-AKHERI');

    ward?.name; // 'Akheri'
    ward?.districtId; // 'TZ-DIS-ARUSHA-ARUMERU'
    ward?.regionId; // 'TZ-REG-ARUSHA'
    // #endregion get_ward_by_id
    same([ward?.name, ward?.districtId, ward?.regionId],
        ['Akheri', 'TZ-DIS-ARUSHA-ARUMERU', 'TZ-REG-ARUSHA']);
  }

  {
    // #region get_location_by_id
    TanzaniaGeo.getLocationById('TZ-REG-ARUSHA')?.level; // LocationLevel.region
    TanzaniaGeo.getLocationById('TZ-DIS-ARUSHA-ARUMERU')?.level; // LocationLevel.district
    TanzaniaGeo.getLocationById('not-an-id'); // null
    // #endregion get_location_by_id
    same(TanzaniaGeo.getLocationById('TZ-REG-ARUSHA')?.level, LocationLevel.region);
    same(TanzaniaGeo.getLocationById('TZ-DIS-ARUSHA-ARUMERU')?.level, LocationLevel.district);
    same(TanzaniaGeo.getLocationById('not-an-id'), null);
  }

  {
    // #region get_parent
    TanzaniaGeo.getParent('TZ-WRD-ARUSHA-ARUMERU-AKHERI')?.id; // 'TZ-DIS-ARUSHA-ARUMERU'
    TanzaniaGeo.getParent('TZ-DIS-ARUSHA-ARUMERU')?.id; // 'TZ-REG-ARUSHA'
    TanzaniaGeo.getParent('TZ-REG-ARUSHA'); // null: a region has no parent
    // #endregion get_parent
    same(TanzaniaGeo.getParent('TZ-WRD-ARUSHA-ARUMERU-AKHERI')?.id, 'TZ-DIS-ARUSHA-ARUMERU');
    same(TanzaniaGeo.getParent('TZ-DIS-ARUSHA-ARUMERU')?.id, 'TZ-REG-ARUSHA');
    same(TanzaniaGeo.getParent('TZ-REG-ARUSHA'), null);
  }

  {
    // #region get_location_hierarchy
    final path = TanzaniaGeo.getLocationHierarchy('TZ-WRD-ARUSHA-ARUMERU-AKHERI');
    // [Region(TZ-REG-ARUSHA, Arusha), District(TZ-DIS-ARUSHA-ARUMERU, Arumeru),
    //  Ward(TZ-WRD-ARUSHA-ARUMERU-AKHERI, Akheri)]

    path?.reversed.map((location) => location.name).join(', '); // 'Akheri, Arumeru, Arusha'
    TanzaniaGeo.getLocationHierarchy('not-an-id'); // null
    // #endregion get_location_hierarchy
    same(
      path,
      '[Region(TZ-REG-ARUSHA, Arusha), District(TZ-DIS-ARUSHA-ARUMERU, Arumeru), '
      'Ward(TZ-WRD-ARUSHA-ARUMERU-AKHERI, Akheri)]',
    );
    same(path?.reversed.map((location) => location.name).join(', '), 'Akheri, Arumeru, Arusha');
    same(TanzaniaGeo.getLocationHierarchy('not-an-id'), null);
  }

  {
    // #region get_region_by_name
    TanzaniaGeo.getRegionByName('Dar es Salaam')?.id; // 'TZ-REG-DAR-ES-SALAAM'
    TanzaniaGeo.getRegionByName('DAR-ES-SALAAM')?.id; // the same: case and punctuation are ignored
    TanzaniaGeo.getRegionByName('Atlantis'); // null
    // #endregion get_region_by_name
    same(TanzaniaGeo.getRegionByName('Dar es Salaam')?.id, 'TZ-REG-DAR-ES-SALAAM');
    same(TanzaniaGeo.getRegionByName('DAR-ES-SALAAM')?.id, 'TZ-REG-DAR-ES-SALAAM');
    same(TanzaniaGeo.getRegionByName('Atlantis'), null);
  }

  {
    // #region get_district_by_name
    TanzaniaGeo.getDistrictByName('hanang')?.name; // "Hanang'": the apostrophe is ignored
    TanzaniaGeo.getDistrictByName('Arusha', within: 'TZ-REG-ARUSHA')?.id; // 'TZ-DIS-ARUSHA-ARUSHA'
    TanzaniaGeo.getDistrictByName('Arusha', within: 'TZ-REG-TANGA'); // null: Tanga has no such district
    // #endregion get_district_by_name
    same(TanzaniaGeo.getDistrictByName('hanang')?.name, "Hanang'");
    same(TanzaniaGeo.getDistrictByName('Arusha', within: 'TZ-REG-ARUSHA')?.id, 'TZ-DIS-ARUSHA-ARUSHA');
    same(TanzaniaGeo.getDistrictByName('Arusha', within: 'TZ-REG-TANGA'), null);
  }

  {
    // #region get_ward_by_name
    TanzaniaGeo.getWardByName('Akheri')?.id; // 'TZ-WRD-ARUSHA-ARUMERU-AKHERI': only one ward has this name

    try {
      TanzaniaGeo.getWardByName('Majengo');
    } on AmbiguousNameException catch (e) {
      e.matches.length; // 20 wards are named Majengo
    }

    TanzaniaGeo.getWardByName('Majengo', within: 'TZ-DIS-TANGA-TANGA')?.id; // 'TZ-WRD-TANGA-TANGA-MAJENGO'
    // #endregion get_ward_by_name
    same(TanzaniaGeo.getWardByName('Akheri')?.id, 'TZ-WRD-ARUSHA-ARUMERU-AKHERI');
    int? caught;
    try {
      TanzaniaGeo.getWardByName('Majengo');
    } on AmbiguousNameException catch (e) {
      caught = e.matches.length;
    }
    same(caught, 20);
    same(TanzaniaGeo.getWardByName('Majengo', within: 'TZ-DIS-TANGA-TANGA')?.id, 'TZ-WRD-TANGA-TANGA-MAJENGO');
  }

  {
    // #region search_regions
    final regions = TanzaniaGeo.searchRegions('kusini');
    // Kusini Pemba, Kusini Unguja

    TanzaniaGeo.searchRegions('pemba'); // Kaskazini Pemba, Kusini Pemba: a later word matches too
    // #endregion search_regions
    same(names(regions), ['Kusini Pemba', 'Kusini Unguja']);
    same(names(TanzaniaGeo.searchRegions('pemba')), ['Kaskazini Pemba', 'Kusini Pemba']);
  }

  {
    // #region search_districts
    final districts = TanzaniaGeo.searchDistricts('mo');
    // Momba, Monduli, Morogoro, Moshi, then Bagamoyo, which only contains "mo"

    TanzaniaGeo.searchDistricts('mo', within: 'TZ-REG-KILIMANJARO'); // Moshi
    // #endregion search_districts
    same(names(districts), ['Momba', 'Monduli', 'Morogoro', 'Moshi', 'Bagamoyo']);
    same(names(TanzaniaGeo.searchDistricts('mo', within: 'TZ-REG-KILIMANJARO')), ['Moshi']);
  }

  {
    // #region search_wards
    final wards = TanzaniaGeo.searchWards('kino');
    // Kinole, Kinondoni

    TanzaniaGeo.searchWards('ma', within: 'TZ-REG-TANGA', limit: 10).length; // 10 of the 60 matches in Tanga
    TanzaniaGeo.searchWards('kariako', fuzzy: true); // Kariakoo: one letter is missing
    // #endregion search_wards
    same(names(wards), ['Kinole', 'Kinondoni']);
    same(TanzaniaGeo.searchWards('ma', within: 'TZ-REG-TANGA').length, 60);
    same(TanzaniaGeo.searchWards('ma', within: 'TZ-REG-TANGA', limit: 10).length, 10);
    same(names(TanzaniaGeo.searchWards('kariako', fuzzy: true)), ['Kariakoo']);
  }

  {
    // #region search_locations
    final results = TanzaniaGeo.searchLocations('moro');
    // region Morogoro, district Morogoro, ward Morotonga, ward Mchomoro

    TanzaniaGeo.searchLocations('morogro'); // []: no name contains this spelling
    TanzaniaGeo.searchLocations('morogro', fuzzy: true); // region Morogoro, district Morogoro
    TanzaniaGeo.searchLocations('ma', limit: 8).length; // 8 of 729
    // #endregion search_locations
    List<String> describe(List<Location> list) => [for (final r in list) '${r.level.name} ${r.name}'];
    same(describe(results), ['region Morogoro', 'district Morogoro', 'ward Morotonga', 'ward Mchomoro']);
    same(TanzaniaGeo.searchLocations('morogro'), []);
    same(describe(TanzaniaGeo.searchLocations('morogro', fuzzy: true)), ['region Morogoro', 'district Morogoro']);
    same(TanzaniaGeo.searchLocations('ma').length, 729);
    same(TanzaniaGeo.searchLocations('ma', limit: 8).length, 8);
    var threw = false;
    try {
      TanzaniaGeo.searchLocations('ma', limit: 0);
    } on RangeError {
      threw = true;
    }
    same(threw, true);
  }

  {
    // #region get_dataset_info
    final info = TanzaniaGeo.getDatasetInfo();

    info.datasetVersion; // '0.1.0'
    info.schemaVersion; // '1.0.0'
    info.contractVersion; // '1.0.0'
    info.countryCode; // 'TZ'
    info.recordCounts.wards; // 4080
    // #endregion get_dataset_info
    same([info.datasetVersion, info.schemaVersion, info.contractVersion, info.countryCode],
        ['0.1.0', '1.0.0', '1.0.0', 'TZ']);
    same([info.recordCounts.regions, info.recordCounts.districts, info.recordCounts.wards], [31, 154, 4080]);
  }

  {
    // #region search_key
    TanzaniaGeo.searchKey('NG’APA'); // 'ngapa'
    TanzaniaGeo.searchKey('Dar-es-Salaam'); // 'dar es salaam'
    TanzaniaGeo.searchKey("Hanang'") == TanzaniaGeo.searchKey('hanang'); // true
    // #endregion search_key
    same(TanzaniaGeo.searchKey('NG’APA'), 'ngapa');
    same(TanzaniaGeo.searchKey('Dar-es-Salaam'), 'dar es salaam');
    same(TanzaniaGeo.searchKey("Hanang'"), TanzaniaGeo.searchKey('hanang'));
  }

  print('dart/reference: ok');
}
