# Tycho ADP: design (round 1, 2026-12-06)

The Associate Data Practitioner game. A separate game from the Professional Data Engineer one: its own city, cast, tutorial, map, story and save (`tycho.adp.v1`). It shares the Tycho brand, the engine ideas and the design system. Council notes: `council-story.md`, `council-learning.md`, `council-game.md` in the session notes folder; the decisions below are what was kept.

## The bet in one line
The analyst's job at game scale: take messy files to numbers an outsider can check for themselves, then make it run every night and keep it safe. Every graded moment is a decision on real looking data with a visible consequence.

## Who it is for
18 to 35, no data background. The landing page calls ADP "the place to start if you are new to data". So the game assumes nothing: not record, not table, not query.

## Story
**Logline.** Tycho Bikes has 12 weeks to prove to the city that its bikes are where riders need them, or it loses the contract. You are its first data hire, and you turn messy files into numbers the city can check for itself.

**Setting.** Port Alder (invented). 60 stations, 900 bikes. The contract has two tests a player can repeat from memory: no station empty for more than 15 minutes in rush hour, and every district counted on its own. The drama is the 5:00 van run every morning; the hearing is only the day it is counted.

**Cast.** Each owns one want, one launch check and one concern in Find the clue.
| Who | Role | Wants | Check | Voice |
|---|---|---|---|---|
| Ines | Port Alder transport office | right | Is the answer right | "For the record..." Brings her own count. Never an obstacle. |
| Gus | Operations, runs the vans | on time | Is it ready in time | Every line has a time in it. "Vans leave at 5:00." |
| Nell | Founder, ex mechanic | simple | Can we run it ourselves | Counts the parts. "Do not build something that needs me at midnight." |
| Bea | Finance | cheap | What it costs | Converts costs into bikes. |
| Kofi | Rider support and privacy | safe | Who can see it | "Who else can see this?" Pictures one rider. |
| Depot | The night log | | | Neutral incident reports. |

**Arc.** Four units of three weeks each. Each launch builds a place that later incidents happen in.
1. Weeks 1 to 3, *The Intake* (exam section 1). Three people give three ride counts. Launch: one count Ines can reproduce.
2. Weeks 4 to 6, *The Depot Board* (section 2). The 96% average hides an empty east side. Forecast, governed numbers, a dashboard the city can open. Ines: "by 6:00, without a person sending it."
3. Weeks 7 to 9, *The Night Run* (section 3). A clock alone fails; a step fails silently. Launch: it runs itself; you take a week off and Nell reruns a failed step.
4. Weeks 10 to 12, *The City Window* (section 4). The first share includes names; Ines sends it back because she wants less. Launch: the city sees what it needs and nothing more.
5. **Finale, hearing day.** A 5:00 to 9:00 shift with one incident at each place, then the hearing in four lines: Ines shows her own screen, and her numbers match. Epilogue: "Monday, week 13."

Story budget (Crystal Island rule): no cutscenes, a brief is two lines, an incident line under 25 words, under 20 seconds of story per level.

## Tutorial: "From a mess to an answer" (about 4 minutes)
Count, Ride, Clean, Load, Ask, Show, The map. Opens on Nell and three different ride counts. One graded moment: a bad value becomes 0 or stays blank, and the average moves (11.3 against 13.2). Ends on the route map with the four stops and City Hall, then straight into level 1 with no menu between. Terms named only after seen: record, file, CSV, row, column, duplicate, null, data type, cleaning, bucket, load, schema, table, dataset, warehouse, query, SQL, dashboard, pipeline. The tutorial's idea ("count each ride once, leave unknowns blank") is a real idea with incidents, so level 1 opens with recall of it.

## The map: a bike route
Four stations (one per exam section, with its weight), City Hall at the end. Built stops solid, unbuilt dashed. Levels are docks along each stop. Replaces PDE's unit tabs and Tycho's cloud.

## Level (5 to 8 minutes), same beats as PDE
Brief (cast hook) · Incident (spaced recall, sure or not sure first) · Try it, then see it (one graded pick, the diagram and the analyst's artefacts play it) · Find the clue (tap the deciding phrases, name whose concern) · Done (the part holds under load).

**New for ADP: the analyst's artefacts.** Any picture of the system can carry a table slice, a query with what it read and cost, or a dashboard tile with a freshness stamp. The failure shows in the artefact before the text says it: a struck duplicate row, "Read 2.1 TB", a tile stamped "data from Saturday".

## Launch: checks arrive with their owners
| Unit | Launch | Checks |
|---|---|---|
| 1 | The Intake | Ines, Nell, Bea |
| 2 | The Depot Board | + Gus (4) |
| 3 | The Night Run | Ines, Gus, Nell, Bea (4) |
| 4 | The City Window | + Kofi (all 5) |

Why: a beginner meets one new judge at a time (learning council), and Nell's "simple" check is what makes this the associate exam, which rewards the managed, no code, fewest moving parts answer. Bea scores cost only once Ines (and Gus, where present) pass. The result chart plots every buildable design; par is the cheapest that passes every check. Bots (cheapest, priciest, most managed, least access, first, last) never pass all.

Scaffolds fade: unit 1 launch shows a worked hint per column, unit 2 starts half built, unit 3 blank, unit 4 blank plus a one line reflection.

## Levels (21), mapped to the exam guide v1.0
| Unit | # | Title | Idea | Runner up | Objectives |
|---|---|---|---|---|---|
| Tour | 0 | One count, three answers | Count each ride once; an unknown stays blank, never 0 | Make it 0 | 1.1 |
| 1 The Intake | 1 | Three kinds of file | Match where data lives to its shape and how it is read | Everything in BigQuery | 1.2 |
| | 2 | The file that knows its columns | A file that carries its own schema (Avro) loads without guessing | NDJSON with auto detect | 1.2 |
| | 3 | Name the destination | Pick the transfer tool by where the data must land | Data Fusion for a scheduled SaaS load | 1.1, 1.2 |
| | 4 | Load first, clean inside | ELT: load raw, clean with SQL in BigQuery; ETL only when something must never be stored | Clean with Dataflow before loading | 1.1, 3.1 |
| | 5 | Rules that check for you | Data quality without code: a quality scan's rules | A Dataflow job that checks rows | 1.1 |
| 2 The Depot Board | 1 | Pay for what you read | Filter on the partition column and pick columns; LIMIT is not a cost tool | Add LIMIT | 2.1 |
| | 2 | One number, every tile | One governed metric: a LookML measure, defined once | A view per dashboard | 2.2 |
| | 3 | Who opens, whose login | Data Studio: sharing is who opens; data credentials are whose login queries | Give every viewer table access | 2.2, 4.1 |
| | 4 | Tomorrow at 8 | Forecast over time with ARIMA_PLUS and ML.FORECAST | LINEAR_REG | 2.3 |
| | 5 | Four hundred emails | No labels and a text task: a pretrained model through a remote model in BigQuery | Train a classifier | 2.3 |
| 3 The Night Run | 1 | One statement at 4:30 | One SQL statement on a timer is a scheduled query | Managed Airflow | 3.2 |
| | 2 | When the file lands | An event trigger (Eventarc to a Cloud Run function), not polling | A job that checks every minute | 3.2 |
| | 3 | SQL stays home | Chained SQL inside BigQuery is Dataform; data in motion is Dataflow | Dataflow | 3.1 |
| | 4 | Steps in order | A few service calls in order: Workflows; many products and backfills: Managed Airflow | Managed Airflow | 3.2 |
| | 5 | Somebody hears | An alerting policy in Cloud Monitoring tells a person; logs say why | A dead-letter topic | 3.2 |
| 4 The City Window | 1 | Where it runs, where it lives | Querying needs Job User on the project and Data Viewer on the dataset | Editor on the project | 4.1 |
| | 2 | Hide the column | A policy tag hides one column with no extra views | An authorized view | 4.1, 4.4 |
| | 3 | Older and colder | Storage class by how often it is read, lifecycle rules and expiration delete on time | Archive for data read monthly | 4.2 |
| | 4 | Undo | Time travel and snapshots for BigQuery; replicas and dual regions for losing a place | Object versioning | 4.3 |
| | 5 | Whose keys | Default encryption unless keys must be yours: CMEK in Cloud KMS | CSEK | 4.4 |
| | 6 | Less, on purpose | Share with BigQuery sharing; find and understand with Knowledge Catalog | Export a copy | 4.1 |

A coverage test keeps every one of the 11 objectives taught somewhere (`src/engine/coverage.test.ts`, `docs/coverage.md`).

## Product names
The exam guide v1.0 uses older names. The game uses the current name and gives the old one once, at first naming and in the glossary: Data Studio (was Looker Studio), Managed Service for Apache Airflow (was Cloud Composer), Managed Service for Apache Spark (was Dataproc), BigQuery sharing (was Analytics Hub), Knowledge Catalog (was Dataplex), Cloud Run functions (was Cloud Functions), Agent Platform (was Vertex AI). Sources in `exam-guide.md` and the facts table.

## Visual identity
Same Tycho system, three differences: the table grid is the core artefact (mono, tabular figures, toned rows with text labels); a teal course accent `#0B6B74` for chrome only (the route line, built stops), never for state; the route map in place of the path's cloud.

## What we do not build
Seats (one role: the analyst). Leagues. Typing SQL from blank. Sound by default. A separate review deck.
