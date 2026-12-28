<script setup lang="ts">
/**
 * A small live search for the landing page. It calls the SDK's
 * `searchLocations` in the browser on every keystroke: nothing is sent anywhere.
 */
import { computed, ref } from "vue";
import { withBase } from "vitepress";
import { searchLocations } from "tanzania-geo";
import { contextOf } from "../explorer/model";

const query = ref("moro");
const fuzzy = ref(true);

const all = computed(() => searchLocations(query.value, { fuzzy: fuzzy.value }));
const top = computed(() => all.value.slice(0, 5));

function link(id: string): string {
  return withBase(`/explorer?id=${encodeURIComponent(id)}`);
}
</script>

<template>
  <div class="tg-live">
    <div class="tg-live-bar">
      <label class="tg-sr-only" for="tg-live-query">Try a search</label>
      <input
        id="tg-live-query"
        v-model="query"
        class="tg-live-input"
        type="search"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        placeholder="Type a place name"
      />
      <label class="tg-live-check">
        <input v-model="fuzzy" type="checkbox" />
        <span>fuzzy</span>
      </label>
    </div>

    <p class="tg-live-call" aria-hidden="true">
      <code>searchLocations("{{ query }}"<template v-if="fuzzy">, { fuzzy: true }</template>)</code>
    </p>

    <ul v-if="top.length" class="tg-live-results" aria-label="Search results">
      <li v-for="result in top" :key="result.id">
        <a :href="link(result.id)" class="tg-live-row">
          <span class="tg-level" :data-level="result.level">{{ result.level }}</span>
          <span class="tg-live-name">{{ result.name }}</span>
          <span class="tg-live-context">{{ contextOf(result) }}</span>
          <code class="tg-live-id">{{ result.id }}</code>
        </a>
      </li>
    </ul>
    <p v-else class="tg-live-empty">
      {{ query.trim() ? "No match. Search returns an empty list, not an error." : "Type a name to search." }}
    </p>

    <p class="tg-live-foot" role="status">
      <template v-if="all.length > top.length">
        Showing 5 of {{ all.length.toLocaleString("en-US") }} matches.
      </template>
      <template v-else-if="all.length">{{ all.length }} {{ all.length === 1 ? "match" : "matches" }}.</template>
      Computed in this tab. No request was made.
    </p>
  </div>
</template>

<style scoped>
.tg-live {
  border: 1px solid var(--tg-border);
  border-radius: var(--tg-radius);
  background: var(--tg-surface);
  box-shadow: var(--tg-shadow);
  overflow: hidden;
}

.tg-live-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--tg-border);
}

.tg-live-input {
  flex: 1;
  min-width: 0;
  height: 38px;
  padding: 0 12px;
  border: 1px solid var(--tg-border-strong);
  border-radius: 8px;
  background: var(--tg-surface);
  color: var(--vp-c-text-1);
  font-size: 16px;
}

.tg-live-input::placeholder {
  color: var(--tg-text-quiet);
  opacity: 1;
}

.tg-live-input:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.tg-live-check {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--tg-mono);
  font-size: 13px;
  cursor: pointer;
}

.tg-live-check input {
  width: 16px;
  height: 16px;
  accent-color: var(--vp-c-brand-3);
}

.tg-live-call {
  margin: 0;
  padding: 8px 14px;
  border-bottom: 1px solid var(--tg-border);
  background: var(--tg-surface-alt);
  color: var(--tg-text-quiet);
  font-size: 12.5px;
  overflow-x: auto;
  white-space: nowrap;
}

.tg-live-call code {
  font-family: var(--tg-mono);
}

.tg-live-results {
  list-style: none;
  margin: 0;
  padding: 6px;
  min-height: 232px;
}

.tg-live-row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: baseline;
  gap: 2px 10px;
  padding: 7px 8px;
  border-radius: 8px;
  color: inherit;
  text-decoration: none;
}

.tg-live-row:hover {
  background: var(--tg-surface-alt);
}

.tg-live-row:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: -2px;
}

.tg-live-name {
  font-weight: 600;
  font-size: 14.5px;
}

.tg-live-context {
  grid-column: 2;
  color: var(--tg-text-quiet);
  font-size: 12.5px;
}

.tg-live-context:empty {
  display: none;
}

.tg-live-id {
  grid-column: 2;
  font-family: var(--tg-mono);
  font-size: 11.5px;
  color: var(--tg-text-quiet);
  overflow-wrap: anywhere;
}

.tg-live-empty {
  margin: 0;
  min-height: 244px;
  padding: 28px 18px;
  text-align: center;
  color: var(--tg-text-quiet);
  font-size: 14px;
}

.tg-live-foot {
  margin: 0;
  padding: 9px 14px;
  border-top: 1px solid var(--tg-border);
  background: var(--tg-surface-alt);
  color: var(--tg-text-quiet);
  font-size: 12.5px;
}
</style>
