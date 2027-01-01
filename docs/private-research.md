# Private research publications

The Astro routes under /research authorize requests with the existing private
directory grant before querying the bound D1 database. The database holds both
publication metadata and Markdown source. The website checkout, public build and
Worker bundle contain the renderer and database schema. Keep the manuscript
source, bibliographic metadata and generated import SQL in a private workspace.

## Prepare a publication

Keep each paper in a separate private source repository as two files with the
same descriptive slug, one Markdown manuscript and one JSON metadata record.
The slug is the permanent path under /research. The metadata schema lives in
src/server/research-content.mjs. Dates use ISO year-month-day. Titles can use
inline KaTeX.

Write inline math between single dollar signs and display math between double
dollar signs on their own lines. End each heading with an explicit anchor, for
example, “## Proof {#proof}”. The same suffix can identify a specific paragraph
for cross-references. The import validates math, heading anchors and internal
references before it produces SQL.

From the website checkout, run the import preparer with the private source
directory and a new SQL path outside the checkout.

    node scripts/prepare-research-import.mjs ../private-research ../research-import.sql

The output has restricted file permissions and contains the full private source.
The SQL creates the publication table and upserts the records by slug. It can be
applied again after edits. Keep existing slugs stable when changing a title.

## Local review

Initialize the local authentication tables and apply the private SQL to the local
database. Use the existing local authentication flow and test credentials
described in the Cloudflare migration guide.

    npx wrangler d1 execute DB --local --file db/secret.sql --yes
    npx wrangler d1 execute DB --local --file ../research-import.sql --yes
    npm run dev

Open /secret and use Research from the directory navigation. Check the landing
page and article links in an approved browser and verify each is a 404 from
a fresh browser. The local database and import files stay outside the deployment.

During an authorized release, the same SQL can be applied to the existing private
D1 binding as a separate data step. Review the target and apply the private data
before releasing the website code. Keep the generated SQL out of GitHub,
including PRs, Actions artifacts and deployment bundles.
