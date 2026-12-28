<script setup lang="ts">
/**
 * A single-select list of locations with keyboard support.
 *
 * One row is in the tab order. Up and Down move between rows, Home and End
 * jump to the ends, Enter or Space selects, and Left and Right ask the parent
 * to move to the neighbouring list.
 */
import { nextTick, onMounted, ref, watch } from "vue";
import type { Level } from "../explorer/model";

export interface Row {
  id: string;
  name: string;
  level: Level;
  /** Right-hand note, for example `6 districts`. */
  meta?: string;
  /** Second line before the identifier, for example `Arumeru, Arusha`. */
  context?: string;
}

const props = defineProps<{
  rows: Row[];
  selectedId: string | null;
  label: string;
  showLevel?: boolean;
}>();

const emit = defineEmits<{
  select: [id: string];
  leave: [direction: "previous" | "next"];
}>();

const list = ref<HTMLElement | null>(null);
const active = ref(0);

function home(): number {
  const index = props.rows.findIndex((row) => row.id === props.selectedId);
  return index < 0 ? 0 : index;
}

watch(
  () => [props.rows, props.selectedId] as const,
  () => {
    active.value = home();
    nextTick(showSelected);
  },
  { immediate: true },
);

/**
 * Scrolls the list's own box, never the page, so that the selected row is
 * visible: a link to a ward far down its district opens with the ward in view.
 */
function showSelected() {
  if (props.selectedId === null) return;
  const row = list.value?.querySelector<HTMLElement>('[aria-selected="true"]');
  const box = list.value?.closest<HTMLElement>(".tg-scroll");
  if (!row || !box) return;
  const inner = row.getBoundingClientRect();
  const outer = box.getBoundingClientRect();
  // Leave a row that is already in view where it is. Bring one that is not
  // to the middle of the box, so its neighbours show on both sides.
  if (inner.top >= outer.top && inner.bottom <= outer.bottom) return;
  box.scrollTop += inner.top - outer.top - (outer.height - inner.height) / 2;
}

function option(index: number): HTMLElement | null {
  return list.value?.querySelector<HTMLElement>(`[data-index="${index}"]`) ?? null;
}

function move(index: number) {
  if (!props.rows.length) return;
  active.value = Math.max(0, Math.min(props.rows.length - 1, index));
  nextTick(() => option(active.value)?.focus());
}

function onKeydown(event: KeyboardEvent, index: number) {
  switch (event.key) {
    case "ArrowDown":
      move(index + 1);
      break;
    case "ArrowUp":
      move(index - 1);
      break;
    case "Home":
      move(0);
      break;
    case "End":
      move(props.rows.length - 1);
      break;
    case "Enter":
    case " ":
      emit("select", props.rows[index].id);
      break;
    case "ArrowRight":
      emit("select", props.rows[index].id);
      emit("leave", "next");
      break;
    case "ArrowLeft":
      emit("leave", "previous");
      break;
    default:
      return;
  }
  event.preventDefault();
}

/** Moves keyboard focus into the list. Returns false when the list is empty. */
function focus(): boolean {
  if (!props.rows.length) return false;
  move(home());
  return true;
}

onMounted(showSelected);

defineExpose({ focus });
</script>

<template>
  <ul v-if="rows.length" ref="list" class="tg-list" role="listbox" :aria-label="label">
    <li
      v-for="(row, index) in rows"
      :key="row.id"
      class="tg-row"
      role="option"
      :aria-selected="row.id === selectedId"
      :tabindex="index === active ? 0 : -1"
      :data-index="index"
      :data-id="row.id"
      @click="emit('select', row.id)"
      @focus="active = index"
      @keydown="onKeydown($event, index)"
    >
      <span class="tg-row-main">
        <span class="tg-row-title">
          <span v-if="showLevel" class="tg-level" :data-level="row.level">{{ row.level }}</span>
          <span class="tg-row-name">{{ row.name }}</span>
          <span v-if="row.context" class="tg-row-context">{{ row.context }}</span>
        </span>
        <span class="tg-row-id">{{ row.id }}</span>
      </span>
      <span v-if="row.meta" class="tg-row-meta">{{ row.meta }}</span>
    </li>
  </ul>
</template>

<style scoped>
.tg-list {
  list-style: none;
  margin: 0;
  padding: 6px;
}

.tg-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid transparent;
  cursor: pointer;
  line-height: 1.35;
}

.tg-row + .tg-row {
  margin-top: 1px;
}

.tg-row:hover {
  background: var(--tg-surface-alt);
}

.tg-row:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: -2px;
}

.tg-row[aria-selected="true"] {
  background: var(--vp-c-brand-soft);
  border-color: color-mix(in srgb, var(--vp-c-brand-1) 35%, transparent);
}

.tg-row-main {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
}

.tg-row-title {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 4px 8px;
}

.tg-row-name {
  font-weight: 600;
  font-size: 14px;
  color: var(--vp-c-text-1);
}

.tg-row-context {
  font-size: 13px;
  color: var(--tg-text-quiet);
}

.tg-row-id {
  font-family: var(--tg-mono);
  font-size: 11.5px;
  color: var(--tg-text-quiet);
  overflow-wrap: anywhere;
}

.tg-row-meta {
  flex: none;
  font-size: 12px;
  color: var(--tg-text-quiet);
  white-space: nowrap;
}
</style>
