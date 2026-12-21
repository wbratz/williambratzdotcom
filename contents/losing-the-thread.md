---
title: "Losing the Thread: What an Agent Needs After Compaction"
slug: losing-the-thread
date: 2026-12-18
description: After a compaction, my coding agents kept the facts and lost track of what they were doing. A cleaner idea looked like a clear win and lost once a control went in. What works is handing the agent its own record back.
photo: "./blogContent/losing-the-thread/losing-the-thread.svg"
banner: "../blogContent/losing-the-thread/losing-the-thread.svg"
imageAlt: Three steps. A compaction summary keeps the facts but loses what the agent was in the middle of, the last few minutes of the session are handed back right after, and a readable copy of the whole session stays searchable before the agent redoes work.
topics:
  - AI Systems
  - Knowledge Systems
sectionLinks: true
featured: false
---

When a long session with a coding agent fills up, the agent squeezes the conversation into a summary and carries on from that. That's a compaction. After [What the Summary Dropped](/blog/what-the-summary-dropped), names made it through one. Then a bigger problem showed up. An agent would come back from the summary knowing the facts and still lose the thread, meaning what it was in the middle of. It redid work it had already finished. It acted on a decision that had since changed. When I measured it, an agent working from the summary alone took about one stale action like these in every two replies.

## The idea

My first thought was to stop leaning on the summary at all. At points in a long session, replace everything the agent is holding with a short card of only what was found, decided and done, plus the goal. Keep the whole log so the session can be replayed. And since [the Vault](/projects/vault) rereads whole conversations every night to update its wiki, feed it those cards instead.

It looked like a clear win: less to carry, and one record doing two jobs.

## How I tested it

I took 12 real compactions from my own long sessions. Separate agent instances each had one job. One built the cards. One wrote questions about what the work actually needed after the compaction. Others answered from different starting points, such as the summary or the card, with or without a way to search the saved transcript. Two more instances graded the answers as blind judges, and they agreed on 469 of 480 grades. I set the bar for each comparison before I looked at its results.

## Did it remember

The summary alone got 72% of the questions right. The card got 74%, at less than half the size. Letting the agent search its own saved transcript took the summary to 99%. A control, a run built to separate the two, showed the search was doing the work, not the card.

## Did it stay on track

Remembering a fact isn't the same as knowing what to do next. So in the second round each instance got the real next message from the session and wrote its reply and its next three actions. The judges compared those with what actually happened.

The summary plus search did best, and cut stale actions by about three quarters. The card drifted. It reopened side threads, changed course, and asked about things that were already settled, with about 3.6 times as many off-topic actions. It kept the facts and lost the thread. I dropped the card and kept the summary.

## The agent that wouldn't look

One result surprised me. On a smaller, faster model the agent almost never chose to search. It skipped it in 35 of 36 replies. A written rule telling it to search wasn't enough, so I tested two fixes that run in code and don't wait for the model to decide.

The first searched the transcript by key words. It didn't help, because it found the topic and not the latest state of it. The second handed back the last few minutes of the session, about a page of text. That worked on both models.

Before building it, I checked that the text actually arrives. After an automatic compaction, with no new message from me, the handed-back text reached both models whole. The built version cut stale actions by more than three quarters from the summary alone, on both a large and a small model. That's about one stale action in 14 replies, down from about one in two or three.

## The wiki half

The wiki idea got the same treatment, with a bar set first and a fresh set of sessions nobody had looked at. The card turned up about 1.4 times as much worth adding to the wiki and never repeated a decision that had been reversed. But two blind judges preferred its wiki page edits only 3 times in 8. That missed the bar, so the nightly update keeps reading whole sessions.

The test was still useful. It showed that reading whole sessions sometimes carries forward decisions that were later reversed, and that's the next thing I'm fixing.

## Why the method mattered

The card was my idea, and it looked like a clear win until the control went in. The control showed that search, not the card, was behind the better recall. The bar set in advance kept the wiki change from shipping on a hunch. Checking delivery before building is why I trust what did ship, and holding back sessions nobody had seen is why I trust the wiki result.

## What changes

After a compaction, the agent now gets its own record back: the last few minutes of what it was doing, and a readable copy of the whole session to search before it redoes work, asks me, or guesses. It works in Claude Code and in OpenAI Codex, and it's part of the open-source Vault. The details are in the [compaction spec](https://github.com/wbratz/the-vault/blob/main/docs/spec/compaction.md).
