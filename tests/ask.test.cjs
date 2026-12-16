const { test, beforeEach, afterEach, after, mock } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const Module = require("node:module");
const { DatabaseSync } = require("node:sqlite");
const ts = require("typescript");

// The route reads its bindings from cloudflare:workers; give it test doubles.
// waitUntil keeps what it's handed, so a test can finish that work alone, as
// the runtime does when a visitor leaves.
const env = {};
let handedOn = [];
const originalLoad = Module._load;
Module._load = function (request, ...rest) {
  return request === "cloudflare:workers"
    ? { env, waitUntil: (promise) => handedOn.push(promise) }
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
// The same module the route loaded, for the one rule no request can reach.
const { settle, recordFailure } = require("../src/server/ai-budget.ts");
require.extensions[".ts"] = originalTs;
Module._load = originalLoad;

const MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
// Noon UTC; each test runs on this clock unless it moves it.
const NOW = Date.UTC(2026, 11, 15, 12);
// What one answer may cost before Workers AI reports what it did cost:
// 22,976 tokens read and 1,024 written at the model's rates.
const MOST = 823;
const LIVE = { neurons: 8_000, queries: 28 };
const TESTING = { neurons: 2_000, queries: 3 };
const DEV = "http://localhost:4321";
const RETRIEVAL = { max_num_results: 10, match_threshold: 0.4 };
const NO_REWRITE = { enabled: false };
const LIMIT_ERROR =
  "I've reached today's limit for new answers. Please try again later.";
const UNAVAILABLE = "The answer service is temporarily unavailable.";
const PAGES =
  "I can't write an answer right now. These published pages match your question.";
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

// Each budget's ledger, as an in-memory database of its own.
let dbs = {};
let calls;
let spentRows;
// A pause logs a warning; tests read it here instead of printing it.
let warnings;
// Spending recorded before the test's question, `ago` milliseconds earlier:
// by default a finished answer on the live site.
const spent = (
  ago,
  neurons = 0,
  { budget = "live", kind = "answer", state = "settled" } = {},
) =>
  dbs[budget]
    .prepare(
      "INSERT INTO spend (id, at, kind, state, neurons) VALUES (?, ?, ?, ?, ?)",
    )
    .run(`earlier-${spentRows++}`, NOW - ago, kind, state, neurons);
const ledger = (budget = "live") =>
  dbs[budget]
    .prepare("SELECT at, kind, state, neurons FROM spend ORDER BY at, rowid")
    .all()
    .map((row) => ({ ...row }));
const row = (kind, state, neurons, at = NOW) => ({ at, kind, state, neurons });

beforeEach(() => {
  mock.timers.enable({ apis: ["Date"], now: NOW });
  for (const database of Object.values(dbs)) database.close();
  dbs = {
    live: new DatabaseSync(":memory:"),
    testing: new DatabaseSync(":memory:"),
  };
  for (const database of Object.values(dbs))
    database.exec(readFileSync("db/ai-spend.sql", "utf8"));
  calls = { chat: [], search: [] };
  spentRows = 0;
  handedOn = [];
  warnings = mock.method(console, "warn", () => {});
  env.AI_SPEND = d1(dbs.live);
  env.AI_SPEND_TESTING = d1(dbs.testing);
  // The private area's database: the route never needs it.
  env.DB = new Proxy(
    {},
    {
      get() {
        throw new Error("The ask route used the private database.");
      },
    },
  );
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
afterEach(() => {
  mock.timers.reset();
  warnings.mock.restore();
});
after(() => {
  for (const database of Object.values(dbs)) database.close();
});

const ask = (question, site = "https://www.williambratz.com") =>
  POST({
    request: new Request(`${site}/api/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    }),
  });
// Counts the statements the route prepares on both ledgers from here on. It
// keeps the same bindings, since the route remembers refusals and pauses per
// binding.
const countReads = () => {
  const count = { calls: 0 };
  for (const binding of [env.AI_SPEND, env.AI_SPEND_TESTING]) {
    const { prepare } = binding;
    binding.prepare = (sql) => {
      count.calls++;
      return prepare(sql);
    };
  }
  return count;
};
const quiet = (t) => t.mock.method(console, "error", () => {});
const nothingCalled = () => {
  assert.equal(calls.chat.length, 0);
  assert.equal(calls.search.length, 0);
};
const failingModel = () => {
  env.PUBLIC_SEARCH.chatCompletions = async (params) => {
    calls.chat.push(params);
    throw new Error("AiSearchError: Internal Error");
  };
};
// Waits for something the route does along the way, and fails if it never
// happens.
const until = async (happened) => {
  for (let turn = 0; !happened(); turn++) {
    assert.ok(turn < 100, "it never happened");
    await new Promise(setImmediate);
  }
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
  assert.deepEqual(ledger(), [row("answer", "settled", 166)]);
});

test("prices the tokens when Workers AI reports no neuron count", async () => {
  const chat = env.PUBLIC_SEARCH.chatCompletions;
  env.PUBLIC_SEARCH.chatCompletions = async (params) => ({
    ...(await chat(params)),
    usage: { prompt_tokens: 7_400, completion_tokens: 150 },
  });
  await ask("What is the Vault?");
  // 7,400 × 0.026668 + 150 × 0.204805 = 228.06
  assert.deepEqual(ledger(), [row("answer", "settled", 229)]);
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
    assert.deepEqual(ledger(), [row("answer", "settled", 229)]);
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
  // Settled, so it isn't taken for an answer still running.
  assert.deepEqual(ledger(), [row("answer", "settled", MOST)]);
  assert.equal(log.mock.calls[0].arguments[0], "AI spend not reported");
  // It answered, so answers don't pause.
  assert.equal((await ask("And another?")).status, 200);
  assert.equal(calls.chat.length, 2);
});

test("keeps the most an answer can cost when its count is zero and has no tokens", async (t) => {
  quiet(t);
  const chat = env.PUBLIC_SEARCH.chatCompletions;
  env.PUBLIC_SEARCH.chatCompletions = async (params) => ({
    ...(await chat(params)),
    usage: { neurons: 0 },
  });
  await ask("What is the Vault?");
  assert.deepEqual(ledger(), [row("answer", "settled", MOST)]);
});

test("at the daily query limit it returns 422 and calls nothing", async () => {
  for (let i = 0; i < LIVE.queries; i++) spent((i + 1) * 30_000, 100);
  const response = await ask("One more question?");
  assert.equal(response.status, 422);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  // The oldest query, 14 minutes ago, leaves the day at 11:46 tomorrow.
  assert.deepEqual(await response.json(), {
    error: LIMIT_ERROR,
    code: "daily_limit",
    retryAt: "2026-12-16T11:46:00.000Z",
  });
  nothingCalled();
  assert.equal(ledger().length, LIVE.queries);
});

test("names the next whole minute", async () => {
  for (let i = 0; i < LIVE.queries; i++) spent(DAY - 90_000);
  const response = await ask("One more question?");
  // Room comes back at 12:01:30 tomorrow.
  assert.equal(
    (await response.json()).retryAt,
    new Date(NOW + 2 * MINUTE).toISOString(),
  );
});

test("stops before an answer could pass the neuron limit", async () => {
  spent(5 * HOUR, 3_000);
  spent(4 * HOUR, 2_000);
  spent(HOUR, LIVE.neurons - 5_000 - MOST + 1);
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
  spent(HOUR, LIVE.neurons - MOST);
  assert.equal((await ask("What is the Vault?")).status, 200);
});

test("spending from more than a day ago doesn't count", async () => {
  for (let i = 0; i < LIVE.queries; i++) spent(DAY, 1_000);
  assert.equal((await ask("What is the Vault?")).status, 200);
  // With this answer and 26 from just under a day ago, one more fits.
  for (let i = 0; i < LIVE.queries - 2; i++) spent(DAY - 1);
  assert.equal((await ask("Another question?")).status, 200);
  assert.equal((await ask("One too many?")).status, 422);
  assert.equal(calls.chat.length, 2);
});

test("clears out spending once it no longer counts", async () => {
  spent(DAY, 500);
  spent(DAY - 1, 500);
  await ask("What is the Vault?");
  assert.deepEqual(ledger(), [
    row("answer", "settled", 500, NOW - DAY + 1),
    row("answer", "settled", 166),
  ]);
});

test("while answers are running, says to ask again in two minutes", async () => {
  // Nine answers started ten seconds ago and still hold their reservations.
  for (let i = 0; i < 9; i++) spent(10_000, MOST, { state: "reserved" });
  const response = await ask("One more question?");
  assert.equal(response.status, 422);
  assert.equal(
    (await response.json()).retryAt,
    new Date(NOW + 2 * MINUTE).toISOString(),
  );
  nothingCalled();
});

test("says two minutes when running answers, at today's cheapest answer, leave room", async () => {
  spent(2 * HOUR, 450);
  spent(2 * HOUR, 200);
  spent(2 * HOUR, 300);
  for (let i = 0; i < 9; i++) spent(10_000, MOST, { state: "reserved" });
  const response = await ask("One more question?");
  // At 200 each, the nine leave 950 + 1,800 + 823 of 8,000.
  assert.equal(
    (await response.json()).retryAt,
    new Date(NOW + 2 * MINUTE).toISOString(),
  );
});

test("doesn't say two minutes when even today's cheapest answer leaves no room", async () => {
  for (let i = 0; i < 6; i++) spent(2 * HOUR, 800);
  for (let i = 0; i < 3; i++) spent(10_000, MOST, { state: "reserved" });
  const response = await ask("One more question?");
  // At 800 each, the three leave 4,800 + 2,400 + 823: 23 too many. Room comes
  // back when the first 800 leaves the day.
  assert.equal(
    (await response.json()).retryAt,
    new Date(NOW + 22 * HOUR).toISOString(),
  );
});

test("leaves answers that didn't report their cost out of the cheapest", async () => {
  // Settled at their whole reservation, so what they cost is unknown.
  for (let i = 0; i < 5; i++) spent(2 * HOUR, MOST);
  for (let i = 0; i < 4; i++) spent(10_000, MOST, { state: "reserved" });
  const response = await ask("One more question?");
  assert.equal(
    (await response.json()).retryAt,
    new Date(NOW + 2 * MINUTE).toISOString(),
  );
});

test("doesn't take answers that just failed for ones still running", async () => {
  // Nine answers failed ten seconds ago; they keep their reservations a day.
  // One answered since, so answers aren't paused.
  for (let i = 0; i < 9; i++) spent(10_000, MOST, { state: "failed" });
  spent(5_000, 200);
  const response = await ask("One more question?");
  assert.equal(response.status, 422);
  // Room comes back when the first of them leaves the day, not in minutes.
  assert.equal(
    (await response.json()).retryAt,
    new Date(NOW + DAY).toISOString(),
  );
});

test("names the time an older day's spending makes room, not a running answer's", async () => {
  // Testing doesn't pause, so these answers that stopped ten minutes ago
  // without finishing only wait to age out.
  spent(10 * MINUTE, MOST, { budget: "testing", state: "reserved" });
  spent(10 * MINUTE, MOST, { budget: "testing", state: "reserved" });
  const response = await ask("One more question?", DEV);
  assert.equal(
    (await response.json()).retryAt,
    new Date(NOW + DAY - 10 * MINUTE).toISOString(),
  );
});

test("after a refusal it answers the next minute's questions without the database", async () => {
  for (let i = 0; i < LIVE.queries; i++) spent(HOUR);
  const first = await (await ask("One more question?")).json();
  const reads = countReads();
  const again = await ask("And another?");
  assert.equal(again.status, 422);
  assert.deepEqual(await again.json(), first);
  assert.equal(reads.calls, 0);
  // After a minute it checks again.
  mock.timers.tick(MINUTE);
  assert.equal((await ask("Still there?")).status, 422);
  assert.ok(reads.calls > 0);
  nothingCalled();
});

test("remembers refusals for the live site and testing separately", async () => {
  for (let i = 0; i < LIVE.queries; i++) spent(HOUR);
  for (let i = 0; i < TESTING.queries; i++)
    spent(HOUR, 0, { budget: "testing" });
  assert.equal((await ask("One more question?")).status, 422);
  assert.equal((await ask("One more question?", DEV)).status, 422);
  const reads = countReads();
  assert.equal((await ask("And another?")).status, 422);
  assert.equal((await ask("And another?", DEV)).status, 422);
  assert.equal(reads.calls, 0);
});

test("checks again once the time it named has come", async () => {
  for (let i = 0; i < LIVE.queries; i++) spent(DAY - 30_000);
  const refused = await (await ask("One more question?")).json();
  assert.equal(refused.retryAt, new Date(NOW + MINUTE).toISOString());
  mock.timers.tick(30_000);
  assert.equal((await ask("Now?")).status, 200);
});

test("a dev server spends the testing budget", async () => {
  for (let i = 0; i < TESTING.queries - 1; i++)
    spent(HOUR, 100, { budget: "testing" });
  assert.equal((await ask("What is the Vault?", DEV)).status, 200);
  assert.deepEqual(ledger("testing").at(-1), row("answer", "settled", 166));
  assert.deepEqual(ledger(), []);
  const response = await ask("One more question?", DEV);
  assert.equal(response.status, 422);
  assert.equal((await response.json()).code, "daily_limit");
  assert.equal(calls.chat.length, 1);
});

test("testing on every machine shares one budget", async () => {
  // Another machine's npm run dev asked two questions an hour ago.
  for (let i = 0; i < 2; i++) spent(HOUR, 100, { budget: "testing" });
  assert.equal((await ask("What is the Vault?", DEV)).status, 200);
  assert.equal(
    (await ask("And on this machine?", "http://127.0.0.1:4322")).status,
    422,
  );
  assert.equal((await ask("And over IPv6?", "http://[::1]:4321")).status, 422);
});

test("the live site and testing don't spend each other's budgets", async () => {
  for (let i = 0; i < LIVE.queries - 1; i++) spent(HOUR);
  for (let i = 0; i < TESTING.queries - 1; i++)
    spent(HOUR, 0, { budget: "testing" });
  assert.equal((await ask("Live question?")).status, 200);
  assert.equal((await ask("Testing question?", DEV)).status, 200);
  assert.equal((await ask("Another live question?")).status, 422);
  assert.equal((await ask("Another testing question?", DEV)).status, 422);
  assert.equal(calls.chat.length, 2);
});

test("any other host is a dev server and spends the testing budget", async () => {
  for (const site of [
    "http://192.168.1.20:4321",
    "http://0.0.0.0:4321",
    "http://ask.localhost:4321",
  ])
    assert.equal((await ask("What is the Vault?", site)).status, 200);
  assert.equal(ledger("testing").length, 3);
  assert.deepEqual(ledger(), []);
});

test("plain HTTP and the workers.dev address spend the live budget", async () => {
  for (const site of [
    "http://www.williambratz.com",
    "https://williambratzdotcom.example.workers.dev",
  ])
    assert.equal((await ask("What is the Vault?", site)).status, 200);
  assert.equal(ledger().length, 2);
  assert.deepEqual(ledger("testing"), []);
});

test("the testing budget stops before an answer could pass 2,000 neurons", async () => {
  spent(HOUR, TESTING.neurons - MOST + 1, { budget: "testing" });
  const response = await ask("What is the Vault?", "http://127.0.0.1:4321");
  assert.equal(response.status, 422);
  nothingCalled();
  // The live budget has room for the same question.
  assert.equal((await ask("What is the Vault?")).status, 200);
});

test("two questions racing for the last query don't both get answers", async () => {
  for (let i = 0; i < LIVE.queries - 1; i++) spent(HOUR);
  const statuses = (
    await Promise.all([ask("First question?"), ask("Second question?")])
  ).map((response) => response.status);
  assert.deepEqual(statuses.sort(), [200, 422]);
  assert.equal(calls.chat.length, 1);
});

test("returns matching pages when the model fails, and counts the search", async (t) => {
  const log = quiet(t);
  failingModel();
  const response = await ask("What is the Vault?");
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    answer: PAGES,
    sources: [vault, dailyUse],
  });
  assert.deepEqual(calls.search, [
    {
      query: "What is the Vault?",
      ai_search_options: { retrieval: RETRIEVAL, query_rewrite: NO_REWRITE },
    },
  ]);
  // The failed answer keeps its full reservation; the search is a query too.
  assert.deepEqual(ledger(), [
    row("answer", "failed", MOST),
    row("search", "settled", 0),
  ]);
  assert.equal(log.mock.calls[0].arguments[0], "Public ask failed");
});

test("after a failed answer at the limit it returns 422 instead of searching", async (t) => {
  quiet(t);
  for (let i = 0; i < LIVE.queries - 1; i++) spent(HOUR);
  failingModel();
  const response = await ask("What is the Vault?");
  assert.equal(response.status, 422);
  assert.equal((await response.json()).code, "daily_limit");
  assert.equal(calls.search.length, 0);
});

test("after a failed answer at the limit, names when another answer fits", async (t) => {
  quiet(t);
  spent(23 * HOUR, 100);
  for (let i = 0; i < LIVE.queries - 2; i++) spent(2 * HOUR, 260);
  failingModel();
  const response = await ask("What is the Vault?");
  assert.equal(response.status, 422);
  // A search would fit once the 100 from 23 hours ago leaves the day, but an
  // answer needs room for 823 more: three of the 260s must leave first.
  assert.equal(
    (await response.json()).retryAt,
    new Date(NOW + 22 * HOUR).toISOString(),
  );
});

test("returns 503 and calls nothing when the budget can't be checked", async (t) => {
  const log = quiet(t);
  // A database that was never initialized: D1 reports "no such table".
  env.AI_SPEND = d1(new DatabaseSync(":memory:"));
  const response = await ask("What is the Vault?");
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { error: UNAVAILABLE });
  nothingCalled();
  assert.equal(log.mock.calls[0].arguments[0], "AI spend check failed");
});

test("still refuses with 422 when it can't tell when room comes back", async (t) => {
  const log = quiet(t);
  for (let i = 0; i < LIVE.queries; i++) spent(HOUR);
  const database = env.AI_SPEND;
  // Only the lookup of when room comes back fails.
  env.AI_SPEND = {
    ...database,
    prepare: (sql) =>
      sql.startsWith("SELECT at, kind")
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
  failingModel();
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
  failingModel();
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

test("never touches the private area's database", async (t) => {
  quiet(t);
  // env.DB throws if the route reads it, on every path.
  assert.equal((await ask("What is the Vault?")).status, 200);
  failingModel();
  assert.equal((await ask("And now?")).status, 200);
  assert.equal((await ask("Paused?")).status, 503);
  assert.equal((await ask("Testing?", DEV)).status, 200);
});

test("an answer it can't read is a 503, with its cost recorded", async (t) => {
  const log = quiet(t);
  const chat = env.PUBLIC_SEARCH.chatCompletions;
  env.PUBLIC_SEARCH.chatCompletions = async (params) => ({
    ...(await chat(params)),
    chunks: undefined,
  });
  const response = await ask("What is the Vault?");
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { error: UNAVAILABLE });
  assert.deepEqual(ledger(), [row("answer", "settled", 166)]);
  assert.equal(log.mock.calls[0].arguments[0], "Public ask failed");
  assert.equal((await handedOn[0]).status, 503);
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

test("after a failed answer, tries none for five minutes and spends nothing", async (t) => {
  quiet(t);
  const chat = env.PUBLIC_SEARCH.chatCompletions;
  failingModel();
  assert.equal((await (await ask("What is the Vault?")).json()).answer, PAGES);
  env.PUBLIC_SEARCH.chatCompletions = chat;
  mock.timers.tick(4 * MINUTE);
  const paused = await ask("Is it back?");
  assert.equal(paused.status, 503);
  assert.deepEqual(await paused.json(), {
    error: UNAVAILABLE,
    code: "paused",
    retryAt: new Date(NOW + 5 * MINUTE).toISOString(),
  });
  assert.equal(
    warnings.mock.calls[0].arguments[0],
    "Answers paused after failures",
  );
  assert.equal(calls.chat.length, 1);
  assert.equal(calls.search.length, 1);
  mock.timers.tick(MINUTE);
  assert.equal(
    (await (await ask("And now?")).json()).answer,
    "The Vault is a memory for AI agents.",
  );
  assert.deepEqual(
    ledger().map(({ kind, state }) => `${kind} ${state}`),
    ["answer failed", "search settled", "answer settled"],
  );
});

test("the pause doubles with each failure in a row", async () => {
  // Three failures in a row pause answers for 20 minutes from the last.
  for (const ago of [40, 35, 19])
    spent(ago * MINUTE, MOST, { state: "failed" });
  assert.equal((await ask("Paused?")).status, 503);
  nothingCalled();
  mock.timers.tick(MINUTE);
  assert.equal((await ask("Now?")).status, 200);
  assert.equal(calls.chat.length, 1);
});

test("the pause stops growing at an hour", async () => {
  for (const ago of [360, 300, 240, 180, 120, 59])
    spent(ago * MINUTE, MOST, { state: "failed" });
  assert.equal((await ask("Paused?")).status, 503);
  mock.timers.tick(MINUTE);
  assert.equal((await ask("Now?")).status, 200);
  assert.equal(calls.chat.length, 1);
});

test("an answer that worked starts the count of failures over", async () => {
  for (const ago of [30, 25]) spent(ago * MINUTE, MOST, { state: "failed" });
  spent(20 * MINUTE, 200);
  spent(4 * MINUTE, MOST, { state: "failed" });
  // One failure since the answer that worked: five minutes, not twenty.
  assert.equal((await ask("Paused?")).status, 503);
  mock.timers.tick(MINUTE);
  assert.equal((await ask("Now?")).status, 200);
  assert.equal(calls.chat.length, 1);
});

test("failures more than two hours apart aren't in a row", async () => {
  // Last night's outage, then this morning's first failure.
  for (const ago of [600, 540]) spent(ago * MINUTE, MOST, { state: "failed" });
  spent(3 * MINUTE, MOST, { state: "failed" });
  // Five minutes from the last failure, not twenty.
  assert.equal((await ask("Paused?")).status, 503);
  mock.timers.tick(2 * MINUTE);
  assert.equal((await ask("Now?")).status, 200);
  assert.equal(calls.chat.length, 1);
});

test("failures that came together count once", async () => {
  // Three answers failed within a minute of each other, ten minutes ago:
  // one failure's five minutes, not three failures' twenty.
  for (const ago of [600_000, 570_000, 540_000])
    spent(ago, MOST, { state: "failed" });
  assert.equal((await ask("Back yet?")).status, 200);
  assert.equal(calls.chat.length, 1);
});

test("a pause names when it ends, to the next whole minute", async () => {
  spent(90_000, MOST, { state: "failed" });
  const response = await ask("Paused?");
  // Five minutes from the failure: 12:03:30, named as 12:04.
  assert.equal(
    (await response.json()).retryAt,
    new Date(NOW + 4 * MINUTE).toISOString(),
  );
});

test("an answer still running doesn't end the pause", async () => {
  spent(3 * MINUTE, MOST, { state: "failed" });
  spent(MINUTE, MOST, { state: "reserved" });
  assert.equal((await ask("Paused?")).status, 503);
  nothingCalled();
});

test("an answer that stopped without finishing counts as a failure", async () => {
  // Reserved three minutes ago and never settled.
  spent(3 * MINUTE, MOST, { state: "reserved" });
  assert.equal((await ask("Paused?")).status, 503);
  mock.timers.tick(2 * MINUTE);
  assert.equal((await ask("Now?")).status, 200);
  assert.equal(calls.chat.length, 1);
});

test("only the live site pauses", async () => {
  spent(MINUTE, MOST, { state: "failed" });
  spent(MINUTE, MOST, { budget: "testing", state: "failed" });
  assert.equal((await ask("Live question?")).status, 503);
  assert.equal((await ask("Testing question?", DEV)).status, 200);
  assert.equal(calls.chat.length, 1);
});

test("while paused it spends nothing, even at the query limit", async () => {
  for (let i = 0; i < LIVE.queries - 1; i++) spent(HOUR);
  spent(MINUTE, MOST, { state: "failed" });
  assert.equal((await ask("What is the Vault?")).status, 503);
  nothingCalled();
  assert.equal(ledger().length, LIVE.queries);
});

test("remembers a pause for a minute without reading the database", async () => {
  spent(MINUTE, MOST, { state: "failed" });
  const first = await ask("Paused?");
  assert.equal(first.status, 503);
  const reads = countReads();
  const again = await ask("Still paused?");
  assert.equal(again.status, 503);
  // The same end, read from memory.
  assert.deepEqual(await again.json(), await first.json());
  assert.equal(reads.calls, 0);
  mock.timers.tick(MINUTE);
  assert.equal((await ask("And now?")).status, 503);
  assert.ok(reads.calls > 0);
  nothingCalled();
});

test("hands everything from the reservation on to waitUntil, so it finishes if the visitor leaves", async () => {
  // Hold the reservation's write and the model, to see what happens first.
  let write;
  const { batch } = env.AI_SPEND;
  env.AI_SPEND.batch = (statements) =>
    new Promise((resolve) => {
      write = () => resolve(batch(statements));
    });
  let release;
  const chat = env.PUBLIC_SEARCH.chatCompletions;
  env.PUBLIC_SEARCH.chatCompletions = (params) =>
    new Promise((resolve) => {
      release = () => resolve(chat(params));
    });
  const response = ask("What is the Vault?");
  await until(() => write);
  // Handed on before the reservation was written.
  assert.equal(handedOn.length, 1);
  write();
  await until(() => release);
  assert.deepEqual(ledger(), [row("answer", "reserved", MOST)]);
  // Only the handed-on work runs from here, as after a disconnect.
  release();
  assert.equal((await handedOn[0]).status, 200);
  assert.deepEqual(ledger(), [row("answer", "settled", 166)]);
  assert.equal((await response).status, 200);
});

test("records a failure in the work handed to waitUntil", async (t) => {
  quiet(t);
  let fail;
  env.PUBLIC_SEARCH.chatCompletions = () =>
    new Promise((_, reject) => {
      fail = () => reject(new Error("AiSearchError: Internal Error"));
    });
  const response = ask("What is the Vault?");
  await until(() => fail);
  fail();
  assert.equal((await handedOn[0]).status, 200);
  assert.deepEqual(ledger(), [
    row("answer", "failed", MOST),
    row("search", "settled", 0),
  ]);
  assert.equal((await response).status, 200);
});

test("an answer finishes once, so a late record can't undo another", async (t) => {
  quiet(t);
  spent(0, MOST, { state: "failed" });
  spent(0, MOST, { state: "reserved" });
  const [failed, settled] = ["earlier-0", "earlier-1"].map((id) => ({
    status: "reserved",
    id,
    neurons: MOST,
  }));
  await settle(env.AI_SPEND, failed, 166);
  await settle(env.AI_SPEND, settled, 166);
  await recordFailure(env.AI_SPEND, settled);
  assert.deepEqual(ledger(), [
    row("answer", "failed", MOST),
    row("answer", "settled", 166),
  ]);
});
