import { defineConfig } from "vitepress";

const description =
  "Access Tanzania's geographical data through simple, consistent APIs and offline-ready SDKs.";

export default defineConfig({
  lang: "en",
  title: "TanzaniaGeo",
  titleTemplate: ":title · TanzaniaGeo",
  description,
  cleanUrls: true,
  // Partial pages written by scripts/generate-api.mjs and included by the SDK pages.
  srcExclude: ["_generated/**"],
  appearance: true,

  // No canonical address exists yet: the site has not been deployed. When it
  // is, add `sitemap: { hostname }` here and the Open Graph `og:url` below.
  head: [
    ["link", { rel: "icon", type: "image/svg+xml", href: "/logo.svg" }],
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
