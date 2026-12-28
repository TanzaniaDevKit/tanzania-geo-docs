// The prose of the API reference: what each operation of API contract 1.0.0
// does. The contract itself is docs/api-contract.md in tanzania-geo-data, and
// this file follows it. Signatures are not written here: scripts/generate-api.mjs
// reads them from the SDKs.

const ID = { name: "id", text: "An identifier. Matched exactly: identifiers are case-sensitive." };
const WITHIN_SEARCH = {
  name: "within",
  optional: true,
  text: "The identifier of a region or district. Only records inside it are returned. An unknown identifier matches nothing.",
};
const LIMIT = {
  name: "limit",
  optional: true,
  text: "Return at most this many results. An integer of 1 or more. Applied last, after ranking.",
};
const FUZZY = {
  name: "fuzzy",
  optional: true,
  text: "Also return near-misses: names within one edit of a query of 4 to 7 characters, or two edits of a longer one. Off by default.",
};
const QUERY = { name: "query", text: "The text to look for. Compared by search key, so case, accents and apostrophes are ignored." };
const SEARCH_ERRORS = ["invalid_argument"];
const SEARCH_RETURNS =
  "A list, best match first: exact name, then names starting with the query, then names in which a later word starts with it, then names containing it, then (with `fuzzy`) near-misses. An empty query returns an empty list.";

export const GROUPS = [
  {
    title: "Listing",
    intro:
      "Every list is in name order: ascending by search key, ties broken by identifier. An identifier that is unknown, or is of the wrong level, gives an empty list, not an error.",
    operations: [
      {
        id: "get_regions",
        summary: "Returns all 31 regions.",
        params: [],
        returns: "A list of regions in name order.",
      },
      {
        id: "get_districts",
        summary: "Returns all 154 districts, from every region.",
        params: [],
        returns: "A list of districts in name order.",
      },
      {
        id: "get_wards",
        summary: "Returns all 4,080 wards, from every district.",
        params: [],
        returns: "A list of wards in name order. Wards of different districts are interleaved; use `get_wards_by_district` for one district's wards.",
      },
      {
        id: "get_all_locations",
        summary: "Returns every record of every level.",
        params: [],
        returns: "A list of 4,265 records: the regions, then the districts, then the wards, each group in name order.",
        notes: "Because parents come before their children, the list can be inserted into a table with a foreign key on the parent column in the order given.",
      },
      {
        id: "get_districts_by_region",
        summary: "Returns the districts of one region.",
        params: [{ name: "region_id", text: "The identifier of a region." }],
        returns: "A list of districts in name order. Empty if the identifier is unknown or is not a region's.",
      },
      {
        id: "get_wards_by_district",
        summary: "Returns the wards of one district.",
        params: [{ name: "district_id", text: "The identifier of a district." }],
        returns: "A list of wards in name order. Empty if the identifier is unknown or is not a district's.",
      },
      {
        id: "get_wards_by_region",
        summary: "Returns the wards of every district of one region.",
        params: [{ name: "region_id", text: "The identifier of a region." }],
        returns: "A list of wards in name order. Empty if the identifier is unknown or is not a region's.",
      },
      {
        id: "get_children",
        summary: "Returns the records one level below a record: the districts of a region, or the wards of a district.",
        params: [ID],
        returns: "A list in name order. Empty for a ward and for an unknown identifier.",
      },
    ],
  },
  {
    title: "Lookup by identifier",
    intro:
      "Not finding a record is not an error: the result is null (`null`, `None`). A level-specific lookup given an identifier of another level also returns null.",
    operations: [
      {
        id: "get_region_by_id",
        summary: "Returns the region with this identifier.",
        params: [ID],
        returns: "The region, or null.",
      },
      {
        id: "get_district_by_id",
        summary: "Returns the district with this identifier.",
        params: [ID],
        returns: "The district, or null.",
      },
      {
        id: "get_ward_by_id",
        summary: "Returns the ward with this identifier.",
        params: [ID],
        returns: "The ward, or null.",
      },
      {
        id: "get_location_by_id",
        summary: "Returns the record of any level with this identifier.",
        params: [ID],
        returns: "The region, district or ward, or null. Read its `level` to tell which.",
      },
      {
        id: "get_parent",
        summary: "Returns the record one level up: the district of a ward, or the region of a district.",
        params: [ID],
        returns: "The parent record. Null for a region and for an unknown identifier.",
      },
      {
        id: "get_location_hierarchy",
        summary: "Returns the path from the region down to a record.",
        params: [ID],
        returns: "A list, top first, ending with the record itself: one item for a region, two for a district, three for a ward. Null for an unknown identifier.",
        notes: "This is the way to turn a stored ward identifier into an address a person can read.",
      },
    ],
  },
  {
    title: "Lookup by name",
    intro:
      "A record matches when its search key equals the search key of the name given, so case, accents, apostrophes and punctuation are ignored. No match, or a name whose search key is empty, gives null. More than one match raises an ambiguous-name error that carries every match in name order: the SDK never picks one.",
    operations: [
      {
        id: "get_region_by_name",
        summary: "Returns the region with this name.",
        params: [{ name: "name", text: "The name to look up." }],
        returns: "The region, or null.",
        notes: "Region names are unique in dataset 0.1.0, so this lookup cannot be ambiguous today.",
      },
      {
        id: "get_district_by_name",
        summary: "Returns the district with this name.",
        params: [
          { name: "name", text: "The name to look up." },
          { name: "within", optional: true, text: "The identifier of a region. Only districts of that region are considered." },
        ],
        returns: "The district, or null.",
        errors: ["ambiguous_name"],
        notes: "No two districts share a name in dataset 0.1.0, but the operation is specified to raise if that ever changes.",
      },
      {
        id: "get_ward_by_name",
        summary: "Returns the ward with this name.",
        params: [
          { name: "name", text: "The name to look up." },
          { name: "within", optional: true, text: "The identifier of a region or district. Only wards inside it are considered." },
        ],
        returns: "The ward, or null.",
        errors: ["ambiguous_name"],
        notes:
          "246 ward names are ambiguous without `within`. Pass the district whenever you know it. See [Ambiguous locations](/guide/ambiguous-locations).",
      },
    ],
  },
  {
    title: "Search",
    intro:
      "The four search operations share one ranking and one set of options. See [Search and lookup](/guide/search-and-lookup) for the ranking in full.",
    operations: [
      {
        id: "search_regions",
        summary: "Searches region names.",
        params: [QUERY, WITHIN_SEARCH, LIMIT, FUZZY],
        returns: SEARCH_RETURNS,
        errors: SEARCH_ERRORS,
      },
      {
        id: "search_districts",
        summary: "Searches district names.",
        params: [QUERY, WITHIN_SEARCH, LIMIT, FUZZY],
        returns: SEARCH_RETURNS,
        errors: SEARCH_ERRORS,
      },
      {
        id: "search_wards",
        summary: "Searches ward names.",
        params: [QUERY, WITHIN_SEARCH, LIMIT, FUZZY],
        returns: SEARCH_RETURNS,
        errors: SEARCH_ERRORS,
      },
      {
        id: "search_locations",
        summary: "Searches the names of all three levels at once.",
        params: [QUERY, WITHIN_SEARCH, LIMIT, FUZZY],
        returns: `${SEARCH_RETURNS} Within one rank, regions come before districts and districts before wards.`,
        errors: SEARCH_ERRORS,
        notes: "Always pass a `limit` for a search box: a short query such as `ma` matches 729 records.",
      },
    ],
  },
  {
    title: "Other",
    intro: "",
    operations: [
      {
        id: "get_dataset_info",
        summary: "Describes the dataset embedded in the installed package.",
        params: [],
        returns:
          "The dataset version, the schema version, the country code and the record counts. Each SDK also reports the version of the API contract it implements.",
      },
      {
        id: "search_key",
        summary: "Returns the normalised form of a string that the SDKs use to match and sort names.",
        params: [{ name: "value", text: "Any text." }],
        returns:
          "The search key: lower-case, without accents, apostrophes or quotation marks, with every other run of non-alphanumeric characters replaced by one space. Identical in every SDK.",
        notes: "Use it to compare a name you hold with a name from the dataset. Do not store it or show it to users.",
      },
    ],
  },
];

export const OPERATIONS = GROUPS.flatMap((group) => group.operations);

/** How each SDK reports the two errors of the contract. */
export const ERRORS = {
  ambiguous_name: {
    title: "Ambiguous name",
    when: "A by-name lookup matches more than one record.",
    sdk: {
      javascript: "`AmbiguousNameError`, with `matches`",
      python: "`AmbiguousNameError`, with `matches`",
      php: "`AmbiguousNameException`, with `matches`",
      laravel: "`AmbiguousNameException` (the PHP package's), with `matches`",
      dart: "`AmbiguousNameException`, with `matches`",
    },
  },
  invalid_argument: {
    title: "Invalid argument",
    when: "`limit` is not an integer of 1 or more. Raised even when the query is empty.",
    sdk: {
      javascript: "`RangeError`",
      python: "`ValueError` below 1; `TypeError` if not an `int`",
      php: "`InvalidArgumentException` below 1; `TypeError` if not an `int` (with `strict_types`)",
      laravel: "`InvalidArgumentException` below 1. See [the facade note](/sdk/laravel#argument-types)",
      dart: "`RangeError` below 1. A non-integer does not compile",
    },
  },
};

export const SDKS = [
  { key: "javascript", label: "JavaScript / TypeScript", tab: "JavaScript", prefix: "", file: "javascript/reference.mjs", lang: "js" },
  { key: "python", label: "Python", tab: "Python", prefix: "", file: "python/reference.py", lang: "" },
  { key: "php", label: "PHP", tab: "PHP", prefix: "TanzaniaGeo::", file: "php/reference.php", lang: "" },
  { key: "laravel", label: "Laravel", tab: "Laravel", prefix: "Geo::", file: "laravel/reference.php", lang: "" },
  { key: "dart", label: "Dart / Flutter", tab: "Dart", prefix: "TanzaniaGeo.", file: "dart/reference.dart", lang: "" },
];
