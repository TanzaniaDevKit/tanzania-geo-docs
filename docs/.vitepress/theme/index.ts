import type { Theme } from "vitepress";
import DefaultTheme from "vitepress/theme";
import Layout from "./Layout.vue";
import GeoExplorer from "./components/GeoExplorer.vue";
import HomePage from "./components/HomePage.vue";
import LiveSearch from "./components/LiveSearch.vue";
import "./custom.css";

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component("GeoExplorer", GeoExplorer);
    app.component("HomePage", HomePage);
    app.component("LiveSearch", LiveSearch);
  },
} satisfies Theme;
