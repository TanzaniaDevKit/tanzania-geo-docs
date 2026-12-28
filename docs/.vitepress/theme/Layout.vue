<script setup lang="ts">
import DefaultTheme from "vitepress/theme";
import { useRoute, withBase } from "vitepress";
import { nextTick, onBeforeUnmount, onMounted, watch } from "vue";

const { Layout } = DefaultTheme;
const route = useRoute();

/** Moves keyboard focus to the page content, as the skip link promises. */
function skip(event: MouseEvent) {
  const target = document.getElementById("VPContent");
  if (!target) return;
  event.preventDefault();
  target.setAttribute("tabindex", "-1");
  target.focus();
  target.scrollIntoView();
}

/**
 * A wide table scrolls sideways inside itself on a small screen. Something
 * that scrolls must be reachable by keyboard, so a table is made focusable
 * while it overflows, and only then: tables that fit add no tab stop.
 */
function markScrollableTables() {
  for (const table of document.querySelectorAll<HTMLElement>(".vp-doc table")) {
    if (table.scrollWidth > table.clientWidth + 1) {
      table.setAttribute("tabindex", "0");
      table.setAttribute("role", "region");
      if (!table.hasAttribute("aria-label")) table.setAttribute("aria-label", "Table, scrolls sideways");
    } else if (table.getAttribute("role") === "region") {
      table.removeAttribute("tabindex");
      table.removeAttribute("role");
      table.removeAttribute("aria-label");
    }
  }
}

onMounted(() => {
  markScrollableTables();
  window.addEventListener("resize", markScrollableTables);
});
onBeforeUnmount(() => window.removeEventListener("resize", markScrollableTables));
watch(
  () => route.path,
  () => nextTick(markScrollableTables),
  { flush: "post" },
);
</script>

<template>
  <Layout>
    <template #layout-top>
      <!-- The banner is the first thing on the page, so the skip link has to
           come before it. The default theme's own skip link, which would
           follow the banner, is hidden in custom.css. -->
      <a class="tg-skip" href="#VPContent" @click="skip">Skip to content</a>
      <aside class="tg-banner" aria-label="Project status">
        <span class="tg-banner-tag">Version 0.1.0</span>
        <span class="tg-banner-text">
          <span class="tg-banner-long">The SDKs install from source until their first registry releases.</span>
          <a :href="withBase('/guide/installation')">How to install</a>
        </span>
      </aside>
    </template>
  </Layout>
</template>
