<form method="POST" action="/addresses">
    @csrf

    <label for="region_id">Region</label>
    <select id="region_id" name="region_id" required>
        <option value="">Choose a region</option>
        @foreach (Geo::regions() as $region)
            <option value="{{ $region->id }}" @selected(old('region_id') === $region->id)>
                {{ $region->name }}
            </option>
        @endforeach
    </select>

    {{-- Filled by JavaScript from /geo/regions/{region}/districts --}}
    <label for="district_id">District</label>
    <select id="district_id" name="district_id" required disabled>
        <option value="">Choose a district</option>
    </select>

    {{-- Filled by JavaScript from /geo/districts/{district}/wards --}}
    <label for="ward_id">Ward</label>
    <select id="ward_id" name="ward_id" required disabled>
        <option value="">Choose a ward</option>
    </select>

    <button type="submit">Save</button>
</form>
