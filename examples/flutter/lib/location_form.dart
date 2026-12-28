// The Flutter widgets shown in the TanzaniaGeo documentation.
// Analysed and tested by scripts/verify-examples.mjs.

import 'package:material_ui/material_ui.dart';
import 'package:tanzania_geo/tanzania_geo.dart';

// #region form
/// Three dependent dropdowns: region, then district, then ward.
///
/// Calls [onChanged] with the identifier of the chosen ward, or `null` while
/// the choice is incomplete. Store that identifier, not the names.
class LocationForm extends StatefulWidget {
  const LocationForm({super.key, required this.onChanged});

  final ValueChanged<String?> onChanged;

  @override
  State<LocationForm> createState() => _LocationFormState();
}

class _LocationFormState extends State<LocationForm> {
  String? _regionId;
  String? _districtId;
  String? _wardId;

  void _choose({String? regionId, String? districtId, String? wardId}) {
    setState(() {
      _regionId = regionId;
      _districtId = districtId;
      _wardId = wardId;
    });
    widget.onChanged(wardId);
  }

  @override
  Widget build(BuildContext context) {
    final regionId = _regionId;
    final districtId = _districtId;

    // The calls are synchronous and take microseconds, so they can be made
    // here in build: there is no loading state to design.
    final regions = TanzaniaGeo.getRegions();
    final districts =
        regionId == null ? const <District>[] : TanzaniaGeo.getDistrictsByRegion(regionId);
    final wards =
        districtId == null ? const <Ward>[] : TanzaniaGeo.getWardsByDistrict(districtId);

    return Column(
      children: [
        _LocationDropdown(
          key: const Key('region'),
          label: 'Region',
          options: regions,
          selectedId: regionId,
          // Choosing a region clears the district and the ward below it.
          onChanged: (id) => _choose(regionId: id),
        ),
        const SizedBox(height: 12),
        _LocationDropdown(
          // A new key when the parent changes gives the field a fresh state.
          key: Key('district-of-$regionId'),
          label: 'District',
          options: districts,
          selectedId: districtId,
          onChanged: (id) => _choose(regionId: regionId, districtId: id),
        ),
        const SizedBox(height: 12),
        _LocationDropdown(
          key: Key('ward-of-$districtId'),
          label: 'Ward',
          options: wards,
          selectedId: _wardId,
          onChanged: (id) => _choose(regionId: regionId, districtId: districtId, wardId: id),
        ),
      ],
    );
  }
}

class _LocationDropdown extends StatelessWidget {
  const _LocationDropdown({
    super.key,
    required this.label,
    required this.options,
    required this.selectedId,
    required this.onChanged,
  });

  final String label;
  final List<Location> options;
  final String? selectedId;
  final ValueChanged<String?> onChanged;

  @override
  Widget build(BuildContext context) {
    return DropdownButtonFormField<String>(
      initialValue: selectedId,
      isExpanded: true,
      decoration: InputDecoration(labelText: label, border: const OutlineInputBorder()),
      // With no options yet, the field is shown disabled.
      onChanged: options.isEmpty ? null : onChanged,
      items: [
        for (final option in options) DropdownMenuItem(value: option.id, child: Text(option.name)),
      ],
    );
  }
}
// #endregion form

// #region label
/// Shows a stored ward identifier as an address a person can read.
class LocationLabel extends StatelessWidget {
  const LocationLabel({super.key, required this.wardId});

  final String wardId;

  @override
  Widget build(BuildContext context) {
    // null for an identifier that is not in the installed dataset, which can
    // happen to a stored value after a dataset upgrade.
    final path = TanzaniaGeo.getLocationHierarchy(wardId);
    return Text(
      path == null ? 'Unknown location' : path.reversed.map((part) => part.name).join(', '),
    );
  }
}
// #endregion label

// #region search
/// A search box that lists matching places as the user types.
class LocationSearch extends StatefulWidget {
  const LocationSearch({super.key, required this.onSelected});

  final ValueChanged<Location> onSelected;

  @override
  State<LocationSearch> createState() => _LocationSearchState();
}

class _LocationSearchState extends State<LocationSearch> {
  List<Location> _results = const [];

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        TextField(
          decoration: const InputDecoration(labelText: 'Search for a place'),
          // Always pass a limit: "ma" alone matches 729 places.
          onChanged: (text) => setState(() {
            _results = TanzaniaGeo.searchLocations(text, limit: 8, fuzzy: true);
          }),
        ),
        for (final result in _results)
          ListTile(
            title: Text(result.name),
            subtitle: Text(result.level.name),
            onTap: () => widget.onSelected(result),
          ),
      ],
    );
  }
}
// #endregion search
