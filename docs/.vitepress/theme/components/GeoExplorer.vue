<script setup lang="ts">
/**
 * The TanzaniaGeo data explorer.
 *
 * It runs entirely in the browser on the `tanzania-geo` JavaScript SDK: no
 * request is made to browse or search. See ../explorer/model.ts.
 */
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { withBase } from "vitepress";
import { getDatasetInfo } from "tanzania-geo";
import ExplorerDetails from "./ExplorerDetails.vue";
import ExplorerList from "./ExplorerList.vue";
import type { Row } from "./ExplorerList.vue";
import {
  LEVEL_PLURAL,
  ambiguities,
  childCount,
  contextOf,
  count,
  districtColumn,
  locationById,
  pathTo,
  regionColumn,
  search,
  wardColumn,
} from "../explorer/model";
import type { LevelFilter, Location } from "../explorer/model";

type Pane = "region" | "district" | "ward" | "results" | "details";

const PAGE = 50;
const levelLabels = { all: "All levels", region: "Regions", district: "Districts", ward: "Wards" } as const;
const info = getDatasetInfo();
const total = info.recordCounts.regions + info.recordCounts.districts + info.recordCounts.wards;

const selectedId = ref<string | null>(null);
const query = ref("");
const level = ref<LevelFilter>("all");
const fuzzy = ref(false);
const shown = ref(PAGE);
const filters = ref({ region: "", district: "", ward: "" });
const pane = ref<Pane>("region");

const regionList = ref<InstanceType<typeof ExplorerList> | null>(null);
const districtList = ref<InstanceType<typeof ExplorerList> | null>(null);
const wardList = ref<InstanceType<typeof ExplorerList> | null>(null);
const resultList = ref<InstanceType<typeof ExplorerList> | null>(null);

const selected = computed(() => locationById(selectedId.value));
const path = computed(() => pathTo(selectedId.value));
const regionId = computed(() => path.value.region?.id ?? null);
const districtId = computed(() => path.value.district?.id ?? null);

const searching = computed(() => query.value.trim() !== "");
const results = computed<Location[]>(() =>
  searching.value ? search(query.value, level.value, fuzzy.value) : [],
);
const notices = computed(() => ambiguities(query.value, results.value));

function row(location: Location, withContext = false): Row {
  const below = location.level === "region" ? "district" : location.level === "district" ? "ward" : null;
  return {
    id: location.id,
    name: location.name,
    level: location.level,
    meta: below && !withContext ? count(childCount(location), below) : undefined,
    context: withContext ? contextOf(location) : undefined,
  };
}

const regionRows = computed(() => regionColumn(filters.value.region).map((r) => row(r)));
const districtRows = computed(() =>
  districtColumn(regionId.value, filters.value.district).map((d) => row(d)),
);
const wardRows = computed(() => wardColumn(districtId.value, filters.value.ward).map((w) => row(w)));
const resultRows = computed(() => results.value.slice(0, shown.value).map((r) => row(r, true)));

watch(regionId, () => {
  filters.value.district = "";
});
watch(districtId, () => {
  filters.value.ward = "";
});
watch([query, level, fuzzy], () => {
  shown.value = PAGE;
});
watch(searching, (now) => {
  pane.value = now ? "results" : selected.value ? selected.value.level : "region";
});

function select(id: string, from?: Pane) {
  selectedId.value = id;
  // On a narrow screen one pane shows at a time: move to the next step.
  if (from === "region") pane.value = "district";
  else if (from === "district") pane.value = "ward";
  else if (from === "ward" || from === "results") pane.value = "details";
}

/** Shows a record chosen in the details panel in the browser columns. */
function reveal(id: string) {
  selectedId.value = id;
}

function clearSearch() {
  query.value = "";
}

function leave(from: "region" | "district" | "ward", direction: "previous" | "next") {
  const order = [regionList, districtList, wardList];
  const index = ["region", "district", "ward"].indexOf(from) + (direction === "next" ? 1 : -1);
  const target = order[index];
  if (!target) return;
  nextTick(() => {
    if (target.value?.focus()) pane.value = ["region", "district", "ward"][index] as Pane;
  });
}

function focusResults() {
  resultList.value?.focus();
}

// ---- The address bar remembers the selection, so a view can be shared. ----

function readAddress() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  if (id && locationById(id)) selectedId.value = id;
  const wanted = params.get("level");
  if (wanted === "region" || wanted === "district" || wanted === "ward") level.value = wanted;
  fuzzy.value = params.get("fuzzy") === "1";
  query.value = params.get("q") ?? "";
  if (!query.value && selected.value) pane.value = "details";
}

function writeAddress() {
  const params = new URLSearchParams();
  if (selectedId.value) params.set("id", selectedId.value);
  if (query.value.trim()) params.set("q", query.value);
  if (level.value !== "all") params.set("level", level.value);
  if (fuzzy.value) params.set("fuzzy", "1");
  const text = params.toString();
  const address = window.location.pathname + (text ? `?${text}` : "") + window.location.hash;
  window.history.replaceState(window.history.state, "", address);
}

onMounted(() => {
  readAddress();
  watch([selectedId, query, level, fuzzy], writeAddress);
});

const panes = computed<{ id: Pane; label: string }[]>(() =>
  searching.value
    ? [
        { id: "results", label: "Results" },
        { id: "details", label: "Details" },
      ]
    : [
        { id: "region", label: "Regions" },
        { id: "district", label: "Districts" },
        { id: "ward", label: "Wards" },
        { id: "details", label: "Details" },
      ],
);
</script>

<template>
  <main class="tg-explorer">
    <header class="tg-ex-head">
      <p class="tg-eyebrow">Data explorer</p>
      <h1 class="tg-ex-title">Explore Tanzania's regions, districts and wards</h1>
      <p class="tg-ex-lead">
        {{ count(info.recordCounts.regions, "region") }},
        {{ count(info.recordCounts.districts, "district") }} and
        {{ count(info.recordCounts.wards, "ward") }} from dataset {{ info.datasetVersion }}. Browsing
        and search run in your browser on the JavaScript SDK, so what you see here is what the SDKs
        return.
      </p>
    </header>

    <div class="tg-search" role="search">
      <div class="tg-search-box">
        <svg class="tg-search-icon" viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="1.8" />
          <path d="M13 13l4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        </svg>
        <label class="tg-sr-only" for="tg-query">Search regions, districts and wards</label>
        <input
          id="tg-query"
          v-model="query"
          class="tg-search-input"
          type="search"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          :placeholder="`Search ${total.toLocaleString('en-US')} places, e.g. Majengo`"
          @keydown.down.prevent="focusResults"
          @keydown.esc.prevent="clearSearch"
        />
        <button v-if="searching" type="button" class="tg-clear" @click="clearSearch">Clear</button>
      </div>
      <div class="tg-search-options">
        <fieldset class="tg-segment">
          <legend class="tg-sr-only">Search in</legend>
          <label v-for="option in ['all', 'region', 'district', 'ward'] as const" :key="option">
            <input v-model="level" type="radio" name="tg-level" :value="option" />
            <span>{{ levelLabels[option] }}</span>
          </label>
        </fieldset>
        <label class="tg-check">
          <input v-model="fuzzy" type="checkbox" />
          <span>Include near-misses <span class="tg-quiet">(typing mistakes)</span></span>
        </label>
      </div>
    </div>

    <div class="tg-tabs" role="group" aria-label="Section shown">
      <button
        v-for="item in panes"
        :key="item.id"
        type="button"
        class="tg-tab"
        :aria-pressed="pane === item.id"
        @click="pane = item.id"
      >
        {{ item.label }}
      </button>
    </div>

    <div class="tg-body" :data-pane="pane" :data-mode="searching ? 'search' : 'browse'">
      <section
        v-if="searching"
        class="tg-card tg-results"
        data-pane-id="results"
        aria-labelledby="tg-results-title"
      >
        <div class="tg-col-head">
          <h2 id="tg-results-title" class="tg-col-title" aria-live="polite">
            {{ results.length.toLocaleString("en-US") }}
            {{ results.length === 1 ? "result" : "results" }} for “{{ query.trim() }}”
          </h2>
          <p class="tg-col-sub">
            Ranked as the SDKs rank them: exact name, then names starting with the text, then later
            words, then names containing it<span v-if="fuzzy">, then near-misses</span>.
            <a :href="withBase('/guide/search-and-lookup')">How search works</a>
          </p>
        </div>

        <p v-for="notice in notices" :key="notice.level" class="tg-ambiguous" data-note="ambiguous">
          <strong>
            {{ notice.total }} {{ LEVEL_PLURAL[notice.level] }} share the name “{{ query.trim() }}”<span
              v-if="notice.spellings.length > 1"
            >
              (written {{ notice.spellings.join(" and ") }})</span
            >.
          </strong>
          A lookup by name alone cannot choose between them, so the SDKs raise an ambiguous-name
          error instead of guessing. Pick one below by where it is, then use its ID.
          <a :href="withBase('/guide/ambiguous-locations')">About ambiguous names</a>
        </p>

        <div class="tg-scroll">
          <ExplorerList
            ref="resultList"
            :rows="resultRows"
            :selected-id="selectedId"
            label="Search results"
            show-level
            @select="select($event, 'results')"
          />
          <p v-if="results.length > shown" class="tg-more">
            Showing the first {{ shown }}.
            <button type="button" class="tg-button" @click="shown += PAGE">Show {{ PAGE }} more</button>
          </p>
          <div v-if="!results.length" class="tg-empty" data-empty="results">
            <p class="tg-empty-title">No location matches “{{ query.trim() }}”</p>
            <p>
              Try fewer letters<span v-if="!fuzzy">, or turn on “Include near-misses”</span
              ><span v-if="level !== 'all'">, or search all levels</span>. Search looks at names
              only: it does not match identifiers.
            </p>
          </div>
        </div>
      </section>

      <template v-else>
        <section class="tg-card" data-pane-id="region" aria-labelledby="tg-regions-title">
          <div class="tg-col-head">
            <h2 id="tg-regions-title" class="tg-col-title">
              Regions <span class="tg-count">{{ regionRows.length }}</span>
            </h2>
            <p class="tg-col-sub">of Tanzania</p>
            <input
              v-model="filters.region"
              class="tg-filter"
              type="search"
              autocomplete="off"
              spellcheck="false"
              placeholder="Filter regions"
              aria-label="Filter regions by name"
              @keydown.down.prevent="regionList?.focus()"
            />
          </div>
          <div class="tg-scroll">
            <ExplorerList
              ref="regionList"
              :rows="regionRows"
              :selected-id="regionId"
              label="Regions"
              @select="select($event, 'region')"
              @leave="leave('region', $event)"
            />
            <div v-if="!regionRows.length" class="tg-empty" data-empty="region">
              <p>No region matches “{{ filters.region.trim() }}”.</p>
            </div>
          </div>
        </section>

        <section class="tg-card" data-pane-id="district" aria-labelledby="tg-districts-title">
          <div class="tg-col-head">
            <h2 id="tg-districts-title" class="tg-col-title">
              Districts <span v-if="path.region" class="tg-count">{{ districtRows.length }}</span>
            </h2>
            <p class="tg-col-sub">
              <template v-if="path.region">in {{ path.region.name }} region</template>
              <template v-else>of the selected region</template>
            </p>
            <input
              v-model="filters.district"
              class="tg-filter"
              type="search"
              autocomplete="off"
              spellcheck="false"
              placeholder="Filter districts"
              aria-label="Filter districts by name"
              :disabled="!path.region"
              @keydown.down.prevent="districtList?.focus()"
            />
          </div>
          <div class="tg-scroll">
            <ExplorerList
              ref="districtList"
              :rows="districtRows"
              :selected-id="districtId"
              label="Districts"
              @select="select($event, 'district')"
              @leave="leave('district', $event)"
            />
            <div v-if="!path.region" class="tg-empty" data-empty="district">
              <p>Select a region to list its districts.</p>
            </div>
            <div v-else-if="!districtRows.length" class="tg-empty" data-empty="district">
              <p>No district of {{ path.region.name }} matches “{{ filters.district.trim() }}”.</p>
            </div>
          </div>
        </section>

        <section class="tg-card" data-pane-id="ward" aria-labelledby="tg-wards-title">
          <div class="tg-col-head">
            <h2 id="tg-wards-title" class="tg-col-title">
              Wards <span v-if="path.district" class="tg-count">{{ wardRows.length }}</span>
            </h2>
            <p class="tg-col-sub">
              <template v-if="path.district && path.region">
                in {{ path.district.name }} district, {{ path.region.name }} region
              </template>
              <template v-else>of the selected district</template>
            </p>
            <input
              v-model="filters.ward"
              class="tg-filter"
              type="search"
              autocomplete="off"
              spellcheck="false"
              placeholder="Filter wards"
              aria-label="Filter wards by name"
              :disabled="!path.district"
              @keydown.down.prevent="wardList?.focus()"
            />
          </div>
          <div class="tg-scroll">
            <ExplorerList
              ref="wardList"
              :rows="wardRows"
              :selected-id="path.ward?.id ?? null"
              label="Wards"
              @select="select($event, 'ward')"
              @leave="leave('ward', $event)"
            />
            <div v-if="!path.district" class="tg-empty" data-empty="ward">
              <p>Select a district to list its wards.</p>
            </div>
            <div v-else-if="!wardRows.length" class="tg-empty" data-empty="ward">
              <p>No ward of {{ path.district.name }} matches “{{ filters.ward.trim() }}”.</p>
            </div>
          </div>
        </section>
      </template>

      <div class="tg-card tg-details-card" data-pane-id="details">
        <div class="tg-scroll">
          <ExplorerDetails :location="selected" @select="reveal" />
        </div>
      </div>
    </div>

    <footer class="tg-ex-foot">
      <p>
        <strong>Keyboard:</strong> Tab moves between lists; Up and Down move within a list; Enter
        selects; Right and Left move to the next and previous list; Down from a search or filter box
        enters the list below it.
      </p>
      <p>
        <strong>No map.</strong> The dataset holds names and their hierarchy only. It has no
        coordinates or boundaries, so none are drawn here. This is offline lookup data compiled for
        developers, not an official register.
        <a :href="withBase('/data/quality')">Data quality and limitations</a>
      </p>
      <p data-notice="dataset">
        <strong>About this data.</strong> The TanzaniaGeo geographical dataset was compiled by
        consulting geographical information published in National Bureau of Statistics (NBS) books
        and publications. TanzaniaGeo is an independent community project: NBS does not endorse, own,
        maintain or sponsor it. The software is MIT licensed; the dataset is not covered by that
        licence and has no licence assigned.
        <a :href="withBase('/data/origin')">Origin and methodology</a> ·
        <a :href="withBase('/project/licensing')">Licensing and status</a>
      </p>
    </footer>
  </main>
</template>

<style scoped>
.tg-explorer {
  max-width: 1440px;
  margin: 0 auto;
  padding: 22px 24px 48px;
}

.tg-ex-head {
  max-width: 900px;
  margin-bottom: 16px;
}

.tg-eyebrow {
  margin: 0 0 6px;
  color: var(--vp-c-brand-1);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.tg-ex-title {
  margin: 0;
  font-size: clamp(23px, 2.5vw, 29px);
  line-height: 1.15;
  font-weight: 750;
  letter-spacing: -0.03em;
}

.tg-ex-lead {
  margin: 6px 0 0;
  color: var(--tg-text-quiet);
  font-size: 14.5px;
  line-height: 1.55;
}

/* ---- Search ------------------------------------------------------------- */

.tg-search {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
}

.tg-search-box {
  position: relative;
  display: flex;
  align-items: center;
}

.tg-search-icon {
  position: absolute;
  left: 14px;
  width: 18px;
  height: 18px;
  color: var(--tg-text-quiet);
  pointer-events: none;
}

.tg-search-input {
  width: 100%;
  height: 48px;
  padding: 0 84px 0 42px;
  border: 1px solid var(--tg-border-strong);
  border-radius: var(--tg-radius);
  background: var(--tg-surface);
  color: var(--vp-c-text-1);
  font-size: 16px;
  box-shadow: var(--tg-shadow);
}

.tg-search-input::placeholder,
.tg-filter::placeholder {
  color: var(--tg-text-quiet);
  opacity: 1;
}

.tg-search-input::-webkit-search-cancel-button,
.tg-filter::-webkit-search-cancel-button {
  display: none;
}

.tg-clear {
  position: absolute;
  right: 8px;
  padding: 5px 12px;
  border-radius: 8px;
  border: 1px solid var(--tg-border-strong);
  background: var(--tg-surface-alt);
  color: var(--vp-c-text-1);
  font-size: 13px;
  font-weight: 600;
}

.tg-search-options {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 18px;
}

.tg-segment {
  display: inline-flex;
  margin: 0;
  padding: 3px;
  border: 1px solid var(--tg-border);
  border-radius: 10px;
  background: var(--tg-surface-alt);
}

.tg-segment label {
  position: relative;
  cursor: pointer;
}

.tg-segment input {
  position: absolute;
  opacity: 0;
  inset: 0;
  cursor: pointer;
}

.tg-segment span {
  display: block;
  padding: 4px 12px;
  border-radius: 7px;
  font-size: 13px;
  font-weight: 600;
  color: var(--tg-text-quiet);
}

.tg-segment input:checked + span {
  background: var(--tg-surface);
  color: var(--vp-c-text-1);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
}

.tg-segment input:focus-visible + span {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}

.tg-check {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  cursor: pointer;
}

.tg-check input {
  width: 16px;
  height: 16px;
  accent-color: var(--vp-c-brand-3);
}

.tg-quiet {
  color: var(--tg-text-quiet);
}

/* ---- Panes -------------------------------------------------------------- */

.tg-tabs {
  display: none;
}

.tg-body {
  display: grid;
  gap: 14px;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.5fr);
  align-items: stretch;
}

.tg-body[data-mode="search"] {
  grid-template-columns: minmax(0, 3fr) minmax(0, 1.5fr);
}

.tg-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  /* The window, less what is above the lists, so that on a desktop screen the
     whole browser is in view and a selected row never sits below the fold. */
  height: clamp(380px, calc(100vh - 384px), 780px);
  border: 1px solid var(--tg-border);
  border-radius: var(--tg-radius);
  background: var(--tg-surface);
  box-shadow: var(--tg-shadow);
  overflow: hidden;
}

.tg-col-head {
  flex: none;
  padding: 14px 14px 12px;
  border-bottom: 1px solid var(--tg-border);
}

.tg-col-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 0;
  border: 0;
  font-size: 15px;
  line-height: 1.3;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.tg-count {
  padding: 1px 8px;
  border-radius: 999px;
  background: var(--tg-surface-alt);
  border: 1px solid var(--tg-border);
  color: var(--tg-text-quiet);
  font-size: 12px;
  font-weight: 600;
}

.tg-col-sub {
  margin: 2px 0 0;
  color: var(--tg-text-quiet);
  font-size: 12.5px;
  line-height: 1.5;
}

.tg-col-sub a,
.tg-ambiguous a,
.tg-ex-foot a {
  color: var(--vp-c-brand-1);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.tg-filter {
  width: 100%;
  height: 34px;
  margin-top: 10px;
  padding: 0 10px;
  border: 1px solid var(--tg-border-strong);
  border-radius: 8px;
  background: var(--tg-surface);
  color: var(--vp-c-text-1);
  font-size: 14px;
}

.tg-filter:disabled {
  background: var(--tg-surface-alt);
  cursor: not-allowed;
}

.tg-search-input:focus-visible,
.tg-filter:focus-visible,
button:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.tg-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.tg-empty {
  padding: 28px 18px;
  text-align: center;
  color: var(--tg-text-quiet);
  font-size: 14px;
  line-height: 1.6;
}

.tg-empty p {
  margin: 0;
}

.tg-empty-title {
  margin-bottom: 6px !important;
  color: var(--vp-c-text-1);
  font-weight: 700;
}

.tg-ambiguous {
  flex: none;
  margin: 12px 12px 0;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid color-mix(in srgb, var(--tg-accent) 55%, transparent);
  background: var(--tg-ward-bg);
  color: var(--vp-c-text-1);
  font-size: 13.5px;
  line-height: 1.55;
}

.tg-more {
  margin: 0;
  padding: 10px 16px 18px;
  color: var(--tg-text-quiet);
  font-size: 13px;
}

.tg-button {
  margin-left: 8px;
  padding: 4px 12px;
  border: 1px solid var(--tg-border-strong);
  border-radius: 8px;
  background: var(--tg-surface);
  color: var(--vp-c-text-1);
  font-size: 13px;
  font-weight: 600;
}

.tg-button:hover,
.tg-clear:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.tg-ex-foot {
  margin-top: 18px;
  display: grid;
  gap: 6px;
  color: var(--tg-text-quiet);
  font-size: 13px;
  line-height: 1.6;
}

.tg-ex-foot p {
  margin: 0;
}

.tg-ex-foot strong {
  color: var(--vp-c-text-1);
}

/* ---- Medium screens: two rows ------------------------------------------- */

@media (max-width: 1180px) and (min-width: 860px) {
  .tg-body[data-mode="browse"] {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .tg-body[data-mode="browse"] .tg-card:not(.tg-details-card) {
    height: clamp(300px, 44vh, 460px);
  }

  .tg-body[data-mode="browse"] .tg-details-card {
    grid-column: 1 / -1;
    height: auto;
    max-height: none;
  }
}

/* ---- Narrow screens: one pane at a time --------------------------------- */

@media (max-width: 859px) {
  .tg-explorer {
    padding: 22px 16px 40px;
  }

  .tg-tabs {
    display: flex;
    gap: 4px;
    margin-bottom: 10px;
    padding: 3px;
    border: 1px solid var(--tg-border);
    border-radius: 10px;
    background: var(--tg-surface-alt);
  }

  .tg-tab {
    flex: 1;
    padding: 7px 4px;
    border-radius: 7px;
    font-size: 13px;
    font-weight: 600;
    color: var(--tg-text-quiet);
  }

  .tg-tab[aria-pressed="true"] {
    background: var(--tg-surface);
    color: var(--vp-c-text-1);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
  }

  .tg-body,
  .tg-body[data-mode="search"] {
    grid-template-columns: minmax(0, 1fr);
  }

  .tg-card {
    display: none;
    height: auto;
    min-height: 320px;
    max-height: none;
  }

  .tg-body[data-pane="region"] [data-pane-id="region"],
  .tg-body[data-pane="district"] [data-pane-id="district"],
  .tg-body[data-pane="ward"] [data-pane-id="ward"],
  .tg-body[data-pane="results"] [data-pane-id="results"],
  .tg-body[data-pane="details"] [data-pane-id="details"] {
    display: flex;
  }

  .tg-scroll {
    overflow-y: visible;
  }

  .tg-search-input {
    font-size: 16px;
  }

  .tg-segment span {
    padding: 4px 9px;
  }
}
</style>
