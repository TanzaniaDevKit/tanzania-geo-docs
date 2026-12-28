# Shown on the Python SDK page. Run by scripts/verify-examples.mjs.
import dataclasses
import json

from tanzania_geo import (
    AmbiguousNameError,
    District,
    Location,
    Region,
    TanzaniaGeoError,
    Ward,
    get_dataset_info,
    get_location_by_id,
    get_regions,
    get_ward_by_id,
    get_ward_by_name,
    search_locations,
    search_wards,
)


# region narrowing
def describe(location: Location) -> str:
    match location:
        case Region():
            return f"{location.name} region"
        case District():
            return f"{location.name} district, in {get_location_by_id(location.region_id).name}"
        case Ward():
            return f"{location.name} ward, in {get_location_by_id(location.district_id).name}"


describe(get_location_by_id("TZ-WRD-ARUSHA-ARUMERU-AKHERI"))
# 'Akheri ward, in Arumeru'
# endregion narrowing
assert describe(get_location_by_id("TZ-WRD-ARUSHA-ARUMERU-AKHERI")) == "Akheri ward, in Arumeru"
assert describe(get_location_by_id("TZ-DIS-ARUSHA-ARUMERU")) == "Arumeru district, in Arusha"
assert describe(get_location_by_id("TZ-REG-ARUSHA")) == "Arusha region"

# region records
ward = get_ward_by_id("TZ-WRD-ARUSHA-ARUMERU-AKHERI")

ward
# Ward(id='TZ-WRD-ARUSHA-ARUMERU-AKHERI', name='Akheri', level='ward', country_code='TZ',
#      parent_id='TZ-DIS-ARUSHA-ARUMERU', district_id='TZ-DIS-ARUSHA-ARUMERU', region_id='TZ-REG-ARUSHA')

# Records are frozen dataclasses: immutable, hashable and comparable by value.
ward == get_ward_by_id(ward.id)  # True
chosen = {ward}                  # usable in sets and as dictionary keys

# As a dictionary or JSON, with the dataset's own field names.
json.dumps(dataclasses.asdict(ward))
# '{"id": "TZ-WRD-ARUSHA-ARUMERU-AKHERI", "name": "Akheri", "level": "ward", "country_code": "TZ", ...}'

# Every call returns a new list, so sorting one does not affect the next.
regions = get_regions()
regions.reverse()
get_regions()[0].name  # still 'Arusha'
# endregion records
assert repr(ward) == (
    "Ward(id='TZ-WRD-ARUSHA-ARUMERU-AKHERI', name='Akheri', level='ward', country_code='TZ', "
    "parent_id='TZ-DIS-ARUSHA-ARUMERU', district_id='TZ-DIS-ARUSHA-ARUMERU', region_id='TZ-REG-ARUSHA')"
)
assert ward == get_ward_by_id(ward.id) and ward in chosen
assert json.loads(json.dumps(dataclasses.asdict(ward))) == {
    "id": "TZ-WRD-ARUSHA-ARUMERU-AKHERI",
    "name": "Akheri",
    "level": "ward",
    "country_code": "TZ",
    "parent_id": "TZ-DIS-ARUSHA-ARUMERU",
    "district_id": "TZ-DIS-ARUSHA-ARUMERU",
    "region_id": "TZ-REG-ARUSHA",
}
assert regions[0].name == "Tanga" and get_regions()[0].name == "Arusha"
try:
    ward.name = "x"  # type: ignore[misc]
except dataclasses.FrozenInstanceError:
    pass
else:
    raise AssertionError("records must be frozen")

# region options
search_wards("ma", within="TZ-REG-TANGA", limit=10)          # 10 wards of Tanga region
search_locations("morogro", fuzzy=True)                      # the region Morogoro, then the district
get_ward_by_name("Majengo", within="TZ-DIS-TANGA-TANGA")     # the Majengo in Tanga district
# endregion options
assert len(search_wards("ma", within="TZ-REG-TANGA", limit=10)) == 10
assert [l.id for l in search_locations("morogro", fuzzy=True)] == [
    "TZ-REG-MOROGORO",
    "TZ-DIS-MOROGORO-MOROGORO",
]
assert get_ward_by_name("Majengo", within="TZ-DIS-TANGA-TANGA").id == "TZ-WRD-TANGA-TANGA-MAJENGO"
try:
    search_wards("ma", "TZ-REG-TANGA")  # type: ignore[misc]
except TypeError:
    pass
else:
    raise AssertionError("options must be keyword-only")


def raises(kind, call) -> bool:
    try:
        call()
    except kind:
        return True
    return False


# region errors
try:
    get_ward_by_name("Majengo")
except AmbiguousNameError as error:
    error.query         # 'Majengo'
    len(error.matches)  # 20 wards, each with its district_id and region_id
    caught = error

# limit must be an int of 1 or more, even when the query is empty.
raises(ValueError, lambda: search_wards("ma", limit=0))    # True
raises(ValueError, lambda: search_wards("", limit=0))      # True
raises(TypeError, lambda: search_wards("ma", limit=1.5))   # True
raises(TypeError, lambda: search_wards("ma", limit=True))  # True: bool is not accepted

# A value of the wrong type is a TypeError.
raises(TypeError, lambda: get_ward_by_id(42))              # True
# endregion errors
assert isinstance(caught, TanzaniaGeoError)
assert caught.query == "Majengo" and len(caught.matches) == 20
assert raises(ValueError, lambda: search_wards("ma", limit=0))
assert raises(ValueError, lambda: search_wards("", limit=0))
assert raises(TypeError, lambda: search_wards("ma", limit=1.5))
assert raises(TypeError, lambda: search_wards("ma", limit=True))
assert raises(TypeError, lambda: search_wards("ma", limit="3"))
assert raises(TypeError, lambda: get_ward_by_id(42))

# region info
info = get_dataset_info()

info.dataset_version       # '0.1.0'
info.schema_version        # '1.0.0'
info.contract_version      # '1.0.0'
info.record_counts.wards   # 4080
# endregion info
assert (info.dataset_version, info.schema_version, info.contract_version) == ("0.1.0", "1.0.0", "1.0.0")
assert (info.record_counts.regions, info.record_counts.districts, info.record_counts.wards) == (31, 154, 4080)

print("python/sdk: ok")
