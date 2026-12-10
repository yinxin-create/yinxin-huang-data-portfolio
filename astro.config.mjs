import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import icon from "astro-icon";

import partytown from "@astrojs/partytown";
import sitemap from "@astrojs/sitemap";

const base = "/yinxin-huang-data-portfolio";

// https://astro.build/config
export default defineConfig({
  site: "https://yinxin-create.github.io",
  base,
  integrations: [
    tailwind(),
    icon(),
    sitemap({ filter: (page) => new URL(page).pathname === `${base}/` }),
    partytown({ config: { forward: ["dataLayer.push"] } }),
  ],
  vite: {
    resolve: {
      alias: {
        "@styles": "/src/styles",
      },
    },
  },
});
