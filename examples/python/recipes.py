# The recipes shown in the guide, as running code.
# Run by scripts/verify-examples.mjs.
import sqlite3

from tanzania_geo import (
    get_districts_by_region,
    get_location_by_id,
    get_location_hierarchy,
    get_regions,
    get_ward_by_id,
    get_wards_by_district,
    get_wards_by_region,
    search_locations,
)

# region region-options
region_choices = [(region.id, region.name) for region in get_regions()]
# [('TZ-REG-ARUSHA', 'Arusha'), ... 31 in all]
# endregion region-options
assert len(region_choices) == 31 and region_choices[0] == ("TZ-REG-ARUSHA", "Arusha")


# region district-options
def district_choices(region_id: str) -> list[tuple[str, str]]:
    return [(district.id, district.name) for district in get_districts_by_region(region_id)]


len(district_choices("TZ-REG-ARUSHA"))  # 6
district_choices("")                    # []: nothing selected yet, and no special case needed
# endregion district-options
assert len(district_choices("TZ-REG-ARUSHA")) == 6 and district_choices("") == []


# region ward-options
def ward_choices(district_id: str) -> list[tuple[str, str]]:
    return [(ward.id, ward.name) for ward in get_wards_by_district(district_id)]


len(ward_choices("TZ-DIS-ARUSHA-ARUMERU"))  # 53
# endregion ward-options
assert len(ward_choices("TZ-DIS-ARUSHA-ARUMERU")) == 53


# region validate-id
def is_location_id(value: object) -> bool:
    """Is this an identifier in the dataset at all?"""
    return isinstance(value, str) and get_location_by_id(value) is not None


def is_valid_address(region_id: str, district_id: str, ward_id: str) -> bool:
    """Do the three identifiers a form sent belong together?"""
    ward = get_ward_by_id(ward_id) if isinstance(ward_id, str) else None
    return ward is not None and ward.district_id == district_id and ward.region_id == region_id


is_location_id("TZ-REG-ARUSHA")  # True
is_location_id("Arusha")         # False: that is a name, not an identifier

is_valid_address("TZ-REG-ARUSHA", "TZ-DIS-ARUSHA-ARUMERU", "TZ-WRD-ARUSHA-ARUMERU-AKHERI")  # True
is_valid_address("TZ-REG-TANGA", "TZ-DIS-ARUSHA-ARUMERU", "TZ-WRD-ARUSHA-ARUMERU-AKHERI")   # False
# endregion validate-id
assert is_location_id("TZ-REG-ARUSHA") is True
assert is_location_id("Arusha") is False
assert is_location_id(42) is False
assert is_valid_address("TZ-REG-ARUSHA", "TZ-DIS-ARUSHA-ARUMERU", "TZ-WRD-ARUSHA-ARUMERU-AKHERI") is True
assert is_valid_address("TZ-REG-TANGA", "TZ-DIS-ARUSHA-ARUMERU", "TZ-WRD-ARUSHA-ARUMERU-AKHERI") is False


# region search
def suggest(text: str) -> list[dict[str, str]]:
    return [
        {
            "id": location.id,
            "label": ", ".join(part.name for part in reversed(get_location_hierarchy(location.id))),
        }
        for location in search_locations(text, limit=8, fuzzy=True)
    ]


suggest("kariako")
# [{'id': 'TZ-WRD-DAR-ES-SALAAM-ILALA-KARIAKOO', 'label': 'Kariakoo, Ilala, Dar es Salaam'}]
# endregion search
assert suggest("kariako") == [{"id": "TZ-WRD-DAR-ES-SALAAM-ILALA-KARIAKOO", "label": "Kariakoo, Ilala, Dar es Salaam"}]
assert len(suggest("ma")) == 8 and suggest("") == []

# region districts-in-region
districts = get_districts_by_region("TZ-REG-DAR-ES-SALAAM")

[district.name for district in districts]
# ['Ilala', 'Kigamboni', 'Kinondoni', 'Temeke', 'Ubungo']
# endregion districts-in-region
assert [district.name for district in districts] == ["Ilala", "Kigamboni", "Kinondoni", "Temeke", "Ubungo"]

# region wards-in-district
wards = get_wards_by_district("TZ-DIS-DAR-ES-SALAAM-ILALA")

len(wards)                                     # 36
any(ward.name == "Kariakoo" for ward in wards)  # True
# endregion wards-in-district
assert len(wards) == 36 and any(ward.name == "Kariakoo" for ward in wards)

# region store-ids
db = sqlite3.connect(":memory:")
db.execute(
    """
    CREATE TABLE customers (
        id          INTEGER PRIMARY KEY,
        name        TEXT NOT NULL,
        ward_id     VARCHAR(64) NOT NULL,   -- the identifier you store
        district_id VARCHAR(64) NOT NULL,   -- copied from the ward, for filtering
        region_id   VARCHAR(64) NOT NULL
    )
    """
)

# Saving: look the ward up once and copy its three identifiers.
ward = get_ward_by_id("TZ-WRD-ARUSHA-ARUMERU-AKHERI")
db.execute(
    "INSERT INTO customers (name, ward_id, district_id, region_id) VALUES (?, ?, ?, ?)",
    ("Neema", ward.id, ward.district_id, ward.region_id),
)

# Filtering by region is then an ordinary indexed comparison.
in_arusha = db.execute(
    "SELECT name FROM customers WHERE region_id = ?", ("TZ-REG-ARUSHA",)
).fetchall()
# [('Neema',)]

# Showing: turn the stored identifier back into names when you display it.
(stored_ward_id,) = db.execute("SELECT ward_id FROM customers WHERE name = 'Neema'").fetchone()
path = get_location_hierarchy(stored_ward_id)
address = ", ".join(part.name for part in reversed(path)) if path else "Unknown location"
# 'Akheri, Arumeru, Arusha'
# endregion store-ids
assert in_arusha == [("Neema",)]
assert address == "Akheri, Arumeru, Arusha"

# region filter-by-region
ward_ids = {ward.id for ward in get_wards_by_region("TZ-REG-MWANZA")}

len(ward_ids)  # 192: every ward in Mwanza region
# endregion filter-by-region
assert len(ward_ids) == 192

print("python/recipes: ok")
