import { readFile, readdir, realpath, writeFile } from "node:fs/promises";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import {
  publicationMetadata,
  publicationSlug,
  renderManuscript,
  renderPublicationTitle,
} from "../src/server/research-content.mjs";

const [sourcePath, outputPath] = process.argv.slice(2);
if (!sourcePath || !outputPath) {
  throw new Error(
    "Usage: node scripts/prepare-research-import.mjs <private-source-dir> <private-output.sql>",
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
    return [slug, JSON.stringify(metadata), manuscript];
  }),
);
if (
  new Set(entries.map(([, metadata]) => JSON.parse(metadata).id)).size !==
  entries.length
) {
  throw new Error("Duplicate publication IDs.");
}

const schema = await readFile(
  new URL("../db/research.sql", import.meta.url),
  "utf8",
);
const quote = (value) => "'" + value.replaceAll("'", "''") + "'";
const values = entries
  .map((entry) => "(" + entry.map(quote).join(", ") + ")")
  .join(",\n");
await writeFile(
  join(outputDirectory, basename(outputPath)),
  schema +
    "\nINSERT INTO research_publications (slug, metadata, manuscript) VALUES\n" +
    values +
    "\nON CONFLICT(slug) DO UPDATE SET metadata = excluded.metadata, manuscript = excluded.manuscript;\n",
  { flag: "wx", mode: 0o600 },
);
console.log(
  "Prepared private import for " + entries.length + " publication(s).",
);
