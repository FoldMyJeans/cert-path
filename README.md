# Tycho

Tycho is a data intelligence game: everything a company does to turn raw data into answers and smart products, from collecting and storing data to analysing it and teaching machines with it. Each part of that is its own free, separate game, tied to one exam. Play any one first; none needs another. Today there are three, and more parts of data intelligence will get their own game over time.

| Game | Folder | Play |
|---|---|---|
| Associate Data Practitioner | `games/adp` | https://foldmyjeans.github.io/tycho/adp/ (in progress) |
| Professional Data Engineer | `games/pde` | https://foldmyjeans.github.io/tycho/pde/ |
| Professional Machine Learning Engineer | `games/pmle` | https://foldmyjeans.github.io/tycho/pmle/ (in progress) |

The landing page at https://foldmyjeans.github.io/tycho/ lets you pick one. Shared research and the quality bar are in `docs/` (see `docs/rubric.md`).

## Professional Data Engineer

A free learning game for the Google Cloud Professional Data Engineer exam. You run the data at Tycho, a fictional company that sells, ships, banks and plays. Something breaks, you find the cause, fix it, and build the system behind it.

It is not a question bank. Each level takes a few minutes: recall what is due, learn one idea by fixing a live incident, then spot the phrase in a scenario that decides the answer. Each unit ends in a launch, where you design a whole pipeline from blank and it is scored against every design that could have been built.

**Play it:** https://foldmyjeans.github.io/tycho/pde/

### Status

Playable, all five exam sections. Pre-release: no real learners have used it yet.

- **20 levels** in 5 units, one per exam section, each built on a live incident with at least 3 variants for spaced review.
- **5 launches.** Each design is scored on four checks (the job, speed, budget, security) against the full space of possible designs. Par is the cheapest design that passes all four.
- **9 change orders.** After a launch passes, the business changes one fact and your own design comes back to fix.
- **On call**: spaced review with FSRS, scheduled to an exam date.
- **80 source facts**, each tied to a Google Cloud doc page and a check date. See `games/pde/src/content/facts.ts` and `games/pde/docs/facts/`.
- **Exam guide coverage**: every one of the guide's 19 objectives is taught somewhere. See [games/pde/docs/coverage.md](games/pde/docs/coverage.md).

Known gaps:

- Section 2 (ingesting and processing data) is about 25% of the exam but 15% of the levels.
- No outcome data yet. The next step is real candidates, not more reviews.

## Run it

```
npm install
npm run dev:pde     # or dev:adp, dev:pmle
npm test            # shared code plus the game this branch owns (TYCHO_GAME=all for every game present)
npm run build       # landing page plus this branch's game, into dist/
```

`npm test` runs the content gates: every incident has three or more options, no answer sits in one slot too often, every launch beats random and rule-based guessers, every exam objective is covered, and every fact was checked against its source in the last 365 days. A fact over 365 days fails the build on purpose; one over 180 days is listed as a warning in the deploy's job summary (see `docs/process.md`).

## Wording

Product names follow Google's 2026 naming (for example Knowledge Catalog, Managed Service for Apache Airflow, Storage Write API). The exam guide may still use older names.

Unofficial. Not affiliated with or endorsed by Google. Tycho, the company in the game, is fictional. Prices come from the game's own model, not quotes.

## Licence

All rights reserved. The code is public to read, not to reuse. See [LICENSE](LICENSE).
