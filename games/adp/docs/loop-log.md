# ADP loop log

The Associate Data Practitioner game, built from scratch and improved loop by loop until it meets `docs/rubric.md`: every judge scores every one of the 10 dimensions 9 or more in two full judging rounds in a row, with no open critical finding and v2-design scorecard A passing.

Live: https://foldmyjeans.github.io/tycho/adp/ (branch `build/adp`). Playtest artifact: slug `f4fcaebd-c2a6-406c-9790-6b6437e4b27f` (https://claude.ai/artifact/XFcssKT6ytqMYvtpM6a1hx), published loop 0.

## Next three loops (paused 2026-12-08 during loop 49, at Reza's word: focus on the ML game)
1. Judging round 2: rerun from the start. Both judges were stopped mid play again; no reports. The brief (judging-adp/round2-brief.md in the session notes) is rewritten in the ML game's style and adds 11, exam readiness. Rebuild dist first (`npm run build:adp`), serve it on the frozen preview, port 5183.
2. Finish loop 49: exam length cases. The groundwork is in (the `exam` flag, gates, asked first in the practice check, a 50 question check at exam pace, case tables in the check). Still to do: one exam length case per idea, written by two writers (intake and board, night and window) from adp-exam-writer-brief.md in the session notes; then a mock test that exam cases come first, a review, and a browser check.
3. Gaps to the ML game seen while porting: no leave guard on a level or the practice check (a 50 question check is lost on a stray hash change), the check does not survive a reload, no "Pick an answer first" nudge, no pick two cases.

All round 0 findings are in `docs/backlog.md`.

## Loops

### Loop 0: build (2026-12-06)
Design round: story and learning councils written (`council-story.md`, `council-learning.md` in the session notes); the game council stalled, so `docs/design.md` merges the two with my own level map. Engine copied from PDE and generalised to any number of owner checks (Ines right, Gus on time, Nell simple, Bea cheap, Kofi safe), with analyst artefacts (table, query, tile) drawn under each diagram. Tour "From a mess to an answer" written; four unit writers drafting units 1 to 4 in parallel.
Unit writers (Opus) drafted units 2 and 3 in full; units 1 and 4 writers hit the usage limit after writing their unit and facts files, so I finished them: unit 1 terms, both unit tests, and moved four terms ("job", "Knowledge Catalog", "role", "Editor") to the level where they are first used. Added the hearing day finale (`Finale.tsx`: one incident per place, the four-line hearing, Monday week 13) and the City Hall step on the path.

Played in the browser: home, the whole tour, level 1 (attempt, clue, done), the path and the unit 1 launch. Fixed what play found: the tour's SQL said `SELECT start_station` while grouping by hour and filtered on a column the table does not have (now three real columns: start station, end station, ride length); ride ids printed as "5,530"; the clue offered Kofi before he is met (now only the cast met so far); clue copy read "That is is the answer right"; home said October while the tour's month is November.

Tests: 132 pass (content gates for all four units, course-wide term order, coverage of all 11 objectives, launch pins: intake par $75 of 192 designs, board $70 of 120, night $17 of 117, window $47 of 432). Build green. Pushed a5fa5b9 to build/adp. Artifact published.

Round 0 judging started (game designer Opus, learning scientist Fable, visual designer Opus, accuracy panel Fable, novice player Haiku low).

### Loop 1: no names before meaning, and level 1 opens with recall (2026-12-06)
Weakest first: smoothness and learning. The tour's diagram showed every unbuilt part by name ("rides table", "Dashboard") before the tour had taught those words; unbuilt parts now read "Step 3, not built yet". Level 1 on tour day opened with no incident because the scheduler skips an idea learned the same day, so the design's "level 1 opens with recall of the tour" never happened; `tourRecall` now brings the tour idea back once, as level 1's incident, only on level 1 and only before it has been seen. Test added (133 pass). Played: skip the tour, level 1 opens on the dock battery incident.

### Loop 2: the launch scaffold fades (2026-12-06)
Weakest: learning. The design promised scaffold fading across the four launches. Unit 1 asks one question per column, unit 2 starts half built, units 3 and 4 start blank. Only the blank version existed. Added `asks` (unit 1: one "Ask yourself" line per column that names who to think about, never the part) and `start` (unit 2: the login and the delivery already in place, and the player can still change both; screen readers hear "already in place"). The first open column is the first one not yet picked. Gates still pass with the board's start parts (they are par parts, so the space and par are unchanged). Played: the intake launch shows the question for the open column; the board launch opens with two parts placed and the bill at $0.
Round 0 novice report (Haiku): the tour and levels 1 and 2 done; level 3 was blocked by a Vite error overlay from my edit in progress, because judges play the live dev server. I asked the main session for a frozen preview server (requests.md); until then, edits during a round are made whole file at a time. Round 0 accuracy panel: five critical wrong facts, now loop 3.

Reviewer (Sonnet) found that the unit's start parts leaked into change orders through a null that fell back to them, that two unit 1 questions nearly restated the answer, and that the heading repeated the line above it. Fixed all three: start parts seed only a fresh launch, a revisit reopens the player's own last design, the questions now ask what BigQuery has to guess and what a clean can be rerun from, and the heading says "Pick one part for each step."

### Loop 3: five wrong facts out (2026-12-06)
Weakest: accuracy. Round 0's accuracy panel (Fable) checked 20 claims against live Google docs and found five wrong or misleading ones in graded answers. Fixed all five:
- Cloud Storage fires one event per file and never one for a batch. The night-4 incident and the unit 3 launch now give Eventarc a first workflow step that stops unless all 96 files are in, and the fact row says so. This was the only wrong fact that decided par.
- A metric-absence window tops out at 23.5 hours, so the alert is now 23 hours and fires at 3:28. It cites the how-to page.
- Disabling a CMEK key takes effect within about a minute, not at once. The drill now fails at 10:01.
- AutoML on Agent Platform trains image and tabular models, so the three AutoML distractors now say it cannot read or write text.
- Dual-region now keeps files readable if one region goes down, rather than "losing nothing".
The majors and minors went too:
- The stale tile reads data from 21:05, a cache still live at 8:00.
- The LookML is valid: an average of `IF(${TABLE}.bikes >= 1, 1, 0)`, and the one-line edit changes that line.
- The board's SQL no longer averages a boolean.
- The quality scan runs on a schedule after the nightly load.
- The polling count is 252 checks, not 510.
Tests 133 pass. The panel judge is re-checking the diff.
Round 0 learning scientist (Fable): scores 6 to 8. Its critical finding: the tour's cleaning step shows two different averages. Next is loop 4.

### Loop 4: the tour's numbers agree (2026-12-06)
Weakest: smoothness and accuracy. Three judges caught the same critical bug. If the player fixed N/A before removing the copy, the panel said 11.3 or 13.2 while the footer said 12.1 or 13.9. The text now comes from the rows as they stand.
- The 0 shows in the cell.
- Blank prints as "blank". Null is then named with "Tables print it as NULL".
- The dashboard said "Data from Sat 5 Dec" on November rides. It now says "Rides to 30 Nov", and the next morning it still stops at 30 November.
- "212 rides left, so it runs out" made a leap. The query is over the month: 2,120 rides left Harbour St before 9 and only 530 ended there, about 50 bikes lost a morning from 30 docks.
- Copy fixes: "Nell does not wants" (the Ads clue is now neutral), and Harbor/Harbour is now one spelling.
- Small fixes from the visual judge: the tour's Continue buttons take focus, and `.panel b` only styles the panel heading, so inline bold no longer breaks a sentence over three lines.
- The accuracy panel's two leftovers: the launch judge says the run "goes on" once every file is in, and re-enabling a key is instant.
Played: cleaning in the bad order shows 12.1 in both places, then 13.2 after the copy goes. The ask step shows 2,120 with the reason.
All five round 0 reports are in; their 31 open findings are ranked in `docs/backlog.md`. The lowest scores are the core loop (GD 5), motion and visual (VD 5), and smoothness (P22 3, from the error overlays).


### Loop 5: the launch chart reads whole (2026-12-06)
Weakest: visual (VD 5). The result chart is the demo's money shot, and it cut its own lane labels to "eeks of rides missing" because they sat in a 132 px margin. Labels now sit above each lane, the plot uses the full width, and a stack of dots that would run past the right edge grows leftwards instead. The chart's minimum width is down from 600 to 480 px. Two more fixes: the "Ask yourself" question hides once a result is in, and the launch diagram stays in view (sticky) on screens at least 900 by 760, so each pick is seen to change it. The twist pill wraps instead of overflowing its 32 px height. Played: the intake launch at par shows all four lane labels whole.

### Loop 6: a miss leads to a second choice (2026-12-06)
Weakest: core loop (GD 5). After a wrong first run, Try it used to show "Run the fix", which played the right answer for the player. Now the missed option is struck (marked, disabled, and read as "tried, did not work"). The player picks another and runs it again. When only one option is left, the button says "Run the last one". Only the first run is scored, and the copy says so. Night-3 had four options; it now has three, and its right answer reads "Keep the four steps as SQL files in Dataform, inside BigQuery" instead of describing how Dataform orders them. A new test caps every Try it at three options.
The review of loops 4 and 5 (Sonnet) found four real issues, all fixed:
- The sticky launch diagram could cover the focused control (WCAG 2.4.11), so it is dropped.
- The stale chart day is now Wednesday 2 December, holding yesterday's file, so the dates add up.
- "The real average" wording was wrong when the copy was still in.
- The chart scrolls below 560 px rather than shrink its labels under 11 px.
Played intake-2: a CSV miss, then a JSON miss, then "Run the last one" gives Avro. The two missed options stay amber and disabled. Tests 134 pass.

### Loop 8: access and the next step in view (2026-12-06)
Loop 7 (launch trade-offs) is with an Opus subagent working only in the unit 1 and 2 launch blocks. Meanwhile this loop took the access and smoothness findings that live in UI files.
- "For the record" is Ines speaking, not a data term, so Gloss skips "record" after "for the" (VD 7).
- Definitions now open inline, not as a block that split a sentence and left a line starting with a comma.
- The clue's Check button no longer sits disabled with no reason. A line names the phrase that still needs an owner (P22 7).
- The path's next-step button stays on screen (sticky) however long the route (VD 5).
- The tour's ride-number buttons are 44 px tall (VD 8).
- The on-call pager pulses twice instead of forever.
Checked: level intake-2's hook now glosses "table" but not "record". Tests 134 pass.

### Loop 9: hearing day has stakes (2026-12-06)
Weakest: story and core loop (GD 2, VD 8). The contract was always renewed, and the hearing said "you caught it" even when the player missed. Now the outcome rests on what was built and how the morning went:
- **Three years:** every launch passes every check, and at most one morning call went wrong.
- **One year:** the system passes, but the shift went badly. Ines: "The system holds. This morning, the people running it did not, quite."
- **Six months on probation:** any launch still fails a check. Ines and Nell name the place to fix, and its launch is on the route.

The window line only claims Ines opened her own screen when the City Window passes. A miss in the shift is now told as a miss.

Visual payoff:
- The four hearing lines are one Ines speaker with lines added beneath, not four identical headers.
- City Hall lights green when renewed, amber on probation.
- Monday opens with what the player built: the four places, each with its one line, or "not passing yet", above the lit route.

Tests: `verdict` gets three tests (137 pass). Played: board one check short, two calls missed. The result was six months on probation for "the Depot Board", an amber City Hall, and Monday shows the board marked.

### Loop 10: the tour holds up (2026-12-06)
Weakest: smoothness (P22 3, VD 6). Four tour fixes:
- **Reload.** A reload sent the player back to step 1. The tour now keeps its step for the session and rebuilds what the earlier steps made: the copy removed, the blank kept, the table loaded, the question answered. Finishing or skipping clears it.
- **New words.** The load step named six new words in one box (VD 4, GD 5). No box now holds more than three. File moves to the moment a file opens. Duplicate shows when the copy goes. Bucket and Load come before the button, and Table, Schema and Warehouse after. Dataset goes to the query, where `bikes.rides` shows it.
- **Diagram.** On the grid and query steps the pipeline diagram took the top half, and on narrow screens it stacked five boxes above the task (VD 3). It now steps aside on those two steps and returns on the next, one box more solid.
- **Grid scroll.** The 44 px row buttons had pushed the grid into an inner scroll. They now fit their cells.

Played: a reload at "ask" opens on the query with the table at 39,870 rows. The clean step opens with the grid at the top and no inner scroll.

### Loop 11: diagrams you can read on a phone (2026-12-06)
Weakest: visual (VD 5). On a phone the night-1 diagram drew its 12.5 px labels at about 4.6 px (VD 17). There were two causes:
- **The tall layout still put every node of a layer side by side.** A layer of four nodes stayed as wide as the desktop. Layers now wrap into rows of as many nodes as fit at a readable scale, never fewer than two.
- **A 250 px height cap on phones squeezed the taller layout back down.** The tall layout now keeps its full height at any width, and readable text comes before a short card.

Measured: night-1 on a 375 px phone draws labels at 11.5 px (was 4.6). At 1348 px, where the stage still picks the tall layout, they are 14.4 px (was about 10.6).
The launch subagent (loop 7) is still running. Round 1 waits on a frozen preview server, which I asked the main session for; a skip-worktree workaround was denied, and I did not retry it.

### Loop 12: the build moment (2026-12-06)
Weakest: motion (VD 5). The focal moment in docs/motion.md was never built, and the `.draw` class was unused. A built part simply faded in. Now, when a part goes from dashed to built:
- its solid outline draws over the dashed one in 600 ms (`--ease-draw`);
- a flowing link into it draws 250 ms later;
- its packets fade in at 850 ms.

It happens only on the change, never on first paint. With reduced motion, the part simply changes. Packets also no longer flow on the tour's last step, where the point is that nobody loaded yesterday's file.
Checked in the intake launch: picking BigQuery Data Transfer Service draws one `rect.draw` (0.6 s), which clears after the draw. Tests 137 pass.

### Loop 13: the same idea, two new cases (2026-12-06)
Weakest: learning (LS 6). Each level taught its idea on one incident, and the player never saw how far the idea reaches (backlog LS 2, GD 6). Try it now leads to a "New cases" beat:
- **Two of the level's own incidents, played unscored.** At least one of them has a different right answer from Try it, so the idea is shown working, and not one answer remembered.
- **Blue "New case" chip**, so it reads as practice and not as a new problem to fear. The footnote says it is not scored.
- **Recall knows.** The cases a player saw are stored on the idea, so a later recall picks a case they have not met.

Played intake-2: after Avro passes, the first new case opens under a blue "New case" chip with three options. Tests 139 pass (new: two cases per level, one with a different answer; seen cases recorded).

### Loop 14: the opening counts are answered (2026-12-06)
Weakest: learning and story (LS 5, GD 3). The game opens on three counts that disagree, and it never said why two of them were wrong (backlog 11). After the tour's cleaning step, a short list now closes the question:
- The app, 44,010: every copy the docks resent.
- Gus, 41,200: every bike that left a dock, 1,330 of them his own vans.
- Bea, 38,950: payments, and 920 rides were free with a first ride code.
The sums hold against the cleaned 39,870.

From the loop 13 reviewer (no bugs, two small points):
- New cases skip the "Sure / Not sure" step. They are not scored, so they get one Check button.
- The heading reads "New case 1 of 2", so a screen reader hears which case it is on.

Played: the cleaning step, end to end, shows the three lines under Ines. Tests 146 pass.

### Loop 15: launches with real trade-offs (2026-12-06)
Weakest: game design (GD 1, the top critical item). Each launch column had one passing option, which was also the cheapest, so a launch was four recall questions. A subagent rebuilt the intake and board launches so the columns depend on each other:
- **Intake.** The cleaning step must read what the way in leaves behind. The two transfers fit different cleans: BigQuery Data Transfer Service leaves rows in a table, and Storage Transfer Service leaves files in a bucket. A mismatch lands in a new "Parts do not connect" lane, with the reason spelled out. Three designs pass: par at $75, the kept-files design with a bucket load and SQL at $90, and kept files with Data Fusion at $145. The auditor change order makes par the $90 design. Nell's spreadsheet option is gone.
- **Board.** The board decides whose login reads it and which tool sends it. A BigQuery view needs owner's credentials. Data Studio on a Looker measure needs viewer's credentials. A Looker dashboard needs a Looker schedule. Three designs pass ($70 par, and two at $960). The start parts are no longer par parts.
- **Every failing reason shows.** A mark now lists all of its owner's reasons, not the first one.

Played: intake with Storage Transfer, Avro, Data Fusion and a scan passes at $145 ("costs $70 less" than par). Swapping in BigQuery Data Transfer Service says "The transfer writes rows, so Data Fusion finds no files to read". Board with a Looker dashboard and a Looker schedule passes at $960. Tests 146 pass, build clean.
Open: nothing in Google's docs confirms whose Looker login renders a scheduled PDF. The accuracy reviewer checks it next.

### Loop 16: every button says what it is (2026-12-06)
Weakest: accessibility (GD 8, P22 4). The accessibility tree showed the launch's slots and options, the Try it options and the clue's owner buttons as bare buttons, so the judges could not tell them apart (backlog 23).
- **Names.** Each now has a plain name:
  - a slot: "How it reaches Ines: Looker schedule", or "not chosen yet";
  - a launch option: its name and bill, with the description read after it;
  - a Try it option: its letter and text, and "tried, did not work" or "the fix" once known;
  - an owner: the name and the concern;
  - the tour's two fixes for N/A.
- **Tap area.** Clue phrases sit inline in a sentence, and their tap area was the text height. Each now reaches 6 px above and below the text, without spacing the lines further (P22 4, "chips are small").
- **Second tap.** The second-tap report (backlog 22) came from the run where my live edits kept reloading the page. With no edits running, every click took on the first try. It stays open for round 1 to confirm.

Played: the board launch's slots and options read with their names in the accessibility tree. Tests 146 pass.

### Loop 17: one set of numbers (2026-12-06)
Weakest: accuracy and story continuity (backlog 27, 30, 9). The rides table had three sizes. It read 30 MB in one place and 140 GB for the same two columns in another, and a day held 5,020 rides when the month held 39,870. Now one model holds everywhere:
- **The rides table.** About 1,330 rides a day and 1.44 million in three years, matching the cleaned November. Its 2.1 TB is almost all one column, route, a GPS point for every second of a ride. The board's first level now says so.
- **What follows.** Three small columns of one day read 0.2 MB, two small columns of three years read 30 MB, and a week of routes reads 13 GB. A missed partition filter on routes reads 2.0 TB. "LIMIT 1000" keeps 1,000 of 1,340 rides.
- **The photo column.** Its header now reads photo, not minutes.
- **Object table.** It is defined where it is named.
- **Untaught names.** Intake-1 offered "A table in a Cloud SQL database" before Cloud SQL was taught. It now says what the database does and names it in the result.

From the loop 15 fact check (nothing wrong, two claims to tighten):
- BigQuery Data Transfer Service leaves the S3 originals in place. The game now says no copy is kept in Google Cloud.
- Data Fusion at $80 a game month is below any real edition. It stays as is: its order against Dataflow ($60) and SQL ($25) is right, and the bill note says the amounts are not quotes. Round 1 accuracy can overrule this.

Played: board-1 shows 1,340 rides on 1 December, 1.9 GB a day, and the route sentence. Tests 146 pass.

### Loop 18: say it back (2026-12-06)
Weakest: learning (LS 6, backlog 10). The player never put an idea into words. The game told them why the answer worked, and they read it. Now, once a Try it works and before the reason shows:
- **One line, in their words.** "Before you see why: why did it work?" with a two-line box that already has focus. Enter submits.
- **Compare.** The button reads "Compare with mine". Their line then shows in a "You said" panel above the game's reason, so the two sit side by side.
- **No cost to skip.** It is not scored, and an empty box offers "Skip, show me". Typing in it no longer triggers the letter shortcuts for the options.

Played: board-1, after the partition filter works, the line "it only opens the one day and the few columns we need" sits above "Why, and why not Add LIMIT 1000". Tests 146 pass.

### Loop 19: small things that break trust (2026-12-06)
Weakest: visual and continuity (VD 8, backlog 20, 26, 27, 28). Fixes:
- **Phone route.** The bike icon sat on top of the current stop's name. It now sits at the right edge of that row.
- **Gus's lines.** On intake-1 Done he no longer talks about himself in the third person. His intake-1 hook asked which of three counts to believe, which the tour had just answered. It now asks where three kinds of file go.
- **The path's Start** stays pinned at the bottom of the screen at 1280 by 760 and on a phone, so backlog 26 was already fixed (loop 4).

From the loops 16 to 17 reviewer:
- Four numbers were left on the old scale. A one day district count read 70 MB (now 0.1 MB). A week returned 33,000 rows (now about 9,300). The rain table had 2,210 rides in one hour (now 221). Intake said 1,095 daily files against 1,096 partitions.
- A wrong pick, once committed, now says "did not work" to a screen reader too, not only once tried.
- The clue phrase's extra tap area reached into the lines above and below it. The phrase is already a full 34 px line tall, so the extra area is gone.

Tests 146 pass.

### Loop 20: clues in a neutral voice (2026-12-06)
Weakest: game design (GD 4, backlog 4). Find the clue asks whose concern each phrase is, but the scenario often said "Nell wants it kept exactly as taken", which hands over the answer. The intake and board scenarios now state the facts:
- "The photos are kept exactly as taken."
- "The count will be rerun from scratch, and every dropped row must be there to see."
- "The vans need tomorrow's rides."

The player infers the owner from what each person cares about. A new test checks that no scenario names the owner of one of its phrases. It catches night-1 ("Bea"), which the night and window subagent is fixing in its files, so the test is committed with that work.

Tests 146 pass on the content (the new test waits for night and window).

### Loop 21: new ground is not forgetting (2026-12-06)
Weakest: learning (LS 3, backlog 6). Recall cases often carry an idea to a product the level never taught. For example, "where do the profiles live" in intake-1's recall wants Firestore. A miss there was logged as a lapse, as if the player had forgotten the idea. Now:
- **Recall or new ground.** A case whose answer repeats Try it in kind is tagged `recall`: eight in intake and board. Every other case is new ground.
- **First miss on new ground.** It counts no lapse and leaves the memory as it was. The idea comes back tomorrow in another case. The incident chip reads "Incident, new ground", and after a miss it says so: "A first miss here does not count as forgetting; it comes back sooner."
- **Still counted.** A second miss on the same case is a lapse. So is any miss on a recall case.

Played: with intake-1's idea due, board-3 opens on "Incident, new ground" (Firestore profiles). Missing it with "Sure" leaves lapses at 0, marks the case seen, and sets the idea due the next day. Tests 149 pass (new: the three grading cases, and no idea is all recall).

### Loop 22: reviewer fixes and the last small visual items (2026-12-06)
From the loop 21 reviewer:
- **Same day repeat.** A first miss on new ground left the review date unchanged, so the same idea could come back in the next level the same day. A second miss there would then count as a lapse. The miss now records today as the review day, so the idea waits for tomorrow. The test checks this with the tour's idea excluded.
- **Hearing labels.** The hearing graded new ground correctly but labelled it as a plain incident. It now shows "Incident, new ground" and the same footnote.

Backlog 20, the rest:
- Kofi's indigo was hard to tell from Ines's navy. Kofi is now olive (6.6 to 1 on his tile).
- The PDE colour tokens left in the stylesheet are gone.
- Path labels stay inside their card at 1024 px, measured.
- The incident pulse no longer loops.

Tests 149 pass.

### Loop 23: the email column has a reason (2026-12-06)
Weakest: smoothness (P22 8, backlog 29). The tour's grid shows rider emails from the first step, and nothing says why. A careful player wonders if they should do something about them. One line under the grid on the cleaning step now says the column is personal, that nothing here needs it, and that the City Window decides who may see it. This sets up unit 4's privacy work without asking the beginner to act on it now.

### Loop 24: the landing page says how it teaches (2026-12-06)
Weakest: pitch readiness (10). The landing page told the story well, but a buyer could not tell in 30 seconds how this differs from a quiz app. A "How it teaches" row now sits under the hero, for new players only. It has three cards: try it first, build the whole thing, keep it. Under them: 21 levels across the four sections of the exam guide, weighted like the exam, and about 3 hours to the end. Both numbers come from the course, not hand typed. It lines up with the hero at 1280 px and stacks on a phone.

### Loop 25: every failing reason on its own line (2026-12-06)
Weakest: core loop readability (GD 1, follow up to loop 15). Since loop 15 a failing mark lists all its reasons, but three of them ran together as one paragraph in the narrow check card. A failing mark with two or more reasons is now a short list with red markers. A passing mark, a single reason and Bea's bill line stay as text.
Also measured exam coverage per consideration (backlog 7, updated): what a player is sure to meet in a Try it, a launch column or a level's two new cases. Six considerations have no content, and eight more are only in optional cases. A test guarding this lands with the content now being written.
Played: the intake launch with an office script, CSV, Dataflow and no checks shows Ines's three reasons and Nell's two as separate lines.

### Loop 26: no link runs through a box (2026-12-06)
Weakest: visual (VD 1, scorecard A item 5). In the intake launch at 1440 px, the app's CSV link ran straight through the "Office PC script" box on its way to the cleaning step. A part with nothing feeding it, like the app export or the nightly check, sat in the first column even when its only link went two columns over. Such a part now sits in the column just before its nearest target, so its link never crosses the column in between. The launch diagram reads left to right: dock files, then the way in with the app export above it, then cleaning with the check below it, then the table. Checked at 1440 px and on a 375 px phone.

### Loop 49, in progress: exam length cases (2026-12-08)
The biggest gap to the ML game: ADP has 133 short cases (30 words or less, three options) and no exam length ones; the ML game has 109. Groundwork done: `exam?: true` on a case (types.ts); the gates allow 60 to 120 words and three or four options for exam cases and keep short cases at three options and 30 words, and an exam case's right label may be the longest in at most a third of them; the practice check ranks exam cases first. The check also offers a 50 question sitting at exam pace once enough is learned (MOCK_FULL), and shows a case's table, query or tile beside its words (42 of 50 cases in a full paper have one). Browser: a 50 question paper drew 50 different cases. Tests 186 pass. The cases themselves are not written yet.

### Loop 48: a client library case (2026-12-08)
Coverage: the exam guide names client libraries among the ways to move data in, and no case asked when a program, not a person, should write to Cloud Storage. Name the destination (intake-3) gains 'move-app': the rider app makes a receipt as each ride ends and must put it in the private bucket with nobody typing. Right: the Cloud Storage client library. Wrong: gcloud storage cp typed each evening (someone must type, receipts wait), Storage Transfer Service hourly (it moves between storage systems on a schedule; late, and needs a source it can read). Fact A35 (Cloud Client Libraries, the Python upload call), checked today against both Google pages by a fact check agent. Term 'client library' added at intake-3. Reviewer: the first ask ("What does the app's code use?") and the label "in the app" pointed at each other; the ask is now "What gets each receipt there?" and the label is "The Cloud Storage client library". Tests 178 pass.

### Loop 47: the cartoon cast, with moods tied to play (2026-12-08)
The shared cast kit (merged in c69776a) replaces the flat busts. `Avatar` (ui/Cast.tsx) draws Ines, Gus, Nell, Bea and Kofi with `Portrait` from shared/cast and keeps the night log icon; animation stops when Motion is Reduced. Moods: on a launch each check's face is worried when it fails and pleased when it passes (calm before the result, and for Bea when cost is not scored), the same rule as the check mark. Change orders: worried while open, pleased once all checks pass. Busts on the story moments: Nell's first line in the tour, Ines at City Hall (pleased or worried with the outcome), Nell on Monday. Text and check marks still carry every result. Layout check (layout-check.js) on 13 routes at 375, 1024 and 1440: nothing sticks out. Reviewer (Sonnet): no hook or logic bugs; Monday faces were pleased on probation (now calm) and the path face ignored a met change order (fixed).

### Loop 46: a practice check shaped like the exam

- Pitch and learning (round 1 buyer, backlog 36): the record screen now opens a practice check. 12 questions from learned ideas, the sections reached mixed and weighted 30/27/18/25 as the exam guide weights them (a thin section passes its spare questions on), unseen wording first, ideas taking turns, cases from the last check last. Words only, no answers until Finish, Back and numbered jumps, a blank counts wrong, and a clock at the exam's pace of about 2 minutes a question that never stops anyone. The result shows each section, the time against pace, and every miss with its report, the pick's consequence, the fix and why.
- It never moves the recall schedule (tested): it is a check, not a review. The last result shows on the record and in Copy as text.
- Reviewer (Sonnet): no serious bugs; fixed an empty paper crash path, a repeat check that asked the same cases, the tour idea counted toward opening it, copy that claimed all four sections when only some were reached, an unverifiable claim about exam diagrams, and a timer label that changed every second.
- Played at 1024 and 375 wide on the dev server. 178 tests pass, tsc clean.

### Loop 45: the longest option is no longer the answer

- Learning and accuracy (round 1 aside, both judges): across the 153 questions the right option was the longest 69% of the time, and in 79 it was more than 1.3 times the longest wrong one, so a player could pass by length alone. A writer (Opus) rewrote 169 labels in the four units: long right labels lost detail their consequence already gives, short wrong labels gained their own specifics (a time, a scope, a target) in the same shape. Now the right option is longest in 31%, shortest in 20%, and never more than 1.22 times the longest wrong one.
- New test `option-length.test.ts` holds both lines: longest in at most 40% of questions, none over 1.3 times.
- Checked: every wrong label still matches its consequence, no consequence quotes a changed label, no dashes. 172 tests pass, tsc clean.

### Loop 44: the tour's clean before load, explained

- Accuracy (opus, backlog 32): the tour cleans the day's file before loading it, while the Intake teaches Google's advice to load first and clean inside BigQuery. Reordering the tour would rework a step machine whose three counts reconcile exactly, so the Clean step now says why it differs: eight rows, cleaned by hand before loading; at Tycho's full size every row loads first and SQL cleans it inside BigQuery.

## Loop 43: the launch result lands

- Motion (7 from both; opus: "the launch result fades in rather than lands"). docs/motion.md already specifies the launch dot strip: dots appear left to right, your ring last, 600 ms. It was never built. Now each of the designs fades in by its bill within 500 ms, the player's ring rises in at 600 ms, and reduced motion shows them all at once.
- Pitch (opus: no line on why this beats a course or what it costs): the home page's How it teaches now says it is free with no sign up, that a course shows the answer while here you run the system and see what breaks, and that the record shows each exam section.
- Not seen animating: the browser pane was hidden, so its background tab paints no frames. Same fill pattern as the game's other reveals.

## Loop 42: the phone launch starts sooner

- Smoothness (fable, backlog 34): at 375 wide the launch stacked the brief (888 px), then the diagram (674 px), then the parts to pick, so the first pick sat 1,755 px down. In one column the picker now comes before the diagram it draws: first pick at 1,065 px. Wide screens are unchanged.

## Loop 41: headings on the path

- Accessibility (fable, backlog 33): the path's On call box and its level list had no headings, so a screen reader user could not jump to them. On call (busy or quiet) is now an h2, and the level list has a hidden h2 "Levels in" its unit. Home already has "How it teaches" as an h2; levels and launches carry their own headings.

## Loop 40: the design chart reads cleanly

- Visual (fable): in the launch's chart of every design, "Bea's budget" sat on the dots of the bottom lane and the dashed line cut through the lane labels. The label now has its own band on top, on the open side of the line, and the line runs behind haloed lane labels.
- Backlog: round 1 items still open logged as 32 to 36 (tour clean before load, h2 headings, phone launch scroll, mock check).

## Loop 39: your record by exam section

- Weakest: pitch (7 from both judges). The buyer lens found no proof of exam readiness per objective.
- New screen, from the path ("Your record by exam section"): one card per exam guide section, which is one unit each, with the section's share of the exam. For each: levels done, right on the first run, incidents held, recall now (the recall model's mean chance of remembering the section's ideas), launch. A status of Not started, Learning or Holding, and a Next hour line pointing at the heaviest section not holding.
- Holding has a stated bar: every level and the launch done, at least as many incidents as levels held 80% of the time, recall 85% or more. The card says plainly that this counts practice in one browser and is not an exam score (the exam is 50 to 60 questions in two hours). Copy as text.
- Built only from the save and its play log (engine/record.ts, tested). Route stops ahead now read "ahead on the route", not "not built yet" (fable copy finding).

## Loop 38: old ideas mix in during a long sitting

- Weakest: learning (7, opus). Finding 2: the incident picker skipped every idea seen that day, so a player who plays many levels in one sitting met no earlier idea again until another day.
- Fix: an idea learned today and not met since may come back once as a level's opening incident, 30 minutes or more after its level. After that it waits for another day. A first miss on new ground still waits for tomorrow (it moves last_review). Memory gained `learned` (old saves simply do not get the same day return).
- Test: learned at 10:00, nothing at 10:20, back at 10:40 (not due, early), nothing again at 11:30 after it is answered. The older same day tests still hold.

## Loop 37: accessibility and honest end states

From round 1 (fable findings 6, 7 and 8):
- The launch diagram's label named nothing and said "Dashed parts are not picked yet" even when all were picked; it now reads each part and what is picked for it.
- The status line kept the last screen's news (a launch result read out on the path); it clears whenever the screen changes.
- A skip link ("Skip to the game") moves focus to the main region.
- Picked clue phrases had only a thin underline; they now carry an outline and bold weight too.
- After a full launch, Share led the row. The next step now leads (Go for par, or Back to the path at par); Share sits last, quiet.
- A level's end said "It held" after a missed first run. It now says "Running, after a miss" and that the idea comes back soon as an incident.
- Checked in the browser: launch label, skip link focus, empty status on arrival.

## Loop 36: the tour shows what it made, above the fold

- Weakest: smoothness (6, fable). CRITICAL (fable): at 1024 by 768 the tour's pipeline stacks into a tall column of five boxes and the ride record, file grid, schema and chart land under it, so a hurried player presses Continue without seeing data.
- Cause: the six box chain only fits side by side above about 1,600 px wide, so it stacks at most widths.
- Fix: in the tour, what the step just made shows first and the pipeline under it (CSS order, reading order unchanged). Any diagram that stacks now draws its artefacts above its boxes too. Checked at 1024 by 768: the ride record sits at 142 to 310 px, the file grid at 142 to 460 px.
- Clean step (fable): the first of the two 5531 rows said "looks fine", though it is half of the duplicate; either row now counts. After "Make it 0", checking another row hid the 0 panel and its "Leave it blank instead" button; that panel now stays until the blank is chosen.

## Loop 35: reviewer fixes for loops 28 to 33

- Coach rule: "Why not that?" in an incident sent the right option's consequence, which the player is never shown after a miss. It now sends only the shown consequence and the why.
- A coach failure left no way to ask again without leaving the beat; the button comes back as "Ask the coach again".
- Every coach button now carries "Coach, powered by Gemini" beside it, so the label is there the first time it appears on a screen.
- The cloud score counted launches against the current number of checks, so adding a check would lower it and an older cloud copy could win at sign in. The score now sums the checks each launch has passed, from the save alone.
- Two board cases contradicted each other (all three monthly models kept, and November's wiped). The CREATE OR REPLACE case is now about the station forecast, and its ML.EVALUATE option says what really goes wrong: a score, but nothing left to compare with or go back to.
- Data Fusion's card names the Basic edition, whose instance bills by the hour.
- Coverage test: a consideration now counts only if it is in what the player is sure to read (the case, its right option and its why), not in a distractor; Firestore needed a line in the JSON events case's why. A new test checks every named case exists.

## Loop 34: round 1 fixes, level 1 pacing and the Bigtable reason

Round 1 (judges fable-product and opus-learning, reports in judging-adp/round1-*.md):
- fable-product: Motion 7, Core loop 8, Story 7, Learning 8, Smoothness 6, Visual 7, Copy 8, Accessibility 7, Accuracy 8, Pitch 7.
- opus-learning: Motion 7, Core loop 7, Story 8, Learning 7, Smoothness 7, Visual 7, Copy 7, Accessibility 8, Accuracy 6, Pitch 7.
- Both flagged level 1: four new cases where the intro promised two, two of them about availability, not the idea tried. Fable marked it CRITICAL as a difficulty cliff.

Fixes this loop:
- Level 1 plays two new cases again (Bigtable, JSON column). The test database (zonal or high availability) and the three city Spanner cases move to the window unit's undo idea, whose idea already says copies in another zone or region are for losing a place. Every exam consideration is still guaranteed (coverage test).
- The level intro counts its real new cases.
- CRITICAL accuracy (opus): the Bigtable case said Cloud SQL falls behind at 90 writes a second, which is false. Now: Cloud SQL keeps up today, but one machine takes every write and three years is 8.5 billion rows; Bigtable adds nodes as it grows. Option labels are now plain product names, so the right one is no longer the longest.
- Launch result said "You changed 0 of 4 parts" after changes: it compared against record.last, which the launch had just overwritten. The starting design is now kept from when the screen opened.
- Home said five people check a launch; the first launch has three. Now "the people who will use it".
- Night level 3: step 2 now takes 40 minutes, so it is still running when step 4 starts at 3:45.
- "job" was glossed as a service's unit of work where it meant a role ("Cloud SQL's job"); those four lines are rephrased.
- Ride 7781 showed as 7,781 in field and value tables.

## Loop 33: the coach goes live

- Merged build/playable-unit c110553: the coach is on (App Check key filled).
- The coach is offered only on the Tycho site (and localhost), since App Check passes nowhere else: the artifact and preview hosts never show it.
- Bug found in play: turning the switch on inside the consent panel hid the panel and its Ask button, so a player had to ask twice. The panel now stays until the player asks.
- ideasLearned counts a level's idea once the level is done, as PDE fixed in its loop 40.
- Browser, signed out: Check mine with the coach answers "Sign in with Google to use the coach." with a link to the home page. Not signed in, by rule; Reza tests a real answer.
- Item 22 (second tap) does not reproduce on the built game: one click picks, one click runs. It came from the dev server's hot reload.

## Loop 32: workflow templates reach every player

- Weakest: coverage. The Spark workflow template case (steps-order-planners) existed but only some players drew it, and the coverage test's pattern was case sensitive, so it read as a gap.
- Fix: night level 4 names it as a must-meet new case; the pattern now ignores case. Its answer differs from Try it, so it carries the idea to new ground.
- Gap left: client libraries. Held until round 1 says whether four new cases in a level drag, since the natural home (intake level 3) already has three.

## Loop 31: one price for Data Fusion

- Weakest: accuracy. The Intake priced Data Fusion at $80 a month; The Night Run prices it at $1,100, and a real Basic instance bills by the hour all month (cloud.google.com/data-fusion/pricing). The cheap price had made Data Fusion one of three passing Intake designs.
- Fix: $1,100 in the Intake too, and its card now says the instance bills by the hour all month. The Intake launch has two passing designs ($75 par, $90 with the files kept in a bucket); the auditor's change order leaves one. A test pins that Data Fusion never fits Bea's budget.
- Page description says "data intelligence game", matching the hub's framing.
- Built after judging round 1 started, so the judges see the old price on the frozen build; their notes on it are already handled.

## Loop 30: the Gemini coach, wired and off until App Check

- Asked by the main session, per docs/coach.md.
- ui/Coach.tsx: one coach per page. "Why not that?" after a wrong pick in an incident or new case, and after a solved Try it whose first run missed (only once the why is on screen, so the coach never sees an answer the player has not been shown). "Check mine with the coach" after Say it back, when the player wrote a line. Feedback only, never scored.
- Consent: the first ask shows CONSENT_TEXT with a switch labelled "Coach, powered by Gemini"; the same switch sits in Settings with the answers left today. A signed out player gets the module's message and a link to sign in on the Tycho home page.
- Facts passed: only text already on screen (the consequences shown and the why).
- Hidden while coach.enabled is false (no App Check site key yet): coach.test.ts renders every control empty when off, and labelled with the switch when the config is mocked on.
- Browser: level 1 played through, four new cases (New case 1 of 4 ... 4 of 4), no console errors. A local edit of shared/coach/config.ts to preview the coach was refused by the permission check; the render test stands in.
- Loop 28 play check done here: the four case level reads fine; pacing still to watch in round 1.

## Loop 29: cloud save and hub stats

- Asked by the main session: Google sign in, progress on every device, the hub dashboard.
- Merged build/playable-unit (shared/cloud, shared/coach, hub, frozen preview configs). No conflicts.
- engine/cloud.ts: createCloudSave for game 'adp' on tycho.adp.v1. Stats: the six standard keys plus daysPlayed, launchesAtPar, reviews, hearingHeld. A launch counts once every check it scores passed. Score: levels x100, launches x300, reviews, days played.
- store.ts queues a cloud save after each local save; Start over replaces the cloud copy. game.ts gained fromSave.
- Settings has the account block (sign in, status, sign out, delete this game from my account, privacy link). Footer says where progress is kept and links to all Tycho games on the site.
- Tests: cloud.test.ts (stats keys, launch counting, bad saves). Browser: Settings shows Sign in with Google, no console errors. Not signed in: the real sign in test is Reza's.

## Loop 28: exam coverage every player is sure to meet

- Weakest: coverage (backlog 7/8). Several exam considerations sat only in cases a player might never draw.
- Fix: eight new cases (JSON column, nested and repeated fields, high availability, zonal test database, gcloud storage cp, bq load, Model Registry versions and alias). An idea can now name `cases` every player meets as new cases; newCases puts them first.
- Test: coverage-guarantee.test.ts checks every consideration is guaranteed by Try it, a launch column or a sure new case, and that no listed gap is already covered. Gaps left: Dataproc Workflow Templates, client libraries.
- Cost: level 1 now plays four new cases, intake 3 three. Watch pacing in round 1.
- Not yet done: browser play check of a four case level, reviewer pass.

## Loop 27: night and window launches with real trade-offs (2026-12-06)
Weakest: game design (GD 1, the rest of backlog 1). A subagent rebuilt the last two launches on the loop 15 model:
- **Night.** What starts the run decides which tool can order the steps. Eventarc cannot start an Airflow DAG, and an Airflow sensor only runs inside Airflow. A mismatch lands in "Parts do not connect". The steps tool also decides whether Nell can rerun one failed step: Dataform or SQL tasks in Airflow can, and SQL steps inside Workflows cannot. Three designs pass: par at $17 (Eventarc, Workflows, Dataform, an alert), and two Airflow designs at $393, whose environment bills all month. Bea's budget is $400, half a bike. Data Fusion is now $1,100, near its real Basic edition price.
- **Window.** What the city reads decides how month ends can be kept. BigQuery cannot snapshot a view, so a view needs month end copies. How the city gets in decides who pays for its queries. Three designs pass: par at $42 (sharing, a 5:30 table, Nearline, snapshots, default keys), an authorized view at $44, and an authorized materialized view at $49. Both change orders keep at least two passing designs.
- **Clues.** The night and window clue scenarios no longer name an owner, and the neutral-voice test now covers all four units.

Played: night with an Airflow sensor, Managed Airflow, BigQuery query steps and an alert passes at $393 ("costs $376 less" than par). Window shows four to five real options per column. Tests 160 pass.
Open facts for the next fact check: that Workflows has no restart from a failed step, and the monthly cost of a small Managed Airflow environment.
