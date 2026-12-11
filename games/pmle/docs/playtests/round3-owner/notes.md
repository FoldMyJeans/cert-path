# the owner's playtest, round 3

Build: `build/pmle` at 75099e4, live at https://foldmyjeans.github.io/tycho/ (reload any open tab first).
The game is frozen while the owner plays. The next round of changes starts after the weekly reset (Sunday 2026-12-14).

How this works: the owner plays and says what he thinks in chat. Claude logs each comment here, under the screen it was about, word for word first and then a one-line takeaway. Nothing gets fixed during play.

## Still open from round 2

Nothing. Everything from the round 2 playtests is closed (PRs #11 to #18, merged 2026-12-10).

## the owner's comments

| # | Where (unit > level > step) | What the owner said | Takeaway |
|---|---|---|---|
| 1 | Practice check > Q1 (Freight misroutes, downsample) | "what is the question? am i missing it?" ... "It's like so hard for me to understand what should I do? Like, what do you want from me? What is the ask?" | Every question must state its goal in one "You need to / You want to" sentence right before the ask. Checked against SkillCertPro's PMLE set (2026-12-10): in a sample of 20, 13 state the goal right before the ask, e.g. "You want to minimize the effort... What should you do?". Ours buries it across the story. Applies to practice checks, section checks, Done checks and incidents. **FIXED 2026-12-10 in PR #19:** 400 stems rewritten, `examstem.test.ts` enforces it. |
| 2 | (found while checking #1) | the owner's tab kept showing the old questions after the deploy. | `pmle/assets/game.js` has no content hash in its name, so browsers serve a stale cached copy after each deploy until a hard reload. **FIXED 2026-12-10 in PR #20:** built files are now hashed (`game-<hash>.js`). The hub and other games get it when the change reaches their branches. |
| 3 | U1 Launch > change order `email` (fit check now free) | "why not instead of reading off roc curve, we go with like 10% threshold? flag anything doubtful? ... couldnt we catch more problems with this trick and save more money?" | The change order makes flags free but never says the binding limit is trust (at least 30 of 100 flags real), not money. Say it on the change-order card: "Free emails remove the cost, not Mirae's rule." |
| 4 | Same screen, option "A 10% threshold" | "how could i know that this condition of at least 30 of every 100 flags real wont get satisfied? is there a way to do the math?" | The screen gives no flagged count for 10%, so the player can't do the math, only trust the option text. Show the ML.ROC_CURVE rows (threshold, returns caught, orders flagged) so precision = caught / flagged can be worked out. |
| 5 | U1 Launch, building the design | "this model caught 72 out of 100, and 31 of every 100 flags real, we dont have them in the question, do we? how can we know those before answering and building our model?" | Before a launch the player only has targets (at least 70 caught, at least 30 real), no curve numbers, so picking a threshold is guessing until you press Launch. Give the builder the ML.ROC_CURVE table (threshold, caught, flagged) so the threshold can be chosen by reasoning, as on the exam. Same fix as #4. |
| 6 | U1 Launch builder (BUG, fix in ALL games: PMLE, PDE, ADP) | "if i click on the threshold read off ml roc curve again it will remove the model ... i clicked it and the model is passed ... not every click should mess up even the model is built and mission is passed, same for the drag and drop" | Clicking a part that is already picked removes it, and a stray drag does the same, even on a launch that already passed. Fix: clicking a picked part keeps it (removal only through the explicit remove action: Delete, throw sideways or Clear all), and a passed design is never broken by a stray click or drag. Check the same builder in all three games. |
| 7 | U1 Launch result (business impact, all launches) | "the model is like 100 bucks, and the monthly loss is 402k?? so the machine learning is free lol" ... "yea we wanna show the business impact here" | The result shows only the $110 cloud bill, so the model looks pointless next to the losses. Show business impact on every launch result: loss with no model ($528,000 a month), loss with your model (about $402,500), saved (about $125,000), cloud bill ($110), net. Add one line that the real cost the game leaves out is the team that builds and runs it. |
| 8 | Practice check Q2 (Care no-show, random split table) (BUG, check all tables) | "the visit column is empty if you see, is that by design?" | Not by design. Numbers are right-aligned under a left-aligned header, so 3, 4, 5 sit at the far right edge of the visit column, next to "set", and the column looks empty. Align headers with their cells (numbers and header both right, or both left) in every table component, all games. |
| 9 | Practice check Q9 (Care bed nights, BQML linear regression) | "what is the ask? i dont get what the label is" | Goal sentence passes the test only on "must not leave BigQuery"; the real ask (predict nights for each patient) is buried. Tighten `examstem.test.ts`: the goal sentence must name the thing to predict or decide, not only a constraint. |
| 10 | Practice check Q10 (Market basket_share_sale skew table) | "the column names are not really training sql and checkout service, its basket share sale but in training sql and in checkout service" | Column headers name the source, not the value, so the table reads as two unrelated columns. Header each value column with what it holds, e.g. "basket_share_sale from training SQL" / "basket_share_sale from checkout". Check every comparison table. |
| 11 | Practice check Q14 (Care screening, cross validation) | "What does 1 score mean? i dont get the ask" | "Score" is never defined (which metric?) and "one score" reads like the number 1. Name the metric ("one AUC") and say the ask plainly: one reliable number plus how much it could vary. |
| 12 | Practice check (whole run) | "i dont know what a or d is, did you teach kfold in model 1? its a new concept for me" | The practice check draws from all 6 sections, so a player 8 levels in meets ideas taught later (k-fold is data-2). Either limit the practice check to sections the player has reached, or mark untaught questions "not covered yet" with a 1-line primer before them. |

## Verification, 2026-12-10 (rubric in ../fix-verification-rubric.md)

Merged and live: PRs #21, #22 (ML), #23 (PDE), #24 (ADP). Live ML file game-D5BJpNEq.js.

- Step 4, original screens on the live build: notes #3, #7, #9, #10, #11 text confirmed live.
- Step 5 and 6, random 10 (seed 20261210, one per unit, none from these notes), read blind by a no-ML reader:
  - Ask stated correctly: 10 of 10. Clarity scores 6 to 9, mean 7.5.
  - Headers confusing: 0 of 10.
  - Right answer picked: 10 of 10, with no ML knowledge. Reasons given: "TPU is the odd one out", "the only option that names the handbook", "matches the words in the stem". The questions are still guessable from wording.
  - Terms not explained on the screen: Cloud TPU, Model Armor, basic vs advanced Sensitive Data Protection, Artifact Registry, Template Gallery, AUC, endpoint, execution caching. (Read out of order; in play, some are taught in the level before.)
- Verdict: notes #3 to #12 FIXED as described. Question difficulty is NOT fixed, see #13.

| # | Where | the owner's words | Notes |
|---|---|---|---|
| 13 | Whole question bank (found by the rubric, not by the owner) | | A no-ML reader picked 10 of 10 right by matching the ask's words to one option. Next round: make the right option stop echoing the stem, and make at least 2 options plausible to someone who only reads the words. Test: a blind no-ML reader should score near chance (3 of 10), not 10. |
| 14 | PDE and ADP | | FIXED 2026-12-10 (PRs #25, #26; live hub-CAz9Il0W.js, pde game-Dm36vYWl.js, adp game-CjWdMdzQ.js). Was: built file names still fixed (game.js), so returning players can get a stale copy. Port the hashed-name change from #20. |

## #13 outcome, 2026-12-10 (PRs #27 guard test, #28 rewrite; live game-BaV0wSiU.js)
- About 180 questions rewritten: wrong options are real misconceptions in neutral wording, right options no longer restate the goal.
- Expert blind check, 15 random rewritten questions: 15 of 15 matched the key; its 3 flags fixed before merge.
- The "no-ML reader" measure was wrong: it is a language model that knows Google Cloud, so it scores 9 to 10 of 10 whatever the wording. It cannot stand in for a human beginner. the owner's real score (11 of 15, found it hard) is the better signal.
- Verdict: PARTLY FIXED. The self-admitting wrong options are gone; whether the questions are still too easy for a human can only be judged by a human playtest.
