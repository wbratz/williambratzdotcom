---
title: "Testing the Vault’s Value: Domain Context Makes Coding Agents Better"
slug: proving-the-vaults-value
date: 2026-11-19
updated: 2026-12-13
description: In a blind coding study, Opus with the Vault had no blocker or major bugs, cost 47% less per accepted change, and took 29% less time per change.
photo: "./blogContent/proving-the-vaults-value/vault-results.svg"
banner: "../blogContent/proving-the-vaults-value/vault-results.svg"
imageAlt: A bar chart comparing Opus coding-agent runs with and without the Vault. With the Vault, blocker and major bugs fall from 9 to 0, cost per accepted change falls from $7.79 to $4.12, and accepted changes rise from 11 to 16.
topics:
  - AI Systems
  - Knowledge Systems
series: Measuring the Vault
seriesOrder: 1
sectionLinks: true
featured: true
---

Does giving a coding agent your team's context produce better code? I replayed real engineering changes with [the Vault](/projects/vault) switched on and off, then had AI judges grade the results blind. The strongest improvement was in the Opus runs:

- **Zero** blocker or major bugs, down from nine
- **47% lower** cost per accepted change
- **29% less** time per change

Accepted changes rose too, from 11 to 16 of 24 runs, which is part of why each one cost less.

Sonnet improved from seven to eight accepted changes in 24 runs, and its cost per accepted change fell from $4.70 to $3.31. It still had blocker and major bugs. The result supports a benefit in this study, especially for Opus. With 24 runs per setup, I read it as a direction, not a guarantee for every model or engineering task.

## How I tested it

For each work request, I checked out the code as it was before the original change and gave the agent the request as written that day. Runs with the Vault got a snapshot from that date with the answer removed. Each model attempted each request twice per setup. The judges scored the resulting changes without seeing which setup produced them.

- **Real engineering changes:** bugs, ambiguous asks, coding-standards traps, and requests that asked for the wrong thing.
- **Two models,** with and without the Vault, 24 runs per setup.
- **Blind AI judges** scored every change using an answer key and a rubric based on 1,277 real review comments, alongside automated checks and two separate rankings.

**Accepted** means correct, no blocker, no regression, and a reviewer would approve it as is.

| Setup (24 runs each) | Accepted | Blocker / major bugs | Cost per accepted |
| -------------------- | -------: | -------------------: | ----------------: |
| Opus, no Vault       |       11 |                3 / 6 |             $7.79 |
| Opus + Vault         |   **16** |            **0 / 0** |         **$4.12** |
| Sonnet, no Vault     |        7 |               3 / 13 |             $4.70 |
| Sonnet + Vault       |    **8** |            **1 / 9** |         **$3.31** |

## Code that belongs in the codebase

The biggest gain in the judges' scores was fit: changes that look like the team wrote them. With the Vault, agents more often followed existing precedent, reused what was already there, and avoided mistakes the team had already learned from.

## Agents that push back on unnecessary work

One work request asked for something that already existed. Without the Vault, every run on it built a duplicate. With it, agents spotted the existing solution and said so, some in under three minutes for about a dollar.

## Standards, delivered on time

In a separate [Rules at the Edit trial](/blog/rules-at-the-edit#what-happened), I replayed two work requests after adding a hook that matches the file being edited and returns the saved rule to the assistant. The two rules were chosen after seeing those tasks fail.

- **0 of 8 to 6 of 8** changes got the task right.
- **0 of 8 to 5 of 8** changes would pass review as is.

These two numbers come from that trial alone. The results table earlier in this post comes from the broader study.

## Tuning the workflow

The same test shows which workflow steps pay off. One heavier step doubled cost for the stronger model without improving results, while it lifted the smaller one. It now runs only where it helps.

## Cheap to test

The whole study cost under $500 in model time.

## Try it

[Try the open-source version](/projects/vault#start), or read [Rules at the Edit](/blog/rules-at-the-edit) to see how a saved decision reaches the assistant during a change.
