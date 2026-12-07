import react from "@astrojs/react";
import cloudflare from "@astrojs/cloudflare";
import { satteri } from "@astrojs/markdown-satteri";
import { defineConfig } from "astro/config";
import { fileURLToPath } from "node:url";

// Marks a paragraph made only of italic text as a caption. CSS can't see
// text nodes, so a selector like p:has(> em:only-child) also matched
// sentences that italicize one term.
const captions = {
  name: "captions",
  element: {
    filter: ["p"],
    visit(node, ctx) {
      const children = node.children.filter(
        (child) => !(child.type === "text" && !child.value.trim()),
      );
      if (
        children.length === 1 &&
        children[0].type === "element" &&
        children[0].tagName === "em"
      ) {
        ctx.setProperty(node, "className", ["caption"]);
      }
    },
  },
};

export default defineConfig({
  site: "https://www.williambratz.com",
  output: "static",
  adapter: cloudflare({
    imageService: "compile",
    prerenderEnvironment: "node",
  }),
  outDir: "./out",
  integrations: [react()],
  vite: {
    resolve: {
      alias: {
        "next/head": fileURLToPath(
          new URL("./src/compat/Head.tsx", import.meta.url),
        ),
        "next/link": fileURLToPath(
          new URL("./src/compat/Link.tsx", import.meta.url),
        ),
      },
    },
  },
  markdown: {
    processor: satteri({ hastPlugins: [captions] }),
    shikiConfig: {
      theme: "github-dark",
      wrap: true,
    },
  },
});
