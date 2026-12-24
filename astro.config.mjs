// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// SITE_BASE is only set while the site is previewed at aaryan0bb.github.io/aaryangoyal.com/.
// Once aaryangoyal.com points here, the variable is removed and the base is "/".
export default defineConfig({
  site: "https://aaryangoyal.com",
  base: process.env.SITE_BASE || "/",
  trailingSlash: "ignore",
  integrations: [sitemap()],
  markdown: { shikiConfig: { theme: "github-light" } },
});
