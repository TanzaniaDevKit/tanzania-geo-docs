<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import { withBase } from "vitepress";
import { getLocationHierarchy, getParent } from "tanzania-geo";
import {
  LEVEL_LABEL,
  LEVEL_PLURAL,
  canonicalJson,
  childLevel,
  childrenOf,
  count,
  javascriptJson,
  lookupSnippets,
  sameNameCount,
} from "../explorer/model";
import type { Location } from "../explorer/model";

const props = defineProps<{ location: Location | null }>();
const emit = defineEmits<{ select: [id: string] }>();

const jsonForm = ref<"canonical" | "javascript">("canonical");
const snippetLanguage = ref("javascript");
const copied = ref<string | null>(null);
const announcement = ref("");
let timer: ReturnType<typeof setTimeout> | undefined;

const parent = computed(() => (props.location ? getParent(props.location.id) : null));
const path = computed(() => (props.location ? (getLocationHierarchy(props.location.id) ?? []) : []));
const children = computed(() => (props.location ? childrenOf(props.location) : []));
const below = computed(() => (props.location ? childLevel(props.location.level) : null));
const shared = computed(() => (props.location ? sameNameCount(props.location) : 1));
const json = computed(() => {
  if (!props.location) return "";
  return jsonForm.value === "canonical" ? canonicalJson(props.location) : javascriptJson(props.location);
});
const snippets = computed(() => (props.location ? lookupSnippets(props.location) : []));
const snippet = computed(
  () => snippets.value.find((s) => s.language === snippetLanguage.value) ?? snippets.value[0],
);

async function write(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers, and pages not served over HTTPS, have no clipboard API.
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}

async function copy(key: string, text: string, what: string) {
  const ok = await write(text);
  copied.value = ok ? key : null;
  announcement.value = ok
    ? `Copied ${what}.`
    : `Could not copy ${what}. Select the text and copy it by hand.`;
  clearTimeout(timer);
  timer = setTimeout(() => {
    copied.value = null;
    announcement.value = "";
  }, 1800);
}

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <section class="tg-details" aria-labelledby="tg-details-title">
    <template v-if="location">
      <header class="tg-details-head">
        <span class="tg-level" :data-level="location.level">{{ location.level }}</span>
        <h2 id="tg-details-title" class="tg-details-name">{{ location.name }}</h2>
        <nav class="tg-crumbs" aria-label="Position in the hierarchy">
          <span class="tg-crumb-root">Tanzania</span>
          <template v-for="part in path" :key="part.id">
            <span class="tg-crumb-sep" aria-hidden="true">›</span>
            <button
              v-if="part.id !== location.id"
              type="button"
              class="tg-link"
              @click="emit('select', part.id)"
            >
              {{ part.name }}
            </button>
            <span v-else aria-current="true">{{ part.name }}</span>
          </template>
        </nav>
      </header>

      <dl class="tg-fields">
        <div class="tg-field">
          <dt>Name</dt>
          <dd>
            <span data-field="name">{{ location.name }}</span>
            <button
              type="button"
              class="tg-copy"
              data-copy="name"
              @click="copy('name', location.name, 'name')"
            >
              {{ copied === "name" ? "Copied" : "Copy" }}<span class="tg-sr-only"> name</span>
            </button>
          </dd>
        </div>
        <div class="tg-field">
          <dt>Type</dt>
          <dd>
            <span data-field="level">{{ LEVEL_LABEL[location.level] }}</span>
          </dd>
        </div>
        <div class="tg-field">
          <dt>Stable ID</dt>
          <dd>
            <code data-field="id">{{ location.id }}</code>
            <button
              type="button"
              class="tg-copy"
              data-copy="id"
              @click="copy('id', location.id, 'ID')"
            >
              {{ copied === "id" ? "Copied" : "Copy" }}<span class="tg-sr-only"> ID</span>
            </button>
          </dd>
        </div>
        <div class="tg-field">
          <dt>Parent</dt>
          <dd v-if="parent">
            <span class="tg-parent">
              <button type="button" class="tg-link" @click="emit('select', parent.id)">
                {{ parent.name }}
              </button>
              <span class="tg-quiet">{{ LEVEL_LABEL[parent.level].toLowerCase() }}</span>
              <code data-field="parent-id">{{ parent.id }}</code>
            </span>
            <button
              type="button"
              class="tg-copy"
              data-copy="parent-id"
              @click="copy('parent-id', parent.id, 'parent ID')"
            >
              {{ copied === "parent-id" ? "Copied" : "Copy" }}<span class="tg-sr-only"> parent ID</span>
            </button>
          </dd>
          <dd v-else>
            <span class="tg-quiet" data-field="parent-id">None. A region is the top level.</span>
          </dd>
        </div>
        <div class="tg-field">
          <dt>Children</dt>
          <dd>
            <span v-if="below" data-field="children">{{ count(children.length, below) }}</span>
            <span v-else class="tg-quiet" data-field="children">
              None. Wards are the lowest level in the dataset.
            </span>
          </dd>
        </div>
      </dl>

      <p v-if="shared > 1" class="tg-note" data-note="shared-name">
        <strong>{{ shared }} {{ LEVEL_PLURAL[location.level] }} are named “{{ location.name }}”</strong>
        or a spelling a lookup cannot tell apart. Store and compare the ID, never the name alone.
        <a :href="withBase('/guide/ambiguous-locations')">Why</a>
      </p>

      <div v-if="below && children.length" class="tg-block">
        <h3 class="tg-block-title">{{ count(children.length, below) }} in {{ location.name }}</h3>
        <ul class="tg-children">
          <li v-for="child in children" :key="child.id">
            <button type="button" class="tg-chip" @click="emit('select', child.id)">
              {{ child.name }}
            </button>
          </li>
        </ul>
      </div>

      <div class="tg-block">
        <div class="tg-block-head">
          <h3 class="tg-block-title">JSON</h3>
          <div class="tg-block-tools">
            <label class="tg-sr-only" for="tg-json-form">Field naming</label>
            <select id="tg-json-form" v-model="jsonForm" class="tg-select">
              <option value="canonical">Dataset fields</option>
              <option value="javascript">JavaScript SDK fields</option>
            </select>
            <button type="button" class="tg-copy" data-copy="json" @click="copy('json', json, 'JSON')">
              {{ copied === "json" ? "Copied" : "Copy" }}<span class="tg-sr-only"> JSON</span>
            </button>
          </div>
        </div>
        <pre class="tg-code" tabindex="0" aria-label="The record as JSON"><code data-field="json">{{ json }}</code></pre>
      </div>

      <div v-if="snippet" class="tg-block">
        <div class="tg-block-head">
          <h3 class="tg-block-title">Look it up in code</h3>
          <div class="tg-block-tools">
            <label class="tg-sr-only" for="tg-snippet-language">SDK</label>
            <select id="tg-snippet-language" v-model="snippetLanguage" class="tg-select">
              <option v-for="s in snippets" :key="s.language" :value="s.language">{{ s.label }}</option>
            </select>
            <button
              type="button"
              class="tg-copy"
              data-copy="snippet"
              @click="copy('snippet', snippet.code, 'code')"
            >
              {{ copied === "snippet" ? "Copied" : "Copy" }}<span class="tg-sr-only"> code</span>
            </button>
          </div>
        </div>
        <pre class="tg-code" tabindex="0" aria-label="Lookup code"><code data-field="snippet">{{ snippet.code }}</code></pre>
      </div>
    </template>

    <div v-else class="tg-empty">
      <h2 id="tg-details-title" class="tg-empty-title">Nothing selected</h2>
      <p>Choose a region, district or ward to see its identifier, its parent, its children and its JSON.</p>
    </div>

    <p class="tg-sr-only" role="status" aria-live="polite">{{ announcement }}</p>
  </section>
</template>

<style scoped>
.tg-details {
  padding: 18px;
}

.tg-details-head {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  margin-bottom: 14px;
}

.tg-details-name {
  margin: 0;
  padding: 0;
  border: 0;
  font-size: 24px;
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
}

.tg-crumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 6px;
  font-size: 13px;
  color: var(--tg-text-quiet);
}

.tg-crumb-sep {
  color: var(--tg-border-strong);
}

.tg-link {
  color: var(--vp-c-brand-1);
  font-weight: 600;
  text-decoration: underline;
  text-decoration-color: color-mix(in srgb, var(--vp-c-brand-1) 40%, transparent);
  text-underline-offset: 3px;
}

.tg-link:hover {
  text-decoration-color: currentColor;
}

.tg-fields {
  margin: 0;
  border-top: 1px solid var(--tg-border);
}

.tg-field {
  display: grid;
  grid-template-columns: 88px minmax(0, 1fr);
  gap: 10px;
  padding: 9px 0;
  border-bottom: 1px solid var(--tg-border);
  font-size: 14px;
}

.tg-field dt {
  color: var(--tg-text-quiet);
  font-size: 13px;
  font-weight: 500;
}

.tg-field dd {
  margin: 0;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  min-width: 0;
}

.tg-field code,
.tg-parent code {
  font-family: var(--tg-mono);
  font-size: 12.5px;
  overflow-wrap: anywhere;
}

.tg-parent {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 8px;
  min-width: 0;
}

.tg-parent code {
  flex-basis: 100%;
  color: var(--tg-text-quiet);
}

.tg-quiet {
  color: var(--tg-text-quiet);
  font-size: 13px;
}

.tg-copy {
  flex: none;
  padding: 3px 10px;
  border: 1px solid var(--tg-border-strong);
  border-radius: 6px;
  background: var(--tg-surface);
  color: var(--vp-c-text-1);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.5;
  min-width: 58px;
  text-align: center;
}

.tg-copy:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.tg-note {
  margin: 14px 0 0;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid color-mix(in srgb, var(--tg-accent) 55%, transparent);
  background: var(--tg-ward-bg);
  color: var(--vp-c-text-1);
  font-size: 13px;
  line-height: 1.5;
}

.tg-note a {
  color: var(--vp-c-brand-1);
  font-weight: 600;
  text-decoration: underline;
}

.tg-block {
  margin-top: 18px;
}

.tg-block-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
}

.tg-block-title {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.01em;
  color: var(--vp-c-text-1);
}

.tg-block-tools {
  display: flex;
  align-items: center;
  gap: 8px;
}

.tg-select {
  padding: 3px 26px 3px 8px;
  border: 1px solid var(--tg-border-strong);
  border-radius: 6px;
  background: var(--tg-surface)
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23808a86' stroke-width='1.6'/%3E%3C/svg%3E")
    no-repeat right 9px center;
  color: var(--vp-c-text-1);
  font-size: 12px;
  line-height: 1.5;
  appearance: none;
}

.tg-children {
  list-style: none;
  margin: 8px 0 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  max-height: 168px;
  overflow-y: auto;
}

.tg-chip {
  padding: 3px 10px;
  border: 1px solid var(--tg-border);
  border-radius: 999px;
  background: var(--tg-surface-alt);
  color: var(--vp-c-text-1);
  font-size: 12.5px;
  line-height: 1.5;
}

.tg-chip:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.tg-code {
  margin: 0;
  padding: 12px 14px;
  border: 1px solid var(--tg-border);
  border-radius: 8px;
  background: var(--tg-surface-alt);
  overflow-x: auto;
  font-family: var(--tg-mono);
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--vp-c-text-1);
}

.tg-code code {
  font-family: inherit;
  white-space: pre;
}

.tg-empty {
  padding: 28px 8px;
  text-align: center;
  color: var(--tg-text-quiet);
  font-size: 14px;
}

.tg-empty-title {
  margin: 0 0 6px;
  padding: 0;
  border: 0;
  font-size: 16px;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

button:focus-visible,
select:focus-visible,
.tg-code:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
</style>
