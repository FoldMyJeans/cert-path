---
name: player-review
description: Review a playable Tycho build as a first time player would meet it, using game industry rubrics for UX, first time experience and feel. Use when auditing the live game, a new screen or a whole unit before calling it done, alongside the game-design skill.
---

# Player review

Rubrics in `references/` come from gstack-game (MIT, see `references/LICENSE-gstack-game.txt`). Only the rubrics were taken; their tooling, telemetry and question flow were not.

## Tycho rules come first

- `docs/process.md` wins over anything here. An AI reviewer may score clarity, unexplained terms and copy rules. It may not score difficulty, fun or retention; mark those "needs real players".
- Review the live build (https://foldmyjeans.github.io/tycho/), not a game copy on a branch that does not own it.
- A frozen build is read only: report findings, change nothing.

## Passes

1. **UX** (`game-ux-review-scoring.md`): hierarchy, clarity, information density, where do I start. Score each screen type, cite the screen and the exact text.
2. **First time walk** (`player-experience-walkthrough-phases.md`, `player-experience-personas.md`): walk the first 5 minutes as the Casual Newcomer, adapted to the Tycho persona (25 to 40, no ML background, studying for the exam). Log every moment the next action or a term is unclear.
3. **Feel** (`feel-pass-scoring.md`, `feel-pass-feedback-chains.md`): for answer, miss, build and launch moments, list the feedback chain (input, response, consequence) and any dead time. Pair with the `game-feel` skill for fixes; keep `docs/motion.md` limits.
4. Read each file's `*-gotchas.md` before scoring.

## Output

One finding per line: screen, what the player sees, rubric item, severity (blocker, major, minor), suggested fix. Separate the "needs real players" items.
