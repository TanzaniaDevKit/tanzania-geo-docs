import { defineConfig } from "vitepress";

const description =
  "Access Tanzania's geographical data through simple, consistent APIs and offline-ready SDKs.";

// Where the site is served from. A local build, the preview server and the
// browser tests use the root of their own address, so both variables are unset
// there. The deployment workflow sets them from GitHub Pages:
//
//   DOCS_BASE      the path the site sits under, for example /tanzania-geo-docs/
//   DOCS_SITE_URL  its full public address, which turns on the sitemap and the
//                  canonical addresses
//   DOCS_OUT_DIR   where to write the build, relative to docs/ (the default is
//                  .vitepress/dist)
const slashed = (value: string) => `/${value}/`.replace(/\/{2,}/g, "/");
const base = slashed(process.env.DOCS_BASE ?? "/");
const siteUrl = process.env.DOCS_SITE_URL ? process.env.DOCS_SITE_URL.replace(/\/*$/, "/") : null;
const github = "https://github.com/TanzaniaDevKit";

export default defineConfig({
  base,
  ...(process.env.DOCS_OUT_DIR ? { outDir: process.env.DOCS_OUT_DIR } : {}),
  lang: "en",
  title: "TanzaniaGeo",
  titleTemplate: ":title · TanzaniaGeo",
  description,
  cleanUrls: true,
  // Partial pages written by scripts/generate-api.mjs and included by the SDK pages.
  srcExclude: ["_generated/**"],
  appearance: true,

  // A sitemap and canonical addresses need the public address, so they are
  // written only by a build that is given one.
  ...(siteUrl ? { sitemap: { hostname: siteUrl } } : {}),
  transformHead({ pageData }) {
    if (!siteUrl || pageData.isNotFound) return [];
    const path = pageData.relativePath.replace(/(^|\/)index\.md$/, "$1").replace(/\.md$/, "");
    const address = new URL(path, siteUrl).href;
    return [
      ["link", { rel: "canonical", href: address }],
      ["meta", { property: "og:url", content: address }],
    ];
  },

  head: [
    ["link", { rel: "icon", type: "image/svg+xml", href: `${base}logo.svg` }],
    ["meta", { name: "theme-color", content: "#0b7a5e" }],
    ["meta", { property: "og:type", content: "website" }],
    ["meta", { property: "og:site_name", content: "TanzaniaGeo" }],
    ["meta", { property: "og:title", content: "TanzaniaGeo: Geographical data made simple" }],
    ["meta", { property: "og:description", content: description }],
  ],

  markdown: {
    theme: { light: "github-light", dark: "github-dark" },
  },

  themeConfig: {
    logo: { src: "/logo.svg", alt: "" },
    siteTitle: "TanzaniaGeo",

    nav: [
      { text: "Explorer", link: "/explorer" },
      { text: "Guide", link: "/guide/introduction", activeMatch: "^/guide/" },
      {
        text: "SDKs",
        activeMatch: "^/sdk/",
        items: [
          { text: "JavaScript / TypeScript", link: "/sdk/javascript" },
          { text: "Python", link: "/sdk/python" },
          { text: "PHP", link: "/sdk/php" },
          { text: "Laravel", link: "/sdk/laravel" },
          { text: "Dart / Flutter", link: "/sdk/dart" },
        ],
      },
      { text: "API", link: "/reference/api", activeMatch: "^/reference/" },
      { text: "Dataset", link: "/data/structure", activeMatch: "^/data/" },
      {
        text: "Project",
        activeMatch: "^/project/",
        items: [
          { text: "Roadmap", link: "/project/roadmap" },
          { text: "Changelog", link: "/project/changelog" },
          { text: "FAQ", link: "/project/faq" },
          { text: "Contributing", link: "/project/contributing" },
          { text: "Licensing and status", link: "/project/licensing" },
          { text: "Support", link: "/project/support" },
        ],
      },
    ],

    sidebar: [
      {
        text: "Getting started",
        items: [
          { text: "Introduction", link: "/guide/introduction" },
          { text: "Installation", link: "/guide/installation" },
          { text: "Quick start", link: "/guide/quick-start" },
        ],
      },
      {
        text: "Guides",
        items: [
          { text: "Search and lookup", link: "/guide/search-and-lookup" },
          { text: "Ambiguous locations", link: "/guide/ambiguous-locations" },
          { text: "Offline usage", link: "/guide/offline" },
          { text: "Examples and recipes", link: "/guide/recipes" },
        ],
      },
      {
        text: "SDKs",
        items: [
          { text: "JavaScript / TypeScript", link: "/sdk/javascript" },
          { text: "Python", link: "/sdk/python" },
          { text: "PHP", link: "/sdk/php" },
          { text: "Laravel", link: "/sdk/laravel" },
          { text: "Dart / Flutter", link: "/sdk/dart" },
        ],
      },
      {
        text: "Reference",
        items: [
          { text: "API reference", link: "/reference/api" },
          { text: "Data explorer", link: "/explorer" },
        ],
      },
      {
        text: "Dataset",
        items: [
          { text: "Dataset structure", link: "/data/structure" },
          { text: "Location identifiers", link: "/data/identifiers" },
          { text: "Origin and methodology", link: "/data/origin" },
          { text: "Data quality and limitations", link: "/data/quality" },
        ],
      },
      {
        text: "Project",
        items: [
          { text: "Roadmap", link: "/project/roadmap" },
          { text: "Changelog", link: "/project/changelog" },
          { text: "Frequently asked questions", link: "/project/faq" },
          { text: "Contributing", link: "/project/contributing" },
          { text: "Licensing and status", link: "/project/licensing" },
          { text: "Security policy", link: "/project/security" },
          { text: "Code of conduct", link: "/project/code-of-conduct" },
          { text: "Support", link: "/project/support" },
        ],
      },
    ],

    outline: { level: [2, 3], label: "On this page" },
    search: { provider: "local" },

    socialLinks: [{ icon: "github", link: github, ariaLabel: "TanzaniaGeo on GitHub" }],
    editLink: {
      pattern: `${github}/tanzania-geo-docs/edit/main/docs/:path`,
      text: "Edit this page on GitHub",
    },

    footer: {
      message:
        "TanzaniaGeo — Geographical data made simple. A free, community-driven developer project created by Fikiri SM.",
      copyright:
        "An independent project: not an official register, and not endorsed by NBS or any government body.",
    },

    docFooter: { prev: "Previous", next: "Next" },
    darkModeSwitchLabel: "Theme",
    lightModeSwitchTitle: "Switch to light theme",
    darkModeSwitchTitle: "Switch to dark theme",
    sidebarMenuLabel: "Menu",
    returnToTopLabel: "Back to top",
    externalLinkIcon: true,
  },
});
