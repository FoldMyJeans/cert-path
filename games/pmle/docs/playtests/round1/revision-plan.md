# Tycho ML (PMLE) game: revision plan from three blind playtests

Date: 2026-12-09. Build tested: `build/pmle` at e4a6685, played signed out from the first screen to the board review.

Three testers each played in their own session, with no shared notes and no access to the code. All three were millennials with no ML background, average maths, and both product and game taste.

| Tester | Who | Model | Plays |
|---|---|---|---|
| Maya (p1) | 34, product designer at a fintech | Opus | Duolingo, Slay the Spire, Stardew Valley |
| Jordan (p2) | 31, growth analyst, Excel and Looker, sceptical | Sonnet | Hades, Into the Breach, Balatro |
| Sam (p3) | 38, logistics PM, anxious about maths, plays on the commute | Haiku | Monument Valley, Wingspan, Two Dots |

Their full notes, scores and unknown-term lists are in `p1/`, `p2/` and `p3/`. Before writing this plan I checked a few of their claims against the source code, and they hold up. For example, the "threshold, also called the threshold" copy is in `lowcode.ts:229`, the Launch 5 brief line is in `pipeline.ts:964`, and the "Incident report" label is in `Beats.tsx:130`.

## 1. Scores

Each score is out of 10 and is the mean of the seven criteria: mission, teach before ask, intro, learning, fun, polish, would continue.

| Stage | Maya | Jordan | Sam | Mean |
|---|---|---|---|---|
| Tutorial | 8.0 | 8.1 | 7.1 | 7.7 |
| Unit 1 First models | 7.6 | 7.4 | 7.1 | 7.4 |
| Unit 2 The data | 7.7 | 7.9 | 7.4 | 7.7 |
| Unit 3 Bigger models | 8.0 | 7.9 | 7.9 | 7.9 |
| Unit 4 Serving | 8.3 | 7.7 | 7.6 | 7.9 |
| Unit 5 Pipelines | 8.0 | 7.7 | 7.3 | 7.7 |
| Unit 6 Watching | 9.0 | 8.7 | 7.4 | 8.4 |
| Ending | 8.9 | n/a | 7.9 | 8.4 |
| **Game overall** | **7.7** | **7.9** (he says 8) | **7.3** | **7.6** |

Lowest criteria for all three: **fun (about 7)**, **teach before ask (about 7)** and **polish (about 7)**. Highest: mission clarity (9, 9, 7) and would continue (8, 8, 8.8). Every tester finished the game and said they would keep playing past day 7. Nobody committed to day 30.

Where they disagree:
- Sam scored lowest on mission clarity, because about one level in four switches story partway through (section 3, item 5).
- Maya and Jordan rated Unit 6 the best unit. Sam did not, because of the detached answer labels in U6 L6.

## 2. What all three agreed on (strongest signal)

1. **Questions ask before teaching in Units 1 to 5.** Terms that decide an answer first appear inside an option, a feedback line or a true/false item: PSC, Recall, CI/CD/CT, the drift score unit, leakage, Document AI, Spot VMs, LoRA, LLM judge, class weights, precision. Unit 6's "New on this page" box fixes this, and all three noticed the difference.
2. **Exam checks and true/false items are "spot the swapped word" twins.** Jordan counted 22 and scored 100% on them by proofreading. Sam got two right for the wrong reason. Maya: "tests my proofreading, not my understanding."
3. **Launch par contradicts its own unit.** In Launch 4, a $400 fraud cost is ignored. In Launch 5, par drops the validation that U5 L3 taught, even though the brief warns about broken exports. In Launch 6 (Sam), Oskar's "$60 less" does not match the $190 par. Launch 6 par itself was fair for Maya and Jordan.
4. **Glossary chips steal the tap from options,** in U3, U4 and U6. Option text sometimes does not register as a pick.
5. **Numbers and story drift between screens:** $18 vs $21 a run, $1 vs $2 for a cached run, $38k vs $60k for the same loss, model versions jumping around, "71 on target" against a target of 72, GPUs vs "30 h on CPUs".
6. **Link walls** of 6 to 14 "Checked against Google" links, many for things the level never taught, some mislabelled (kubeflow.org shown as Google).
7. **Product names churn:** Agent Platform, Vertex AI and Gemini Enterprise Agent Platform. The rename is never explained up front.
8. **What works:** the analogies (checkout lanes, hotel key, receipt vs yearly summary), the threshold slider in U1 L2, the concept drift pair in U6 L1 and L2, the voicemail slice in U6 L3, launch dot plots, the ending grid, and incidents that quote the player's own earlier sentence. All three named these as the reasons they kept playing.

## 3. Raised by one or two testers, still worth acting on

| # | Finding | Raised by | Why it matters |
|---|---|---|---|
| 1 | The practice check exists but is hidden behind a path button. The ending never points to it, and its results give no explanation per question. | Jordan (Maya and Sam asked for a mock without finding it) | The biggest exam-readiness gap is a discovery problem, not a missing feature. |
| 2 | No exam-readiness signal. "Am I ready?" goes unanswered. | All three, in different words | Their day 30 retention depends on it. |
| 3 | The loop is samey across about 40 levels. Find the clue is the weakest step, and you can solve it by marking the phrases that repeat. | Maya, Jordan | Fun is the lowest-scoring criterion. |
| 4 | Twist banners never bite ("Your design handled it"). | Maya | A wasted chance for a Slay the Spire style event. |
| 5 | Stories switch partway through a level: U1 L3, U1 L6, U5 L3, U5 L4, U6 L6. | Sam | Her mission clarity fell to 5 or 6 on these levels. A low-effort player is the canary for this. |
| 6 | Answer labels ("Right answer" / "Your pick, wrong") sit apart from the options (U6 L6). Some actions count as a pick the player never made (U5 L2, U5 L6, U6 L5). | Sam (Maya saw no selected state in U6 L4) | Damages trust in the score. |
| 7 | Too much to read before the first tap. U1 L3 TRANSFORM is the worst. Two to five new terms on one screen. | Maya, Sam | Players commuting on a phone drop off. |
| 8 | The story assumes events the player never played ("3 wrong weeks", "week 9 checkout"). New teams arrive without an introduction. | Maya, Jordan | Players feel they missed something. |
| 9 | Spaced-review incidents cut into a level without a bridge. | Maya | Each one costs a minute to reorient. |
| 10 | The clue grader breaks the rule its own lesson just taught (U6 L3 "AUC overall" marked as background). | Jordan, Maya (U3 L7) | Feels unfair. |
| 11 | Compound true/false statements (two claims in one). | Sam | Players cannot tell which half is false. |
| 12 | The ending line "I can tell you now" sits next to Yara showing "not checked" in 4 of 6 rows. | Sam | The payoff undercuts itself. |
| 13 | The typed one-liner box is ignored. | Maya | It looks like a broken promise. |
| 14 | Copy bugs: "threshold, also called the threshold", "Incident report" over success logs, stale "23 of 200 attacks" on U6 L4, "Best: 4 of 4" on a 5-part launch, the hard-coded "close to test set" label at 62 vs 99, overlapping launch diagrams, slider overflow in U4 L4. | All, different screens | Each small, but together they break trust. |

## 4. The revision plan

The plan is ordered by player impact per unit of effort. Each phase lists what done looks like. Where possible, done is a test, so the next content change cannot regress it.

### Phase 0: trust fixes (small, ship first)

Goal: nothing on screen contradicts itself.

- **Hit targets.** A glossary chip inside an option or row opens only from an info icon, or with a long press. A tap anywhere else on the card selects it.
- **Pick state.** Selected options get a visible state. Every option has an explicit pick before Run it. The reveal says "You picked X", and the right and wrong marks sit on the option card itself (Sam #3, #5).
- **The copy and layout bugs in section 3, item 14.**
- **Labels.** Rename "Incident report" on success logs to "Run log".
- **Continuity sheet.** One data file holds every model's versions, dollar figures, run costs and thresholds. Screens read from it. A test asserts that every "on target" or "at par" label matches the number it labels.
- **Ending grid.** Check every row, or reword Yara's line and say why a row was not checked.
- **Typed one-liner.** Quote it back like the incidents do, or remove the box.

Done when: a full replay by the low-effort tester (Haiku) logs zero "contradiction" or "which did I pick?" notes.

### Phase 1: teach before ask, enforced by a test (the biggest learning gain)

Goal: no term decides an answer before the game has taught it.

- Put Unit 6's **"New on this page" box** (term, plain sentence, analogy) on every Try it, every incident and every launch brief in Units 1 to 5.
- **Teach-order lint** (a vitest test): walk the course in play order. Any glossary term in a question stem, option, true/false item, clue or launch part must have been taught on an earlier screen or in this screen's box. The build fails otherwise.
  - The three unknown-term files (`p*/unknown-terms.md`) are the seed list: about 40 terms. Start with PSC, Recall, CI/CD/CT, the drift score 0 to 1, leakage, Document AI, Spot VMs and checkpoints, LoRA, LLM judge, class weights, precision, function calling, ARIMA_PLUS, AUTO_CLASS_WEIGHTS and RunInference.
- **Exam names.** Bold the exam term on the first screen of its lesson: training-serving skew, RAG spelled out, feature attributions tied to ML.EXPLAIN_PREDICT.
- **Rename line.** One line in the tour: "Google renamed Vertex AI to Agent Platform. Older docs and videos use the old name." After that, one product name everywhere.
- **New-term budget.** At most two new terms per screen. Split U1 L3 TRANSFORM into two screens.
- **Reading budget.** No more than 80 words before the first tap on any screen. Check it with a test.

Done when: the lint passes with zero exceptions, and the low-effort tester's unknown-terms file comes back with no "Later: no" rows.

### Phase 2: assessment that really tests (exam readiness)

Goal: the player can lose, and learns from losing.

- **Replace swapped-word twins.** Use short scenario options, each correct for some other constraint, with distractors drawn from real misconceptions. U6 L3 and the practice check are the house style. Allow at most one twin per unit, and only where the single word really is the lesson.
- **True/false.** One claim per statement (lint: no statement with two key glossary terms joined by "and" or "while").
- **The practice check moves to the front.**
  - A 5-question check at the end of every unit.
  - A full check offered on the ending screen.
  - The path shows it at all times.
- **Per-question review in the practice check,** in the same "The trap: …" voice as the level feedback.
- **Exam readiness meter** by exam section, fed by practice-check results and spaced recall. It appears on Home, and the ending says "You are ready for a full mock" when it is high enough.
- **Fresh-numbers replay.** Any level can be replayed with new numbers and no story (Sam). This is the stepping stone to cold testing.

Done when: in a replay, a tester who guesses on half the questions scores visibly lower, the per-level exam checks are no longer near 100% free, and every tester finds the practice check without being told.

### Phase 3: launch economics that agree with the lessons

- **Par counts failure costs.** Par is computed from the brief's own figures: bill plus expected loss (fraud $400, $38k for wrong weeks, and so on). Oskar's line and the par line come from the same search.
- **Drop contradicting brief lines.** If a brief line argues against par, remove it or show the trade-off on the dot chart: "Par ignores the $38k risk. Here is the cheapest design that also covers it."
- **Launch tests:** for each launch, par must satisfy every lesson its unit taught (Launch 5 par keeps validation), and the Oskar delta must equal the par delta.

### Phase 4: loop variety and the habit hook (fun and retention)

Fun is the weakest score. Day 30 retention is uncommitted for all three testers.

- **Daily on-call shift (2 to 3 minutes).** Move the spaced-review incidents out of the middle of levels into a streaked daily session, with the pager framing and quotes of the player's own past sentences. This is the Duolingo daily habit that Maya and Sam asked for. Any incident that must stay inside a level gets a one-line bridge.
- **Twists become events.** After the launch result, a mid-month event breaks something in the player's build. They can swap one part, and swapping costs something.
- **Find the clue gets lighter.** It is required for the first 2 levels of a unit and optional after that, or rotates variants: spot the red herring, rewrite the ticket so the answer flips, or a timed round. The clue grader applies the "would the answer flip?" rule exactly as taught (section 3, item 10).
- **More mechanics like Units 5 and 6** (ordering, draw the line, slider bait, card sort with a trap card), spread through Units 1 to 4. Card sorts become single tap or drag, not tap to cycle.
- **Difficulty curve.** Later units add a harder variant (more constraints, closer options) so a strong player still feels challenged (Jordan: "levels never get harder").
- **Shareable result.** A Wordle-style grid of the 6 launches ("3 at par"), using the share card already designed for PDE.

### Phase 5: story continuity

- **One scenario per level.** Title, intro, incident, Try it and clue all come from one scenario record. A test checks that they share a company and a model (Sam #1).
- **"Previously at Tycho" card** at the start of each unit: one line plus a thumbnail of the system built so far. Teams (Freight, Bank, Play, Care) get introduced in one line the first time they appear.
- **No off-screen events.** Narration of events the player never played becomes a tappable 20-second incident, or gets cut.
- **More of the cast reacting to the player** (Maya, Sam): one plain sentence per character per unit that the player could repeat at work. Sam asked for a "say it to a colleague" line after each reveal.

### Phase 6: Done screens

- **Sources (N)** collapses to a single disclosure. Show at most 2 visible links, each with a reason to click, and never link a concept the level didn't teach. Fix the source labels (kubeflow.org is not Google). U6 L6 is the model.
- The Done screen holds one check, one link, and the next button.

## 5. Order and size

| Order | Phase | Size | Expected score lift |
|---|---|---|---|
| 1 | Phase 0, trust | small | polish +1, Sam's mission +1 |
| 2 | Phase 1, teach before ask plus lint | medium (content-heavy) | teach before ask from 7 to 9, learning +1 |
| 3 | Phase 3, par | small | removes a complaint all three raised |
| 4 | Phase 2, assessment | medium to large | exam confidence; would continue at day 30 |
| 5 | Phase 5, story | medium | Sam's mission clarity from 7 to 9 |
| 6 | Phase 4, loop and habit | large | fun from 7 to 8.5; day 30 retention |
| 7 | Phase 6, Done screens | small | polish, reading load |

Phases 0, 1 and 3 can ship one after another as small PRs on `build/pmle`. Phases 2 and 4 need design decisions first (section 7).

## 6. How we know it worked

Re-run the same three personas, blind and in separate sessions, on the revised build, with the same brief. Targets:

- Every unit 8.5 or higher for all three. Game overall 8.5 or higher.
- Teach before ask and fun each 8.5 or higher.
- Zero "Later: no" rows in any unknown-terms file.
- Each tester finds the practice check unprompted, and scores lower on it when guessing.
- All three commit to day 30, and say why.

## 7. Decisions for the owner

1. **Daily on-call shift.** Should we move the spaced-review incidents out of the levels into a daily 2 to 3 minute session (the habit hook), or keep them inside the levels with a bridge line?
2. **Find the clue.** Should it be optional after the first 2 levels of a unit, or rotate variants and stay required?
3. **Exam readiness meter.** Show a predicted readiness per exam section on Home? It needs care so it never reads like an official score.
4. **Order.** Start Phase 0, 1 and 3 now as small PRs on `build/pmle`, then return for decisions 1 to 3 before Phases 2 and 4?
