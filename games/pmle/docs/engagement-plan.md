# Engagement plan: millennials who feel too old (2026-12-09)

Sources: the research note (`millennial-research.md`) and the level audit (`pmle-pattern-audit.md`), both in the side session notes folder.

## The gap

| Research says | The game today |
|---|---|
| Doing beats reading (6x in a MOOC study) | About 80% reading, 20% acting; about 1,080 words a level |
| Rotate formats; monotony, not multiple choice, is the problem | All 39 levels run Brief, Incident, Try it, Clue, Done; every decision is "click 1 of N" |
| Predict, then reveal; sliders with live feedback; debug the broken thing; order and sort | The only drag is the tour's line; curves and charts never take input |
| A first win in 60 seconds builds self efficacy | Unit 1 is the heaviest reading (over 1,200 words a level) |
| Mastery checks: move on once you show it | No test out or skip |
| Avoid timers, loss framing, points as the hook | Already true; keep it |

## The fix, in loops

1. **Foundation (parent session).** `Attempt.play` lets Try it take a different input that still resolves to 1 of the options, so grading, the reveal, the diagram and the save keep working. `Level.skip` drops the incident or the clue on chosen levels, so the rhythm varies.
2. **New formats (side sessions, disjoint files).**
   - Slider with live readout (threshold, drift, budget)
   - Predict, then reveal (drag the curve before it draws)
   - Spot the fault (tap the broken row or step)
   - Order the steps (pipelines)
   - Sort into buckets
3. **Rhythm.** No 2 levels in a row share the same Try it format; about 1 level in 3 skips the clue or the incident.
4. **Reading cut.** Try it and Done text down by about a third; unit 1 first.
5. **Test out.** "I know this": 2 exam-length cases; both right marks the level done.

Each loop: build, run the tests, read the screens as rendered, then log it in `loop-log.md`.
