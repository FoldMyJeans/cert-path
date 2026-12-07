# Tycho PDE: the pitch

Unofficial study game for the Google Cloud Professional Data Engineer exam. Not affiliated with Google.

## In one line
You run the data of a company that cannot read its own data, and every exam idea is a fix you make in a live system that shows what your choice does before anyone explains it.

## Who it is for
- People aged 18 to 35 moving into data engineering, many starting with no data background at all.
- Analysts and software engineers who want the certificate and have no time for 40 hours of video.
- Later: training providers and employers who need a cohort to reach the certificate.

## What is different

| | What you do | Teaches judgement between services | Hands-on console | Spaced recall | Covers the PDE exam |
|---|---|---|---|---|---|
| **Tycho PDE** | Fix incidents and build pipelines in a simulated company; every design is ranked against every design that could work | Yes: every item has a runner up that is right somewhere else, and each launch scores four competing concerns | No | Yes, hidden FSRS scheduling | All five sections; known gaps listed in coverage.md |
| Duolingo style quiz apps | Short multiple choice drills | Rarely | No | Yes | No GCP data engineering track |
| Brilliant | Interactive concept puzzles | In maths and CS concepts | No | Light | No |
| Google Skills (formerly Skills Boost) | Official videos, quizzes and labs | Some, in courses | Yes | No | Yes, the official path |
| AWS Cloud Quest | 3D role play game with real AWS labs | Some | Yes | No | AWS only |
| AWS SimuLearn | Simulated customer conversations, then labs | Yes, framed as consulting | Yes | No | AWS only |
| Practice exam banks | Timed question sets | Indirectly | No | No | Yes, as questions |

The gap Tycho fills: the exam rewards picking the right service under a constraint (cheapest that meets the deadline, least access that still runs). Labs teach clicking; quizzes teach recognising wording. Tycho trains the trade off itself, and checks it with a design space solver instead of an answer key: "2 of 144 designs pass all four checks, and one costs least" is a fact the game computes.

What it does not do: no real console, no typed SQL or IAM bindings. A player who finishes has practised design judgement, not operations. Labs (Google Skills) remain the complement.

What a manager or trainer can read: every player has a record page ("Your record", on the Path and the ending), built only from the game's own log of play. It shows first-run accuracy per exam guide section (the answer given before the consequence was shown; replays do not count), clue points, first-launch scores and par per unit, change orders passed, recall accuracy on ideas that came back days later, and how often the player's "Sure" was right. It copies as text and prints to PDF. It says plainly what it is: recorded in the player's browser, a measure of design judgement, not a certificate, unofficial.

## Why it should work (logic model)

| Design choice | Mechanism | Evidence |
|---|---|---|
| Try it before being told; the system shows the consequence | Productive failure prepares the learner to understand the explanation | Kapur 2016, Educational Psychologist 51(2), doi:10.1080/00461520.2016.1155457; Schwartz and Bransford 1998, Cognition and Instruction 16(4), doi:10.1207/s1532690xci1604_4 |
| The right answer and why it beats the runner up, after every miss | Feedback with the correct answer drives learning; feedback without it does little | Pashler et al. 2005, JEP: Learning, Memory, and Cognition 31(1), doi:10.1037/0278-7393.31.1.3 |
| Ideas return as incidents in new wording | Retrieval practice beats rereading for delayed retention | Roediger and Karpicke 2006, Psychological Science 17(3), doi:10.1111/j.1467-9280.2006.01693.x |
| Spaced by FSRS, hidden from the player | Spacing beats massing; FSRS schedules each idea near the edge of forgetting | Cepeda et al. 2006, Psychological Bulletin 132(3), doi:10.1037/0033-2909.132.3.354; Ye, Su and Cao 2022, KDD, doi:10.1145/3534678.3539081 |
| Sure or not sure before the reveal | Confident errors, once corrected, are corrected best | Butterfield and Metcalfe 2001, JEP: LMC 27(6), doi:10.1037/0278-7393.27.6.1491 |
| Incidents from earlier units mixed into later levels | Interleaving trains choosing the method, not only using it | Rohrer and Taylor 2007, Instructional Science 35, doi:10.1007/s11251-007-9015-8 |
| Say why the fix worked before reading the idea | Self explanation improves understanding | Chi et al. 1994, Cognitive Science 18(3), doi:10.1207/s15516709cog1803_3 |
| "I know the basics, skip"; nothing must be watched | Guidance that helps novices slows experts | Kalyuga et al. 2003, Educational Psychologist 38(1), doi:10.1207/S15326985EP3801_4 |
| A story with stakes and an ending | Serious games beat conventional instruction when they carry the content, and narrative alone does not | Wouters et al. 2013, Journal of Educational Psychology 105(2), doi:10.1037/a0031311 |

Inputs: 20 ideas, 5 launches, about 100 incident variants, a facts table where every claim has a source URL and a check date. Outputs per player: first run accuracy, clue precision, launch first try and par, recall at due. Outcome we claim only after the evaluation below: higher delayed retention and transfer to new scenarios than time matched study.

## Evaluation plan

No learner data exists yet. Every learning claim above is a hypothesis about this game until this runs.

1. **Pilot (5 players, think aloud).** Silent observation, every question logged as a design failure (protocol in the game design skill). Pass: no tester stuck for more than a minute, 4 of 5 finish the Ingest launch.
2. **Controlled study (about 40 adults new to GCP data).** Random split: 3 hours of Tycho or 3 hours of the matching Google Skills course content. Pre test, immediate post test, and a delayed test two weeks later. Tests are written by someone who has not seen the game: half recall items, half new scenarios that need a service choice under a constraint (transfer). Primary measure: delayed transfer score. Secondary: retention, time on task, completion, confidence calibration.
3. **Field signal.** Opt in export of the local event log (already recorded in the save: level results, incident answers, launches) and a voluntary "did you pass" follow up. Reported as self selected, never as a pass rate.

What would change the design: if transfer does not beat the control, the launches get more weight and the levels less; if retention does not, the scheduler and incident variants are the suspects.

## Path to revenue
- **Free:** the full PDE game, in the browser, no account. This is the funnel and the proof.
- **Paid, for teams:** a cohort edition for training providers and employers: assign units, see who is stuck on which idea, export progress. Priced per seat per cohort.
- **More games:** the same engine and format for the next certificates (the Associate Data Practitioner game is in this repository).
- Today the code is all rights reserved, so these options stay open.

## Honest limits
- No real players yet; the judging so far is expert and simulated play.
- Prices in launches come from the game's price model, scaled for Tycho; their order is right, the dollar amounts are not quotes.
- Unofficial, not affiliated with Google. Never uses exam or practice site content.
