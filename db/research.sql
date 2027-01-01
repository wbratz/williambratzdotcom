CREATE TABLE IF NOT EXISTS research_publications (
  slug TEXT PRIMARY KEY,
  metadata TEXT NOT NULL CHECK (json_valid(metadata)),
  manuscript TEXT NOT NULL CHECK (length(manuscript) > 0)
);
