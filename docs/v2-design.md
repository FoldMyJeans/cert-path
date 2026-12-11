# Design v2 (2026-12-05): what the research changed

Sources: ten research passes. Notes stay in the session scratchpad; each claim below names its source so it can be checked.
- Three game design skill repos: gamestack (MIT), Claude-Code-Game-Studios (MIT) and claude-game-design-suite (no licence, ideas only).
- The canon: Schell, Koster, Hodent, Make It Stick, Sweller, Kapur, Matuschak, self-determination theory and Duolingo research.
- Teardowns: Zachtronics, Human Resource Machine, Mini Metro, Factorio, shapez, Brilliant, Duolingo, Obra Dinn and Papers, Please.
- Learner data for young adult learners.
- Edtech buyers.
- Prior art: vendor games, indie games and adjacent wins such as TryHackMe and Boot.dev.

## The bet in one line
The real job of a data engineer, at game scale: read what the business needs, build the system, watch it run, and get scored by rules against every valid design. No other product combines these: one persistent company, open design scored by rules, recall as incidents, and seats. Every ingredient exists somewhere separately (prior-art research).

## Pillars (each can say no)
1. **Decide like the architect.** Every graded moment is a real design decision with a consequence. Test: could a player pass by matching keywords? If yes, cut it.
2. **The system is the feedback.** You find problems by watching the simulation: backlog, duplicates, lag, the bill. Test: does the diagram show the failure before the text explains it?
3. **Honest and exact.** Every fact has a source, every number has a target, nothing says "you will pass". Test: can each claim be traced to a facts table row with a URL?
4. **Five to eight minutes, then stop.** A level ends on its peak. Test: is a level under 8 minutes for a first-time player?

## Loops
- **Core (seconds):** place a part, watch packets react, read the bill.
- **Level (5 to 8 min):** incident (recall), try it then see it (new idea), find the clue, done.
- **Unit (3 to 6 levels):** levels, then Launch: build from blank against four checks; the strip of every valid design invites Improve.
- **Course (weeks):** Tycho's cloud grows; finished Launches stay live and later incidents happen inside them (Factorio carry-over).

## Level beats, revised
1. **Incident (recall).** Auto-graded whenever the answer is a pick, a placement or a tap. Self grade only for free recall, after the player commits. One tap "sure / not sure" before the reveal (hypercorrection; feeds FSRS). Several surface variants per idea around one short deciding constraint, so wording cannot be memorised (Matuschak).
2. **Try it, then see it (new idea).** The ask comes first and the player makes one graded attempt (Brilliant, Kapur). The simulation plays the attempt: a wrong part shows its consequence in the system. Then the right part and why it beats the runner up (feedback with the correct answer is what helps; Pashler 2005). Then the player places it, ungraded. An experienced player can skip the explanation; nothing is mandatory to watch (expertise reversal).
3. **Find the clue.** Tap the phrase, then say whose concern it is: Dana (fast), Priya (cost), Theo (access) or the job itself. Answers are confirmed as a set, not one by one, with taps capped at 3 (Obra Dinn, Papers, Please). A wrong phrase explains why it does not decide the design.
4. **Done.** One line per idea, the part added to Tycho's cloud, and Continue.

## Launch, revised
- The four checks stay: works, fast enough, cheapest that works, least access. Each check has an owner: Dana fast, Priya cost, Theo access.
- The run shows load ramping, so a slow part backs up before the check fails (Mini Metro).
- The result is a chart of every valid design, monthly bill against delay, yours ringed (Zachtronics histograms). Score the first launch; Improve reopens the canvas for the record.
- Solver test in code: every buildable design is enumerated, the valid count matches, and greedy bots (always cheapest, always most managed, least access everywhere, random) never pass all four on the same brief.

## Motivation rules
- Streak counts showing up, never correctness. Freezes, repair, a weekly goal option. A broken streak is never shown as a loss (Silverman and Barasch 2023; Duolingo).
- No global leaderboards. Compare with your own past and with every valid design.
- No rewards for attendance beyond the streak. Feedback is about competence (Deci, Koestner and Ryan 1999).
- "Why this is back" in one line on every incident. Plus "practise a topic" for autonomy.

## Audience and devices
- The player: a millennial (about 25 to 40) with no ML background, studying for the exam. Career-driven, laptop for serious study, phone for short sessions, evenings.
- Desktop first for building. The phone is a full companion: incidents, find the clue, streak and progress, plus a hand-off to the laptop for Launch. The first visit works on a phone, because links come from LinkedIn and TikTok.
- Tone: adult and premium. Real-looking artefacts (logs, bills, schemas), restrained type, dry humour from the cast about work, never about the learner. Nothing that reads AI-generated.
- Seats (engineer, analyst or PM, manager): chosen at onboarding as a career goal. v1 uses the seat for framing and the share card; seat-specific levels come later. The engineer seat is the depth.

## Content quality gates (before any level ships)
- A facts table: one row per service behaviour, with a source URL and the date checked. Every option and every explanation cites a row.
- Every wrong option is the right answer somewhere in the course. Nothing is dead weight, and no service is always right.
- Answer keys freeze once shipped (changing one corrupts FSRS history). A rename patches the label, not the key.
- No exam questions, no braindump content, no Google marks in names. "Unofficial, not affiliated" on every screen that could be shared.

## Scorecard (the stopping rule)
Two bars. I can verify the first one. The second needs real players and is the honest final gate.

**A. Design and build bar (checked by councils and tests before the owner plays):**
1. A first-time player understands the goal of every screen within 5 seconds (persona council, silent read).
2. Every graded moment passes the "keyword match" test (pillar 1), and the solver and bot tests pass.
3. Every fact traces to a source. An accuracy council finds zero wrong facts.
4. Every level is under 8 minutes for a new player, and the first incident is playable in under 2 minutes with no sign-up.
5. The diagram shows each failure (backlog, duplicate, lag, cost, access) before the text says it.
6. WCAG 2.2 AA: keyboard play, screen reader announcements, reduced motion, contrast.
7. It works at 1440, 1024 and on a phone for incidents and find the clue.
8. A council of 3 personas (non-technical 22 year old, career switcher 27, junior engineer 25) would recommend it to a friend, with reasons in their own words.
9. Councils on Fable 5.2 and Opus 5.5 each name it "better than anything in this space we reviewed" with specifics, and no unresolved critical findings.

**B. Market bar (needs real players; from the buyer research, thresholds are proposals):**
| Path | Bar |
|---|---|
| Independent plus paid extras (Boot.dev model) | 5,000 MAU, D1 35% / D7 18% / D30 8%, 30% of unit starters finish its Launch, 2 to 5% paying |
| Partner course (through Google, the way DeepLearning.AI partners) | 10,000 MAU, D30 10%, 200+ reported exam results, pre and post gain on one unit |
| Licence to a platform | 50,000 MAU, D30 12%, controlled study effect size 0.3+, embeddable engine |

## Open decisions for the owner
- **Narrow first or wide?** Adjacent winners started narrow (TryHackMe: security, Boot.dev: backend). "Everyone, including non-technical" matches none of them. Suggestion: launch as "the data engineer path", with the non-technical entry as its first unit, and add seats after the numbers.
- **Who pays, and when?** Free-with-a-sponsor projects died (Grasshopper, CyberStart, Exercism). The survivors charge for interactivity (Boot.dev about 3% paying). Free and open is still possible, but the money model needs a decision before launch.
- **Licence:** a commercial deal later needs a contributor agreement from the first outside contribution. Ask a lawyer.
