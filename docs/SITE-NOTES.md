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

- **Sample sizes and dates on every statistic.** Show how many runs or cases sit
  behind each number, next to the number, on the home page, `/coding-agents`,
  and in the essays. The accepted-change difference (11 vs 16 of 24 runs) is
  small at that size, so keep its caveat prominent and lead with the cost and
  serious-bug results where the evidence is stronger. The rule-routing test now
  shows its counts (20 of 21 vs 16 of 21 runs, seven practice tasks) on
  `/coding-agents`.
- **Publish the full blind-study method.** The study essay describes the replay,
  answer removal, and blinding. Add more detail about sampling and scoring when
  it is ready to share.
- **One real, redacted artifact on `/projects/vault`.** Today every example is
  fictional. Show a source file with its origin and date, the
  compiled page with citations, and one log entry, with names removed.
- **What it costs.** The Vault overview now says who it is for and when it
  will not help. It still has no running cost for a person, a team, or an
  organization. Add one when there is a measured number to publish.
- **Voice pass on `bridging-the-gap`.** Cut the rhythm tics: stacked "Not X. Not
  Y." lines, one-sentence paragraphs used as punchlines, and the closing triad.
- **Visual fixes seen in review.** The blog index thumbnail crops the banner
  diagram at both edges. Large headings are tracked tightly enough that letters
  touch. The About portrait sits far from its text.
- **System map framing and checks.** The map's scene heading and meta
  description still use the general framing, and `/projects/vault/path/` is not
  in the accessibility suite.
- **Evidence for the big picture.** The overview says the Vault brings plans
  and standards to the agent so a change doesn't pull away from what you're
  building. The only published evidence is the pushback result (0 of 8 vs 9 of
  16 runs) and fit with the codebase (3.4 vs 4.0 of 5). Claim more only when it
  is measured.
- **Untested claim in "Rules at the Edit".** What an agent does when the code
  contradicts a rule it was just handed. The essay says this is unmeasured.

## Log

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
