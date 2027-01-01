import assert from "node:assert/strict";
import { execFile as execFileCallback } from "node:child_process";
import {
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { after, before, test } from "node:test";
import { promisify } from "node:util";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";
import { unstable_splitSqlQuery } from "wrangler";

const execFile = promisify(execFileCallback);

const origin = "https://research.integration.test";
const indexPath = "/research";
const slug = "synthetic-research-fixture";
const articlePath = indexPath + "/" + slug;
const missingPath = indexPath + "/no-such-publication";
const supplementSlug = "synthetic-review-fixture";
const supplementPath = indexPath + "/" + supplementSlug;
const supplementTitle = "Synthetic supplementary review 912fabc";
const supplementMarker = "Synthetic review body 36caf80";
const marker = "Synthetic manuscript body 71fd39c";
const privateTitle = "Synthetic private publication e980f1a";
const manuscript = [
  "## Theorem 1. {#theorem-1}",
  "",
  "Synthetic reader's example with $x\\ne 2$ and $x\\notin S$.",
  marker + " with $x^2$.",
  "",
  "**Claim.** The fixture has an addressable statement. {#claim}",
].join("\n");
const metadata = JSON.stringify({
  id: "INTEGRATION-1",
  title: privateTitle,
  author: "Test author",
  date: "2026-01-01",
  discipline: "Test discipline",
  sourceLabel: "Fixture",
  researchStatus: "Fixture",
  summary: "Synthetic publication metadata for integration tests.",
  verification: "Fixture",
  originality: "Fixture",
  peerReview: "Fixture",
  assistance: "Fixture",
  readingMinutes: 1,
  overview: ["Synthetic overview."],
});
const supplementMetadata = JSON.stringify({
  ...JSON.parse(metadata),
  id: "INTEGRATION-REVIEW",
  title: supplementTitle,
  supplementTo: slug,
});
const supplementManuscript =
  "## Review {#review}\n\n" +
  supplementMarker +
  "\n\n## Verification {#formal-verification}\n\nFixture details.";

const adminKey = "synthetic-test-owner-key-at-least-32-characters";
let runtime;
let db;

before(async () => {
  const build = JSON.parse(await readFile("out/server/wrangler.json", "utf8"));
  const server = resolve("out/server");
  const files = await readdir(server, { recursive: true });
  const modules = [
    build.main,
    ...files.filter((file) => file !== build.main && file.endsWith(".mjs")),
  ].map((file) => ({ type: "ESModule", path: resolve(server, file) }));
  runtime = new Miniflare(
    convertV4MiniflareOptions({
      workers: [
        {
          name: "research-test",
          modules,
          modulesRoot: server,
          compatibilityDate: build.compatibility_date,
          compatibilityFlags: build.compatibility_flags,
          bindings: {
            NODE_ENV: "production",
            SECRET_ADMIN_KEY: adminKey,
            SECRET_SITE_ORIGIN: origin,
          },
          d1Databases: ["DB"],
          kvNamespaces: ["SESSION"],
        },
      ],
    }),
  );
  db = await runtime.getD1Database("DB");
  for (const schema of ["db/secret.sql", "db/research.sql"]) {
    for (const sql of (await readFile(schema, "utf8")).split(";")) {
      if (sql.trim()) await db.prepare(sql).run();
    }
  }
  const insert = db.prepare(
    "INSERT INTO research_publications (slug, metadata, manuscript) VALUES (?, ?, ?)",
  );
  await db.batch([
    insert.bind(slug, metadata, manuscript),
    insert.bind(supplementSlug, supplementMetadata, supplementManuscript),
  ]);
});

after(async () => {
  await runtime?.dispose();
});

function request(path, init) {
  return runtime.dispatchFetch(origin + path, init);
}

function get(path, cookie, method = "GET") {
  return request(path, { method, headers: cookie ? { Cookie: cookie } : {} });
}

function post(data, cookie) {
  return request("/api/secret", {
    method: "POST",
    headers: {
      Origin: origin,
      "Content-Type": "application/json",
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: JSON.stringify(data),
  });
}

function sessionCookie(response) {
  return response.headers.get("set-cookie").split(";")[0];
}

async function inviteBrowser(label) {
  const login = await post({ action: "login", key: adminKey });
  assert.equal(login.status, 200);
  const ownerCookie = sessionCookie(login);
  const invite = await post({ action: "invite", label }, ownerCookie);
  assert.equal(invite.status, 200);
  const { invite: url } = await invite.json();
  const accepted = await post({ action: "accept", token: url.split("#")[1] });
  assert.equal(accepted.status, 200);
  return { ownerCookie, browserCookie: sessionCookie(accepted) };
}

function assertPrivateHeaders(response) {
  assert.equal(
    response.headers.get("cache-control"),
    "private, no-store, max-age=0",
  );
  assert.equal(
    response.headers.get("x-robots-tag"),
    "noindex, nofollow, noarchive",
  );
  assert.equal(response.headers.get("referrer-policy"), "no-referrer");
}

async function assertHidden(path, cookie, method = "GET") {
  const response = await get(path, cookie, method);
  assert.equal(response.status, 404);
  assertPrivateHeaders(response);
  assert.equal(await response.text(), method === "HEAD" ? "" : "Not found");
}

test("anonymous research requests do not disclose landing, papers or existence", async () => {
  for (const path of [indexPath, articlePath, supplementPath, missingPath]) {
    await assertHidden(path);
    await assertHidden(path + "/");
    await assertHidden(path, undefined, "HEAD");
  }
});

test("an approved browser reads the landing and manuscript with private headers", async () => {
  const { browserCookie } = await inviteBrowser("research reader");
  const index = await get(indexPath, browserCookie);
  assert.equal(index.status, 200);
  assertPrivateHeaders(index);
  const indexHtml = await index.text();
  assert.ok(indexHtml.includes(privateTitle));
  assert.ok(indexHtml.includes(articlePath));
  assert.ok(!indexHtml.includes(marker));
  assert.ok(!indexHtml.includes(supplementTitle));
  assert.ok(!indexHtml.includes(supplementPath));

  const article = await get(articlePath, browserCookie);
  assert.equal(article.status, 200);
  assertPrivateHeaders(article);
  const html = await article.text();
  assert.ok(html.includes(marker));
  assert.match(html, /<math\b/);
  assert.match(html, /href="#theorem-1"/);
  assert.match(html, /href="#claim"/);
  assert.ok(html.includes(supplementPath));
  assert.match(html, /Supplementary independent review document/);
  assert.ok(!html.includes(supplementMarker));
  assert.equal([...html.matchAll(/ id="theorem-1"/g)].length, 1);
  assert.doesNotMatch(
    html.slice(0, html.indexOf("</head>")),
    new RegExp(privateTitle),
  );
  await assertHidden(missingPath, browserCookie);
});

test("an approved browser opens the review as a separate document with a primary-paper link", async () => {
  const { browserCookie } = await inviteBrowser("supplement reader");
  const supplement = await get(supplementPath, browserCookie);
  assert.equal(supplement.status, 200);
  assertPrivateHeaders(supplement);
  const html = await supplement.text();
  assert.ok(html.includes(supplementTitle));
  assert.ok(html.includes(supplementMarker));
  assert.ok(!html.includes(marker));
  assert.match(html, /Original review document/);
  assert.match(html, /Details in the review document/);
  assert.match(html, /Primary manuscript/);
  assert.ok(html.includes(articlePath));
  assert.ok(!html.slice(0, html.indexOf("</head>")).includes(supplementTitle));
});

test("expired and revoked browsers lose access to both research routes", async () => {
  const expired = await inviteBrowser("research expiry");
  await db
    .prepare("UPDATE secret_grants SET session_expires = 0 WHERE label = ?")
    .bind("research expiry")
    .run();
  const revoked = await inviteBrowser("research revocation");
  const { id } = await db
    .prepare("SELECT id FROM secret_grants WHERE label = ?")
    .bind("research revocation")
    .first();
  const response = await post({ action: "revoke", id }, revoked.ownerCookie);
  assert.equal(response.status, 200);

  for (const { browserCookie } of [expired, revoked]) {
    await assertHidden(indexPath, browserCookie);
    await assertHidden(articlePath, browserCookie);
    await assertHidden(supplementPath, browserCookie);
  }
});

test("duplicate manuscript and page anchors fail closed", async () => {
  const { browserCookie } = await inviteBrowser("anchor test");
  for (const duplicate of [
    "theorem-1",
    "main-content",
    "primary-navigation",
    "research-overview",
    "research-contents",
    "original-manuscript",
  ]) {
    await db
      .prepare("UPDATE research_publications SET manuscript = ? WHERE slug = ?")
      .bind(manuscript + "\n\n## Duplicate {#" + duplicate + "}", slug)
      .run();
    const response = await get(articlePath, browserCookie);
    assert.equal(response.status, 503, duplicate);
    assertPrivateHeaders(response);
    assert.ok(!(await response.text()).includes(marker));
  }
  await db
    .prepare("UPDATE research_publications SET manuscript = ? WHERE slug = ?")
    .bind(manuscript, slug)
    .run();
});

test("missing publication rows return private 404s and leave a readable empty index", async () => {
  const { browserCookie } = await inviteBrowser("empty index");
  await db
    .prepare("DELETE FROM research_publications WHERE slug = ?")
    .bind(slug)
    .run();
  await assertHidden(articlePath, browserCookie);
  await assertHidden(supplementPath, browserCookie);
  const response = await get(indexPath, browserCookie);
  assert.equal(response.status, 200);
  assertPrivateHeaders(response);
  assert.match(await response.text(), /No papers are available yet/);
});

test("the importer and snapshot restore preserve complete manuscript bytes", async (t) => {
  const directory = await mkdtemp(resolve(tmpdir(), "research-synthetic-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const sources = resolve(directory, "source");
  await mkdir(sources);
  await writeFile(resolve(sources, slug + ".json"), metadata);
  await writeFile(resolve(sources, slug + ".md"), manuscript);
  await writeFile(
    resolve(sources, supplementSlug + ".json"),
    supplementMetadata,
  );
  await writeFile(
    resolve(sources, supplementSlug + ".md"),
    supplementManuscript,
  );
  const writeSql = async (source, name, args = []) => {
    const output = resolve(directory, name);
    await execFile(process.execPath, [
      "scripts/prepare-research-import.mjs",
      source,
      output,
      ...args,
    ]);
    return unstable_splitSqlQuery(await readFile(output, "utf8"));
  };
  const row = () =>
    db
      .prepare(
        "SELECT metadata, manuscript FROM research_publications WHERE slug = ?",
      )
      .bind(slug)
      .first();
  const importSql = await writeSql(sources, "import.sql");
  await db.batch(importSql.map((sql) => db.prepare(sql)));
  assert.deepEqual(await row(), { metadata, manuscript });

  const snapshot = await db
    .prepare(
      "SELECT hex(slug) AS slug, hex(metadata) AS metadata, hex(manuscript) AS manuscript FROM research_publications",
    )
    .all();
  const backup = resolve(directory, "snapshot.json");
  await writeFile(backup, JSON.stringify([snapshot]));
  await db
    .prepare("UPDATE research_publications SET manuscript = ? WHERE slug = ?")
    .bind("Replacement text", slug)
    .run();
  const restoreSql = await writeSql(backup, "restore.sql", ["--restore"]);
  await db.batch(restoreSql.map((sql) => db.prepare(sql)));
  assert.deepEqual(await row(), { metadata, manuscript });
});

test("the public build omits research routes and manuscript data", async () => {
  const directory = resolve("out/client");
  assert.ok((await stat(directory)).isDirectory());
  const files = await readdir(directory, {
    recursive: true,
    withFileTypes: true,
  });
  assert.ok(files.some((file) => file.isFile() && file.name === "sitemap.xml"));
  const needles = [
    marker,
    privateTitle,
    slug,
    supplementMarker,
    supplementTitle,
    supplementSlug,
    "research_publications",
  ];
  for (const file of files) {
    const path = resolve(file.parentPath, file.name);
    assert.ok(!path.startsWith(resolve(directory, "research") + "/"));
    if (!file.isFile()) continue;
    const content = await readFile(path);
    for (const needle of needles) {
      assert.ok(!content.includes(needle), path + " contains " + needle);
    }
  }
  for (const name of ["sitemap.xml", "rss.xml", "index.html"]) {
    assert.doesNotMatch(
      await readFile(resolve(directory, name), "utf8"),
      /\/research(?:\/|["'<\s])/,
    );
  }
});
