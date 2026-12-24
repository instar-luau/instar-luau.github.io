import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: process.env.SITE_URL ?? "https://instar-luau.github.io",
  integrations: [sitemap()],
  devToolbar: { enabled: false },
});
