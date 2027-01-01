import type { z } from "astro/zod";
import { query } from "./secret";
import { publicationMetadata } from "./research-content.mjs";

type StoredPublication = { slug: string; metadata: string };
export type Publication = z.infer<typeof publicationMetadata> & {
  slug: string;
};

function readMetadata(row: StoredPublication): Publication {
  return {
    ...publicationMetadata.parse(JSON.parse(row.metadata)),
    slug: row.slug,
  };
}

export async function listPublications() {
  const rows = await query<StoredPublication>(
    "SELECT slug, metadata FROM research_publications ORDER BY json_extract(metadata, '$.id')",
  );
  return rows.map(readMetadata);
}

export async function getPublication(slug: string) {
  const [row] = await query<StoredPublication & { manuscript: string }>(
    "SELECT slug, metadata, manuscript FROM research_publications WHERE slug = ?",
    [slug],
  );
  if (!row) return null;
  return { ...readMetadata(row), manuscript: row.manuscript };
}
