import assert from "node:assert/strict";
import { test } from "node:test";
import {
  renderManuscript,
  renderPublicationTitle,
} from "../src/server/research-content.mjs";

test("manuscripts render native math, tables, headings and linked citations", () => {
  const source = [
    "## Example {#example}",
    "",
    "### Theorem 1. {#theorem-1}",
    "",
    "See [the reference](#reference-1) and [equation (1)](#equation-1) for $x^2$.",
    "",
    "$$",
    "x^2 = 9 \\tag{1}",
    "$$",
    "",
    "| Label | Value |",
    "| --- | --- |",
    "| A | $x^2$ |",
    "",
    "## References {#references}",
    "",
    "[1] Citation. {#reference-1}",
  ];
  const { html, sections, ids } = renderManuscript(source.join("\n"));
  assert.deepEqual(
    sections.map(({ id }) => id),
    ["example", "theorem-1", "references"],
  );
  assert.ok(ids.has("reference-1"));
  assert.ok(ids.has("equation-1"));
  assert.match(html, /<h3 id="theorem-1">Theorem 1\.<\/h3>/);
  assert.match(html, /<math/);
  assert.match(html, /class="katex-display"/);
  assert.match(html, /aria-label="Display equation" tabindex="0"/);
  assert.match(html, /aria-label="Manuscript table" tabindex="0"/);
  assert.match(html, /<table>/);
  assert.match(html, /href="#reference-1"/);
  assert.match(html, /id="equation-1"/);
});

test("manuscript input rejects bad math and invalid cross-references", () => {
  assert.throws(() => renderManuscript("## Example"));
  assert.throws(() => renderManuscript("## Example {#a}\n\n## Duplicate {#a}"));
  assert.throws(() => renderManuscript("## Example {#a}\n\n[B](#missing)"));
  assert.throws(() => renderManuscript("## Example {#a}\n\n$\\badMacro$"));
  assert.throws(
    () => renderManuscript("## Example {#equation-1}\n\n$$\nx=1 \\tag{1}\n$$"),
    /Duplicate publication anchor/,
  );
});

test("publication input renders text without executable HTML or image requests", () => {
  const { html } = renderManuscript(
    "## Example {#example}\n\n<script>alert(1)</script>\n\n![image](https://example.test/image)",
  );
  assert.doesNotMatch(html, /<script|<img/);
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(renderPublicationTitle("<em>Example</em>"), /<em>/);
});
