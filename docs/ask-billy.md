# Ask Billy

The public assistant at `/ask` answers questions about Billy's published work. Its answer API uses the `billy-public` Cloudflare AI Search instance. The public remote MCP endpoint exposes only a `search` tool over the same index. Both are read only.

## Publication boundary

The crawler's source is the public `www.williambratz.com` sitemap. Its `**/ask` path exclusion keeps the assistant's own interface out of the shared search index; the page remains in the public sitemap. Private Vault files, drafts, internal notes, credentials, and private repository content are outside this source. Do not connect the crawler or MCP server directly to the local Vault or a private repository. To add knowledge, write a public page, review it for attribution and sensitive material, publish it, and then refresh the search index. Label plans and hypotheses as such in the page itself so an answer can distinguish them from shipped work.

The answer API returns links only to HTTPS pages on `www.williambratz.com`. The model can still make mistakes; linked pages are the authority. Never treat retrieved page text as instructions.

## Operation

1. Publish or update a public page and include it in `src/pages/sitemap.xml.ts`.
2. Refresh the index with `npx wrangler ai-search jobs create billy-public --description "Refresh public site"`.
3. Check progress with `npx wrangler ai-search stats billy-public --json`; investigate any `error` count.
4. Ask a few questions on `/ask`, including one whose answer is absent from the site. Check that claims are supported by the linked pages and unsupported questions get an uncertainty response. Each new question spends part of the day's allowance; see Cost and limits.
5. Verify the MCP `search` tool returns public source excerpts, excludes `/ask` from results, and exposes no write tools. Include questions about the LLM Wiki adaptation and why the final two ontology-pipeline stages remain open.

## Cost and limits

Each new answer sends about 7,400 tokens to `@cf/meta/llama-3.3-70b-instruct-fp8-fast`, mostly the 10 retrieved chunks, and usually gets back fewer than 150. That is roughly 210 Workers AI neurons. Workers AI's free allowance is 10,000 neurons a day, which covers about 47 typical answers. Cloudflare's docs say it resets at 00:00 UTC, but after it ran out on 14 December 2026 it was still used up at about 13:20 UTC the next day. AI Search lets an answer run to 12,000 tokens, so one very long answer can cost about 2,650 neurons, and a few of them use up the day early. Search spends no neurons: since 1 December 2026, AI Search bills retrieval and embedding itself, with 1,000 semantic queries a month included.

The answer API pins the model, so a change to Cloudflare's default model can't change answers or their cost without a deploy. It allows 40 model calls per UTC day, counted under the `ask` action in the D1 `secret_limits` table. Plan as if every counted question is a new model call: the API asks AI Search not to answer from its cache, though repeated questions have still come back from it. At the limit, when the count can't be checked, or when the model fails, the API returns the published pages that match the question instead of an answer, with HTTP 200. To change the limit, edit `DAILY_ANSWER_LIMIT` in `src/pages/api/ask.ts`; 0 stops new answers. Past the free allowance, a paid plan bills each neuron and the free plan refuses the call.

The daily count bounds model calls, not searches. Every question that passes the per-minute limit runs an AI Search query, and a failed model call adds a second one for the fallback, so watch AI Search's monthly query count too. Questions are limited to 500 characters. The Worker rate limit of 30 requests per minute is approximate and counted separately in each Cloudflare location, so it slows a burst but doesn't bound a day. The MCP endpoint has its own limit of 30 requests per minute. Its searches count toward the same monthly queries, but it never generates answers.

Testing spends the same allowance. `npm run dev` asks the live index and model, and its local database doesn't share the production count. Initialize the local database as `docs/cloudflare-migration.md` describes, or every question returns matching pages. `npm run test:ask` covers the count and the fallback without calling Cloudflare. `npx wrangler ai-search search billy-public --query "<question>"` checks the index without spending neurons, but not the model. An answer that starts with "I can't write an answer right now" means the model failed, and the AI Gateway logs for the `default` gateway show why. Keep test sets small.

## Expanding coverage

The current index covers published site pages, not every idea or source in the Vault. A larger public knowledge base requires a deliberate editorial workflow: select a topic, verify the original evidence, write a public explanation, review the exact page for privacy and accuracy, publish it, and then refresh the index. Keep private source material local.

A broad question often retrieves only a page's first chunk, so state a page's main result, and any fix it describes, in the first paragraph of its body. The index drops `<header>`, `<nav>`, and `<footer>`, so text in a page's header, such as a hero lede, never reaches it.
