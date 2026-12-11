---
name: game-design
description: Design or review any Tycho screen, level, Launch, incident or content item against the game's pillars and the research behind them. Use before designing a new level or screen, when reviewing a board or a build, when writing level content, and before calling anything done.
---

# Tycho game design

The decisions and their sources live in `docs/v2-design.md`. Visual rules live in `docs/design-system.md`, and motion rules in `docs/motion.md`. This skill is how to apply them.

## Before designing anything
1. Write the level or screen proposition in one sentence. If it needs two sentences, the scope is too big.
2. Name the one new idea. Teach it in four beats spread over the course: introduce (in the level), test (in the level), combine (in a later incident), twist (in the Launch).
3. Name its runner up: the most tempting wrong answer. If none exists, the item teaches nothing. Every wrong option must be the right answer somewhere else in the course.
4. Name the facts table rows it relies on. A row needs a source URL and the date checked; if there is none, do not write the item.

## Review lenses (ask every one, answer in writing)
**Learning**
- Does the player commit to an answer before seeing it?
- After a miss, is the right answer shown with why it beats the runner up?
- Could the player answer from the wording alone? If so, add surface variants.
- Could an experienced player skip what they already know?
- Does this item make the player tell apart services that are easily confused?

**Game**
- Is there a real choice, one where no option wins every check (Schell: meaningful choice, triangularity)?
- Does the system show the failure before the text explains it (backlog, duplicates, lag, bill, access)?
- Would the action still feel good with the reward removed?
- Is the player still learning a pattern here, or just repeating one they have mastered (Koster)?
- Does the level end on its peak?

**Balance and integrity**
- Run the bots: random, always cheapest, always most managed, least access everywhere, copy last unit. None may pass all four Launch checks on the same brief.
- Tapping every word, adding every service and guessing must not pay off.
- Is any service right in most briefs? Is any option never tempting?

**Player**
- Does a first-time player know the goal of the screen within 5 seconds?
- Does the player need to remember the interface state from an earlier screen?
- Is anything a reward for showing up instead of feedback on competence? (The streak is the one exception.)
- Is anything loss-framed, guilt-tripping, childish or cute for its own sake? Tone stays adult, dry and kind.

**Honesty**
- Is every claim traceable to a facts row? Does every number name its target or source?
- Is "On pace", "Pass" or a score ever readable as "you will pass the exam"?
- Is "Unofficial, not affiliated" shown wherever a screen could be shared?

## Verdicts
Answer each lens with PASS, FAIL (with a fix) or NOT ASSESSED. NOT ASSESSED is never a pass. The strictest verdict wins. Review in a fresh context set up to find faults, never in the one that wrote the design, and keep reviewers apart before merging their findings.

## Content format (one idea)
- `id`, `idea` (one line), `runnerUp`, `facts` (row ids)
- `incidents`: 3 or more surface variants, each with the deciding constraint in under 25 words
- `attempt`: the ask, the options (each with its consequence in the system), the correct option, and why it beats the runner up
- `clue`: a scenario under 70 words, the deciding phrases with their owner (job, Dana, Priya or Theo), and 2 or more decoy phrases, each with why it does not decide

## Playtest protocol
- What AI can judge (same rule as `docs/process.md`, which wins): AI personas and AI judges may score whether the ask is clear, which terms are unexplained, and whether the copy follows the rules. They may not score difficulty, fun or retention, and their verdict never closes those questions: a model playing a beginner still knows the subject, so it always finds the answer. Difficulty, fun and day 30 return need at least 5 real players from the target persona (a millennial, about 25 to 40, with no ML background, studying for the exam), with first try rates and return visits logged.
- The steps below are for real players. An AI persona run may follow them only for the clarity questions above.
- Each test card states a hypothesis, how it will be measured, and what it does NOT test.
- Stay silent. Log every question a tester asks as a design failure.
- Debrief on what testers did, not what they liked: a 1 to 5 rating, then why.
- Act on a pattern seen in 3 or more of 5 testers. A wrong fact is always critical.
