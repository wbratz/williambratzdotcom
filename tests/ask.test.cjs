const { test, beforeEach, afterEach, after, mock } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const Module = require("node:module");
const { DatabaseSync } = require("node:sqlite");
const ts = require("typescript");

// The route reads its bindings from cloudflare:workers; give it test doubles.
const env = {};
const originalLoad = Module._load;
Module._load = function (request, ...rest) {
  return request === "cloudflare:workers"
    ? { env }
    : originalLoad.call(this, request, ...rest);
};
const originalTs = require.extensions[".ts"];
require.extensions[".ts"] = (module, filename) =>
  module._compile(
    ts.transpileModule(readFileSync(filename, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    }).outputText,
    filename,
  );
const { POST } = require("../src/pages/api/ask.ts");
require.extensions[".ts"] = originalTs;
Module._load = originalLoad;

const MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
const HOUR = 3_600_000;
const DAY = 24 * HOUR;
// Noon UTC; each test runs on this clock unless it moves it.
const NOW = Date.UTC(2026, 11, 15, 12);
// What one answer may cost before Workers AI reports what it did cost:
// 22,976 tokens read and 1,024 written at the model's rates.
const MOST = 823;
const LIMITS = { neurons: 8_000, queries: 29 };
const TESTING = { neurons: 2_000, queries: 3 };
const RETRIEVAL = { max_num_results: 10, match_threshold: 0.4 };
const NO_REWRITE = { enabled: false };
const LIMIT_ERROR =
  "I've reached today's limit for new answers. Please try again later.";
const UNAVAILABLE = "The answer service is temporarily unavailable.";
const page = (path, title) => ({
  item: {
    key: `https://www.williambratz.com${path}`,
    metadata: { title: `${title} | William Bratz` },
  },
});
const vault = {
  url: "https://www.williambratz.com/projects/vault",
  title: "The Vault",
};
const dailyUse = {
  url: "https://www.williambratz.com/blog/vault-in-daily-use",
  title: "The Vault in daily use",
};

// A D1 binding over an in-memory SQLite database, with the calls the code
// makes. Like D1, it refuses a wrong number of parameters.
const d1 = (database) => ({
  prepare: (sql) => ({
    bind: (...params) => {
      const all = async () => {
        const wanted = Math.max(
          0,
          ...[...sql.matchAll(/\?(\d+)/g)].map((match) => Number(match[1])),
        );
        if (params.length !== wanted)
          throw new Error("Wrong number of parameter bindings for SQL query.");
        return { results: database.prepare(sql).all(...params) };
      };
      return { all, run: all };
    },
  }),
  batch: async (statements) => {
    const results = [];
    for (const statement of statements) results.push(await statement.all());
    return results;
  },
});

let db;
let calls;
let spentRows;
// Spending recorded before the test's question, `ago` milliseconds earlier.
const spent = (ago, neurons = 0, kind = "earlier") =>
  db
    .prepare(
      'INSERT INTO secret_limits (action, "window", hits) VALUES (?, ?, ?)',
    )
    .run(`ai-spend:${kind}-${spentRows++}`, NOW - ago, neurons);
const keptRows = () =>
  db
    .prepare(
      "SELECT hits FROM secret_limits WHERE action LIKE 'ai-spend:kept:%'",
    )
    .all()
    .map((row) => row.hits);
const ledger = () =>
  db
    .prepare(
      `SELECT "window" AS at, hits FROM secret_limits
      WHERE action LIKE 'ai-spend:%' ORDER BY "window", rowid`,
    )
    .all()
    .map((row) => ({ ...row }));
const fresh = () => ledger().filter((row) => row.at === NOW);

beforeEach(() => {
  mock.timers.enable({ apis: ["Date"], now: NOW });
  db?.close();
  db = new DatabaseSync(":memory:");
  db.exec(readFileSync("db/secret.sql", "utf8"));
  calls = { chat: [], search: [] };
  spentRows = 0;
  env.DB = d1(db);
  env.ASK_LIMIT = { limit: async () => ({ success: true }) };
  env.PUBLIC_SEARCH = {
    chatCompletions: async (params) => {
      calls.chat.push(params);
      return {
        choices: [
          { message: { content: "The Vault is a memory for AI agents." } },
        ],
        chunks: [page("/projects/vault", "The Vault")],
        usage: {
          prompt_tokens: 6_086,
          completion_tokens: 16,
          total_tokens: 6_102,
          neurons: 165.58,
        },
      };
    },
    search: async (params) => {
      calls.search.push(params);
      return {
        search_query: params.query,
        chunks: [
          page("/projects/vault", "The Vault"),
          page("/blog/vault-in-daily-use", "The Vault in daily use"),
        ],
      };
    },
  };
});
afterEach(() => mock.timers.reset());
after(() => db.close());

const ask = (question, site = "https://www.williambratz.com") =>
  POST({
    request: new Request(`${site}/api/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    }),
  });
// Counts the statements the route prepares from here on. It keeps the same
// binding, since the route remembers refusals per binding.
const countReads = () => {
  const count = { calls: 0 };
  const { prepare } = env.DB;
  env.DB.prepare = (sql) => {
    count.calls++;
    return prepare(sql);
  };
  return count;
};
const quiet = (t) => t.mock.method(console, "error", () => {});
const nothingCalled = () => {
  assert.equal(calls.chat.length, 0);
  assert.equal(calls.search.length, 0);
};

test("answers with the pinned model, caps its length, and records its cost", async () => {
  const response = await ask("  What is the Vault?  ");
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    answer: "The Vault is a memory for AI agents.",
    sources: [vault],
  });
  assert.equal(calls.chat.length, 1);
  assert.equal(calls.chat[0].model, MODEL);
  assert.equal(calls.chat[0].max_tokens, 1_024);
  assert.equal(calls.chat[0].messages.at(-1).content, "What is the Vault?");
  // Rewriting would spend neurons, so it's off whatever the instance says.
  assert.deepEqual(calls.chat[0].ai_search_options, {
    retrieval: RETRIEVAL,
    query_rewrite: NO_REWRITE,
    cache: { enabled: false },
  });
  // Workers AI's own count, rounded up.
  assert.deepEqual(ledger(), [{ at: NOW, hits: 166 }]);
});

test("prices the tokens when Workers AI reports no neuron count", async () => {
  const chat = env.PUBLIC_SEARCH.chatCompletions;
  env.PUBLIC_SEARCH.chatCompletions = async (params) => ({
    ...(await chat(params)),
    usage: { prompt_tokens: 7_400, completion_tokens: 150 },
  });
  await ask("What is the Vault?");
  // 7,400 × 0.026668 + 150 × 0.204805 = 228.06
  assert.deepEqual(ledger(), [{ at: NOW, hits: 229 }]);
});

for (const [count, neurons] of [
  ["a zero count", 0],
  ["a negative count", -40],
  ["a count below the tokens' price", 12],
]) {
  test(`records the tokens' price over ${count}`, async () => {
    const chat = env.PUBLIC_SEARCH.chatCompletions;
    env.PUBLIC_SEARCH.chatCompletions = async (params) => ({
      ...(await chat(params)),
      usage: { prompt_tokens: 7_400, completion_tokens: 150, neurons },
    });
    await ask("What is the Vault?");
    assert.deepEqual(ledger(), [{ at: NOW, hits: 229 }]);
  });
}

test("keeps the most an answer can cost when its cost isn't reported", async (t) => {
  const log = quiet(t);
  const chat = env.PUBLIC_SEARCH.chatCompletions;
  env.PUBLIC_SEARCH.chatCompletions = async (params) => ({
    ...(await chat(params)),
    usage: undefined,
  });
  assert.equal((await ask("What is the Vault?")).status, 200);
  assert.deepEqual(ledger(), [{ at: NOW, hits: MOST }]);
  // Marked kept, so it isn't taken for an answer still running.
  assert.deepEqual(keptRows(), [MOST]);
  assert.equal(log.mock.calls[0].arguments[0], "AI spend not reported");
});

test("keeps the most an answer can cost when its count is zero and has no tokens", async (t) => {
  quiet(t);
  const chat = env.PUBLIC_SEARCH.chatCompletions;
  env.PUBLIC_SEARCH.chatCompletions = async (params) => ({
    ...(await chat(params)),
    usage: { neurons: 0 },
  });
  await ask("What is the Vault?");
  assert.deepEqual(ledger(), [{ at: NOW, hits: MOST }]);
});

test("at the daily query limit it returns 422 and calls nothing", async () => {
  for (let i = 0; i < LIMITS.queries; i++) spent((i + 1) * 30_000, 100);
  const response = await ask("One more question?");
  assert.equal(response.status, 422);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  // The oldest query, 14.5 minutes ago, leaves the day at 11:45:30 tomorrow,
  // named to the next whole minute.
  assert.deepEqual(await response.json(), {
    error: LIMIT_ERROR,
    code: "daily_limit",
    retryAt: "2026-12-16T11:46:00.000Z",
  });
  nothingCalled();
  assert.equal(ledger().length, LIMITS.queries);
});

test("stops before an answer could pass the neuron limit", async () => {
  spent(5 * HOUR, 3_000);
  spent(4 * HOUR, 2_000);
  spent(HOUR, LIMITS.neurons - 5_000 - MOST + 1);
  const response = await ask("One more question?");
  assert.equal(response.status, 422);
  // Room for the most an answer can cost comes back when the 3,000 from five
  // hours ago leaves the day.
  assert.equal(
    (await response.json()).retryAt,
    new Date(NOW + DAY - 5 * HOUR).toISOString(),
  );
  nothingCalled();
});

test("answers when exactly the most an answer can cost is left", async () => {
  spent(HOUR, LIMITS.neurons - MOST);
  assert.equal((await ask("What is the Vault?")).status, 200);
});

test("spending from more than a day ago doesn't count", async () => {
  for (let i = 0; i < LIMITS.queries; i++) spent(DAY, 1_000);
  assert.equal((await ask("What is the Vault?")).status, 200);
  // With this answer and 27 from just under a day ago, one more fits.
  for (let i = 0; i < LIMITS.queries - 2; i++) spent(DAY - 1);
  assert.equal((await ask("Another question?")).status, 200);
  assert.equal((await ask("One too many?")).status, 422);
  assert.equal(calls.chat.length, 2);
});

test("clears out spending once it no longer counts", async () => {
  spent(DAY, 500);
  spent(DAY - 1, 500);
  await ask("What is the Vault?");
  assert.deepEqual(ledger(), [
    { at: NOW - DAY + 1, hits: 500 },
    { at: NOW, hits: 166 },
  ]);
});

test("while answers are running, says to ask again in two minutes", async () => {
  // Nine answers started ten seconds ago and still hold their reservations.
  for (let i = 0; i < 9; i++) spent(10_000, MOST);
  const response = await ask("One more question?");
  assert.equal(response.status, 422);
  assert.equal(
    (await response.json()).retryAt,
    new Date(NOW + 2 * 60_000).toISOString(),
  );
  nothingCalled();
});

test("doesn't take answers that just failed for ones still running", async () => {
  // Nine answers failed ten seconds ago; they keep their reservations a day.
  for (let i = 0; i < 9; i++) spent(10_000, MOST, "kept:x");
  const response = await ask("One more question?");
  assert.equal(response.status, 422);
  // Room comes back when the first of them leaves the day, not in minutes.
  assert.equal(
    (await response.json()).retryAt,
    new Date(NOW + DAY).toISOString(),
  );
});

test("names the time an older day's spending makes room, not a running answer's", async () => {
  // These finished long ago, so they wait to age out.
  for (let i = 0; i < 9; i++) spent(10 * 60_000, MOST);
  const response = await ask("One more question?");
  assert.equal(
    (await response.json()).retryAt,
    new Date(NOW + DAY - 10 * 60_000).toISOString(),
  );
});

test("after a refusal it answers the next minute's questions without the database", async () => {
  for (let i = 0; i < LIMITS.queries; i++) spent(HOUR);
  const first = await (await ask("One more question?")).json();
  const reads = countReads();
  const again = await ask("And another?");
  assert.equal(again.status, 422);
  assert.deepEqual(await again.json(), first);
  assert.equal(reads.calls, 0);
  // After a minute it checks again.
  mock.timers.tick(60_000);
  assert.equal((await ask("Still there?")).status, 422);
  assert.ok(reads.calls > 0);
  nothingCalled();
});

test("remembers refusals from the live site and other hosts separately", async () => {
  const dev = "http://localhost:4321";
  for (let i = 0; i < LIMITS.queries; i++) spent(HOUR);
  assert.equal((await ask("One more question?")).status, 422);
  assert.equal((await ask("One more question?", dev)).status, 422);
  const reads = countReads();
  assert.equal((await ask("And another?")).status, 422);
  assert.equal((await ask("And another?", dev)).status, 422);
  assert.equal(reads.calls, 0);
});

test("checks again once the time it named has come", async () => {
  for (let i = 0; i < LIMITS.queries; i++) spent(DAY - 30_000);
  const refused = await (await ask("One more question?")).json();
  assert.equal(refused.retryAt, new Date(NOW + 60_000).toISOString());
  mock.timers.tick(30_000);
  assert.equal((await ask("Now?")).status, 200);
});

test("any other host, such as npm run dev, gets the testing share", async () => {
  const dev = "http://localhost:4321";
  for (let i = 0; i < TESTING.queries - 1; i++) spent(HOUR, 100);
  assert.equal((await ask("What is the Vault?", dev)).status, 200);
  const response = await ask("One more question?", dev);
  assert.equal(response.status, 422);
  assert.equal((await response.json()).code, "daily_limit");
  assert.equal(calls.chat.length, 1);
});

test("plain HTTP to the live host, as wrangler dev sends, gets the testing share", async () => {
  for (let i = 0; i < TESTING.queries; i++) spent(HOUR, 100);
  const response = await ask(
    "What is the Vault?",
    "http://www.williambratz.com",
  );
  assert.equal(response.status, 422);
  nothingCalled();
});

test("the testing share stops before an answer could pass 2,000 neurons", async () => {
  spent(HOUR, TESTING.neurons - MOST + 1);
  const response = await ask("What is the Vault?", "http://127.0.0.1:4321");
  assert.equal(response.status, 422);
  nothingCalled();
  // The live site's limits have room for the same question.
  assert.equal((await ask("What is the Vault?")).status, 200);
});

test("two questions racing for the last query don't both get answers", async () => {
  for (let i = 0; i < LIMITS.queries - 1; i++) spent(HOUR);
  const statuses = (
    await Promise.all([ask("First question?"), ask("Second question?")])
  ).map((response) => response.status);
  assert.deepEqual(statuses.sort(), [200, 422]);
  assert.equal(calls.chat.length, 1);
});

test("returns matching pages when the model fails, and counts the search", async (t) => {
  const log = quiet(t);
  env.PUBLIC_SEARCH.chatCompletions = async () => {
    throw new Error("AiSearchError: Internal Error");
  };
  const response = await ask("What is the Vault?");
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    answer:
      "I can't write an answer right now. These published pages match your question.",
    sources: [vault, dailyUse],
  });
  assert.deepEqual(calls.search, [
    {
      query: "What is the Vault?",
      ai_search_options: { retrieval: RETRIEVAL, query_rewrite: NO_REWRITE },
    },
  ]);
  // The failed answer keeps its full reservation, marked kept; the search is
  // a query too.
  assert.deepEqual(fresh(), [
    { at: NOW, hits: MOST },
    { at: NOW, hits: 0 },
  ]);
  assert.deepEqual(keptRows(), [MOST]);
  assert.equal(log.mock.calls[0].arguments[0], "Public ask failed");
});

test("after a failed answer at the limit it returns 422 instead of searching", async (t) => {
  quiet(t);
  for (let i = 0; i < LIMITS.queries - 1; i++) spent(HOUR);
  env.PUBLIC_SEARCH.chatCompletions = async () => {
    throw new Error("AiSearchError: Internal Error");
  };
  const response = await ask("What is the Vault?");
  assert.equal(response.status, 422);
  assert.equal((await response.json()).code, "daily_limit");
  assert.equal(calls.search.length, 0);
});

test("after a failed answer at the limit, names when another answer fits", async (t) => {
  quiet(t);
  spent(23 * HOUR, 100);
  for (let i = 0; i < LIMITS.queries - 2; i++) spent(2 * HOUR, 260);
  env.PUBLIC_SEARCH.chatCompletions = async () => {
    throw new Error("AiSearchError: Internal Error");
  };
  const response = await ask("What is the Vault?");
  assert.equal(response.status, 422);
  // A search would fit once the 100 from 23 hours ago leaves the day, but an
  // answer needs room for 823 more: three of the 260s must leave first.
  assert.equal(
    (await response.json()).retryAt,
    new Date(NOW + 22 * HOUR).toISOString(),
  );
});

test("returns 503 and calls nothing when the limits can't be checked", async (t) => {
  const log = quiet(t);
  // A database that was never initialized: D1 reports "no such table".
  env.DB = d1(new DatabaseSync(":memory:"));
  const response = await ask("What is the Vault?");
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { error: UNAVAILABLE });
  nothingCalled();
  assert.equal(log.mock.calls[0].arguments[0], "AI spend check failed");
});

test("still refuses with 422 when it can't tell when room comes back", async (t) => {
  const log = quiet(t);
  for (let i = 0; i < LIMITS.queries; i++) spent(HOUR);
  const database = env.DB;
  env.DB = {
    ...database,
    prepare: (sql) =>
      sql.startsWith("SELECT")
        ? {
            bind: () => ({
              all: async () => {
                throw new Error("D1 timeout");
              },
            }),
          }
        : database.prepare(sql),
  };
  const response = await ask("What is the Vault?");
  assert.equal(response.status, 422);
  assert.deepEqual(await response.json(), {
    error: LIMIT_ERROR,
    code: "daily_limit",
  });
  assert.equal(log.mock.calls[0].arguments[0], "AI spend lookup failed");
});

test("says so when no published page matches", async (t) => {
  quiet(t);
  env.PUBLIC_SEARCH.chatCompletions = async () => {
    throw new Error("model down");
  };
  env.PUBLIC_SEARCH.search = async () => ({
    search_query: "",
    chunks: [
      page("/ask", "Ask Billy"),
      { item: { key: "https://example.com/x" } },
    ],
  });
  assert.deepEqual(
    await (await ask("What is Billy's favorite color?")).json(),
    {
      answer:
        "I can't write an answer right now, and no published page matched your question.",
      sources: [],
    },
  );
});

test("returns 503 when the model and search both fail", async (t) => {
  quiet(t);
  env.PUBLIC_SEARCH.chatCompletions = async () => {
    throw new Error("model down");
  };
  env.PUBLIC_SEARCH.search = async () => {
    throw new Error("search down");
  };
  const response = await ask("What is the Vault?");
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { error: UNAVAILABLE });
});

test("the per-minute limit applies first and records nothing", async () => {
  env.ASK_LIMIT = { limit: async () => ({ success: false }) };
  const response = await ask("What is the Vault?");
  assert.equal(response.status, 429);
  assert.deepEqual(ledger(), []);
  nothingCalled();
});

test("leaves the private area's limits alone", async () => {
  db.prepare(
    "INSERT INTO secret_limits (action, \"window\", hits) VALUES ('login', 7, 3)",
  ).run();
  await ask("What is the Vault?");
  assert.deepEqual(
    {
      ...db
        .prepare(
          "SELECT \"window\", hits FROM secret_limits WHERE action = 'login'",
        )
        .get(),
    },
    { window: 7, hits: 3 },
  );
});

test("a refusal keeps no sources", async () => {
  const chat = env.PUBLIC_SEARCH.chatCompletions;
  env.PUBLIC_SEARCH.chatCompletions = async (params) => ({
    ...(await chat(params)),
    choices: [
      {
        message: { content: "I couldn't find that in Billy's published work." },
      },
    ],
  });
  assert.deepEqual(
    await (await ask("What is Billy's favorite color?")).json(),
    {
      answer: "I couldn't find that in Billy's published work.",
      sources: [],
    },
  );
});
