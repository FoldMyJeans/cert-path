# Scores (Maya, round 2 p1)

Scale 0-10. Dimensions: Mission clarity (MC), Teach-before-ask (TBA), Tutorial/intro sufficiency (TIS), Learning (LRN: could Maya explain it to a friend?), Fun and engagement (FUN), Visual and product polish (POL), Would-continue (RET). One line of reasoning per score. Units also get a plain mean of the seven.

## Intro + Tutorial ("How a model learns", 5 intro screens + 6 tour steps)

- MC 9: every step had one clear ask (call 6 parcels, aim for 6, pick a rule to ship, meet 5 teams).
- TBA 9: model, feature, label, training, overfitting, test set each named only after I'd done the thing.
- TIS 8: enough to start; loses a point for 5 text-only intro screens before any interaction and a jargon roadmap (SQL, drift, Vertex AI) at the end.
- LRN 9: I can explain model, label vs feature, and overfitting with the intern story.
- FUN 8: drag-the-line and the intern choice are genuinely playful; the gut-call is too easy.
- POL 7: clean, but the intro is bare text ("This is you." with no picture), and parcels in step 1 contradict step 2 silently.
- RET 9: after the tour I wanted to keep going.
- Mean: 8.4

## Unit 1: First models (low code AI)

### Level 1 "Which orders are returned"
- MC 8: ticket is crisp; ticket repeated 3 times on the intro screen.
- TBA 7: classification/forecast/clustering taught by analogy first; but logistic_reg, CREATE MODEL code and "regression" appear untaught.
- TIS 7: the level intro analogies (warehouse spreadsheet, mail sorter) were enough to answer.
- LRN 8: I can explain yes/no vs number vs number-over-time vs groups.
- FUN 7: card sort is fun; it never grades the sort, which is a dead end.
- POL 6: hierarchy off (huge ticket, Start below the fold), code dump, long scroll to Continue.
- RET 8: the Monday "your model scored real orders" payoff + level 2 teaser hooked me.

### Level 2 "Right 96% of the time"
- MC 8: "How can both be true?" is a great puzzle hook; target "messages that pay" vs "at least 30" inconsistent.
- TBA 5: recall, precision, accuracy and a break-even calculation crammed into one paragraph; the 27% math is explained only on the NEXT step.
- TIS 6: needed the nudge to act.
- LRN 9: best lesson of the unit: "always says no is 96%" + slider made precision/recall click.
- FUN 8: threshold slider with live numbers is a real toy.
- POL 7: 2x2 grid and tiles are clear; dense paragraph and "class weightsi" glitch.
- RET 8: felt smart afterwards.

### Level 3 "Missing at 6"
- MC 5: opens on the price_band incident, then swerves to an unrelated coat-forecast "incident" labelled "a request, not a fault".
- TBA 4: a 12-line SQL paragraph (scaling, typical spread, QUANTILE_BUCKETIZE, STANDARD_SCALER) before the question; scaling properly explained only in L6.
- TIS 5: answered from the "recipe card stapled to the model" analogy alone.
- LRN 6: I got "do the prep the training way, with training's numbers" only from the clue step.
- FUN 5: wall of text; no toy to play with.
- POL 6: good run log; "trainingi" glitch; diagram fine.
- RET 6: the first time I felt lost and a bit annoyed.

### Level 4 "Torn seam or wrong size"
- MC 9: sort photos so refunds go out in a day. Clear.
- TBA 8: AutoML / custom / prebuilt API each taught with the suit analogy before the choice.
- TIS 8: enough.
- LRN 9: off-the-rack / tailor / sew-it-yourself is unforgettable.
- FUN 7: sort + pick; sort ungraded again.
- POL 7: "label detection" collides with "label" column; "stain, 0.93" unexplained.
- RET 8: smooth.

### Level 5 "The assistant"
- MC 8: Friday deadline for a support bot is clear; incident swerve to Bank fraud first.
- TBA 8: grounding, Gemini, tuning taught by analogy first; RAG only as a footnote.
- TIS 8: enough.
- LRN 9: grounding vs tuning vs bigger model: I'd use this at work tomorrow.
- FUN 8: the bank-fraud incident made me reason with money, not keywords; earbuds example is perfect.
- POL 7: "modeli", "prompti" glitches; HUD "Models live 0 of 6" never moves.
- RET 9: most relevant level for my AI-product goal.

### Level 6 "4 cents an answer"
- MC 9: cost per answer must drop below 3 cents. Very clear.
- TBA 8: tokens, caching, batch, provisioned taught by analogy before the choice.
- TIS 8: enough.
- LRN 8: I can explain why caching beats batch for a live chat.
- FUN 6: incident is a near-repeat of L3; the clue step now feels like a chore.
- POL 7: 99% bar is a strong visual; same template as every level.
- RET 7: rhythm fatigue setting in, rescued by the launch teaser.

### Launch 1 "Build the whole system, from blank"
- MC 8: 4 slots, 4 team checks, a budget; "one fact changes an answer" is never confirmed after launch.
- TBA 7: mostly taught parts; boosted tree vs logistic difference never explained, only priced.
- TIS 7: the left panel gives enough to build it.
- LRN 7: "a pricier model can be the better buy once you count losses" is a real lesson; why boosted trees win isn't.
- FUN 9: deck-building with a live bill and a 176-design scatter; hunting par is addictive.
- POL 8: diagram lights up, team cards tick; par copy clumsy; the "twist" text is a recycled fact.
- RET 9: the best part of the game so far.

### Section check: Low code AI
- MC 9: clear rules, pace, pick-2 warning.
- TBA 4: 7+ terms first met inside the test (ROC AUC, quantile, object detection, function calling...).
- TIS 7: the intro card explains how the check works.
- LRN 8: the reviewed traps are the best explanations in the unit.
- FUN 6: plain quiz, but short.
- POL 8: clean exam-like layout, timer, question nav.
- RET 7: 5 of 5 felt good but hollow (2 partial guesses).

### Unit 1 overall
- MC 8: tickets are crisp; incident swerves and repeated copy cost a point.
- TBA 6: analogies-first is the rule, broken by code dumps, dense L2/L3 paragraphs and check-only terms.
- TIS 7: level intros mostly suffice; L2 and L3 did not.
- LRN 8: I can explain classification vs regression vs forecast vs clustering, precision vs recall, threshold by cost, AutoML vs API vs custom, grounding vs tuning, caching.
- FUN 7: launch and slider are great; the identical 4-step template wears thin by level 5.
- POL 7: clean and consistent, with the "i" glitches, frozen "Models live" counter, long scrolls.
- RET 8: I'd come back tomorrow, mainly for launches.
- Unit 1 mean: (8+6+7+8+7+7+8)/7 = 7.3

## Unit 1 change orders
### Change order (a): 5-minute packing
- Mission clarity 9: one fact, one red check, obvious what to fix.
- Teach-before-ask 8: everything needed was taught in the launch.
- Tutorial/intro sufficiency 8: same builder, no new UI.
- Learning 8: speed costs money, so the fancy model had to go. A real trade-off.
- Fun and engagement 8: tight 2-minute puzzle.
- Visual and product polish 6: diagram still says "packs at 2 hours" after the change.
- Would-continue 8: wanted the next one.
### Change order (b): free fit-check email
- Mission clarity 6: "Fix your design" when nothing needed fixing.
- Teach-before-ask 7: no new idea, so nothing untaught.
- Tutorial/intro sufficiency 7: same builder.
- Learning 3: the changed fact had no effect; the lesson repeated (a).
- Fun and engagement 4: anticlimax.
- Visual and product polish 7: clean; path header showed "Models live: ." blank.
- Would-continue 6: would skip it next time.

## Unit 2: The data
Format: MC Mission clarity, TBA Teach-before-ask, TIS Tutorial/intro sufficiency, LRN Learning, FUN Fun and engagement, POL Visual and product polish, RET Would-continue.

### L1 "99%" (leakage)
- Incident: MC 8 (clear ask), TBA 4 (Document AI never taught; gloss gives the answer), TIS 6, LRN 5, FUN 6, POL 7, RET 7.
- Try it: MC 9, TBA 9 ("not yet" cells teach it), TIS 9, LRN 9 (leakage sticks), FUN 9, POL 8 (weather column appears from nowhere), RET 9.
- Clue: MC 8, TBA 8, TIS 8, LRN 7 ("99 is a warning sign" note), FUN 6, POL 8, RET 7.
- Done: MC 8, TBA 8, TIS 8, LRN 8, FUN 7, POL 7 (glyph glue), RET 8.
- Level: MC 9, TBA 7, TIS 8, LRN 9, FUN 8, POL 7, RET 9. Best level of the game so far.
### L2 "Next month is not a random month"
- Try it: MC 9, TBA 8, TIS 8, LRN 8, FUN 7, POL 8, RET 8.
- Clue: MC 8, TBA 8, TIS 8, LRN 6, FUN 5, POL 8, RET 7.
- Done: MC 8, TBA 7 (upsampling only met in the trap), TIS 8, LRN 7, FUN 6, POL 8 (confusion grid is clean), RET 7.
- Level: MC 9, TBA 8, TIS 8, LRN 8, FUN 7, POL 8, RET 8.
### L3 "6 terabytes"
- Incident: MC 8, TBA 9 (real recall), TIS 8, LRN 8, FUN 8, POL 8, RET 8.
- Try it: MC 8, TBA 7 (Spark gloss confusing), TIS 8, LRN 8, FUN 7, POL 6 ("Days to build" blank, glyph glue), RET 8.
- Clue: MC 8, TBA 9 (plain-English parentheses), TIS 8, LRN 6, FUN 5, POL 8, RET 7.
- Done: MC 8, TBA 8, TIS 8, LRN 7, FUN 6, POL 5 (option text not clickable, 9 source links), RET 7.
- Level: MC 8, TBA 8, TIS 8, LRN 8, FUN 7, POL 7, RET 8.
### L4 "Names in the table"
- Incident: MC 8, TBA 9, TIS 8, LRN 8, FUN 7, POL 8, RET 8.
- Try it: MC 9, TBA 9 (drawer/safe-box analogies), TIS 9, LRN 9, FUN 8 (names-vanish animation), POL 9, RET 9.
- Clue: MC 8, TBA 8, TIS 8, LRN 5 ("either way" items make 5/5 cheap), FUN 5, POL 8, RET 7.
- Done: MC 8, TBA 8, TIS 8, LRN 8, FUN 7, POL 8, RET 8.
- Level: MC 9, TBA 9, TIS 8, LRN 8, FUN 8, POL 8, RET 8.
### L5 "1 login, 5 people"
- Incident: MC 9, TBA 9, TIS 9, LRN 8, FUN 9 (my own line quoted back), POL 9, RET 9.
- Try it: MC 8, TBA 8, TIS 8, LRN 8 (control-vs-care slider), FUN 8, POL 6 (track click does nothing), RET 8.
- Done: MC 8, TBA 8, TIS 8, LRN 7, FUN 6, POL 4 (glossary "i" steals the answer click, Check disabled with no hint), RET 7.
- Level: MC 9, TBA 8, TIS 8, LRN 8, FUN 8, POL 6, RET 8.
### L6 "Run 23"
- Incident: MC 8, TBA 8, TIS 8, LRN 7, FUN 7, POL 6 (wrong "learned in" label), RET 7.
- Try it: MC 8, TBA 7 (3 new product names at once), TIS 7, LRN 7, FUN 6, POL 8, RET 7.
- Clue: MC 7, TBA 8, TIS 7, LRN 4, FUN 4, POL 8, RET 6.
- Done: MC 8, TBA 8, TIS 8, LRN 7, FUN 6, POL 7, RET 7.
- Level: MC 8, TBA 7, TIS 7, LRN 7, FUN 6, POL 7, RET 7.
### Launch 2 (Freight late model) + mid-month event
- MC 9, TBA 9, TIS 8, LRN 9 (the twist was understood, not tricked), FUN 9 (the lightning event is the best mechanic in the game), POL 7 (two scatters, two pars, long page), RET 9.
### Unit 2 overall
- Mission clarity 9: every level opens with a person and a broken number.
- Teach-before-ask 8: big improvement over Unit 1, but incidents still smuggle in new products.
- Tutorial/intro sufficiency 8: analogies carry it.
- Learning 8: leakage, time split, privacy and the launch twist all stuck.
- Fun and engagement 8: the launch event lifted the whole unit.
- Visual and product polish 7: hit-area bugs, glyph glue, blank stats.
- Would-continue 8: yes, I want Unit 3.
- Mean: (9+8+8+8+8+7+8)/7 = 8.0

## Unit 3 "Bigger models" (MC, TBA, TIS, LRN, FUN, POL, RET)
- L1 The right kind of model: 9/7/8/8/7/7/8 - clear sort; AUC finally defined, but late.
- L2 2 curves: 9/8/9/9/9/8/9 - draw-the-curve mechanic returns; "regularize" untaught in exam check.
- L3 40 trials: 9/9/9/8/8/8/8 - slider with live trade-off; clue optional (skipped).
- L4 15% busy: 9/6/8/8/8/7/8 - root-cause tap is good; T/F asked OOM and NaN loss, never taught; 5 terms dumped in one incident.
- L5 Bring your own container: 8/8/8/7/6/7/7 - strawman options; exam check repeats Try it word for word.
- L6 CPU, GPU or TPU: 8/9/8/8/6/7/7 - slider is really a reading table; answer is the brief's own words.
- L7 More workers is not free: 9/9/8/9/8/7/8 - incident with reversed curve shape; first honest clue miss (3/5), fair.
- L8 Prompt, ground, then tune: 9/8/8/9/9/8/9 - trap incident (all 20 at once) + brand-voice tuning; "adapter" untaught.
- Unit 3 overall (levels): 9/8/8/8/8/7/8 = mean 8.0. Strongest unit for "same idea, different answer" moments; still mostly first-try right.
- Launch 3: 9/8/8/8/7/7/8 - par first try; twist invisible; slot order mirrors levels so it's a recap; event needed no decision.
- Unit 3 change order (a) custom op: 9/9/8/8/7/6/8 - real rule applied; stale "TensorFlow" text.
- Unit 3 change order (b) 2:30 refresh: 9/9/8/9/8/7/8 - genuine trade-off, Spot vs standard.

## Unit 4: Serving (Tycho Bank fraud check)
Dimensions as defined at the top: MC mission clarity / TBA teach-before-ask / TIS tutorial sufficiency / LRN learning / FUN / POL polish / RET would-continue.

| Stage | MC | TBA | TIS | LRN | FUN | POL | RET | Reasoning |
|---|---|---|---|---|---|---|---|---|
| L1 100 milliseconds | 9 | 8 | 8 | 9 | 8 | 6 | 8 | Barista vs bakery lands; my own line quoted back is magic; "New team: Tycho Bank" shown twice. |
| L2 The box it ships in | 9 | 7 | 8 | 7 | 6 | 7 | 7 | Prebuilt container; incident and Try it ask the same question. |
| L3 Which version is live? | 9 | 9 | 8 | 9 | 8 | 8 | 8 | Registry alias rollback as saving your game; trap incident "keep the CPU". |
| L4 5% first | 9 | 8 | 9 | 9 | 8 | 7 | 8 | Shadow/canary/A-B analogies are the best in the game; title gives the answer away. |
| L5 What the swipe does not carry | 9 | 9 | 9 | 9 | 8 | 8 | 8 | The "not sent / not sent" table shows the gap before any word; stolen-card payoff. |
| L6 Payday noon | 9 | 9 | 8 | 9 | 9 | 8 | 9 | RAG-vs-tune mirror incident + root-cause tap + p95 chart; clue 5/5 honestly. |
| L7 Smaller, then faster | 9 | 9 | 9 | 9 | 8 | 8 | 8 | Bits slider with photo-quality analogy is perfect; exam check drifts to a different idea. |
| Launch 4 | 9 | 8 | 8 | 9 | 9 | 8 | 9 | Par first try (recap order again) but the Black Friday event is a real dilemma: my swap passed checks and lost $288k more. |
| Change order (a) rings | 9 | 8 | 8 | 8 | 7 | 5 | 7 | Right move is obvious; red "at most $2,500" tile and "at least 80" after the bar moved are bugs. |
| Change order (b) regulator | 9 | 8 | 8 | 8 | 7 | 8 | 7 | Shadow with a $10 squeeze; wording gives it away. |
| **Unit 4 overall** | 9 | 8 | 8 | 9 | 8 | 7 | 8 | **Mean 8.1.** Strongest unit: concrete harm, money and time in every level. |

## Unit 5: Pipelines (Kepler returns pipeline)

| Stage | MC | TBA | TIS | LRN | FUN | POL | RET | Reasoning |
|---|---|---|---|---|---|---|---|---|
| L1 Twice the same way | 9 | 7 | 8 | 8 | 7 | 7 | 8 | Week-1 callback lands; body text names the answer; clue had no skip button; ONNX/ML.PREDICT unexplained. |
| L2 Do not pull it twice | 9 | 8 | 8 | 8 | 7 | 7 | 7 | $231 vs $41 is clear; live-table trap card never gets feedback; check = Try it. |
| L3 Check the rows, then the model | 9 | 9 | 9 | 9 | 8 | 8 | 8 | Same-menu-different-answer A/B trap; reorder mechanic is fresh; "2 Sundays" payoff. |
| L4 1 number, 2 paths | 8 | 8 | 8 | 9 | 7 | 6 | 8 | Newspaper analogy for leakage is the best line in the game; two test-vs-live stories collide; TRANSFORM asked but never taught. |
| L5 Before the returns come in | 9 | 10 | 9 | 9 | 9 | 8 | 9 | Slider over WHEN with a live table is the ideal "learn by moving" mechanic; teacher triplet glossary. |
| L6 Test the code, train the model | 9 | 8 | 8 | 8 | 7 | 7 | 8 | Spell-checker analogy; CI/CD first appear inside exam options; Artifact Registry never explained. |
| Launch 5 | 9 | 9 | 9 | 9 | 9 | 8 | 9 | Final-labels twist needed real thought; my own drift-vs-weekly math was confirmed in $; event was a victory lap. |
| Change order (a) Saturday | 9 | 9 | 8 | 9 | 8 | 8 | 8 | Reverses the launch logic cleanly. |
| Change order (b) data contract | 9 | 8 | 8 | 8 | 7 | 8 | 7 | Remove a check when its reason goes; easy. |
| **Unit 5 overall** | 9 | 8 | 8 | 9 | 8 | 7 | 8 | **Mean 8.1.** Most job-like unit; still too many first-try answers. |

## Unit 2 change orders (scored late, from notes #67-68)
- (a) Late-parcel penalty, bar 75 -> 80: MC 9, TBA 9, TIS 8, LRN 8, FUN 8, POL 7, RET 8. The lightning event had pre-taught the weather feed, so the swap felt earned; header "Models live: ." blank. Mean 8.1.
- (b) Find the real late driver: MC 9, TBA 9, TIS 8, LRN 9, FUN 7, POL 7, RET 8. Hash vs encrypt trade-off plain in the option text, and the order really changed the answer. Mean 8.1.

## Unit 6: Watching (Tycho Care, monitoring and responsible AI)
Played after the parent session relayed the raised cap (5-hour 90%). Usage at the start 51% / weekly 86%.

| Stage | MC | TBA | TIS | LRN | FUN | POL | RET | Reasoning |
|---|---|---|---|---|---|---|---|---|
| L1 Before the labels come | 9 | 8 | 8 | 9 | 9 | 7 | 9 | Draw-the-curve turns into the move; "quiet is the right answer" teaches when NOT to alarm; skew vs drift analogy too compressed; "New team: Tycho Care" again. |
| L2 Same messages, new answer | 9 | 9 | 9 | 9 | 8 | 7 | 8 | Data vs concept drift analogy pair is excellent; threshold slider that fires nothing is a great toy; glossary "i" ate my exam click. |
| L3 Who gets the worse answer | 9 | 9 | 8 | 9 | 9 | 7 | 9 | Phone recall 0.60 hiding under 0.86 overall hit me; Yara is the best character; glossary-glyph bug a third time. |
| L4 Why this one | 9 | 8 | 8 | 9 | 8 | 8 | 8 | Receipt vs yearly summary analogy; explanations exposed a data bug; option wording gave the answer away. |
| L5 Both sides of the assistant | 9 | 9 | 9 | 10 | 9 | 8 | 9 | I SAW the jailbreak; "191 blocked, 9 hit a scoped tool, 0 leaked" taught defense in depth; best exam check in the game; "service account" untaught. |
| L6 Good enough, and cheaper | 9 | 7 | 8 | 8 | 8 | 8 | 8 | Twist that the prompt, not the cheaper model, broke grounding; "LLM judge" only in the exam option. |
| Launch 6 | 9 | 8 | 8 | 7 | 7 | 7 | 8 | 4/4 first try; slots mirror L1-L4 (L5-L6 absent); event needed no decision; the "never trained on a voicemail" twist banner points the wrong way (par drops the input watch). |
| Change order: labels 30 days late | 9 | 9 | 9 | 9 | 8 | 8 | 8 | Par first try and it made the launch lesson click in reverse: input watch matters only when labels are late. |
| **Unit 6 overall** | 9 | 8 | 8 | 9 | 9 | 7 | 8 | **Mean 8.3.** Best unit for me: monitoring, slices, explanations and the jailbreak are concrete and human. |

## The ending (after 6 of 6, plus the end-of-game practice check)

| Stage | MC | TBA | TIS | LRN | FUN | POL | RET | Reasoning |
|---|---|---|---|---|---|---|---|---|
| Ending: path at 6 of 6 + "Your record" | 6 | 8 | 7 | 7 | 4 | 6 | 6 | No finale, credits or recap of my 6 systems; just "On call is quiet. Next incident Sunday." The record screen is useful (Holding vs Learning) but it's a dashboard, not a payoff. |
| Practice check, 15 questions | 9 | 6 | 8 | 9 | 7 | 8 | 8 | 14/15; the one miss (RMSLE) was never taught and is the only option not defined on the page; the trap-by-trap review is superb; per-question analogy boxes partly give answers away. |
| **Ending overall** | 7 | 7 | 7 | 8 | 5 | 7 | 7 | **Mean 6.9.** Strong check, flat close. |

## Overall game (tutorial, Units 1-6, 6 launches, 11 change orders, ending)
- MC 9: every screen has one clear ask and a person who asked for it; only the ending left me unsure whether I was "done".
- TBA 7: most terms get a great analogy right before use, but checks keep reaching past the teaching (regularize, OOM, NaN loss, adapter, TRANSFORM until U6L6, CI/CD, Artifact Registry, service account, LLM judge, RMSLE).
- TIS 8: the tour and level loop are enough; Kepler and the team structure only clicked in Unit 3.
- LRN 8: I can explain ~40 real ideas with an analogy each and scored 14/15 on the end check, but the check is in the game's own voice, so I don't trust that number for the real exam.
- FUN 8: launches with money, Black Friday, draw-the-curve, the WHEN slider and the jailbreak screen are genuinely fun; ~95% first-try right and a flat ending pull it down.
- POL 7: calm and clean, but recurring small bugs (blank "Models live: .", red budget tile after a raise, glossary "i" swallowing option clicks, "New team" for teams I'd met).
- RET 8: I'd come back tomorrow and probably next week for On call; without a finale or harder mode, day 30 is a maybe.
- **Overall mean: (9+7+8+8+8+7+8)/7 = 7.9**
- For reference, plain mean of the section means: tutorial 8.4, U1 7.3, U2 8.0, U3 8.0, U4 8.1, U5 8.1, U6 8.3, ending 6.9 = 63.1 / 8 = 7.9.
