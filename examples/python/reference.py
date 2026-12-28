# One example per operation of the API contract, shown in the API reference.
# Run by scripts/verify-examples.mjs.
from tanzania_geo import (
    AmbiguousNameError,
    get_all_locations,
    get_children,
    get_dataset_info,
    get_district_by_id,
    get_district_by_name,
    get_districts,
    get_districts_by_region,
    get_location_by_id,
    get_location_hierarchy,
    get_parent,
    get_region_by_id,
    get_region_by_name,
    get_regions,
    get_ward_by_id,
    get_ward_by_name,
    get_wards,
    get_wards_by_district,
    get_wards_by_region,
    search_districts,
    search_key,
    search_locations,
    search_regions,
    search_wards,
)


def names(locations):
    return [location.name for location in locations]


# region get_regions
regions = get_regions()

len(regions)  # 31
regions[0]    # Region(id='TZ-REG-ARUSHA', name='Arusha', level='region', country_code='TZ', parent_id=None)
# endregion get_regions
assert len(regions) == 31
assert repr(regions[0]) == "Region(id='TZ-REG-ARUSHA', name='Arusha', level='region', country_code='TZ', parent_id=None)"

# region get_districts
districts = get_districts()

len(districts)     # 154
districts[0].name  # 'Arumeru'
# endregion get_districts
assert len(districts) == 154 and districts[0].name == "Arumeru"

# region get_wards
wards = get_wards()

len(wards)   # 4080
wards[0].id  # 'TZ-WRD-SINGIDA-MANYONI-AGHONDI': name order, not grouped by district
# endregion get_wards
assert len(wards) == 4080 and wards[0].id == "TZ-WRD-SINGIDA-MANYONI-AGHONDI"

# region get_all_locations
everything = get_all_locations()

len(everything)        # 4265
everything[0].level    # 'region': the 31 regions come first
everything[31].level   # 'district': then the 154 districts
everything[185].level  # 'ward': then the 4,080 wards
# endregion get_all_locations
assert len(everything) == 4265
assert [everything[i].level for i in (0, 30, 31, 184, 185)] == ["region", "region", "district", "district", "ward"]

# region get_districts_by_region
districts = get_districts_by_region("TZ-REG-ARUSHA")
# Arumeru, Arusha, Karatu, Longido, Monduli, Ngorongoro

get_districts_by_region("TZ-REG-NOWHERE")  # []
# endregion get_districts_by_region
assert names(districts) == ["Arumeru", "Arusha", "Karatu", "Longido", "Monduli", "Ngorongoro"]
assert get_districts_by_region("TZ-REG-NOWHERE") == []

# region get_wards_by_district
wards = get_wards_by_district("TZ-DIS-ARUSHA-ARUMERU")

len(wards)     # 53
wards[0].name  # 'Akheri'
# endregion get_wards_by_district
assert len(wards) == 53 and wards[0].name == "Akheri"

# region get_wards_by_region
wards = get_wards_by_region("TZ-REG-ARUSHA")

len(wards)  # 158, from all six districts of Arusha
# endregion get_wards_by_region
assert len(wards) == 158 and len({w.district_id for w in wards}) == 6

# region get_children
len(get_children("TZ-REG-ARUSHA"))            # 6 districts
len(get_children("TZ-DIS-ARUSHA-ARUMERU"))    # 53 wards
get_children("TZ-WRD-ARUSHA-ARUMERU-AKHERI")  # []: a ward has no children
# endregion get_children
assert len(get_children("TZ-REG-ARUSHA")) == 6
assert len(get_children("TZ-DIS-ARUSHA-ARUMERU")) == 53
assert get_children("TZ-WRD-ARUSHA-ARUMERU-AKHERI") == []

# region get_region_by_id
get_region_by_id("TZ-REG-ARUSHA").name     # 'Arusha'
get_region_by_id("tz-reg-arusha")          # None: identifiers are matched exactly
get_region_by_id("TZ-DIS-ARUSHA-ARUMERU")  # None: that is a district
# endregion get_region_by_id
assert get_region_by_id("TZ-REG-ARUSHA").name == "Arusha"
assert get_region_by_id("tz-reg-arusha") is None
assert get_region_by_id("TZ-DIS-ARUSHA-ARUMERU") is None

# region get_district_by_id
district = get_district_by_id("TZ-DIS-ARUSHA-ARUMERU")

district.name       # 'Arumeru'
district.region_id  # 'TZ-REG-ARUSHA'
# endregion get_district_by_id
assert (district.name, district.region_id) == ("Arumeru", "TZ-REG-ARUSHA")

# region get_ward_by_id
ward = get_ward_by_id("TZ-WRD-ARUSHA-ARUMERU-AKHERI")

ward.name         # 'Akheri'
ward.district_id  # 'TZ-DIS-ARUSHA-ARUMERU'
ward.region_id    # 'TZ-REG-ARUSHA'
# endregion get_ward_by_id
assert (ward.name, ward.district_id, ward.region_id) == ("Akheri", "TZ-DIS-ARUSHA-ARUMERU", "TZ-REG-ARUSHA")

# region get_location_by_id
get_location_by_id("TZ-REG-ARUSHA").level          # 'region'
get_location_by_id("TZ-DIS-ARUSHA-ARUMERU").level  # 'district'
get_location_by_id("not-an-id")                    # None
# endregion get_location_by_id
assert get_location_by_id("TZ-REG-ARUSHA").level == "region"
assert get_location_by_id("TZ-DIS-ARUSHA-ARUMERU").level == "district"
assert get_location_by_id("not-an-id") is None

# region get_parent
get_parent("TZ-WRD-ARUSHA-ARUMERU-AKHERI").id  # 'TZ-DIS-ARUSHA-ARUMERU'
get_parent("TZ-DIS-ARUSHA-ARUMERU").id         # 'TZ-REG-ARUSHA'
get_parent("TZ-REG-ARUSHA")                    # None: a region has no parent
# endregion get_parent
assert get_parent("TZ-WRD-ARUSHA-ARUMERU-AKHERI").id == "TZ-DIS-ARUSHA-ARUMERU"
assert get_parent("TZ-DIS-ARUSHA-ARUMERU").id == "TZ-REG-ARUSHA"
assert get_parent("TZ-REG-ARUSHA") is None

# region get_location_hierarchy
path = get_location_hierarchy("TZ-WRD-ARUSHA-ARUMERU-AKHERI")
# [region Arusha, district Arumeru, ward Akheri]

", ".join(location.name for location in reversed(path))  # 'Akheri, Arumeru, Arusha'
get_location_hierarchy("not-an-id")                      # None
# endregion get_location_hierarchy
assert names(path) == ["Arusha", "Arumeru", "Akheri"]
assert ", ".join(location.name for location in reversed(path)) == "Akheri, Arumeru, Arusha"
assert get_location_hierarchy("not-an-id") is None

# region get_region_by_name
get_region_by_name("Dar es Salaam").id  # 'TZ-REG-DAR-ES-SALAAM'
get_region_by_name("DAR-ES-SALAAM").id  # the same: case and punctuation are ignored
get_region_by_name("Atlantis")          # None
# endregion get_region_by_name
assert get_region_by_name("Dar es Salaam").id == "TZ-REG-DAR-ES-SALAAM"
assert get_region_by_name("DAR-ES-SALAAM").id == "TZ-REG-DAR-ES-SALAAM"
assert get_region_by_name("Atlantis") is None

# region get_district_by_name
get_district_by_name("hanang").name                        # "Hanang'": the apostrophe is ignored
get_district_by_name("Arusha", within="TZ-REG-ARUSHA").id  # 'TZ-DIS-ARUSHA-ARUSHA'
get_district_by_name("Arusha", within="TZ-REG-TANGA")      # None: Tanga has no such district
# endregion get_district_by_name
assert get_district_by_name("hanang").name == "Hanang'"
assert get_district_by_name("Arusha", within="TZ-REG-ARUSHA").id == "TZ-DIS-ARUSHA-ARUSHA"
assert get_district_by_name("Arusha", within="TZ-REG-TANGA") is None

# region get_ward_by_name
get_ward_by_name("Akheri").id  # 'TZ-WRD-ARUSHA-ARUMERU-AKHERI': only one ward has this name

try:
    get_ward_by_name("Majengo")
except AmbiguousNameError as error:
    len(error.matches)  # 20 wards are named Majengo

get_ward_by_name("Majengo", within="TZ-DIS-TANGA-TANGA").id  # 'TZ-WRD-TANGA-TANGA-MAJENGO'
# endregion get_ward_by_name
assert get_ward_by_name("Akheri").id == "TZ-WRD-ARUSHA-ARUMERU-AKHERI"
try:
    get_ward_by_name("Majengo")
    raise AssertionError("expected AmbiguousNameError")
except AmbiguousNameError as error:
    assert len(error.matches) == 20
assert get_ward_by_name("Majengo", within="TZ-DIS-TANGA-TANGA").id == "TZ-WRD-TANGA-TANGA-MAJENGO"

# region search_regions
regions = search_regions("kusini")
# Kusini Pemba, Kusini Unguja

search_regions("pemba")  # Kaskazini Pemba, Kusini Pemba: a later word matches too
# endregion search_regions
assert names(regions) == ["Kusini Pemba", "Kusini Unguja"]
assert names(search_regions("pemba")) == ["Kaskazini Pemba", "Kusini Pemba"]

# region search_districts
districts = search_districts("mo")
# Momba, Monduli, Morogoro, Moshi, then Bagamoyo, which only contains "mo"

search_districts("mo", within="TZ-REG-KILIMANJARO")  # Moshi
# endregion search_districts
assert names(districts) == ["Momba", "Monduli", "Morogoro", "Moshi", "Bagamoyo"]
assert names(search_districts("mo", within="TZ-REG-KILIMANJARO")) == ["Moshi"]

# region search_wards
wards = search_wards("kino")
# Kinole, Kinondoni

len(search_wards("ma", within="TZ-REG-TANGA", limit=10))  # 10 of the 60 matches in Tanga
search_wards("kariako", fuzzy=True)                       # Kariakoo: one letter is missing
# endregion search_wards
assert names(wards) == ["Kinole", "Kinondoni"]
assert len(search_wards("ma", within="TZ-REG-TANGA")) == 60
assert len(search_wards("ma", within="TZ-REG-TANGA", limit=10)) == 10
assert names(search_wards("kariako", fuzzy=True)) == ["Kariakoo"]

# region search_locations
results = search_locations("moro")
# region Morogoro, district Morogoro, ward Morotonga, ward Mchomoro

search_locations("morogro")              # []: no name contains this spelling
search_locations("morogro", fuzzy=True)  # region Morogoro, district Morogoro
len(search_locations("ma", limit=8))     # 8 of 729
# endregion search_locations
assert [f"{r.level} {r.name}" for r in results] == [
    "region Morogoro",
    "district Morogoro",
    "ward Morotonga",
    "ward Mchomoro",
]
assert search_locations("morogro") == []
assert [f"{r.level} {r.name}" for r in search_locations("morogro", fuzzy=True)] == ["region Morogoro", "district Morogoro"]
assert len(search_locations("ma")) == 729 and len(search_locations("ma", limit=8)) == 8
try:
    search_locations("ma", limit=0)
    raise AssertionError("expected ValueError")
except ValueError:
    pass

# region get_dataset_info
info = get_dataset_info()
# DatasetInfo(dataset_version='0.1.0', schema_version='1.0.0', contract_version='1.0.0',
#             country_code='TZ', record_counts=RecordCounts(regions=31, districts=154, wards=4080))

info.record_counts.wards  # 4080
# endregion get_dataset_info
assert (info.dataset_version, info.schema_version, info.contract_version, info.country_code) == ("0.1.0", "1.0.0", "1.0.0", "TZ")
assert (info.record_counts.regions, info.record_counts.districts, info.record_counts.wards) == (31, 154, 4080)
assert repr(info) == (
    "DatasetInfo(dataset_version='0.1.0', schema_version='1.0.0', contract_version='1.0.0', "
    "country_code='TZ', record_counts=RecordCounts(regions=31, districts=154, wards=4080))"
)

# region search_key
search_key("NG’APA")                           # 'ngapa'
search_key("Dar-es-Salaam")                    # 'dar es salaam'
search_key("Hanang'") == search_key("hanang")  # True
# endregion search_key
assert search_key("NG’APA") == "ngapa"
assert search_key("Dar-es-Salaam") == "dar es salaam"
assert search_key("Hanang'") == search_key("hanang")

print("python/reference: ok")
