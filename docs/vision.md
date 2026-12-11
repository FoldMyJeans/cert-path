# Vision

## The one rule
One path, one button. You pick a course, you see one winding path, you tap Continue. No map, no arenas, no boss menu, no separate review deck.

## Shape
- **Course**: one exam, for example Google Professional Data Engineer.
- **Unit**: one exam section. Has a short guidebook written for the game.
- **Level**: a few minutes around one new idea, taught through a live incident in Tycho's cloud and checked with exam style cases. Reviews that are due (FSRS scheduling, hidden from the learner) come back as incidents. The exact screens of a level differ per game and are set in `games/<id>/docs/design.md`.
- **Unit end, the launch**: assemble the unit's architecture, scored on cost and speed, more than one valid answer.

## The twist
The path builds a fictional company's cloud. A live architecture diagram grows beside the path, one piece per level. Due reviews come back as incidents in that cloud ("the Bigtable table is hotspotting"), fixed by recalling the idea.

## Exercise types
Flip card, find the clue, drop a service into a pipeline slot, match old name to current name, sort (for example by latency), odd one out. Checks are written like the real exam: a short case, one goal sentence that says what to achieve ("You need ..."), then a short ask ("What should you do?"), with three or four options. Every case is original; copying text from an exam or a practice site is never allowed.

## No punishment
No hearts, no energy, no play limits. Streaks with freezes. A wrong answer comes back later.

## Look
The visual system is in `docs/design-system.md`. A Google course should feel close to Google without logos, product names in the game title, or anything that passes as the vendor's own product. Every screen that could be shared shows the unofficial line.

## Content rules
All content is written for this repo. Never copy practice-site questions, real exam content, course quiz text or vendor course material. Current product names first, the old name in brackets.

## Stack
React and TypeScript, built with Vite, one build per game (`vite.config.ts`). Content is TypeScript data files in `games/<id>/src/content`, checked by Vitest tests. ts-fsrs schedules reviews. The cloud diagram is the game's own React code. No confetti library: the build moment is the reward (see docs/motion.md). Progress is saved in the browser, with optional cloud save (`docs/cloud-save.md`). Each game deploys to GitHub Pages from its own build branch (`docs/process.md`).

## Borrowed ideas
- Learn Git Branching: every level is a data file, one engine runs them all.
- freeCodeCamp: path order kept apart from content.
- react-duolingo: the winding path UI.
- Quantum Country: recall prompts woven into the story.
- Look only, never copy: LibreLingo (AGPL), roadmap.sh (proprietary), tldraw (needs a production licence).

## Ideas queued from the review council
- **Launch scoring against every valid design**: work out all valid designs for a unit offline, score cost and latency, then show "cheaper than 82% of possible designs". No server needed.
- **Wrong answers shown, not told**: a wrong writer replays the restart and the duplicate row appears.
- **Exam date**: designed in round 8, see docs/design-system.md. The scheduler does not change; a date adds a pace check and a final review.
- **Share card**: designed in round 7, see docs/design-system.md.
- **First 60 seconds**: "Fix Tycho's first outage" before any course picker. No sign up.
- **Name**: Tycho, chosen 2026-12-06. Tycho Brahe collected the best sky data of his age; Kepler found the pattern in it. The player is Kepler. "cert path" was the working name.
