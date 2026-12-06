# Design system (round 2, 2026-12-05)

Decisions from the first review council (game design, learning science plus exam accuracy, visual design, copy). Change these only on purpose.

## Signature: dashed until you build it
Anything not built yet is a 2px dashed outline. Built is solid. It runs through the logo (the last dot is dashed in the current course's colour), the course cards (a mini pipeline, part dashed), the path, Tycho's cloud and the level complete moment. Later: small packets moving along built lines.

## Platform brand (neutral)
- Ink `#16181D`, page `#F7F7F4`, card `#FFFFFF`, line `#E4E4DE`, muted text `#4A4A45` and `#6A6A64`.
- Logo: the Tycho mark. The old four dots on a line, re-set as a T: three ink observations on the crossbar, the fourth hanging below as a dashed blue ring, the next one not observed yet. Wordmark: lowercase "tycho", Figtree 800, tracking -0.02em, ink. Files and rules in `design/brand/` (see its README). Never four colours at equal weight in a row (that reads as Google's mark).

## Google theme (near Google, never Google's exact tokens)
- Blue `#2F6FEB` (fills, buttons with white text, 4.6:1), blue text `#1F57C3`, deep `#16418F` (focus ring).
- Green fill `#22915A`, green text and buttons `#17733A`, green surface `#E3F4EA`.
- Red fill `#E0483B`, red text `#B3261E`, red surface `#FFF4F2`.
- Yellow fill `#F2B21B`, text on yellow surfaces `#6B4A00` / `#3D2B00`, surface `#FFF6E0`.
- Greys: page `#F6F8FB`, line `#E4E8EE`, strong line `#C9CFD8`, locked `#B9BFC8`, dashed graphics `#767C85` (3:1 on white), muted text `#5A6270`, body text `#3C4350`.
- No Material components, no Google Sans, no Cloud Console look.

## Characters (fixed across every vendor theme)
- Dana, CEO, wants it faster: indigo `#4338CA` on `#E0E7FF`.
- Priya, CFO, wants it cheaper: plum `#9D2E6B` on `#F9E3EF`.
- Theo, security, wants to know who can see it: slate `#334155` on `#E2E8F0`.
- Flat geometric busts built from circles and one body shape. Never the theme's meaning colours (blue = done, green = right, red = incident).

## Type
- Figtree, weights 500 (body), 650 (labels, buttons), 800 (headings, display).
- Sizes: 13, 15, 17, 20, 26, 34, 56. Speech bubbles 20/30.
- JetBrains Mono for logs and tables only.

## Shape and depth
- Radii: 8, 14, 24, pill.
- Cards flat with a 1px line. Only primary buttons get a `0 3px 0` shadow. No 6px toy shadows.
- Focus: `outline: 3px solid` deep blue (ink on platform screens), offset 3px. Targets at least 44px.

## Level rules (from the review)
- One loud thing per screen: Continue.
- Recall is an incident: a log, a 20 second flashcard, self grade, "Resolved in 0:14".
- Build: options name things and describe behaviour; they never hint the answer. First attempt is graded. A wrong pick shows the consequence (duplicate rows, a stale dashboard), then the right answer and why it beats the runner up. No retry; the miss comes back in Recall.
- Find the clue: every word is tappable. A miss explains why that word does not decide it. Use contrasting cases across a level (Build needed exactly once; the clue scenario allows duplicates, so at least once wins).
- The new idea of the level is what Build and Find the clue practise. Other topics come back through Recall.

## Copy
Plain and sharp, point first, no dashes, no exclamation marks, no hype words, no "mock". "Find the clue", not "spot the tell" (poker slang). Current product names first.

## Unit launch (round 3)
- The last node of every unit. A new Tycho business, a fresh brief, every part of the pipeline starts dashed. The player builds it from blank.
- Four checks, one per voice: the job, Dana (speed), Priya (the cheapest design that does the job for Dana), Theo (least access). Priya does not depend on Theo, so one mistake costs one check.
- The running monthly bill is visible while building. Trading cost against the other checks is the game.
- The first launch is scored. Relaunch is allowed so the player sees it live, but the badge keeps the first score and the last marks stay visible, dashed, while they rework.
- Misses are shown on the diagram (the live map turns red: "empty", "up to an hour behind"), then explained in the brief.
- The result plots every distinct design (63 in Unit 2) as one dot on a bill axis, yours ringed in ink. Lead with one sentence: "Yours: $390 a month. The only one of 63 that passes all four."
- A part that a choice makes unnecessary shows as solid grey "Built in", never dashed. Dashed only means not built yet.
- Bills come from a simple price model and say so on screen. Relative order must teach the right lesson; absolute numbers are not quotes.

## First incident, onboarding (round 4)
- Home's first button opens one level that needs no cloud knowledge: two apps share one Pub/Sub subscription, so the counts 412 and 389 add up to the 801 orders sold. The arithmetic is the clue.
- It teaches the loop without a tutorial: Find it (click the numbers), Fix it (preview a fix dashed on the diagram, then Run it; the first run counts), Keep it (play the first Recall card, grade it, see its schedule).
- Show, then tell. Orders move as packets on the diagram: alternating between apps when they share a subscription, forking to both after the fix. Wrong fixes play out on the diagram ("250 + 551 = 801. Still split.", "4 publishes failed").
- Counts stay "?" until the player finds the numbers in Dana's message, so the clue is never on screen twice.
- Packets stop and nodes stop sliding under prefers-reduced-motion.
- The diagram scales with its column (container query units), so it fits at 1280px.
- It is an incident, not an outage: nothing went down.

## Desktop widths (round 5)
- Every screen works at 1024, 1280 and 1440 with no sideways scroll. Below 1024 is the phone layout, still to come.
- Path: the path column is 480px. Tycho's cloud stays beside it at every desktop width. When its panel is under 690px it switches to a vertical layout (container query), never drops below the path. In the real app, scroll the current level into view on load.
- Launch: click a dashed part of the pipeline to build it, and its three options appear underneath. After each pick the next empty part opens. This replaced four option columns that did not fit at 1024. On narrow cards the slot labels hide once a part is built.
- Side panels use clamp() widths (Onboard 340 to 480px, Launch brief 300 to 380px) so the main area keeps its room.
- Diagram text never drops below 12.5px. Node labels may wrap; they never clip.
- Check a screen locally with `design/preview/index.html?f=<file>.dc.html` served over http (for example `py -m http.server` from `design/`). It renders holes, sc-for, sc-if and clicks, close enough to judge layout.
- The `w1024-*.dc.html` files are generated copies for the canvas row "At 1024px". Edit the originals, then regenerate.

## Share card (round 7)
- One card per unit launch, opened from Share on the launch result. Levels and streaks get no card: only a working system is worth posting.
- v1 is download and paste: a 1080 × 1350 PNG made in the browser (4:5, the tallest shape LinkedIn's feed shows uncropped), editable post text, Open LinkedIn, then alt text to copy. Nothing is uploaded. LinkedIn's share link takes only a URL, so text cannot be prefilled there. `linkedin.com/feed/?shareActive=true` opening the composer is undocumented: test it before relying on it.
- Later: a 1200 × 627 link preview (og:image) for a public share page. It needs the domain and an image function, so it waits.
- Headline says "I designed", never "I built" plus a company name: on LinkedIn that reads as work history. The kicker says "study game" and "fictional" before the headline.
- No course or exam name as a badge next to the Tycho name, no vendor logos, no pass prediction. The footer and the post text both say unofficial and not affiliated. The post text ends with the game's link.
- Every stat names its target or source ("map update, target 10 s", "game price model"). The score is always the first launch. A 3 of 4 card says which check missed and what fixed it, in one line.
- Nothing under 26px on the 1080 card, so nothing is under 13px in the feed. The dialog shows the card at 0.5 (0.4 when the dialog is under 900px), close to its feed size.
- Dialog: Download image is the one primary button. One polite live region announces each action ("Image downloaded", "Post text copied", "Alt text copied"). Close is a button; Escape closes, Tab stays inside, focus returns to Share.
- Dark card tokens (on ink `#16181D`): text `#FFFFFF` (17.8:1), secondary text `#A3AAB5` (7.6:1), body `#C9CFD8` (11.3:1), proof line `#E4E8EE` (14.4:1), pass score `#6FD39C` (9.7:1), dashed logo dot and packets `#5B8EF0` (5.6:1), divider `#2B2F37` (decorative). A 3 of 4 score stays white on purpose: no colour judges it.

## Exam date (round 8)
- One optional date per course, off by default, kept on this computer only, never on a share card. Set from "Set an exam date" above the unit on the path. Once set, that strip shows "Exam Sat 30 Jan · 56 days left" and an "Exam plan" button that opens the dialog of the same name.
- The scheduler never changes. FSRS already keeps a card at or above its 0.9 target until its due day, so pulling reviews toward the date adds load and almost no retention. A date adds two things only: the pace check and final review.
- Final review: ideas in the course ÷ 15 days, rounded up, from 1 to 5 days (3 for Professional Data Engineer, 44 ideas). Every idea built so far comes back once as a short incident, weakest (lowest stability) last, first thing each day. New levels stay open; final review comes first.
- Pace is minutes in this course over calendar days since the later of first play and 14 days ago. Under 3 days of play, or no play in 14 days: no verdict, only "No pace yet. Play a few more days and a pace check shows here."
- Verdicts: "On pace" (green) when the pace finishes the path before final review starts, "Behind pace" (amber, never red) otherwise. Above 45 minutes a day the Behind sentence changes to "Play what you can". "On pace" never means ready or likely to pass. "Path done" when every level is finished early; Recall carries on.
- The verdict lives on the Home course card (13px row) and in the dialog only. The path strip shows the date and days left, plus a "Final review" pill during final review. Continue never changes because a player is behind: no streak loss, no lock, no nag.
- Behind copy never tells the player to rebook a paid exam. It gives the minutes that finish in time and says levels not reached stay open after.
- The dialog: "Exam day" native date input (min today, so an exam today works), three stats (days until the exam, time left to play, minutes a day to finish in time), one status sentence. No timeline: it repeated the stats. Save and Cancel; Close, Escape and a Tab trap; focus returns to the opener.
- One polite live region on the page, outside the dialog. A date change announces the verdict and the minutes ("Behind pace. 23 min a day finishes in time."). Save announces "Exam date saved: Mon 21 Dec."
- After the date: the strip asks "Exam was Fri 4 Dec. How did it go?" with Passed and Set a new date, for 7 days. Continue stays. Passed clears the date ("Passed. Well done. The exam date is cleared."). Not passing needs no button: Set a new date, or Remove date in the dialog.
- Everything is derived from the date and play history each time, nothing else is stored, so changing the date often costs nothing. Each dated course has its own pace; no combined total in v1.
