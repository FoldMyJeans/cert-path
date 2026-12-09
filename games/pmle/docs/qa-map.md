# QA map: does every answer fit its question?

Earlier rounds fixed mismatches 1 reported screen at a time, and the tests check only form. This map lists every screen where a question meets options, or where a player's answer is matched to lines, says where each side comes from, and logs a per level reading of every one.

## The 1 check

For every question on every screen: **does each option answer this exact question, such that a player who answered correctly in their own words would recognize one option as theirs?**

It fails when:
1. an option answers a different question (names a tool when the question asks why, a step when it asks for a tool);
2. the question asks 2 things and the right option answers 1;
3. the right option is not right for the question as worded, or a wrong one is also fully right;
4. the screen does not show the fact the right option depends on;
5. for a clue: a phrase marked as deciding has nothing to do with the decision named in "What are we deciding?", or that line names another decision than the case and verdict.

## Screen types

| Screen | Where | Question text from | Options from |
|---|---|---|---|
| Incident (in a level) | `ui/Beats.tsx` IncidentBeat | `IncidentVariant.report`, `.ask` | `.options[].label`; right: `.correct`, `.also` |
| Try it | `ui/Beats.tsx` AttemptBeat | `Attempt.setup`, `.ask` | `.options[].label`; right: `.correct`; why: `.why` vs `.runnerUp` |
| Find the clue | `ui/Beats.tsx` ClueBeat | `Clue.question` ("What are we deciding?") over `Clue.scenario` | `Clue.phrases[].text`, sorted as changes the choice or not (`owner` null is a decoy), then by owner |
| Practice clue | `ui/Beats.tsx` ClueBeat, practicing | `Idea.practice.question`, `.scenario` | `Idea.practice.phrases[]` |
| The question (Done step) | `ui/Level.tsx` | `Level.reflect` | `Level.reflectOptions` (`content/reflect.ts`): 1 right, 2 wrong, each wrong with its why. Before this map: `Idea.idea` plus `Idea.foils` or other levels' ideas (see below) |
| Mock exam | `ui/Mock.tsx` | `IncidentVariant.report`, `.ask` (exam cases first) | `.options[].label` |
| On call | `ui/OnCall.tsx` | incident variants, as in a level | as in a level |
| Launch checks | `ui/Launch.tsx` | `LaunchSpec.brief`, `.checks[owner]` | `LaunchSpec.columns[].options[]` (`name`, `short`, `desc`); marks from `judge()` |
| Change order | `ui/Launch.tsx` | `ChangeOrder.text`, `.checks` | the same columns, re-judged by `ChangeOrder.judge` |
| Tour guess | `ui/Tutorial.tsx` | fixed text | slider, no options |

Incidents, mock and on call all draw on the same `IncidentVariant` objects, so reading them per level covers all 3.

## The failure found in play, and the structural fix

In lowcode-6 the Done step asked "Why did caching the help pages cut the cost of each answer without changing the answers?" and offered the level's whole idea (5 cost levers) and 2 foils about other tools. None answered the why. The cause was structural: the options came from `Idea.idea` and `Idea.foils` (or other levels' ideas), and those are written to state the idea, while `Level.reflect` asks a per level question. It repeated in every level.

Fix: `Level.reflectOptions`, set per level in `content/reflect.ts`: 1 right answer to the exact question (both halves when it asks 2 things) and 2 tempting wrong answers to the same question, each with why it is wrong. After the pick the screen shows "The answer", then "The idea behind it" (`Idea.idea`), then the near miss, as before. `engine/reflect.test.ts` fails if a level lacks its set or if the right answer gives itself away by length (longest in half the levels or more, or over 1.6 times the longest wrong one).

## How to read a level

- Every question screen as text: `QA_DUMP=<file> npx vitest run games/pmle/src/engine/qadump.test.ts` (add `QA_LEVEL=<id>` for 1 level). It prints Try it, both clues, the reflect step and every incident, right answers marked.
- In the browser (dev server `tycho-pmle`, port 5181): a level opens at a saved step from `tycho.pmle.v1` in localStorage, `inLevel: { levelId, beat: 'done', incident: false, ms: 0, clueScore: [3, 3], compared: true, said: '' }`, then `#level-<id>` and reload. A same origin iframe per level reads all 39 Done steps in 1 script.

## Per level log

Screens: I incident cases, T Try it, C clue, P practice clue, R reflect. "Rendered" means read in the browser as a player sees it; "dump" means read as text from the content, with the right answer marked.

| Level | Screens read | Problems found | Fixes made |
|---|---|---|---|
| lowcode-1 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| lowcode-2 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). Incident threshold-trainrows asked "What goes in the launch note?"; the right option was a step (rerun ML.EVALUATE), the others note contents. | Own reflect options written. Ask is now "What do you do before the launch note goes out?"; the 2 wrong labels say "Send it with ...". |
| lowcode-3 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| lowcode-4 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| lowcode-5 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| lowcode-6 | R rendered; T, C rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| data-1 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| data-2 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| data-3 | R rendered; T, C rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| data-4 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| data-5 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| data-6 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| train-1 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| train-2 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| train-3 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| train-4 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| train-5 | R rendered; T, C rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| train-6 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| train-7 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| train-8 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). First draft of the right answer covered 1 half of a 2 part question. | Own reflect options written. Right answer now covers both halves. |
| serve-1 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| serve-2 | R rendered; T, C rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| serve-3 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). Reviewer flagged incident reg-retrain as unanswerable; its exhibit table shows v2 as champion, so it is answerable. | Own reflect options written. None needed. |
| serve-4 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| serve-5 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| serve-6 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| serve-7 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| pipeline-1 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). First draft of the right answer covered 1 half of a 2 part question. | Own reflect options written. Right answer now covers both halves. |
| pipeline-2 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| pipeline-3 | R rendered; T, C rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). Try it asked "What stops the next bad week?"; the evaluation gate (a wrong option) would also stop v7. | Own reflect options written. Ask is now "What stops a week like this before it trains a model?", which only the data check does. |
| pipeline-4 | R rendered; T, C rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| pipeline-5 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| pipeline-6 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). Incident ci-ar asked "Where are images built and kept?"; "Deploy to test before production" is not a where. | Own reflect options written. Ask is now "What do you change?". |
| monitor-1 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| monitor-2 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| monitor-3 | R rendered; T, C rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). Incident bias-market right option said "depot first", but no depot column is on screen. | Own reflect options written. Label is now "Slice refusals by neighborhood; test each column as a stand in"; the consequence names the depot. |
| monitor-4 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |
| monitor-5 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). First draft of the right answer covered 1 half of a 2 part question. | Own reflect options written. Right answer now covers both halves. |
| monitor-6 | R rendered; T, C, P, I dump | Reflect options were the idea and foils, not answers to the question (all levels). | Own reflect options written. |

Launches and change orders, all 6 units: every check and change order text read beside its columns (dump). Each check asks something a column decides; no problems found.

## What was read, and how

- Reflect step: all 39 rendered in the browser, question and options as shown, read against the check by me.
- Try it and Find the clue: rendered for 7 levels (lowcode-6, data-3, train-5, serve-2, pipeline-3, pipeline-4, monitor-3) to confirm the dump matches the screen; all 39 read from the dump.
- Incidents (also the mock exam and on call), Try it, both clues: read from the dump by 2 reviewers given only the screens and the check, 1 per half of the course; every flag then read by me with its exhibit. I also read data-4 in full to calibrate the first reviewer, and found nothing it missed.
- Not checked by eye: exhibits (tables, charts, logs) inside incident cases were not each rendered; the reviewers did not flag missing facts on screens that point at an exhibit.
