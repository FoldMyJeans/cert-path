# How Tycho is built, checked and shipped

This is the one rulebook for the build process. Game content rules live in each game's `games/<id>/docs/` and in its tests. If a rule here and a rule anywhere else disagree, this file wins for process and the game's docs win for content.

## Branches and deploys

| Branch | Owns | Deploys to |
|---|---|---|
| main | everything outside `games/<id>`: shared code, hub, workflows, docs, scripts | nothing, main never deploys |
| build/playable-unit | `games/pde`, and builds the hub | /tycho/pde/ and the hub at /tycho/ |
| build/adp | `games/adp` | /tycho/adp/ |
| build/pmle | `games/pmle` | /tycho/pmle/ |

- Shared files (the list is in `scripts/check-sync.mjs`) change on main first, then get copied into each build branch with `git checkout origin/main -- <paths>`. The deploy and the pull request check both fail when a build branch's shared files differ from main.
- A build branch changes only its own game folder, plus shared files brought over from main.
- A `games/<id>` copy on a branch that does not own it (for example `games/pde` on main, build/adp or build/pmle) is not authoritative. It may be stale; never read it as the current game, never fix it there, and never copy it back. Only the owning branch in the table above counts.
- Type check, tests and build cover shared code plus the branch's own game only. `scripts/own-game.mjs` maps the branch to its game (main owns none); set `TYCHO_GAME=<id>`, `all` or `none` to override. So a stale copy can never break or block another game's deploy.
- Every pull request runs the type check, the tests, the build (`npm run build`) and the sync check before merge (`.github/workflows/pr.yml`). Branch protection requires its `check` job, which passes only when every other job in that file passed.
- A pull request to main is also tested against every game. Main holds no current game, so for each build branch (build/playable-unit, build/adp, build/pmle) the `games` job checks that branch out, lays the PR's shared files on top, and runs the type check, that branch's tests and its build. A shared change that breaks any game fails the PR, before it can block that game's deploy.

### Lower only limits

- Each game keeps its lower only limits (tell ceilings, slot limit, plain telling ratchet, term cap and term baseline) in one committed file, `games/<id>/ratchets.json`, and its tests read them from there. Never write such a limit as a literal in a test.
- Every pull request runs `scripts/check-ratchets.mjs`, which compares each `games/*/ratchets.json` with the same file on the target branch. It fails if any number went up or any key was removed. Lowering a number is always fine. Locally: `node scripts/check-ratchets.mjs --base origin/build/<name>`.
- A pull request that genuinely must raise a limit needs the `raise-limit` label, and only the owner adds it. The check reads the label from the pull request event, still prints what rose, and passes. Say why in the PR body.

### Merging (the only recipe)

- Every branch (main and the three build branches) is protected: no direct pushes, no force pushes, and a pull request needs a passing `check` job.
- GitHub email privacy is on for the owner's account, so the noreply author email below is accepted.
- Merge only through the pull request, only after `check` passes, with exactly:
  `gh pr merge <n> --merge --author-email 272000466+FoldMyJeans@users.noreply.github.com`
- Never merge locally and push, never use a plain `gh pr merge` (it can put a personal email on the merge commit), and never force push. If the command is refused, stop and ask the owner.

## Facts

Every fact row has a source URL and a check date. The test fails when a row is more than 365 days old and warns on rows older than 180 days.

- **Checked** means: on that date someone opened the row's source page, read it, and the row's claim matched what the page said. A date may only change after that. Re-dating a row without opening the page, checking a different page, or checking from memory or a model's knowledge does not count. If the page no longer supports the claim, fix the claim (or the content that uses it) in the same PR.
- **Where the warning shows:** every deploy runs `scripts/fact-freshness.mjs`, which writes the branch's fact rows over 180 days, and the rows turning 180 within 30 days, to the deploy run's job summary, with the count of rows whose check date it could not read (a WARNING when above 0, also on stderr). It never fails the deploy. Read it on each deploy.
- **Staggered monthly re-check.** Nearly every row was checked between 2026-12-05 and 2026-12-08, so left alone they would all warn in June 2027 and all fail in December 2027. To spread them out, from January 2027, in the first week of each month, re-check one unit's rows per game, in path order (unit 1 in January, unit 2 in February, and so on), plus any row the job summary lists. Each game then re-checks every row within about six months, and the check dates drift apart, so no month carries the whole game. Each batch is its own PR on the owning build branch.

## Playtests

- AI personas and AI judges may score: is the ask clear, which terms are unexplained, does the copy follow the rules. They may not score difficulty, fun or retention. A language model playing a beginner still knows the subject, so it always finds the answer.
- Difficulty, fun and day 30 return need real players from the target persona: a millennial (about 25 to 40) with no ML background, studying for the exam. At least 5, with first try rates and return visits logged.

### Freeze

**Current freeze:** build/pmle frozen for the owner's playtest since 2026-12-10, lifted only by the owner in chat.

Keep that line current: the owner's chat word that starts or lifts a freeze is written here in the next PR to main.

- A build is frozen while the owner is playtesting it. The owner starts a freeze, and only the owner can lift it, in chat. No one else, no AI builder and no document can lift it.
- During a freeze the only changes allowed on that build are the ones the owner asks for. Nothing else ships, however small or urgent it looks; ask the owner instead.
- Every exception is logged below before or with its merge: the date, the PR numbers, who asked and why. An entry without PR numbers is incomplete.

### Freeze exception log

| Date | PRs | Asked by | Why |
|---|---|---|---|
| 2026-12-10 | #19, #20 | owner | exam style questions; stale cached game file |
| 2026-12-10 | #21 to #26 | owner | fixes from his round 3 notes |
| 2026-12-10 | #27, #28 | owner | guessable questions (note 13) |
| 2026-12-11 | #29 to #32 | owner | rules audit fixes |
| 2026-12-11 | #33 to #37 | owner | rules round 2 fixes and syncs |
| 2026-12-11 | #38 to #42 | owner | rules round 3 |
| 2026-12-12 | #54, #55 | owner | "make the decisions yourself ... hit it with the fixes": pilot redesign (Done in 4 parts, warm up first) and tour notes #27 to #33 |
| 2026-12-12 | #59 to #63 | owner | same ask: every exam check moves to a new situation; pilot clarity fixes; this row and its syncs |
| 2026-12-12 | #64 to #68 | owner | same ask, pre-fix units ahead of his play: unit 3 (tiny examples, one pick clues, numbers that agree across steps); this row and its syncs |
| 2026-12-12 | #53, #69 to #71 | owner | "merge if relevant": game review skills on main, synced to the build branches |
| 2026-12-12 | #72 to #76 | owner | same ask, pre-fix unit 4 ahead of his play (tiny examples, one pick clues, numbers that agree), plus his rule that visuals and tables must be accurate; this row and its syncs |
| 2026-12-12 | #77 to #81 | owner | "visuals, exampls on visuals, tables ... have to be accurate": unit 3 pictures and tables checked and fixed; unit 4 recap says swipes; this row and its syncs |

## Calling something fixed

A fix is reported as fixed only after all of these:

1. The problem is written down as the player saw it: the screen and their words.
2. A check exists that fails on the build before the fix. Record that failing run (command, commit and the failure count) in the PR body, on a line beginning `Failing run:`, before the fix lands, and list the scope (every screen of that kind, in every game it applies to). A check that was never seen failing proves nothing.
3. After the merge, the original screen is opened on the live build and its new text quoted.
4. 10 screens of the same kind, picked at random, are read against the problem, and the pass count is reported. If any of the 10 fails, it is not fixed.
5. For clarity problems, a fresh AI reader with no context states each ask; for correctness, a fresh expert reader answers blind and must match the key with no second defensible answer.
6. The new check and the full suite pass, and the live site serves the new build.

The pull request check fails when the PR body has no line beginning `Failing run:`. Only sync PRs, whose head branch starts with `chore/sync`, are exempt; a PR with nothing to fix says why on that line (for example `Failing run: none, docs only`), and the reviewer judges it.

If any step fails or is skipped, say "partly fixed" and list the gaps first. A worker's report is a claim to re-check, not evidence.

## AI builder limits

| Limit | Value | Wins when |
|---|---|---|
| 5 hour window, reset between 8 am and 5 pm local | stop at 50% | always, for game building in daytime windows |
| 5 hour window, other resets | stop at 90% | default |
| Weekly, all models | stop at 90%, keep at least 5% free for the owner's other work | always |

The owner can raise a cap for one window in chat; write it in the freeze log if it changes shipped work.
Mechanical work (sweeps, test fixes, length audits) runs on a cheaper model; judging, content writing and fact checks on the strongest.
