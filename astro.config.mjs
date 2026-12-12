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
  // The Cloudflare adapter writes these to out/client/_redirects as 301s,
  // which Workers answers before the site's Worker runs. The destination
  // keeps its trailing slash to avoid a second redirect.
  redirects: {
    "/coding-agents": "/projects/vault/",
    "/projects/vault/path": "/projects/vault/",
  },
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
      transformers: [
        {
          // github-dark draws comments in #6A737D, 3:1 on its background.
          // GitHub's lighter gray reaches 5.3:1, above the WCAG AA 4.5:1.
          name: "readable-comments",
          span(node) {
            const style = node.properties.style;
            if (typeof style === "string" && /#6A737D/i.test(style)) {
              node.properties.style = style.replace(/#6A737D/i, "#959DA5");
            }
          },
        },
      ],
    },
  },
});
