# Run by scripts/verify-examples.mjs. The site shows the part between the
# region markers; the assertions after it keep the comments true.

# region quick-start
from tanzania_geo import (
    get_districts_by_region,
    get_regions,
    get_wards_by_district,
    search_locations,
)

regions = get_regions()
# 31 regions in name order: Arusha, Dar es Salaam, Dodoma, ...

districts = get_districts_by_region("TZ-REG-ARUSHA")
# Arumeru, Arusha, Karatu, Longido, Monduli, Ngorongoro

wards = get_wards_by_district("TZ-DIS-ARUSHA-ARUMERU")
# 53 wards in name order, starting with Akheri

results = search_locations("Morogoro")
# the region Morogoro, then the district Morogoro
# endregion quick-start

assert len(regions) == 31
assert [r.name for r in regions[:3]] == ["Arusha", "Dar es Salaam", "Dodoma"]
assert [d.name for d in districts] == ["Arumeru", "Arusha", "Karatu", "Longido", "Monduli", "Ngorongoro"]
assert len(wards) == 53 and wards[0].name == "Akheri"
assert [r.id for r in results] == ["TZ-REG-MOROGORO", "TZ-DIS-MOROGORO-MOROGORO"]

# region record
ward = wards[0]
# Ward(id='TZ-WRD-ARUSHA-ARUMERU-AKHERI', name='Akheri', level='ward', country_code='TZ',
#      parent_id='TZ-DIS-ARUSHA-ARUMERU', district_id='TZ-DIS-ARUSHA-ARUMERU',
#      region_id='TZ-REG-ARUSHA')

ward.name         # 'Akheri'
ward.district_id  # 'TZ-DIS-ARUSHA-ARUMERU'
# endregion record

assert (ward.id, ward.name, ward.level, ward.country_code) == ("TZ-WRD-ARUSHA-ARUMERU-AKHERI", "Akheri", "ward", "TZ")
assert ward.parent_id == ward.district_id == "TZ-DIS-ARUSHA-ARUMERU"
assert ward.region_id == "TZ-REG-ARUSHA"
assert "district_id='TZ-DIS-ARUSHA-ARUMERU'" in repr(ward)

print("python/quick_start: ok")
