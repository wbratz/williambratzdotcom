import { readFile, readdir, realpath, writeFile } from "node:fs/promises";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import {
  publicationMetadata,
  publicationSlug,
  renderManuscript,
  renderPublicationTitle,
} from "../src/server/research-content.mjs";

const [sourcePath, outputPath, mode, ...extra] = process.argv.slice(2);
if (
  !sourcePath ||
  !outputPath ||
  (mode && mode !== "--restore") ||
  extra.length
) {
  throw new Error(
    "Usage: node scripts/prepare-research-import.mjs <private-source-dir-or-snapshot.json> <private-output.sql> [--restore]",
  );
}

const repository = await realpath(
  fileURLToPath(new URL("../", import.meta.url)),
);
const source = await realpath(sourcePath);
const outputDirectory = await realpath(dirname(resolve(outputPath)));

for (const path of [source, outputDirectory]) {
  const fromRepository = relative(repository, path);
  if (
    !fromRepository ||
    (fromRepository !== ".." && !fromRepository.startsWith(".." + sep))
  ) {
    throw new Error(
      "Keep publication sources and SQL outside the website checkout.",
    );
  }
}

async function readPublications() {
  const files = (await readdir(source))
    .filter((file) => file.endsWith(".json"))
    .sort();
  if (!files.length) throw new Error("No publication metadata found.");

  const entries = await Promise.all(
    files.map(async (file) => {
      const slug = basename(file, ".json");
      if (!publicationSlug.test(slug))
        throw new Error("Invalid publication slug.");
      const metadata = publicationMetadata.parse(
        JSON.parse(await readFile(join(source, file), "utf8")),
      );
      const manuscript = await readFile(join(source, slug + ".md"), "utf8");
      renderPublicationTitle(metadata.title);
      renderManuscript(manuscript);
      return { slug, metadata, manuscript };
    }),
  );
  if (
    new Set(entries.map(({ metadata }) => metadata.id)).size !== entries.length
  ) {
    throw new Error("Duplicate publication IDs.");
  }
  const primarySlugs = new Set(
    entries
      .filter(({ metadata }) => !metadata.supplementTo)
      .map(({ slug }) => slug),
  );
  for (const { metadata } of entries) {
    if (metadata.supplementTo && !primarySlugs.has(metadata.supplementTo)) {
      throw new Error(
        "A supplement must identify a primary manuscript in the import.",
      );
    }
  }
  return entries.map(({ slug, metadata, manuscript }) =>
    [slug, JSON.stringify(metadata), manuscript].map((value) =>
      Buffer.from(value).toString("hex"),
    ),
  );
}

async function readSnapshot() {
  const snapshot = JSON.parse(await readFile(source, "utf8"));
  if (
    !Array.isArray(snapshot) ||
    snapshot.length !== 1 ||
    snapshot[0]?.success !== true ||
    !Array.isArray(snapshot[0].results)
  ) {
    throw new Error("Expected successful Wrangler D1 snapshot JSON.");
  }
  return snapshot[0].results.map((row) => {
    const fields = [row?.slug, row?.metadata, row?.manuscript];
    if (
      !fields.every(
        (value) =>
          typeof value === "string" && /^(?:[0-9a-f]{2})+$/i.test(value),
      )
    ) {
      throw new Error("Snapshot rows must contain hex-encoded text.");
    }
    return fields;
  });
}

const entries = mode ? await readSnapshot() : await readPublications();
const schema = await readFile(
  new URL("../db/research.sql", import.meta.url),
  "utf8",
);

// Wrangler may interpret backslash escapes in quoted SQL text. Hex literals
// restore the exact UTF-8 bytes, including LaTeX commands and line endings.
const statements = entries.map((entry) => {
  const values = entry.map((hex) => "CAST(X'" + hex + "' AS TEXT)").join(", ");
  const sql =
    "INSERT INTO research_publications (slug, metadata, manuscript) VALUES (" +
    values +
    ")\n" +
    "ON CONFLICT(slug) DO UPDATE SET metadata = excluded.metadata, manuscript = excluded.manuscript;";
  if (Buffer.byteLength(sql) > 100_000) {
    throw new Error("A publication exceeds D1's per-statement SQL size limit.");
  }
  return sql;
});
if (mode) statements.unshift("DELETE FROM research_publications;");
await writeFile(
  join(outputDirectory, basename(outputPath)),
  schema + "\n" + statements.join("\n") + "\n",
  { flag: "wx", mode: 0o600 },
);
console.log(
  "Prepared private " +
    (mode ? "restore" : "import") +
    " for " +
    entries.length +
    " publication(s).",
);
