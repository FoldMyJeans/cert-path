# Sam's playtest report: Tycho, PMLE

For the Tycho designers. From Sam, 38, project manager at a logistics company, history degree, average at maths, no ML or coding. I played signed out, on the commute and at home, through the tutorial, all six units, every level and every Launch, to the board-review ending. Full evidence is in `notes.md`, ratings in `scores.md`, terms in `unknown-terms.md`.

## Verdict

1. The game teaches the right instincts: check the inputs, slice the average, pick the cheapest check that answers the question, and be suspicious of a single overall number.
2. The result pages are the best part. Seeing my pick move a number (Monday's scores, the R-5521 arithmetic, phone recall 0.60 to 0.86) is what made me keep going.
3. The stories often fall apart in the middle of a level. A title says cost, the incident is about parcel weights, the Try it is about a different company. Twice I could not tell which level I was in until the third screen.
4. Several reveals contradict themselves, especially the Launch "par" numbers and the "Right answer" labels that sit beside the wrong option. That makes me doubt the score even when I am right.
5. I would keep playing. I do not yet trust myself on the exam, because the exam checks use near-identical options and I guessed my way through many Try-it steps by recognising the shape of the answer, not by knowing the term.

## Would I keep playing?

- **Day 1: yes.** Short screens, one clear pick, a payoff in under five minutes. The first Monday result in Unit 1 hooked me.
- **Day 7: yes, if the stories stay straight.** By Unit 4 I was enjoying the callbacks ("Smaller, then faster", "Twice the same way"). When a callback arrived under the wrong title I lost the thread, and that is what would make me stop on a bad day.
- **Day 30: maybe.** The game ends with a board review and a line that says "the reward for a model that works is another model." That is a cliffhanger with nothing new to do. I would want a practice mode that replays single decisions with fresh numbers, and a clear "you are at about this exam level" marker.

## Top 10 problems, ranked by severity

1. **Stories switch mid-level.** Unit 1 Level 3 ("Missing at 6": price-band incident, then a coat forecast); Unit 1 Level 6 ("4 cents an answer" title, a parcel weight-scaling incident); Unit 5 Level 3 (returns on the pre-Start screen, an A/B test after Start); Unit 5 Level 4 (returns, then fraud); Unit 6 Level 6 (Care intro, Freight incident). Fix: generate the intro, incident, Try it and Find the clue from one scenario, and check the title against it on Start.
2. **Launch "par" numbers contradict each other.** Unit 5 Launch: Oskar says a design that passes every check "costs $45 less", the game says one design at $215 is par. Unit 6 Launch: "$60 less" against "$190 par" at $250. Fix: compute the Oskar line and the par line from the same design search, or drop one.
3. **Reveal labels are detached from the options.** Unit 6 Level 6: "Right answer." and "Your pick, wrong." sit next to the wrong text blocks, and I could not tell which option was marked. Fix: put the mark on the option itself.
4. **A term button hijacks the option tap.** Unit 3 Level 4, Unit 4 Level 6, Unit 6 Level 1 ("Model Monitoring"). I tapped the option and opened a definition instead. Fix: term buttons only on the term text, never the whole option.
5. **It is unclear whether an action counted as my pick.** Unit 5 Level 2 (a reveal said "Your pick, right" over option A, which I never tapped); Unit 5 Level 6 (ordering the steps counted as a pick); Unit 6 Level 5 (a gap tap then Run it showed "Your pick, right" and I had not chosen an option). Fix: require an explicit choice before Run it, and say "You picked X" on the screen.
6. **Exam check options are near-duplicates.** Unit 6 Level 5 and Level 6 differ by one swapped noun phrase (service account versus signed-in patient; word overlap versus rubric). Unit 2 and Unit 4 had similar traps. Fix: make the trap differ by the decisive idea, not by one word, and let the reveal say which word decided it.
7. **Compound true/false statements.** Unit 5 Level 1 and Level 4; Unit 6 Level 1, where skew and drift are swapped inside one statement. Fix: one claim per statement.
8. **Stray or stale copy.** Unit 6 Level 4 Done shows "23 of 200 attacks leak a refill", which belongs to Level 5; Unit 1 Level 2 reads "the threshold, also called the threshold"; "class weights" (Unit 2 Level 2) and "precision" (Unit 6 Level 3) are never explained. Fix: copy pass, and a glossary rule that every new term has a plain definition on the screen it first appears.
9. **The ending grid undercuts its own line.** "Who got a worse answer this quarter? I can tell you now." Yara is marked "not checked" in four of six rows (First models, The data, Bigger models, Pipelines). Fix: either check every row or change the line, and say why a row was not checked.
10. **Dense card sorts and tap targets.** Unit 2 Levels 1, 3 and 6 need two or three taps per card; Unit 3 Level 7 and Unit 6 Level 4 pack five new terms onto one screen. Fix: drag or single tap to place a card, and at most two new terms per screen with the rest behind a "new here" panel.

## Five best moments to keep

1. **Unit 1 Level 1, Monday's scores.** I picked the returns model, then saw order 88213 flagged at 41% in the warehouse list. That is the moment I felt I had built something real.
2. **Unit 1 Level 2, the threshold slider.** Moving it to 25 percent raised recall to 72 and cut precision to 31. The "would the answer change if I changed it" test is a method I now use at work.
3. **Unit 4 Level 3, the registry rollback.** The table of versions and the six-minute recovery is the best single screen in Unit 4.
4. **Unit 5 Level 6, the failed build.** "Build failed: test_price_bands, KeyError price_band" taught the value of a data test better than any paragraph.
5. **Unit 6 Level 2, concept drift.** The same messages, a new meaning, and the answer is retrain on new labels, not a tighter alarm. It was the clearest lesson in the game.

## What would make a 38-year-old with no ML background love this and stick with it

- A recurring character with a stake in every unit (Yara, Oskar, Mirae) who speaks in one plain sentence each, and whose sentence is the thing I quote at work.
- One scenario per level, with its title, incident, Try it and clue all about the same company and the same number.
- The budget and the three people as the score, shown on every screen, not only at Launch.
- A "say it to a colleague" line after each reveal, so I leave with a sentence and not only a tick.
- Every term defined before the first pick, or a one-line "new here" note, so guesses are not the main way I get through.
- A replay button on every level that gives fresh numbers, so I can practise the exam-style decision without the story.

## Am I closer to passing the PMLE exam?

A little, and I do not trust the feeling. I can now name the patterns: skew against drift, slicing an average, concept drift against data drift, caching a pipeline step, and when a canary or a shadow is the right move. I could not confidently define AUC on my own, I guessed several product choices from the shape of the answer, and the exam-style checks use options so close that I got two right for the wrong reason. I would not sit the exam on this alone. I would use it as the scenario practice and pair it with a separate term sheet.

## Compared with other games and with reading the docs

- **Compared with a commute quiz app:** Tycho is better at making me commit to a choice and see it play out. A quiz app is faster and clearer about whether I was right. Tycho sometimes hides that behind a reveal.
- **Compared with a story-driven puzzle game:** Tycho's callbacks are the best thing it borrows from that genre. The stories break in a way those games would not allow.
- **Compared with reading Google's docs:** the docs would take me a week and I would retain fewer numbers. Tycho got me to a decision in minutes and I can now say why I chose it. I would still read the docs for the names.

## Notes for the owner

- The weekly all-models usage limit went from 72 to 74 percent during the run, under the 90 percent stop. I did not decide anything about it.
- The Vite server I started (task bukxm5zbk) was stopped at the end. The process on port 5191 was not mine and I left it alone.
- Nothing in the repo was read, changed or committed. All files are under `playtests/p3/`.
