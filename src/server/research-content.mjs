import MarkdownIt from "markdown-it";
import { katex } from "@mdit/plugin-katex";
import { z } from "astro/zod";

const text = z.string().trim().min(1);
export const publicationSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const publicationMetadata = z.strictObject({
  id: text,
  title: text,
  author: text,
  date: z.iso.date(),
  discipline: text,
  sourceLabel: text,
  researchStatus: text,
  summary: text,
  verification: text,
  originality: text,
  peerReview: text,
  assistance: text,
  readingMinutes: z.number().int().positive(),
  overview: z.array(text).min(1),
});

/** @typedef {{ id: string, html: string, depth: number }} Section */
/** @typedef {{ sections: Section[], ids: Set<string> }} RenderEnvironment */

const markdown = new MarkdownIt({ html: false }).disable("image").use(katex, {
  delimiters: "dollars",
  throwOnError: true,
  trust: false,
  maxExpand: 1000,
  maxSize: 20,
  transformer: (html, display) =>
    display
      ? '<div class="research-equation-scroll" role="group" aria-label="Display equation" tabindex="0">' +
        html +
        "</div>"
      : html,
});

markdown.renderer.rules.table_open = () =>
  '<div class="research-table-scroll" role="group" aria-label="Manuscript table" tabindex="0"><table>\n';
markdown.renderer.rules.table_close = () => "</table></div>\n";

markdown.core.ruler.after("inline", "publication_anchors", (state) => {
  /** @type {RenderEnvironment} */
  const env = state.env;
  if (!env.sections) return;

  const { ids } = env;
  const references = new Set();
  for (const [index, token] of state.tokens.entries()) {
    if (token.type !== "inline") continue;
    const previous = state.tokens[index - 1];
    const last = token.children?.at(-1);
    const id =
      last?.type === "text"
        ? last.content.match(/^(.*?)(?:^| )\{#([a-z][a-z0-9-]*)\}$/)
        : null;

    if (id && last) {
      if (ids.has(id[2])) throw new Error("Duplicate publication anchor");
      ids.add(id[2]);
      previous.attrSet("id", id[2]);
      last.content = id[1];
    }
    if (previous.type === "heading_open") {
      if (!id)
        throw new Error("Publication headings require a permanent anchor");
      const label = (token.children ?? []).filter(
        (child) => child.type !== "link_open" && child.type !== "link_close",
      );
      env.sections.push({
        id: id[2],
        html: markdown.renderer.renderInline(label, markdown.options, env),
        depth: Number(previous.tag.slice(1)),
      });
    }
    for (const child of token.children ?? []) {
      if (child.type !== "link_open") continue;
      const href = child.attrGet("href");
      if (href?.startsWith("#")) references.add(href.slice(1));
    }
  }
  for (const reference of references) {
    if (!ids.has(reference)) throw new Error("Missing publication anchor");
  }
});

/** @param {string} title */
export function renderPublicationTitle(title) {
  return markdown.renderInline(title, {});
}

/** @param {string} source */
export function renderManuscript(source) {
  /** @type {Section[]} */
  const sections = [];
  const ids = new Set();
  const html = markdown.render(source, { sections, ids });
  if (sections.length === 0) throw new Error("Publication needs sections");
  return { html, sections, ids };
}
