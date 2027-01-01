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
  projectContext: text.optional(),
  supplementTo: z.string().regex(publicationSlug).optional(),
  verification: text,
  originality: text,
  peerReview: text,
  assistance: text,
  readingMinutes: z.number().int().positive(),
  overview: z.array(text).min(1),
});

/** @typedef {{ id: string, html: string, depth: number }} Section */
/** @typedef {{ sections: Section[], ids: Set<string> }} RenderEnvironment */

// These IDs belong to BaseLayout, Header and ResearchPaper.
const pageAnchors = new Set([
  "main-content",
  "primary-navigation",
  "research-overview",
  "research-contents",
  "original-manuscript",
]);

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

const renderDisplayMath = markdown.renderer.rules.math_block;
markdown.renderer.rules.math_block = (
  tokens,
  index,
  options,
  env,
  renderer,
) => {
  const html = renderDisplayMath(tokens, index, options, env, renderer);
  const anchor = tokens[index].attrGet("id");
  return anchor ? '<div id="' + anchor + '">' + html + "</div>\n" : html;
};

markdown.core.ruler.after("inline", "publication_anchors", (state) => {
  /** @type {RenderEnvironment} */
  const env = state.env;
  if (!env.sections) return;

  const { ids } = env;
  const references = new Set();
  const addAnchor = (id) => {
    if (pageAnchors.has(id))
      throw new Error("Reserved publication anchor: " + id);
    if (ids.has(id)) throw new Error("Duplicate publication anchor: " + id);
    ids.add(id);
  };
  for (const [index, token] of state.tokens.entries()) {
    if (token.type === "math_block") {
      const number = token.content.match(/\\tag\{([1-9][0-9]*)\}/)?.[1];
      if (number) {
        const anchor = "equation-" + number;
        addAnchor(anchor);
        token.attrSet("id", anchor);
      }
    }
    if (token.type !== "inline") continue;
    const previous = state.tokens[index - 1];
    const children = token.children ?? [];
    const last = children.at(-1);
    const id =
      last?.type === "text"
        ? last.content.match(/^(.*?)(?:^| )\{#([a-z][a-z0-9-]*)\}$/)
        : null;

    if (id && last) {
      addAnchor(id[2]);
      previous.attrSet("id", id[2]);
      last.content = id[1];
    }
    if (previous.type === "heading_open") {
      if (!id)
        throw new Error("Publication headings require a permanent anchor");
      env.sections.push({
        id: id[2],
        html: renderSectionLabel(children, env),
        depth: Number(previous.tag.slice(1)),
      });
    }
    if (id && previous.type === "paragraph_open") {
      // Labeled statements in a paragraph can be linked without altering the
      // source's heading hierarchy.
      const first = children.findIndex(
        (child) => child.type !== "text" || child.content,
      );
      const labelEnd = children.findIndex(
        (child) => child.type === "strong_close",
      );
      if (children[first]?.type === "strong_open" && labelEnd > first) {
        env.sections.push({
          id: id[2],
          html: renderSectionLabel(children.slice(first + 1, labelEnd), env),
          depth: 3,
        });
      }
    }
    for (const child of children) {
      if (child.type !== "link_open") continue;
      const href = child.attrGet("href");
      if (href?.startsWith("#")) references.add(href.slice(1));
    }
  }
  for (const reference of references) {
    if (!ids.has(reference)) throw new Error("Missing publication anchor");
  }
});

/** @param {import("markdown-it/lib/token.mjs").default[]} children
 * @param {RenderEnvironment} env */
function renderSectionLabel(children, env) {
  const label = children.filter(
    (child) => child.type !== "link_open" && child.type !== "link_close",
  );
  return markdown.renderer.renderInline(label, markdown.options, env);
}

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
