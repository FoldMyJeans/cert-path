# PDE loop log

One loop: pick the weakest rubric dimension, fix it, test it (npm test, build, play it in the browser), have a reviewer check it, log it here, commit, push. A full judging round every 5 loops. The bar and the stopping rule are in docs/rubric.md.

Dimensions: 1 Motion, 2 Game loop, 3 Story, 4 Learning, 5 Smoothness, 6 Visual, 7 Copy, 8 Accessibility, 9 Accuracy, 10 Pitch.

## Next planned loops

1. Loop 5, Smoothness: the first incident stops repeating the tutorial; every term shown before it is named (instances, ack, keyed, tumbling, hopping, offsets, billing-events, exam, change orders); the Ingest 2 role cliff.
2. Judging round 1.
3. Loop 6, Game loop: the correct answer is the longest option 60% of the time; clue decoys are office trivia. A test for both, then rewrite.
4. Loop 7, Game loop: the Launch twist stops giving the answer away; a failed check reveals it.
5. Loop 8, Learning: recall in the first session, a missed first run graded Again, "On the exam" names.
6. Loop 9, Learning: self explanation on the Done step.
7. Loop 10, Pitch: docs/pitch.md, the logic model with linked citations, the evaluation plan.

## Loop 0: baseline judging round (2026-12-06)

Five judges, each given the rubric and the built game, not the builder's opinion. Full notes in the session notes folder, `judging/round0-*.md`.

| Judge | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Game designer (Opus) | 7 | 6 | 4 | 7 | 5 | 7 | 7 | 8 | 7 | 7 |
| Learning scientist and PDE holder (Opus) | 7 | 8 | 7 | 6 | 7 | 7 | 8 | 7 | 8 | 7 |
| Buyer and hiring panel (Fable) | 6 | 7 | 5 | 6 | 6 | 6 | 8 | 7 | 7 | 4 |
| Three players, played to the Ingest launch (Sonnet) | 7 | 7 | 7 | 7 | 6 | 7 | 6 | 6 | 8 | 7 |
| Visual, motion, accessibility, played at 1440, 1024, 375 (Fable) | 5 | 6 | 6 | 6 | 5 | 6 | 7 | 6 | 7 | 6 |

Lowest: Story (4), Pitch (4), Smoothness (5). Critical: the Design launch passed a design that kept raw card numbers stored (Theo's own check). A wrong glossary line said each subscription gets every message once.

Top findings: no arc, no stakes, no ending; the launch outcome is only announced, never shown; the Launch twist chip gives the trap away; the first incident repeats the tutorial; terms used before they are shown; the correct option is the longest 60% of the time; clue decoys are office trivia; no logic model, evaluation plan or competitor table; recall is absent in the first session; the exam's own older names are hidden.

## Loop 1: accuracy critical and quick wins (2026-12-06)

Weakest: Accuracy critical, then Game loop.
- Design launch: de-identifying at query time now fails Theo's check, because the raw card numbers stay stored. Solver test now expects 2 passing designs, plus a test for this case.
- Glossary: a subscription gets every message published after it was made, and a copy can come twice unless exactly-once delivery is on.
- Store 1: 18 TB scanned costs about $100, not $110 (16.4 TiB at $6.25).
- Facts: row F14 (exam guide v4.2 and current names) added; coverage.ts cited it but facts.ts lacked it.
- Launch result: the outcome ("The bank is moved, live and protected.") is now the headline, not only a screen reader announcement.
- Find the clue: the scoring rule shows before Check, and the result says "2 of 3 points: 3 found, minus 1 for a pick that was just detail".
- Level peak: a missed first run no longer says "It held".

## Loop 2: motion, the build moment (2026-12-06)

Weakest: Motion (docs/motion.md promised it; the diagram only faded).
- A part that was dashed or missing and is now built draws its solid outline over the dashed one (600 ms), its links draw (from 500 ms), packets arrive (850 ms), then it tints (900 ms). It plays in the tutorial, every Try it run, Run the fix, and every Launch pick.
- Worked out from the last different diagram shape, so a re-render never restarts it.
- Reduced motion: the solid part crossfades over the dashed one; no travel.

## Loop 3: story, one arc (2026-12-06)

Weakest: Story (4 from the game designer, 5 from the buyer).
- One premise on Home: the last data engineer left on Friday; Tycho Bank will only move onto Tycho's cloud once Tycho Freight proves it holds up. You start Monday.
- Four bank conditions, one per Freight launch (Ingest, Store, Analyze, Maintain). The Path shows the month and "Bank conditions met: n of 4". The Design launch is the move itself, before the lease ends on 31 January.
- Each unit has an opening line, a launch line in the voice of whoever asked, a closing line once its launch passes all four, and each level leaves one line behind in its owner's voice. All live in content/story.ts; tests cap each line at 32 words, ban dashes and repeats, and check every cast voice speaks.
- Tutorial: Dana reads out the bank's list before the first incident.
- Story reviewer (fresh context) found 6 lines that contradicted their level, 3 voice leaks and an opening nobody saw. All fixed.

## Loop 4: story, the ending (2026-12-06)

Weakest: Story and Smoothness (no ending).
- A sign off screen at `#ending`: the bank's old data centre goes dark, the Design launch diagram runs, Dana, Priya and Theo sign one by one, then every launch you built runs in a grid with its par result. Priya's line changes with how many launches hit par.
- The ending opens only when the Design launch passes all four and all four bank conditions are met. If one is open, the Design result says which, with a button to that launch, and the Path names the condition still waiting.
- Home after the ending: "The bank moved in. All five systems are running." and on call from here.
- Reduced motion: the signatures appear without rising.

Checked: 115 tests, type check, played in the browser with a seeded save (3 of 4 conditions: ending blocked, Path line names the open condition; 4 of 4: ending plays).
