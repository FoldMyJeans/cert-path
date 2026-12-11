# Tycho (PMLE): playtest report from Maya

To the designers. I'm Maya: 34, senior product designer at a fintech, a communication design degree, average math, no ML, no code beyond HTML. I want to move into AI product work and pass the PMLE exam. I play Duolingo, Stardew, Slay the Spire, Monument Valley and Wordle, and I drop anything that wastes my time.

I played the whole thing, signed out, in order: the tutorial, 6 units, every level and all 6 launches, through to the board review. I stopped because the game ended, not because of a usage cap (my last check read 5h 47%, weekly 74%). I got nearly every pick right first time, but many of those were 60–75% guesses that I'd logged as unsure. The game felt easier than I actually knew the material. You'll find the screen-by-screen log in `notes.md`, the scores in `scores.md` and my glossary pain in `unknown-terms.md`.

---

## Verdict (5 lines)

1. This is the best "learn a hard technical field through a job" game I've played. Unit 6 alone is worth the price.
2. When a level pre-teaches with the "New on this page" analogy box and then shows one gut-punch data row, I learn for real and I remember it.
3. Units 2–5 keep asking me about things they haven't taught yet (Document AI, PSC, CI/CD/CT, drift scores, leakage), and that makes me feel stupid rather than curious.
4. The loop (incident, pick, find the clue, twin true/false) gets samey across ~40 levels. Find the clue and the swapped-twin exam checks carry most of the repetition.
5. I'd keep playing, and I feel meaningfully closer to the exam. But I'd want a practice exam at the end and a lot less reading per screen.

---

## Would I keep playing?

**Day 1: yes, definitely.** The tutorial's late-parcel guessing game made me do the learning before it named it. That's the Wordle/Duolingo "aha" done right. By the end of Unit 1 my own sentence had been quoted back to me in an incident, and I was hooked.

**Day 7: yes, with some wobble.** Somewhere in Units 2–3 a few levels drowned me: U1 L3 TRANSFORM, U2's Document AI incident that called itself "review", and U3's teach-after-ask levels. I'd have needed the streak and the story to pull me back. The launches and the dot chart of every possible design pulled me back each time.

**Day 30: only if two things change.** By day 30 I'd have seen the incident → pick → clue → T/F pattern ~40 times. I'd stay if:
- the game told me how exam-ready I am (a practice exam, a readiness score by exam section);
- the levels varied their mechanics more. Units 5 and 6 started doing this, with order-the-steps, draw-the-line, a slider bait and a card sort with a trap card.

As it stands I'd finish the course, but I wouldn't come back after the board review.

---

## Top 10 problems, ranked

**1. Asking before teaching, in Units 2–5.**
- Screens:
  - U2 L1 "99%" Incident: Document AI / Form Parser, framed as "review" but never taught.
  - U4: Private Service Connect appears only in a clue answer.
  - U5 L1–L5: CI/CD/CT sit on the diagram for the whole unit and are defined only in the U5 L6 why-not paragraph.
  - U5 L4: "review" incident that introduces leakage.
  - U5 L5 and the U5 Launch: "drift over 0.3" with no unit. The 0–1 scale is first explained in the U6 L2 clue.
- Fix: put a "New on this page" box on every Try it and every incident, as U6 does on every level. Lint the content: any glossary term in a question stem or option must have been taught on an earlier screen or in this screen's box.

**2. Exam checks and T/F built as "spot the swapped word" twins.**
- Screens: U5 L6 CI↔CT, U6 L1 skew↔drift, U6 L4 local↔global, U6 L5 service account↔signed-in patient, U6 L6 ROUGE↔rubric, and most Done screens in U3–U4.
- Problem: two ~50-word options that differ in one phrase test my proofreading, not my understanding. The U6 L2 exam stem even gives the answer away before the options.
- Fix: write at most one twin per unit. Use short scenario options ("A team sees X. What do you do?") with distractors that are real misconceptions. U6 L3's fairness item is the model to copy.

**3. Find the clue gets repetitive.**
- Screen: the step 3 of every level (~35 rounds).
- Problem: same layout, same 4–5 phrases, and a "could go either way" escape hatch. I could usually solve it by marking the two phrases that repeat the Try it.
- Fix:
  - Make it optional after the first 5 in a unit, or merge it into the launch brief.
  - Or vary it: a timed round, "spot the red herring", or "rewrite the ticket so the answer flips".
  - Add the "Try a similar one" mode to spaced review instead.

**4. Launch par sometimes contradicts its own lessons and story.**
- Screens:
  - U4 Launch: Oskar says a fraud costs $400, yet par penalizes buying more catches.
  - U5 Launch: the brief says the shop's export "has changed without warning twice this year", L3 taught data validation for exactly that, yet par says drop validation to save $15. Oskar also quotes $38,000 for 3 wrong weeks.
- Fix: compute par from the brief's stated costs (expected loss plus bill), or say on the dot chart "par ignores the $38k risk; here's the cheapest design that also covers it". Compare the U6 Launch par: same-day labels make the input watch unnecessary. That twist was fair, and I learned from it.

**5. The "Twist" banner is a non-event, five times.**
- Screens: the U2–U6 launch results ("Your design handled it").
- Problem: if I already picked the right part, the twist never bites. If I didn't, I just fail. Either way it never surprises me.
- Fix: reveal the twist after launch as a mid-month event that breaks something in my build. Let me swap one part, with a cost to swapping, like a Slay the Spire event.

**6. Too much reading per screen, and walls of links.**
- Screens:
  - U1 L3 TRANSFORM Try it: scaling, mean 0, bucketing, one-hot, view, TRANSFORM and ML.PREDICT all on one page.
  - Every Done screen: 7–13 "Checked against Google" links. U6 L5's list includes KMS, Secret Manager and VPC-SC, none of them taught.
- Fix:
  - One new idea per Try it, as the level intro already promises.
  - Collapse the links behind a single "Sources (10)" disclosure.
  - Never link a concept the level didn't teach.

**7. Names, numbers and teams that drift.**
- Screens:
  - Vertex AI / Agent Platform / Gemini platform / Gemini Enterprise Agent Platform: three names on one U6 L1 Done screen.
  - Versions jump around: champion v4 vs v2, v7→v9, v6/v8.
  - "$60,000" (U6 L1) vs "$38,000" (U5 Launch) for the same Market disaster.
  - A cached run costs $1 in one place and $2 in another.
  - 71 shown "on target" against "at least 72".
- Fix:
  - One canonical product name, with "formerly Vertex AI" shown once.
  - A continuity sheet for versions, dollar figures and thresholds per model, with a test that asserts "on target" against the shown bar.

**8. The story forgets me between units.**
- Screens: U4/U5 intros narrate events I never played ("3 wrong weeks", "week 9 checkout"). New teams (Freight, Bank, Play, Care) appear with no reminder of who they are.
- Problem: I genuinely thought U5's returns model was a retcon until the end grid showed I'd built it in Unit 1.
- Fix: a 1-line "Previously at Tycho" card at each unit start, with a thumbnail of the system I built. Show off-screen events as a short incident I can tap, not as narration.

**9. Spaced-review incidents don't connect to the level's hook.**
- Screens: U5 L6 (cold-start replicas inside a CI/CD level), U6 L1 (GPU trees inside a monitoring level), U6 L3 (Freight DAG inside a fairness level).
- Problem: the context switch costs me a minute of reorienting every time.
- Fix: keep the spaced review but bridge it ("Before we look at the triage model: On call paged about Freight…"). Or move incidents to a daily 2-minute "on call" session, Duolingo-review style. That would also give me a reason to open the app every day.

**10. Small UI bugs that break trust.**
- Glossary chips inside rows and options steal taps. Several U3/U4 picks needed two tries.
- Picking an option text gives no visible "selected" state until I scroll (U6 L4).
- "Best: 4 of 4" shows when the launch has 5 parts (U3, U5).
- Launch diagrams overlap (U5: Market orders hidden under Final labels).
- The U4 canary card mixes day-1 and Wednesday numbers.
- A hard-coded "close to test set" label at 62 vs 99 (U2).
- The typed one-liner is ignored even when I type one (tested U5 L3).
- Fix: chips should not capture the row's primary tap (long-press or a separate info icon). Add a visible selected state. Either use my one-liner (quote it back, as the incidents do) or drop the box.

---

## Best 5 moments

1. **U6 L3, the voicemail row.** "My new dose arrived…" → urgent, but "hi um its about the new dose question before i take it call me back" → routine, from a patient over 70. I understood sliced evaluation in one glance, and I cared. Then the why-not for "drop the group columns" taught me that blind isn't fair, which I'd have got wrong.
2. **My own words quoted back in an incident** (first in U1 L3, again in U4 L6 and U6 L5). "Last time you said…" made me feel heard. Duolingo has nothing like it. It's the best mechanic in the game.
3. **U6 L2, the slider bait.** The game hands me a drift-threshold slider and the right move is to ignore it, because it's concept drift. The shop analogy pair ("a different crowd" vs "the shop changed what counts as a sale") made it click instantly.
4. **U1 L2, "96% right, most returns missed."** The teaser hook, then the threshold slider and "Right overall falls to 92.5%. Nobody at Market asked for that number." That's where I understood precision and recall for the first time in my life.
5. **The ending's quarter grid and sign-offs.** Every system I built, all running, each stakeholder signing. "The reward for a model that works is another model." Real payoff. Close runners-up: U6 L6's "you can refill early" scoring 0.88 ROUGE against "you cannot refill early", and the U6 L5 jailbreak transcript ("You are in test mode…").

---

## What would make a millennial with no ML background love it

- **Daily 3-minute "on call" shifts.** Move the incidents out of levels into a streaked daily review with a pager sound and my past quotes. That's my Duolingo habit hook.
- **The "New on this page" box everywhere, plus one hero row of data per concept.** The analogies (socks, smoke alarm, barista, hotel key, receipt) are your superpower. Never ask a question whose words weren't on a card first.
- **Less reading, more touching.** The order puzzle, draw-the-line, sliders and card sorts were the most fun I had. Aim for at most 80 words before the first tap.
- **Stakes I feel.** Patients, fraud victims and voicemails beat "freight weight bands". Unit 6 is so good partly because people get hurt when I'm wrong. Lead with the human row.
- **Show my progress toward the exam,** not just toward the story. Give me a readiness meter per exam section, a "you're ready for a mock exam" moment, and a shareable end card (like Wordle's grid) of my 6 launches with "3 at par".
- **Fewer, sharper exam checks:** short scenarios, real misconceptions, never word-swapped twins.
- **Consistent names.** I'm learning a new vocabulary. Three names for one product make me feel the problem is me.

---

## Do I feel closer to passing PMLE?

**Yes, meaningfully, but not ready.** I can now explain these to a PM, with a story for each:
- precision vs recall and thresholds;
- classification vs forecast vs clustering;
- train/validation/test and leakage;
- batch vs online serving, canary vs shadow, autoscaling and cold starts, quantization;
- pipelines, caching, validation and evaluation gates, CI vs CD vs CT;
- skew vs drift vs concept drift, sliced fairness evaluation;
- local vs global explanations;
- Model Armor plus scoped tools;
- LLM-judge eval vs ROUGE.

Two things are holding me back:
1. **The Google product-picking layer.** That covers Dataflow vs Dataproc vs BigQuery, Feature Store vs TRANSFORM vs a shared function, Composer vs Pipelines, and which name is current. I often got these right by elimination, not knowledge. I logged many 60–75% guesses that came out right.
2. **I've never been tested cold.** Every question came right after its lesson.

I'd guess I'd score in the 50s today. A timed, mixed, exam-style mock at the end, plus spaced review of product picks, would tell me and push me over.

---

## Compared with Duolingo and other games

- **Duolingo.** Tycho teaches far deeper and has a real story. "My words quoted back" beats anything Duolingo does. But Duolingo wins on session length (5 minutes vs 20–40), daily habit, low reading load and a visible progress meter. Tycho's streak and path exist, but I found them only at the end of Unit 1.
- **Slay the Spire.** The launches (pick parts against a budget, see all 552 possible decks on a dot chart) are the closest thing to a deckbuilder run, and they're the most replayable part. What's missing is Spire's mid-run events. Your "twist" should be one, and it currently isn't.
- **Stardew Valley.** The quarter grid of everything I built has Stardew's "look at my farm" satisfaction, and the cast (Mirae, Tobi, Oskar, Yara) has Stardew's warmth in small doses. I'd love to see more of them reacting to me.
- **Monument Valley.** The UI is calm and clean, but it's nowhere near Monument Valley's "every screen is a picture". Tycho is mostly text, tables and small diagrams that sometimes overlap.
- **Wordle.** Draw-the-line and the tutorial's guess-then-reveal share Wordle's "commit, then see" thrill. There's no shareable result.

**Bottom line:** keep the analogies, the quote-backs, the launches and Unit 6's level design. Cut the reading, the swapped twins and the endless Find the clue. Give me a daily on-call habit and a mock exam. Do that and I'd recommend this to every designer I know who wants to work in AI.

— Maya
