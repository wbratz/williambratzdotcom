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
const LIMIT = 40;
// Noon UTC; each test runs on this clock unless it moves it.
const NOW = Date.UTC(2026, 11, 15, 12);
const DAY = Math.floor(NOW / 86_400_000);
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

// A D1 binding over an in-memory SQLite database, with the calls the route
// makes. Like D1, it reports errors from first() and refuses a wrong number
// of parameters.
const d1 = (database) => ({
  prepare: (sql) => ({
    bind: (...params) => ({
      first: async () => {
        const wanted = Math.max(
          0,
          ...[...sql.matchAll(/\?(\d+)/g)].map((match) => Number(match[1])),
        );
        if (params.length !== wanted)
          throw new Error("Wrong number of parameter bindings for SQL query.");
        return database.prepare(sql).all(...params)[0] ?? null;
      },
    }),
  }),
});
const setCount = (window, hits) =>
  db
    .prepare(
      "INSERT INTO secret_limits (action, \"window\", hits) VALUES ('ask', ?, ?)",
    )
    .run(window, hits);

let db;
let calls;
beforeEach(() => {
  mock.timers.enable({ apis: ["Date"], now: NOW });
  db?.close();
  db = new DatabaseSync(":memory:");
  db.exec(readFileSync("db/secret.sql", "utf8"));
  calls = { chat: [], search: [] };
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

const ask = (question) =>
  POST({
    request: new Request("https://www.williambratz.com/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    }),
  });
const counted = (action = "ask") => {
  const row = db
    .prepare('SELECT "window", hits FROM secret_limits WHERE action = ?')
    .get(action);
  return row && { ...row };
};
const quiet = (t) => t.mock.method(console, "error", () => {});

test("answers with the pinned model and counts the answer", async () => {
  const response = await ask("  What is the Vault?  ");
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    answer: "The Vault is a memory for AI agents.",
    sources: [vault],
  });
  assert.equal(calls.chat.length, 1);
  assert.equal(calls.chat[0].model, MODEL);
  assert.equal(calls.chat[0].messages.at(-1).content, "What is the Vault?");
  assert.deepEqual(counted(), { window: DAY, hits: 1 });
});

test("at the daily limit it returns matching pages and writes nothing", async () => {
  for (let i = 0; i < LIMIT; i++)
    assert.equal((await ask(`Question ${i}?`)).status, 200);
  assert.equal(calls.chat.length, LIMIT);
  const response = await ask("One more question?");
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    answer:
      "I've reached today's limit for new answers. These published pages match your question.",
    sources: [vault, dailyUse],
  });
  assert.equal(calls.chat.length, LIMIT);
  assert.deepEqual(calls.search, [
    {
      query: "One more question?",
      ai_search_options: {
        retrieval: { max_num_results: 10, match_threshold: 0.4 },
      },
    },
  ]);
  assert.deepEqual(counted(), { window: DAY, hits: LIMIT });
});

test("a new UTC day starts a new count", async () => {
  setCount(DAY - 1, LIMIT);
  await ask("What is the Vault?");
  assert.equal(calls.chat.length, 1);
  assert.deepEqual(counted(), { window: DAY, hits: 1 });
});

test("the count turns over at 00:00 UTC", async () => {
  setCount(DAY, LIMIT);
  mock.timers.setTime(Date.UTC(2026, 11, 15, 23, 59, 59, 999));
  assert.match((await (await ask("Before midnight?")).json()).answer, /^I've/);
  assert.equal(calls.chat.length, 0);
  mock.timers.setTime(Date.UTC(2026, 11, 16));
  await ask("After midnight?");
  assert.equal(calls.chat.length, 1);
  assert.deepEqual(counted(), { window: DAY + 1, hits: 1 });
});

test("a question still on the previous day doesn't reset the new day's count", async () => {
  setCount(DAY, 5);
  mock.timers.setTime(NOW - 86_400_000);
  await ask("Late question?");
  assert.equal(calls.chat.length, 0);
  assert.deepEqual(counted(), { window: DAY, hits: 5 });
});

test("the count leaves the private area's limits alone", async () => {
  db.prepare(
    "INSERT INTO secret_limits (action, \"window\", hits) VALUES ('login', 7, 3)",
  ).run();
  await ask("What is the Vault?");
  assert.deepEqual(counted("login"), { window: 7, hits: 3 });
});

test("returns matching pages when the model fails", async (t) => {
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
  assert.equal(log.mock.calls[0].arguments[0], "Public ask failed");
});

test("returns matching pages without the model when the count can't be checked", async (t) => {
  const log = quiet(t);
  // A database that was never initialized: D1 reports "no such table".
  env.DB = d1(new DatabaseSync(":memory:"));
  const response = await ask("What is the Vault?");
  assert.equal(calls.chat.length, 0);
  assert.deepEqual(await response.json(), {
    answer:
      "I can't write an answer right now. These published pages match your question.",
    sources: [vault, dailyUse],
  });
  assert.equal(log.mock.calls[0].arguments[0], "Ask answer count failed");
});

test("says so when no published page matches", async () => {
  setCount(DAY, LIMIT);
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
        "I've reached today's limit for new answers, and no published page matched your question.",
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
  assert.deepEqual(await response.json(), {
    error: "The answer service is temporarily unavailable.",
  });
});

test("the per-minute limit applies before the daily count", async () => {
  env.ASK_LIMIT = { limit: async () => ({ success: false }) };
  const response = await ask("What is the Vault?");
  assert.equal(response.status, 429);
  assert.equal(counted(), undefined);
  assert.equal(calls.chat.length, 0);
});

test("a refusal keeps no sources", async () => {
  env.PUBLIC_SEARCH.chatCompletions = async () => ({
    choices: [
      {
        message: { content: "I couldn't find that in Billy's published work." },
      },
    ],
    chunks: [page("/projects/vault", "The Vault")],
  });
  assert.deepEqual(
    await (await ask("What is Billy's favorite color?")).json(),
    {
      answer: "I couldn't find that in Billy's published work.",
      sources: [],
    },
  );
});
