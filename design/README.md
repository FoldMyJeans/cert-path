# Design

Screen designs live on a private Claude design canvas: https://claude.ai/artifact/9h3Q26UUxpkY1dvPfhRLSa

`canvas/` is a copy of its source files (one `.dc.html` per screen plus `canvas.json`), kept here so the design history lives in git. The canvas is the live copy; refresh this folder after each design round.

Screens (round 2, Google theme, desktop first):
- `Home.dc.html`: neutral platform brand, "Fix Morris's first outage", vendor-themed course cards.
- `Main.dc.html`: the course path with Morris's cloud beside it.
- `Incident.dc.html`: level step 1, recall as a 20 second incident.
- `Level.dc.html`: level step 2, build (pick the writer; wrong picks show duplicate rows).
- `Tell.dc.html`: level step 3, find the clue (every word tappable).
- `Complete.dc.html`: level complete.

Design rules: [../docs/design-system.md](../docs/design-system.md).
