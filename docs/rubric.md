# The bar (both games)

Set by the owner on 2026-12-06. Both games keep improving, loop after loop, until every judge scores every dimension 9 or higher. The test: the owner could put either game in front of the CEO of Coursera or DeepLearning.AI, or a Google hiring panel, and say "this is the game I built, and it is worth buying".

Audience: a millennial (about 25 to 40) with no ML background, studying for the exam. Many have no data background either. The two games are separate products under one brand. A player can start either one without the other.

## Dimensions (score each 1 to 10)

| # | Dimension | What a 9 looks like |
|---|---|---|
| 1 | Motion and game feel | Every action answers within 100 ms. The build moment (draw, link, packets, tint) is the reward and feels earned. Nothing moves without a reason. Reduced motion is a full, good version, not a broken one. |
| 2 | Core game loop | A player wants "one more level". Every graded moment is a real decision with a visible consequence. No keyword matching passes. The unit launch is the best part. |
| 3 | Story and characters | A real story arc with stakes from the first screen to the last unit. The cast has distinct voices and wants. The player can retell the plot in two sentences. Humour is dry and about work, never the learner. |
| 4 | Learning rationale | It really teaches. Every exam objective is covered, each idea is tried before it is told, recall is spaced, and a beginner can explain the idea afterwards in their own words. Every design choice traces to research in docs/. |
| 5 | Smoothness, tutorial to end | Zero dead ends, zero unexplained terms, no difficulty cliffs. The tutorial hands off to level 1 without a seam. Pacing holds to the last unit, and the ending lands. |
| 6 | Visual design | Looks like a premium product, not a template or an AI page. Consistent system, clear hierarchy, works at 1440, 1024 and phone. |
| 7 | Copy | Plain, sharp, short sentences. No dashes, no hype, no AI tone. Every term defined before use. Matches Google's 2026 docs and exam guide wording. |
| 8 | Accessibility | WCAG 2.2 AA: keyboard play, screen reader announcements, contrast, pause flow, reduced motion. |
| 9 | Accuracy | Every fact traces to a source row with a URL and a check date. An accuracy council finds zero wrong facts. |
| 10 | Pitch readiness | A buyer gets the idea in 30 seconds from the landing page and first 2 minutes. Clear audience, clear difference from Duolingo, Brilliant and Skills Boost, a believable path to revenue, and a demo that does not break. |

## Who judges

Run as subagents, on Fable 5.2 and Opus 5.5, each given the rubric and the built game (not the builder's opinion):

- A senior game designer.
- A learning scientist.
- A product and visual designer.
- An edtech buyer (Coursera or DeepLearning.AI leadership).
- A Google hiring panel member.
- AI player personas and the playtest ladder (Haiku low effort with no outside knowledge, then Haiku high, Sonnet, Opus) judge clarity, unexplained terms and rule compliance only, never difficulty, fun or retention (see the stopping rule below and `docs/process.md`).

## Stopping rule

AI judges and AI personas can score clarity, rule compliance and whether the ask is understood. They cannot measure difficulty, fun or retention: a language model playing a beginner still knows the cloud and the ML, so it always finds the answer (seen in PMLE round 3). Stop an AI judging round when two rounds in a row give every clarity and compliance dimension 9 or higher with no open critical finding, and docs/v2-design.md scorecard A passes. Difficulty, fun and day 30 return are decided only by real players from the target persona (at least 5), with logged first try rates and return visits. Until that data exists, say so in any pitch.
