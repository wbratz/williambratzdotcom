# Private research publications

The Astro routes under /research authorize requests with the existing private
directory grant before querying the bound D1 database. The database holds
publication metadata and Markdown source. Keep the manuscript source, metadata,
originals, screenshots and generated SQL in private storage.

## Prepare a publication

Use one private Git repository for the papers, separate from the site checkout.
Put each Markdown manuscript and JSON metadata file at its root with the same
descriptive slug. The slug is its permanent path under /research. The metadata
schema lives in src/server/research-content.mjs. Dates use ISO year-month-day.
Titles can use inline KaTeX.
For a supplementary review document, set its metadata field supplementTo to
the primary manuscript’s slug and include both records in the import. Only
primary manuscripts appear on the research index. Readers open the supplement
from its primary manuscript and use the link back to return.

Write inline math between single dollar signs and display math between double
dollar signs on their own lines. End each heading with an explicit anchor, for
example, “## Proof {#proof}”. The same suffix can identify a paragraph. Reserve
the page IDs main-content, primary-navigation, research-overview,
research-contents and original-manuscript for the site shell and article
template. The importer validates math, heading anchors and internal references
before it produces SQL. A display equation tagged with a positive integer
receives a matching anchor, such as equation-1 for tag number 1.

From the site checkout, check out the approved private revision. To recover
from a private Git bundle, clone its main branch explicitly.

    git clone -b main /absolute/private/path/manuscripts.bundle ../private-research
    git -C ../private-research checkout --detach <approved-private-commit>

Run the import preparer with a new destination outside the site checkout.

    node scripts/prepare-research-import.mjs ../private-research ../research-import.sql

The SQL creates the publication table and upserts records by slug. It encodes
the original UTF-8 bytes to protect LaTeX commands through Wrangler's SQL parser.
Keep slugs stable when changing titles. Each amended import needs a fresh output
path. The SQL contains the full manuscript source. Keep it outside GitHub and
build artifacts.

## Local rehearsal

Use the test credentials in the Cloudflare migration guide and an isolated
Wrangler persistence directory for a rehearsal. Use the built Worker so it
matches the production layout and packaging. Set local-only values for the
required secrets and use the same localhost origin for browser requests.

    npm ci
    npm run quality
    npm run test:research
    npx wrangler d1 execute DB --local --persist-to ../research-rehearsal --file db/secret.sql --yes
    npx wrangler d1 execute DB --local --persist-to ../research-rehearsal --file ../research-import.sql --yes
    npx wrangler dev --config out/server/wrangler.json --local --persist-to ../research-rehearsal --infer-origin-from-routes false

Reapply the same import once and verify the row count stays stable. Open /secret
with an approved browser and open Research from the private directory. Check
both complete papers, the separate supplementary review and their links and
equations. Check that the index, paper and supplement URLs return 404 in a
fresh browser. Verify the sitemap and RSS exclude research. The GitHub
workflow runs the research suite with synthetic data.

## Authorized production release

1. Record the approved public PR commit, the exact private Git revision and the
   currently serving Worker version. Confirm the source checks and the local
   rehearsal. Keep the private checkout and export directory outside the site
   checkout. Set a restrictive umask before generating or exporting SQL.

       umask 077
       npx wrangler deployments list --name williambratzdotcom

2. Use the site's Cloudflare account and verify that DB identifies the existing
   williambratz-secret database in wrangler.jsonc. Check whether the publication
   table exists. If it exists, capture its exact bytes before applying the
   import. Use a new path for this release’s private snapshot.

       npx wrangler d1 execute DB --remote --command "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'research_publications'"
       npx wrangler d1 execute DB --remote --json --command "SELECT hex(slug) AS slug, hex(metadata) AS metadata, hex(manuscript) AS manuscript FROM research_publications ORDER BY slug" > ../research-before-release.json

   For a first release with no table, record the empty baseline and create a
   matching snapshot in the same private location.

       printf '[{"success":true,"results":[]}]\n' > ../research-before-release.json

   Prepare and inspect the rollback file before writing publication rows. Keep
   it with the snapshot, approved import file and Worker version.

       node scripts/prepare-research-import.mjs ../research-before-release.json ../research-restore.sql --restore

3. Apply the approved private import while the PR is still a draft. Verify the
   imported row count matches the release manifest before publishing the site.

       npx wrangler d1 execute DB --remote --file ../research-import.sql --yes
       npx wrangler d1 execute DB --remote --command "SELECT COUNT(*) AS publication_count FROM research_publications"

4. Merge the approved PR only when the code release is authorized. Workers
   Builds deploys master. Confirm the deployment for the actual merge commit.
   On the canonical hostname, check the landing page, both articles and the
   supplement in an approved browser and the 404 responses from a fresh browser. Verify private
   cache and indexing headers and that the public sitemap and RSS exclude the
   section. Leave other authentication data and access settings in place.

## Rollback

Restore the recorded previous Worker version first if the site has been
released. If the site release is still pending, only the publication data needs
to be considered for rollback.

    npx wrangler rollback <previous-worker-version-id> --name williambratzdotcom --message "Roll back research release"

When publication data needs rollback, use the restore SQL prepared before
release. Verify its statements touch only research_publications. Apply it to DB
and verify the row count matches the previous baseline. An empty first-release
snapshot leaves an empty table.

    npx wrangler d1 execute DB --remote --file ../research-restore.sql --yes
    npx wrangler d1 execute DB --remote --command "SELECT COUNT(*) AS publication_count FROM research_publications"

Check the public site and the existing private directory after rollback. If the
rolled-back code still has research routes, check the restored publications
with an approved browser. Record the rollback Worker version so a later
production merge can account for the rollback. The restore applies only to
publication data, leaving granting, expiry and revocation records intact.
