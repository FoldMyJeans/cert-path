# Research: how open learning games teach

Date: 2026-12-06. Read from public GitHub source and docs. Nothing was copied. These are notes on how each game works, in my own words.
"Look only" means the licence is AGPL, proprietary, missing, or not open for reuse. Ideas only, no code, text, art or levels.

## SQL Murder Mystery (NUKnightLab/sql-mysteries)
- **First 2 minutes:** A short crime story, then three known facts (murder, a date, a city). The first query is already typed in the box. You press run and see a real table.
- **Check:** The database file itself checks the answer. A trigger named check_solution fires when you insert a name. The answer is stored as hex, so it cannot be read in the source.
- **Hints:** One step only. A separate walkthrough page explains tables and keys, and the quiz widget in scripts/main.js has a "Show Explanations" button that reveals hidden notes.
- **Borrow:** Give the player known facts and a ready first run. In Tycho the first incident opens with a log line and a prebuilt pipeline, and the player only presses Run.
- **Licence:** MIT. Free to learn from.

## SQLNoir (hristo2612/SQLNoir)
- **First 2 minutes:** A case file with a story, then a list of three objectives. Tabs sit beside it for the brief, the SQL box, the schema, notes and submit.
- **Check:** src/app/api/check-solution/route.ts compares the typed name, trimmed and lowercased, with an answer kept on the server. It limits guesses to 30 a minute.
- **Hints:** None that work. A hints panel in CaseBrief.tsx is commented out. The three objectives act as breadcrumbs instead.
- **Borrow:** Show the job as numbered objectives that tick off one by one. In Tycho a launch brief lists three goals, such as "arrives in under a minute", and each lights up in the run.
- **Licence:** MIT for the code. Some cases sit behind a paywall, so do not reuse case content.

## Oh My Git! (git-learning-game/oh-my-git)
- **First 2 minutes:** A story about a time machine. Level one gives you one card and one instruction: drag the card up. A small companion appears on success. Typing commands is introduced a level later, and is optional.
- **Check:** Each level file has a [win] block of plain shell lines with a comment above each. scenes/level.gd, function check_win, runs every line against the real repo and returns yes or no per comment.
- **Hints:** No ladder found. A [cli] note names the exact command for those who want it, and there is no penalty for skipping it.
- **Borrow:** The win list is written as plain sentences and each one is checked against real state. In Tycho each level shows "done when" lines that tick live as data moves through the cloud.
- **Licence:** Blue Oak Model 1.0.0, a permissive licence. Free to learn from.

## Learn Git Branching (pcottle/learnGitBranching)
- **First 2 minutes:** Four steps. A text pane explains one idea. A demo pane has a button that runs the command for you. A message says "now you try". Then a goal picture sits in a small window. Level one needs two commits.
- **Check:** The player's repo picture is compared with the goal picture. See src/js/graph/treeCompare.js, called from src/js/level/index.js. Any route to the same picture passes.
- **Hints:** A ladder of three. First the goal window, then a typed "hint" command with one sentence, then "show solution". Before you have solved a level, show solution asks you to confirm.
- **Borrow:** The ladder of goal, hint, solution with a confirm step. A solved level also records whether you beat the shortest route. In Tycho a stuck player sees the target diagram, then one sentence, then the answer, and that level returns sooner for review.
- **Licence:** MIT. Free to learn from.

## Elevator Saga (magwo/elevatorsaga)
- **First 2 minutes:** Working code is already in the editor. Press Apply and the world starts. One goal line sits above it, and live numbers sit beside it: people moved, time, longest wait.
- **Check:** challenges.js. Each goal has an evaluate function that returns null while the run is undecided, then true or false. The game stops the run the moment the result is certain.
- **Hints:** None built in. A documentation page is linked under the editor. Difficulty rises through numbers: more floors, more people, tighter limits.
- **Borrow:** A three state result: still running, passed, failed. In Tycho a goal can fail early, say a backlog that cannot drain, so the player is not made to watch a lost run to the end.
- **Licence:** MIT. Free to learn from.

## Untrusted (AlexNisnevich/untrusted)
- **First 2 minutes:** A friendly note from a helper opens the file as a code comment. It says which lines are locked (shown red) and the task: make a gap in a wall. Only the editable block can be changed.
- **Check:** Two layers. scripts/validate.js bans risky words and cuts runs off after two seconds. Then each level's own validateLevel function checks the rules, such as "no walls removed".
- **Hints:** None found beyond the story comments and a reference panel. Each level lists the new commands it introduces and the panel adds them.
- **Borrow:** Lock everything except the broken part. In Tycho a pipeline arrives mostly built, with greyed pieces, and the player may only change the one slot at fault. The parts bin gains one new part per level.
- **Licence:** Dual. Code and music are CC BY NC SA 3.0, or a separate commercial licence by request. Look only.

## Flexbox Froggy (thomaspark/flexboxfroggy)
- **First 2 minutes:** One sentence welcome naming the task: move the frog to the lily pad. The code box is prefilled with the first and last lines, so you type only the middle. The result updates half a second after each keystroke.
- **Check:** js/game.js, function compare. It checks where each frog and each lily pad sit on screen. It never reads the typed text, so every correct answer passes.
- **Hints:** No ladder. The key words in the instructions are clickable and open a short plain tooltip. A difficulty switch can hide the prefilled lines.
- **Borrow:** Check the outcome, not the wording, and let any term be tapped for a one line meaning. In Tycho every service name in a scenario is tappable for a plain definition with a tiny example.
- **Licence:** MIT. Free to learn from.

## Exercism (exercism org: docs, website, tracks)
- **First 2 minutes:** An exercise has a short brief and tests you run. The first reply comes from automatic tools, with a human mentor optional after that.
- **Check:** A test runner gets the exercise name and the solution, and writes a results.json with pass, fail or error plus a message for each test. An analyzer then adds written comments.
- **Hints:** Feedback grows in weight. Tests first, then analyzer comments, then a human. A representer boils each solution down to its approach, so one written comment serves everyone who took that approach.
- **Borrow:** Tag each wrong answer with a named misconception and write one reply per misconception. Their comment rules also fit Tycho: give the advice first, then the reason, and skip words like "just" and "simply".
- **Licence:** Website is AGPL, look only. The docs repo has no licence, look only. Track repos checked are MIT. I read the docs repo only.

## CodeCombat (codecombat/codecombat)
- **First 2 minutes:** I cannot confirm this from the repo. The code is MIT but the levels are not open source (LICENSE-LEVELS.md), so the first levels are not in it. The code does show a goals panel, a run button and an intro hint.
- **Check:** app/lib/world/GoalManager.coffee. Goals are data: kill these things, reach this place, collect these items. Each can be marked optional, and "howMany" sets how many count.
- **Hints:** app/views/play/level/HintsState.coffee. Hints are an ordered list with the Intro first, shown with a Next button. HintsView.coffee counts a hint as used only after 10 seconds of viewing. Plain error notes appear beside the code.
- **Borrow:** Optional goals and a hint that counts as used only after the player really reads it. In Tycho "cheaper than the budget" is an optional goal. Only a hint that was open for 10 seconds feeds the review scheduler.
- **Licence:** MIT for code, CC BY for art and music. Levels are not open, so level designs are look only.

## Top 5 for Tycho
Ranked by how much each would help a player who knows nothing about data.

1. **Tap any term for a plain meaning (Flexbox Froggy).** A beginner stalls on unknown words first. Every service and data word in a scenario opens a one line definition with a tiny example. Also check the outcome, never the wording.
2. **Plain "done when" checklist, ticked live (Oh My Git).** The player always knows what finished looks like, and level one asks for only one move.
3. **Goal, hint, answer ladder with a confirm step (Learn Git Branching).** A stuck beginner gets three gentle steps, and the answer is never a dead end.
4. **Lock everything except the broken piece (Untrusted).** A blank canvas scares a beginner. A nearly built pipeline with one open slot makes the first fix small.
5. **One written reply per named misconception (Exercism).** Each wrong answer gets a short, kind, specific reply that gives the advice first and the reason second.
