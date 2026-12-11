# Tycho (PMLE): playtest report, tester "Jordan"

Jordan is 31, a growth marketing analyst at an e-commerce company. He works in Excel, Sheets and Looker, has no ML background, cannot code, and is studying for the PMLE.

Status: complete. I played signed out and in order:
- the tutorial;
- Units 1 to 6, all 39 levels;
- Launches 1 to 6;
- the board-review ending;
- one 15-question practice check.

There were no blockers. Usage at the end was 5-hour 47% and weekly 74%. Detail is in `notes.md`, `scores.md` and `unknown-terms.md`. Overall score: **8/10**.

## Verdict in 5 lines

1. This is the first cert prep that made me *decide* things instead of memorizing them. The analogies stuck after one read: checkout lanes, the receipt vs the yearly summary, the hotel key, "can refill" vs "cannot refill" scoring 0.88 on ROUGE.
2. The level loop is tight: incident, try it, find the clue, done. Every level opens on a person with a number, and the incidents that quote my own earlier sentence back as a trap are the best hook in the game.
3. The per-level tests are free points. I counted 22 swapped-word exam checks and true/false pairs, and I went 100% by spotting the swap.
4. The game does have a real test: the practice check, with exam-length cases, plausible distractors, pick-2 questions and section scores. But it is hidden behind a path button, and the ending never sends you to it.
5. Exam words keep arriving inside answers or feedback before they are taught: Private Service Connect, Recall, CI/CD/CT, Spot VMs, LoRA, LLM judge, function calling. Unit 6 is the strongest unit and shows what the whole game could be.

## Would I still play?

- **Day 1:** Yes. I played every unit back to back and wanted the next level each time.
- **Day 7:** Yes. The spaced incidents ("On call is quiet, next incident Saturday") and the practice check give me reasons to come back. I'd mostly play practice checks and replay the levels behind my misses.
- **Day 30:** Probably, *if* the 50-question exam-pace mode shows each answer with an explanation and tracks my section scores over time. Without per-question review, I'd move to other practice exams in week 3 and keep Tycho for revision.

## Top 10 problems, ranked

1. **The practice check is hidden, and its results don't teach.**
   - Screens: the path ("Take a practice check" button) and the practice-check results.
   - The ending never mentions the check. The button says "Finish and see answers", but the results show only section scores, with no per-question explanation.
   - Fix: offer a 5-question check at the end of every unit, and a full check after the board review. Show each answer with the trap explained, as the level exam checks already do.
2. **The per-level exam checks and true/false items are free points.**
   - Screen: every Done screen, 22 times from U1 to U6. Examples:
     - U4 L6: machine size vs replicas.
     - U5 L6: CI vs CT.
     - U6 L1: skew vs drift.
     - U6 L4: local vs global explanation.
   - Fix: copy the practice check's style, which already exists: four options, each right for some other constraint. U6 L3 shows the right way, with four plausible options and no swaps.
3. **Exam terms appear only in answers, feedback or T/F.**
   - Screens:
     - PSC is first seen in the U4 L6 feedback.
     - Recall decides U4 L7 but is never defined.
     - CI/CD/CT sit on the U5 diagram for 5 levels.
     - Spot VMs and checkpoints are needed for Launch 3 par.
     - LLM judge and rubric metrics appear only in U6 L6 feedback.
     - Function calling, ARIMA_PLUS, AUTO_CLASS_WEIGHTS and RunInference appear only in the practice check.
   - Fix: any term that can decide an answer gets a "New on this page" line before the question.
4. **Par contradicts the unit in two launches.**
   - Launch 4: Oskar says "a fraud costs $400", yet par saves $150 a month by catching fewer frauds.
   - Launch 5: the brief says the export "changed without warning twice this year", yet par drops the data validation that U5 L3 taught.
   - Launch 6 shows how it should work: its par follows U6 L2 and is fair.
   - Fix: count failure costs in the bill, or cut the brief lines that argue against par.
5. **Exam names come late or never.**
   - "Training-serving skew" is the subject of 3 screens, but it is named only on the last true/false.
   - RAG is never spelled out.
   - The drift score has no unit until U6 L2, a whole unit after the 0.3 threshold first appears.
   - "Feature attributions" in Launch 6 is never tied to the ML.EXPLAIN_PREDICT I learned in L4.
   - Fix: bold the exam term on the first screen of its lesson.
6. **Clue grading is inconsistent.**
   - Screens: U2 L6, U3 L7 and U6 L3.
   - In U6 L3, the Try it teaches that "the overall number hides the group", then the clue grader marks "AUC 0.91 overall" as background.
   - Fix: apply the on-screen rule ("if it flipped, would the answer flip?") the same way the lesson does.
7. **Numbers and story don't line up across screens.**
   - U3 L4 says GPUs at 3:50, but U3 L6 says "30 h on CPUs".
   - U5 L2 uses $18 a run in one place and $21 in another, and $1 vs $2 for a cached run.
   - U5 L4 shows 71 against a target of "at least 72" and still says "on target".
   - Several screens refer to week-1 stories I never played ("Market lost $60,000").
   - Unit 6 was consistent. Fix: do one pass on numbers and callbacks.
8. **Link dumps.**
   - Screens: Done screens with 6 to 14 "Checked against Google" links, many for things the level never covered.
   - Some labels are wrong: kubeflow.org is labelled "Google", and Secret Manager appears as "Google: docs overview".
   - Fix: give 1 or 2 links, each with a reason to click. U6 L6 does this, with 4 relevant links.
9. **Interaction friction.**
   - Glossary words inside an option steal the click.
   - Option text sometimes doesn't register, so you have to click the card.
   - The Run it button moves.
   - The slider panel overflows in U4 L4.
   - Drawing my recall line in U6 L1 selected page text on the first try.
   - "Incident report" is the label on success logs.
   - Fix: make the whole card the hit target, give action buttons a fixed position, and use a different label for success logs.
10. **The rename is explained too late.**
    - The game says "Agent Platform" everywhere. The first "(old name, Vertex AI)" is in a U5 video link, while U6 doc links still say "Vertex Explainable AI".
    - Fix: put one line in the tour: "Google renamed Vertex AI to Agent Platform; older docs and videos use the old name."

## Best 5 moments

1. **U6 L1 to L2, the unlearning pair.**
   - L1 teaches "labels are late, so watch the inputs".
   - L2 opens with "every input monitor is green, recall falling", and the same patient message turns from routine to urgent under a new rule.
   - That is concept drift shown as a single table row. Chess-puzzle good.
2. **The incidents that quote me.**
   - U5 L3 and U6 L3 took my own earlier sentence and gave me the case where it is wrong.
   - No other study tool has made me argue with my past self.
3. **Launch dot plots and the board review.**
   - "144 ways to build it. 4 pass every check." My design shows as one dot.
   - Then a one-page grid of all 6 builds.
   - Then Oskar: "6 launches, 3 at par. I am still reading your bills. Fewer of them." And the line "The reward for a model that works is another model."
4. **U6 L3, slices.**
   - An average of 0.86 hides voicemails at 0.60, and the maths checks out (4,145 / 4,800).
   - Then "dropping the column" fails, because transcripts still read differently.
   - Our average conversion rate hid mobile for a year. This is my job.
5. **One-line takedowns.**
   - "You can refill early" scores 0.88 against "you cannot refill early" (ROUGE).
   - "Any model can be argued with, so the guard sits outside the model."
   - "Trees are branch lookups, not big matrix math."
   - The "What this means:" glosses under real error logs.

Honourable mentions:
- drawing the loss curve (U3 L2);
- canary vs my A/B instinct (U4 L4);
- "labels late, so trigger on drift" (U5 L5);
- the additive explanation bar (U6 L4);
- the hotel-key scoped tool (U6 L5).

## What would make a no-ML millennial love it

- **Let me lose in the levels.** I play Balatro and Into the Breach, and I like losing when it's my fault. The practice check proves the team can write hard questions, so put that style on every Done screen.
- **Push the practice check.** A 5-question check after each unit, a streak, and a section meter that moves. Make "Take another check" the daily habit, like a daily puzzle.
- **Explain every miss in the check.** The level feedback ("The trap: …") is great, so give the check the same.
- **Give every exam term its analogy first.** The analogies are the product, so leave no term without one.
- **Make par think like a business.** Put failure costs into the bill. I'm an analyst, and ROI is how I think.
- **Keep Done screens short:** one link, one check, and out.

## Am I closer to passing the PMLE?

- **Yes, clearly, for scenario judgment.** I can explain, with a reason:
  - batch vs online;
  - canary vs A/B vs shadow;
  - Feature Store vs TRANSFORM for skew;
  - autoscaling with a minimum above zero;
  - quantize vs distill;
  - Pipelines vs Airflow;
  - caching;
  - data validation vs evaluation gate;
  - drift vs quality triggers;
  - data vs concept drift;
  - sliced evaluation;
  - local vs global explanations;
  - Model Armor plus scoped tools;
  - grounding evaluation vs ROUGE.
- **The practice check backs it up.** I scored 15 of 15 on exam-shaped cases with plausible distractors, across all six sections.
- **Not yet exam-ready.**
  - Fifteen questions is a small sample, and it came from this game's own world.
  - Several winning answers needed terms the levels never taught (function calling, ARIMA_PLUS, AUTO_CLASS_WEIGHTS, RunInference), so I got them by elimination.
  - My guess: Tycho takes a no-ML person to about 65 to 75% of the reasoning the exam needs. Next I'd run the 50-question mode a few times and do 1 to 2 weeks of outside practice exams.

## Compared with what I know

- **Hades:** it has Hades' best trick: every run feeds the story, and characters remember you and quote you. It lacks Hades' difficulty curve. The levels never get harder, and only the practice check does.
- **Into the Breach / chess puzzles:**
  - Find-the-clue, "tap the row at fault" and the launches are fair, everything-visible puzzles.
  - The incident traps are the closest thing to a chess tactic.
  - The difference is that Into the Breach punishes mistakes, and Tycho's levels don't.
- **Factorio:** the launch builder with the "every possible design" plot is a mini Factorio optimisation screen and the best part of the game. I want more of it, with par that counts real costs.
- **Balatro:** no. There is no risk, no build-crafting and no "one more run" tension, except chasing par and, now, retaking the practice check.
- **Reading Google's docs:**
  - Tycho is 10 times more engaging, and it gives the *why* in one line where the docs take a page.
  - The docs are complete, and Tycho skips terms.
  - I'd use Tycho first for intuition and the docs second for coverage. One good link per level would bridge the two better than a dump of 10.
