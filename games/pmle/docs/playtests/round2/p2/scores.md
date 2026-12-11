# Scores: Jordan (p2, round 2)

Scale 1 to 10. Dimensions: Mission clarity (MC), Teach-before-ask (TBA), Tutorial/intro sufficiency (TIS), Learning (L: could Jordan explain it to a friend?), Fun and engagement (F), Visual and product polish (VP), Would-continue (WC). One line of reasoning per score. Unit lines give the plain mean of the seven.

## Intro story (5 cards) + Tour "How a model learns" (tutorial)

### Intro cards 1-5
- MC 9: the loop (find clue, build, check on unseen cases, report) is stated plainly.
- TBA 9: "model" defined before it is used.
- TIS 8: enough to start; "This is you" promises a character and shows a paragraph.
- L 6: one idea (a model is a rule learned from past cases).
- F 4: five text cards, no interaction.
- VP 6: clean but bare, no visuals.
- WC 7: the promise is clear and short.

### Tour 1 "A gut call"
- MC 9: two buttons, one question.
- TBA 9: nothing to know.
- TIS 8: clear.
- L 5: the point ("see how far a guess gets you") is undercut because a gut call scores 6 of 6.
- F 5: instant feedback, but there is no tension at all.
- VP 7: clean card.
- WC 7: fast enough not to lose me.

### Tour 2 "Your rule" (drag the line)
- MC 10: drag a line, aim for 6 of 8, live score.
- TBA 9: needs nothing; "model" lands after I build one.
- TIS 9: the instruction is one sentence.
- L 9: I can explain "a model is a rule from examples, and it can't be perfect".
- F 9: first real puzzle; direct manipulation.
- VP 8: clear chart, check/cross per dot.
- WC 9: this hooked me.

### Tour 3 "The machine"
- MC 7: nothing to do, you just watch.
- TBA 8: "LABEL" header shown a few seconds before it is defined.
- TIS 8: definitions are crisp and tied to the table.
- L 8: example, feature, label and training all stuck.
- F 5: passive animation.
- VP 8: nice error curve.
- WC 7: fine because it was short.

### Tour 4 "Which rule ships" (overfitting)
- MC 9: two choices, no penalty.
- TBA 9: Monday's reveal teaches it.
- TIS 9: enough.
- L 10: I can explain overfitting and holdout to a friend now.
- F 8: the reveal is satisfying even though the choice was telegraphed.
- VP 8: the zones overlay is clear.
- WC 9: best idea in the tour.

### Tour 5 "Who you build for" (hub map)
- MC 8: tap 5, quick check.
- TBA 7: "notebook" ("a notebook claims 99%") is unexplained.
- TIS 8: each business in one line.
- L 6: it is a cast list, not a concept.
- F 7: hub map with stakes feels like a game world.
- VP 8: nice map.
- WC 8: makes me want to see the businesses.

### Tour 6 "Your job"
- MC 9: 13 weeks, 6 models live, first ticket.
- TBA 5: SQL, drift, pipelines, Vertex AI/Agent Platform listed with no meaning.
- TIS 7: the roadmap reads like a syllabus.
- L 5: names only.
- F 5: a text page.
- VP 7: tidy.
- WC 8: clear goal and a counter to fill.

**Tutorial (tour) overall:** MC 9, TBA 8, TIS 8, L 8, F 7, VP 8, WC 8. Mean 8.0. Two great interactive stages (2 and 4) carry it; stage 1 is too easy and stage 3 is passive.

---

## Unit 1: First models (Low code AI)

### L1 "Which orders are returned"
Stages: Intro / Try it / Done
- Intro: MC 8 (clear ticket); TBA 9 (BigQuery and classification analogies come first); TIS 7 (the repeated welcome paragraph is padding); L 6; F 5; VP 7 ("Not built yet" boxes are a nice tease); WC 7.
- Try it: MC 8; TBA 6 ("regression" in brackets with no analogy, logistic_reg, ARIMA_PLUS); TIS 7; L 8 (classification vs forecast vs clustering); F 6 (sorting cards with NO per-card feedback); VP 6 (long scrolling column); WC 7.
- Done: MC 8; TBA 7 (jargon in the source blurbs); TIS 8; L 8 ("61 in 100 vs 3 in 100" proof); F 7 (my own line quoted back later is a nice hook); VP 8; WC 8.
- **Level L1:** MC 8, TBA 7, TIS 7, L 8, F 6, VP 7, WC 7.

### L2 "Right 96% of the time"
Stages: Intro / Try it / Find the clue / Done
- Intro: MC 9 (a great paradox hook); TBA 9; TIS 8; L 7; F 8; VP 8; WC 9.
- Try it (threshold slider): MC 9; TBA 8 (false positive and rare class undefined); TIS 7 (the "27" break-even is buried in prose); L 10 (recall vs precision vs accuracy, I own it); F 9 (live dial, two numbers fighting); VP 8; WC 9.
- Find the clue: MC 8; TBA 9; TIS 8; L 9 (my miss on "4 in 100" taught me); F 8 (the near-transfer Bank practice case is great); VP 7; WC 8.
- Done: MC 8; TBA 7 (ML.ROC_CURVE named, not explained); TIS 8; L 9; F 7; VP 8; WC 8.
- **Level L2:** MC 9, TBA 8, TIS 8, L 10, F 9, VP 8, WC 9. Best level in the unit.

### L3 "Missing at 6"
Stages: Intro / Incident / Try it / Find the clue / Done
- Intro: MC 9 (real log line + plain translation); TBA 9; TIS 8; L 7; F 7; VP 8; WC 8.
- Incident (coats forecast): MC 6 (labelled "Incident" but "this is a request, not a fault"; it derails the level's own incident); TBA 6 (4 new model names on one card); TIS 7; L 6 (ARIMA_PLUS = "forecast", same analogy); F 6; VP 7; WC 7.
- Try it (TRANSFORM): MC 7; TBA 6 ("typical spread", QUANTILE_BUCKETIZE); TIS 5 (wall of text); L 8 (the "why not a view" explanation is the real lesson); F 5; VP 6 (dense); WC 6.
- Find the clue: MC 8; TBA 9; TIS 8; L 7; F 6 (samey by now); VP 7; WC 7.
- Done: MC 8; TBA 7 (adds a rule "leave out ID columns" not played); TIS 8; L 8; F 7 (green run log); VP 8; WC 7.
- **Level L3:** MC 8, TBA 7, TIS 7, L 8, F 6, VP 7, WC 7.

### L4 "Torn seam or wrong size"
Stages: Intro / Try it / Find the clue / Done
- Intro: MC 9; TBA 8 (Agent Platform finally explained); TIS 8; L 7; F 6; VP 8; WC 7.
- Try it: MC 8; TBA 7 ("API" never defined; result shows "stain, 0.93", a reason and format never shown before); TIS 8; L 9 (suit metaphors: off the rack / tailor / sew it yourself); F 6 (sorting cards again with no feedback); VP 7; WC 7.
- Find the clue: MC 8; TBA 9; TIS 8; L 8; F 6; VP 7; WC 7.
- Done: MC 8; TBA 9; TIS 8; L 8; F 6 (easy T/F); VP 8; WC 7.
- **Level L4:** MC 8, TBA 8, TIS 8, L 8, F 6, VP 8, WC 7.

### L5 "The assistant"
Stages: Intro / Incident / Try it / Find the clue / Done
- Intro: MC 9 (Tobi's Friday promise is real-life pressure); TBA 9; TIS 8; L 7; F 7; VP 8; WC 8.
- Incident (Bank fraud threshold): MC 9; TBA 8; TIS 8; L 9 (the same dial turned the other way); F 8 (I did the math and it paid off); VP 8; WC 8.
- Try it (grounding): MC 9; TBA 8 (RAG, "open or partner" models); TIS 9; L 10 ("a well read new hire who invents rules" is the best analogy in the game); F 7 (easy); VP 8; WC 8.
- Find the clue: MC 8; TBA 9; TIS 8; L 8; F 6; VP 7; WC 7.
- Done: MC 8; TBA 9; TIS 8; L 8; F 5 (the 4th exam check in a row with the answer in last place); VP 8; WC 7.
- **Level L5:** MC 9, TBA 8, TIS 8, L 9, F 7, VP 8, WC 8.

### L6 "4 cents an answer"
Stages: Intro / Incident / Try it / Find the clue / Done
- Intro: MC 9; TBA 8; TIS 8; L 7; F 7; VP 8; WC 8.
- Incident (Freight scaling): MC 9; TBA 9 (scaling is explained better here than in L3); TIS 9; L 8; F 6 (a repeat of L3 with new numbers); VP 8; WC 7.
- Try it (caching vs batch vs provisioned): MC 9; TBA 8 (Global endpoint introduced and never used); TIS 8; L 9 (gym membership vs next-day laundry); F 5 (the sorting card that says "Market's chat" gives the answer away); VP 8 (token bar); WC 7.
- Find the clue: MC 8; TBA 9; TIS 8; L 8; F 5; VP 7; WC 6.
- Done: MC 8; TBA 6 (the summary adds "global endpoint for refusals at peak" and data residency, never played); TIS 8; L 8; F 5; VP 8; WC 7.
- **Level L6:** MC 9, TBA 8, TIS 8, L 8, F 6, VP 8, WC 7.

### Launch 1 "Build the whole system, from blank" + its events (2 change orders)
- Launch: MC 9 (stakeholder checks, budget, par); TBA 5 (par needs knowing that boosted trees beat logistic, never taught; descriptions identical); TIS 7 (long brief; "par" defined only after the first launch); L 8 (puts the whole unit together); F 10 (Balatro-style build screen + 176-design scatter + par chase); VP 9; WC 10.
- Change order 1 (packs in 5 min): MC 9; TBA 7; TIS 8; L 9 (speed costs money, so give up the better model to afford it); F 10; VP 7 (diagram still says "packs at 2 hours"); WC 10.
- Change order 2 (free email): MC 8; TBA 5 (could only find par by launching and reading the hint); TIS 7; L 7; F 8; VP 8; WC 9.
- Discoverability: the path auto-jumped to Unit 2 and hid the change orders behind the Unit 1 tab.
- **Launch 1:** MC 9, TBA 6, TIS 7, L 8, F 9, VP 8, WC 10.

### Section check: Low code AI (5 Qs)
- MC 9: honest framing, pace clock, never blocks.
- TBA 4: quizzes RAG Engine, function calling, object detection, BUCKETIZE vs QUANTILE, ROC AUC, AUTO_CLASS_WEIGHTS, none of which a level taught.
- TIS 8: clear rules.
- L 8: the review with traps teaches a lot.
- F 7: felt like the real thing.
- VP 8: clean, keyboard shortcuts.
- WC 8.

### UNIT 1 overall
- MC 9: every level has a ticket, a person and a number to hit.
- TBA 7: core ideas are taught first, but SQL/product names leak early and the section check quizzes untaught items.
- TIS 8: "New on this page" analogies are excellent.
- L 8: I can explain classification vs regression vs forecast vs clustering, recall/precision/threshold, TRANSFORM, AutoML vs API, grounding, context caching.
- F 7: Launch and L2 are great; the main picks are too easy (6 of 6 first try) and the exam checks always have the answer last.
- VP 8: consistent and clean, with some text walls (L3).
- WC 8: Launch 1 made me want unit 2.
- **Mean: 7.86**

---

## Unit 2: The data (data and experiments)

### L1 "99%"
Stages: Intro / Incident / Try it / Find the clue / Done
- Intro: MC 9 (test 99 vs live 58: a perfect hook); TBA 9 (notebook finally defined); TIS 8; L 7; F 8; VP 8; WC 9.
- Incident (Form Parser): MC 8; TBA 5 (a new product dressed as a review of L4); TIS 7; L 6; F 6; VP 7; WC 7.
- Try it (known at 8 am sort): MC 9; TBA 8; TIS 8; L 9 (leakage maps to my attribution world); F 5 (the sort IS the answer); VP 6 (P-1031 late yes/no mismatch, "weather" column from nowhere); WC 8.
- Find the clue: MC 8; TBA 9; TIS 8; L 7; F 6; VP 7; WC 7.
- Done: MC 8; TBA 8; TIS 8; L 8; F 7; VP 7 (weather column again); WC 8.
- **Level L1:** MC 8, TBA 8, TIS 8, L 8, F 6, VP 7, WC 8.

### L2 "Next month is not a random month"
Stages: Intro / Try it / Find the clue / Done
- Intro: MC 9; TBA 9; TIS 8; L 7; F 7; VP 8; WC 8.
- Try it: MC 9; TBA 7 (validation set only in a side box; upsampling introduced and unused); TIS 8; L 9 (the same storm day in both sets made it click; "why not" numbers shown); F 7; VP 7 (blank glossary words for screen readers); WC 8.
- Find the clue: MC 8; TBA 9; TIS 8; L 7; F 6; VP 7; WC 7.
- Done: MC 9; TBA 9; TIS 8; L 8 ("the test looked like the future because it was the future"); F 6 (exam answer last, 6 of 6); VP 8; WC 8.
- **Level L2:** MC 9, TBA 8, TIS 8, L 8, F 7, VP 8, WC 8.

### L3 "6 terabytes"
Stages: Intro / Incident / Try it / Find the clue / Done
- Intro: MC 9 (a real MemoryError, then plain words); TBA 9; TIS 9; L 7; F 8; VP 8; WC 8.
- Incident (style tuning): MC 9; TBA 9; TIS 8; L 9 (flips L5: tuning is right for style, wrong for facts); F 9 (the first incident that made me think); VP 8; WC 9.
- Try it (4 jobs, 4 homes): MC 9; TBA 7 (Spark introduced and never used; streaming vs batch inferred, not taught); TIS 8; L 9 (the best sort: every job has a different home); F 7; VP 7; WC 8.
- Find the clue: MC 8; TBA 9; TIS 8; L 7; F 6; VP 7; WC 7.
- Done: MC 8; TBA 8; TIS 8; L 8 (2:04 am run log); F 7; VP 8; WC 8.
- **Level L3:** MC 9, TBA 8, TIS 8, L 8, F 8, VP 8, WC 8. Best level in Unit 2.

### L4 "Names in the table"
Stages: Intro / Incident / Try it / Find the clue / Done
- Intro: MC 9 (Yara's "does the model need to know who drove?"); TBA 9; TIS 8; L 7; F 7; VP 8; WC 8.
- Incident (batch summaries): MC 8; TBA 8 (Flash Lite name dropped); TIS 8; L 8; F 7; VP 7; WC 8.
- Try it (root-cause tap): MC 9; TBA 7 ("token" now means something else than in U1 L6, with no warning); TIS 8; L 8; F 8 (a new mechanic at last); VP 8; WC 8.
- Find the clue: MC 8; TBA 9; TIS 8; L 7; F 6; VP 7; WC 7.
- Done: MC 8; TBA 8; TIS 8; L 8 (the T/F on what tokens and access rules do is sharp); F 7 ("the contractor's first day"); VP 8; WC 8.
- **Level L4:** MC 8, TBA 8, TIS 8, L 8, F 7, VP 8, WC 8.

### L5 "1 login, 5 people"
Stages: Intro / Incident / Try it / Done (no clue step)
- Intro: MC 9 ($310 weekend bill); TBA 8; TIS 8; L 7; F 7; VP 8; WC 8.
- Incident (refund_issued leak): MC 8; TBA 9; TIS 8; L 6 (a pure repeat, 4 levels later); F 6 (my own line quoted back is still nice); VP 8; WC 7.
- Try it (3-stop slider + trade-off table): MC 8; TBA 6 (public IP, container image, runtime template, service account untaught); TIS 7; L 8 (car vs car share); F 7; VP 8; WC 8.
- Done: MC 8; TBA 7 (the exam stem adds a clue the level never gave); TIS 8; L 7; F 5 (exam answer last, 8 of 8; text clicks hit the "i" button); VP 6; WC 7.
- **Level L5:** MC 8, TBA 7, TIS 8, L 7, F 6, VP 7, WC 7.

### L6 "Run 23"
Stages: Intro / Incident / Try it / Find the clue / Done
- Intro: MC 9; TBA 9 (lineage and Experiments explained first); TIS 8; L 7; F 7; VP 8; WC 8.
- Incident (fraud class weights): MC 7; TBA 4 (the banner says the case needs the split-by-date level, but the answer is class weights from Unit 1 and the decoy IS split by date); TIS 6; L 6 (a repeat of a Unit 1 idea); F 6; VP 6; WC 7.
- Try it (3 tools sort): MC 9; TBA 8 ("depth" unexplained); TIS 8; L 8 ("Picture it" compares the 3 tools well); F 5 (the sort gives the pick away; clicking the option text does nothing); VP 7; WC 7.
- Find the clue: MC 8; TBA 9; TIS 8; L 6; F 5 (2 of 5 phrases "could go either way", so 5/5 is free); VP 7; WC 6.
- Done: MC 9; TBA 7 (Kubeflow and TFX named in a footnote); TIS 8; L 8 ("a best score nobody can rebuild is a rumour"); F 5 (exam answer last, 9 of 9); VP 8; WC 7.
- **Level L6:** MC 8, TBA 7, TIS 8, L 7, F 6, VP 7, WC 7.

### Launch 2 "Build the whole system, from blank" + mid-month event + 2 change orders
- Launch: MC 10 ("one fact here changes an answer" turns the brief into a puzzle); TBA 8 (every part was taught in the unit); TIS 9; L 9 (leakage + date split + class weights + SQL + de-identification in one build); F 9 (par on the first try felt earned); VP 9 (the grid and the "Lower than 99. Real." callback); WC 10.
- Mid-month event (weather sensors down): MC 9; TBA 4 (par wants upsampling to scrape 75, which nothing taught beats class weights; the outlook feed fixes the real cause and loses on price); TIS 7; L 5 (teaches gaming the bar); F 8 (inline, retry for free, "a what if"); VP 9; WC 9.
- Change order 1 (bar 80): MC 9; TBA 9; TIS 9; L 8 (rewards the part the event made me look at); F 9; VP 9; WC 9.
- Change order 2 (find the driver): MC 9; TBA 9; TIS 9; L 9 (hash vs encrypt-with-key in one line); F 7 (the order states its own fix); VP 9; WC 9.
- Discoverability: better than Unit 1 ("Exam section 2 · 2 change orders"), but still one tab away after the auto-jump.
- **Launch 2:** MC 9, TBA 7, TIS 8, L 8, F 9, VP 9, WC 10.

### Section check: Data and experiments (5 Qs, 5/5, 1 minute)
- MC 9: same honest framing.
- TBA 5: SDP discovery, fixed vs sliding window and split by patient were never taught; Pub/Sub and streaming appear first in a test.
- TIS 8.
- L 9: the trap reviews are the best teaching in the unit ("Test set 95, live 64").
- F 8: answer positions vary here (A, B, A, D, C+D), so it feels like a real test.
- VP 7: the glossary tags the column name "f1" with the F1 metric.
- WC 8.

### UNIT 2 overall
- MC 9: every level opens with a number that does not add up (99 vs 58, 6 TB vs 52 GB, $310 weekend).
- TBA 7: core ideas are taught first, but the section check and the event par lean on untaught ideas, and one incident banner points at the wrong lesson.
- TIS 8: the analogies are still the best thing in the game (car vs car share, a lab notebook, a family tree).
- L 8: I can explain leakage, date splits, batch vs streaming vs SQL, de-identification vs access rules vs keys, notebooks vs managed notebooks, and Experiments vs Metadata vs Pipelines.
- F 7: Launch 2 and the L3 incident are great; the levels are too easy (main picks 6 of 6 first try again) and the exam check answer is always last (9 of 9).
- VP 8: cleaner than Unit 1; data bugs in L1 and the "f1" glossary bug.
- WC 8: Launch 2 and its event are the reason to continue.
- **Mean: 7.86**

---

## Unit 3: Bigger models (scaling prototypes)

### L1 "The right kind of model"
Stages: Intro / Incident / Try it / Find the clue / Done
- Intro: MC 9 (churn, a word I know); TBA 9 (deep network and ARIMA_PLUS get analogies at last); TIS 8; L 7; F 7; VP 8; WC 8.
- Incident (streaming pings): MC 8; TBA 9; TIS 8; L 6 (the U2 check had just drilled it); F 6; VP 7; WC 7.
- Try it (4 questions, 3 model types): MC 9; TBA 9 (boosted trees finally taught); TIS 8; L 9 (the rule "deep networks earn their code on images, text, very wide data"); F 5 (the sort card IS the ticket); VP 8; WC 8.
- Find the clue: MC 8; TBA 9; TIS 8; L 7; F 5; VP 7; WC 7.
- Done: MC 8; TBA 9; TIS 8; L 8; F 6; VP 8; WC 7.
- **Level L1:** MC 8, TBA 9, TIS 8, L 8, F 6, VP 8, WC 7. This should come before Launch 1, not two units after it.

### L2 "2 curves"
Stages: Intro / Incident / Try it / Find the clue / Done
- Intro: MC 9 (0.97 vs 0.79); TBA 9 (epoch, homework vs fresh questions); TIS 9; L 8; F 8; VP 8; WC 9.
- Incident (SDP discovery): MC 8; TBA 4 (discovery was never taught in a level, only in a check review); TIS 7; L 6; F 6; VP 7; WC 7.
- Try it (draw the validation curve): MC 9; TBA 8 (batch size used before it is defined); TIS 8; L 10 (I commit to a mental model, then the move follows from my drawing); F 10 (the best interaction since the tour); VP 9; WC 10.
- Find the clue: MC 8; TBA 9; TIS 8; L 7; F 6; VP 7; WC 7.
- Done: MC 8; TBA 7 ("regularize" untaught); TIS 8; L 8; F 5 (exam answer last again; the glossary button ate my click); VP 6; WC 8.
- **Level L2:** MC 9, TBA 8, TIS 8, L 9, F 9, VP 8, WC 9. Best level in Unit 3.

### L3 "40 trials"
Stages: Intro / Try it / Find the clue (+ practice) / Done
- Intro: MC 9 ("I will pay for 40. Not for 400."); TBA 10 (oven heat and baking time); TIS 9; L 7; F 8; VP 8; WC 8.
- Try it (trials-at-once slider): MC 8; TBA 8 (Vizier and Bayesian optimization named, analogy only); TIS 8; L 9 (parallel trials are blind to each other); F 8 (a real 2-number trade-off); VP 8; WC 8.
- Find the clue + practice: MC 8; TBA 9; TIS 8; L 8 (explains why few at a time beats one at a time); F 5 (the practice case is the same case with new numbers); VP 7; WC 7.
- Done: MC 8; TBA 9; TIS 8; L 8; F 5 (exam answer last); VP 8; WC 7.
- **Level L3:** MC 8, TBA 9, TIS 8, L 8, F 7, VP 8, WC 8.

### L4 "15% busy"
Stages: Intro / Incident / Try it / Find the clue / Done
- Intro: MC 9 (midnight to 11:00 against a 6:00 refresh); TBA 9 (phone book vs grocery bags); TIS 9; L 7; F 8; VP 8; WC 8.
- Incident (Workbench from own image): MC 8; TBA 6 (5-term glossary dump, 2 terms unused); TIS 7; L 8 (pays off the U2 L5 trade-off); F 7; VP 7; WC 8.
- Try it (root-cause tap): MC 9; TBA 8; TIS 8; L 9 ("15% busy means waiting for data, not short of power"); F 7 (the stem lights up the answer); VP 8; WC 8.
- Find the clue: MC 8; TBA 9; TIS 8; L 7; F 6; VP 7; WC 7.
- Done (T/F): MC 8; TBA 4 (OOM and NaN quizzed before being taught; the cheat sheet comes after); TIS 7; L 8 (the 4-symptom table is gold); F 6; VP 8; WC 8.
- **Level L4:** MC 8, TBA 7, TIS 8, L 8, F 7, VP 8, WC 8.

### L5 "Bring your own container"
Stages: Intro / Incident / Try it / Done (no clue step)
- Intro: MC 9; TBA 9; TIS 8; L 7; F 7; VP 8; WC 8.
- Incident (lineage, my line quoted): MC 8; TBA 9; TIS 8; L 7; F 7; VP 8; WC 8.
- Try it: MC 9; TBA 7 (GKE and Dockerfile unexplained); TIS 8; L 9 (furnished apartment vs furnish your own vs own the building); F 6 ("private C++ library" names the answer); VP 8; WC 8.
- Done: MC 8; TBA 9; TIS 8; L 7; F 5 (exam answer last, 12 of 12); VP 8; WC 7.
- **Level L5:** MC 8, TBA 8, TIS 8, L 8, F 6, VP 8, WC 8.

### L6 "CPU, GPU or TPU"
Stages: Intro / Incident / Try it / Find the clue / Done
- Intro: MC 9 ($2,700 for a model nobody has seen work); TBA 9; TIS 8; L 7; F 7; VP 8; WC 8.
- Incident (ARIMA for server sizing): MC 8; TBA 9; TIS 8; L 6 (spaced 20 minutes after it was taught); F 6; VP 7; WC 7.
- Try it (chip slider): MC 8; TBA 5 (matrix multiplication and "64 numbers per player" never explained); TIS 7; L 7 (a usable rule of thumb, but I learned it by matching words); F 6; VP 8; WC 7.
- Find the clue: MC 8; TBA 8 (finally glosses matrix math); TIS 8; L 7; F 6; VP 7; WC 7.
- Done: MC 8; TBA 9; TIS 8; L 7; F 6 (the first exam check whose answer was not last); VP 7 ("2.2 h" vs "2 h 10 min"; "the model is better" never shown); WC 7.
- **Level L6:** MC 8, TBA 7, TIS 8, L 7, F 6, VP 7, WC 7.

### L7 "More workers is not free"
Stages: Intro / Incident / Try it / Find the clue / Done
- Intro: MC 9 (Tobi promised Friday); TBA 9 (4 cooks); TIS 9; L 7; F 8; VP 8; WC 8.
- Incident (raise the epoch limit): MC 8; TBA 9; TIS 8; L 9 (the mirror of L2: I had to read the curve); F 8; VP 5 (both curves the same gold colour); WC 8.
- Try it (data vs model parallel): MC 9; TBA 9; TIS 8; L 9 ("fits in 16 GB" kills model parallel; 3.6x, not 4x); F 7; VP 7 (the replay table says GPU 1 for every row); WC 8.
- Find the clue: MC 8; TBA 8 (Spot VMs and checkpoints hinted, not taught); TIS 8; L 7; F 6; VP 7; WC 7.
- Done: MC 8; TBA 9; TIS 8; L 8; F 6; VP 8; WC 8.
- **Level L7:** MC 8, TBA 9, TIS 8, L 8, F 7, VP 7, WC 8.

### L8 "Prompt, ground, then tune"
Stages: Intro / Incident / Try it / Done (no clue step)
- Intro: MC 9 ("sounds like a bank"); TBA 8; TIS 8; L 6; F 7; VP 8; WC 7.
- Incident (all 20 trials at once): MC 9; TBA 9; TIS 8; L 9 (the mirror of L3; the deadline flips it); F 9; VP 8; WC 8.
- Try it: MC 9; TBA 7 (parameter efficient tuning unexplained); TIS 8; L 5 (the same lesson as the U2 L3 incident, decoy included); F 5; VP 8; WC 6.
- Done: MC 8; TBA 7 ("adapter"); TIS 8; L 6; F 6 ("Not broken, just mean." is charming; exam answer last); VP 8; WC 7.
- **Level L8:** MC 9, TBA 8, TIS 8, L 6, F 6, VP 8, WC 7.

### Launch 3 + mid-month event + 2 change orders
- Launch (5 slots): MC 10; TBA 7 (Spot VMs and checkpoints are taught on the launch page itself); TIS 8; L 9 (8 levels in one build); F 9; VP 9; WC 9.
- Event (5 preemptions): MC 9; TBA 8; TIS 8; L 9 (rewarded a choice I made for the right reason); F 10 ("I planned for this", the Into the Breach feeling); VP 9; WC 10.
- Change order 1 (custom PyTorch op): MC 9; TBA 9; TIS 9; L 8; F 6 (the order names its own fix); VP 7 (the model card still says TensorFlow); WC 8.
- Change order 2 (2:30 refresh): MC 9; TBA 9; TIS 9; L 9 (2.7 h worst night vs a 2.5 h window: real arithmetic); F 8; VP 9; WC 9.
- **Launch 3:** MC 9, TBA 8, TIS 8, L 9, F 9, VP 9, WC 9.

### Section check: Scaling prototypes (5 Qs, 5/5)
- MC 9; TBA 7 (only log scale and holiday region are untaught); TIS 8; L 9 (Q5 prebuilt vs custom container made me actually think); F 8; VP 8; WC 8.

### UNIT 3 overall
- MC 9: every level opens with a number against a deadline or a budget.
- TBA 8: better than Units 1 and 2; the gaps are matrix math, OOM/NaN quizzed before taught, and Spot VMs taught on the launch page.
- TIS 8: still the best analogy set I have seen in a study tool.
- L 8: I can now explain overfitting from curves, tuning-job parallelism, input bottlenecks, prebuilt vs custom containers, CPU vs GPU vs TPU, data vs model parallel, and prompt then tune.
- F 7: L2's curve drawing, the mirror incidents and the Launch 3 event are great; the levels remain one-click easy and L8 repeats a U2 lesson.
- VP 8: clean; the same-colour curves, the replay table bug and stale model text are minor.
- WC 8: Launch 3 kept me in.
- **Mean: 8.00**

---

## Unit 4: Serving (serving and scaling)

### L1 "100 milliseconds"
Stages: Intro / Incident / Try it / Find the clue / Done
- Intro: MC 9 (100 ms, "nothing calls it yet"); TBA 9; TIS 8; L 7; F 9 (the "paged while you were away" note about my own U1 model drifting is a great live-service touch); VP 7 (overlapping "Not built yet" labels); WC 9.
- Incident (OOM -> batch 128): MC 9; TBA 9; TIS 8; L 7; F 6; VP 8; WC 7.
- Try it (3-stop scoring slider): MC 9; TBA 9 (bakery vs barista); TIS 9; L 8 ("batch is for answers nobody waits for"); F 6 (only one stop meets 100 ms); VP 8; WC 8.
- Find the clue: MC 8; TBA 9; TIS 8; L 6; F 5; VP 7; WC 7.
- Done: MC 8; TBA 9; TIS 8; L 7 (84 vs 31 frauds is good proof); F 5 (exam answer last); VP 8; WC 7.
- **Level L1:** MC 9, TBA 9, TIS 8, L 7, F 6, VP 8, WC 8.

### L2 "The box it ships in"
Stages: Intro / Incident / Try it / Done
- Intro: MC 7 (contradicts L1, where the endpoint was already live); TBA 9; TIS 8; L 6; F 6; VP 7; WC 7.
- Incident (prebuilt scikit-learn): MC 9; TBA 9; TIS 8; L 7; F 5; VP 8; WC 7.
- Try it (prebuilt XGBoost): MC 9; TBA 8 (XGBoost never linked to boosted trees); TIS 9 (the vending machine trio); L 8; F 5 ("rows in, a score out, nothing else" gives the answer); VP 8; WC 7.
- Done (T/F): MC 8; TBA 9; TIS 8; L 7; F 5; VP 7 ("2 days" vs "3 days before Friday"); WC 7.
- **Level L2:** MC 8, TBA 9, TIS 8, L 7, F 5, VP 7, WC 7.

### L3 "Which version is live?"
Stages: Intro / Incident / Try it / Find the clue / Done
- Intro: MC 9 (customers declined at dinner); TBA 9; TIS 9; L 7; F 8; VP 8; WC 8.
- Incident (keep CPU): MC 9; TBA 9; TIS 8; L 5 (trivial); F 4; VP 8; WC 6.
- Try it (tap the fault, then move the alias): MC 9; TBA 9 (catalog, edition, sticky note); TIS 9; L 9 ("move a pointer, don't rebuild"); F 6 (the fault row spells out the answer); VP 8; WC 8.
- Find the clue (4/5): MC 8; TBA 9; TIS 8; L 7 ("could go either way" nuance); F 6; VP 7; WC 7.
- Done: MC 8; TBA 9; TIS 8; L 7; F 5 (answer last; the stem says "catching less" vs "more false positives"); VP 7; WC 7.
- **Level L3:** MC 9, TBA 9, TIS 9, L 8, F 6, VP 8, WC 8.

### L4 "5% first"
Stages: Intro / Incident / Try it / Find the clue / Done
- Intro: MC 10 (Yara: "Who is the first customer it declines?"); TBA 9; TIS 9; L 7; F 9; VP 8; WC 9.
- Incident (model parallel): MC 9; TBA 9; TIS 8; L 6; F 5; VP 8; WC 7.
- Try it (rollout slider): MC 9; TBA 9 (one-cashier lane, 2 recipes, the trainee's drawer); TIS 9; L 9; F 7 (felt like my job; the level title gives the answer away); VP 8; WC 9.
- Find the clue: MC 9; TBA 9; TIS 8; L 9 (it answered "when does shadow lose": not this week); F 7; VP 8; WC 8.
- Done: MC 8; TBA 9; TIS 8; L 7; F 5 (answer last; "v3" vs "v2" slip); VP 7; WC 7.
- **Level L4:** MC 9, TBA 9, TIS 9, L 8, F 7, VP 8, WC 8.

### L5 "What the swipe does not carry"
Stages: Intro / Try it / Find the clue / Done
- Intro: MC 10 (the best hook of the unit; I would never have thought of it); TBA 9; TIS 9; L 8; F 9; VP 8; WC 9.
- Try it (sort, then Feature Store): MC 9; TBA 8 (skew explained in one sentence, never shown happening); TIS 9 (the pharmacist); L 9 (one definition feeds training and serving); F 5 (the sort is the answer); VP 8; WC 8.
- Find the clue: MC 8; TBA 9; TIS 8; L 7; F 6; VP 7; WC 7.
- Done (T/F): MC 9; TBA 9; TIS 8; L 8 (stolen card, swipe 3 declined); F 7; VP 8; WC 8.
- **Level L5:** MC 9, TBA 9, TIS 9, L 8, F 7, VP 8, WC 8.

### L6 "Payday noon"
Stages: Intro / Incident / Try it / Find the clue / Done
- Intro: MC 10 (3,100 people timed out); TBA 9; TIS 9; L 7; F 9; VP 8; WC 9.
- Incident (RAG, the first answer in position A): MC 9; TBA 8 (the "RAG" acronym is new); TIS 8; L 7; F 6; VP 8; WC 7.
- Try it (p50 vs p95 chart, then replicas): MC 9; TBA 8 (p95 defined; PSC dropped in); TIS 9; L 10 ("the slow tail is a queue"); F 7; VP 9 (the p50/p95 chart tells the story); WC 9.
- Find the clue: MC 9; TBA 9; TIS 8; L 8 (cold start, min above 0); F 7; VP 8; WC 8.
- Done: MC 8; TBA 9; TIS 8; L 7; F 5 (answer last); VP 8; WC 8.
- **Level L6:** MC 9, TBA 9, TIS 9, L 9, F 7, VP 8, WC 8.

### L7 "Smaller, then faster"
Stages: Intro / Incident / Try it / Find the clue / Done
- Intro: MC 9 ($2,100 vs $400 a fraud); TBA 9; TIS 8; L 7; F 8; VP 8; WC 8.
- Incident (nightly batch): MC 9; TBA 9; TIS 8; L 7 (quick spaced review); F 6; VP 8; WC 7.
- Try it (bits slider or GPU or distill): MC 9; TBA 8 ("Recall" assumed); TIS 9 (the low-quality photo); L 9; F 8 (a genuine informed bet: will "a little less detail" keep 85?); VP 8; WC 8.
- Find the clue: MC 8; TBA 9; TIS 8; L 7; F 6; VP 7; WC 7.
- Done: MC 7 (the exam check tests CPU vs GPU hardware, not quantization); TBA 7 ("transformers"); TIS 8; L 6; F 5; VP 8; WC 7.
- **Level L7:** MC 8, TBA 8, TIS 8, L 8, F 7, VP 8, WC 8.

### Launch 4 + Black Friday event + 2 change orders
- Launch (5 slots): MC 10; TBA 9 (every slot was taught in a level); TIS 9; L 10; F 10 (the par note reproduced my own $288,000 sum, the best moment in the game); VP 9; WC 10.
- Event (Black Friday): MC 8; TBA 9; TIS 8; L 6 (the game's own numbers say keeping my build loses $288k less than the par swap, which undercuts the launch's lesson); F 6; VP 7; WC 7.
- Change order 1 (rings -> GPU): MC 9; TBA 9; TIS 9; L 8 (quantization's cost made concrete); F 6 (the order names its fix); VP 4 (a passing build shows a red "off target" bill tile and stale "at least 80"); WC 7.
- Change order 2 (regulator -> shadow): MC 9; TBA 9; TIS 9; L 8 (when shadow wins); F 6; VP 8; WC 8.
- **Launch 4:** MC 9, TBA 9, TIS 9, L 9, F 8, VP 7, WC 9.

### Section check: Serving and scaling (5 Qs, 5/5)
- MC 9; TBA 7 (the default-alias behaviour and edge deployment were never taught in a level); TIS 8; L 9 (Q1, two aliases, and Q5, distill + edge, need real reasoning); F 8; VP 8; WC 8.

### UNIT 4 overall
- MC 9: the clearest unit; every level is one checkout problem with a number.
- TBA 9: the best-taught unit; the gaps are XGBoost, Recall, default-alias behaviour and edge.
- TIS 9: the analogies are consistently excellent (barista, vending machine, sticky note, pharmacist, checkout lanes, low-quality photo).
- L 8: endpoint vs batch, prebuilt vs custom container, registry and aliases, canary/shadow/A-B, Feature Store and skew, replicas and autoscaling, quantization vs distillation. I could explain all of these at work.
- F 7: Launch 4's money par is the peak of the game; the levels are still one-click and the exam check answer is still last.
- VP 7: the stale change-order tiles, the L1-vs-L2 story contradiction, and small text slips.
- WC 8: I want to see Pipelines.
- **Mean: 8.14**

---

## Unit 5: Pipelines (levels in the first run; Launch 5, change orders and section check after the resume)

### L1 "Twice the same way"
- Intro: MC 9; TBA 9; TIS 8; L 7; F 8 (my week-1 model comes back); VP 7 ("Previously" box shows the wrong build); WC 8.
- Incident (LightGBM -> custom container): MC 9; TBA 9; TIS 8; L 8 (the mirror of U4 L2); F 7; VP 8; WC 8.
- Try it (Pipelines vs Airflow vs Ray): MC 9; TBA 8 (TRANSFORM, ONNX); TIS 9; L 8 (Airflow when ML is one task in a wider schedule); F 5 ("with a record" points at the answer); VP 8; WC 8.
- Find the clue: MC 8; TBA 9; TIS 8; L 7; F 6; VP 7; WC 7.
- Done (T/F): MC 8; TBA 9; TIS 8; L 7; F 6; VP 8; WC 7.
- **Level L1:** MC 9, TBA 9, TIS 8, L 8, F 6, VP 8, WC 8.

### L2 "Do not pull it twice"
- Intro: MC 10 ($231 for one edit); TBA 9; TIS 9; L 7; F 8; VP 8; WC 8.
- Incident (upload as v4): MC 8 (the missing v3 confuses); TBA 9; TIS 8; L 7; F 6; VP 7; WC 7.
- Try it (sort + caching): MC 9; TBA 9; TIS 9; L 9 (the live-table card: same query, different answer, so no caching); F 6 (no per-card feedback); VP 8; WC 8.
- Done: MC 8; TBA 9; TIS 8; L 7; F 5 (answer last); VP 8; WC 7.
- **Level L2:** MC 9, TBA 9, TIS 9, L 8, F 6, VP 8, WC 8.

### L3 "Check the rows, then the model"
- Intro: MC 10 (3,390 of 3,400 flagged); TBA 9; TIS 9; L 7; F 8; VP 8; WC 8.
- Incident (A/B because the ask is "sells more"): MC 9; TBA 9; TIS 9; L 10 (the mirror of U4 L4, the best kind of review); F 8; VP 8; WC 9.
- Try it (order blocks + validation): MC 9; TBA 9; TIS 9; L 8 (you need both the data check and the eval gate); F 6 (the order is common sense); VP 8; WC 8.
- Find the clue: MC 8; TBA 9; TIS 8; L 7; F 6; VP 7; WC 7.
- Done: MC 8; TBA 9; TIS 8; L 7; F 5 (answer last); VP 8; WC 7.
- **Level L3:** MC 9, TBA 9, TIS 9, L 8, F 7, VP 8, WC 8.

### L4 "1 number, 2 paths"
- Intro: MC 9 (72 vs 49); TBA 9; TIS 8; L 6; F 7; VP 8; WC 7.
- Incident (point-in-time lookup): MC 8; TBA 4 (a brand-new concept in a review slot); TIS 7; L 8; F 7; VP 8; WC 7.
- Try it (Feature Store again): MC 9; TBA 9; TIS 9; L 5 (U4 L5 repeated; only the "built from other rows" nuance is new); F 4; VP 8; WC 6.
- Find the clue: MC 8; TBA 9; TIS 8; L 6; F 5; VP 7; WC 6.
- Done (T/F): MC 8; TBA 5 (TRANSFORM quizzed, never taught); TIS 7; L 6; F 5; VP 8; WC 6.
- **Level L4:** MC 8, TBA 7, TIS 8, L 6, F 5, VP 8, WC 6.

### L5 "Before the returns come in"
- Intro: MC 10 (never again 3 weeks wrong); TBA 9; TIS 10 (the three teachers); L 8; F 9; VP 8; WC 9.
- Try it (trigger-timing slider): MC 9; TBA 9; TIS 9; L 10 (late labels make the quality trigger a month late; it maps to marketing attribution windows); F 8 (each stop shows what the retrain can learn from); VP 7 (the chart did not render the drop on first load); WC 9.
- Find the clue: MC 9; TBA 9; TIS 8; L 8; F 6; VP 8; WC 8.
- Done: MC 9; TBA 9; TIS 8; L 8; F 7 (answer in the middle); VP 7 (0.42 vs 0.41); WC 8.
- **Level L5:** MC 9, TBA 9, TIS 9, L 9, F 8, VP 7, WC 9. Best level in Unit 5.

### L6 "Test the code, train the model"
- Intro: MC 9; TBA 9; TIS 8; L 7; F 7; VP 8; WC 8.
- Incident (min replicas 2): MC 9; TBA 9; TIS 8; L 8; F 6; VP 8; WC 7.
- Try it (order + Cloud Build): MC 9; TBA 9; TIS 9; L 9 (the clearest CI vs CD vs CT line in the game); F 6; VP 8; WC 8.
- Find the clue: MC 8; TBA 9; TIS 8; L 7; F 6; VP 7; WC 7.
- Done: MC 8; TBA 9; TIS 8; L 7; F 5 (answer last); VP 8; WC 7.
- **Level L6:** MC 9, TBA 9, TIS 8, L 8, F 6, VP 8, WC 8.

### Launch 5 + spring-shift event + 2 change orders
- Launch 5 (closed-window labels, Pipelines, validation + gate, drift trigger, tested Cloud Build; $260, par first try): MC 10; TBA 9; TIS 9; L 9 (the 30-day label twist reuses L5 well); F 8 (the par note's "$950 a month less lost" matched my sum); VP 8; WC 9.
- Event (export renames basket_size during the spring shift): MC 9; TBA 9; TIS 9; L 8; F 7 (my build rode it out, so no decision); VP 8; WC 8.
- Change order 1 (promotions always start Saturday -> Sunday schedule, $230 par): MC 9; TBA 9; TIS 9; L 9 (a schedule beats drift when you know when the shift lands); F 6 (the text names the fix); VP 9 (tiles correct this time); WC 8.
- Change order 2 (data contract upstream -> gate only, $245 par): MC 9; TBA 9; TIS 9; L 8; F 7; VP 8; WC 8.

### Section check: Pipelines and MLOps (5 Qs, 5/5)
- MC 9; TBA 7 (TFX, PR AUC, Model Monitoring only as page analogies); TIS 8; L 9 (the caching trap "reused forever" is a keeper); F 7; VP 6 (Q3's chart had no month ticks and a 0-based axis, so the slide it relies on was invisible); WC 8.

### UNIT 5 overall
- MC 9: every level and launch starts with a money or harm number on my own week-1 model.
- TBA 8: good inside levels; the point-in-time lookup in a review slot, TRANSFORM quizzed untaught, and section-check terms pull it down.
- TIS 9: the analogies stay excellent (bakery, spell checker, timetable).
- L 9: Pipelines vs Airflow, caching, validation + gate, triggers, CI vs CD vs CT, and the launch made me combine them.
- F 7: the levels are predictable, but Launch 5 and the Saturday change order are real thinking.
- VP 8.
- WC 8.
- **Mean: 8.29**

---

## Unit 6: Watching (monitoring and responsible AI)

### L1 "Before the labels come"
- Intro: MC 10 ($40 a month vs $38,000 lost); TBA 9; TIS 9; L 7; F 8; VP 7 ("New team: Tycho Care" though I've met Care; "Week 7" label in week 12); WC 9.
- Incident (trees on CPU): MC 9; TBA 9; TIS 8; L 7; F 6; VP 8; WC 8.
- Try it (draw recall + Model Monitoring): MC 9; TBA 9; TIS 10 (skew vs drift as this class vs last year's class vs last month's); L 9; F 7 (the bar chart already shows the answer, so the drawing is decoration); VP 8; WC 9.
- Find the clue: MC 9; TBA 9; TIS 8; L 7; F 6; VP 8; WC 8.
- Done (T/F 3/3; "quiet is the right answer"): MC 9; TBA 9; TIS 9; L 9 (volume is not drift); F 8; VP 8; WC 9.
- **Level L1:** MC 9, TBA 9, TIS 9, L 8, F 7, VP 8, WC 9.

### L2 "Same messages, new answer"
- Intro: MC 10 (every monitor green, recall falling); TBA 9; TIS 9; L 8; F 9 (it attacks what I just built); VP 8; WC 9.
- Try it (threshold slider vs retrain on new labels): MC 9; TBA 9; TIS 10 (different crowd vs shop changed what counts as a sale); L 10 (data vs concept drift finally clicks); F 8; VP 8; WC 9.
- Find the clue: MC 9; TBA 9; TIS 8; L 8; F 6; VP 8; WC 8.
- Done: MC 8; TBA 9; TIS 8; L 8; F 5 (answer last); VP 6 (glossary "i" ate the click; Check stayed disabled); WC 8.
- **Level L2:** MC 9, TBA 9, TIS 9, L 9, F 7, VP 7, WC 9. Best level in Unit 6.

### L3 "Who gets the worse answer"
- Intro: MC 10 (averages hide segments: my day job); TBA 9; TIS 9; L 8; F 9; VP 8; WC 9.
- Incident (leave the retrain in the Airflow DAG): MC 9; TBA 9; TIS 8; L 8; F 7; VP 8; WC 8.
- Try it (slice recall, floor per slice): MC 9; TBA 9; TIS 9; L 10 ("dropping the columns feels fair, but the transcript still gives the channel away"); F 7 (longest option wins); VP 9 (the voicemail rows make it concrete); WC 9.
- Find the clue: MC 9; TBA 9; TIS 8; L 8; F 7; VP 8; WC 8.
- Done: MC 8; TBA 9; TIS 8; L 8; F 5 (answer last); VP 6 (glossary click-eating again); WC 8.
- **Level L3:** MC 9, TBA 9, TIS 8, L 9, F 7, VP 8, WC 8.

### L4 "Why this one"
- Intro: MC 10; TBA 9; TIS 9; L 7; F 8; VP 8; WC 8.
- Incident (caching off for a live table): MC 9; TBA 9; TIS 8; L 8; F 7; VP 8; WC 8.
- Try it (local vs global explanation): MC 9; TBA 9; TIS 10 (receipt vs year's summary vs price list); L 10 (the 0.18 + 0.31 + 0.12 + 0.04 = 0.65 receipt); F 6 ("this refill" in the question and in one option); VP 9; WC 9.
- Done (T/F 3/3; reasons exposed a data bug): MC 9; TBA 9; TIS 8; L 9; F 8; VP 8; WC 9.
- **Level L4:** MC 9, TBA 9, TIS 9, L 9, F 7, VP 8, WC 9.

### L5 "Both sides of the assistant"
- Intro: MC 10 (23 of 200 attacks leaked); TBA 9; TIS 9; L 8; F 9; VP 8; WC 9.
- Incident (gate on the champion): MC 9; TBA 9; TIS 8; L 7; F 6; VP 7 (I built that gate in Launch 5); WC 8.
- Try it (Model Armor + scoped tool): MC 9; TBA 9; TIS 10 (hotel key; "an injection is text that argues with it"); L 10; F 7 (the two-part option wins again); VP 8; WC 9.
- Find the clue: MC 9; TBA 9; TIS 8; L 8; F 6; VP 8; WC 8.
- Done (a real distractor at last): MC 9; TBA 7 ("service account" untaught); TIS 8; L 8; F 8; VP 8; WC 8.
- **Level L5:** MC 9, TBA 9, TIS 9, L 9, F 7, VP 8, WC 8.

### L6 "Good enough, and cheaper"
- Intro: MC 10; TBA 9; TIS 8; L 7; F 8; VP 8; WC 8.
- Incident (TRANSFORM for the bands; not sure, right): MC 8; TBA 6 (TRANSFORM was never really taught); TIS 7; L 7; F 6; VP 8; WC 7.
- Try it (Gen AI evaluation, grounding, old vs new): MC 9; TBA 7 ("grounding" in an option before it is defined); TIS 9; L 9 ("word overlap scores a reply that says the opposite almost the same"); F 7; VP 8; WC 8.
- Find the clue: MC 9; TBA 9; TIS 8; L 8; F 6; VP 8; WC 8.
- Done (answer in the middle for once): MC 9; TBA 9; TIS 8; L 8; F 7; VP 8; WC 8.
- **Level L6:** MC 9, TBA 8, TIS 8, L 8, F 7, VP 8, WC 8.

### Launch 6 + heart-drug event + change order
- Launch 6 (try 1 $250 passes but misses par; try 2, no input watch, $190 = par): MC 10; TBA 9; TIS 9; L 10 (same-day labels make the input watch redundant: it tests WHY, not WHAT); F 10 (my first par miss in the game, and the best "aha"); VP 8; WC 10.
- Event (80-plus band falls to 0.70): MC 9; TBA 9; TIS 9; L 8; F 7 (rode it out); VP 7 (not in the first text read; had to scroll); WC 8.
- Change order (labels now 30 days late -> skew watch back, $250 par): MC 10; TBA 9; TIS 9; L 10 (my try-1 build becomes the right answer); F 9; VP 7 (Yara's result line is blank); WC 9.

### Section check: Monitoring and responsible AI (5 Qs, 4/5)
- MC 9; TBA 5 (the miss is basic vs advanced Sensitive Data Protection, never taught; SHAP and integrated gradients only as page analogies); TIS 7; L 9 (the miss taught me something real; "the new rule is outvoted" is a great line); F 8 (finally felt like an exam); VP 8; WC 8.

### UNIT 6 overall
- MC 9: four people, four sharp questions, and every level opens on a patient-sized stake.
- TBA 8: the levels teach before they ask; the section check and two untaught option words don't.
- TIS 9: the strongest analogy set in the game.
- L 9: data vs concept drift, skew vs drift, slices, local vs global explanations, guardrails, grounded evaluation. All of it stuck.
- F 8: the mirrors (L2 vs L1) and the Launch 6 twist + change order are the best design in the game.
- VP 7: glossary click-eating twice, the hidden ending door, a blank result line.
- WC 9: Unit 6 is where I'd tell a friend to keep going.
- **Mean: 8.43**

---

## Ending ("Week 13, Friday. The board review.")
- MC 8: clear that the story is done and the exam is not.
- TBA 9: nothing is quizzed.
- TIS 8: the "quarter in one grid" and "what you built, all running" explain themselves.
- L 7: a recap of my builds; no readiness by exam section, no section-check record.
- F 9: the four sign-offs and "The reward for a model that works is another model" landed. Seeing all 6 builds side by side is a real trophy shelf.
- VP 7: the only door is "Read the sign off" on Launch 6's result screen; the path never shows it, so I had to relaunch to find it. Oskar says "all at par" although my Launch 6 first try missed par.
- WC 8: it points me at the full practice check, which is the right next move.
- **Mean: 8.00**

---

## OVERALL (whole game: tutorial, Units 1-6, ending; the optional practice check not taken)
Unit means: Tutorial 8.00 | U1 7.86 | U2 7.86 | U3 8.00 | U4 8.14 | U5 8.29 | U6 8.43 | Ending 8.00. The game gets better as it goes.

- Mission clarity 9: every level opens with one person, one number and one deadline, and I always knew what I was solving.
- Teach-before-ask 8: mostly taught first. Repeat offenders: section checks and T/Fs quiz untaught terms; new concepts sneak into review slots; some terms are named but never explained (TRANSFORM, XGBoost, ONNX, transformers, Sensitive Data Protection basic vs advanced).
- Tutorial/intro sufficiency 8: each level's "new on this page" box plus analogy is the best glossary I've used, but the hub hides change orders, section checks and even the ending.
- Learning 9: I can explain about 60 PMLE ideas in plain words, and 29 of 30 section-check answers were right. The mirrors and launches taught the most.
- Fun and engagement 7: the launches are genuinely fun, and Unit 6 is great, but most level picks are one-click obvious, and the exam answer was last in 24 of 28 checks.
- Visual and product polish 7: clean and calm, but stale tiles, contradictions, glossary click-eating, a hidden ending and small text slips add up.
- Would-continue 8: yes, and I'd take the full practice check next.
- **Overall mean: 8.00**
