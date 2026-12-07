# ADP loop log

The Associate Data Practitioner game, built from scratch and improved loop by loop until it meets `docs/rubric.md`: every judge scores every one of the 10 dimensions 9 or more in two full judging rounds in a row, with no open critical finding and v2-design scorecard A passing.

Live: https://foldmyjeans.github.io/tycho/adp/ (branch `build/adp`). Playtest artifact: slug `f4fcaebd-c2a6-406c-9790-6b6437e4b27f` (https://claude.ai/artifact/XFcssKT6ytqMYvtpM6a1hx), published loop 0.

## Next three loops
1. (set after round 0)
2.
3.

## Loops

### Loop 0: build (2026-12-06)
Design round: story and learning councils written (`council-story.md`, `council-learning.md` in the session notes); the game council stalled, so `docs/design.md` merges the two with my own level map. Engine copied from PDE and generalised to any number of owner checks (Ines right, Gus on time, Nell simple, Bea cheap, Kofi safe), with analyst artefacts (table, query, tile) drawn under each diagram. Tour "From a mess to an answer" written; four unit writers drafting units 1 to 4 in parallel.
Unit writers (Opus) drafted units 2 and 3 in full; units 1 and 4 writers hit the usage limit after writing their unit and facts files, so I finished them: unit 1 terms, both unit tests, and moved four terms ("job", "Knowledge Catalog", "role", "Editor") to the level where they are first used. Added the hearing day finale (`Finale.tsx`: one incident per place, the four-line hearing, Monday week 13) and the City Hall step on the path.

Played in the browser: home, the whole tour, level 1 (attempt, clue, done), the path and the unit 1 launch. Fixed what play found: the tour's SQL said `SELECT start_station` while grouping by hour and filtered on a column the table does not have (now three real columns: start station, end station, ride length); ride ids printed as "5,530"; the clue offered Kofi before he is met (now only the cast met so far); clue copy read "That is is the answer right"; home said October while the tour's month is November.

Tests: 132 pass (content gates for all four units, course-wide term order, coverage of all 11 objectives, launch pins: intake par $75 of 192 designs, board $70 of 120, night $17 of 117, window $47 of 432). Build green. Pushed a5fa5b9 to build/adp. Artifact published.

Round 0 judging started (game designer Opus, learning scientist Fable, visual designer Opus, accuracy panel Fable, novice player Haiku low).

### Loop 1: no names before meaning, and level 1 opens with recall (2026-12-06)
Weakest first: smoothness and learning. The tour's diagram showed every unbuilt part by name ("rides table", "Dashboard") before the tour had taught those words; unbuilt parts now read "Step 3, not built yet". Level 1 on tour day opened with no incident because the scheduler skips an idea learned the same day, so the design's "level 1 opens with recall of the tour" never happened; `tourRecall` now brings the tour idea back once, as level 1's incident, only on level 1 and only before it has been seen. Test added (133 pass). Played: skip the tour, level 1 opens on the dock battery incident.
