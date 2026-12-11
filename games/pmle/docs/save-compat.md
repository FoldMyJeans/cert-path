# Save compatibility

The site redeploys on every push to `build/pmle`, so every change meets real players' saves. A save is one JSON
document: localStorage key `tycho.pmle.v1`, and for signed in players the Firestore doc `players/{uid}/games/pmle`
(field `save`, the same JSON as a string). Both load through `parseSave` in `src/engine/store.ts`:

1. `migrate` (`src/engine/compat.ts`) upgrades an older save to `SAVE_VERSION`, one version step at a time.
2. `repair` drops only parts in the wrong shape, never a whole save.
3. `settle` fills fields an older save did not have yet, once, and stores them.

A save newer than the build is unreadable: `load` keeps it aside under `tycho.pmle.v1.unreadable` and the cloud merge
keeps the local copy.

## The rules

- **Ids are permanent.** Unit, level, idea, incident variant and change order ids are stored in saves. Never rename
  or reuse one. To replace something, give the new one a new id and map the old id in `compat.ts`, the way
  `REPLACED_CHANGE_ORDERS` does; keep what cannot be mapped fairly under `archived`, never delete it.
- **Text is free.** Titles, briefs, lines, options and explanations are not saved; change them any time.
- **Results are stored when earned.** A launch record keeps par (`par`, `parBill`, `firstPar`, `firstMarks`) as judged
  when it was played. Screens read those fields; they never rescore a record, so a rebalance cannot take a win back.
- **A shape change needs three things**: bump `SAVE_VERSION` (and `GameState.version`), add a step to `migrate` that
  upgrades the previous version and never returns null for a valid one, and add a fixture of the old shape.
  Prefer adding optional fields to changing existing ones: a tab still open on the old build reads the save too.
  The storage key stays `tycho.pmle.v1`.
- **Fixtures are forever.** `src/engine/fixtures/saves/` holds saves real players had at past commits (`v1-<commit>-*.json`).
  Never edit or delete one. To add one, play the game through that commit's engine and write the state, as the v1 set
  was made.
  The v2 pair (`v2-3c1ff93-*.json`) is the v1 e889033 mid unit 2 and finished saves, loaded and written by the v2 engine.

## The tests

```
npx vitest run games/pmle/src/engine/savecompat.test.ts games/pmle/src/ui/cloudcompat.test.ts
```

`savecompat.test.ts` loads every fixture and fails when anything a player earned is lost: done levels, learned ideas
and their recall state, the open level, launch tries, first tries, bests and par, streak, history and practice checks.
It also fails when an id a fixture names no longer exists, and checks that load, save, load changes nothing.
`cloudcompat.test.ts` puts each v1 fixture in a stand-in Firestore and signs in through the real cloud save.
