<script setup lang="ts">
/**
 * The landing page. Code samples arrive through slots from docs/index.md, so
 * they are highlighted by the site's Markdown pipeline and come from the
 * example files that scripts/verify-examples.mjs runs against the real SDKs.
 * Every number is read from the SDK, not typed here.
 */
import { withBase } from "vitepress";
import { getDatasetInfo, getLocationHierarchy } from "tanzania-geo";
import LiveSearch from "./LiveSearch.vue";

const info = getDatasetInfo();
const counts = info.recordCounts;
const format = (n: number) => n.toLocaleString("en-US");

const example = getLocationHierarchy("TZ-WRD-ARUSHA-ARUMERU-AKHERI") ?? [];
const levels = [
  { level: "region", total: counts.regions, noun: "regions", record: example[0] },
  { level: "district", total: counts.districts, noun: "districts", record: example[1] },
  { level: "ward", total: counts.wards, noun: "wards", record: example[2] },
];

const sdks = [
  {
    name: "JavaScript / TypeScript",
    registry: "npm",
    install: "npm install tanzania-geo",
    note: "Node.js and browsers. ESM and CommonJS, typed, tree-shakeable.",
    link: "/sdk/javascript",
    repository: "https://github.com/TanzaniaDevKit/tanzania-geo-js",
  },
  {
    name: "Python",
    registry: "PyPI",
    install: "pip install tanzania-geo",
    note: "Python 3.10 and later. Typed, immutable records, no dependencies.",
    link: "/sdk/python",
    repository: "https://github.com/TanzaniaDevKit/tanzania-geo-python",
  },
  {
    name: "PHP",
    registry: "Packagist",
    install: "composer require tanzaniadevkit/tanzania-geo",
    note: "PHP 8.2 and later. Any framework or none, no extensions.",
    link: "/sdk/php",
    repository: "https://github.com/TanzaniaDevKit/tanzania-geo-php",
  },
  {
    name: "Laravel",
    registry: "Packagist",
    install: "composer require tanzaniadevkit/laravel-geo",
    note: "A facade, a container service and a validation rule. Laravel 12 and 13.",
    link: "/sdk/laravel",
    repository: "https://github.com/TanzaniaDevKit/tanzania-geo-laravel",
  },
  {
    name: "Dart / Flutter",
    registry: "pub.dev",
    install: "dart pub add tanzania_geo",
    note: "Pure Dart and synchronous. No plugin, no assets, no platform code.",
    link: "/sdk/dart",
    repository: "https://github.com/TanzaniaDevKit/tanzania-geo-dart",
  },
];
</script>

<template>
  <main class="tg-home">
    <!-- Hero -->
    <section class="tg-hero">
      <div class="tg-wrap tg-hero-grid">
        <div class="tg-hero-copy">
          <p class="tg-hero-badge">
            <img :src="withBase('/logo.svg')" alt="" width="20" height="20" />
            Region → District → Ward, in five SDKs
          </p>
          <h1 class="tg-hero-title">
            <span class="tg-hero-name">TanzaniaGeo</span>
            <span class="tg-hero-tagline">Geographical data made simple.</span>
          </h1>
          <p class="tg-hero-pitch">
            Consistent location data. Faster development. Built for developers.
          </p>
          <p class="tg-hero-lead">
            Access Tanzania's geographical data through simple, consistent APIs and offline-ready SDKs.
          </p>
          <div class="tg-actions">
            <a class="tg-btn tg-btn-primary" :href="withBase('/explorer')">Explore Data</a>
            <a class="tg-btn" :href="withBase('/guide/quick-start')">Get Started</a>
            <a class="tg-btn tg-btn-quiet" :href="withBase('/guide/introduction')">View Documentation</a>
          </div>
          <p class="tg-hero-credit">
            A free, community-driven developer project. <strong>Created by Fikiri SM.</strong>
          </p>
        </div>
        <div class="tg-hero-code vp-doc">
          <slot name="hero-code" />
        </div>
      </div>
    </section>

    <!-- Dataset statistics -->
    <section class="tg-stats" aria-labelledby="tg-stats-title">
      <div class="tg-wrap">
        <h2 id="tg-stats-title" class="tg-sr-only">Dataset statistics</h2>
        <dl class="tg-stats-grid">
          <div class="tg-stat">
            <dt>Regions</dt>
            <dd data-stat="regions">{{ format(counts.regions) }}</dd>
          </div>
          <div class="tg-stat">
            <dt>Districts</dt>
            <dd data-stat="districts">{{ format(counts.districts) }}</dd>
          </div>
          <div class="tg-stat">
            <dt>Wards</dt>
            <dd data-stat="wards">{{ format(counts.wards) }}</dd>
          </div>
          <div class="tg-stat tg-stat-meta">
            <dt>Dataset</dt>
            <dd>
              {{ info.datasetVersion }}
              <span>schema {{ info.schemaVersion }} · API contract {{ info.contractVersion }}</span>
            </dd>
          </div>
        </dl>
      </div>
    </section>

    <!-- What it is and who it is for -->
    <section class="tg-section" aria-labelledby="tg-about-title">
      <div class="tg-wrap">
        <p class="tg-eyebrow">What it is</p>
        <h2 id="tg-about-title" class="tg-h2">Consistent location data for Tanzanian software</h2>
        <p class="tg-lead">
          TanzaniaGeo is a free, community-driven developer project that provides consistent,
          developer-friendly geographical data for Tanzania. It helps developers integrate
          standardized location information into their applications, reduce inconsistencies across
          systems, and accelerate software development.
        </p>
        <div class="tg-cards-3">
          <article class="tg-card">
            <h3>Consistent location data</h3>
            <p>
              One dataset and one set of identifiers, so a region, district or ward means the same
              thing in every system that uses it.
            </p>
          </article>
          <article class="tg-card">
            <h3>Faster development</h3>
            <p>
              The list of places, the hierarchy, lookup and search are already built. Install an SDK
              and call a function.
            </p>
          </article>
          <article class="tg-card">
            <h3>Built for developers</h3>
            <p>
              For anyone building registration, delivery, address or reporting features: web and
              backend, mobile, and data teams.
            </p>
          </article>
        </div>
      </div>
    </section>

    <!-- The problem -->
    <section class="tg-section tg-section-alt" aria-labelledby="tg-problem-title">
      <div class="tg-wrap">
        <p class="tg-eyebrow">The problem</p>
        <h2 id="tg-problem-title" class="tg-h2">
          Every Tanzanian application rebuilds the same list of places
        </h2>
        <p class="tg-lead">
          The names of Tanzania's regions, districts and wards are printed in National Bureau of
          Statistics (NBS) books and publications. A printed table is not something a program can
          query, so each team does the work again.
        </p>
        <div class="tg-cards-3">
          <article class="tg-card">
            <span class="tg-step">1</span>
            <h3>Read the publications by hand</h3>
            <p>
              Someone opens the documents, finds the tables and types or pastes thousands of names
              into a spreadsheet.
            </p>
          </article>
          <article class="tg-card">
            <span class="tg-step">2</span>
            <h3>Structure it yourself</h3>
            <p>
              Then come the parent links, the identifiers, the duplicate names, the apostrophes and a
              lookup layer on top.
            </p>
          </article>
          <article class="tg-card">
            <span class="tg-step">3</span>
            <h3>Live with the drift</h3>
            <p>
              Each application ends up with its own list, its own spellings and its own identifiers,
              and records no longer match between systems.
            </p>
          </article>
        </div>
      </div>
    </section>

    <!-- The solution -->
    <section class="tg-section" aria-labelledby="tg-solution-title">
      <div class="tg-wrap">
        <p class="tg-eyebrow">The solution</p>
        <h2 id="tg-solution-title" class="tg-h2">One structured dataset, the same in every language</h2>
        <p class="tg-lead">
          TanzaniaGeo does that work once. A single canonical dataset is built, checked and versioned,
          then embedded in an SDK for each language. All five follow one written API contract and pass
          the same shared test cases, so a query gives the same answer everywhere.
        </p>
        <div class="tg-flow" role="img" aria-label="One canonical dataset and one API contract feed five SDKs: JavaScript and TypeScript, Python, PHP, Laravel, and Dart and Flutter.">
          <div class="tg-flow-node tg-flow-source">
            <strong>Canonical dataset</strong>
            <span>Stable IDs · checksums · documented corrections</span>
          </div>
          <div class="tg-flow-arrow" aria-hidden="true">→</div>
          <div class="tg-flow-node tg-flow-contract">
            <strong>API contract {{ info.contractVersion }}</strong>
            <span>23 operations · shared test cases</span>
          </div>
          <div class="tg-flow-arrow" aria-hidden="true">→</div>
          <ul class="tg-flow-sdks" aria-hidden="true">
            <li>JavaScript</li>
            <li>Python</li>
            <li>PHP</li>
            <li>Laravel</li>
            <li>Dart</li>
          </ul>
        </div>
        <div class="tg-cards-3">
          <article class="tg-card">
            <h3>Stable identifiers</h3>
            <p>
              Every place has an ID you can store for good, such as <code>TZ-REG-ARUSHA</code>. A
              corrected spelling never changes it.
            </p>
          </article>
          <article class="tg-card">
            <h3>Consistent behaviour</h3>
            <p>
              Lookup, ordering, search ranking and errors are specified once. Your Flutter app and
              your Laravel backend agree by construction.
            </p>
          </article>
          <article class="tg-card">
            <h3>Honest about its limits</h3>
            <p>
              Open data questions are published, not hidden. Nothing is invented: no codes, no
              coordinates, no missing places filled in.
            </p>
          </article>
        </div>
      </div>
    </section>

    <!-- Ecosystem -->
    <section class="tg-section tg-section-alt" aria-labelledby="tg-ecosystem-title">
      <div class="tg-wrap">
        <p class="tg-eyebrow">Ecosystem</p>
        <h2 id="tg-ecosystem-title" class="tg-h2">Use it from the language you already write</h2>
        <p class="tg-lead">
          Five SDKs, one behaviour. The packages are not on the registries yet, so the commands
          below are the ones they will use: until the first releases, each SDK installs from its
          GitHub repository, as the
          <a :href="withBase('/guide/installation')">installation guide</a> shows.
        </p>
        <div class="tg-sdks">
          <article v-for="sdk in sdks" :key="sdk.name" class="tg-card tg-sdk">
            <header>
              <h3>{{ sdk.name }}</h3>
              <span class="tg-pill">{{ sdk.registry }} · not yet released</span>
            </header>
            <pre class="tg-install" tabindex="0" :aria-label="`Install command for ${sdk.name}`"><code>{{ sdk.install }}</code></pre>
            <p>{{ sdk.note }}</p>
            <a class="tg-more" :href="withBase(sdk.link)">
              {{ sdk.name }} documentation <span aria-hidden="true">→</span>
            </a>
            <a class="tg-source" :href="sdk.repository" :aria-label="`${sdk.name} source on GitHub`">
              Source on GitHub
            </a>
          </article>
        </div>
      </div>
    </section>

    <!-- How it works -->
    <section class="tg-section" aria-labelledby="tg-how-title">
      <div class="tg-wrap">
        <p class="tg-eyebrow">How it works</p>
        <h2 id="tg-how-title" class="tg-h2">Three levels, each inside the one above</h2>
        <p class="tg-lead">
          Every district belongs to one region and every ward to one district. Each record carries
          the identifier of its parent, so you can walk up or down from anywhere.
        </p>
        <ol class="tg-levels">
          <li v-for="item in levels" :key="item.level" class="tg-level-card" :data-level="item.level">
            <span class="tg-level" :data-level="item.level">{{ item.level }}</span>
            <span class="tg-level-total">{{ format(item.total) }} {{ item.noun }}</span>
            <span v-if="item.record" class="tg-level-example">
              <span class="tg-level-name">{{ item.record.name }}</span>
              <code>{{ item.record.id }}</code>
            </span>
          </li>
        </ol>
        <p class="tg-fine">
          The example is real: the ward Akheri, in Arumeru district, in Arusha region.
          <a :href="withBase('/explorer?id=TZ-WRD-ARUSHA-ARUMERU-AKHERI')">Open it in the explorer</a>
        </p>
      </div>
    </section>

    <!-- Developer examples -->
    <section class="tg-section tg-section-alt" aria-labelledby="tg-examples-title">
      <div class="tg-wrap tg-split">
        <div>
          <p class="tg-eyebrow">Developer examples</p>
          <h2 id="tg-examples-title" class="tg-h2">The code you were going to write anyway</h2>
          <p class="tg-lead">
            Dependent dropdowns, a search box, a check on what a form submitted: each is a few lines.
            The samples on this site are extracted from files that are run against the real SDKs.
          </p>
          <ul class="tg-ticks">
            <li>An unknown ID gives an empty list or <code>null</code>, never an exception</li>
            <li>A name shared by several wards raises an error instead of guessing</li>
            <li>Search ignores case, accents and apostrophes, and can forgive typing mistakes</li>
          </ul>
          <a class="tg-more" :href="withBase('/guide/recipes')">
            All examples and recipes <span aria-hidden="true">→</span>
          </a>
        </div>
        <div class="tg-code-slot vp-doc">
          <slot name="examples" />
        </div>
      </div>
    </section>

    <!-- Offline-first -->
    <section class="tg-section" aria-labelledby="tg-offline-title">
      <div class="tg-wrap tg-split">
        <div>
          <p class="tg-eyebrow">Offline-first</p>
          <h2 id="tg-offline-title" class="tg-h2">No server, no database, no connection</h2>
          <p class="tg-lead">
            The data is embedded in each package. A lookup is a function call that returns at once:
            there is no API key, no rate limit and nothing to keep running. It works on a phone with
            no signal and in a build with no network.
          </p>
          <p class="tg-lead">
            The search box here is the JavaScript SDK running in this page. Type in it: the results
            are computed in your browser.
          </p>
          <a class="tg-more" :href="withBase('/guide/offline')">
            How offline use works <span aria-hidden="true">→</span>
          </a>
        </div>
        <LiveSearch />
      </div>
    </section>

    <!-- Community -->
    <section class="tg-section tg-section-alt" aria-labelledby="tg-community-title">
      <div class="tg-wrap">
        <p class="tg-eyebrow">Community</p>
        <h2 id="tg-community-title" class="tg-h2">Free to use, open to everyone who wants to help</h2>
        <p class="tg-lead">
          TanzaniaGeo is free and community-driven. Developers can contribute corrections,
          improvements, tests, documentation and integrations.
        </p>
        <div class="tg-cards-3">
          <article class="tg-card">
            <h3>Correct the data</h3>
            <p>
              Know a ward that is misspelled, missing or under the wrong district? Report it with a
              source others can check.
            </p>
          </article>
          <article class="tg-card">
            <h3>Improve an SDK</h3>
            <p>
              Fix a bug, add a test, or build an integration for the framework you use. Every SDK
              follows the same contract.
            </p>
          </article>
          <article class="tg-card">
            <h3>Improve the docs</h3>
            <p>
              Clearer explanations, more recipes, better examples. Every code sample on this site is
              run against the real SDKs.
            </p>
          </article>
        </div>
        <div class="tg-actions">
          <a class="tg-btn" :href="withBase('/project/contributing')">How to contribute</a>
          <a class="tg-btn tg-btn-quiet" :href="withBase('/project/support')">Report an issue</a>
          <a class="tg-btn tg-btn-quiet" href="https://github.com/TanzaniaDevKit">TanzaniaGeo on GitHub</a>
        </div>
      </div>
    </section>

    <!-- Good to know -->
    <section class="tg-section" aria-labelledby="tg-status-title">
      <div class="tg-wrap">
        <p class="tg-eyebrow">Good to know</p>
        <h2 id="tg-status-title" class="tg-h2">What the data is, and what it is not</h2>
        <div class="tg-cards-3">
          <article class="tg-card">
            <h3>Where the data comes from</h3>
            <p>
              The dataset was compiled by consulting geographical information published in National
              Bureau of Statistics (NBS) books and publications. TanzaniaGeo is an independent
              project and is not endorsed by NBS.
            </p>
          </article>
          <article class="tg-card">
            <h3>Names and hierarchy only</h3>
            <p>
              No coordinates, boundaries, official codes, villages or postcodes. Known data
              questions are listed in the documentation.
            </p>
          </article>
          <article class="tg-card">
            <h3>Version {{ info.datasetVersion }}</h3>
            <p>
              The dataset and every SDK are at their first version. Registry releases come next;
              identifiers are frozen from dataset 1.0.0.
            </p>
          </article>
        </div>
        <a class="tg-more" :href="withBase('/data/origin')">
          Origin and methodology <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>

    <!-- Final call to action -->
    <section class="tg-final" aria-labelledby="tg-final-title">
      <div class="tg-wrap">
        <h2 id="tg-final-title" class="tg-final-title">Find a place. Copy its ID. Build the form.</h2>
        <p>
          Browse all {{ format(counts.regions + counts.districts + counts.wards) }} records in the
          explorer, then follow the quick start for your language.
        </p>
        <div class="tg-actions tg-actions-center">
          <a class="tg-btn tg-btn-light" :href="withBase('/explorer')">Explore Data</a>
          <a class="tg-btn tg-btn-outline" :href="withBase('/guide/quick-start')">Get Started</a>
        </div>
        <p class="tg-final-credit">TanzaniaGeo — Geographical data made simple. Created by Fikiri SM.</p>
      </div>
    </section>
  </main>
</template>

<style scoped>
.tg-home {
  color: var(--vp-c-text-1);
}

.tg-wrap {
  max-width: 1152px;
  margin: 0 auto;
  padding: 0 24px;
}

/* ---- Hero --------------------------------------------------------------- */

.tg-hero {
  padding: 64px 0 56px;
  background:
    radial-gradient(900px 420px at 12% -10%, var(--vp-c-brand-soft), transparent 70%),
    radial-gradient(700px 380px at 95% 0%, color-mix(in srgb, var(--tg-accent) 14%, transparent), transparent 70%);
}

.tg-hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
  gap: 48px;
  align-items: center;
}

.tg-hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 18px;
  padding: 5px 12px 5px 6px;
  border: 1px solid var(--tg-border);
  border-radius: 999px;
  background: var(--tg-surface);
  color: var(--tg-text-quiet);
  font-size: 13px;
  font-weight: 600;
}

.tg-hero-title {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.tg-hero-name {
  font-size: clamp(40px, 6vw, 64px);
  line-height: 1.02;
  font-weight: 800;
  letter-spacing: -0.045em;
  color: var(--vp-c-brand-1);
}

.tg-hero-tagline {
  font-size: clamp(26px, 3.6vw, 40px);
  line-height: 1.12;
  font-weight: 750;
  letter-spacing: -0.035em;
}

.tg-hero-pitch {
  max-width: 30em;
  margin: 20px 0 0;
  font-size: clamp(18px, 2.1vw, 22px);
  line-height: 1.35;
  font-weight: 700;
  letter-spacing: -0.015em;
}

.tg-hero-credit {
  margin: 22px 0 0;
  color: var(--tg-text-quiet);
  font-size: 14.5px;
}

.tg-hero-credit strong {
  color: var(--vp-c-text-1);
  font-weight: 700;
}

.tg-hero-lead {
  max-width: 34em;
  margin: 10px 0 0;
  color: var(--tg-text-quiet);
  font-size: 18px;
  line-height: 1.6;
}

.tg-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 28px;
}

.tg-actions-center {
  justify-content: center;
}

.tg-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 20px;
  border: 1px solid var(--tg-border-strong);
  border-radius: 10px;
  background: var(--tg-surface);
  color: var(--vp-c-text-1);
  font-size: 15px;
  font-weight: 650;
  text-decoration: none;
  transition:
    border-color 0.15s,
    background-color 0.15s,
    color 0.15s;
}

.tg-btn:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.tg-btn-primary {
  border-color: var(--vp-button-brand-bg);
  background: var(--vp-button-brand-bg);
  color: #ffffff;
}

.tg-btn-primary:hover {
  border-color: var(--vp-button-brand-hover-bg);
  background: var(--vp-button-brand-hover-bg);
  color: #ffffff;
}

.tg-btn-quiet {
  border-color: transparent;
  background: transparent;
  color: var(--vp-c-brand-1);
}

.tg-btn-quiet:hover {
  border-color: var(--tg-border-strong);
}

.tg-btn:focus-visible,
.tg-more:focus-visible,
.tg-home a:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 3px;
}

.tg-hero-code,
.tg-code-slot {
  min-width: 0;
}

.tg-hero-code :deep(.vp-code-group),
.tg-code-slot :deep(.vp-code-group) {
  margin: 0;
  border-radius: var(--tg-radius);
  box-shadow: var(--tg-shadow);
  overflow: hidden;
  border: 1px solid var(--tg-border);
}

.tg-hero-code :deep(.vp-code-group .tabs),
.tg-code-slot :deep(.vp-code-group .tabs) {
  margin: 0;
  border-radius: 0;
}

.tg-hero-code :deep(div[class*="language-"]),
.tg-code-slot :deep(div[class*="language-"]) {
  margin: 0;
  border-radius: 0;
}

.tg-hero-code :deep(pre),
.tg-code-slot :deep(pre) {
  font-size: 13px;
}

/* ---- Statistics --------------------------------------------------------- */

.tg-stats {
  border-block: 1px solid var(--tg-border);
  background: var(--tg-surface);
}

.tg-stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr)) minmax(0, 1.4fr);
  margin: 0;
}

.tg-stat {
  display: flex;
  flex-direction: column-reverse;
  gap: 2px;
  padding: 26px 20px;
  border-left: 1px solid var(--tg-border);
}

.tg-stat:first-child {
  border-left: 0;
  padding-left: 0;
}

.tg-stat dt {
  color: var(--tg-text-quiet);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.tg-stat dd {
  margin: 0;
  font-size: clamp(30px, 4vw, 44px);
  line-height: 1.05;
  font-weight: 800;
  letter-spacing: -0.04em;
  font-variant-numeric: tabular-nums;
}

.tg-stat-meta dd {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.tg-stat-meta dd span {
  color: var(--tg-text-quiet);
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0;
}

/* ---- Sections ----------------------------------------------------------- */

.tg-section {
  padding: 76px 0;
}

.tg-section-alt {
  background: var(--tg-surface-alt);
  border-block: 1px solid var(--tg-border);
}

.tg-eyebrow {
  margin: 0 0 8px;
  color: var(--vp-c-brand-1);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.tg-h2 {
  max-width: 22em;
  margin: 0;
  font-size: clamp(26px, 3.2vw, 36px);
  line-height: 1.15;
  font-weight: 750;
  letter-spacing: -0.03em;
}

.tg-lead {
  max-width: 44em;
  margin: 16px 0 0;
  color: var(--tg-text-quiet);
  font-size: 16.5px;
  line-height: 1.65;
}

.tg-lead strong {
  color: var(--vp-c-text-1);
}

.tg-lead a,
.tg-fine a {
  color: var(--vp-c-brand-1);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.tg-cards-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-top: 32px;
}

.tg-card {
  padding: 22px;
  border: 1px solid var(--tg-border);
  border-radius: var(--tg-radius);
  background: var(--tg-surface);
}

.tg-card h3 {
  margin: 0;
  font-size: 17px;
  line-height: 1.3;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.tg-card p {
  margin: 8px 0 0;
  color: var(--tg-text-quiet);
  font-size: 14.5px;
  line-height: 1.6;
}

.tg-card code,
.tg-ticks code {
  padding: 1px 5px;
  border-radius: 5px;
  background: var(--tg-surface-alt);
  border: 1px solid var(--tg-border);
  font-family: var(--tg-mono);
  font-size: 0.88em;
  color: var(--vp-c-text-1);
}

.tg-step {
  display: inline-grid;
  place-items: center;
  width: 28px;
  height: 28px;
  margin-bottom: 12px;
  border-radius: 8px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-size: 14px;
  font-weight: 800;
}

/* ---- Solution diagram --------------------------------------------------- */

.tg-flow {
  display: flex;
  align-items: stretch;
  gap: 14px;
  margin-top: 32px;
}

.tg-flow-node {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  padding: 18px 20px;
  border-radius: var(--tg-radius);
  border: 1px solid var(--tg-border);
  background: var(--tg-surface);
}

.tg-flow-node strong {
  font-size: 16px;
  letter-spacing: -0.01em;
}

.tg-flow-node span {
  color: var(--tg-text-quiet);
  font-size: 13px;
}

.tg-flow-source {
  border-color: color-mix(in srgb, var(--vp-c-brand-1) 45%, transparent);
  background: var(--vp-c-brand-soft);
}

.tg-flow-arrow {
  display: grid;
  place-items: center;
  color: var(--tg-text-quiet);
  font-size: 20px;
}

.tg-flow-sdks {
  flex: 1.1;
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  align-content: center;
  gap: 8px;
}

.tg-flow-sdks li {
  padding: 6px 12px;
  border: 1px solid var(--tg-border);
  border-radius: 999px;
  background: var(--tg-surface);
  font-size: 13.5px;
  font-weight: 600;
}

/* ---- Ecosystem ---------------------------------------------------------- */

.tg-sdks {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 16px;
  margin-top: 32px;
}

.tg-sdk {
  grid-column: span 2;
  display: flex;
  flex-direction: column;
}

.tg-sdk:nth-child(4),
.tg-sdk:nth-child(5) {
  grid-column: span 3;
}

.tg-sdk header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.tg-pill {
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--tg-ward-bg);
  color: var(--tg-ward-fg);
  font-size: 11.5px;
  font-weight: 700;
  white-space: nowrap;
}

.tg-install {
  margin: 14px 0 0;
  padding: 10px 12px;
  border: 1px solid var(--tg-border);
  border-radius: 8px;
  background: var(--tg-surface-alt);
  overflow-x: auto;
  font-family: var(--tg-mono);
  font-size: 13px;
  line-height: 1.5;
}

.tg-install code {
  padding: 0;
  border: 0;
  background: none;
  font-size: inherit;
  white-space: pre;
}

.tg-install code::before {
  content: "$ ";
  color: var(--tg-text-quiet);
}

.tg-sdk p {
  flex: 1;
}

.tg-source {
  margin-top: 6px;
  color: var(--vp-c-text-2);
  font-size: 13.5px;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.tg-source:hover {
  color: var(--vp-c-brand-1);
}

.tg-more {
  display: inline-flex;
  gap: 6px;
  margin-top: 16px;
  color: var(--vp-c-brand-1);
  font-size: 14.5px;
  font-weight: 650;
  text-decoration: none;
}

.tg-more:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* ---- Hierarchy ---------------------------------------------------------- */

.tg-levels {
  list-style: none;
  margin: 32px 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 34px;
}

.tg-level-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  padding: 20px;
  border: 1px solid var(--tg-border);
  border-radius: var(--tg-radius);
  background: var(--tg-surface);
}

.tg-level-card + .tg-level-card::before {
  content: "→";
  position: absolute;
  left: -26px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--tg-text-quiet);
  font-size: 20px;
}

.tg-level-total {
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.tg-level-example {
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: 100%;
  padding-top: 10px;
  border-top: 1px dashed var(--tg-border-strong);
}

.tg-level-name {
  font-weight: 650;
}

.tg-level-example code {
  font-family: var(--tg-mono);
  font-size: 12px;
  color: var(--tg-text-quiet);
  overflow-wrap: anywhere;
}

.tg-fine {
  margin: 18px 0 0;
  color: var(--tg-text-quiet);
  font-size: 14px;
}

/* ---- Split sections ----------------------------------------------------- */

.tg-split {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
  gap: 48px;
  align-items: center;
}

.tg-ticks {
  list-style: none;
  margin: 20px 0 0;
  padding: 0;
  display: grid;
  gap: 10px;
  font-size: 15px;
  line-height: 1.55;
}

.tg-ticks li {
  position: relative;
  padding-left: 26px;
}

.tg-ticks li::before {
  content: "";
  position: absolute;
  left: 2px;
  top: 0.42em;
  width: 12px;
  height: 7px;
  border-left: 2.5px solid var(--vp-c-brand-1);
  border-bottom: 2.5px solid var(--vp-c-brand-1);
  transform: rotate(-45deg);
}

/* ---- Final call to action ----------------------------------------------- */

.tg-final {
  padding: 72px 0;
  background: #10231d;
  color: #e7f2ee;
  text-align: center;
}

.tg-final-title {
  margin: 0;
  font-size: clamp(26px, 3.4vw, 38px);
  line-height: 1.15;
  font-weight: 750;
  letter-spacing: -0.03em;
  color: #ffffff;
}

.tg-final p {
  max-width: 36em;
  margin: 14px auto 0;
  color: #c3d6cf;
  font-size: 16.5px;
  line-height: 1.6;
}

.tg-final .tg-final-credit {
  margin-top: 30px;
  font-size: 14.5px;
  color: #c3d6cf;
}

.tg-btn-light {
  border-color: #ffffff;
  background: #ffffff;
  color: #10231d;
}

.tg-btn-light:hover {
  border-color: #8eecd0;
  background: #8eecd0;
  color: #10231d;
}

.tg-btn-outline {
  border-color: #5d7a70;
  background: transparent;
  color: #ffffff;
}

.tg-btn-outline:hover {
  border-color: #8eecd0;
  color: #8eecd0;
}

.tg-final .tg-btn:focus-visible {
  outline-color: #8eecd0;
}

/* ---- Responsive --------------------------------------------------------- */

@media (max-width: 959px) {
  .tg-hero {
    padding: 40px 0;
  }

  .tg-hero-grid,
  .tg-split {
    grid-template-columns: minmax(0, 1fr);
    gap: 32px;
  }

  .tg-section {
    padding: 56px 0;
  }

  .tg-cards-3 {
    grid-template-columns: minmax(0, 1fr);
  }

  .tg-sdks {
    grid-template-columns: minmax(0, 1fr);
  }

  .tg-sdk,
  .tg-sdk:nth-child(4),
  .tg-sdk:nth-child(5) {
    grid-column: auto;
  }

  .tg-stats-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .tg-stat {
    padding: 20px 12px;
  }

  .tg-stat-meta {
    grid-column: 1 / -1;
    border-left: 0;
    border-top: 1px solid var(--tg-border);
    padding-left: 0;
    flex-direction: row-reverse;
    justify-content: flex-end;
    align-items: baseline;
    gap: 12px;
  }

  .tg-stat-meta dd {
    font-size: 22px;
    flex-direction: row;
    align-items: baseline;
    gap: 10px;
  }

  .tg-flow {
    flex-direction: column;
  }

  .tg-flow-arrow {
    transform: rotate(90deg);
  }

  .tg-levels {
    grid-template-columns: minmax(0, 1fr);
    gap: 34px;
  }

  .tg-level-card + .tg-level-card::before {
    content: "↓";
    left: 50%;
    top: -28px;
    transform: translateX(-50%);
  }
}

@media (max-width: 479px) {
  .tg-wrap {
    padding: 0 16px;
  }

  .tg-actions .tg-btn {
    flex: 1 1 100%;
  }
}
</style>
