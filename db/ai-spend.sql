-- Ask Billy's spend ledger. Each budget has a database of its own with this
-- table: williambratz-ai-spend for the live site, and
-- williambratz-ai-spend-testing for every machine's `npm run dev`. A row is
-- one AI Search query and up to `neurons` Workers AI neurons, and it counts
-- against the budget for a day.
CREATE TABLE IF NOT EXISTS spend (
  id TEXT PRIMARY KEY,
  -- When it was reserved, in milliseconds since 1970.
  at INTEGER NOT NULL,
  -- 'answer' calls the model; 'search' only finds pages; 'manual' was added
  -- by hand to count spending made outside this ledger.
  kind TEXT NOT NULL CHECK (kind IN ('answer', 'search', 'manual')),
  -- 'reserved' while an answer runs; 'settled' once its cost is known;
  -- 'failed' when it failed, keeping its whole reservation.
  state TEXT NOT NULL CHECK (state IN ('reserved', 'settled', 'failed')),
  neurons INTEGER NOT NULL CHECK (neurons >= 0)
);
CREATE INDEX IF NOT EXISTS spend_at ON spend (at);
