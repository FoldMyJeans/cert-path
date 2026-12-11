# Tycho: Machine Learning Engineer. Design (round 1, 2026-12-07)

A separate game in the Tycho world. It follows Google's Professional Machine Learning Engineer exam guide (as of June 1, 2026) and teaches machine learning from zero on the way. Unofficial, not affiliated with Google.

## Who it is for
A player aged 18 to 35 who may know nothing about machine learning. The first real player has passed two Google Cloud data exams and has not studied ML. The bar: play only this game up to an exam date you set, then pass.

## The bet in one line
Machine learning is finding the pattern in data. Tycho Brahe collected the data; Kepler found the pattern. Here the player joins Kepler, Tycho's new ML team, and does the job at game scale: read the ask, build the system, watch it be wrong in a specific way, fix it, and get scored by rules against every design that could have worked.

## Story
- **Premise.** Tycho has twenty years of data and not one model in production. The board gives Kepler thirteen weeks to put six models live that earn their keep and harm nobody, or the team folds into IT.
- **Stakes on screen one.** A three line board memo and a counter in the header: models live, week of the quarter.
- **Clock.** Story weeks move with units, never with real time. The exam date is separate, so the story never nags.
- **Arc.**

| Unit | Exam section (weight) | Weeks | Division | Model |
|---|---|---|---|---|
| 1 First models | 1 Low code AI (13%) | 1 to 2 | Tycho Market | Which orders come back as returns (BigQuery ML), then a support assistant on Gemini |
| 2 The data | 2 Data and experiments (16%) | 3 to 4 | Tycho Freight | Late parcels. A notebook scores 99 percent; the model had read the delivery time |
| 3 Bigger models | 3 Scaling prototypes (21%) | 5 to 7 | Tycho Play | What to show a player next. The best model yet and the biggest bill yet |
| 4 Serving | 4 Serving and scaling (20%) | 8 to 9 | Tycho Bank | Card fraud at checkout, in 100 milliseconds. Rollout, not release |
| 5 Pipelines | 5 Pipelines and MLOps (18%) | 10 to 11 | Kepler | Rebuild the Market model as a pipeline that retrains itself |
| 6 Watching | 6 Monitoring and responsible AI (13%) | 12 to 13 | Tycho Care (pharmacy and clinics) | A refill and triage queue: who gets a worse answer, and how would we know |

- **The turn (end of unit 3).** Market reports that the unit 1 returns model has been wrong for three weeks. Holiday shoppers do not look like October shoppers, and nobody was watching. The counter changes from "Models live" to "Models you can vouch for". Units 4 to 6 (serving, pipelines, monitoring: about half the exam) become the answer to a story problem.
- **Finale.** The board review. All six systems run through six weeks of failures in one grid: drift on Market, a leaked column on Freight, a cost spike on Play, a slow endpoint at the Bank, a failed pipeline step, an unfair slice at Care. What the player built catches them or does not. Each cast member signs for their check with a line that reads the player's own results.
- **Ending.** The board funds a second quarter and attaches a list of nine more models. "The reward for a model that works is another model."

## Cast: Kepler (one check each, one voice each)
| Check | Who | Wants | Line shape | Flaw that fires once |
|---|---|---|---|---|
| The job | The ticket | what the division asked | "Asked:" then one plain sentence | Vague: turning it into a label is the craft |
| Quality | Mirae Song, research scientist | right on data it never saw | a number, then a question about where it came from | Never ships. One more experiment |
| Speed | Tobi Adeyemi, product engineer | the answer in time | present tense, counts milliseconds and people | Promises dates to divisions |
| Cost | Oskar Lind, finance partner | cheapest that passes | price per unit, then what Tycho earns per unit | Cuts what does not show yet: he cut the watching in unit 1 |
| Risk | Yara Haddad, model risk | fair, explainable, private, safe | always a question, always about a person | No by default |

Arcs: Oskar ends up defending monitoring. Mirae ships at 84 percent and says so. Colours: Mirae violet, Tobi rust, Oskar slate, Yara plum. Never the meaning colours (blue done, green right, red incident, amber warning).

## The visual grammar: two numbers that should agree
Every ML failure in the guide is a gap between a pair. The player learns to ask which two numbers, and why they differ.
| Failure | The pair | Shown as |
|---|---|---|
| Overfitting | training rows against held back rows | two curves: one keeps falling, one turns up |
| Leakage | held back score against live score | one column towers in importance; at serving its cells are grey, not known yet |
| Training serving skew | the same row on two paths | one parcel, 12 on the training path, 7.5 on the serving path |
| Drift | training data against this week | two histograms sliding apart, quality sags weeks later |
| Class imbalance | share right against cases caught | 99 percent right, caught 0 of 10 |
| Latency | typical against slowest 1 in 20 | p50 and p95 tiles, a timer bar running out |
| Cost | bill against use | a GPU node 8 percent busy, billed by the hour |
| Unfairness | everyone against one group | overall tile green, one group's grid refused twice as often |

Artefacts (engine `Sim.art`): table with a marked label column, curve, tiles, two-histogram view, confusion grid, text (prompt and reply, config, log).

## Level beats (same engine as the sister game)
Brief, incident (spaced recall, sure or not sure first), Try it then see it (one graded run, the artefacts show the consequence, then the fix and why it beats the runner up), Find the clue (phrases that decide it, owned by the cast; clues are numbers and timings: "answers arrive a month later", "1 in 1,000"), Done (the fixed model under real load, self explanation before the idea).

## Launch
Build the unit's ML system from blank: data and split, features, method, hardware, serving, watching. Checks: the ticket, Mirae (the brief's own metric on held back rows), Tobi (latency or freshness), Oskar (cheapest that passes is par), Yara (only the risks the brief names). Briefs are written in numbers (5 requests a second or 5,000; answers arrive after 30 days; 1 fraud in 1,000) so one option flips between briefs. Result: every design on a chart, yours ringed. Bots that must fail: always AutoML, always biggest, always cheapest, always managed, always online, the most careful everywhere.

## Tutorial: How a model learns (about 3 minutes, Tycho Freight parcels)
1. You are the model: guess six parcels late or on time, see the truth, your hits climb.
2. Your rule: drag one distance line across eight parcels. The best line gets 6 of 8. That rule is a model.
3. The machine's turn: it tries rules on 10,000 parcels; the error falls. Now named: example, feature, label, training.
4. The trap: a wiggly rule gets 8 of 8. Keep yours or ship the wiggly one? Commit. Eight new parcels: the wiggly one gets 3. Named: overfitting, held back rows, prediction.
5. The memo: Data, Train, Serve, Watch. Week 1 of 13. The first ticket, from Market.
Level 1 is Market, not parcels, so the first level never replays the tutorial. Parcels return in unit 2.

## Levels (39, in step with the section weights)
| Unit | Levels (idea ids, keyed in `src/content/coverage.ts`) |
|---|---|
| 1 lowcode, Market | model-type, threshold, transform, automl-or-api, pick-gemini, gemini-cost |
| 2 data, Freight | leakage, time-split, prep-tool, pii, notebook, experiments |
| 3 train, Play | model-family, overfit, tuning, train-fail, custom-training, accelerator, distributed, fine-tune |
| 4 serve, Bank | batch-online, containers, registry, rollout, serve-features, endpoint-scale, serve-hardware |
| 5 pipeline, Kepler | orchestrate, pipeline-cache, validate, same-prep, retrain-policy, cicd-ct |
| 6 monitor, Care | skew-drift, concept-drift, bias, explain, genai-guard, genai-eval |

Units are written from one brief (private notes, `pmle-unit-writer-brief.md`) and must pass `src/engine/gates.ts`: sourced facts, five or more incidents per idea with a near miss, answer slots spread, clues under 70 words, no dashes, current product names, and a launch where several designs pass, one is par, and no bot passes.

## Rules
- Zero knowledge assumed. Plain words first, with the exam term attached on first use ("false alarms (false positives)", "rows held back from training (the holdout)"); after that the exam term leads (`docs/voice.md`, exam words). A tested budget of at most 9 new terms named per level, its incidents included (`teachorder.test.ts`). 10 levels are still over it; each has a lower only baseline in `games/pmle/ratchets.json`, with the cap, the tell and slot ceilings and the plain telling ratchet. A pull request may lower those numbers, never raise them (`scripts/check-ratchets.mjs`).
- 2026 names: Gemini Enterprise Agent Platform, short Agent Platform (formerly Vertex AI), on first use in each unit "Agent Platform (formerly Vertex AI)". Managed Service for Apache Spark (formerly Dataproc). Managed Service for Apache Airflow (formerly Cloud Composer).
- No dashes in game copy. Exam style cases are allowed, and required in the Done checks, the incidents and the practice check: a short scenario, one goal sentence, then a short ask, with three or four options (four for pick two), as the official exam and practice sites read (`src/engine/examstem.test.ts`, `src/engine/gates.ts`). Copying real exam, practice site or course text is banned: every case is written for Tycho.
- Every fact cites a row in the facts table with a URL and a check date; a test fails on stale rows.
- Every guide objective and bullet maps to a level or incident; a test fails on a gap.

## Record and practice check (ported from the sister ADP game)
- `#record`: one card per unit, under its guide section and weight (read from `guide` in `src/content/coverage.ts`, so 13, 16, 21, 20, 18 and 13, which sum to 101 as published). Levels, first run right, incidents held, recall now, launch. A section is holding at every level, a launch that passes every check, incidents held 80% of the time and recall at 85%. Next hour points at the heaviest section not holding. Copy as text. Linked from the Path once a level is done.
- `#mock`: 15 of the game's own incidents from learned ideas, split by the guide weights (largest remainder: 2, 2, 3, 3, 3, 2 with every section reached), interleaved, unseen wording and cases the last check did not ask first. No diagram; a case's table or chart shows. No answers until the end, free to go back. Pace 2 minutes a question (the exam: 50 to 60 questions in 2 hours). Opens at 4 learned ideas, linked from the Path and the record.
- The check never moves the recall schedule (`finishMock` leaves memories alone, tested). It adds play minutes and a day played. The last 10 results are kept in the optional `mocks` field, so older saves still load.
- Both screens say it is practice in a game, counted in one browser, and not an exam score.

## Sources
Exam guide transcription and current names: private notes `pmle-exam-guide.md`. Council: `pmle-council-game.md`. Curriculum: `pmle-curriculum.md`. Google's official learning path was read for emphasis and naming only; notes stay private.
