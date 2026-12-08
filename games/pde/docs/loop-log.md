# PDE loop log

One loop: pick the weakest rubric dimension, fix it, test it (npm test, build, play it in the browser), have a reviewer check it, log it here, commit, push. A full judging round every 5 loops. The bar and the stopping rule are in docs/rubric.md.

Dimensions: 1 Motion, 2 Game loop, 3 Story, 4 Learning, 5 Smoothness, 6 Visual, 7 Copy, 8 Accessibility, 9 Accuracy, 10 Pitch.

## Next planned loops

Paused on 2026-12-07 after loop 64, at the main session's request. Round 6 judging was started on the loop 60 build (820bf66) and stopped unfinished: no round 6 scores exist. On resume, rebuild and judge round 6 afresh on the latest commit.

1. Round 6: a full judging round (five judges, two at a time) on a fresh frozen build.
2. Fold in the shared cast kit (shared/cast, commit 2bdbff0, steps in cast-ready.md in the notes folder): Portrait in place of Avatar, busts on story and launch-check screens, mood tied to each person's check. The Gemini coach is now on (c110553): check Why not that? and Say it back on the real build.
3. Loop 65: check loop 64's built links in the browser (not yet looked at), then the throughput readout and chart reveal from visual round 5 #6.
Then: recall that asks for the verdict before showing it (learning #5); the clock's bite (game designer #4); 1024 ending hero; type scale (visual #8); the Design launch's second route if an honest one exists.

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

## Loop 5: smoothness, tutorial to first incident (2026-12-06)

Weakest: Smoothness (the first incident replayed the tutorial's own 412 and 389 split).
- The tour now gives Rewards its own copy directly and names message, topic and subscription. The split is first met in the incident, where it is a discovery, not a rerun. One line bridges the two ("The tour showed how it should work. Here, Shipping and Rewards share one copy."); players who skipped the tour get a line without the reference.
- Keep it now uses the Freight tracking backlog, where more instances is right. The fix step's runner up wins here, so the step tests the difference instead of the same answer twice.
- Every level brief lists "New words in this level": the glossary terms its brief is the first in the course to use. A test caps it at 4 per level (the most is 3, Ingest 2 and Maintain 2).
- Glossary: instance, role; Dataflow Worker rewritten. Instance no longer uses the word copy, which the tour uses for subscriptions.
- Home teaser: plain labels (order feed, one copy) for a visitor who has met neither word.
- Reviewer (fresh context): skipped tour line, a giveaway in the Dataflow Worker line, dead code, focus lost after Connect, a note role on the panel. All fixed.

Checked: 116 tests, type check, tour and first incident played in the browser.

## Loops 6 to 10 (2026-12-06, committed together when the session hit its usage limit)

- Loop 6, Game loop: the correct option was the strictly longest in 65 of 116 questions. Now 26 (22%), strictly shortest 18 (16%), and none longer than every other by more than 20 characters. A test holds all three. A content writer replaced 25 trivia clue decoys ("holds stand-ups at 10", "pays in euros") with tempting technical ones, most pointing at the level's runner up.
- Loop 7, Game loop: the Launch twist is no longer named before the first launch; a chip says one fact changes an answer from the levels, and the result names the twist. Analyze 2 now teaches F33 (row policies stop materialized view and BI Engine speedups), so the hidden Analyze twist is fair.
- Loop 8, Learning: a missed first run is graded Again, not Hard. An idea learned today can come back once the same day, never straight after it was learned and never twice, so a first session has retrieval after onboarding. Two tests.
- Loop 9, Learning: the Done step asks why the fix worked before showing the idea, then shows "You said" beside it. Optional typing.
- Loop 10, Pitch: games/pde/docs/pitch.md: one line, audience, competitor table, logic model with DOI citations, evaluation plan, revenue path, honest limits. Share card part names now fit their boxes.

Checked: 121 tests and type check. Played in the browser: twist panel after an Ingest launch, the Done step's self explanation. Not yet: reviewer verdict on loops 7 to 9, a browser look at the share card, scores (judging round 1 incomplete).

## Loop 11: review fixes for loops 7 to 9 (2026-12-06)

Reviewer (fresh context) on loops 7 to 9, and the round 1 learning judge.
- Launch: after the first launch the chip names the twist. The result panel no longer claims the twist broke a check it may not have ("If a check failed, see whether this is why"). Analyze 2 already teaches F33 (loop 10), so the Analyze twist is no longer a gotcha.
- Done step: after Compare, focus moves to the idea panel so keyboard and screen reader users read "You said" and the idea before Continue. The box says typing is optional. Its border now meets 3:1 contrast.
- Recall test now pins Again (due within a day), not just "sooner than Good".
- First incident: the bridging line no longer says the two apps share one copy; the diagram shows it, and the player finds it.

## Loop 12: incidents stop naming their source before the answer (2026-12-06)

Weakest: Learning (6 from the learning judge: "Back from Just enough access" told the player which idea to use, so incidents tested matching, not retrieval).
- Level and On call incidents now say only "Something you fixed before broke again" or "Due today" before the answer, and name the source level after it.

Checked: 121 tests, type check.

## Loop 13: the last screens a buyer sees (2026-12-06)

From the round 1 buyer judge (Pitch 5, Visual 7).
- Share card: part names shrink to fit their box, then wrap; "Storage Transfer Service" no longer runs into "Datastream". Checked in the browser.
- The Design share headline and post say "I designed a bank's move to Google Cloud", which is what the player did, not "I moved a bank".
- One name for the cloud: Tycho Bank moves onto Google Cloud, where Tycho Freight already runs. The Path heading, the Done panel and the diagram labels say Google Cloud; "Tycho's cloud" is gone from what the player reads.
- Design diagram: the payments feed node no longer repeats its own name as its meter (Datastream shows "every change"). Links render after a passing launch; the dashed state the judge saw was a failing first launch, which is correct.

Checked: 121 tests, type check, Design launch and share card in the browser.

## Loop 14: every term defined, every wrong option explained (2026-12-06)

From the round 1 learning judge (Learning 6, Smoothness 7).
- Window labels in Ingest 3 incidents now read "Fixed windows", "Sliding windows", "Session windows", and each has a glossary line, so the terms list under the options defines them before the pick. insertAll has a line too.
- After any Try it or incident, "Why not the other 2?" opens to show what each unpicked wrong option would have done. Closed by default; the runner up is still explained in the main panel.

Checked: 121 tests, type check, Ingest 3 played in the browser.

## Loop 15: no keyword matching passes, and the keyboard path (2026-12-06)

Rubric 2 says no keyword matching may pass; round 0 listed accessibility gaps still open.
- A test runs two keyword bots over all 116 questions: one picks the option sharing the most words with the question, one with the idea itself. They score 25% and 29% against 33% chance; the test fails if either beats chance by 5 points.
- Launch: each pick is announced ("Work on it: Dataflow batch. Next: Write to BigQuery.") and focus moves to the next column's first option, or to Launch when every part is chosen. Before, focus fell to the page.
- Path: unit tabs follow the tab pattern: arrow keys, Home and End, one tab stop, a labelled tab panel.
- Launch chart: shape as well as colour. Passing designs solid, working ones hollow with a blue ring, broken ones small and grey (now 3:1 against white).
- Quiet buttons have a disabled style.

Checked: 123 tests, type check, launch picks and tab keys in the browser.

## Judging round 2 (after loop 15, 2026-12-06)

Five judges on the built copy, from fresh saves. Notes in `judging/round2-*.md`. The build they played predates parts of loop 15.

| Judge | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Game designer (Opus) | 7 | 7 | 7 | 7 | 7 | 7 | 8 | 7 | 7 | 8 |
| Learning scientist and PDE holder (Opus) | 7 | 7 | 7 | 7 | 7 | 7 | 8 | 7 | 9 | 7 |
| Buyer and hiring panel (Fable) | 7 | 7 | 8 | 7 | 7 | 8 | 8 | 7 | 7 | 7 |
| Three players (Sonnet) | 8 | 8 | 8 | 7 | 7 | 8 | 7 | 7 | 6 | 7 |
| Visual, motion, accessibility (Fable) | 6 | 7 | 7 | 8 | 7 | 6 | 8 | 6 | 8 | 7 |

Up from round 1 on Story, Copy and Pitch; nothing at 9 yet except the learning judge's Accuracy. Two accuracy flags were checked against Google's docs and are not errors: the streaming page now calls the REST method "Storage Write API (REST)", previously tabledata.insertAll; Dataflow's security page says Pub/Sub Subscriber is required to consume and Viewer only recommended.

Shared findings: the Design launch map blames the wrong part; the first incident repeats the tour's button; a missed first run promises a quick return that does not come in the same session; terms appear in Try it options and recall variants without a definition; diagram text too small outside the wide layout; launch result below the fold; launch slots add up with no trade-off; the clock has no teeth.

## Loop 16: readable diagrams and the launch result in view (2026-12-06)

Visual judge, rounds 1 and 2, top finding: diagram text rendered at 5.5 to 11.6 px.
- Diagram: the height caps that shrank tall layouts are gone. A diagram zooms up to 1.15, shrinks to fit a screen height, and never below the scale where its smallest text renders at 12.5 px; a layout wider than a phone scrolls sideways inside its card instead of shrinking. Small text is now 14 units, nodes 160 wide, and two nodes side by side fit a 375 px phone.
- Packets: the budget is shared across every flowing link, at least one each, so the newest link is never dead.
- Launch: the result sits directly under the diagram, takes focus and scrolls to the centre of the screen. Launch again turns quiet, so the next step is the one primary button.
- Level Done names what comes next ("Next: Billing reads it too. Two apps, one feed."). The status region clears on every route change.

Checked: 123 tests, type check; rendered text measured at 1440, 1348 and 375 on level, path and launch screens (smallest 12.5 px, no page overflow); launch result focus in the browser.


## Loop 17: coverage gaps closed with recall incidents (2026-12-06)

Learning judge, rounds 1 and 2: whole exam topics had no item at all. A writer added ten incident variants, each on a fact row read on Google's docs today, each wrong option the right answer elsewhere in the course.
- Store (lookups): Firestore for offline phone saves, Memorystore sorted sets for a live leaderboard, AlloyDB columnar engine for reports on live PostgreSQL, ACID across rows (Spanner, where Bigtable is atomic per row only).
- Maintain (orchestrate): CI/CD for DAGs with Git and Cloud Build; Cloud Data Fusion for a team that draws pipelines.
- Analyze (BigQuery ML): embeddings, VECTOR_SEARCH and retrieval-augmented generation.
- Design: an organization policy for data residency; Managed Service for Apache Kafka for a lift with no code change; Hadoop jobs to Managed Service for Apache Spark.
- Facts F83 to F94; 23 glossary lines so every new product is defined on first sight; coverage.md regenerated from coverage.ts.

Reviewed: each item read for accuracy against the round 2 accuracy brief (subscriber vs viewer, insertAll naming checked live in the same pass). Checked: 123 tests, type check.

## Loop 18: the map blames the part that failed (2026-12-06)

Game designer and buyer, round 2: on a failed Design launch the Transfer Appliance turned green while Dana failed, and Analysts turned red while Theo passed. The capstone pointed at the wrong cause.
- Design: each part is tinted by its own check. The appliance and the desktop copy go red and say how long they take ("about 5 weeks", "about 9 months"); Analysts goes red only when card numbers reach them.
- Ingest: Editor or Admin on the whole project now shows on the map, on the link the job reads through, in red. Before, Theo's failed check had no mark on the map.
- A new test walks every design of all five launches: any design failing the job, Dana or Theo shows red somewhere; any design passing all four shows none. It found the Ingest gap.
- The bank's open conditions on the Design result are a list, not a run-on sentence ("breaks., Store:"). The ending hides "What you built" when there is nothing to show.

Checked: 129 tests, type check.

## Loop 19: the recall promise is kept (2026-12-06)

Buyer, players and learning judge, round 2: a missed first run says the idea "comes back soon", then the Path said "On call is quiet, next incident tomorrow" and two levels opened with nothing. The tour's Keep it, seconds after learning, counted as a full review, so a miss was forgotten.
- A missed first run comes back at the start of the very next level. Other ideas learned today still wait for one level in between.
- A right answer the same day as learning is a learning step: it keeps the schedule, so a missed idea is still due tomorrow. A same-day miss still counts. An idea comes back at most once a day (a new `shown` field; old saves fall back to the previous rule).
- A right pick with a weak clue score (under half the points) is learned as Hard, so it returns sooner than a clean win.
- The Path says "Your next level opens with one of your ideas, back as an incident" when one is ready, instead of "On call is quiet".

Checked: 132 tests (three new recall tests), type check.

## Loop 20: every word defined, three options at most (2026-12-06)

Players, learning judge and buyer, round 2: GroupByKey, dead-letter topic, ordering key, seek, BigLake, Parquet, Bucket Lock and UUID appeared with no definition; nine Try its broke the no four-option rule.
- 35 glossary lines added, among them Cloud Storage, API, SQL, IAM, Cloud EKM, CSV, PostgreSQL, the BigQuery ML functions, TimesFM, PyTorch, SHA-256 and HMAC-SHA-256. Every one is tappable wherever it appears.
- A new test scans every level and every incident for product names and code words (CamelCase, capitals, dotted functions) and fails on any without a glossary line, apart from units and SQL keywords.
- Every Try it and incident now has three options: the answer, the runner up and the most tempting other. Cut: Viewer and Admin (Ingest 2), session windows (Ingest 3), the REST write (Ingest 4), Cloud SQL (Store 3), leave it (Store 4), masking (Analyze 2), the custom quota (Maintain 2), Datastream (Design 3), quality scans (Design 4), Editor from one incident. A test holds the rule. The slot test now allows two answers in one slot of four questions, the fewest three slots allow.

Checked: 134 tests, type check; each cut checked against its level's why and setup.

## Loop 21: review of loops 16 to 19 (2026-12-06)

A fresh reviewer read loops 16 to 19 and found these; all fixed.
- Change orders moved the blame but not the red: after "two months" a passing appliance design showed red; after "outside" a CMEK design failed Theo with nothing red. A verdict now carries `parts`, which part held; change orders override it, and Design and Store tint from it. Analyze's "speedup off" is amber, not red: it costs money, it does not fail a check. The map test now walks every design under every change order too (143 tests).
- Tall diagrams put link labels on the link and reserve their width, so "Editor, whole project" no longer spills past the frame on a phone. The minimum width rounds up, so text never lands at 12.48 px.
- Launch: Improve and Go for par move focus to the first part; Launch again keeps the last result on screen until the new one is revealed; the outcome is read once, when focus reaches it.
- Recall copy: a right answer to an idea learned today says it still comes back tomorrow, instead of "spaced further out".
- Content: Datastream's sources are "databases such as MySQL, PostgreSQL, Oracle and SQL Server"; AlloyDB's reports are kept off checkout by a read pool, not by the columnar engine alone. Ten glossary lines: brokers, plugins, sink, logistic regression, vector, query job, Oracle, SQL Server, Redis, read pool.

Checked: 143 tests, type check; launch focus and label fit at 375 px in the browser.

## Loop 22: the tour no longer hands over the first incident (2026-12-06)

All five judges, rounds 1 and 2: the tour's last button read "Give Rewards its own copy, rewards-sub", and two minutes later the first incident's answer was the same words; the Find step then named the cause before Fix it began.
- The tour's second app is now Receipts, which emails each customer. Its button reads "Hook up Receipts", and the diagram shows receipts-sub appear. The idea is shown, not handed over as a phrase.
- The first incident keeps Shipping and Rewards on one orders-sub, so its answer has to be carried over from Receipts to Rewards: the same idea on new names.
- Find it ends on the evidence ("Every order reached one app or the other, never both"), not on the cause.

Checked: 143 tests, type check.

## Loop 23: journey order, and the bank introduced before its list (2026-12-06)

Players, round 2: unit tabs read "Exam section 2, 3, 4, 5, 1", which confused all three; Dana's "The bank sent us a list" came before any bank was introduced.
- Unit tabs read Part 1 to Part 5 in play order. The unit header says "Part 1 of 5 · exam guide section 2", so the exam mapping stays visible without driving the order.
- Dana's tour line now introduces Tycho Bank as Tycho's sister company that wants to move onto Google Cloud, then its four conditions.

Checked: 143 tests, type check.

## Loop 24: the Launch build moves (2026-12-06)

Visual judge, rounds 1 and 2: while building a Launch, links stayed grey and dashed with no packets until Launch, and the build tint was invisible (it faded the opacity of a white fill on a white card).
- While you build, every link whose two ends are built runs one packet. Each pick answers on the map: the running count went 2, 3, 3, 5, 5 over an Ingest build. Launch still decides whether the whole design holds; red and green arrive only then.
- The build tint is a real colour: a new part glows blue (#E8F0FD, the spec in docs/motion.md) as its first packets arrive, then settles to its own fill. Checked by seeking the animation: white at 0, blue at 40%, the part's own colour at the end.

Checked: 143 tests, type check, packet counts and tint keyframes in the browser.

## Loop 25: a share card worth posting (2026-12-06)

Buyer, round 2: the card led with "2 of 4", said "Missed speed and cost" when cost was "Not scored", and had no way back to the game.
- The big line is the best true thing: "Par" when found (the cheapest design that passes all four), then "4 of 4" for a clean first launch, then the first try's score.
- "Missed" lists only checks that failed; a cost check not scored is not a miss.
- The card and the post text print the play link, foldmyjeans.github.io/tycho/pde.
- The par line fits the card at every unit's longest bill (measured: 688 and 880 px of 904).

Checked: 143 tests, type check, text widths measured in the browser.

## Loop 26: the clock has teeth (2026-12-06)

Game designer, round 2: the calendar moved by unit, not by result; retries were unlimited, so 31 January could never be missed and a failure cost the story nothing.
- The plan starts with five weeks to spare before the bank's lease ends. Every launch whose first try fails a check costs a week of rework. Retries stay free in play; only the calendar counts the first try.
- The launch result says so the moment it happens ("That cost a week ... 28 days to spare"). The Path shows days to spare beside the bank conditions met. The ending's stamp says how close it was: "Five weeks to spare. Every launch held on the first try", "14 days to spare", or "No days to spare".
- A test holds the arithmetic: five weeks, a week per failed first launch, never below zero.

Checked: 144 tests, type check.

## Loop 27: the clue verdict reads as sentences (2026-12-06)

Players, round 2: the clue score was a bare number and the per-phrase notes read like codes. Visual judge, round 2: phrase targets were small, a pick made no announcement, and there was no way past the header with a keyboard.
- The score says what happened: "You found 3 of the 4 phrases that decide it, and 1 pick was only detail, minus 1. Owner right on 2 of 3."
- Each phrase gets one sentence: what it decides, whose concern that is, and what you did with it ("You picked it", "You missed it", "You said Dana").
- Picking or dropping a phrase is announced to screen readers, with where to choose its owner.
- Phrase targets are at least 24 px tall without moving the text.
- A skip link ("Skip to the game") is the first stop for the keyboard and moves focus into the screen.

Checked: 144 tests, type check.

## Loop 28: the ending has a climax (2026-12-06)

Game designer, round 2: the ending was a static diagram and three signed lines; nothing marked the bank's four conditions closing or the old data centre going dark. Visual judge, round 2: the results chart had no par label and its grey dots were too faint.
- The ending opens on the bank's four conditions. Each one stamps Met in turn (350 ms apart), then the old data centre's rack lights go out one by one and the rack dims. The sign off starts only after that, at 2.6 s. Screen readers hear "All 4 bank conditions met. The old data centre is powered off."
- Reduced motion shows the finished state at once.
- The results chart labels the par dot "Par", and broken designs are a darker grey.

Checked: 144 tests, type check, the ending at 1440 with a seeded save (five cards, stamps and dimmed rack after the animations finish).

## Loop 29: a second try, and round 3's bugs (2026-12-06)

Learning judge, rounds 2 and 3: a miss got no second try ("Run the fix" played the answer), and "Why not the others?" listed the runner up again after the panel had just explained it. Game designer, round 3: after a change order's second try the result read "You changed 0 of 4 parts". Buyer and game designer, round 3: the ending's "What you built" cards clipped their diagrams, and the hero map showed the base design after the player passed a change order.
- After a wrong first run: "Pick again" or "Show me the fix". Picking again locks the wrong option, plays the second pick's own consequence, then the fix if that missed too. Only the first run is graded; the screen says so.
- The why-not panel leaves out the runner up whenever the panel above already explained it, and leaves out every option already run.
- Change orders count changed parts against the passed design, not the last try.
- The ending's hero map is the design live now: the latest launch of the last unit that passed all four, change orders included. "What you built" cards are at least 520 px wide (one column below that), so no diagram scrolls sideways (measured at 1440 and 800).
- The same-day recall line no longer promises "tomorrow"; it says a right answer today does not push the idea further out.

Checked: 144 tests, type check, the second try played in ingest-3 (states and focus measured), ending grid at 1440 and 800.

## Loop 30: the gap incidents reach every player (2026-12-06)

Learning judge, round 3 (its biggest lever): the ten incidents that close exam gaps (Firestore, Memorystore, AlloyDB, ACID, Data Fusion, CI/CD, RAG, residency, Kafka, Hadoop) sat last in their queues, so with three to five reviews before an exam most players never met them. They also arrived as "Something you fixed before broke again", and a miss counted as a lapse of an idea about something else.
- content/teaching.ts lists every variant that brings in something the level did not teach (the ten, plus dead-letter, ordering, replay, Spanner, Bucket Lock and BigLake).
- An idea's first showing still tests it as taught. From the second showing, teaching variants come first, one per showing, until all are met.
- Their first showing is framed "New at Tycho: an idea you know meets something you have not seen yet", in levels and On call. A miss there does not count against the idea or move its schedule: "New to you, so this miss does not count against the idea."
- A test walks every idea: the first pick is never a teaching variant (where a plain one exists), and every teaching variant is reached in the next showings. A second test holds the grading.

Checked: 147 tests, type check.

## Judging round 3 (after loop 25, 2026-12-06)

Five judges on the frozen build of loop 25, each on its own origin and from a fresh save. Notes in `judging/round3-*.md`. Loops 26 to 30 landed while they played, so some findings were already fixed when they arrived (the clock, the ending climax, the second try, the change order counter, the clipped ending cards).

| Judge | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Game designer (Opus) | 8 | 7 | 7 | 7 | 8 | 7 | 8 | 7 | 8 | 8 |
| Learning scientist and PDE holder (Opus) | 7 | 7 | 7 | 7 | 8 | 7 | 8 | 7 | 9 | 7 |
| Buyer and hiring panel (Fable) | 8 | 7 | 8 | 8 | 8 | 8 | 8 | 7 | 8 | 7 |
| Three players (Sonnet) | 8 | 7 | 8 | 7 | 8 | 7 | 7 | 7 | 7 | 7 |
| Visual, motion, accessibility (Fable) | 7 | 8 | 7 | 8 | 7 | 7 | 8 | 7 | 8 | 7 |

Up on Motion, Smoothness and Visual; no 6 left. The learning judge checked 26 claims against live docs and found none wrong. Still under 9 everywhere except that.

Shared findings, by how many judges raised them:
- Core loop (four judges): the launch adds up separate slot answers, one winner per slot, and is solvable from the visible prices; the clue game grades nouns and decoys are bare numbers (the clue rewrite answers this).
- Launch layout (visual, players): the tall Ingest diagram scrolls away while you build, at 1440 too; on a phone the verdict is above the view.
- Learning: gap incidents last in queue (loop 30), no second try (loop 29), launches never feed memory, Ingest 3 and 4 have no "New words" list, feedback gives away the next question.
- Story: the clock has no teeth (loop 26), the ending is thin (loop 28), the ending map shows the old design and "300 TB on site" (loop 29 shows the live design).
- Pitch: no pilot data, no price, no verifiable results page for a hiring manager.
- Small: level h1 reads "Try it" and "Done"; the rush bead chain; the tint does not keep its blue; a $0 Dataflow option; Theo passes when nothing is built.

## Loop 31: the Launch build stays in view (2026-12-06)

Visual judge, round 3 (its biggest lever), and players: the Ingest launch diagram took its tall layout even at 1440 (318 by 507 px in the right column), so the options started at y=868 and every pick built a part above the viewport. On a phone the diagram was fully off screen by the last pick.
- The launch map now spans the full width above the brief and the options. With the room, it takes its wide layout: 316 px tall at 1440, 271 px at 1024.
- While you build, the map sticks to the top whenever it takes under half the screen, on a band of page colour, so options scroll under it. After Launch it lets go, and the result card sits beside the brief, under the map.
- Measured on the Ingest launch: at 1440x900 the options start at y=591 with the map on screen; at 1024x768 at y=615; at 375 the map (260 px) sticks once reached, leaving about 550 px for parts and options, with no sideways page scroll.
- The chart legend's grey dot matches the darker chart grey.

Checked: 147 tests, type check, layout measured at three sizes.

## Loop 32: packets you can count, a tint that stays, a level that keeps its name (2026-12-06)

Visual judge, rounds 2 and 3: rush hour and the ending ran 20 packets at 0.6 s trips with r=6 dots, which read as a black bar; the build tint faded back to white by 1.7 s, where docs/motion.md says the part keeps it. Visual and buyer: the level heading became "Try it" and "Done" and lost the level's name.
- Every diagram holds at most 12 packets, rush hour included, and a link carries at most one dot per 40 units of its length (one or two on a short link). Dots are r=4.5. Trips never go under 1.2 s; rush hour runs faster within that floor. Measured on the ending: 7 to 10 packets per diagram, 1 or 2 per link.
- A part you build tints #E8F0FD as its first packet arrives (250 ms, at 850 ms) and keeps the tint until a result colours it.
- The level heading is always the level's name. The step sits in the line above it ("Ingest · Level 3 · Try it") and in the step bar.

Checked: 147 tests, type check, packet counts in the browser.

## Loop 33: twenty new clues (2026-12-06)

Round 2 and 3, four judges: the clue step re-asked the Try it in the same setting, the decoys were bare numbers (drop every number and score full marks), the real lure could not be tapped, and 31 of 56 deciders belonged to "the job" with 18 carrying an "or" owner.
- A writer agent rewrote all 20 clues. Each is set at a different Tycho company or app from its Try it, has 2 or 3 deciders that state a number, a must or a never, a tappable lure that argues for the runner up (picking it costs a point), and one decoy an engineer would weigh. No clue uses an alternative owner; every clue has a decider owned by Dana, Priya or Theo except fanout and recovery, where every honest decider is the job's.
- A fresh reviewer checked them against Google's docs. It found one wrong reason (the orchestrate lure said Workflows needs a hand built loop to wait for a file; an Eventarc trigger starts it when the file lands, so the reason is now that Workflows keeps no runs by date to rerun) and four unfair clues, all fixed: a row access lookup table that made the lure decide, a lifecycle report that let Coldline win, lineage added to the govern verdict that the Try it teaches as wrong, and a speed decider pointing the wrong way in Ingest 4 (now a regulator's fine, and the clue moved off the bank ledger an incident already uses).
- Owners fixed where they were wrong (four phrases), owner names no longer sit beside their own phrase ("Finance", "the legal policy", "the head of retention"), a few decoys now carry "must" and a decider "already", so the wording alone does not sort them.
- New glossary lines: Eventarc, backfill, transfer agents, Cloud Logging. Terms in the clue's scenario, each phrase's reason and the verdict can now be tapped (they could not before).
- The Path opens at the top with its heading in view and scrolls only if the next step would be below the screen.

Checked: 147 tests, type check, all 20 scenarios read with their phrases filled in.

## Loop 34: the capstone needs two parts to agree (2026-12-06)

Game designer, rounds 2 and 3 (biggest lever both times), with the buyer and players: the Design launch added up separate slot answers, one winner per slot, and was solvable from the visible prices.
- The live payments feed and the card-number cleaning now decide together. De-identifying as the notes load cleans what loads; Datastream straight into BigQuery writes each new payment's notes as typed (it offers only merge or append-only writes, F95). So the cheapest pairing, and the one each level would suggest on its own, fails Theo: "The history was cleaned as it loaded, but Datastream writes each new payment straight into BigQuery, card numbers as typed."
- A new feed option passes: Datastream into Cloud Storage, then a Dataflow job that de-identifies card numbers and writes BigQuery ($650). The brief says the notes arrive "in the history and in new payments every day", so the clue is there to read.
- The map blames the feed (red, "card numbers as typed") and keeps the cleaning step green. When the history moves, its node reads "300 TB, moved" instead of "on site".
- 144 designs, 2 pass; par is $4,730 (Storage Transfer, Datastream and Dataflow, CMEK, load-time de-identification). The budget is $5,500 so the External Key Manager design still passes above par, and the "outside" change order still has an answer. No habit bot passes; a random clicker passes under 1%.
- Tests: the coupling, the blame on the map, and the new counts.

Checked: 148 tests, type check, the old par design played in the browser.

## Loop 35: autoscaling is seen before it is chosen (2026-12-06)

Game designer, rounds 2 and 3: the Ingest launch asks for workers, but autoscaling was never shown in a level, and the option text gave the answer ("The first few minutes after 7:00 run late"). Players, round 3: "Dataflow, streaming" showed $0, which reads as free.
- Ingest 3's "7:00, rush hour" scene now shows Horizontal Autoscaling at work: pings-sub builds a backlog at 7:00, the Dataflow job grows from 2 to 5 workers, and they go again by 9:00; the first minutes after 7:00 run late while the new workers start (F96).
- The autoscaling option no longer states its own weakness; the launch result and the change order still say it.
- Dataflow streaming shows "plus workers" in place of $0.

Checked: 148 tests, type check.

## Loop 36: a record a manager can read (2026-12-06)

Buyer, rounds 2 and 3 (biggest lever in round 3): a hiring manager could not trust a result; the share card is a self-made image with no record behind it, and the event log was read only by On call.
- "Your record" (#record, linked from the Path and the ending) is built only from the saved log: first-run Try it accuracy per exam guide section with the section's exam weight (the answer before the consequence was shown; replays do not count), clue points, recall accuracy on ideas that came back days later, first-launch score, best, par and change orders per unit, and how often "Sure" was right.
- It says what it is in its first lines: recorded in this browser, the dates and days played, a measure of design judgement on scenarios, not running Google Cloud by hand, not a certificate, unofficial.
- "Copy as text" gives a plain summary to paste into a message or an application; "Print or save as PDF" prints the tables without the game around them.
- The log now keeps the last 3,000 events (was 400), enough for a whole course and months of On call.
- The pitch names the record and the new design count (2 of 144).
- A test builds a record from real game calls: a replay is ignored, sections and launches read right, and the text has no dashes and states its limits.

Checked: 149 tests, type check, the screen at 1440.

## Loop 37: the owner counts (2026-12-06)

Game designer, rounds 2 and 3: "Owners are practice: they do not change your score" made half of every clue free to skip.
- A clue is now out of twice its deciding phrases: a point for each phrase found, a point for each owner named right, minus one for each detail picked. The instructions say so before the first tap, and the result says how many owners were right.
- The level summary, the weak clue check (under half) and the record all read the new total, so a player who finds phrases but guesses owners now comes back to that idea.

Checked: 149 tests, type check, a clue played in the browser (2 of 2 phrases, 1 owner right, 1 detail: 2 of 4).

## Loop 38: the result says what failed (2026-12-06)

Buyer, rounds 3 and 4: "The move or the payments feed is too slow" when the game knows which, and the job line said the notes were clean while Theo said the live notes were not. Players, round 3: Theo passed designs that built nothing he could judge. Game designer, round 4: the feed option named the answer ("a Dataflow job that de-identifies card numbers").
- Under a failed launch the summary names only the checks that were scored and missed: "Missed: Dana and Theo."
- Theo is "Not scored" when no job reads the pings (Ingest, straight to BigQuery or a BigQuery subscription), as Priya is before the job works. No more free tick.
- Headlines name the failing part: "The 300 TB move misses the two weeks", "The payments copy runs a day behind", "Google still holds the keys", "card numbers reach analysts"; Ingest says how late the map is, or that it has gaps, or that it stays blank.
- The feed option is "Datastream into Cloud Storage, then a Dataflow job into BigQuery": a job that can change each row, not a promise to clean. The result says the rest.
- The job line no longer claims clean notes when Datastream writes the live ones raw. The capstone node reads "cleaned on the way" or "raw card numbers", short enough not to be cut.
- The Pub/Sub access clue says "nothing else in Pub/Sub", not "nothing on the project".

Checked: 152 tests (3 new: Theo unscored, Design headlines, no green headline on a failing Ingest design), type check, every headline per unit counted in the browser.

## Loop 39: cloud save and the player hub (2026-12-06)

The main session asked for it: Google sign in, progress that follows the player, and the hub's stats.
- engine/cloud.ts creates the PDE cloud save (game 'pde', key tycho.v1). Every save queues a cloud write; Start over replaces the cloud copy. A copy that is further along loads into the running game.
- Stats for the hub: levelsDone, levelsTotal, launchesDone, launchesTotal (unit launches only), ideasLearned, streakDays, plus daysPlayed, launchesAtPar, reviews. The winning copy is decided by levels, passed launches, reviews and days played.
- Settings has a Your account block, shown only when cloud save is on and the page is on the Tycho site or localhost: Sign in with Google, the status in plain words, Sign out, Your progress (the hub), delete this game from the account behind a confirm, and the privacy page. The footer says where progress is kept.
- The save check moved to game.ts (fromSave) so the store and the cloud share it.

Checked: 152 tests, type check, build. Not yet played in the browser; no sign in was tried.

## Round 4 (2026-12-07)

Judged on the loop 35 build (cddbab5); usage ran out mid round; the learning and player judges finished after the restart, still on that build. Full notes in `judging/round4-*.md`.

| Judge | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Game designer (Opus) | 8 | 7 | 7 | 7 | 8 | 8 | 8 | 7 | 8 | 8 |
| Buyer and hiring panel (Fable) | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 7 | 8 | 7 |
| Three players (Sonnet) | 8 | 7 | 8 | 7 | 8 | 7 | 7 | 8 | 8 | 7 |
| Visual, motion, accessibility (Fable) | 7 | 8 | 8 | 8 | 7 | 7 | 8 | 7 | 8 | 7 |
| Learning scientist and PDE holder (Opus) | 7 | 7 | 7 | 7 | 8 | 7 | 7 | 7 | 9 | 7 |

No critical finding and no wrong fact. Lowest: Core loop, Learning, Accessibility and Pitch at 7. Shared findings: launches can be solved by reading the option text; the launch map leaves the screen at 1024 and on phones; the capstone node label was cut; recall repeats the level's question; no New words at levels 3 and 4; Theo passed empty designs; the record and pitch evidence. Learning: the best players never meet some gap content (lookups queues 5 teaching variants on one memory), a missed new idea is not served again, launches never feed memory, the lure feedback says "only detail". The learning judge checked 24 claims against Google's docs and found none wrong. Already fixed by loops 36 to 38: the record page, owner scoring, the fail copy, Theo's empty pass, the cut label, the stale pitch number.

## Loop 40: cloud save checked, and the ending tile (2026-12-07)

- Played signed out on the dev server: Settings shows Your account with Sign in with Google and the privacy link; no Firebase code downloads; the hub summary is written to this browser. On a preview host (NAME.localhost) the block stays hidden. Nobody signed in.
- ideasLearned counted only memories, so a save whose levels were done before memories existed read 0. It now counts the larger of levels done and ideas in memory.
- The Maintain ending tile no longer repeats its label as its value ("Who hears: Alert to on-call", "Undo a bad night: 7-day window"). Game designer, visual and players, round 4.
- Tests for the hub stats: the keys, the score growing with progress, change orders not counted as launches, unreadable saves.

Checked: 155 tests, type check, the account block in the browser.

## Loop 41: the Gemini coach, and the data intelligence framing (2026-12-07)

The main session asked for it; the shared coach is in shared/coach (docs/coach.md).
- After a missed Try it, once the fix is shown: "Why not that? Ask the coach" explains why the fix fits and the pick does not, from the level's own text only (setup, every option's consequence, the why).
- On the Done step, after "Compare with the idea", a player who typed a line can check it with the coach. The verdict is feedback only, said so on screen, and never changes a score.
- The first use asks for consent with the coach's own consent text; Settings has the same switch and the calls left today. Every coach answer is labelled "Coach, powered by Gemini" and announced politely. Signed out, it says so with a link to the Tycho home page to sign in.
- All of it stays hidden until the App Check key is set, and on preview hosts.
- Copy follows the hub: "A data intelligence game" on the landing kicker, the footer, the page description and the share card.

Checked: 155 tests, type check. The coach itself cannot be seen until its key is set.

## Loop 42: every player meets the new things (2026-12-07)

Learning, round 4 (biggest lever): the 16 incident variants that bring in something new (Firestore, AlloyDB, dead-letter topics, Data Fusion and so on) rode on their idea's own schedule, so a player who never missed reached 10 of 16 in 60 days. A new thing missed on first meeting was never served again, though the game said it comes back.
- Each idea now has a second clock for its new things. From the idea's first review on, one new thing comes back every 3 days, missed ones first, until each was met and got right once. It comes at a level's start or in On call, never the same day the idea already came back, and it leaves the idea's own spacing alone.
- A perfect player, one level a day then On call, now meets all 16 by day 25. On call stays at 3 calls a day or fewer.
- The copy says what is true: "Back from last time" on a second meeting; "comes back in a few days, until you get it once" after a miss; "the idea keeps its own schedule" after a right answer. The shift summary no longer calls a miss that does not count a miss. A same-day look back is no longer labelled "Due today".
- Tests: reach in days for a perfect player; a new thing missed once comes back until right, with no lapse on the idea.

Checked: 157 tests, type check, a new thing served and missed in On call in the browser.

## Loop 43: a change order is done at its new par (2026-12-07)

Game designer, round 4 #2: launching the old design under a change order scored "First try: 4 of 4" under "One fact changed. Fix your design." Players and game designer #1: the feed options described what they solve.
- A change order asks for the new par ("One fact changed. Find the new par."). An unchanged design that still passes says so: "Your old design still passes, at $4,730. The new fact makes a cheaper design possible: par is now $3,080. The order is done at par." The chip reads "4 of 4, not par".
- The record counts change orders at par, as the Path already did.
- The two Datastream options say what they are, not what they solve: "straight into tables" and "landing as files first". Knowing that Dataflow can clean rows on the way is now the player's part.
- A test: no unit's par design is par under any of its change orders.

Checked: 158 tests, type check, the two months change order launched unchanged in the browser.

## Loop 44: the launch map holds still and stays in view (2026-12-07)

Visual, round 4 (biggest lever): at 1024 by 768 the Ingest map flipped from wide to a tall column when the fifth part appeared, the stage grew from 203 to 537 px, stopped sticking, and the last pick was made with the map off screen.
- The launch map is laid out once from every design that could be built, so no part ever moves while you pick.
- On screens 600 px and wider it may shrink a little further before it turns tall (text stays at 12.7 px or more), and its height is capped at a third of the screen, so it always sticks.
- Measured at 1024 by 768: the stage is 304 px from the first pick to the last and sticks at the top when you scroll. At 1440: Design 218, Ingest 260, Store 306 px, all sticking, text 15 px or more.
- Phones keep the readable tall map for now: a capped map there shrank node text to about 7 px. A compact pinned strip for phones is planned.

Checked: 158 tests, type check, all of the above measured in the browser.

## Loop 45: a failed launch is a test too (2026-12-07)

Learning, rounds 3 and 4: launch results never reached memory. Learning round 4 #5: the clue's lure was called "only detail", the wrong category.
- Each launch slot names the level ideas it tests (17 slots across the five units). A failed first launch brings forward the ideas behind every slot whose pick no passing design shares: they come back on call now. It is not a lapse, since a launch mixes several ideas at once, and a change order does not do it.
- The "That cost a week" panel names them: "These levels come back on call: “Yesterday, not forever” and “Ten milliseconds”."
- The clue's lure now reads "sounds like it decides it, but it does not here", and the score line says picks that "do not decide it", not "only detail".
- A test: a failed Store launch brings lookups forward without a lapse; a passing design sends nothing back.

Checked: 159 tests, type check, a failed first Store launch in the browser.

## Loop 46: accessibility leftovers (2026-12-07)

Accessibility sat at 7 with every round 4 judge. Visual and players listed the leftovers.
- "Pick again" puts focus on the first option still open, not on the page body.
- Each step of a level starts with an empty status region, so "2 of 2 found" is not read out again on the next step (screens already cleared it).
- A key hint under the options, "Keys: A, B or C to pick, Enter to go on", shown only where there is a keyboard and a pointer, hidden from screen readers (the buttons already say their letters).
- The browser tab names the screen: "Just enough access · Tycho", "Ingest launch · Tycho", "On call · Tycho".
- "Priya's budget" sits above the chart, where no dot can be under it (measured: no dot overlaps it).

Checked: 159 tests, type check, each item in the browser.

## Loop 47: new words before the first pick (2026-12-07)

Buyer, players and learning, rounds 3 and 4: levels 3 and 4 had no New words list, so "sliding windows", "global window", "exactly-once" and "at-least-once" were first met as answers.
- The New words list at the start of a level now takes its terms from the brief and the option labels, everything read before the first pick: brief words first, then option words while there is room, four at most. A base word comes before the words built on it ("windows" before "fixed windows").
- Ingest 3 now opens with windows, sliding, fixed and global; Ingest 4 with the Storage Write API, exactly-once, at-least-once and load job. Words left out by the cap keep their tap-to-define line under the options.

Checked: 159 tests (the four-word cap holds for all 20 levels), type check, Ingest 3 in the browser.

## Loop 48: no answer given away, no answer repeated (2026-12-07)

Game designer, rounds 3 and 4 #4: the first incident's Fix feedback said "More instances help one app keep up" one step before Keep it asked exactly that, and the first recall of an idea could repeat its Try it, answer and all.
- The Fix feedback now says only why another instance does not help here ("would only split the orders three ways"). What instances are for is left to Keep it to ask.
- An idea's first recall treats the level's own Try it as the last showing, so it never has the same answer. Before: 3 of 20 ideas came back first with their Try it's answer (Just enough access among them). Now: none. The first recall is still a plain variant, never a new thing.

Checked: 159 tests, type check, all 20 first recalls counted in the browser.

## Loop 49: an honest record and an ending that matches the play (2026-12-07)

Round 5 game designer #4, #5 and #8, learning #4 (both judged on loop 45's build).
- Record: recall counts an incident only on a later day than the idea was first met, and never a first meeting with a new thing (the incident log now marks those). Before, one day of play could read "Recall right 3 of 3, 100%".
- Priya no longer says "Nothing that passes all four costs less" under a design that fails a check: she names par instead. A test runs every design of every launch.
- Change orders: "The order is done at par" read as done. It now says "Reach the new par to close this order".
- Ending: Dana's line follows the play. "Two months, not two weeks" only when the live design moved the history by appliance, and the weeks of rework are named, with "not one day left on the lease" at zero. The old data centre and the hero map now agree: the payments database "moved out last".

Checked: 162 tests, type check, the ending read in the browser on a save with one slip and the two-month order launched on the old design.

## Loop 50: an idea comes back at most once a day (2026-12-07)

Round 5 learning #1 and #2, the learning judge's biggest lever. A failed launch on a learning day brought an idea forward, and a right answer the same day left it due, so On call served it again and again ("1 incident waiting" after every shift). A missed new thing did the same, so one sitting could mass five new things.
- A same-day step (a right answer on an idea already reviewed today, or a miss on a first meeting) that would leave the idea due now makes it due tomorrow.
- On call skips any idea already shown today, as level openings already did. "Next one comes back" says tomorrow for those.
- A failed launch brings an idea forward to now only if it was not seen today; otherwise to tomorrow.
- On call no longer says "spaced further out" for a same-day right answer: "You met it earlier today, so it comes back tomorrow to count."

Checked: 165 tests (three new: the judge's endless shift, a launch on a learning day, a run of misses on new things), reach still 16 of 16 by day 25, type check, On call opened in the browser.

## Loop 51: clues you cannot solve from the wording (2026-12-07)

Round 5 game designer #2 and #3. Deciding phrases leaned on "never", "must" and "only" (29 of 53, against 8 of 40 decoys), so a player could score a clue by tapping the absolutes. And Ingest 2's explanation named the case an On call card asks about.
- 13 deciding phrases rewritten as plain facts ("A top up written twice shows the customer the wrong balance", "signed a contract that keeps its bookings from rival hotels", "is due in 3 months"). 
- 5 decoys now carry an absolute ("600 a second, and the board must keep up with every one", "400 a minute, and none may be lost"), with their why saying why that still does not decide.
- Now 16 of 53 deciding phrases and 12 of 40 decoys carry an absolute, about 30% each. A test holds the two rates within 10 points.
- Ingest 2's why no longer says what Pub/Sub Editor is for: "Editor would also let it create and delete subscriptions, which it never does." The On call card that asks when Editor is right stays a real question.

Not done: a second passing route in the Design launch. Every honest second route needs Sensitive Data Protection to clean BigQuery tables in place, and its de-identify action works on Cloud Storage only, so it would be a wrong fact. Kept on the list in case the brief itself can change.

Checked: 166 tests, type check, all 20 clue scenarios printed and read with their phrases in place.

## Loop 52: a record a manager can read as written (2026-12-07)

Round 5 buyer #3, #4 and #5.
- The copied record: "1 day played", sections not played read "no levels played yet" and "no recall yet" instead of "0 of 0", recall says it counts only later days, and the text now keeps the disclaimer: not a certificate or an exam score, and kept in the browser so it could be edited. The page says the same.
- Minutes in levels and On call, from the save, show on the page and in the text (hidden when there are none).
- Ingest's "no repeats" change order, launched on an at-least-once design: the headline said "Live map runs 4 s late" and the map node said "empty", though the map was on time. The verdict now marks the repeat failure: "Live map is on time, but a ping can land twice: a wrong filing", the map reads "some pings twice" and the write part is tinted.

Checked: 167 tests (a new one for the change order headline), type check, the Record page read in the browser.

## Loop 53: one company, and no speed clock (2026-12-07)

Round 5 game designer, buyer #7 and #8.
- The premise now names every Tycho the clues use: "a shop, a freight line, a bank, a game studio, hotels, hospitals and a media arm". Tycho Retail is folded into Tycho Market (till receipts, the loyalty job and the 2,000 tables are all the shop's).
- "Resolved in 0:05" is now "Resolved": a level never rewarded speed anywhere else, and the clock read as if it did.
- The share text no longer says "Then I found par" when the first launch was already par: "At par on the first try".

Checked: 167 tests (the premise stays at 50 words), type check.

## Loop 54: a failed launch points at its cause and sends back the right idea (2026-12-07)

Round 5 learning #7, game designer #6 and #7.
- A wrong launch pick can now name the idea it misses, narrower than its slot: Editor or Admin on the project sends back Just enough access, not Two apps one queue; sharing billing-sub sends back the queue idea only. Store's layout sends back Partition for the wrong partition column and Cluster for date without clustering. Design's live payments feed now sends back Moving in, where Datastream is taught; before, a wrong feed sent nothing.
- Ingest launch: when the map is late, the job that made it late (two workers at rush hour, an hourly batch) is tinted, not only the map.
- Ingest 3's sliding window miss now shows its cost: "6 rows a minute per truck, not 1", tinted as a fault, where before it looked like a feature in amber.

Not done: the autoscaling choice has no idea of its own to send back (no level teaches it as its idea), so a wrong worker pick still sends nothing.

Checked: 168 tests (a new one for the per pick recall), type check.

## Loop 55: nothing you can pick hides under the pinned map (2026-12-07)

Round 5 visual #1 and #5, its biggest lever. At 1440 by 900, pressing Improve after a result left the slot row at y=40 and three of four options under the pinned map (WCAG 2.4.11, focus not obscured).
- While the map is pinned, the page's scroll padding is the map's height, so every focus move and keyboard Tab keeps the focused part below it.
- After a pick and after Improve, the next slot, option or the Launch button is focused and scrolled fully into view, at once rather than smoothly (a smooth scroll can stall in a background tab and leave it hidden).
- A stable scrollbar gutter: a wrong run that makes the page taller no longer shifts the diagram sideways.

Measured in the browser at 1440 by 900, scrolled to the bottom before each pick: every focused option and the Launch button sat at y=374 to 402 with the map ending at 358; after Improve from scrollY 600 the focused slot sat below the map.
Checked: 168 tests, type check.

## Loop 56: the build stays in view on a phone (2026-12-07)

Round 5 visual #2 and buyer #5, planned since round 4. At 375 px the launch map is too tall to pin, so through all five picks it sat above the screen: a phone player never saw the build happen.
- Under 600 px, a strip of the pipeline's parts pins to the top of the picking card while you pick: dashed until built, filled in blue once built, at 13 px. It is hidden from screen readers, since the slots carry the same state.
- Buttons in the launch keep a scroll margin under the strip, so the next option or the Launch button is never focused beneath it.
- At 600 px and wider nothing changes: the full map stays pinned there (loop 44).

Measured at 375 by 812 on the Design launch: the strip pinned at y=0 (117 px tall), and after each of four picks the focused option or Launch button sat at y=236 to 764, below it.
Checked: 168 tests, type check.

## Loop 57: small slips from round 5 (2026-12-07)

Round 5 visual #3 and #8, players #3 and #8, buyer #7.
- Design launch: Database Migration Service no longer passes Dana. Her check is each payment in BigQuery within the hour, and that copy lives in Cloud SQL: "No payment reaches BigQuery, within the hour or ever."
- Ingest launch: a design that fails the job but is on time no longer reads "Live map runs 4 s late": "Live map is 4 s behind, inside Dana's 10 seconds, but the job check fails."
- Plurals: "1 owner right" in the clue's spoken score, "1 of 63 designs passes" on the launch result and the share card.
- The tour on a phone: after each action (Make a sale, Connect, Hook up, Save), the diagram scrolls back into view if it scrolled away, as levels already do.

Checked: 168 tests, type check.


## Round 5 (2026-12-07)

Judged on the loop 45 build (bc8640e) while loops 46 to 57 went on. Full notes in `judging/round5-*.md`.

| Judge | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Game designer (Opus) | 8 | 7 | 7 | 7 | 8 | 8 | 7 | 7 | 8 | 8 |
| Learning scientist and PDE holder (Opus) | 7 | 7 | 8 | 7 | 7 | 7 | 7 | 7 | 9 | 7 |
| Buyer (Fable) | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 7 | 8 | 8 |
| Visual, motion, accessibility (Fable) | 7 | 8 | 8 | 8 | 7 | 7 | 8 | 7 | 8 | 7 |
| Three players (Sonnet) | 8 | 7 | 8 | 7 | 8 | 7 | 7 | 7 | 8 | 7 |

No critical finding and no wrong fact. Flat against round 4: the round 4 fixes landed, and each judge found the next layer. Lowest: Core loop, Learning, Accessibility at 7 across most judges. Shared findings and where they went:
- The Record overstated recall (game designer, learning, buyer): loop 49 counts only later days and no first meetings.
- On call could serve one idea again and again in a day (learning's biggest lever): loop 50.
- Clue phrases solvable from their absolutes; feedback that answers a later card (game designer): loop 51.
- The ending contradicted the play (game designer): loop 49.
- Change order and launch copy that blamed the wrong part or praised a fail (game designer, buyer, players): loops 49, 52, 57.
- Launch recall by slot, not by pick (learning, game designer): loop 54.
- Focus under the pinned map, phone launch, phone tour (visual): loops 55, 56, 57.
- Still open: Ingest launch solvable by reading, a second Design route, recall wording too close to the level, New words at levels 3 and 4, the verdict off screen on a phone, ending layout, type scale, the pilot and price for the pitch (buyer, outside the game).

## Loop 58: the Ingest launch is not solved by reading, and one fact made exact (2026-12-07)

Round 5 players #2 and buyer #6 (Maya and the buyer hit par first try by reading the options), game designer accuracy note.
- The access options no longer point at the brief: sharing billing-sub reads "Nothing new to set up: the job joins an existing subscription", the right one reads "Theo's team adds map-sub on the pings topic first", and the Pub/Sub option no longer mentions billing-sub. The brief and the job check still carry everything needed to decide.
- Accuracy: the "straight to BigQuery" option said the Storage Write API (REST) "used to be called insertAll". Google's price list (read 2026-12-07) lists "Streaming inserts (Storage Write API (REST))" and says nothing of a rename. The option is now "Straight into BigQuery with streaming inserts", sent "with the legacy insertAll API"; facts row F9 and the glossary say the same and carry the new check date.

Checked: 168 tests, type check.

## Loop 59: the verdict lands in view, and Check says what it waits for (2026-12-07)

Round 5 players #1 and #5, visual #4.
- After Launch, the result headline scrolls to the top of the screen at once. On a phone the result is taller than the screen, and a centred smooth scroll could leave Sam looking at the options with the verdict 850 px above. It is now a heading (h2), not a paragraph, and keeps focus.
- A clue's Check button no longer sits disabled with no reason: "Tap a phrase that decides it to begin", then "Name whose concern each one is, then check", tied to the button for screen readers.

Measured at 375 by 812 on the Ingest launch: after Launch the verdict sat at y=8 with focus on it.
Checked: 168 tests, type check.

## Loop 60: plain words where a first timer lands (2026-12-07)

Round 5 players #7 and #8.
- Ingest 3's "no windows" miss no longer explains itself in Beam terms (GroupByKey, global window, trigger) before any is defined: "With no windows, an endless stream never ends, so there is never a moment to group it. Dataflow refuses it at build." The later On call card that names GroupByKey keeps its tappable terms.
- The tour line "Read orders are gone" read like a typo: "Once an order is read, it leaves the queue."
- A wrong Try it run says "Not this one", as incidents do, instead of "Not quite" over a consequence that can sound like success; once the fix or a second run is shown, that panel is labelled "Your first pick".
- Checked that levels 3 and 4 already open with New words (loop 47, after the judged build): windows, sliding, fixed and global window; Storage Write API, exactly-once, at-least-once, load job.

Checked: 168 tests, type check.

## Loop 61: each new thing is right twice, on different days (2026-12-07)

Round 5 learning #3 and #8 (made after round 6 began, so round 6 judges the build without it).
- A new thing (Firestore, AlloyDB, dead-letter topics and the rest) used to leave the gap clock after one right answer: a perfect player met each exactly once in 120 days. Now one right answer puts it on a short list, and it comes back once more on the gap clock, at least 3 days later, after the ones never met. Right twice, it is done; a miss sends it back to the retry list. Reach is unchanged: every new thing is still met by day 25.
- Calibration ("When you say Sure, you are right N% of the time") waits for 15 Sure answers, not 5, and leaves out first meetings with new things.

Checked: 169 tests (a new one for the second showing), reach test, type check.

## Loop 62: the ending shows what you built, wide (2026-12-07)

Round 5 visual #7. "What you built, all running" put four of five maps in their tall phone layout (318 px wide) inside 565 px boxes: half-empty cards, 687 px tall each.
- One card per launch, full width, and each map may fit itself as the launch map does. At 1440 by 900 every map now draws in its wide layout (Ingest 1159 by 260, Store 630 by 300, the rest 922 to 1159 by 218), and each card is 400 to 480 px tall.

Checked: 169 tests, type check, the ending measured and looked at in the browser.

## Loop 63: the first pick no longer moves the page (2026-12-07)

Round 5 visual #5. On the Design launch the stage grew from 264 to 316 px on the first pick, because the row holding Pause flow only appeared once something flowed, and the slots jumped 52 px under the pointer.
- A diagram that changes as you build keeps its footer row from the start, with an invisible placeholder where Pause flow will be.

Measured at 1440 by 900: the stage stays 316 px and the slots stay at y=499 across the first pick.
Checked: 169 tests, type check. Also noted: the players' "recall is the level question reworded" (round 5 #6) was judged on loop 45; loop 48 already makes each first recall a variant with a different answer (Ingest 3 now opens with the topic-reading Editor case, Ingest 4 with the lobby's sliding windows).

## Loop 64: built links read as built (2026-12-07)

Round 5 visual #6: while you build, a link between two built parts stayed the same pale grey (1.6:1) as an unbuilt dashed one. Built links now draw in blue with packets moving, unbuilt ones stay grey and dashed.

Checked: 169 tests, type check. Not yet looked at in the browser: the session paused before that check.

## Loop 65: the shared cast (2026-12-08)

Resumed after the pause. Weakest: Visual (round 5) and the main session's cast kit.
- Dana, Priya and Theo are the shared cartoon cast (shared/cast, CASTS.pde) wherever they appear; the job and On call keep their icons.
- Mood follows play, never alone: on a launch result each person looks pleased when their check passes and worried when it fails, next to the tick or cross and the reason. Closing lines and the ending are pleased. Reduced motion stops the blink.
- Checked in the browser: Ingest launch with Theo's check failed (worried, red cross), the others passed (pleased). Loop 64's built links draw in place; links already running are blue.

## Loop 66: toward PMLE's level, the exam layer (2026-12-08)

Main session (Reza): bring PDE up to the PMLE game's level. PDE had 20 ideas and 106 short incidents (median 26 words), no practice check and no exam length cases; PMLE has both.
- Practice check (#mock): 15 questions mixed across the five exam sections, weighted as the guide weights them, exam length cases first, no answers until the end, a pace clock that never stops anyone, free to go back. Keys pick, Enter goes on, arrows move. A check in progress survives a reload. It never moves the recall schedule. Opens at 4 learned ideas; linked from the path and Your record, which keeps the last checks by section. A full length option grows toward 50 questions. Tests: engine/mock.test.ts.
- Exam length case format: IncidentVariant.exam, 60 to 120 words, three or four options. Gates in engine/exam-cases.test.ts: two per idea (off until the first cases land), four options in 75 percent or more, the right label strictly longest in a third or fewer, no length rank over 35 percent, no dashes.
- Each finished idea links to the Google pages its fact rows cite ("Checked against Google"), named by product and page.
- Home: How it works (four steps), a Store launch still from first try to par (par shows numbers, never parts), the cast and what each wants, what it covers by section, why a game and not notes, who it is for.
- Checked in the browser: the practice check at 1024 and 375, the home section at 1024 and 375, layout check clean.
- Not done: the 40 exam length cases. Two writers were stopped at the main session's pause; 4 unreviewed Analyze cases are kept as pde-exam-cases-partial.patch in the notes folder, not committed.

## Paused (2026-12-08)

Reza paused PDE to focus on the ML game. On resume: rerun the exam case writers (brief pde-exam-writer-brief.md in the notes folder; recreate the facts.ts marker lines or apply the partial patch first), review the cases, then a bug hunt and layout sweep, then judging round 6 in PMLE's two judge format (Opus learning plus exam readiness, Fable product). Later: the idea check with near miss lines (PMLE loops 15 and 16).
