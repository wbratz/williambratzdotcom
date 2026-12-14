---
title: "The Vault in Daily Use: What It Does Well, and One Gap I Fixed"
slug: vault-in-daily-use
date: 2026-12-12
updated: 2026-12-14
description: "My agent used the Vault in 105 of 109 sessions and reused earlier decisions. One gap: the Vault held a design rule that nothing pointed the agent to. Here’s the fix."
photo: "./blogContent/vault-in-daily-use/daily-use.svg"
banner: "../blogContent/vault-in-daily-use/daily-use.svg"
imageAlt: A chart of three counts from two months of one engineer’s agent sessions. 105 of 109 sessions searched, opened, or cited the Vault. 90 of 109 cited a Vault page in a reply. 60 of 109 wrote something back to the Vault. Complete logs cover 33 days. Before that, only long sessions were archived.
topics:
  - AI Systems
  - Knowledge Systems
series: Measuring the Vault
seriesOrder: 3
featured: true
---

[The Vault](/projects/vault) is a memory for AI agents, built to save knowledge automatically and serve it up when it matters. I use mine with Claude Code, Anthropic's coding agent.

Agent sessions and nightly jobs write the Vault's pages, so what one session learns is there for the next. When a session starts, the agent gets a short table of contents, and it can search for more.

This post looks at about two months of my own agent sessions, ending in late November 2026, with complete logs for the last 33 days. The agent used the Vault in almost every session, for research and reviews as well as code changes. Daily use also showed a gap: the Vault held a rule the agent needed, and nothing put it in front of the agent. I fixed it with a design step in my workflow, and general standards now go on every project's list of related pages.

## What it does well

I went through 109 sessions where I worked with the agent:

- 105 of 109 searched the Vault, opened a page, or cited one.
- 90 of 109 cited a Vault page in a reply.
- 60 of 109 wrote something back to the Vault.
- Of the 16 that started in a code project and changed code, 14 read from the Vault before their first edit.

The best moments came from one session writing something down that a later session needed:

- A session hit a stuck deploy, the step that ships new code, and wrote down the cause. Three weeks later, while another deploy was running, a different session warned me not to merge new code until it finished, and said why.
- One day a session drafted review notes, and they never got posted. The next day, a different session found them in the Vault and raised the riskiest one: a change that could have switched on a safety limit in the middle of a gradual release.

Pages that record earlier decisions helped too. In several coding sessions, a decision page settled a question, so the agent didn't reopen it.

These are my own sessions with the Vault on the whole time, so they show how it was used, not how the work would have gone without it. The [first post in this series](/blog/proving-the-vaults-value) tested that by replaying work requests with the Vault on and off.

## One gap: a rule nothing pointed to

In one session, the agent made three design choices I had to correct. One was writing a fixed list into the code, even though the plan said the list would grow. The Vault already had a design standard that covered all three.

## Why it happened

Nothing pointed the agent to that standard. Each code project the Vault tracks has its own list of related pages, which the agent gets automatically when it works in that project. The design standard was on none of the 25 lists. It's a general standard, not tied to any one project. As I wrote in [Rules at the Edit](/blog/rules-at-the-edit), an agent can't search for a rule it doesn't know exists.

For comparison, a standard named in one step of my workflow was opened 27 times over the two months. The design standard, which nothing named, was opened 7 times.

## How I fixed it

In that same session, I added a design step to my workflow that tells the agent to read the design standard before it adds a new name, field or type.

General standards now also go at the top of every project's list of related pages, as long as they say when they apply. The design standard is now on every list.

Two more rules had the same problem. They had dropped off lists of related pages as newer pages arrived, because each list holds only 15. Both now say when they apply, and both are back on those lists.

The fixes haven't run in real sessions long enough to show whether the agent opens the design standard more often. I'll check the session logs again in a few weeks.

The [Vault page](/projects/vault) explains how it works and links to the open-source version on GitHub.
