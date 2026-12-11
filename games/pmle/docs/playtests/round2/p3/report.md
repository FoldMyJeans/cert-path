# Sam's report, round 2, p3

From Sam (38, project manager, no ML, no code). Blunt. I praise only what earned it.

## Status of this run

I played from the landing page through the tutorial, every level and launch of Units 1 to 5, and Unit 6 Levels 1 to 3 (entries 1-197 in notes.md). I stopped there because the 5-hour usage limit reached 50%, which was the stop line. Not reached: Unit 6 Levels 4 to 6, Unit 6 Launch, the ending, and the Practice and Section checks. So this is a report on about 85% of the game, not the whole of it. The verdict below is on what I played.

**Landing-page readiness note:** before any play, the signed-out landing page's "Practice readiness" panel showed every section at 40%. I saw this on the server at port 5193, which I did not start and could not verify (it was the server I was blocked on before switching to 5293). I did not see it on 5293 at the start of the run, so the state may be leftover saved progress from another run, or the screen implies progress a new player has not earned. Check it before a designer reads it as real.

**Usage at stop:** the 5-hour limit read 50% at the last check (resets in about 4 hours), and weekly all-models read 86%. These are the numbers I measured, not the 17% and 82% figures in a later cross-session message.

## Verdict

1. It is a good game that is slightly too wordy and too much of the same shape.
2. The best levels teach by showing a before-and-after I can check with my own eyes (Unit 6 Level 3, Unit 5 Level 6, Unit 5 Level 4).
3. The worst levels promise one thing and show another (opening about a refill model, incident about a fraud model; "Your pick, missed" next to "the right signal").
4. The copy is not ready: stray letters in exam options, cut-off sentences and missing words on about one screen in four.
5. I would recommend it to a non-technical colleague for the first five units and tell them to skip the exam checks until the copy is fixed. My score is 7.0 out of 10 across 42 scored rows.

## Would I keep playing after day 1, 7 and 30?

- **Day 1: yes.** The tutorial with the parcels and the rule taught me overfitting by doing it, and the first Market levels gave me a reason to keep going. By the end of Unit 1 I wanted to see the next team.
- **Day 7: yes, but I would not have set a timer.** The team stories (Mirae, Tobi, Oskar, Yara) carry the game. Unit 5 and 6 kept me going because the stakes were concrete: a missed Sunday, a fraud model at 71 live, a pharmacy. I would have played a session or two a week, not every day.
- **Day 30: probably not, unless I had a reason.** The game does not end with a stake I care about outside the story, and the sort, slider and drag steps repeat too much. By Unit 6 the rhythm was the same as Unit 1 (incident, try it, clue, done, exam check). I would stop at a level that felt the same as the last one and not come back, unless I was studying for the exam.

## Top 10 problems, ranked by severity

1. **Copy is broken on many screens.** Stray "i" in exam options and inside sentences ("modeli", "drifti", "Slicei recalli", "evaluation gatei"). Cut-off text ("...the gap holds a..."). Missing words ("The starts itself", "Retraining on is CT ( and it tests models, not code."). Fix: a proofread pass, and a build check that fails on a stray letter after a word.
2. **Openings and incidents disagree about the model or team.** Unit 6 Level 1 opens with "the refill model" and the incident is a Bank fraud model. Unit 4 Levels 2 to 7 open on one team and the incident is about another (Market, Bank, Play, Freight). Fix: each level's opening, incident and level title name the same team and model, or the incident says "a different team, same idea".
3. **The verdict word contradicts the text.** Unit 5 Level 5 Try it: "Your pick, missed" sits under "The right signal, a month late." Fix: the verdict word follows the best-pick rule, not a separate check. Use "Close, but" for a near miss.
4. **Numbers change between screens.** Unit 5 Level 3 says v7 in the Try it and v8 in Done (52 vs 74 vs 72). Unit 5 Level 4 says "It works" at 71 against a target of "at least 72", then Done says "within 2 of 72". Fix: one metric sheet per unit, and the target text reads the same on every screen.
5. **Drag and slider controls look optional.** Unit 6 Level 1 asks me to draw a recall line; I never got my line on the chart and used the "other move" fallback. Unit 6 Level 2 puts a threshold slider above three real moves. Unit 5 Level 5's slider says "Day 31" but the status says "caught under 70". Fix: one control per pick, options first, the slider only where a slider is the answer, and a label that says what the slider sets.
6. **Sort steps hide the Done button.** In Unit 5 Level 3 and Level 6 the "Keep this order" button disappears after each move; the only cue is a status line. The arrows are small. Fix: keep a visible "Keep this order" or "Done sorting" button, and bigger arrows.
7. **Exam Check stays disabled after the first click.** Happened in at least five levels (Unit 4 Level 3, Unit 5 Levels 2 and 6, Unit 6 Levels 2 and 3). I had to click the answer twice. Fix: enable Check as soon as one answer is picked.
8. **Terms before they are explained.** "CT" and "LABEL" in Unit 5 and 6, "Pub/Sub" in the Unit 5 Launch, "drift score" in Unit 5 Level 5, "Vertex AI" and "Cloud Build" in the tutorial. "Agent Platform" and "Vertex AI" are both on screen with no card explaining the rename. Fix: define each term once on first use, in the same sentence or card, and link the rename note to a short definition.
9. **Same shape every level.** Incident, try it, clue, done and exam check repeat with the same question words ("What do you set up?", "What do you do?"). By Unit 6 I could predict the next screen. Fix: vary the question form, or let a level skip its clue without losing the Done card's teaching.
10. **Launch briefs promise a fact they never name.** The Unit 5 and Unit 6 launches say "One fact in this brief changes an answer from the levels" but do not say which fact. Fix: name the fact, or point to the level it comes from.

## Best 5 moments to keep

1. **Unit 5 Level 4, "shopper 5521, one feature, 2 paths".** The same shopper, the same count, two programs: 0.41 vs 0.12. I understood training-serving skew in one table.
2. **Unit 6 Level 1 replay, the day-3 alert.** "Days until someone knows: 3", skew 0.61 and drift 0.48 against thresholds of 0.3, email to on-call, "27 days before the first label". This is why late labels matter, and I felt it.
3. **Unit 6 Level 2, "Same messages, new answer".** "The messages look the same; the meaning of urgent changed... no input monitor can see it." That sentence is the best teaching in the game so far.
4. **Unit 6 Level 3, the slice table.** An overall 0.86 hides phone at 0.60 (432 of 720 caught). After the fix phone is 0.86 and app 0.91. Yara's "a good overall score can hide a group" is the line I will remember.
5. **Unit 5 Level 6, the Cloud Build log card.** "14:10 commit, rename price_band, 14:13 test, test_price_bands failed, deploy: not run; production unchanged." A plain log that tells me what happened without a lecture.

## What would make a millennial with no ML background love it

- **Fewer, bigger moments.** One clear scene per level with a person and a number, and cut the sort steps to one per unit.
- **A recap that pays off.** At the start of each unit, show what happened to the team last time (I liked the "Previously at Tycho" card; make it the norm). At the end, show the team's numbers moving across all units, so the story has a shape I can see.
- **Let me replay the bad week.** The Cloud Build and the drift alert are the most satisfying screens; let me rewind them and try the other option.
- **Trust my choices.** Show the consequence of a wrong pick in the same screen, not only in the feedback text.
- **Make the money visible.** The launch bills and budgets are clear and I enjoyed them. Show the cost of a wrong week next to the bill, as Oskar's line does.
- **Plain language first.** Say "the model guesses" before "logistic regression", and "the rows it learned from" before "training data".

## Am I closer to passing the PMLE exam, and how ready am I?

Closer, not ready. I can now name what drift, skew, leakage, slices, point-in-time lookups, CI, CD, CT, endpoints, canaries and feature stores are for, and I can recognise the right answer when it is in front of me. But I got about 1 in 3 of the exam checks wrong on the first pick, and I would not trust myself to answer the same questions cold. I would not sit the exam on the strength of this alone. I would need the Practice check and the Section checks (not taken), plus a reading pass through the exam-style material. My honest guess: I could sit a practice exam and pass the parts about monitoring and pipelines, but not the parts about tuning and serving details.

## Compared with games I know, and with reading docs

- **Compared with games I know.** The sort-and-pick loop is like a good puzzle game: each level gives me a clear goal and a clear right answer. The story and the team characters are better than most puzzle games. But the controls are less polished than a casual game I would finish. The launches feel like a tycoon game with a budget, and that is the part I liked best.
- **Compared with reading the Google docs.** I understood the concepts faster here than I would have from the docs: an hour of this teaches more than a day of reading. But the docs are where the exact names and details live, and the game does not yet send me there with confidence. The "Checked against" sources at the end of each level are a good bridge; keep them and make them easier to find.

## What I did not do

- Did not play Unit 6 Levels 4 to 6, Unit 6 Launch, or the ending. The usage cap stopped me, so my ending score is not given.
- Did not take any Practice or Section checks. They are optional, so the game stays playable without them.
- Did not sign in. I played signed out, as briefed.
