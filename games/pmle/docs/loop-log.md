# Loop log: Tycho Machine Learning Engineer

Each loop fixes the weakest dimension, runs the tests, builds, plays it in the browser, gets a reviewer check, then lands here and is committed and pushed to `build/pmle`. Full judging every 5 loops: the playtest ladder (Haiku low to Opus) and an exam readiness judge who must reach 9.

Rubric dimensions (1 to 10): exam coverage, exam depth, zero knowledge onboarding, show don't tell, story, game feel, accessibility, fairness of the launch, copy voice, correctness of facts.

Playtest artifact: published from `dist/pmle/` (Firebase bundle left out; sign in cannot work in the artifact sandbox) as "Tycho ML engineer playtest". Slug: 218b66cc-38fd-4eaf-b9c1-08598d718d45, https://claude.ai/artifact/59FSK5pNBWiXyGtwerw78x.

## Loop 0: design round and first build
- Council and design doc (`docs/design.md`): Kepler, thirteen weeks, six models; the turn at the end of unit 3; two numbers that should agree.
- Engine: five owner checks (job, quality, speed, cost, risk) with cost computed from bill and budget; ML artefacts (table with a label column, curves, tiles, histograms, confusion grid, text).
- Tour "How a model learns" with computed counts pinned by `tour.test.ts`.
- Coverage map of all 14 objectives and 52 bullets of the June 1, 2026 guide; a test fails on a gap. Facts table with sources and check dates; a test fails on rows older than 180 days.
- Save download and load in Settings, for playing on two computers.
- SkillCertPro: topic and trap map only, no question text. Set 22 is held back unread for the final mock test.

## Loop 1: all six units, first playable build
- Units written from one brief, each passing its own gates: 1 First models (Market, 6 levels, par $110), 2 The data (Freight, 6, par $650), 3 Bigger models (Play, 8, par $1,080), 4 Serving (Bank, 7, par $1,790), 5 Pipelines (Kepler, 6, par $215), 6 Watching (Care, 6, par $190). 39 levels, every one of the 52 guide bullets taught by a level or an incident.
- New gate: every table row fills every column, histograms and curves are whole. It caught a Market orders table missing its category column.
- Unit 2's right answers were the longest option far too often (a tell); labels rebalanced until the option length tests pass course wide.
- Answer slots spread per unit by attempt keys.
- Header fits a 375 px phone (it was 484 px wide with the sign in button).
- Played in the frozen preview: tour (guess, slider to 6 of 8, the machine's 54 to 9.7 percent, the trap 7 of 8 against 3 of 8, the memo), then level 1 Try it, reveal and clue.
- Two facts to watch: Vertex Explainable AI is deprecated (shutdown 2027-03-16); optimized online serving sunsets 2027-02-17.
- Live at https://foldmyjeans.github.io/tycho/pmle/ (deploy green). Playtest artifact published, version 1796651975-76ba.

## Loop 2: cartoon cast and the Gemini coach
- Merged build/playable-unit for shared/cast and shared/coach.
- Mirae, Tobi, Oskar and Yara are now cartoon portraits (quality, speed, cost, risk); the ticket and ops icons stay. On the launch, each person looks pleased when their check passes and worried when it fails; calm until scored. Pleased on the ending.
- Coach: "Why not mine?" after a wrong try and a wrong incident answer, asks Gemini with the setup, each option's consequence and the why. Consent first, signed in players only, answer read out through aria live. On or off in Settings.
- Fixed "Opens after the The data launch" on the unit tabs.
- Checked in the frozen preview at desktop and 375 px: portraits on the launch board, coach switch in Settings.

## Loop 3: coach review fixes
- Reviewer on loop 2 found: no retry after a failed coach answer; the coach was sent every option's consequence, including ones the player never opened; consent read once and cached.
- Now: "Try again" after a busy, offline or error failure (sign in link only when signed out); the coach gets only the setup, the player's pick, the right one and why; consent and the daily count are read on every render.
- Checked in the frozen preview: a wrong try on level 1, then the fix, shows the coach box with the consent text under the explanation.
- Playtest artifact republished, version 1796667784-e76c.

## Judging round 1 (after loop 3)
Judges: Opus (learning and exam readiness), Fable (game design, product and visual, edtech buyer), Haiku low effort (a 22 year old with no ML). Reports: judging-pmle/round1-*.md in the notes folder.
- Opus: 7 7 7 7 7 7 7 7 8 7, exam readiness 6. Fable: 6 7 7 7 6 6 8 7 7 7. Haiku: 5 7 7 6 5 7 5 6 n/a 6.
- Critical: the AutoML image minimum was taught as 100 per label (it is 10, about 1,000 recommended); the serve-1 diagram drew with a NaN width at 1440; the tour memo list had no styles.
- Common themes: terms used before they are defined in levels (ARIMA_PLUS, k-means, SQL, cutoff); passing metric tiles tinted red; a predicted column marked LABEL; clue feedback copy hard to follow; the coach box shown to signed out players; exam gaps (regression metrics, the parts of RAG, agents, streaming serving, transfer learning, feature basics, multiple select practice).

## Loop 4: the three criticals
- AutoML fact A18 and the counterfeit incident now teach a floor of 10 photos per label and about 1,000 for good results: 40 photos trains, but finds only 21 in 100 fakes. Source moved to the image data requirements page.
- Diagram layout closes empty layers, so no width or height is NaN. New test lays out every diagram in the course, levels, incidents and every launch design, both ways, and fails on NaN or two nodes on one spot. It fails on the old code at serve-1.
- Tour memo: Data, Train, Serve, Watch are now four numbered tiles (two columns, one on a phone). Train reads "Try rules on the training rows, keep what misses least. Judge it on rows held back."
- Checked at 1440 in the frozen preview: serve-1 viewBox 802 by 226, no sideways scroll; the memo tiles.

## Loop 5: tiles, prediction columns, clue copy, coach box
- Metric tiles are toned by their own number: "Flags real 70 in 100, 30 or more" and "precision 100 in 100" no longer show red. Budget targets read "$500 or less" (the check passes at the budget). New test reads every tile in the course and every launch design (over 5,000) and fails when a tile's tone disagrees with its own target.
- A column the model wrote is marked "prediction" in teal, never "label": the scored orders on level 1, the 2 am fraud score on serve-1, the k-means group. The tour's definition of label stays true everywhere.
- Clue feedback in plain sentences: "“$1” decides it. It belongs to Oskar: what it costs. You found it, and gave it to the ticket." Header: "Owners right: 1 of 3".
- The coach box is hidden from signed out players. Tour slider has a name. Reviewer nits from loop 4: dead guards gone, a hand built cycle is now a layout test case.
- Checked in the frozen preview: lowcode-2 wrong pick shows recall red and precision green; the clue feedback above.

## Loop 6: every word defined where it first appears
- 38 new glossary terms, each tappable from the level that first uses it: SQL, BigQuery, CREATE MODEL, logistic and linear regression, k-means, ARIMA_PLUS, forecast, cutoff, false alarm, accuracy, ML.EVALUATE, ML.ROC_CURVE, ROC AUC, ML.PREDICT, API, Cloud Storage, PyTorch, Gemini, tokens, leakage, scikit-learn, epochs, CSV, TensorFlow, Docker, XGBoost, replicas, skew, ML.EXPLAIN_PREDICT, ML.GLOBAL_EXPLAIN, Tree SHAP and more.
- Nine terms were defined later than first used (class weights at data-2 but used in lowcode-2; drift, champion, pipeline, CMEK, GPUs, boosted trees, time split, token); each now names its first level. "token" carries both senses (Gemini billing, de-identified id).
- The glossary pattern did not escape dots (its escape string dropped the backslash), so "ML.EVALUATE" could match other text; fixed.
- New test, engine/jargon.test.ts: no term named after its first use; a list of beginner hard words must be defined wherever a level uses them; every code name (ML.X, ARIMA_PLUS) must be defined.
- Reviewer nits on loop 5: tile tones use exact ratios like the grid beside them; the tile test asserts how many tiles it really compared; the coach box checks for a signed in user, not a status.
- Checked in the frozen preview: level 1 shows BigQuery, SQL, CREATE MODEL, ARIMA_PLUS, logistic regression and k-means as tappable terms.

## Loop 7: the design chart, small charts, focus
- Design chart: lane names wrap to two lines inside a wider gutter, so "Flagged before packing" is never clipped; "Oskar's budget $500" sits above the lanes, clear of the dots; every dot has a hover tip with its bill and how it did (never its parts, so the chart does not hand over par); the legend names Yara's check only in launches she judges.
- Small charts: at least 320 px wide (two side by side only when both fit), capped at 480 px; the up axis shows its top and bottom numbers; axis names moved under the chart in plain text ("Up: loss. Across: epoch, 4 to 40.").
- Focus: after "Next parcel" in the tour, focus goes to "Late"; after "Improve" in a launch, to the first part. Tour line "You are getting better" became "More right than wrong now" and needs 4 right.
- Loop 6 review: the jargon test's own word match had the same lost backslash as the glossary; fixed. Its wording notes (forecast meaning a weather feed in unit 2, token sense order, ROC AUC and A/B test wording) wait for the content writer to finish.
- Checked at 1440 in the frozen preview: the lowcode launch chart and the train-2 loss curve (394 px wide).

## Loop 8: exam gaps as incidents
- 22 new incidents, written by a content subagent from the round 1 learning judge's list, on ideas they fit (levels unchanged): regression metrics (MAE, MAPE, RMSE) on threshold; feature crosses on transform; transfer learning on automl-or-api; Google Search grounding, function calling and an agent on pick-gemini; chunking on gemini-cost; cross validation folds on time-split; tf.Transform on prep-tool and same-prep; embeddings for a high cardinality id on model-family; data augmentation on overfit; feature scaling on train-fail; few shot prompts, temperature and a vector index on fine-tune; streaming inference (Pub/Sub, Dataflow RunInference, Bigtable) on batch-online and serve-features; request and response logging on skew-drift and concept-drift.
- New facts rows with fetched docs URLs: A33 to A44, B29 to B31, C33 to C41, D27 to D28, E26, F26 to F27. Agent Engine is now Agent Runtime (Google's rename page); Gemini 3.6 Flash and later ignore temperature, so the temperature case names Gemini 2.5 Flash and says why.
- 30 or so new glossary terms (RMSE, MAE, MAPE, RAG, embedding, vector index, Vector Search, function calling, ADK, agent, transfer learning, data augmentation, cross validation, tf.Transform, RunInference, Bigtable, temperature, system instruction and more). Pub/Sub is now named at serve-1, its first use.
- Loop 6 review wording: unit 2's weather feed no longer says "forecast" (that word is the glossary's time series sense); ROC AUC is "the chance a random yes row scores above a random no row"; an A/B test gives set shares, not even ones.
- Loop 7 review: lane names split at the most even break; Improve focuses the active part.

## Loop 9: practice check and record by exam section
- Ported from the sister ADP game by a subagent, adapted to PMLE's six sections (weights read from the guide map: 13, 16, 21, 20, 18, 13).
- `#record`: a card per section with levels, first run right, incidents held, recall now and the launch; "Next hour" points at the heaviest open section not holding yet (ADP pointed at locked units; tested).
- `#mock`: 15 of the game's own incidents from learned ideas, split by exam weight, interleaved, unseen wording first, no answers until the end, a 2 minute a question pace clock that never stops anyone. It never moves the recall schedule (tested). Opens once 4 ideas are learned. Last 10 results kept in an optional field, so older saves and cloud saves still load.
- Both say plainly: practice in a game, counted in one browser, not an exam score.
- "Ninety-nine percent" level title lost its hyphen.

## Loop 10: stakes in the loop, and an ending that keeps the misses
- Try it: after a miss the player decides again. "Try another" rules out the missed option and lets them pick from the other two; "Show me the fix" stays for those who want it. Only the first run counts. A second miss shows the fix.
- Find the clue: owners now score. Two points per deciding phrase, one for finding it and one for the right owner; a detail picked costs one. The clue ratio feeding recall is unchanged in meaning.
- An audit of all 96 owned phrases changed 17 so each owner is defensible ("returned, yes or no" is the ticket's, not Mirae's; "join shifts on driver id" is Yara's; "six runs a day" is Tobi's), with alt owners where two honestly fit.
- Launch: the chip, result line and path lead with the best launch and say "Every launch teaches; try parts freely." The first launch is still shown and still the shared card.
- Path: "Solved in your first incident" no longer shows under a level the player missed.
- Ending: "The quarter in one grid", every model's first launch against every check, misses kept with "missed, then fixed". Tobi signs. Mirae's line no longer cites an 84 percent nobody saw.
- Checked in the frozen preview: second pick on level 1 (ruled out option, second miss, the fix), and the ending grid from a full save.

## Loop 11: accuracy review of the 22 new incidents
An Opus accuracy reviewer checked every new incident against current docs (report: judging-pmle/loop8-accuracy.md). 13 problems, all fixed by a subagent:
- Critical: the temperature case named Gemini 2.5 Flash, retired October 20, 2026; now Gemini 3.5 Flash, and the old names gate catches "Gemini 2.5". The JSON case taught few shot prompting where a response schema with the JSON reply type is what guarantees the format; the right answer is now the schema (fact C42, term "response schema").
- Major: the MAE against RMSE numbers could not happen as told; now consistent (customs risk is foreseeable by route, not by parcel). The vocabulary case now exports the tf.Transform graph with each model version for online serving.
- Minor: a shortfall, not any miss, empties a cash machine; MAPE weighs products by percent miss; transfer learning is sourced to the ML glossary and early layers know edges and textures; nightly batch waits up to 27 hours; scaling needs means and spreads; the embedding weight count names its 128 unit layer; Agent Runtime's earlier name wording; cache storage is billed by the hour too.

## Round 2 judging
- Opus (learning and exam): 7 8 8 8 8 7 8 7 8 8, exam readiness 7. No wrong Google fact. Main gaps: asks that name the deciding constraint, an item format easier than the exam (three options, one constraint, no pick two), thin families (notebooks, industry APIs, endpoints, tf.distribute, agent evaluation).
- Fable (product): 7 8 8 7 7 7 8 8 7 7. Main gaps: the serve launch diagram (links under nodes, tints, a missing comma), a passing chart dot drawn over budget, clipping on the ending and phone, focus after Try another, stale status text.

## Loop 12: round 2 fixes
- Diagram: a node that only feeds others sits just before what it feeds, so no link skips a layer (no diagram in the game has one now); a link that would still run under a node takes a lane around it (tested on a built case). Tall layouts hold two nodes per row, so the serve launch fits a phone with no sideways scroll.
- Serve launch: each part is tinted by the check it decides (a per swipe BigQuery query fails speed; the replicas stay green), the model and rollout are tinted too, and every money meter has commas.
- Design chart: stacks never cross the budget line; passing dots are tab stops named by their parts; the chart folds away on a phone with a swipe hint.
- Launch: the last verdict stays beside each owner after Improve; a reopened launch starts from the best design; after a pass, Back to the path is the main button and Share is quiet; "Missed" lists only scored checks.
- Learning: pick two cases (four options, both must be right) in incidents, On call and the practice check; the practice check never asks one idea or one fix twice while others are left, and offers a full length sitting of up to 50; the record shows practice check results by section; after "Why did the fix work?" the player says whether theirs matched, and "Not really" brings the idea back sooner.
- Content: 18 incidents by a writer subagent on the thin families (notebooks, Natural Language, Speech-to-Text, Document AI, Translation, endpoints and VPC Service Controls, tf.distribute strategies, agent trajectory evaluation, RAG chunking, streaming, few shot); six telegraphed asks rewritten by hand (monitor-1, the agent build, refund_issued, the evaluation gate, out of memory, LightGBM); data-1's leaking column is no longer tinted before the pick; k-means finds three groups, matching its table.
- Tour: two new parcels are odd ones out, so no best line scores higher on new parcels than on training (tested); the guess step no longer praises a pattern after a poor run.
- Small: locked deep links clear the address; long chips wrap; idle table cells meet contrast; the selected clue phrase is solid blue with a check; status messages clear themselves; focus moves to the options after Try another; the home page explains how it works, what it covers and who it is for.

## Loop 13: questions that weigh, not spot
- Two editor subagents audited about 190 attempts and incidents across all six units against round 2's finding that asks gave the answer away: about 60 asks are neutral now ("What do you change?"), about 40 rhetorical questions and conclusions left the reports, about 50 tints that marked the deciding cell before the pick are gone (the fact sits in the before panel as plain evidence), labels no longer echo a word only they share with the report, and about 48 throwaway wrong options became real nearby choices, each with a number.
- 18 pick two cases, 3 per unit: four options, both right ones needed. About one practice check case in eight now asks for two (tested), and the full length check reaches 50.
- Two reviewer subagents checked every change (judging-pmle/loop13-review-*.md): 4 critical and 14 major, all fixed. AutoML Text, shut down in June 2025, no longer appears as an option anywhere, and the retired names gate now catches it. Price ratios with no fact behind them are gone. A moved model alias now reruns the deploy step. Categorical skew is the L-infinity distance (0.26, under the 0.3 default). Sampled Shapley is for tabular data only (F29). Every pick two case has exactly two needed answers, and seven single answer cases lost a second right answer.
- The pick two result names both fixes and says "not both right" when one pick misses.

## Round 3 judging
- Opus (learning and exam): 7 8 8 8 8 7 8 7 8 8, exam readiness 8. Six facts checked, all correct. Main gaps: about a quarter of cases still gave the answer away, items shorter and easier than the exam's (median 30 words, ideas repeated in the full check), notebook-cmek implied Colab Enterprise has no CMEK, scale to zero taught as a plain answer though it is Preview.
- Fable (product): 8 8 8 8 7 7 8 7 7 7. Main gaps: a new regression (graded clue phrases white on pale fills), the design chart named par's parts, "What you built" cards clipped, the phone launch kept the diagram and verdicts off screen, pitch had no still of a launch.

## Loop 14: exam length cases, round 3 fixes, a bug hunt
- Content: two exam length cases per idea, 78 in all, by two writer subagents. Each is 60 to 120 words with two or three constraints, one of them a distractor. It has three options, or four when a real nearby approach fails one constraint (Reza: "Allow four"; vision.md line 19). Practice checks ask these first and never ask one idea twice in a row (tested). The giveaways in all six units moved from the report into the artefact, and throwaway options became real nearby approaches. notebook-cmek is honest: both products take Care's key, and Care's own container image decides. Scale to zero is labeled Preview wherever it is right or tempting.
- A reviewer subagent checked all 78 (judging-pmle/loop14-review-content.md): 6 critical, 14 major and 12 minor, all fixed. A moved default alias now reaches a batch job that names no version. The DDP trace sums to its target. Provisioned Throughput is sized from tokens. The skew query fails with ASSERT so the email goes out. Division by zero gives inf. No price ratios are left without a source, including monitor-6. A new gate catches hyphenated words in case copy; resource names keep theirs.
- UI from round 3: graded clue phrases are readable. The design chart names parts only on the player's own dot until par. The built cards scale to fit. On a phone the launch diagram is pinned while picking, and verdict lines show under the result. The path's main button sits above the levels. The home page shows a real first try launch and a second Start button. Same tone curves are told apart by dashes. Skip is quiet. The pick two count is announced. Level Done shows chips. Long cases read in regular weight.
- Bug hunt subagent (judging-pmle/bughunt-loop14.md), 2 major and 9 minor:
  - Fixed: focus after Try another (now an effect, checked with keys); a save with bad entries no longer blanks the page (repair plus an error screen with Back to the path, Download your save and Start over); an unreadable save is kept aside; a practice check survives a reload; a locked link lands on the path with a notice; touch targets on phones; scrollable grids are focusable; "label LABEL"; hyphens; Pause flow buttons are named per diagram.
  - Left as designed: a reload before Continue in On call drops an unconfirmed answer, and a reload mid level restarts the step.

## Round 4 judging
- Opus (learning and exam): 7 8 8 8 8 7 8 7 8 8, exam readiness 8. Asked afterwards, the judge said its 7s on motion, visual design and accessibility were not tested, so round 5 must test every dimension. A 9 in learning needs a checked self explanation; in exam readiness, four options of similar length on exam cases with a gate against the length cue.
- Fable (product): 8 8 8 8 7 8 8 8 7 7. Main gaps: level 1 options naming models the game had not shown, Continue on level Done going back to the path, the locked link notice hard to see, Enter not moving on in the practice check, weights that did not sum, Yara's hour against a day, $40 against $400 for fraud, and a pitch without the cast or a difference line.
- What each judge said a 9 needs is in judging-pmle/round5-nine-list.md, with what loop 15 changed.

## Loop 15: what a 9 needs
- Learning: after "Check it" the player picks which of three idea lines matches what they said. A wrong pick marks the idea weak and brings it back sooner. The self rating is gone. Checked on a phone: a wrong pick shows "Not quite" with the idea, and Continue opens the next level with focus on its title.
- Exam readiness: every exam case in all six units has four options where an honest fourth exists (3 of 78 stay at three). Each new wrong option fails one stated constraint, and the why covers it. Gates per unit: at least 75 percent of exam cases have four options, and the right label is strictly the longest in at most 34 percent (13 percent overall now). Filler options were replaced. New facts D31, E29 and F33.
- Smoothness: Continue on level Done opens the next level; a locked link shows a toast on the path that clears after 6 seconds or on the next route; Enter on a picked answer moves on in the practice check and arrows move between questions; Enter runs the picked option after Try another; level 1 options lead with plain meaning.
- Accuracy: weights are the June 2026 guide's own, shown as "about N%", with a note that rounding makes them add to 101. Yara's line says a day. The fraud cost is $400 in both places. hw-tpu has no price ratio: Play's own load test decides.
- Pitch: the home page names the cast and what each asks, says how it differs from Skills Boost labs, flashcard apps and puzzle courses, and steps the launch still from first try through After Improve to par. The price line is gone by the owner's decision; player proof waits for real playtests.
- Practice check: two columns on desktop (case on the left, answers on the right), roomier on phones. Checked at 1440, 1024 and 375: keys, layout, and a reload keeps the run.
- A content reviewer checked the loop 15 diff (judging-pmle/loop15-review-content.md): 2 must fix, 6 should fix, all fixed with the useful nits. The last three exam cases got honest fourth options. gemini-bq-columns names a real endpoint. Three wrong options that failed two constraints, or none, now fail exactly one. B40 and D31 say only what their pages say. Two long right labels were trimmed.
- The playtest artifact had shipped without its firebase, gemini and index.esm chunks, so sign in and the coach could not load there. All seven files are now published.
- Edge case bug hunt on Sonnet (judging-pmle/bughunt-loop15.md): offline play, cloud save, storage and navigation. Fixed: full or blocked storage now warns the player to download their progress; two tabs no longer overwrite each other (a tab adopts the other's save when it got further, checked live both ways); an unreadable cloud copy no longer resets the game; a failed or offline sign in shows Sign in again with a plain hint; loading a progress file while signed in replaces the cloud copy; Start over works when storage is full. Fine already: deep links, damaged saves, odd dates, offline play (the game needs no network after load), double clicks. Four issues in shared/cloud and shared/coach are reported to the main session, not changed here.
- Layout sweep (Reza spotted path labels spilling out of their card): a script flags any element that sticks out of its card or the screen. Run on every route at 1440, 1220, 1024 and 375, through level steps and a launch result. Fixed: swayed path labels give up twice their sway in width, so they stay inside the card; the path's diagrams share one scale, so a tall one no longer has smaller text than a wide one beside it; the footer's Privacy link keeps a 44 px target without opening a gap in the line. Nothing else sticks out.

## Round 5 judging
- Opus (learning and exam): motion 9, core loop 8, story 8, learning 8, smoothness 8, visual 8, copy 8, accessibility 8, accuracy 8, pitch 9, exam readiness 9. Every dimension tested and named. Top findings: the self explanation check was gameable (the right line sat in a fixed slot per unit, and the decoys were often unplayed ideas), launch focus fell to the page after a pick, Enter did nothing on the practice check's last question, a middle length cue (3rd longest right in 37 percent), three soft fourth options, and D13 claiming more than its page.

## Loop 16: round 5 fixes
- Learning: the idea check now places the right line by a hash of the level id (13, 14 and 12 levels per slot), takes its two decoys from ideas the player has already met (this unit first), and adds "None of these says what I said".
- Accessibility: launch focus moves to the next part's first option after the render, not on a timer. Enter on the practice check's last answered question moves to Finish; the key hint says so.
- Exam readiness: a course wide test keeps every length rank at 35 percent or less of four option exam cases (3rd longest was 37 percent; three right labels trimmed). Three soft fourths replaced: Spot GPUs that can be stopped mid window, two GPUs for the train step that still rebuild features, and a shorthand copy of the training notes.
- Accuracy: D13 now claims the default alias only for deploys.

## Round 5, Fable (product)
- 8 8 8 8 8 8 8 8, accuracy 7, pitch 8. No wrong Google fact. Main gaps: home promised source links that did not exist, 78 against 81 caught, the idea check passable by position (fixed above), the launch picker below the fold at 1440 by 900, and keyboard and visual leftovers.

## Loop 16, Fable's findings
- Accuracy: each finished idea links to the Google pages it was checked against, and home says so. The data closing line reads 78 in 100. Level 1 no longer says 2 million orders. R2 says only what its page says. Boosted tree has a definition. The home still names par once and says the tiles show three of the five checks.
- A Sonnet helper fixed: practice check tables wrap at 1440 and 1024; review misses sit in a two column grid; review cases drop sentences that point at artefacts not shown; the ending's Signed pill gets its own line on phones; the design chart scroller fits at 1024; a wrong clue pick shows a cross; tutorial step 2 waits for the first move before counting; a locked #mock says when it opens, even on the path; letter keys announce the pick, and On call moves focus to Sure; graded options say right or wrong in text for screen readers; focus moves to Ship a rule after training.
- Launch on wide screens (1280 and up): while picking, the diagram and the parts sit side by side, with the diagram pinned as you scroll, so the options are in view from the start (checked at 1440 on a fresh launch). Capping the diagram height instead made the tall data diagram unreadable and was dropped.
- R1 now cites the exam guide PDF itself. Its text, read here, gives the weights 13, 16, 21, 20, 18 and 13 and uses Agent Platform; the file was published in June 2026 and states no date in its text, so the claim no longer names a day. Launch side by side checked on all six fresh launches at 1440 and 1280: no diagram scrolls, options start under 450 px.

## Round 6, Opus (learning)
- Motion 9 (carried), loop 8, story 8, learning 8, smoothness 8, visual 9, copy 8, accessibility 8, accuracy 7, pitch 9 (carried), exam readiness 9 (carried). Critical: the Play launch let AutoML train on 900 million rows, past AutoML tabular's 100 million row cap (B15). Also: after Try another, B then Enter ran A; the idea check's decoys are other topics, so topic recognition still answers it; the scheduled query failure email goes to the query's owner; a review sentence names a rule it cut.

## Loop 17
- The Play launch's AutoML design now fails before training, saying AutoML tabular takes at most 100 million rows.
- A letter key picked while focus sits on another option moves focus to the pick, so Enter runs what was picked.
- skew-drift-x-freight: the failure email goes to Mirae, who owns the query.
- Open: idea check decoys from the same topic family; the review's cut rule sentence.

## Loop 18
- Idea check decoys are ranked by exam objective: same objective first, then same section, so the topic alone no longer gives away the answer.
- Practice review consequences no longer name policy numbers (4.1, 4.2, 7.1) from a table the review does not show; each says the rule in words.

## Loop 19
- Round 6 (Opus 9 8 8 8 8 9 8 8 7 9, exam readiness 9; Fable 9 8 9 8 8 9 8 8 8 9) fixes.
- The Play launch's AutoML job line no longer blames pandas or names a 900 GB table; it says training never starts.
- Every idea has a near miss: a believable wrong version on the same topic. The idea check uses it as one decoy, so the topic alone never gives the answer (lowcode 1 and 2 included). Test: nearmiss.test.ts.
- A third pick in a pick two case is refused out loud, never swapped in silently. The chip says to unpick one first.
- The practice check warns before finishing with blanks and moves focus to the first blank.
- A wrong idea pick stays marked as the player's own, next to the right line.
- Launch result: Improve and the other actions sit above the designs chart, so the keyboard reaches them before the chart's dots.
- Gen AI evaluation: pairwise is now legacy in Google's docs. B28 and both evaluation cases say the same rubric tests run on both versions and their pass rates are compared.

## Loop 20
- Round 7: Opus 9 9 8 9 8 9 8 9 9 9, exam readiness 9; Fable 9 9 9 8 8 9 8 9 8 9.
- Unit 6 evaluation (idea, near miss, why, verdict, glossary, F23, genai-eval-side) now says rubric based tests, run on both versions, pass rates compared, matching the docs and B28.
- Practice review shows each case's tables and notes in a fold, so a fix that cites a number can be checked.
- A picked near miss is marked word by word against the idea.
- Source links are named from their page path, not "page 1".
- "recall list" in the Care pipeline case is now the withdrawn drug list, so it no longer opens the ML meaning of recall.
- A pick two left at one pick counts as unfinished in the finish warning.
- The ending grid scores cost only for a design that works; the Play crash bill tile is grey.
- The nightly batch case has a two day deadline, which "most jobs finish within 24 hours" meets.
- The tutorial keeps its step on reload; leaving the page mid level asks first; the Market teaser is spoken by Mirae, not the ticket; "signed in" without a hyphen; the short Grounding option is a full sentence.

## Loop 21
- Round 8: Opus 9 9 9 9 8 9 8 9 9 9, exam readiness 9; Fable 9 9 9 9 8 9 9 9 9 9.
- Leaving a level past its brief, or a practice check with answers, asks first in a dialog (Stay has focus); the X buttons and the header link go through it, and leaving the page gets the browser prompt.
- The best launch record keeps the cheapest design among those passing the most checks, so par shows the par design on the path and the ending (test in launch.test.ts).
- The ending offers the first shift only when an incident is due; otherwise it says when on call starts.
- Bill tiles are grey on every launch when the design does not work; the launch announcement names unscored checks; the ending grid reads "not scored" for cost on such a design.
- The Care launch no longer blames monitoring when the simpler model is the cause; diagram and tile show the same recall.
- cache-exam-care compute sums add up (32 hours a day, 36 minute cached run); the Care batch scores are ready Sunday 23:40.
- Grounding results read as tests passed out of 100, matching the rubric test wording.
- Source links read as product and topic ("BigQuery: create k means"), with a test.

## Loop 22
- Round 9: Opus 9 9 9 9 9 9 8 9 9 9, exam readiness 9; Fable 9 9 9 9 8 9 9 9 9 9.
- The browser Back and Forward buttons go through the leave guard too: the address is put back and the dialog asks.
- A half picked, unlaunched build asks before leaving as well.
- Stay on the practice check keeps the saved run; it is cleared only when the check is really left.
- The tutorial keeps its slider on reload, so step 4 restores with the player's own line.
- Source links show each page's own title, fetched from the pages (content/pagetitles.ts), hyphens as spaces.
- "AUC" and "AUC PR" are tappable terms.
- The Care risk check no longer claims a voicemail fix that never ran; one lowcode line gives the real return rates.

## Loop 23
- Round 10: Opus all 9, exam readiness 9; Fable 9 9 9 9 9 9 8 9 9 9 (copy 8).
- The Care monthly audit option no longer contradicts the sim: only the monthly audit compares answers with nurse labels, the first is in week 4, and no retrain lands before week 6.
- Eight names that showed untermed are tappable terms: Cloud Scheduler, JAX, Compute Engine, AUTO_CLASS_WEIGHTS, BOOSTED_TREE_CLASSIFIER, Flash Lite, random search, cloudml-hypertune.
- The screen reader status clears when a level moves to its next step and when On call moves to the next incident, unless a message was just given.
- Stay or Escape on a leave dialog opened by Back puts focus back on the page heading.
- The tutorial keeps the slider's moved state on reload, and saves the cut only once it is moved.
- The Care skew and drift lines say when the monthly audit's labels arrive; the risk line names the right cause; Stay keeps the scroll position.

## Loop 24
- Round 11: Opus 9 9 9 8 8 9 8 9 9 9, exam readiness 9; Fable 9 9 9 9 8 7 9 9 9 9.
- The Care change order rewrites Yara's line with its own quality: labels a month late show the voicemail gap in week 5, and no fix is claimed.
- Care audit lines say why: without skew, labeling voicemails only starts at the week 4 audit; with skew watched, voicemails are already named, so the week 4 labels go straight into a retrain.
- With same day labels and no input watch, the quality line says the labels find the miss, so par's dropped watch has its reason.
- The tour's new parcels are tuned so every best straight line keeps 5 or 6 of 8 against the wiggly rule's 3.
- ROUGE, BLEU, LLM and LLM judge are tappable terms; Cloud Scheduler is defined without "cron".
- An On call shift serves at most 8 incidents, most overdue first; the progress dashes wrap on a phone.
- The leave dialog has the same padding as Settings; an opened term closes when the practice check moves to another question; chart mark labels past the middle sit left of the mark, and at the foot of the chart when a target line labels the top.
- A clock set back no longer crashes a review (test in recall.test.ts).
- Clues for label delay no longer accept speed as an owner; "joins on day 10" accepts risk.

## Loop 25
- Round 12: Opus 9 9 9 9 8 9 8 9 9 9, exam readiness 9; Fable 9 9 9 9 9 8 9 8 9 9.
- weights, layers, L2 and hidden units are tappable terms (not the singular weight, which the game also uses for parcel and patient weight).
- The Care change order says why a drift watch misses voicemails, and its recall line runs through week 6 like the tile.
- A clue with a second owner names both owners and both worries.
- The final review serves 8 a shift as well; the shift over screen says how many ideas wait for the next shift.
- Dashed chart lines draw dashed again, so series differ by line style as well as color.

## Loop 26
- Fable round 12 F2, F4 and F5.
- The launch on a phone keeps the X beside the title; the chart of every design opens scrolled to the ringed design; a lone metric tile spans its row (tiles wrap as flex items).
- "Launch again" only after a launch in this visit; "First month bill" without a dash.
- Every numeric tile target says its direction: at least, at most, by a time, all of a count, or none. A test counts what is left vague (under 8) and checks the direction agrees with the tile's color; it found one Market tile green under its target (now 0.71).
- Chart labels in a wide level stage are drawn at 8 units, so they render near the size of the text around them.
- In reduced motion a lane link's arrowhead sits just above the node it feeds, not in the gap between two side by side nodes.
- Reports say a table is "shown here", not "below", since it sits above or beside the text; the practice review still drops those sentences.
- Idea check decoys prefer ideas already met and push last any that name a term a later level teaches.
- decision tree(s), quantize and quantized are tappable terms. The tour's two 12 km parcels sit in different rows.

## Loop 27
- Round 13 Opus: 9 9 9 9 9 9 8 9 9 9, exam readiness 9 (copy 8).
- The first idea check (lowcode-1) has its own second near miss, so no decoy borrows a later idea's words; the idea check lists its terms once below the lines, since a term inside a button cannot be tapped.
- The loan monitoring review no longer says the training data decides nothing: skew needs it to compare against; only how many years it covers decides nothing.
- The Care change order's skew pass says nurses label a sample of voicemails by hand that week, so the retrain does not wait for the late labels.
- A red or amber tile with no target says "a problem" or "near the limit" on screen, not only to screen readers.
- Round 13 Fable: 8 9 9 9 9 8 9 9 9 9 (motion 8, visual 8).
- On Launch the diagram scrolls into view first, so the build plays on screen on a phone and at 1440; the result comes up after.
- Every forward link's arrowhead in reduced motion sits just above or before the node it feeds, so none lands in the gap between two side by side nodes.
- Practice check tables wrap at word ends, not inside words.
- On a phone the chart of every design keeps its row names pinned at its left while it scrolls; the scroller is a focusable region. Late or broken dots are darker (3.3 to 1).
- The path card says "8 incidents this shift, 16 due in all" when more than a shift is due.
- The practice review says a folded table is "in the case notes"; "bucketized" is a term; tile targets read "at least" and "at most" everywhere; the coats chart shows three winters over 12 quarters.
- A chart's target label moves to the left, under its line, when a mark runs through the right end. Check and cross icons keep their size. "Not scored" sits in the check's text, so the brief column stays readable at 1024. Tour dots use a third row so wrong rings never touch.
- The ending already shows the best design; Fable's red ending came from a jump save with bestPassed 4 and no best design, which play cannot reach.

## Loop 28
- Round 14 Opus: 9 9 9 9 9 9 8 9 9 9, exam readiness 9 (copy 8).
- The idea check's terms keep their own case (BigQuery, Dataflow, SQL), from the glossary's spelling.
- A clue's second owner starts its sentence with a capital ("The ticket counts too").
- data-3: "scans sit in BigQuery and grow"; 6 TB of scans belongs to Oskar, with Tobi too, not to the ticket; Spark is a term.
- lowcode-1 no longer links the Gemini tuning page among its sources.
- Round 14 Fable: 8 9 9 9 9 8 9 9 9 9 (motion 8, visual 8).
- The launch diagram stays pinned while the build plays, so a phone watches the whole change (checked at 375: in view from the tap to the last check, 2 s); when it is off screen in a short window, the page brings it in before the build starts. One scroll to the result follows. A second tap during that wait does nothing.
- The pinned row names on the phone chart are drawn on a white halo, not a panel, so the budget line, the $0 tick and the dots show behind them; the scrolling copy of the names is hidden on a phone, and the scroller's focus ring sits inside it.
- Care's quality check reads "at least 0.85" like its tiles; the "two typical questions" table has shorter headers so it fits at 375.

## Loop 29
- Round 15: Opus 9 9 9 9 9 9 9 9 9 9, exam readiness 9 (all 9s); Fable 8 9 9 9 9 8 9 9 9 9.
- The launch keeps its side by side layout (and its pinned diagram) until every check is read, so at 1440 by 900 the diagram stays in view for the whole build (checked: 142 to 823 px); the result is centred after, with room above its headline.
- The phone chart of every design freezes its row names like a column in a sheet: a white panel over the rows only, with a rule at its edge, so names never print over dots; the opening scroll puts the ringed design, and the budget line when both fit, to the right of the panel.
- Practice check tables on a phone tighten their padding and scroll rather than clip.
- lowcode-2 has its own second near miss, so its idea check no longer offers level 1's idea; lowcode-1 links only pages about picking the model.
- The practice check offers "Exam pace" (not "Full length"); its review labels an exam case by its section only, not by a level title that does not fit it.

## Loop 30
- Round 16: Opus 9 9 9 9 9 9 9 9 9 9, exam readiness 9 (all 9s); Fable 8 9 9 9 9 8 9 9 9 9.
- Pressing Enter on a practice question with no answer now shows "Pick an answer first, or press Skip for now" (Finish on the last one) and announces it; the key line says Enter goes on from a picked answer.
- The frozen phone chart panel covers the axis strip as well, with a soft edge shadow, so ticks never show under the names; the $0 tick starts at its line, and the opening scroll keeps the budget label clear of both edges.
- The wide launch diagram is capped below the window height while it is pinned, so it fits a 900 px window (checked: 846 px).
- Both near misses in an idea check mark the words they change.
- Two practice tables fit at 375: Care admissions has shorter headers, and the long strategy name in the one night pilot can break.
- On a wide screen the launch keeps its two columns after the build; the result takes a full row under the diagram and the parts, so nothing jumps when the diagram unpins (checked at 1440 by 900: both columns kept their place and width).

## Loop 31
- Round 17: Opus 9 9 9 9 9 9 9 8 8 9, exam readiness 9 (accessibility 8, accuracy 8). Fable was stopped before scoring, so the layout sweep below could run first.
- Layout sweep (scripts/layout-sweep.js, rerun each loop): in the dev page it opens every unit, steps through all 347 practice questions, walks every level by its main button and first options, and opens every launch, at 375 by 812, 768 by 1024, 1440 by 900 and 1440 by 700. It lists anything wider than its box (a table that scrolls or is cut, anything past the window edge) and any pinned launch diagram that does not fit the window.
- A case table wider than its box (a phone) shows each row as label and value pairs, so none scrolls sideways or breaks a word; narrower tables stay tables, with tighter padding. Long tile words wrap inside the tile. The sweep found six such tables (five practice, one level) and one tile row at 375 before the fix.
- The Care triage practice case no longer says Google patches the scikit-learn serving image every month; it asks for as few images as possible that the team builds and keeps up to date, which the prebuilt container still meets.
- After a miss, a letter key moves focus to the newly picked option (the first pick stays pressed but disabled), so Enter runs what was picked.
- The focus fix was checked by keyboard on lowcode-1: a miss on A, Try another, then C pressed while B had focus moved focus to C, and Enter ran C. In a pick two question focus goes to the option whose letter was pressed.
- Review fixes: a stray closing brace at the end of styles.css removed; a table re-measures when its content changes and keeps its mode while hidden; the stacked labels are not read twice by screen readers; the Care triage routine option says the SDK builds its image.
- The sweep also presses Launch on every unit (filling any part still on Choose) and measures the pin through the build. At 375 the pinned diagram grew to 560 to 615 px of 812 while the result tiles showed; on a phone the pin is now compact (a shorter drawing, tighter tiles, every number and target kept), 443 px at most, so the parts and checks keep 40 percent of the screen.
- Sweep results before the judges: no findings at 375 by 812, 768 by 1024, 1440 by 900 or 1440 by 700 (practice, levels, launches and launch builds).

## Loop 32
- Round 18: Opus 9 on every dimension, exam readiness 9.
- The bank orchestration case's claim that an Airflow environment bills while it exists now has a fact row (E30, read on Google's Managed Service for Apache Airflow pricing page today).
- A case table is no longer a tab stop: it never scrolls now, since a table too wide for its box stacks.
- Round 18 Fable: 8 9 9 9 9 8 9 9 9 9 (motion 8, visual 8). The sweep had launched first options only; a passing data design draws a parcel table that made the wide pin 942 px.
- A very tall launch diagram (lowcode, data: about 3.7 times taller than wide) puts its log, tables and tiles beside the drawing on a wide screen, so the drawing is larger and the pin fits: the passing data design is 641 px at 1440 by 900, within 684 at 1440 by 700.
- The phone no longer jumps when the result arrives above the parts: the launch turns off scroll anchoring, so the page stays put and then scrolls to the result.
- The sweep now launches each unit twice (first options, and a design that passes every check, found with the engine), watches the scroll position through each build for a jump of most of a window, and lets a phone pin take up to three quarters of the window (the data launch's passing result table makes it 605 of 812).
- A stacked table shows each row as a wrapping line of label and value pairs, so a six column table is a few lines, not a column of 36; a long joined name breaks only where its words join. The lowcode-1 table caption says "field", not "column". The practice check's two start buttons share a row equally.
- Sweep before stopping: no findings at 375 by 812 (all parts) and 1440 by 700 and 1440 by 900 (launches, both builds). The owner stops the loop here to play the game himself.

## Loop 33
- SkillCertPro gap pass: two agents read all 1,243 questions in every set but 22 (first lines only, nothing saved), grouped them into 104 patterns, found 65 already taught, and wrote 31 original exam questions for the rest, each checked on Google's docs with a fact row (49 new fact rows, 34 new terms). Skipped as outdated or too thin: Explainable AI methods, recompiling TensorFlow Serving, Deep Learning VM framing, RNNs for sequences, and about 180 plain definition questions. Still to do: 10 patterns, listed in the notes folder's gap-pass files.

## Loop 34
- Ask the coach: an open chat on the map, in every level and in the practice review, so a player can ask any machine learning or Google Cloud question without leaving the game. It uses the shared Gemini coach (sign in, consent, daily limit), keeps the last three exchanges, and never changes score or progress. Inside a level the coach learns the level's idea only after the player has tried the attempt, so it cannot hand out the answer first. Checked at 375: the dialog fits, no overflow.
- Settings: the progress file buttons show only to a player who has not signed in (a signed in player's progress already follows the account), and Start over is now Restart the game, with Erase and restart to confirm.
- Copy that contradicted sign in: the coach consent no longer says it explains only from what the game has shown (the chat answers anything), the tour line says progress follows you once signed in, and the record no longer says it counts "in this browser".

## Loop 35 (owner playtest, part 1)
- The owner played the landing, tour and first two levels and talked through every confusion. The rules taken from it are in docs/voice.md: context before the ask, screen order is reading order, a word is used before it is defined, results name their subject, proof not claims, misses teach and never punish, plain short human sentences. docs/teaching-index.md (node games/pmle/scripts/teaching-index.mjs) lists what each level teaches first and what it relies on; engine/voice.test.ts checks the house style.
- Landing is one line and Start; 5 intro screens set up who you are and why before the tour. The tour states each goal first, scores every parcel on the chart, uses the line as its one control, and tells the overfitting trap as Monday's story.
- Levels save at every step and reopen where the player left. The clue step is a sorting grid (decides the model or just detail), Check opens only when all are sorted, no points taken away, owners only from the second unit. A wrong first pick shows what happens and offers to change it. Every level has its own reflection question and an evidence line. Tidy up, a mic button and spellcheck help with writing. The coach knows the cast.
- Level openings put the request before the system diagram, and dim parts not built yet.
- US spelling across the game (color, center, labeled, normalize, gray), checked by the voice test.
- Misses show a red cross again (clue results and missed picks), with kind wording kept; the owner will review this with real players.
- Level 2 shows the math behind "27 in 100": a message to a real return saves about $3.67, so $1 messages pay once more than 27 in 100 reach one. Voice rule 5 now asks for the math wherever a derived number first appears.
- The coach now gets the text on screen (after the attempt, and in the practice review), so it can work with the exact numbers shown: "what is recall here?" gets 1,152 / 1,600 = 72%. Level 2's reflection asks one clear question; a test keeps every reflection to one question.
- Warmer and clearer across the whole game (voice rules 8 to 12): every level opens with a friendly brief that recaps the story; all 360 incidents and about 30 logs and tables get a plain words line; every term is taught in the scene before a question uses it; about 30 missing facts added so each question can be reasoned out; 417 optional nudges; each clue names its question, sorts into "Points to the answer" or "Just background", and 31 phrases count as right either way. Line charts label their across axis. A term is underlined once per screen.
- The "closest to what you meant" step offers the idea, 2 clearly different ideas from other levels (labeled as such) and "none"; the lookalike wrong version shows only after the pick, with the changed words marked and a plain why. All 39 ideas and decoys rewritten in plain words with examples. Every answered pick is saved and comes back locked after a reload, and outside links open in a new tab. Rule 13: level 3 shows how the band edges and the average come from the training orders before it asks.
- Level 3 says training runs once: CREATE MODEL saves the model with its prep numbers, and ML.PREDICT reads only the saved model and the new rows.
- After any answer, tabs above the diagram switch between Before, Your pick and The fix, so the starting numbers stay in reach.
- Incidents show the plain telling instead of the report plus a repeat of it, as a "Raised by" card; the practice exam keeps the exam wording with the plain telling behind "Explain this case". Level openings label theirs "What this means".
- Cost and cutoff answers do the math with numbers shown before the answer (fraud blocks: 380 × $400 against 2,000 × $90); 4 more cases fixed the same way. Level 2 ends with the general cost check.
- The coach reads the screen in every step; while a question is open it helps with the numbers and keeps the answer back.
- Titles use digits; the tour ends with a "What is ahead" map of the 6 units; a Team button in the level header lists the 4 people and what each watches.
- "Try a similar one" after the clue check: a new practice case of the same decision for every level, not scored.
- Team card closes on a click or tap anywhere outside it, or Escape.
- "Held back" is now a glossary word in every form (held back photos, orders, AUC), not only "held back rows": tap it for the plain meaning.
- Picture it: beside each level's setup, every tool or idea on the table is drawn as a machine (what you hand it, what you get back), with an everyday comparison and Google's own page or video. Unit 1 done and reviewed in the browser one level at a time.
- The "closest to what you meant" step now offers 2 tempting wrong versions of the same decision (the honest case for another option), each with why not after the pick, in place of unrelated ideas from earlier levels. Unit 1 done.
- New words on a level's first screen fold into one line, so the first screen is not a dictionary.
- Unit 2 (Freight's data): pictures and tempting wrong versions, reviewed in the browser one level at a time. Pictures that hinted at the answer were made neutral; data 5's setup no longer explains only the right option. Fixed "the The data launch".
- Unit 3 (Play's models): pictures and tempting wrong versions, reviewed one level at a time. Made the boosted trees picture generic, explained Dockerfile, lengthened short wrong versions so length gives nothing away.
- Unit 4 (Tycho Bank serving): pictures and tempting wrong versions, reviewed one level at a time. Removed answer hints (XGBoost named in the prebuilt picture, "same tables training used", "picture still clear") and cut setup sentences that explained only the right option.
- Unit 5 (Market's pipelines): pictures and tempting wrong versions, reviewed one level at a time. Setup definitions the pictures now carry were cut (pipeline 1, 2, 3, 4, 6); muddled smoke alarm comparisons on pipeline 5 replaced.
- Unit 6 (Tycho Care watching): pictures and tempting wrong versions, reviewed one level at a time; setup definitions the pictures carry were cut. New test engine/looks.test.ts: every level has 2 to 5 pictures and 2 wrong versions, no dashes, links only to Google, and no wrong version under half the idea's length (it caught 6 short ones in units 2 and 3, now fixed).
- Follow ups: lowcode 6 now pictures the global endpoint (it is an option in its incidents). The first boosted tree options, in lowcode 1 incidents, say what one is in plain words. Glossary words keep their full stop or comma on the same line, and stacked table labels never break inside a word.
- Who you build for: a new tour step before "Your job". A map of Tycho's five businesses around Kepler; tapping one draws its line from Kepler and shows its problem, its model and its unit, then one quick check. Every level brief now names a business in full ("Tycho Market") the first time; engine/names.test.ts holds it.
- The Tycho map also opens from the path screen ("Who you build for at Tycho"), for players who skipped the tour or forgot a name.
- Coach: one panel docked at the side instead of a pop up; the game stays usable while you talk. Each page keeps its conversation until you press Clear. Selecting text shows one "Ask the coach about this" chip that opens the panel with the text quoted. The match step advice now varies by level, and the explain question stays on screen after Check it.
- Table review: all 263 tables read against their text. Fixed 18 where a fact the text names was not in the table (constant 12 kg, missing rows that make a sum, a missing side of a comparison, a header that mixed scaled and raw units) or where text and table disagreed.
- Counts as digits everywhere a player reads them (2 days, not two days); voice test holds it. The scaling incident now shows the average weight each path subtracts (10, 13, 7.5 kg), so its scaled numbers can be checked.
- Find the clue asks "would it change what we build?" with Yes/No buttons, a varied hint per case, and feedback "Changes the choice" / "Does not change the choice". The sort grid now lists phrases in the order the request shows them (23 of 78 cases were out of order).
- "held back" (made up) becomes "holdout", the real term, glossed as also called the test set (about 420 uses).
- Exam words: false alarm becomes false positive, cutoff becomes threshold, test and validation rows become test and validation set; lowcode-2 bridges the plain words to holdout and false positive. Rule added to voice.md.
- Fit check: the $1 "check your size and color" message becomes a friendly fit check, with a dry aside in brackets. voice.md now allows a little humor where a scene invites it.
- Launch board under 1280px: the pinned diagram keeps its parts in a row and scrolls sideways, instead of stacking and shrinking to unreadable under the height cap. Oskar check now says fit check, 33%.
- Launch threshold options state their trade off in words (10% catches almost all, but few flags are real; the curve keeps 72 caught with as many real flags as possible).
- Order input: blocks start shuffled by a stable key and never solved; drag or the up and down arrows move them, and focus stays on the moved block. The exact order picks the correct option, any other picks the play's wrong option (the runner up).
- Sort input: cards start in a pool; tap moves a card to the next bucket, or drag it to one. Once every card has a bucket, all right picks the correct option, any slip picks the runner up.
- Plays in units 1, 2 and 5: lowcode-4 and lowcode-6 sort; data-1, data-3 and data-6 sort; data-5 slider (who runs the machines); pipeline-2 sort (which steps can reuse a cached output); pipeline-3 and pipeline-6 order; pipeline-5 slider (when the retrain starts). No 2 levels in a row in these units share an input.
- Skips: lowcode-1 clue (first level is now Try it and Done only), lowcode-4 incident, data-2 incident, data-5 clue, pipeline-2 clue, pipeline-5 incident.
- Try it setups cut: lowcode by 29% (815 to 578 words), data by 21%, pipeline by 12%, where the play or the picture cards now carry the information. The data-1 runner up and the lowcode-4 Vision API reveal now read true for a wrong sort as well.
- Options in lowcode, data and pipeline incidents name what they change ("Lower the threshold", "Keep promised_date"), for the new voice test.
- Predict input: a small chart shows what happened so far; the player drags, taps or uses the arrow keys to put the line's end, and the nearest shape picks its option. The reveal after Run it draws the real line. Spot input: the player taps the row at fault (radio rows, so glossary words inside stay tappable), and each row stands for the move that fixes it.
- Plays in units 3, 4 and 6: train-2 predict (validation loss after epoch 12; its Before curve now stops at epoch 12 and the early stopping reveal draws all 40 epochs), train-3 slider (trials at once), train-4 spot (the slow input), train-6 slider (what each chip is built for), train-7 spot (3 idle GPUs); serve-1 slider (where and when a swipe is scored), serve-3 spot (the champion alias), serve-4 slider (share v4 decides), serve-6 spot (the replica cap), serve-7 slider (bits per weight); monitor-1 predict (recall after the 90 day switch), monitor-2 slider (drift alert threshold: nothing fires, so the answer is a different move), monitor-3 spot (the overall 0.86), monitor-5 spot (the tool that reads every patient). No 2 levels in a row share an input; `ui/play/predict-spot.test.ts` checks it.
- Skips: train-3 incident, train-5 clue, train-8 clue, serve-2 clue, serve-5 incident, monitor-2 incident, monitor-4 clue. monitor-2 keeps its clue: it is the only level in its unit whose owners are the job and speed.
- Try it setups cut: train by 32% (679 to 461 words), serve by 30% (387 to 272), monitor by 25% (281 to 210). Numbers the play or the tiles now show left the setup.
- 3 incident options in train and serve name what they change ("Move the run to CPUs"), for the voice test.
- Done step: the 3 line match and the near miss panel become 1 action. The near miss is shown word by word and asks "Which words?"; the player taps the changed words, then sees them marked, why the version is wrong, and the idea said right. Any changed word tapped and no shared word tapped counts as yes for the self check; anything else is no.
- Self explanation: 1 optional line instead of a box and a compare step. The line is kept per idea on this device (`tycho.pmle.said.v1`, not in the account save), and the next incident of that idea shows "Last time you said".
- Brief: the new words list is gone (terms stay tappable in the text), and the line under the brief names only the steps this level really has, so a skipped clue no longer promises one.
- Briefs in lowcode and data are 2 sentences each.
- Picture it at first meeting: a tool the course shows for the first time (worked out from course order in `ui/firstMeet.ts`, not the save) appears in Try it as a "new" row: what goes in and the tool, then 1 tap on what comes out, then the everyday comparison. Rows sit under the options that name them only when every option gets one, so a card never points at the answer; otherwise they sit above the input. Tools met earlier get no card, and the old Picture it card under the diagram is gone.
- Why not the other ones opens by itself after a miss (Try it and incidents) and stays closed after a hit.
- Incident report: units 1 and 2 tell it in plain words first, with "See the original report"; from unit 3 the raw report leads, with "Say it plainly", and a miss opens the plain words by itself. The unit is the incident's own unit.
- Clue sort: every phrase starts as background and the player taps only the ones that change the choice; Check is open from the start. "Either" phrases still count both ways.
- Owner step: off in every level (`OWNER_STEP = false` in Beats.tsx); the code path stays for a launch. `askOwners` from Level.tsx is now ignored.
- Test out: a quiet "I know this: test out" button under Start on the level brief, shown only when the idea has 2 or more `exam` incidents. It serves the first 2 as incidents with Sure / Not sure, 1 at a time. Both right: "Both right. This level counts as done." with the peak in 1 line, then the level is recorded like a finish (`finishLevel(..., 'testout')`: levelsDone, Tycho part built, FSRS Good so the idea still comes back, `level.testout` and `level.done` events, `testedOut` list in the save). Any miss: "Let's do this one together" with why, then the normal level from its first step; no penalty. A miss is not logged yet (Level has no state hook without an App.tsx change). The Path marks the level "tested out".
- Read the artefact: 10 option-only Try its now need 1 number or cell from their table or tiles (lowcode-1, lowcode-3, data-2, data-4, train-1, train-8, serve-5, pipeline-4, monitor-4, monitor-6). The deciding number left the setup (and the data-4 brief), and each nudge names the tile or row to read. No arithmetic. Played data-2, train-8 and pipeline-4 at 1280px: tiles sit above the fold.
- Data in motion prototype on data 1: after a run, 5 real parcel rows show what the pick did (drop slides the 2 leaked columns out, a date split sorts the rows and cuts a test set, class weights grow the late rows), with its exam term. The label now names the 2 columns, and the last "Held back" tiles are "Holdout".
- Data in motion in units 1, 2 and 5: lowcode-2 (threshold slides the flag column at 25% and 80%, class weights grow the returns), lowcode-3 (TRANSFORM and the view as a live row that matches or flashes, dropped bands), data-2 (time split, class weights, weather dropped), data-4 (tokenization of names, phones and driver id), pipeline-4 (Feature Store, shared function and TRANSFORM as live rows for shopper 5521). Policy tags, CMEK and the service picks get none. datamotion-rollout.test.ts checks columns, row counts, 1 sentence notes and still on wrong picks.
- Data in motion in units 3, 4 and 6: train-4 (input pipeline moves the rows into TFRecord files read in parallel; half batch still reads 1 CSV), train-7 (data parallel deals a batch across 4 GPUs; model parallel and half batch still on 1 GPU at a time), serve-5 (training serving skew: the checkout count flashes, Feature Store and the BigQuery query match), monitor-1 (skew and drift on days_supply, labels that fill in on day 30, a Sunday retrain that still weights old 30 day rows), monitor-2 (concept drift: same message, new category; relabeled rows), monitor-3 (dropped group columns, a sliced fix that turns the phone rows urgent, a drift watch that matches). The live row draws at the bottom, so each skew story puts its matching training row last. Skipped levels whose pick is hardware, rollout or tooling. motion-units.test.ts checks that each motion fits its story.
- Done step: the word hunt is gone. 2 in 3 levels end on a 1 question exam check (the idea, its near miss as the trap, 2 tempting wrong answers), 1 in 3 on true or false for 3 claims; the shared opening moves into the question so options stay short.
- Exam words: 'holdout' became 'test set' everywhere (the exam's word); holdout is now a glossary synonym. Look cards ask 'What comes out?'; Validation rows became Validation set with a plain answer. Data 2 setup cut to 3 sentences, 1 question.
- New terms: before the pick only the name and everyday comparison show ('New on this page', above the setup); what goes in and comes out shows after Run it. Test: a comparison never words the right option. Retry line no longer narrates scoring.
