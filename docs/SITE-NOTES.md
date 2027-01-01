# Site notes

A short, shared log of editorial decisions and open work for this site, so a
session on any machine can pick up the reasoning without reading the whole git
history. Commit messages stay the detailed record. This file is the index and
the to-do list.

This repository is public. Entries describe what changed on the site and why.
They never name an employer, internal tool, repository, service, ticket, or
pull request, and they never include results that are not already published
here. Private reasoning lives outside this repository.

Add the newest entry at the top of the log. Keep each entry to a few lines.
When an open item is done, delete it from the list and mention it in the log.

## Open work

- **Sample sizes and dates on every statistic.** The Vault study numbers show
  their sample on the home page, `/projects/vault`, and in the study essay, but
  not on the `/production-agents` cost card. The production results on the
  home page and `/production-agents` show no sample, and no page dates its
  numbers yet. All the study numbers come from the same 24 runs per setup,
  and cost per accepted change divides by the accepted count, so one caveat
  on the sample covers them all. The rule-routing test
  shows its counts (20 of 21 vs 16 of 21 runs, seven practice tasks) in the
  Vault context essay.
- **Publish the full blind-study method.** The study essay describes the replay,
  answer removal, and blinding. Add more detail about sampling and scoring when
  it is ready to share.
- **One real, redacted artifact in the open-source repo.** The Vault page stays
  simple, so a real example belongs in the GitHub README: a source file with
  its origin and date, the compiled page with citations, and one log entry,
  with names removed.
- **What it costs.** The Vault page has no running cost for a person, a team,
  or an organization. Add one when there is a measured number to publish.
- **Voice pass on `bridging-the-gap`.** Cut the rhythm tics: stacked "Not X. Not
  Y." lines, one-sentence paragraphs used as punchlines, and the closing triad.
- **The starter link in `bridging-the-gap`.** Its closing sends readers to the
  older starter, which has no hooks, to try the Vault. By Billy's decision,
  point it at the open-source version, which the résumé and the Vault page
  link.
- **Visual fixes seen in review.** Large headings are tracked tightly enough
  that letters touch. The About portrait sits far from its text.
- **Evidence for the big picture.** The Vault page no longer claims the Vault
  keeps a change in line with plans and standards. The study essay describes
  agents that push back on duplicate work and changes that fit the codebase,
  in words. Claim more only when it is measured.
- **Untested claim in "Rules at the Edit".** What an agent does when the code
  contradicts a rule it was just handed. The essay says this is unmeasured.

## Log

### 2027-01-01 Private research reading pages

- The private directory links to research pages with editable Markdown sources,
  native mathematics and section links. The site reads papers from its private
  database after checking the browser’s grant.

### 2026-12-18: essay on keeping the thread through compaction

- New essay, `/blog/losing-the-thread`, the follow-up to `/blog/what-the-summary-dropped`: after a compaction the agent kept facts but lost what it was doing. A short card that replaced the context was tested against the summary and lost on staying on track, so the summary stays and the agent gets the last few minutes of the session back, plus a searchable copy of the whole session. The wiki half missed its preset bar and did not ship.
- It publishes new figures from 12 compactions in the author's own sessions: 72% vs 74% vs 99% recall, judge agreement of 469 of 480, about three quarters fewer stale actions, 35 of 36 skipped searches on a smaller model, about 1 in 14 replies with a stale action after the fix, 1.4x findings and 3 of 8 preferred edits for the wiki half. It links the open-source compaction spec for detail.

### 2026-12-16: Writing page header matches the other pages

- The `/blog` header put the "Writing" label alone in a left column and pushed the heading against the right edge. It now stacks label, heading, and intro on the left edge, like About and Projects, and the heading lines are balanced.

### 2026-12-16: essay on keeping facts through compaction

- New essay, `/blog/what-the-summary-dropped`: what happened when a long agent session lost a fact at compaction, the cause, the fix (compact less, tell the summary what to keep, give back what it dropped, check at the write, fix the definition), the replay and live check, and how it changes the Vault.
- It publishes new figures: 183 compactions across 73 sessions, the 367,000-token default, 152 avoided at a 700,000 threshold, no false "never read" alarms, relevant facts in about half of samples. Each states its own limits in the text.

### 2026-12-16: Ask Billy's budgets hold on every machine

- Each budget now keeps its spending in a D1 database of its own. The testing
  one is remote in `npm run dev`, so testing on any number of machines shares
  one budget of 2,000 neurons and 3 queries in any 24 hours. Before, each
  checkout kept its own ledger, and testing on two could pass the daily
  allowance. The live site's database stays out of dev's reach.
- The site's address and the Worker's `workers.dev` address spend the live
  budget, over HTTPS or plain HTTP. Any other host is a dev server and spends
  the testing budget.
- Merge master into a branch before using `/ask` in `npm run dev`: a branch
  from before this change keeps a ledger of its own, and one from before 15
  December has none.
- The live budget is 28 queries a day, down from 29, which leaves 39 a month
  for checks made outside the site.
- An answer usually finishes, and records its cost, even if the visitor
  leaves first.
- A failed answer keeps its whole reservation for a day, so nine failures
  could close Ask within minutes. After a failure the live site now tries no
  answer for 5 minutes, doubled for each failure in a row up to an hour. It
  returns 503 meanwhile, which spends nothing, and the page says when to ask
  again.
- While answers are running, the page says to ask again in two minutes only
  if they would leave room at the day's cheapest answer.
- Ask no longer writes to the private area's database.
- By Billy's decision, the `billy-public` public endpoint is off, MCP
  included. Its address now returns HTTP 404.

### 2026-12-15: Ask Billy stops before Cloudflare could charge

- At Billy's request, the answer API now stops before a call could pass
  Cloudflare's free allowances. The live site allows 8,000 Workers AI neurons
  and 29 AI Search queries in any 24 hours, under the 10,000 neurons a day and
  1,000 queries a month that are included. This replaces the count of 40 calls
  per UTC day, which could reach 80 calls in 24 hours and 1,240 queries a
  month.
- `npm run dev` keeps its own ledger, so anything but the live site gets the
  room the live limits leave: 2,000 neurons and 3 queries in any 24 hours.
- At a limit it makes no call and returns HTTP 422. The page says when to ask
  again and links to the writing, the projects, and email. Before, it searched
  for matching pages at the limit, and each search was a query.
- Answers are capped at 1,024 tokens. AI Search otherwise allows 12,000, and
  a few answers that long could use up the day's neurons.
- By Billy's decision, `/ask` no longer lists the public MCP address. Its
  searches spend the same monthly queries without passing through the answer
  API, so no limit there can stop them. Turning the endpoint off is open work.

### 2026-12-15: Ask Billy points to the Vault's agent sentence

- Search returned the Vault page's sentence that the Vault isn't tied to one
  agent, and the model still said it couldn't find an answer. By Billy's
  decision on 2026-12-14, Ask Billy's instructions now point it to the
  sentence, as they already do for the last two ontology stages.
- A wider version said the site never mentions the Vault with Claude Opus, so
  the line covers only the Vault and notes that the study ran Opus and Sonnet.
- One test answer credited the Vault context essay with a fact it doesn't
  state. A rule against crediting a page with what only the instructions say
  made Ask Billy answer a question about reading private files with "I
  couldn't find that", so it was dropped and that risk remains.
- In testing, an answer misread the study's bug table and gave Sonnet with
  the Vault one serious bug instead of ten. The prompt change didn't cause it.

### 2026-12-15: Ask Billy's daily allowance

- Ask Billy stopped answering new questions on 2026-12-14. Testing that day
  used up Workers AI's free allowance of 10,000 neurons, and a new answer
  uses about 210. Cloudflare's docs say the allowance resets at 00:00 UTC,
  but it acted more like a rolling 24 hours: it was still out at about 13:20
  UTC the next day and back by 18:15 UTC, and after 13 more test answers,
  calls were refused from 19:00 until 19:18 UTC, about 24 hours after it
  first ran out.
- The answer API now pins its model, allows 40 model calls per UTC day, and
  returns the matching published pages instead of an error at that limit or
  when the model fails.
- The Ask Billy notes now give the cost per answer and how to check the
  service without spending it.

### 2026-12-14: what Ask Billy reads, and two answers it got wrong

- Ask Billy said the daily-use gap was fixed with a hook on configuration
  files. Broad questions retrieved only the essay's opening, so the opening
  now names the fix: a design step, and general standards on every project's
  list of related pages.
- The index drops each page's `<header>` element, and the Vault page's
  opening, which calls the Vault a memory for AI agents, sat in one. By
  Billy's decision it now sits in a `<div>`, which looks the same. The Ask
  Billy notes now say to state a page's main result in the first paragraph of
  its body.
- Asked whether the Vault works only with Claude Code, Ask Billy first said
  it was designed for Claude Code, then that it couldn't find an answer. By
  Billy's decision, the Vault page's setup section now says the Vault isn't
  tied to one agent, but for now the open-source version works only with
  Claude Code.

### 2026-12-13: the study keeps percentages, and the Vault list ends on delivery

- By Billy's decision, the study essay keeps percentages. Its opening list no
  longer leads with +45% accepted changes. It leads with serious bugs, cost,
  and time, then gives accepted changes as 11 to 16 of 24 runs. One caveat on
  the sample covers every result. Its banner shows the bars in the same order.
- The study is now "Testing the Vault’s Value", because 24 runs per setup test
  the claim rather than prove it. Its URL stays, every link to it uses the new
  title, and "Cheap to prove" became "Cheap to test".
- Review fixes in the study: it says the judges were AI models, as the home
  and Vault pages do. One work request, not several, asked for something that
  already existed. Fit was the biggest gain in the judges' scores. In both
  essays, the Rules at the Edit result 0 of 8 to 6 of 8 now counts changes
  that got the task right, since none of the eight broke the rule.
- The Vault page's list of moments drops "When a connected tool fails", so it
  ends on what the agent gets, like the diagram.
- The résumé calls the Vault "A memory for AI agents", and its PDF was printed
  again. By Billy's decision, its Vault entry now links the open-source version
  instead of the older starter, because the entry describes the rule at each
  edit, which only the open-source version delivers.
- The open-source README now opens with "A memory for AI agents" and says it
  works only with Claude Code for now where you install it. Its descriptions
  say "an AI agent".

### 2026-12-13: a shorter daily-use essay, and the Vault is for any agent

- By Billy's request, "The Vault in Daily Use" went from about 2,700 words to
  about 640. It now says what the Vault did across two months of his
  sessions, then one gap: a design standard that nothing pointed the agent
  to, why that happened, and how it was fixed. The longer version read as a
  list of problems. Its banner shows three usage counts, and it no longer
  carries the nightly token projection.
- The site now defines the Vault as "a memory for AI agents". Claude Code is
  named as where Billy uses it and as the only agent the open-source version
  supports so far, never as what the Vault is for. The Vault page's setup
  section and the home page's open-source note say the open-source version
  works only with Claude Code for now. Older entries below quote the earlier
  "coding agent" wording.
- A review of the shorter essay found that only some of the 109 sessions
  changed code, so it calls them agent sessions. It also names the design
  step added in the session that found the gap, and it no longer says the
  weekly snapshots can show whether the design standard is opened more often,
  because they don't record which pages a session opens.
- "When the Map Starts Learning" now uses the Vault page's share card. Its old
  card still called the Vault a tool for coding agents.
- The home page keeps "For agents that write code" over its Vault section,
  because that page sorts Billy's work by the kind of agent.

### 2026-12-12: what daily use showed

- New essay, "The Vault in Daily Use": two months of the author's own
  sessions, when the Vault helped, when it failed, what it costs, and what
  changed. It says its numbers stand as of late November 2026, when it was
  written. The Vault page lists it under "Read more".
- It joins the study essay and "Rules at the Edit" in a "Measuring the Vault"
  series. It credits the 0 of 8 to 6 of 8 result to the Rules at the Edit
  trial, and it no longer quotes the over-matching sentence that essay
  dropped.
- The essay came from a larger change that also reported the study as counts
  and retitled it. Only the essay moved here. The rest waits on Billy's
  decision about percentages and counts.
- It is featured, so it takes the study's place in the home page's Writing
  list, which shows the three newest featured posts. The home page still links
  the study from its results.
- Blog index cards now keep the banners' 1200 by 630 shape, so no card crops
  its diagram. The three older photos are cropped to that shape and lose up
  to a fifth of their height.

### 2026-12-12: the diagram ends on what gets applied

- By Billy's request, the diagram's "No question needed" box no longer steps
  through four moments ending on "A connected tool fails", which read as if
  the Vault caused failures. It shows standards, decisions, and best
  practices, each read and then checked off as applied, and the still picture
  shows all three checked. The Vault page keeps the four moments in its text.
  The social card was rebuilt from the new diagram.
- The picture's text says the hooks hand the agent what applies so it can
  read and apply it, not that it always does: "Rules at the Edit" reports 6
  of 8 runs following a delivered rule. The metadata check now fails a page
  whose `twitter:image:alt` runs past X's 420-character limit.

### 2026-12-12: one plain page for the Vault

- By Billy's request, the Vault is explained on one page, `/projects/vault`,
  in plain words and in this order: what it is for, how it learns, answers
  with sources, help when no question is asked, what testing showed, and the
  open-source version on GitHub, where the technical details live.
- One definition in the home page's Vault section, on the cards (About, AI
  engineering, Projects), and at the top of the Vault context essay: the
  Vault is a memory for your coding agent, built to save knowledge
  automatically and serve it up when it matters. Older essays keep their own
  wording.
- `/coding-agents` and the 3D system map at `/projects/vault/path` are gone.
  Both redirect (301) to `/projects/vault`, and the nav link is now "The
  Vault". The rule-routing result moved into the Vault context essay. three.js
  left the dependencies with the map.
- The page credits Tiago Forte's second brain, Karpathy's LLM Wiki, the early
  steps of Jessica Talisman's Ontology Pipeline, and software factories, where
  agents run each step of building software and what each step leaves behind
  feeds the next. Software factories carry no link by Billy's choice: many
  vendors and writers use the term, so no single source owns it.
- A CSS-only animated diagram shows the whole system. A checkbox pauses it,
  and reduced motion shows a still picture. The four hook moments appear in
  plain words, with their Claude Code event names in small type.
- Results on the page are the Opus numbers only, with the 24-run sample and
  the Sonnet caveat. The 47% is model cost per accepted change; the page does
  not claim a token count. The page describes the Vault as a concept and as
  the author's own Vault, which the study tested. The open-source version's
  specifics stay on GitHub.
- The setup walkthrough and the "when it won't help" list left the page. Setup
  is in the GitHub README, and the essays keep the limits.
- New social card at `/social/vault-overview.png`.
- The home page now matches the Vault page: a native Astro page in the same
  plain voice, with the same diagram, the same definition, and the same three
  study results, method, sample, and Sonnet caveat. Both pages read the
  results from `src/lib/vault-study.ts`. Its Open source list calls the
  repository the open-source version, with setup steps for Claude Code.
  Agents that answer customers get a plain section with three published
  results; the 99%+ says "what the model first saw", as `/production-agents`
  limits it to the first call. The code trace, the stats band, the
  four-problem grid, and the +45% headline left the page; their details live
  on `/production-agents`, `/projects/vault`, and in the essays.

### 2026-12-09: résumé results say what they do for the agent

- Each experience bullet now leads with what the work does for an agent:
  the context it gets, the tools it calls, how a change is evaluated, and
  whether its answers are right. Infrastructure detail stays second.
- New bullets: context preloading on Kafka, and a tool that reported "none"
  when its source had failed. The token-bill and routing-test bullets came out
  because they had no result. The document-reading bullet now names the
  shadow eval that gated the switch. The fraud-analysis and workload-identity
  bullet came out to keep the page to one sheet.
- Every claim was checked against its source by a separate reviewer. Numbers
  measured only in test say "in test". The weekly volume comes from Datadog
  over the last 7 days, rounded.

### 2026-12-08: the résumé follows résumé practice

- By Billy's decision, the résumé page and its PDF use exact figures and
  specific results, as résumés commonly do. The site's percentages-only and
  already-published rules do not apply there. Anything an employer would treat
  as confidential stays out.
- Writing and open source now come first, then experience, a short skills list,
  and education.
- The résumé is highlights: one page, three or four one-line results per role.
  Stories that need telling, like an incident diagnosis, are for a
  conversation, not the page.
- The PDF is printed from `/resume` with headless Chrome (Letter, 0.4 in
  top and bottom, 0.55 in sides) and fits on one page. Print styles keep the
  desktop layout so it does not fall back to the phone layout.

### 2026-12-07: the Vault described from its goal

- One definition everywhere: the Vault gives your coding agent the right
  information to make the right decision. It keeps what you learned, decided,
  and are building toward, and brings it to the agent when a decision comes up.
  The goal is a task that finishes without stopping to ask you. The site states
  that as the goal and claims only what is measured.
- The overview's "Two jobs" became four cards: a second brain, it learns from
  your sessions, the right context at the right time, and it checks itself
  while a person approves what matters. Each card links to its own part of "How
  does it work?", which says how and why and links on to an essay section.
- The home page keeps its four problem cards, since three are about production
  agents, and each now links to the page that explains its fix. The home
  Coding agents section lists the four Vault cards. New social card with the
  four cards.
- The overview describes the Vault, not the starter. Notes on what the starter
  leaves out now sit only in "Set one up." The session map is "small, about
  2 KB"; the before-and-after size stays in "Rules at the Edit."

### 2026-12-06: the Vault essay and system map, in concrete steps

- "Bridging the Gap" opens its Vault section with the two jobs (cited answers,
  and a rule shown to the agent with the edit result) and links to the
  overview. Assignments are called "work requests" throughout, including in two
  diagrams.
- Each of the ten system map stages now leads with what happens to one
  proposed retry cap, from the session that proposes it to the owner who
  approves it and the edit that brings it back. The panel shows that concrete
  line first. Status labels and claims are unchanged.

### 2026-12-06: what the Vault does, in two jobs

- The overview answers a newcomer's questions in order: what it is (a second
  brain for you and your coding agents), what you would use it for (answering
  questions about past work, and getting the agent to follow your rules), how
  you would use it (ask, give the agent the usual work, keep feeding it),
  whether it helps (the published study numbers), how it works (sources,
  nightly wiki, short index, rules matched to files), when it will not help,
  and how to start. That follows the usual order for a project overview: what
  and for whom, the problem, an example, evidence, mechanism, limits, then a
  first step.
- The overview no longer opens with a failure story. Those failures came later,
  once the Vault was in use and under evaluation, and they belong in "Rules at
  the Edit." Summary cards on five pages use one concrete sentence instead of
  "relevant guidance."
- Plain words everywhere else the Vault appears. The home page, coding agents
  page, résumé, AI engineering page, projects intro, and the context-system
  essay's definition and description now say what it does (answers questions
  with sources, shows the agent a rule when it edits a covered file) instead of
  "memory layer," "ontology layer," or "source-grounded context system." The
  coding agents page gains an illustrative example of a rule filed for a group
  of repositories reaching another repository in the group.
- New social card for the Vault pages: the two jobs side by side, each with a
  small example, in the site's dark colors. Links to the edit-hook essay now
  read "Read Rules at the Edit."
- Captions are marked at build time: a Markdown paragraph made only of italic
  text gets a `caption` class from a small Sätteri plugin in
  `astro.config.mjs`. The old selector, `p:has(> em:only-child)`, could not see
  text nodes, so two paragraphs in the context-system essay that italicize one
  term rendered as faded, centered captions.

### 2026-11-24: the Vault path as one system

- The ten-stage interactive map now shows evidence moving forward to an answer and observed misses returning to the wiki and ontology work. Distinct stations, citations back to source material, and stage-specific explanations make the handoffs easier to follow.
- The diagram uses illustrative material and keeps the ontology work labeled as a pilot. A compact panel holds the main point; implementation boundaries sit behind “For engineers.”

### 2026-11-24: Ask Billy

- Added a public question-and-answer page and read-only MCP search over published site pages. Answers link to relevant pages. The assistant has no access to local notes or unpublished work.
- Visitor-facing introduction and navigation now use Billy, the name he goes by.

### 2026-11-23: positioning, no employment language

- Removed "open to remote senior and staff roles" from the home page and the AI
  engineering page. The site neither says the author is looking for work nor
  says he is not. Contact blocks now invite a question or an invitation to talk
  with a team. The shared callout reads "Ask me a question" and the email link
  reads "Email me a question".
- The resume page and its PDF stay as a record of experience. If the site should
  lean further from a job-search feel, the next step is to move the resume link
  out of the main navigation.

### 2026-11-23: rules at the edit, stale facts, one canonical Vault page

Branch `rules-at-the-edit`, from a full review of the live site.

- **New essay, "Rules at the Edit".** The strongest original idea on the site was
  a subheading with no page and no way to copy it. The essay makes it an
  argument (an agent cannot search for a rule it does not know exists), shows
  where in the workflow a rule can arrive, and includes a tested hook. It names
  its own limits: the two triggers were written after the failures and tested on
  the same two work requests, and a shell-writing model bypassed the first hook.
- **Cadences corrected in `bridging-the-gap`.** The essay and its diagram said
  daily, weekly, and monthly. The system runs one nightly pass and a weekly
  lint. A dated revision note explains why: compile moved to nightly because
  Monday's material waited until Sunday, and lint moved to weekly because drift
  accumulates weekly.
- **`vault-context-system` now opens with a failure** (a rule filed under the
  wrong project never reached the service that needed it) instead of
  definitions.
- **`/projects/vault` is the one page that explains the Vault.** The coding
  agents page keeps the results and drops the repeated four-step explainer. The
  home page and AI engineering page no longer restate the study result in their
  Vault teasers. The Vault page gained a "Go deeper" list of the four essays.
- Writing rules applied: "work request" for the assignment and "change" for the
  output, never words that point at a tracker; no em dashes; curly apostrophes in
  titles, because `check:metadata` compares `title` with `og:title` and fails on
  straight ones.
