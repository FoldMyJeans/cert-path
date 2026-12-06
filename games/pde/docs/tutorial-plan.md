# Tutorial plan (2026-12-06)

Rule: a new player knows nothing about data. Each course opens with its own short tutorial (about 3 minutes) that shows the whole picture before the first incident. Depth grows after that.

## Why
A beginner playtest (Haiku, low effort, playing a 24 year old retail worker) got the opening right by pattern matching and could not say what the game teaches. They did not know: message, topic, publish, retention, instances. They asked for a shop example first. Research on open learning games is in research-learning-games.md.

## New first-visit flow
1. Landing: pick a course (Professional Data Engineer now, Associate Data Practitioner next).
2. That course's tutorial.
3. The current first incident ("Half the orders are missing") becomes level 1 of the course.

## Professional Data Engineer tutorial: "How data moves"
One shop, Tycho Market. One diagram that grows one box per step. Every box is already built except the one the player adds (Untrusted). A "done when" line ticks live (Oh My Git). Each word is named only after the player has seen what it does.

1. **Source.** A sale happens and a receipt appears: order 1042, 2 items, $38. The player taps Checkout to see it. Named: data source, record.
2. **Move.** Shipping needs every order. The player drags a link from Checkout to Shipping. Then Rewards needs every order too, and the player learns each reader needs its own copy. Named: pipeline, message, topic, subscription.
3. **Store.** Dana asks how many orders were sold last month. The messages are already gone. The player drops a table under the stream to keep them. Named: warehouse, table.
4. **Use.** The player picks Dana's question from three, and it runs as a query that draws a bar chart. Named: query, dashboard.
5. **The map.** The whole diagram is shown with four labels: Source, Move, Store, Use. "Every level is one of these four breaking." Then Continue goes to level 1.

Help when stuck, in three steps (Learn Git Branching): restate the goal, then a hint, then show the answer and ask the player to confirm it. A wrong pick gets its own reply that says what that pick would really do (Exercism).

## Associate Data Practitioner tutorial
The same four boxes and the same engine, with an analyst's job. Step 2 becomes "clean" (a duplicate order and a blank price), and step 4 becomes a report Priya reads. It is written when that course is built.

## Pass bar (playtest ladder)
- Haiku, low effort, no outside knowledge: finishes in under 4 minutes, names the four boxes in its own words, and then answers level 1 as "sure" for the right reason.
- Haiku high, then Sonnet: no step feels slow. They can skip ahead.
- Opus: the tutorial can be skipped in one tap, and level 1 still feels worth playing.
