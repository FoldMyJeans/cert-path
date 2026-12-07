# ADP backlog

Open findings from judging, most important first. A loop takes the top item that fits, and moves it to Done when it ships. The source tag says who found it: GD game designer, LS learning scientist, VD visual designer, AC accuracy panel, P22 novice player.

## Round 0 scores (2026-12-06)

| Dimension | GD | LS | VD | AC | P22 |
|---|---|---|---|---|---|
| Motion | 6 | 7 | 5 | n/a | 6 |
| Loop | 5 | 8 | 7 | 8 | 7 |
| Story | 6 | 8 | 7 | 8 | 7 |
| Learning | 6 | 7 | 7 | 6 | 5 |
| Smoothness | 6 | 6 | 6 | n/a | 3 |
| Visual | 7 | 7 | 5 | n/a | 7 |
| Copy | 7 | 8 | 7 | 8 | 6 |
| Access | 6 | 7 | 6 | n/a | 4 |
| Accuracy | 7 | 6 | 7 | 6 | 4 |
| Pitch | 6 | 7 | 6 | 6 | 5 |

Every judge was hit by Vite error overlays from edits in progress; judges need a frozen build (requested from the main session).

## Open

### Core loop (lowest: GD 5)
1. Launches are recall quizzes. Each column has one passing option, and it is also the cheapest. Rebuild each launch so at least two columns hold options that pass different checks against each other, a real trade-off. Show every failing check, not only the first. (GD 1)
2. A miss in Try it ends in "Run the fix", which plays the right answer. After a miss, strike the failed option and ask again, then show the why. Cap Try it at three options (night-3 has four), and take the mechanism out of the labels. (GD 3, LS 8)
3. Hearing day has no stakes: the contract is always renewed. Base the outcome on launch results and on how many incidents held, and add a conditional ending. (GD 2)
4. Find the clue names the owner in the scenario ("Nell wants..."). Write scenarios in a neutral voice. (GD 4)
5. Check stays disabled with no hint about which pick is missing. (P22 7)

### Learning
6. Recall incidents teach new products (Firestore, Bigtable, Spanner, DMS, Appliance, ETLT) as if they were recall, and a miss is logged as a lapse. Tag each variant `recall` or `extend`; frame extend as "same idea, new case", teach on a miss, and do not grade it against the card. (LS 2)
7. About 15 exam considerations lived only in incidents a player may never meet. Measured at loop 24 (guaranteed = Try it, a launch column, or one of the two new cases each level plays): no content for Model Registry, Dataproc Workflow Templates, the bq and gcloud CLIs, client libraries and semi-structured data. Only in optional incidents: Dataflow job UI (night-5), ML project steps and ML.EVALUATE (board-4), Spanner (intake-1), in transit vs at rest (window-5), public and uniform access (window-1), zonal (window-4). Fix: reorder incidents so each lands in a level's new cases, or add it to a launch column. A coverage writer is adding the first five in intake and board (loop 25). (LS 3)
8. Model Registry (2.3), gcloud/bq/client libraries (1.2), zonal locations, and "semi-structured" have no content. 4.3 names Cloud Storage and Cloud SQL recovery, but its Try it is BigQuery time travel. 2.1 has no level where the player builds a query. (AC, LS 4)
9. Untaught product names appear as options at zero knowledge (intake-1 "Cloud SQL database", night-1 "one task DAG"). Describe by what it does; name it in the consequence. (LS 7)
10. The player never says the idea back. Add one generative step before the idea shows. (LS 6)
11. The opening question is never answered: why were Gus (41,200) and Bea (44,010) wrong? (LS 5, GD 3)
12. Levels run 1 to 2 minutes against a 5 to 8 minute target. Intake-2 has no incident. (GD 6)
13. The tour's Load step introduces six new words in one box. (VD 4, GD 5)

### Motion and visual (lowest: VD 5)
14. CRITICAL (demo): the launch chart clips its lane labels (Launch.tsx:13, L = 132); dots run past the right edge; sideways scroll at 1024. (VD 1, GD 7)
15. The dashed-to-solid build draw in docs/motion.md was never built (the `.draw` class is unused). In the launch, picking scrolls the diagram out of view. Make the diagram sticky. (VD 2)
16. In the tour, the diagram stays big on the data steps and pushes the grid below the fold. Shrink it to a strip; put the instruction above the grid; hide email on narrow screens. (VD 3)
17. Phone diagrams render text at 4.6 px. Use a vertical layout below 700 px. (VD 5)
18. Intake-1 nodes overlap; a passing launch's diagram drew no edges; "Ask yourself" stays after the result. (GD 7)
19. The ending has no visual payoff. Light City Hall, show the full system on Monday, merge the repeated speaker headers, and keep one button. (VD 8)
20. Smaller visual items: the Twist pill wraps; path labels spill out of their card; packets flow into a stale dashboard; the incident pulse loops forever; leftover PDE colours in the stylesheet; Kofi and Ines look alike; the bike icon overlaps "The Night Run" on a phone. (VD)

### Smoothness and access
21. Reloading mid-tour restarts at step 1. The tour's "Open your first level" dropped one player back to the start. (P22 2, VD 5)
22. Chips and options sometimes need a second tap (level 2 Run it, level 3 chips). (P22 7)
23. The clue owner buttons and launch option buttons have no accessible names. (GD 8)
24. "For the record" is glossed as a data term. Gloss terms only, and show definitions as a popover. (VD 7)
25. Ride-number buttons are 32 px tall. (VD 8)
26. The path's one Continue sits below the fold. (VD 5)

### Story and continuity
27. The rides table reads 30 MB in one place and 160 GB in another. The hearing grants access directly, but the window launch built BigQuery sharing. Gus's level 1 hook re-asks what the tour settled. Keep one continuity sheet of the city's numbers. (GD 8)
28. The same line belongs to Nell on the path and to Gus in night-1. On intake-1 Done, Gus talks about himself in the third person. (VD 3)
29. The tour grid shows rider emails, and the game only asks about them at the end. (P22 8)
30. Ride ids show as "7,781" in some tables. A `minutes` header sits over photo bytes. "Object table" is never defined. (VD 7, GD 7)
31. The window launch's keys column passes with both default and CMEK. Board.ts mentions Kofi before he is met.

## Round 1 (2026-12-07), still open
32. Bridged in loop 44 (the Clean step says why the tour cleans first). Was: the tour cleans the file before loading it (ETL), while the Intake teaches Google's advice to load first and clean inside BigQuery (ELT). Reorder the tour (Load, then Clean on the table) or bridge it in intake level 4. (opus accuracy)
33. Done in loop 41: the path's On call and level list have h2 headings.
34. Loop 42: on a phone the picker now comes before the diagram (first pick 1,755 px to 1,065 px down). The owner checks (434 px) could fold next.
35. Done in loop 40: the budget label has its own band.
36. Done in loop 46: the practice check (record screen). Was: a buyer wants an exam style mock check; the record screen (loop 39) shows per section readiness but no timed mixed check. (fable buyer)

## Done
- Loops 28 to 32: items 7 and 8 (every exam consideration guaranteed but client libraries; draft case held for the round 1 pacing verdict), item 31 (the window keys column is decided by the city key change order; Kofi speaks in intake level 3 before board names him). Cloud save and the coach wired. Data Fusion priced the same in every unit.
- Loop 3: AC findings 1 to 8 (wrong facts) fixed and verified by the panel.
- Loop 4:
  - The tour averages now come from the live rows (GD 5, LS 1).
  - The tile dates are honest (P22 3).
  - "Runs out" now has a reason (P22 4).
  - Blank shows as blank (P22 6).
  - "Nell does not wants" is fixed (P22 5).
  - Harbour has one spelling.
  - The tour's Continue buttons take focus (VD 6).
  - Panel headings no longer split inline bold text (VD 4).
- Loop 5:
  - The launch chart's lane labels sit above the lanes (VD 1).
  - "Ask yourself" hides after a result (GD 7).
  - The twist pill wraps (VD 4).
  - Reviewer: the sticky diagram could cover focused controls, so it was dropped; the chart scrolls below 560 px rather than shrink its labels.
- Loop 6:
  - A miss in Try it strikes the failed option, and the player chooses again (GD 3, LS 8).
  - Night-3 is cut to three options, and its right answer no longer spells out the mechanism.
  - A test caps Try it at three options.

- Loop 8: Check says which pick is missing (P22 7). "For the record" is no longer glossed, and definitions show inline (VD 7).
- Loop 9: hearing day rests on the launches and the morning, with a probation ending; City Hall lights; Monday shows every place built (GD 2, VD 8).
- Loop 10: the tour survives a reload; no box holds more than three new words; the grid leads on data steps (P22 2, VD 3, VD 4, GD 5).
- Loop 11: phone diagrams wrap layers into rows; labels at 11.5 px on a 375 px phone (VD 5).
- Loop 12: the dashed-to-solid build draw (VD 2, first half).
- Loop 13: two unscored new cases after Try it, at least one with a different answer; recall prefers unseen cases (LS 2 in part, GD 6 in part).
