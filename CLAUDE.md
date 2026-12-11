# Tycho, rules for AI builders

Read before changing anything.

- Process rules (branches, deploys, sync, playtests, freeze, when to say "fixed", usage limits): `docs/process.md`. That file wins for process.
- Vision and exercise rules: `docs/vision.md`. Judging and the stopping rule: `docs/rubric.md`.
- Each game's content rules: `games/<id>/docs/design.md` and `voice.md`, enforced by `games/<id>/src/engine/*.test.ts`. A countable rule belongs in a test, not only in a doc.
- Change shared files on main first, then copy them into the build branches. Never edit shared files on a build branch.
- Never change a level, idea, option or answer id. Saves depend on them (`games/<id>/docs/save-compat.md` where it exists).
- 2026 Google Cloud names: "Agent Platform (formerly Vertex AI)" on first use per unit, and the same pattern for other renamed products.
- Original content only. Never copy exam or practice-site text.
- No `Co-Authored-By` trailer and no "Generated with" line in commits or PRs. Merge with the noreply author email (see `docs/process.md`).
- The repo is public, all rights reserved. Keep personal names and emails out of committed files.
