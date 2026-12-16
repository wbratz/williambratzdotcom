---
title: "What the Summary Dropped: Keeping Facts Through Compaction"
slug: what-the-summary-dropped
date: 2026-12-16
description: A long agent session read the name of a search service’s vector database six times, lost it when the session was summarized, and two minutes later wrote a different product into three production alerts. What caused it, and the fix.
photo: "./blogContent/what-the-summary-dropped/what-the-summary-dropped.svg"
banner: "../blogContent/what-the-summary-dropped/what-the-summary-dropped.svg"
imageAlt: Three steps. An agent reads a fact, a compaction summary leaves it out, and a check at the next outward write hands it back and flags a name the session never read.
topics:
  - AI Systems
  - Knowledge Systems
sectionLinks: true
featured: false
---

A coding agent of mine spent an afternoon on a slow search service. Early on it learned which vector database that service stores its documents in. It saw the database's name six times: on a page in [the Vault](/projects/vault), my agents' knowledge base, in a commit message, in a trace and in the code. Then the session got long. When a session's context fills, Claude Code compacts it: the model writes a summary, the summary replaces the conversation, and work goes on from there.

Two minutes after that summary, the agent wrote alert definitions for the service. Each one said that if both checks were slow, the cause was likely the cloud provider's search product. The service doesn't use it, and nothing the agent read that day mentioned it. The same sentence went into three production alerts, a handoff to another agent, and a Vault page. The other agent caught it. My reaction was that the agent should have known, and it had, for most of the afternoon.

## What the summary kept

The summary was long and careful: the request, the files, the findings, the numbers. It did not name the vector database. It did describe the search service by its cloud provider. With the name gone and the provider in view, the agent filled the gap with that provider's search product, a plausible guess written as a fact.

Three things lined up.

1. **The summary is written before the next task is known.** A detail that mattered an hour earlier, and would matter again two minutes later, looked like background.
2. **The Vault said the same thing.** Its one-line description of the search service named the cloud provider and not the vector database, so the summary and the guess both had something to lean on.
3. **Nothing made the agent look.** The summary listed the pages the agent had read and the path to the full transcript. Nothing prompted it to open either before writing a name.

It wasn't a rare event. I counted 183 compactions across 73 sessions on my machine. All of them happened because the context was full, at a median of about 367,000 tokens, which is where Claude Code compacts by default even on a model with a million-token window.

## The fix

A summary will always lose something, so I didn't try to make it perfect. I added checks where a lost fact does damage. None of them calls a model, and each takes under a second.

1. **Compact less often.** I raised the threshold to 700,000 tokens. Replayed against those 183 compactions, that would have avoided 152. Going to a full million avoids a few more but keeps sessions near a full window, where models use what they hold less well.
2. **Tell the summary what to keep.** Claude Code honors a "Compact Instructions" section in CLAUDE.md, and a hook that runs before compaction can add to it. Mine asks for a facts ledger: each named system, ID and decision, written exactly, with where it was read. The hook lists the names this session actually read, ranked by whether the work used them.
3. **Give back what it dropped.** Right after compaction, a hook compares the summary with that list and hands back the missing names, with the lines they came from, at most 25.
4. **Check at the write.** Before the agent sends something out, such as an alert, a pull request, a message or a Vault page, a hook looks at what the write names. It shows the facts this session read about those things before compaction and the pages they came from. If the write names a product the session never read anywhere, it says so. It's the idea behind [Rules at the Edit](/blog/rules-at-the-edit): the fact should arrive at the moment it matters.
5. **Fix the definition.** The Vault's description of the search service now names its vector database.

The write check warns. It never blocks.

## Did it work

I replayed the hooks against every past compaction. In the original session, all four writes that carried the wrong name got the warning, with the right vector database beside it. Across all of them, the "never read" warning fired only on real mistakes, all from that session, with no false alarms. Then I compacted a small live session holding a few planted facts, and the new summary carried every one, each with its source.

One part is weaker than I want. The facts the write check shows were relevant in about half of the samples I read, because it picks lines where the subject appears near other names, and code dumps and trace data qualify. Picking statements of fact is the next step.

## What changes for the Vault

The Vault exists so an agent doesn't rediscover what's already known. Compaction was a quiet hole in that: something the agent learned itself, in the same session, could vanish halfway through the work. Now a fact read once survives the summary, the agent sees its own earlier evidence when it's about to act, and a name it made up gets flagged before it leaves the session. I'm counting how often agents still need correcting after a compaction, and I'll publish that number once there's enough of it.
