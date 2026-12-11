# Playtest notes: Jordan (p2, round 2)

Persona: Jordan, 31, growth marketing analyst, Excel/Sheets/Looker, no ML, no code. Plays Hades, Into the Breach, Factorio, Balatro.

Setup: my `npx vite --port 5192 --strictPort` failed because port 5192 was already held by another process (PID 11832, not started by me). It serves the same game, so I played on it and did not touch it. Browser tab had old saved progress (week 13 of 13, 6 models live); I ran localStorage.clear() once and reloaded. Fresh start confirmed: landing shows only "Start playing".

---

## 1. Landing page
- Screen: "Learn machine learning by building it. It prepares you for the Google Cloud Professional Machine Learning Engineer exam." One button: Start playing. Sign in with Google top right (ignored).
- Jordan: clean, no fluff. Good. Promise is clear. Clicking Start.

## 2. Intro, screens 1 to 5 (text-only story cards)
- S1 "This is you." New engineer at Tycho (shop, delivery, bank, clinics, games studio). Heading says "This is you" but there is no picture of "you". Small miss: the line promises a character and shows a paragraph.
- S2 "Tycho has a problem." 20 years of data, decisions by gut feeling. Jordan: relatable, this is literally my company.
- S3 "The way out is to learn from that data." Defines MODEL: "a rule that predicts the next one". Good: plain definition before use. Understood.
- S4 "What you will do." Loop: find the clue in a team's request, build the part, check on cases the model never saw, report back. Clear loop, like a mission brief. Good.
- S5 "You learn as you go. Nothing to know before you start. A short tour comes first." Button: Start the tour.
- Jordan: 5 plain cards, about 30 seconds. No fluff, no talking down. Plain text walls though, no visuals at all; feels like a slide deck, not a game yet. Mission clarity: high.

## 3. Tour > How a model learns 1 of 6 "A gut call"
- Asked: delivery team wants to warn customers before a late parcel leaves. Only info: distance from depot. Call Late / On time for 6 parcels.
- Did: 42 km Late, 8 On time, 35 Late, 12 On time, 47 Late, 6 On time. Not guesses really, common sense (far = late). 6 of 6 right.
- Payoff: "every late parcel traveled more than 30 km. Nobody told you a rule... a pattern started to show." Then "Write the pattern down".
- Jordan: clear and fast, instant feedback per click (good). But the intro says "it is fine to be wrong: the point is to see how far a guess gets you", and then a guess got me 100%. The lesson I took is "gut works", the opposite of the stated point. Too easy to feel like a puzzle. Also the distances are so far apart (6-12 vs 35-47) that there is no tension. One borderline parcel (say 29 km late) would teach more.
- Understood: yes (pattern from examples with answers = learning). No new terms.

## 4. Tour > 2 of 6 "Your rule"
- Asked: drag a black line on a strip of 8 past parcels (dots = on time, squares = late). Past the line you call late. Aim for 6 of 8.
- Did: line started at 44 km (4 of 8). Dragged to 28 km. 6 of 8, target hit. Took one try.
- Feedback: "No single line gets all 8. 2 parcels break the pattern, and real data always has a few odd ones out." Then "Your line is a model: a rule learned from examples: it takes what you know about a parcel, its distance, and gives an answer."
- Jordan: DELIGHTED. This is the first real game moment: a direct-manipulation puzzle with live score, like a funnel cutoff in Sheets. The "you cannot get all 8" reveal is honest and useful. Definition of model lands because I just built one.
- Nit: stage 1 told me "every late parcel traveled more than 30 km", then this strip has late parcels at ~11 km and ~21 km. It is a new set of parcels, but nothing says so; for 2 seconds it felt like the game contradicted itself.
- Visual: chart is clean, legend clear, check/cross marks per point are great feedback.

## 5. Tour > 3 of 6 "The machine"
- Screen: table of 10,000 past parcels (distance, weather, weekday, "late? LABEL"). Animated chart: % wrong falls from 54 to 9.7 over 6 tries. Result: dry days late past 24 km, rain late past 18 km.
- Then "What you just saw" defines example, features, label, training (underlined, look like glossary links).
- Did: watched only (no input), about 6 seconds.
- Term before teaching: the column header says "late? LABEL" before "label" is defined. Defined 6 seconds later on the same screen, so minor.
- Jordan: the definitions are crisp and tied to the table I am looking at. "Features" = the columns it reads: I get it instantly, it is like the columns of a pivot. Nice that it calls out what MY line missed (weather). Passive though: I watched a chart animate. Would like one click (e.g., "add weather" toggle) to feel the machine beat me.
- Odd: "54% wrong" at try 1 is worse than my 6 of 8 line (25% wrong). Not explained why the machine starts that bad. Small thing.

## 6. Tour > 4 of 6 "Which rule ships"
- Asked: ship my line (6 of 8 past) or the intern's 3-zone rule (8 of 8 past). "No penalty either way."
- Did: shipped my line. Reasoning as Jordan: the intern's rule looks like someone over-reading a noisy A/B test; I have been burned by that. Also the previous screen literally said "real data always has a few odd ones out", so the game telegraphed it.
- Monday: 8 new parcels. My line 5 of 8, intern 3 of 8. Defines training data, overfitting, holdout rows / test set, prediction. Terms are clickable; clicked "overfitting" and an inline box opened: "Fitting the past examples so tightly that the model fails on new ones, like the intern's rule." Nice: glossary stays in place, no page jump.
- Jordan: best screen so far. The key idea ("what counts is how a rule does on parcels it has never seen") is the same as my A/B holdout. I could explain overfitting to a friend now. Did not test what happens if you pick the intern (no penalty), so cannot say if the wrong path teaches as well.
- Note: 4 new terms on one screen (training data, overfitting, holdout, test set, prediction = 5). Dense but each is one line and tied to what I just saw.

## 7. Tour > 5 of 6 "Who you build for"
- Screen: hub map, Kepler (my team) in the middle, 5 businesses around it. Tap each to meet. Each card: one pain + what Kepler builds + which unit.
  - Market: returns cost $11 each; model spots a likely return before packing (units 1 and 5).
  - Freight: "A notebook claims 99% on late parcels. Nothing scores 99%." Late-parcel warning (unit 2).
  - Play: training quote cost more than Kepler in a month; picks next level per player (unit 3).
  - Bank: card swipe gives 100 ms; fraud check (unit 4).
  - Care: wrong for one patient group = harm; orders refill and triage queue (unit 6).
- Quick check: whose model has 100 ms? Answered Bank. Right.
- Jordan: this is a good "world map" moment, like a Hades hub. Each business has a stake in one line; I want to see these play out. The quick check is trivial (recall from 5 seconds ago), but it is short.
- Terms before teaching: "notebook" (Freight: "A notebook claims 99%") — I read it as a paper notebook; probably means a coding notebook. "milliseconds" is fine (everyday). "triage" fine.
- Unit 1 is called "First models", unit 2 "data", unit 3 "Bigger models", unit 4 "Serving", unit 5 "Pipelines", unit 6 "Watching". "Serving" as a unit name means nothing to me yet.

## 8. Tour > 6 of 6 "Your job"
- Screen: framing. Board gave Kepler 13 weeks to put 6 models live. Week 1 of 13, 0 of 6. Six units listed. Note: Vertex AI renamed to Agent Platform. First ticket: Market wants to know which orders are likely returned before packing.
- Terms before teaching: "SQL" ("a few lines of SQL") — Jordan has heard of SQL from the data team but cannot write it. "drift" ("Watching live models for drift"). "Vertex AI" / "Agent Platform" — names with zero explanation of what the product is. "Pipelines", "retraining", "releases". It is a roadmap, so OK-ish, but it reads like a syllabus.
- Jordan: the 13-week clock and "6 models live" goal is a real mission. I like a counter I can fill. The name note about Vertex AI is useful for the exam (docs will say Vertex), but I do not know what either is yet.
- TOUR overall: about 5 minutes. Stage 2 (drag the line) and 4 (overfitting on Monday) were excellent. Stage 1 too easy, stage 3 passive. I feel I understand model, feature, label, training, overfitting, test set. That is more than a week of meetings taught me.

## 9. Unit 1 First models > Level 1 "Which orders are returned" > Intro
- Screen: ticket card (Market pays $11 per return, predict likely returns before packing). "New on this page": BigQuery = "a spreadsheet the size of a warehouse"; Classification = "a mail sorter for rows". A "This level" paragraph that repeats the Kepler/13 weeks/6 models welcome for the THIRD time. Right side: a "Where this sits at Tycho" flow (Orders table 40,000/day -> Not built yet x3 -> Warehouse; returns desk, return photos, support chat). Buttons: Start, "I know this: test out". Header: Team, Ask the coach, stepper Try it / Done.
- Jordan: analogies are good and short (I like "spreadsheet the size of a warehouse"). The repeated welcome paragraph is padding; I just read it twice. The "Not built yet" boxes are an intriguing tech-tree tease (Factorio vibe) but with no labels I can't tell what they will be.

## 10. U1 > L1 > Try it
- Screen: table of orders (price, size, category, past returns, returned? LABEL; new order 88213 = ?). Part 1: sort 4 questions into Classification / Forecast / Clustering. Part 2: pick A forecast, B classify, C group shoppers. "A guess is fine."
- Did: alike shoppers -> Clustering; returned yes/no -> Classification; returns next week -> Forecast; which of 4 return reasons -> Classification (GUESS: the mail-sorter analogy said "one slot or the other", which sounds like only 2 slots, so 4 reasons was a coin flip between classification and clustering). Then picked B. Run it.
- Result: "Your pick, right." Model gives order 88213 a 41% chance of return. Explains why not forecast / clustering. Shows SQL: CREATE MODEL market.returns OPTIONS(model_type='logistic_reg', input_label_cols=['returned']). Picture cards per model type with links to Google pages/videos.
- Problems:
  - The sorting exercise gave NO feedback per card. I never learned if "4 return reasons" belongs to classification. That was the one card that actually tested something. Wasted learning moment.
  - Terms before teaching: "regression" appears in parentheses ("a number (regression)") with no analogy, unlike the other three. "logistic_reg" in the SQL, never explained. "ARIMA_PLUS" in a link title. "SQL" again. "CREATE MODEL" shown as code; I can't read code, but it is short enough to feel like a formula.
  - Busy: the right column is long (table, sorter with 12 buttons, 3 options, picture cards) and needs a lot of scrolling.
- Good: "You will see what happens either way" removes fear. The "why not the other 2" explanation is clear. The 41% chance per order is a concrete, useful output I could pitch to my boss.
- Understood: yes, classification = yes/no per row with a %; forecast = a total over time; clustering = groups with no answer column.

## 11. U1 > L1 > Done (debrief)
- Screen: "Monday, 6 am": table of Monday's orders scored (47% amber, 2%, 11%). "It works. CREATE MODEL ran for 4 minutes... now runs in BigQuery". How we know: on 10,000 held-out orders, the ones given 50%+ were returned 61 in 100, the rest 3 in 100. Optional one-liner in my own words ("shown back to you the next time an incident uses this idea"). 3 True/False.
- Did: wrote "They asked yes or no per order and we already have past answers, so it's a sorter not a total". T/F: F, T, F. All 3 right (third was reasoning from "a number (regression)", half a guess).
- Feedback per false item with "why". "The idea, said right" summary. Sources with "Why click" blurbs. "Say it at work" quote from the research scientist Mirae.
- Jordan: the "61 in 100 vs 3 in 100" proof is exactly how I would sell a model to my boss: lift, in plain numbers. Love it. The T/F is fast. "Your line is shown back to you later" is a neat hook.
- Term leak: the source blurbs mention "TimesFM", "K means", "AI.FORECAST", "SELECT". These are optional reading, so low severity, but they look like a wall of jargon at the bottom of an otherwise clean page.
- Level 1 overall: ~4 min. Mission clear. Taught before asked (mostly). Sorting cards needed feedback.

## 12. U1 > L2 "Right 96% of the time" > Intro
- Mirae: model is right 96% but missed 264 of 400 returns. How can both be true? New on page: Threshold (smoke alarm sensitivity), Class weights (rare test questions worth 10 points). Repeated "This level" recap.
- Jordan: GREAT hook. I know this from conversion rates: if 2% convert, "nobody converts" is 98% accurate. Felt smart, not talked down to. Stepper now has 3 steps: Try it / Find the clue / Done.

## 13. U1 > L2 > Try it
- Screen: confusion grid (136 caught, 264 missed, 87 false positive, 9,513 rightly left), accuracy 96.5% vs "always says no" 96%, recall 34 in 100 (target 70, red "off target"). Text defines threshold, recall, precision, accuracy. Money rule: "$1 message stops a third of the returns it reaches; a missed return costs $11, so messages pay while precision is above 27." Slider 10% to 80% with live recall/precision. Alt move: retrain with class weights.
- Did: dragged to 25%: recall 72, precision 31. Tried 10%: recall 95, precision 7 (too many wasted messages). Back to 25%. Run it.
- Result: "Your pick, right." Before/After with replay, order 90086 (28%) now gets a message and was a real return. Recall 72 on target, precision 31 "at least 30" on target. Accuracy drops to 92.5%, "Nobody at Market asked for that number." Why not class weights explained.
- Jordan: DELIGHTED. This is the best mechanic so far: a live dial with two numbers that fight each other, and a business constraint. Exactly the kind of trade-off I make with bid caps in ads. "Nobody at Market asked for that number" is a great line.
- Problems:
  - The "messages pay while precision is above 27" sentence is a math puzzle hidden in prose (1/3 x $11 = $3.67 per real return, so you need >27% real). Shaky-math me took it on faith. A tiny "why 27?" reveal would help.
  - Inconsistent target: prompt says "above 27", result card says "at least 30". Which is it?
  - "the rare class" (in the why-not text) is never defined. I guessed it means "the returns, because they are rare".
  - The "confusion grid" is not named (fine for me), but "false positive" appears as a cell label without a definition. I got it from context.

## 14. U1 > L2 > Find the clue
- Screen: the request in one paragraph with 5 highlighted phrases. "Which phrases decide this? Tap them. The rest is background." Hint: "Picture each detail being different. If the answer would change with it, it decides it."
- Did: marked "70 in 100" and "$1". Left "4 in 100 orders", "96% right", "10,000 test set orders" as background. Result: 4 of 5. Missed "4 in 100 orders" (it decides it: rarity is why accuracy cannot judge).
- Jordan: fair miss, I half thought about it. The per-phrase explanations are crisp. "This is the trap" for 96% is a great label.
- Mild confusion: "$11" is in the request but not a tappable phrase, while "$1" is. The $11 matters just as much to the 27% rule.
- Took the optional "Try a similar one": Tycho Bank fraud (80 in 100, 50 cents text, $100 fraud, 2 in 1,000, 99.8% right, 5 million/day). Marked 80 in 100, 50 cents, 2 in 1,000. 5 of 5. Explanation shows the 1 in 200 break-even math clearly.
- Jordan: the near-transfer practice case is exactly right: same shape, new numbers, and I nailed it after one miss. This is the Into the Breach feeling: I learned the rule from my mistake and applied it. Strong.
- Note: practice case introduces "New team: Tycho Bank" in unit 1 while the tour said Bank is unit 4. Fine.

## 15. U1 > L2 > Done
- Screen: "Tuesday packing": 40,000 orders, 1,152 caught, 448 missed; $4,224 saved for $3,716 in messages. "How we know it works" with the 27% math spelled out in full (finally). Optional one-liner. EXAM CHECK multiple choice: where does the threshold go ($11 miss vs $1 message)?
- Did: one-liner "Returns are only 4%, so saying 'no' to everything also scores 96%. Accuracy hides the misses." Exam check: picked "Below 50%, weighing an $11 miss against a $1 message". Right. Trap explained ("50% knows nothing about costs").
- Jordan: the business outcome in dollars is satisfying. Net is only +$508 on 40,000 orders, which feels small for all that work; the game did not comment on that, and a marketer will notice. The exam check is easy after the level, but it does map to how the exam will word it. Good.
- Terms before teaching: "ML.ROC_CURVE" ("chosen from ML.ROC_CURVE"), never explained; source blurbs: "f1_score, log_loss, roc_auc", "AutoML", "ML.EVALUATE". The "Keep 50% and retrain with class weights" option has an "i" info button: nice touch.
- Level 2 overall: the best level yet. ~6 min.

## 16. U1 > L3 "Missing at 6" > Intro
- Incident report: "ml.predict market.returns 06:00: Column price_band is not found in the input data. 3,400 orders unscored." Then a plain "What this means" that explains ml.predict and "unscored". New on page: ML.PREDICT (expert stamping forms), TRANSFORM clause (recipe card stapled to the model). "scheduled query" defined inline ("a saved query that runs on a timer").
- Jordan: the raw log line + plain-English translation is excellent. That is how real alerts look and it does not leave me alone with it. Stepper now 4 steps: Incident / Try it / Find the clue / Done.
- Term: "price_band" — the L1 table showed price, size, category, past returns; no price_band. It is explained in the report ("sorts each order into a price range"), fine.

## 17. U1 > L3 > Incident (spaced review)
- Shows "Last time you said: 'They asked yes or no per order...'" — my own line from L1, quoted back. Lovely, it made me feel seen.
- Then a twist: "Incident" is actually "a request, not a fault": Market wants daily winter coat sales for next 8 weeks. Chart of 3 years with winter spikes. Options: A ARIMA_PLUS with region holidays, B linear regression, C boosted tree regressor. New on page defines ARIMA_PLUS, linear regression (price list), boosted tree (row of tutors), decision trees (20 questions).
- Did: picked A, then "Sure" (confidence buttons were disabled until I picked; the text says "You answer first, then see it", it took me a second to work out the order). Right. "Resolved in 0:05".
- Jordan: easy once I recognised "number over time = forecast". Good spaced repetition of L1.
- Problems: (1) it is labelled "Incident" with a red tag but says "This is a request, not a fault"; and the level's actual incident (price_band) is parked, so I briefly lost the thread. (2) ARIMA_PLUS gets the exact same analogy text as "Forecast" from L1, so it reads as a synonym; I still do not know what ARIMA means. (3) 4 new model names on one card (ARIMA_PLUS, linear regression, boosted tree, decision trees) in a "review" step. That is teaching, not reviewing.

## 18. U1 > L3 > Try it
- Screen: 3 panels. (1) "How training worked out the 2 features, for one order": price_band edges at $20 and $50; returns_scaled = past returns minus average 1.2, "typical spread 1". (2) A ~170-word paragraph on why training runs once and how a morning of cheap orders would shift the bands if recomputed. (3) Training vs today table (red "missing" cells), the failing scheduled query and error. New on page: A view = "a saved filter". Question: how do today's orders get the same features? A view / B TRANSFORM clause / C drop computed columns.
- Did: B, TRANSFORM. Not a guess exactly: the L3 intro analogy ("recipe card stapled to the model") plus the long paragraph basically gave it away. Right. 3,400 orders scored by 6:04.
- Jordan: I got it right but I worked hard to read it. This is the first wall-of-text screen. The core idea is simple ("the prep must travel with the model, with the numbers from training, not today's numbers") and could be shown with one animation of the band edges sliding on a cheap-sale morning. Instead it is a dense paragraph that I skimmed twice.
- The "why not view" explanation was the actual learning for me: as a Looker user I would have picked a view. The game then explained a view recomputes on today's rows. Good, but I only learned it because I read the "why not". If I had picked A, I think it would have landed harder.
- Terms before teaching: "scaled"/"typical spread" (standard deviation without the word; I sort of get it), "ML.QUANTILE_BUCKETIZE", "ML.STANDARD_SCALER", "OVER ()" in the SQL card. "mean" used in the result ("the cut points and the mean"), fine.
- Math: "-1.2", "0.8 above the average" is OK for me. "typical spread 1" I do not get.

## 19. U1 > L3 > Find the clue
- Request: bands set by training orders; scheduled query sends raw orders; 40 columns; team writes SQL all day (so a view is easy). Decision: where the price bands get worked out. "Skip the clue" is offered here.
- Did: marked bands + scheduled query as deciding. 4 of 4.
- Jordan: fast, fair. The "could go either way" note on the SQL phrase is honest. Skipped the optional similar case this time: the pattern is clear to me already. This step is starting to feel samey (third time the same mechanic, same layout) but it is short.

## 20. U1 > L3 > Done
- Wednesday 06:00 run log: 3,412 in, 3,412 scored, 0 errors. Exam check: $34 order lands in a different band at 6 am; what fixes it? Picked "Put the banding in TRANSFORM, which keeps training's edges". Right. Trap: "work the edges out again... so they stay fresh".
- Jordan: satisfying "green run log" moment. Skipped the optional one-liner (I already said it in my head; writing every level gets old).
- Pattern spotted: in all 3 exam checks so far the right answer was the longest, most specific option, and in 2 of 3 it was the last one. A test-wise player can game this. Real exam distractors are as long and specific as the answer.
- "The idea, said right" adds a new rule I was never shown: "Leave out columns that only name a row, like the order id." Taught in the summary, not in play.
- UI nit: the info icon text merges into words for screen readers / page text ("trainingi's", "class weightsi").
- Level 3 overall: incident framing is great, the Try it screen is too wordy. ~6 min.

## 21. U1 > L4 "Torn seam or wrong size" > Intro + Try it
- Intro: staff sort 8,000 return photos a week; refunds should go out in a day. New on page: Agent Platform ("the workshop where Kepler builds and runs its models") and Prebuilt API ("a suit off the rack"). Try it adds AutoML ("a tailor") and Custom training ("sewing the suit yourself"). Suit metaphor family is lovely and memorable.
- Try it: table of photos with labels. Sort 5 questions: "any photo model knows it" vs "only Market's photos teach it". Then pick A AutoML / B custom training / C Vision API label detection.
- Did: color -> any; seam torn -> Market's; wrong size -> Market's; fine to resell -> Market's; dress/shirt/shoes -> any. Picked A (reason: nobody writes code, 3,000+ sorted photos per reason, reasons are Market's own). Right: 91 in 100 on the test set.
- Problems: (1) AGAIN no feedback on the sorting cards. "Is the seam torn?" is genuinely debatable (a general model might spot a tear) and I never learn the answer. (2) Result shows "r-2290.jpg stain, 0.93": "stain" was never one of the reasons shown (torn seam, fine to resell...) and "0.93" is a new format after the game used "%" and "in 100" everywhere. (3) "API" is used as if known ("one API call"). I know the word from marketing tools, but it is never defined. (4) "Custom training buys one point for weeks of code" — one point of what? Presumably accuracy (92 vs 91), not said.
- Good: the Vertex AI old-name labels on the video links are thoughtful. The trade-off (generic vs your own labels vs build-it-yourself) is clear and I could repeat it.

## 22. U1 > L4 > Find the clue + Done
- Clue: marked own 4 reasons, thousands of sorted photos, writes no model code as deciding; 8,000/week and file storage as background. 5 of 5.
- Done: Thursday 9-10 am, 1,140 photos sorted (612 resell, 248 stain, 174 torn seam, 106 unsure to staff). T/F: AutoML needs code? F. Prebuilt API labels shoes out of the box? T. Prebuilt API can learn your own reasons? F. All 3 right. "Say it at work" from a new character, Tobi the product engineer.
- Jordan: clean, quick level. The decision tree (general labels -> API; own labels + examples -> AutoML; neither -> custom) is now in my head. Still worried it was too easy: I am 4 for 4 on the main picks and have never been surprised by a wrong path. The game promises "you will see what happens either way" but I never see the other way unless I choose wrong.
- "Google Cloud's file storage" is named in plain English without its product name (Cloud Storage). For the exam I will need the real name.
- Level 4 overall: ~5 min. Solid.

## 23. U1 > L5 "The assistant" > Intro + Incident
- Intro: Tobi promised Market's support chat (6,000 questions/day) an assistant by Friday, 4 days. New on page: Grounding ("open book exam"), Model Garden ("catalog of ready models").
- Incident (spaced review of L2): my L2 line quoted back. Oskar (finance partner) at Bank: fraud grid, 380 caught, 20 missed, 2,000 good cards blocked, 997,600 fine. Blocked good card = $90 call; missed fraud = $400. Options: A class weights, B raise threshold, C lower threshold.
- Did: quick math as Jordan: 2,000 x $90 = $180k of wasted calls vs 20 x $400 = $8k of misses. Raise it. Picked B, Sure. Right, 0:03. Explanation: day costs $129,000 less; break-even "18 in 100" = $90 / ($400 + $90).
- Jordan: GOOD. Same dial as Market, turned the other way. This is real transfer, and the twist (the rare costly thing is not where the money is) is a genuinely useful insight for my job too. The pick was easy because the numbers were lopsided; but I did the math, which felt earned.
- Nits: "New team: Tycho Bank runs Tycho's cards" shown again (already introduced in L2's practice case). "$90 / ($400 + $90)" is the first real formula; I followed it only because the result was spelled out.

## 24. U1 > L5 > Try it
- Screen: first test of Gemini Flash: "Can I return opened earbuds?" -> "Yes, within 30 days, if unused." Real rule page 12: "14 days, only if the seal is unbroken." New on page: Gemini ("a fast, well read new hire who now and then states a rule that does not exist") and Supervised tuning ("coaching the new hire on past chats; what they learn stays as it was that day"). Options: A Flash grounded on 40 help pages, B Pro told to only use real rules, C supervised tuning on 2,000 chats. 40 pages change monthly; live by Friday.
- Did: A. Right: 94 in 100 answers match the pages; reply cites help page 12.
- Jordan: the "new hire who makes up rules" line is the best analogy in the game: it IS what ChatGPT does at work. Grounding = open-book exam: instantly clear. This is the level that answers the question my boss actually asks ("can we use Gemini for support?").
- Terms: "RAG, retrieval augmented generation" appears in a picture card. "Gemini Pro / Flash" explained in one clause each. "open or partner" models in Model Garden card: unclear what "open" or "partner" means. "generative AI" in a link title.
- Easy again: the analogy plus "change monthly" made it obvious.

## 25. U1 > L5 > Find the clue + Done
- Clue: own 40 help pages, change every month, by Friday = deciding; 6,000/day and 2,000 past chats = background. 5 of 5 ("2,000 past chats" is "could go either way").
- Done: Friday 9 am, grounded reply cites page 12; 94 in 100 match; March rule shows up the day it changed. Exam check: answered "Ground it on the help pages, read fresh on every answer". Right.
- Jordan: 4 exam checks, 4 times the right answer is the LAST option. This is now a tell. I would score 100% without reading. Fix: shuffle options.
- Flow is starting to feel formulaic: intro -> incident -> try it -> clue -> done -> exam check, same layout, and I have not been wrong on a main pick yet. The content is good, the challenge is low.

## 26. U1 > L6 "4 cents an answer" > Intro + Incident
- Intro: Oskar: 4 cents an answer vs 3 cents saved. New on page: Tokens ("a taxi meter that ticks for every 4 letters"), Global endpoint ("a help line that puts you through to whichever office is free").
- Incident (spaced review of L3): Freight, same 12 kg parcel scores differently by day because scoring uses each day's average weight. Table: training avg 10 kg -> 0.4; Monday avg 13 -> -0.2; Tuesday 7.5 -> 0.9. This time "scaling" is explained properly ("how far it sits from an average, in steps of 5 kg"). Options: A stop scaling, B view, C TRANSFORM with ML.STANDARD_SCALER.
- Did: C, Sure. Right, 0:03.
- Jordan: no "Last time you said" quote this time (because I skipped the optional line in L3). Makes sense, nice consistency.
- This scaling explanation ("in steps of 5 kg") is clearer than L3's "typical spread 1". L3 should have used this one.
- Easy: same question as L3 with new numbers. Fine for a spaced review, but my confidence button did nothing visible (no reward for being sure and right, no penalty if wrong?).

## 27. U1 > L6 > Try it
- Screen: one request broken into tokens: 30,000 help-page tokens (same every time, 99%), 40 question, 180 reply. Cost 4.0 cents (target under 3), first words 3.9 s. New on page: Context caching ("a regular's usual order"), Batch inference ("next day laundry"), Provisioned Throughput ("a gym membership"). Sort 3 jobs under the 3 levers, then pick A batch / B provisioned / C caching.
- Did: checkout 300/min never refused -> Provisioned Throughput; Market's chat (same 30,000 tokens, shopper waiting) -> Context caching; tags for 20,000 old pages by next week -> Batch. Picked C. Right: 0.6 cents, 1.1 s.
- Jordan: the token breakdown bar ("30,000 of 30,220 tokens, 99%") makes the answer jump out. Analogies are again excellent (gym membership vs next-day laundry is something I will remember in the exam). But the sorting step literally says "Market's chat" on one card, so sorting IS answering. No challenge, and again no per-card feedback.
- Global endpoint was introduced in the intro but never used in the decision. Feels like a term dropped in for the exam.
- I am bored of being right. 6 of 6 main picks right with no real thinking needed on this one.

## 28. U1 > L6 > Find the clue + Done
- Clue: same 30,000 tokens + wait in chat = deciding. 5 of 5 ("change monthly" = could go either way).
- Done: first full week, 42,000 answers at 0.6 cents, 1.1 s, week bill $252. Exam check: "Cache the opening" (LAST option again: 5 for 5). Right.
- "The idea, said right" adds rules never played: "send refusals at peak to the global endpoint unless the data must stay in 1 region"; "A smaller model or a shorter reply does the rest". New concepts in the summary that were not taught in the level (data residency, "refusals at peak").
- Jordan: business framing (cost per answer vs 3 cents saved) is spot on. Next: "the launch. Build the whole system from blank." That sounds like a real test. Finally.

## 29. Path page after Unit 1 levels
- Screen: "First models: low code AI. Weeks 1 to 2 of 13. Models live: 0 of 6." Buttons: Set an exam date, Your record by exam section, Practice check, Ask the coach, Who you build for. Streak "1 day in a row". 6 exam-section tabs (2-6 locked: "Opens after launch N"). Level list with what I built under each. "Launch: Build it all from blank". Section check (5 exam-style Qs, optional). A "Practice check New" card: 15 exam-style questions weighted like the real exam, "It never blocks the path". Oskar: "A return costs Market $11. A message that stops one costs $1. The model may cost $500 a month. Build it."
- Jordan: this hub is good: one glance shows progress and what I built (the architecture diagram filling in with green boxes is the Factorio itch). Weird: every level said "now running on Google Cloud, for real" yet "Models live: 0 of 6". I guess the launch is what counts. Not explained.
- Plan as Jordan: do the launch first (story pull), then the 5-question section check, then the 15-question practice check.

## 30. U1 > LAUNCH 1 "Build the whole system, from blank" (Market returns model)
- Screen: brief (40,000 orders/day, 4% returns at $11, warehouse packs 2 hours after order, $1 fit check stops 33%, data in BigQuery as raw rows, judged on 10,000 test orders). Three stakeholder checks: Mirae (>=70 caught, >=30 flags real; "Where did those numbers come from?"), Tobi (flag before packing; 300 packers start at 6 am), Oskar (under $500/month). Four slots with priced parts: model, features, threshold, scoring schedule. Live pipeline diagram fills in as I pick. "One fact here changes an answer from the levels." New on page: linear regression, logistic regression, k-means, boosted tree, ML.ROC_CURVE.
- Did (try 1): Logistic regression $40, TRANSFORM $10, threshold from ML.ROC_CURVE (highest that catches 72 in 100) $0, scoring every 15 minutes $60 (because the warehouse packs at 2 hours, so the L3 "6 am once a day" job would miss most orders; I took that as the changed fact). Total $110. Launch: 4 of 4 checks passed. "4 of 176 designs pass. Par, the best buy, costs $190. Find it." A dot plot of all 176 designs by bill, rows by whether flagged before packing. 
- Try 2 ("Go for par"): swapped model to Boosted tree $120 -> $190 = par. "Par keeps Boosted trees: $80 more a month than the lowest passing bill, and $20,537 a month less lost to returns."
- Jordan: THIS is the game. Slots, a budget, a par, a scatter of every possible build: it is a Balatro build screen meets golf. I wanted to beat par immediately. The 176-dot chart is a great "you are here" visual. Stakeholder checks turning green with one-line verdicts is satisfying.
- Problems:
  1. I found par by elimination, not understanding: logistic and boosted tree had the same description ("A chance of return for each order"), and the only hint was the $80 gap. The levels never taught that boosted trees catch more than logistic regression on this kind of data. Teach-before-ask fail for the par step.
  2. "Twist: a model that always says no is 96% right" — that is the L2 lesson, not a changed fact. I thought the twist was the 2-hour packing window. The promised "one fact changes an answer" was not clearly revealed.
  3. Story continuity bug: Tobi's closing line "Market asked for an assistant by Friday. I said yes." But I already built that assistant in L5 and L6.
  4. The intro paragraph is long; the stakeholder cards on their own would do.
  5. "Par" is never defined until after you launch ("the best buy, bill plus the losses the brief prices"). Fine for a gamer, maybe not for others.
- Time: ~6 min including the par retry.

## 31. U1 > Path, unit 1 tab after launch + Change order 1 "packs 5 minutes after placed"
- After the launch, the path jumped to Unit 2 (The data, 0 of 6 levels; Models live 1 of 6). Clicking the First models tab showed "6 of 6 levels · launched", "Best: 4 of 4 checks, at par", the Section check, and a new "Change orders" block: "Your launch is live. Now the business changes one fact. Your design comes back to fix, and par moves with it." Two change orders (Tobi: warehouse packs 5 min after order; Oskar(?): fit checks become a free automatic email).
- Jordan: discovering this only by clicking back into the old unit tab is a discoverability problem. The path auto-advanced and never told me there were 2 change orders waiting (just "Exam section 1 · 2 change orders" in small text on the tab).
- Change order 1: same build screen, my par design preloaded. Scoring every 15 min is now too slow. Switched to per-order prediction ($400) -> bill $530, over $500. Swapped boosted tree back to logistic regression ($40) -> $450. Launch: 4 of 4, par on first try ("1 of 176 designs pass").
- Jordan: LOVED it. A real trade-off: speed costs money so I had to give up the better model to afford it. That is exactly the kind of decision my boss makes. This is the best 60 seconds in the game so far.
- Bug: the pipeline diagram still says "Warehouse packs at 2 hours" after the change to 5 minutes.

## 32. U1 > Change order 2 "fit checks become a free automatic email" (Oskar)
- Brief: a free email still stops 33%. Mirae still wants >=30 of 100 flags real "shoppers stop reading a sender who is mostly wrong". Design preloaded as my par (boosted tree, $190).
- Did: launched unchanged first to see. 4 of 4 pass but par is now $110 ("$80 less"). Swapped to logistic regression -> $110, par.
- Jordan: the lesson (when false alarms are free, the pricier model's extra precision is not worth $80) is real, but I only discovered it by launching and reading "par costs $110". I did not reason it out first. Still, it is a good "the world changed, re-optimize" loop. Could not have predicted from what the levels taught, since the model descriptions never say which model is more precise.
- No section check or practice check taken yet; doing the Unit 1 section check now.

## 33. U1 > Section check: Low code AI (5 questions, exam-style)
- Intro: no answers until the end, ~2 min per question pace shown but never stops you, some questions pick-2, "practice in a game, not an exam score". Good honest framing.
- Q1 Bank branch-staff assistant (pick 2): policy pages weekly + live account holds. NEW on this page: RAG Engine ("a librarian who keeps your pages cut into passages"), Function calling ("a waiter who writes your order on a ticket for the kitchen"). Picked RAG Engine + function calling. Right. Reasoned from the analogies; function calling was never taught in a level.
- Q2 Freight pallet photos, insurer wants each damaged spot BOXED and named. Options incl. AutoML classification vs AutoML object detection vs Vision API localization vs custom. Picked AutoML object detection. Right, but PARTLY A GUESS: "object detection" vs "classification" for boxes was never taught; I matched the word "boxed" to "detection". New on page: Cloud Storage ("a warehouse for files").
- Q3 Care beds, nights per patient. Picked linear regression with nights as label. Right, confident (number per row = regression).
- Q4 Bank loan model, age bands fixed by policy + min-max scaling drifting by hour. Options: QUANTILE_BUCKETIZE vs BUCKETIZE in TRANSFORM. Picked ML.BUCKETIZE. Right, but a GUESS from the analogy ("sorting ages into bands: 20s, 30s"); the L3 level used QUANTILE_BUCKETIZE in its SQL without ever explaining the difference. New: Drift ("a river slowly moving its banks").
- Q5 Care foot ulcers, ROC AUC 0.91, recall floor 80, capacity 1,500 visits. Table of thresholds. Picked 15% (0.83 recall, 1,240 flagged). Right, confident; this is L2's dial again. New: ROC AUC ("a grade that also gives credit for staying quiet on the normal days"), AUTO_CLASS_WEIGHTS.
- Result: 5 of 5 in 1 minute (vs 10-min pace). Full review: every question with right answer, reasoning and "The trap". 
- Jordan: the review is the best teaching in the unit; each trap explanation is short and sharp. But the check quizzes 6+ things the levels never taught (RAG Engine, function calling, object detection, BUCKETIZE vs QUANTILE_BUCKETIZE, ROC AUC, AUTO_CLASS_WEIGHTS, min-max scaling, Cloud Storage). The one-line analogies made them guessable, which is clever, but it is quiz-before-teach. Two of my 5 were informed guesses. The 5 of 5 overstates what I know.
- Also: exam questions are long (100+ words each). That matches the real exam, I assume. Fine.

---
# UNIT 2: The data (usage check before unit: 5h 11%, weekly 81%, OK)

## 34. U2 > L1 "99%" > Intro + Incident
- Intro: Mirae: "99 of 100 late parcels caught on the test set. Live, 58. Which number did the notebook earn?" "Previously at Tycho" recap with my Market diagram. New on page: Notebook ("a lab notebook that runs"), test set score ("a driving test on a closed course"), live score ("the same driver on real streets"). The "notebook" term from the tour is finally explained, 1 unit later.
- Incident (spaced review of L4 photos): Care, 2,000 hand-typed refill forms a day, 3-day backlog. Options: Vision API text detection / AutoML image classification / Document AI Form Parser. New on page: Document AI ("a clerk who reads paper forms"), Form Parser. Picked Form Parser, Sure. Right, 0:03.
- Jordan: labelled a review of "Torn seam", but the right answer is a product never mentioned before (Document AI). It is a new lesson wearing a review costume. The analogy made it trivially guessable.

## 35. U2 > L1 > Try it
- Screen: training table (km, depot, pickup hour, hours in transit, late?) and one parcel at the 8 am pickup with "hours in transit: not yet". Test 99, live 58. Sort 5 columns: known at 8 am vs only after delivery. Options: A split by date / B drop the 2 columns not known at 8 am / C weight late parcels.
- Did: depot, km, pickup hour -> known; delivery scan time, hours in transit -> after. Picked B. Right: test 81, live 79, "2 numbers that agree". Term "data leakage" introduced in the replay.
- Jordan: great concept (I have seen this in attribution: using a post-purchase field to "predict" purchase). But the sorting step IS the answer again: once I sorted, option B literally names the two columns I just sorted out. Zero tension.
- Data bugs: (1) P-1031 shows late = "yes" in the first table and late = "no" in the replay table. (2) "What the model leans on" lists "weather at pickup" (29%), a column that is not in the table I was shown.
- The "why not split by date" explanation is good: it makes the test fairer but keeps the leaking column.

## 36. U2 > L1 > Find the clue + Done
- Clue: marked "at the 8 am pickup" and "hours in transit (exists only once delivered)" as deciding. 5 of 5.
- Done: November week 1, test 81 / live 79. P-2210 now shows "weather: rain" (a column that was not in the Try-it table). Wrote one-liner: "The test was cheating with info from after delivery; take it away and test looks like real life." T/F: F, F, T. All 3 right.
- Jordan: the core idea (only train on what you know at prediction time) is sticky and maps to my world. Level was ~4 min and never hard.

## 37. U2 > L2 "Next month is not a random month" > Intro + Try it
- Intro: test set picked at random Jan-Oct; model goes live November. New: Random split ("a quiz drawn at random from the whole textbook"). No incident step this level.
- Try it: rows show the same stormy day (14 Mar) split into training AND test, and a new July depot (Harbor) in both. Test 84, live 71. New on page: Validation set ("a practice exam you may take many times"), Upsampling ("photocopying the rare questions"). Options: A weight late parcels / B drop weather / C split by date: Jan-Aug train, Sep tunes, Oct tests.
- Did: C. Right. Expanding "Why not the other 2" shows what the wrong picks would have done in numbers (weighting: 88 random / 73 live, gap stays; dropping weather: 76 / 64). That is the "see what happens either way" promise, finally visible. Good.
- Jordan: nice contrast with L1, where "split by date" was the wrong answer; here it is right. That shows the same tool for a different problem. The two example rows (same storm day in both sets) made the problem obvious.
- Terms: "Upsampling" introduced but appears in no option. "September tunes" relies on Validation set, explained only in the New-on-page box. Accessibility nit: the page text has blanks where glossary words sit ("The was picked at random... The went live") for screen readers.

## 38. U2 > L2 > Find the clue + Done
- Clue: depots changed in July, storms last days, scores next month = deciding; 2 million rows, 8 in 100 late = background. 5 of 5.
- Done: "October test 79, November live 78. The test looked like the future because it was the future." Great line. November grid shown. Exam check: "Split by date: test on the newest month" = LAST option again (6 of 6). Right. Skipped the one-liner.
- Jordan: L2 is clean and the lesson lands. My streak of never being wrong is now a design smell: I am at 9 main picks + 6 exam checks + 7 clues without one wrong main pick.

## 39. U2 > L3 "6 terabytes" > Intro + Incident + Try it
- Intro: raw error "MemoryError at row 41,000,000 of 9,800,000,000. Kernel restarted." + plain "What this means" (kernel, pandas = "a Python tool quick on a sample"). New: pandas in a notebook ("sorting papers at your own desk"), SQL in BigQuery ("asking the warehouse to sort the boxes where they stand"). Great analogies.
- Incident (review of L5 assistant): Play's assistant is factual but "sounds like a manual"; 3 style prompts did nothing; 1,500 example replies in house voice. Options: A supervised tuning / B ground on a style guide / C Gemini Pro. Picked A, Sure. Right.
- Jordan: GOOD review: it flips L5 (there tuning was wrong, here it is right because it is about style, not facts). This is the first incident that made me think instead of pattern-match.
- Try it: notebook log, 6 TB vs 52 GB memory. New: Dataflow ("a factory line that hires more workers when busy"), Spark ("moving house with your own furniture"). Sort 4 jobs: 20,000-row plot -> pandas; daily join of 2 BigQuery tables -> SQL; flag missed scan within a minute as scans stream from 400 depots -> Dataflow; nightly scan count in 6 TB log in BigQuery -> SQL. Picked C (SQL in BigQuery). Right.
- Jordan: the 4-job sort is the best sort so far: each job has a different home, so it actually teaches the boundaries. Still no per-card feedback though. Spark is introduced and never used (no Spark option). "Dataflow" vs "SQL" difference = streaming vs batch, which I inferred from "within a minute", not from a definition.

## 40. U2 > L3 > Find the clue + Done
- Clue: 6 TB vs 52 GB, in BigQuery, once a night = deciding; grows 200 GB/month, team likes Python = background. 5 of 5.
- Done: "2:04 am" scheduled query log, 6.1 TB read in 4 min, 2,000,000 feature rows, $13/night. Exam check: "SQL in BigQuery, where the 6 TB already sits" = LAST option (7 of 7). Right.
- Jordan: the run log moment is satisfying. The exam-check answer position is now a joke: 7 for 7 in last place.

## 41. U2 > L4 "Names in the table" > Intro + Incident + Try it
- Intro: Yara (model risk, new character): "The training table has every driver's name and phone. Who will open it, and does the model need to know who drove?" New: Policy tags ("a locked drawer in a shared cabinet").
- Incident (review of L6 cost): Market summarizes 50,000 reviews a night, $60 live calls, wants < $40, report read 2 days later. New: Flash Lite. Options: live calls to Flash Lite / cache + live / one batch job at 10 pm. Picked batch, Sure. Right. Good transfer.
- Try it: table with driver name, phone, driver id. 7 readers, 1 agency contractor. New: Sensitive Data Protection ("blacking out names... with a code number so pages still match up"), CMEK ("a safe deposit box where you hold the only key"). First "tap the root of the problem" mechanic: 3 rows (7 readers incl. contractor / default encryption / names+phones in a training table whose model never uses them). Tapped the names row. Picked A: SDP drop names and phones, tokenize driver id. Right.
- Jordan: the root-cause tap is a nice new mechanic (finally something besides sorting). The question ("does the model even need it?") is the kind of data-minimization thinking I know from GDPR training at work.
- Confusion: "token" now means "a code that replaces a value" (SDP), while in U1 L6 a token was "a piece of text about 4 characters" that you pay for. Same word, two meanings, no warning. A beginner will mix them up.

## 42. U2 > L4 > Find the clue + Done
- Clue: names/phones, join on driver id, agency contractor = deciding; 1 region, 41,000 rows = background. 5 of 5.
- Done: "The contractor's first day": de-identified table with "TK-9f2a" tokens; model still 81 test / 80 live. T/F: token stops joins? F; access rule leaves names in table? T; encryption stops allowed users reading? F. All 3 right.
- Jordan: good, clean, practical. The "contractor's first day" framing is a nice story beat.

## 43. U2 > L5 "1 login, 5 people" > Intro + Incident + Try it
- Intro: Oskar: one notebook machine at $5/hour ran 62 hours over a weekend. "What this means" explains notebook machine, Workbench, idle shutdown. New: Workbench instance ("your own car... you fuel it and service it"). No Find-the-clue step in this level (stepper: Incident / Try it / Done).
- Incident (review of U2 L1): my own L1 line quoted back. Market returns model, test 99 / live 62, top column refund_issued (set by finance at return check-in). Picked "Drop refund_issued and retrain", Sure. Right. Pure leakage repeat, same unit, 4 levels later. Easy.
- Try it: tiles (5 people on 1 login, public IP, $310 weekend bill), log line "export freight.parcels to a file, user jupyter (shared)". New: Colab Enterprise ("a car share"), IAM ("a building's key card list"). A 3-stop slider: You, 1 shared / You, 1 each / Google, with a live table of what you gain/lose (machines to look after, log names who ran a cell, notebooks shared by email vs IAM, own container image). Dragged to Google = Colab Enterprise. Right.
- Jordan: the slider-with-trade-off-table is a nice twist on the L2 dial. Car / car-share analogy works. But I picked Google without knowing if the team needed its "own container image" (the one thing you lose); the brief never said. Easy win again.
- Terms not taught: "public IP" (shown as "a problem" with no explanation), "container image", "runtime template", "service account" (glossary link only), "jupyter".

## 44. U2 > L5 > Done
- Monday morning: 5 sharing, $0 weekend bill, 100% runs with a name. Exam check: Colab Enterprise with notebooks shared through IAM = LAST option (8 of 8). Right.
- UI annoyance: clicking the answer text sometimes hits the glossary "i" button inside the option instead of selecting it, so Check stays disabled with no message. Took me two clicks.
- The exam-check stem adds "None of them want to look after machines", a clue that was NOT in the level brief (the level never said whether they needed their own container image). The exam version is fairer than the level.

## 45. U2 > L6 "Run 23" > Intro + Incident
- Intro: Mirae's best run (83/100) can't be rebuilt. Teaches "lineage" and "Experiments on Agent Platform (lab notebook, page per try)". Clear mission.
- Incident (Bank fraud, 99.9% accurate, caught 0 of 100): picked C weight rare class / upsample. Sure. Right, 0:07. After: 81 caught, 500 false positives.
- BUG / mislabel: banner says "It needs what you learned in 'Next month is not a random month'" (the split-by-date level) and the tag says "From 'Next month is not a random month'". But the right answer is CLASS WEIGHTS, from Unit 1, and option B is literally split-by-date. The label primes the wrong answer. A real learner who trusts the label picks B. Severity: high, because it teaches you to distrust the game's own hints.
- Also: this is the same fraud/class-weight incident idea as Unit 1. Repeat is fine for spacing, but the label is wrong.

## 46. U2 > L6 > Try it
- New terms on page: ML Metadata (family tree), Agent Platform Pipelines (recipe followed by machine). Sort 3 jobs into 3 tools: auditor->ML Metadata, retrain every Sunday->Pipelines, compare 40 tries->Experiments. Then pick A (log runs to Experiments). Right.
- Again the sort gives away the pick: the card "Compare Mirae's 40 tries" sorted into Experiments makes option A obvious. No per-card feedback on the sort, again.
- Clicking the option TEXT did nothing; I had to click the small blank button beside it. Inconsistent with the incident step where text clicks work. Minor annoyance.
- Good: the "Picture it" in/out strip is a clean 3-tool comparison. Run table (run-23 Jan-Aug, depth 6, weights yes) is concrete. "depth" never explained (tree depth?). Jordan shrugs.
- Mission clear. Felt like a 30-second step.

## 47. U2 > L6 > Find the clue
- Marked "6 runs a day" and "compare side by side" as deciding. 5/5. Two phrases marked "could go either way", so they score either way. That makes 5/5 cheap: the only phrase that truly decides is "compare side by side", which is just the definition of Experiments from the Try it.
- The request describes boosted trees ("many small models added together, each fixing the mistakes of the one before") in plain words. Nice: finally a plain description of boosted trees, which the Launch 1 par step needed and never gave.
- Skipped "Try a similar one" (Jordan: the clue steps are getting samey; 5/5 is too easy to feel earned).

## 48. U2 > L6 > Done
- Rerun of run 23 = 83 again. Wrote one-liner: "A pipeline repeats a recipe you already picked; while you're still trying stuff you need a log of every try to see which one won."
- Exam check: "Log every run in Experiments" = LAST option again. 9 of 9 exam checks have the right answer last. At this point Jordan could pass every exam check blind. This is the most damaging pattern in the game for a cert prep tool.
- "Say it at work": "A best score nobody can rebuild is a rumour." Good line, memorable.
- Source blurb mentions "Kubeflow Pipelines or TFX pipelines" with no explanation. Exam-relevant names dropped in a footnote.
- Level done. U2 L6 felt fast and fair, ~4 min.

## 49. Path hub after U2 L6
- 6 of 6 levels in The data. "Weeks 3 to 4 of 13. Models live: 1 of 6." Launch brief from Oskar: warning on every parcel by 8 am pickup, whole model <= $1,200/month. Budget is in dollars per month this time (Launch 1 was $500).
- Small contradiction: Section check says "Optional: the next unit is open either way", but Bigger models says "Opens after launch 2". It means open after the launch, not after the check. Readable, but the "either way" wording confused Jordan for a second.
- Starting the launch.

## 50. U2 > Launch 2 build
- Brief: late/on-time warning per parcel at 8 am, 2M/day, 8 in 100 late, 6 TB scan log in BigQuery, table has hours in transit + driver names/phones + driver id that joins shifts. Target 75/100 late caught on unseen weeks. Budget $1,200/mo. "One fact here changes an answer from the levels" teaser: nice, makes me read the brief like a puzzle.
- Slot 1 What the model reads: Columns known at 8 am ($0). Skipped "plus weather outlook feed $300" (not asked) and "every column" (leakage).
- Slot 2 Split: by date + class weights ($0). 8 in 100 late = rare class, so weights. Upsampled ($150) does the same job for more money.
- Slot 3 Feature build: Scheduled SQL in BigQuery ($400). pandas $100 can't hold 6 TB; Dataflow $900; Spark $1,200.
- Slot 4 Driver data: SDP drop names/phones + HASH driver id ($250). Brief only needs the id to join shifts; nobody needs to turn it back. Guess on "the one fact": maybe the level used encryption (reversible), and here nothing needs reversing, so hash wins. Jordan is not sure.
- Bill $650 / $1,200. Pressing Launch.

## 51. U2 > Launch 2 result + mid-month event
- Launch: 4 of 4 checks first try. 78/100 late caught on October. $650 = PAR (9 of 192 designs pass, none cheaper). Grid 156 caught / 44 missed / 230 false positive / 2,070 rightly left. Mirae: "78 in 100 caught... Lower than 99. Real." Satisfying callback to the fake 99%.
- Teaser "one fact changes an answer" turned out to be "Twist: only 8 parcels in 100 are late" -> class weights. I got it without noticing it was the twist. Fine.
- MID-MONTH EVENT (new! inline, not hidden behind a tab like U1's change orders): lightning kills weather sensors at 3 depots; caught drops to 74 (<75). Swap one part for $200 once, or keep and take the loss (keeping = 2 of 4 checks).
- I swapped "What the model reads" to "known at pickup + weather outlook feed" ($300). Result: 4/4, caught 82, $950/mo. Par for the event is $800 ($150 less). 
- Jordan figures $800 = upsampled split ($150) + SQL $400 + hash $250 + pickup-only $0. So par says: swap to upsampling. But WHY would repeating late rows fix blank weather readings? Nothing taught that. Trying it to see.
- Also delight: the event is right there on the launch screen, with "Try the event again" and "The event is a what if. Your launch and path stay". Much better than U1.

## 52. U2 > Launch 2 event retry
- Swapped split to "by date, upsampled" instead. Result: 4/4, caught 75 of 100 with 3 depots blank ("keep it at the bar, just"), $800 = event par.
- Jordan's take: the par logic here teaches a bad habit. The real problem is MISSING WEATHER DATA. The outlook feed fixes the actual cause and catches 82. Upsampling is an unrelated knob that happens to scrape exactly 75. The game crowns "cheapest that clears the bar" even when it barely clears and ignores the cause. As a marketer I'd call this optimizing to the KPI. Either explain why upsampling beats weights here (the game never said upsampling and weights differ in recall) or make the outlook feed the par.
- I only found $800 by doing arithmetic on the prices and then reading the scatter's alt text, not by understanding. That's a puzzle about prices, not ML.
- Overall Launch 2: strongest screen so far. Brief-as-puzzle, inline event, retry with no penalty. ~6 min.

## 53. Path hub after Launch 2 (usage check: 5h 17%, weekly 82%: continue)
- Path auto-advanced to Bigger models (0 of 8 levels, Weeks 5-7). The Data tab now says "Exam section 2 · 2 change orders": better than U1, where nothing told me change orders existed. Still hidden one click away; the U2 section check is hidden there too.
- Going back to The data tab for change orders + section check before Unit 3.

## 54. U2 > Change order 1 "penalty, bar 80"
- Bar rises to 80. Swapped reads to pickup + weather outlook ($300). 82 caught, $950 = PAR first try (4 of 192 pass). "The weather feed sees the storm days coming."
- Good: the change order rewards the part the mid-month event made me look at. That's a nice teach-then-test loop. Felt smart. ~1 min.

## 55. U2 > Change order 2 "find the real driver"
- Yara: Freight must reach the real driver behind a flagged token, and only Freight. Swapped hash -> SDP encrypt driver id ("Freight's key turns a token back into the id"). $720 = PAR first try.
- This is the reversible vs one-way idea from L4, made concrete in one line. Clean. Jordan now actually knows hash vs encrypt-with-key. ~1 min.
- Both U2 change orders par first try. Satisfying but maybe too easy: each change order states its own fix ("someone must find the real driver" = reversible).

## 56. U2 > Section check (5 questions) - 5/5, 1 minute
- Q1 300 tables, cryptic column names, new tables keep arriving -> SDP DISCOVERY (A). Informed guess: "discovery" as a feature was never taught; I picked it because the others need someone to already know the columns. Right.
- GLOSSARY BUG on Q1: "NEW ON THIS PAGE: F1: like one grade that is high only when recall and precision are both high." The question has no F1 metric; it's matching the column name "f1" in table mkt_ops.t_0193. The glossary auto-linker is matching column names.
- Q2 fraud tactics drift by month, pilot 0.41 vs 0.62 -> chronological split (B). Confident, taught in L2. The trap option was class weights, which the L6 incident just drilled. Nice trap.
- Q3 8 analysts, own identity, CMEK, no platform staff -> Colab Enterprise with runtime template (A). Confident, taught in L5.
- Q4 Pub/Sub clicks, 10-min count, 30 s freshness, no clusters -> streaming Dataflow SLIDING window (D). GUESS between fixed and sliding window: never taught. Got it from plain English ("last 10 minutes" rolling). Right. Pub/Sub, streaming, autoscaling were defined on this page only.
- Q5 pick 2: drop checkin_minutes (leak, taught) + split by patient (D). Split-by-patient (group leakage) was NOT taught; only split-by-date. Informed guess from the table showing C-14 in both sets. Right.
- Good: answer positions varied this time (A, B, A, D, C+D), unlike the level exam checks. Trap explanations are excellent and concrete ("Test set 95, live 64").
- Bad: 2 of 5 rest on untaught ideas (discovery, sliding window, group split = 3 ideas). I passed on reading skill, not on what the game taught.
- Overall Unit 2 done. ~40 min of play.

# UNIT 3: Bigger models (usage check before unit: 5h 17%, weekly 82%: OK)

## 57. U3 > L1 "The right kind of model" > Intro
- New team Tycho Play (games studio). Ask: which players stop playing next week, "names, not a chart". 8 levels in this unit (Weeks 5-7). New: Deep network ("a stack of filters, each layer finding patterns in what the layer before found"), ARIMA_PLUS (re-defined, "a weather forecast for one number"). Good: ARIMA_PLUS gets its analogy at last (it was untaught in U1 L1).
- Mission clear: decide what kind of model to train first. "Players leave and nobody sees it coming" = churn, a word I know from marketing.

## 58. U3 > L1 > Incident + Try it
- Incident (review of U2 L3): Freight, 3,000 vans ping every 10 s, feature fresh within 1 min. Picked streaming Dataflow, Sure. Right. Labeled "needs 6 terabytes" and it does. Easy, because the U2 section check Q4 already drilled this.
- Try it: player-week table (sessions, minutes, levels, spend, back next week LABEL), 2M rows, 40 cols, BigQuery, analysts write SQL. New: Boosted trees ("twenty questions played by many small trees"). FINALLY: boosted trees taught, 2 units after the Launch 1 par needed it.
- Sort 4 questions: screenshots->deep network; back next week from 40 cols->boosted trees; how many stop from weekly totals->ARIMA_PLUS; daily logins next month->ARIMA_PLUS. Picked B boosted trees in BQML. Right: AUC 0.86, 18 min, 31,000 at risk.
- Sort gives away the pick again (the card "Will a player be back next week, from 40 columns" IS the ticket). No per-card feedback.
- Good: "Picture it" 3-way in/out panel and the rule "deep network earns its extra code on images, text, very wide data". Clear rule of thumb. "AUC" defined inline as "how well they rank leavers above stayers": good plain gloss.
- "Option text not clickable, only blank button beside it" again: I used the accessibility tree; a mouse player clicking the words would see nothing happen.

## 59. U3 > L1 > Find the clue + Done
- Clue: per player, yes/no label, write SQL = deciding; 18M rows, 3 years = background. 5/5 ("SQL" = could go either way).
- Done: Monday scoring of 410,000 players, AUC 0.86 = test day. 31,000 flagged, each gets a free level. T/F: ARIMA gives yes/no per player? F. Deep network first pick for 40-col table? F. Boosted trees usually best on ordinary table? T. All 3 right. Skipped one-liner.
- Jordan: tidy, ~3 min, but zero challenge. This level would have been perfect BEFORE Launch 1, not 2 units after.

## 60. U3 > L2 "2 curves" > Intro + Incident + Try it
- Intro: train AUC 0.97, test 0.79. New: Epoch ("one full read of the textbook"), training vs validation loss ("homework vs fresh questions, week by week"). Great analogies.
- Incident (review of U2 L4): 400 tables, nobody knows which hold personal data -> SDP discovery. Sure, right. NOTE: "discovery" was never taught in a level; I only know it from the U2 section check answer review. The review incident here re-tests something the levels never taught. (It worked for me because I read the trap explanations.)
- Try it: NEW MECHANIC: "Drag where validation loss went after epoch 12". I drew it rising. The game then said "If the line goes like yours, the move is: Early stopping". Run: kept epoch 12, test AUC 0.83 (bar 0.82), 1/3 run time.
- DELIGHT: predict-the-curve is the best interaction since the tour line-drag. It makes me commit to a mental model before seeing data, and the move follows from MY drawing. Option C ("train for 80 epochs, training loss still falling") is a good trap for a beginner.
- Small gap: "256 rows at a time" (batch size) mentioned, never explained. "Underfitting" defined in one prose sentence, fine.

## 61. U3 > L2 > Find the clue + Done
- Clue: training loss falls + validation turns up = deciding; 12M rows, 8 GPUs, $140/night = background. 5/5.
- Done: epoch 12 kept, test week AUC 0.83 vs 0.88 training, "2 numbers that agree". Exam check: "Stop at epoch 12, or regularize" = LAST again (10 of 10). Right. "regularize" never taught.
- UI bug repeated: my click on the right option landed on the inline "epoch" glossary button; Check stayed disabled. Glossary buttons inside answer options eat clicks. 3rd time now.
- Small gap: "epochs 17 to 40 never run" but epoch 12 was kept: why did it run 13-16? (patience) Not explained; a sharp learner would ask.
- L2 overall: best Unit 3 level so far thanks to the draw-the-curve step.

## 62. U3 > L3 "40 trials" > Intro + Try it (no incident this level)
- Intro: Oskar "I will pay for 40. Not for 400." New: Hyperparameter ("oven heat and baking time, picked before the cake goes in"), Grid search ("one of every cake on the menu"). Excellent analogies.
- Try it: learning rate 0.01, batch size 256 (BATCH SIZE now explained: "how many rows each step reads"; closes my L2 gap one level late). New: Tuning job ("a baker who picks the next recipe from how earlier cakes tasted"), Trials at once ("4 cakes at the same time").
- Slider 1 / 4 / 10 / 40 trials at once: each stop shows hours until done and "trials that see earlier scores" (10 -> 4 h, 30 of 40; 4 -> 10 h, 36 of 40). I chose 4: Jordan's logic = no deadline was given, so trade time for learning, but 1 at a time (40 h) felt excessive. Right: best AUC 0.84 after 10 h.
- Good: the slider with 2 live numbers is a real trade-off and it is the same "dial" grammar as U1 L2 (threshold). Learned: parallel trials are blind to each other.
- Gap: Did 1-at-a-time also count as right? The brief gave no time limit, so the reason 4 beats 1 is not stated. "Vizier" and "Bayesian optimization" named in the result, with the baker analogy only. Exam will use "Vizier" so the name drop is OK.

## 63. U3 > L3 > Find the clue + practice + Done
- Clue: 30 runs, best AUC, by Monday = deciding; Python, file storage = background; "1 hour" either way. 6/6. The explanation finally answers my Try-it question: the deadline is loose, so few-at-a-time costs nothing.
- Took "Try a similar one": Freight, 20 trials x 2 h, lowest error, 2 weeks. 5/5. It is the same case with numbers swapped; near transfer is fine, but zero surprise.
- Done: best trial lr 0.003, batch 1,024, AUC 0.84, $160 (40 x $4 checks out with the intro). Exam check: "A few at a time, learning as it goes" = LAST (11 of 11). Right.
- ~4 min. Clear, fair, too easy.

## 64. U3 > L4 "15% busy" > Intro + Incident + Try it
- Intro: training midnight to 11:00, game refreshes 6:00, 3M players see yesterday's pick. New: GPU ("a kitchen with a thousand cooks doing the same chop"), One big CSV ("reading a phone book aloud from page 1"). Mission crisp.
- Incident (review of U2 L5): Play prototype needs JAX + own image + GPU + same setup every morning -> Workbench from own container image. Sure, right. This incident is the payoff for my U2 L5 note: the "own container image" trade-off I worried about now decides an answer. Satisfying.
- BUT: the incident's NEW ON THIS PAGE box has FIVE new terms at once (JAX, container/custom container, Compute Engine, PyTorch, scikit-learn). PyTorch and scikit-learn appear nowhere in the question. Glossary dump.
- Try it: 900 GB CSV, read line by line, 4 GPUs 15% busy, 11 h. Root-cause tap (2nd time I see this mechanic): tapped "The input". Picked C (1,000 TFRecord files, parallel, prefetch). Right: GPUs 90%, 3.8 h.
- Good: "15% busy means the GPUs are waiting for data, not short of power. More GPUs only add more waiting, at twice the price." Exactly the marketing-analyst intuition (fix the funnel bottleneck, not the ad spend). Analogies (phone book vs grocery bags) land.
- Still easy: the stem lit up the bottleneck (15% busy) before I tapped.

## 65. U3 > L4 > Find the clue + Done
- Clue: 15% busy + one CSV line by line = deciding; 11 h, 12 layers, bill doubled = background. 5/5.
- Done: 91% busy, done at 3:50 before the 6:00 refresh. T/F: OOM -> more GPUs? F (GUESS; never taught, I reasoned "memory not muscle"). Idle GPUs -> slow input? T. Loss stops being a number -> batch too small? F (GUESS; NaN / "steps too big" never taught). All 3 right, 2 by guessing.
- "The idea, said right" then teaches a 4-symptom table (idle = input, NaN = steps too big/bad inputs, OOM = batch too big, restart from zero = no checkpoints). Great cheat sheet content, but it arrives AFTER the quiz on it. Quiz before teach.
- "Say it at work": "If the GPUs sit idle, fix the input." Useful.
- Next level teaser: "Bring your own container: Trains on one workstation only."

## 66. U3 > L5 "Bring your own container" > Intro + Incident + Try it (no clue step)
- Intro: the model trains on one workstation only; "If one machine made that AUC, can anyone make it again?" New: Custom container in Artifact Registry ("furnishing your own place, and keeping the plan").
- Incident (review of U2 L6): my L6 line quoted back. Yara must show which table snapshot and code built late-v3 -> lineage in ML Metadata. Sure, right. New: Git ("track changes for code"). Distractor "commit history in Git" is a good near-miss.
- Try it: PyTorch + 14 packages + PRIVATE C++ library, one workstation. No sort this time, just 3 options. New: Container (shipping container), Prebuilt container (furnished apartment), Kubeflow on GKE (owning the whole building). Picked B custom container in Artifact Registry. Right: starts in 2 min, any machine.
- Jordan: the apartment / furnish-your-own / own-the-building analogy trio is the clearest product comparison in the game. Kubeflow finally explained (was a bare footnote in U2 L6). "GKE" never expanded (Google Kubernetes Engine appears only in a video link title). "Dockerfile" in the Picture-it panel, unexplained.
- "private C++ library no public package has" basically names the answer. Easy.

## 67. U3 > L5 > Done
- Job log: 00:00 pull image, 00:02 training, 03:50 saved. Night 30 same. Exam check: "A custom container with the library built in" = LAST (12 of 12). Right.
- Short level (~3 min), no clue step. Fine.

## 68. U3 > L6 "CPU, GPU or TPU" > Intro + Incident + Try it
- Intro: Oskar: CPU quote 30 h/night at $3/h = $2,700/month (math checks out). Clear money hook.
- Incident (review of U3 L1): size servers for daily players next 28 days, weekly peaks + yearly cycle -> ARIMA_PLUS. Sure, right. Spaced review of the level I did 20 minutes ago: very short spacing.
- Try it: 64 numbers per player for 3M players + 12,000 levels, TensorFlow, standard ops, "almost all big matrix multiplications", batch 16,384, 0 custom ops. Chip slider 96 CPU / 4 GPU / 8 TPU, each stop shows "built for" + "custom operations". TPU = "big matrix multiplications in large batches; standard ones only". Picked TPU slice. Right: 2.2 h, $27/run.
- Jordan: The slider is a reading exercise: the TPU's "built for" line repeats the exact words in the stem ("big matrix multiplications", "large batches"). Word matching, not understanding. I do NOT know what a matrix multiplication is or what "64 numbers per player" means (embeddings?), and the game never says.
- Minor data nit: tile says 2.2 h, text says "2 hours 10 minutes" (2.2 h = 2 h 12 min).
- Good rule I'll keep: TPU = big standard matrix math; GPU = when custom ops; CPU = small models/prototypes.

## 69. U3 > L6 > Find the clue + Done
- Clue: matrix math, big batches, no custom ops = deciding; Python library, every night = background. 5/5. Clue text finally glosses matrix math: "multiplying big grids of numbers, over and over". Helps a bit.
- Done: $27/run, $810/month vs $2,700 CPU quote. Oskar: "The model is better, and it is cheaper." I was never shown it was better, only faster/cheaper.
- Exam check: "TPUs, built for big matrix math" = MIDDLE option (2 of 3). First exam check in 13 where the answer was not last. Still, the option text repeats the stem ("big matrix math"), so it's word-matching.

## 70. U3 > L7 "More workers is not free" > Intro + Incident + Try it
- Intro: season model, 16 h on 1 GPU, must retrain nightly by Friday, 4 GPUs free. New: Data parallel ("4 cooks each making the whole recipe for a quarter of the orders").
- Incident (review of U3 L2): Freight network stops at 10-epoch limit, AUC 0.71; both curves still falling together. Options: raise to 40 epochs / early stopping / dropout. Picked raise to 40, Sure. Right.
- GOOD incident: it's the mirror of L2 (there, more epochs was the trap; here it's the fix). First incident in a while that required actually reading the chart. Dropout introduced as a decoy.
- Accessibility: training and validation curves are the SAME gold colour, distinguished only by dash. Hard to read.
- Try it: weights 2 GB, fits in 16 GB; root-cause tap: "The plan: 1 GPU does every batch while 3 sit free". Picked data parallel. Right: 4.4 h (<5), 3.6x speedup, "a little short of 4x because GPUs pause to share updates". New: Model parallel ("assembly line").
- Jordan: the "fits in 16 GB" tile is the clue that kills model parallel. Nice: the level title "More workers is not free" pays off in the 3.6x vs 4x line.
- Possible bug: replay table "trained on" column shows GPU 1 for all 4 rows, while the caption says each GPU takes a quarter. Should read GPU 1/2/3/4.

## 71. U3 > L7 > Find the clue + Done
- Clue: fits on 1 GPU, 14 h, 4 h = deciding; PyTorch, "cheap machines Google can take back" = background. 5/5. Explanation mentions cheap machines "need saved progress": spot VMs + checkpoints, hinted but never taught as a topic.
- Done: 4.4 h, done 4:24, season opens Friday. T/F: halving batch = sooner? F. Fits on one = copy to every device? T. Model parallel usual when it fits? F. All 3 right (the first one was an informed guess).
- Level clean, ~4 min.

## 72. U3 > L8 "Prompt, ground, then tune" > Intro + Incident + Try it (no clue step)
- Intro: support helper on Gemini "sounds like a bank". Mission clear.
- Incident (review of U3 L3): Bank needs tuned settings by 11:00, it's 9:00, 20 trials x 1 h, 20 GPUs free -> ALL 20 AT ONCE. Sure, right. GOOD: the mirror of L3 (there "a few at a time"; here the deadline flips it). Second mirror incident in this unit; these are the best incidents in the game.
- Small text nit: "New team: Tycho Bank runs Tycho's cards" shown again although Bank appeared in U2.
- Try it: reply 418 promises a refund in bank-speak; off style 1 in 5 vs target 1 in 50; 3,000 rated replies; prompt already has rules + 12 samples. Picked supervised tuning. Right: 1 in 60. New: Prompt ("a briefing note handed over before every shift").
- REPETITION: this is the same lesson as the U2 L3 incident (assistant "sounds like a manual" -> supervised tuning on 1,500 house-voice replies). Even the decoy (ground it) is the same. The level adds the order "prompt first, then tune" in one sentence. A full level on something already drilled.
- "parameter efficient tuning" named in the result, not explained.

## 73. U3 > L8 > Done
- Launch weekend: 41,000 questions, 1 in 60 off style. "boss on 22 is broken lol" -> "Not broken, just mean." Charming. "A tuned adapter" (adapter not explained).
- Exam check: "Tune it on the rated replies" = LAST (13 of 14 exam checks last). Right.
- Unit 3 levels done: 8 of 8, every main pick right first time, every clue 5/5 or 6/6.

## 74. U3 > Launch 3 build
- Brief: next level for 3M players every morning, 900M rows, 4,000 sparse columns, "a learned list of numbers for every player and level", TensorFlow, no custom ops, train 0:00-6:00, AUC 0.82 on a test week, done by 6:00 "preemptions included", < $2,000/month. New on page: Spot VMs ("standby airline seats"), Checkpoint ("saving your game"), Custom operation. 
- 5 slots this time. My picks:
  1. Model: deep network with per-player/level numbers, custom training job ($60). Boosted trees in BQML ($120) is tempting after L1 (it IS a table), but the "learned list of numbers per player and level" only fits the network. Small hesitation.
  2. Data: 1,000 TFRecord files, parallel + prefetch ($40).
  3. Hardware: TPU slice ($800) (matrix math, no custom ops).
  4. Settings: tuning job monthly, 40 trials 4 at a time ($150).
  5. Machines: Spot VMs + checkpoint every 30 min ($30). The "preemptions included" line is the twist: Spot VMs and checkpoints were introduced ON THE LAUNCH PAGE, never in a level. That is teach-on-test-day, but the analogies made it obvious.
- Bill ~$1,080 / $2,000. Launching.

## 75. U3 > Launch 3 result + mid-month event
- Launch: 4/4 checks first try. AUC 0.84, worst night 2.7 h, $1,080 = PAR (3 of 147 designs pass, none cheaper).
- Event (Week 3 Thursday): another customer books the spare chips; Spot runs preempted 5 times on the worst night. "Your build rides it": checkpoints -> worst night 4.7 h, done before 6:00. Kept build, 4/4, event par $1,080 = mine.
- Delight: the event rewarded a choice I made for the right reason (preemptions in the brief). That's the "I planned for this" feeling from Into the Breach. Best moment of Unit 3.
- Mild: par first time on every slot means I never had to think twice. The scatter shows only 3 of 147 pass, which makes it feel hard, but each slot was a 1:1 replay of a level.
- Oskar's line "A player who stays earns Play about $3 a month" is never used by any check. Flavor only.

## 76. U3 > Change order 1 "custom PyTorch op"
- Model now PyTorch with a custom op that runs partly on CPU. Swapped TPU -> 4 GPUs data parallel. $1,580 = PAR first try ("1 of 147 designs pass").
- Text nit: the model option still says "Play's TensorFlow code in a custom container" after the brief says "It is now PyTorch".
- Same as U2: the change order names its own fix (L6 said GPUs when custom ops). ~1 min.

## 77. U3 > Change order 2 "refresh at 2:30"
- Training window shrinks to 2.5 h, preemptions included. Spot + checkpoints had a 2.7 h worst night. Swapped to Standard VMs (+$600). Worst night 2.2 h. $1,650 = PAR first try.
- This one required arithmetic from the launch screen (2.7 h worst night vs 2.5 h window): I liked that, it used a number I saw, not a keyword.
- Both U3 change orders par first try (U2 and U3: 4 of 4 change orders first try).

## 78. U3 > Section check (5 Qs) - 5/5, ~1 min
- Q1 3 hubs, 14-day forecast, SQL team, holiday weeks -> ARIMA_PLUS one series per hub + holiday region (C). Confident on ARIMA; "per hub" from common sense; "holiday region" untaught, but in both ARIMA options.
- Q2 NaN at step 1, debt/income = inf for 3% with no income, policy forbids removing rows -> fix the export (C). Got it because the L4 "said right" box mentioned "bad inputs". Nice trap (lower learning rate).
- Q3 train 0.95 / test 0.78, validation turns at epoch 12, 3 h window -> early stopping (B). Confident (L2).
- Q4 pick 2: tuning job maximizes TRAINING accuracy + linear scale with 36/40 trials above 0.01 -> maximize validation AUC (C) + log scale (D). "Log scale" never taught: GUESS from Excel chart axes. "Random search" defined on the page only.
- Q5 2-person team, PyTorch custom LAYER (Python), public packages, least upkeep -> PREBUILT container + requirements (C). This one was a genuine think: L5 taught custom container for a PRIVATE C++ library; here the custom part is just Python. Best question of the check. I nearly picked D on reflex.
- Answer positions varied (C, C, B, C+D, C). Trap explanations excellent again.
- 1 of 5 rests on an untaught idea (log scale), less than U1/U2 checks.

# UNIT 4: Serving (usage check before unit: 5h 31%, weekly 83%: OK)
- Status at this point: Units 1-3 fully played and scored in scores.md (U1 7.86, U2 7.86, U3 8.00). Practice check (15 Q) not taken yet.

## 79. U4 > L1 "100 milliseconds" > Intro
- New team: Tycho Bank (again labeled "New team" although met in U2/U3). Mirae's fraud model trained; "nothing calls it yet"; a swipe gives 100 ms; checkout 40 to 900 swipes/s. 7 levels in this unit. Path header now says "Models you can vouch for: 3 of 6" (was "Models live").
- "Week 7. Paged while you were at Play: Market's returns model": holiday shoppers came with bigger baskets, the returns model kept scoring them like October, nobody watched inputs; returns caught fell 72 -> 41 in 100, unseen 3 weeks, cost $38,000. DELIGHT: the world moves while you're away, and it's a drift teaser for a later unit. My U1 model breaking is the most "live service" moment yet. But: a collapsible note, easy to miss.
- Visual glitch: in the "Where this sits" diagram two "Not built yet" labels overlap ("Notbbuilt yet").

## 80. U4 > L1 > Incident + Try it
- Incident (review of U3 L4): Care x-ray net, ResourceExhausted OOM at step 1, batch 512/GPU, 16 GB, no bigger GPU -> batch size 128. Sure, right. Works because U3 L4's "said right" table taught OOM = batch too big. ("New team: Tycho Care" text also shown again.)
- Try it: 3-stop slider (scored last night / in BigQuery / on an endpoint); each stop shows "sees this swipe's amount and place", "checkout waits for" (stored score / ~2 s query / ~40 ms call), "runs" (job nightly / query per swipe / a server all day). I read middle then endpoint. Picked endpoint. Right: 38 ms typical, 61 ms slowest 1 in 20, 84/100 frauds caught.
- New: Batch job ("bakery bakes the day's bread before opening"), Online endpoint ("barista per coffee"). Clean.
- Jordan: the slider grammar is now familiar (4th dial). Still no tension: the only stop under 100 ms is the endpoint, so "cheapest that meets 100 ms" is one option. The "slowest 1 in 20" is a nice plain-words p95 ("p95" never named, which the exam may use).

## 81. U4 > L1 > Find the clue + Done
- Clue: "every swipe before payment" + "100 ms" = deciding; BQML, 3 years = background. 4/4.
- Done: Monday lunch 400 swipes/s, 38 ms / 61 ms. "the endpoint caught 84 of 100 frauds where the nightly batch job caught 31": nice proof line. Exam check: "Deploy it to an online endpoint" = LAST (3 options). Right.
- ~3 min. Easy.

## 82. U4 > L2 "The box it ships in" > Intro + Incident + Try it (no clue step)
- Intro: "fraud-v1 uploaded. Deploy blocked: no serving container chosen." + plain "What this means". STORY CONTINUITY BUG: L1 ended with the fraud endpoint live at 38 ms; L2 says the model is not deployed because no container was chosen. The intro hand-waves "Mirae has now saved the model as a file". Jordan noticed and was confused for a moment.
- Incident (review of U3 L5): Market returns model = scikit-learn + 3 common packages; someone wants a monthly custom image -> prebuilt scikit-learn container. Sure, right. The U3 section-check Q5 taught this exact contrast; easy now.
- Try it: model.bst, XGBoost 2.1, rows in / score out. New: Serving container (vending machine), Custom container (build your own vending machine), Custom inference routine (standard machine with your own coin slot). Picked prebuilt XGBoost container. Right: live in 2 days, 0 lines of server code.
- Jordan: the vending machine trio is clean. "XGBoost" is never connected to "boosted trees" (Jordan guessed it's the same family). "health check and predict route" named, not explained further. Easy, ~2 min.

## 83. U4 > L2 > Done
- Deploy log: prebuilt xgboost 2.1, health check 200 OK, 100% traffic. T/F F/T/T all right.
- Nit: Try-it tile "Days to live 2", Done text "3 days before Friday".

## 84. U4 > L3 "Which version is live?" > Intro + Incident + Try it
- Intro: v3 scored 0.93 on test, false positives doubled overnight, customers declined at dinner. Good hook.
- Incident (review U3 L6): Market sklearn forest, 60k rows, 4 min on CPU, someone wants a GPU -> keep CPU. Sure, right. Trivial.
- Try it: Model Registry table v1/v2/v3 with aliases; tap the fault row (champion alias on v3) then pick move (B). Right: back in 6 min, v3 kept for study.
- New: Model Registry (library catalog), Version (new edition), Alias (sticky note). Excellent analogies, and the "move a pointer, don't rebuild" lesson is the real one.
- Jordan: The tap-the-fault + pick-the-move combo is nice, but the fault row literally says "so the deploy step ships v3". Hand-holding again. Also interesting: higher AUC (0.93) but worse false positives: that's a real lesson, but the level doesn't dwell on it (why did a better test AUC give worse live behaviour? left for later?).

## 85. U4 > L3 > Find the clue + Done
- Clue 4/5: I marked registry + alias. I left "false positives doubled" as background; team says it decides (urgency -> the way back must be fast). Fair-ish; I disagree mildly (it decides THAT you roll back, not HOW). "Cloud Storage" = "could go either way": nice nuance.
- Done: back to 480 in 6 min. Exam check: "Move the champion alias back" = LAST again (3 options). Right. Count of exam checks with the answer last: 16 of 17.
- Exam stem says "v3 is catching less" while the level said v3 had MORE false positives: small inconsistency.

## 86. U4 > L4 "5% first" > Intro + Incident + Try it
- Intro: Yara (model risk, new face): "Who is the first customer it declines, and will we know by lunch?" Great line. v4 better on last month's swipes, 1.2 M swipes/day.
- Incident (review U3 L7): 70 GB weights, 40 GB per GPU x8 -> split layers (model parallel). Sure, right.
- Try it: 4-stop slider 0% copy (shadow) / 5% / 50% / 100%. I looked at 5%: 60,000 swipes, "how v4 does on real customers, in a day". Picked 5% canary. Right. Day one: v4 483 FP vs 478, 63 vs 61 ms -> 100% Wednesday.
- Jordan: honest hesitation between shadow and canary: shadow affects no customer. The LEVEL TITLE "5% first" gives the answer away. Feedback explains shadow vs canary vs A/B cleanly ("A/B is for comparing an outcome"). Analogies (one-cashier new lane, two recipes, trainee's receipts in a drawer) are very good. But when would shadow win? Not shown here; hope a later case covers it.
- Delight: the rollout slider is the most "product manager" moment yet; I actually do canaries for landing pages. Felt at home.

## 87. U4 > L4 > Find the clue + Done
- Clue 5/5 (test-set win, 5% cap, this week = deciding; 1.2 M = either way; same features = background). The clue answered my question: "this week rules out 2 weeks of shadow". Good.
- Done: exam check canary = LAST again (17 of 18). Right. Exam stem says "v4 beat v3 offline" while the level compared v4 to v2: small text slip.

## 88. U4 > L5 "What the swipe does not carry" > Intro + Try it (no incident step)
- Intro: "Swipes in the last 10 minutes was the strongest feature in training. At checkout, where does that number come from?" Very good hook: I'd never have thought of it, and it's a real "aha" for a non-engineer.
- Try it: sort 4 items (checkout sends vs must come from elsewhere): amount + card number = sent; 10-min swipes + 30-day spend = elsewhere. Then pick: Feature Store (C, last). Right: 6 ms lookup, same values as training, 41/67 ms total.
- New: Feature Store (pharmacist pulls up your file by name), BigQuery query (search the whole archive), counting in the app (cashier's notepad tally). "training serving skew" defined inline in the brief, in one sentence.
- Jordan: the IDEA is the best "why" in Unit 4: one definition feeds both training and live. But again the sort is the answer and the pick is free. Also, I'd like to see the skew actually happen (option B's replay shows numbers drifting) since the level says "fast and drifts from training" but I never see it. The watch-video link notes "it uses the old name, Vertex AI": honest and helpful.

## 89. U4 > L5 > Find the clue + Done
- Clue 5/5 (history need, 100 ms, exactly as training = deciding; 80 M cards, 1 region = background).
- Done: "A stolen card tries 14 small swipes in 6 minutes... swipe 3 is declined." Concrete and satisfying. T/F F/T/F all right.

## 90. U4 > L6 "Payday noon" > Intro + Incident + Try it
- Intro: "Payday noon: 900 swipes a second. At 12:04 checkout timed out on 3,100 people." Great hook.
- Incident (review U3 L8): Market helper quotes $34 for a $29 kettle, tuned on last month, ~2,000 price changes/day -> RAG on live catalog. Sure, right. FIRST incident whose answer is option A (first position). Note: "RAG" was taught as "grounding" in U3 L8; the acronym appears here.
- Try it: p50/p95 latency chart (p95 shoots to 820 ms at noon, p50 holds), tap the fault (replica count max 2) then move (autoscaling min 3 max 20 at 60% CPU). Right: replicas 3 -> 6 -> 11, p95 58 ms, back to 3 by 3 pm.
- New: Replica (more lanes), Autoscaling (manager opens lanes), Bigger machine (faster cashier). p95 finally named ("the time 95 of 100 answers beat"). "Private Service Connect" dropped in the brief as pure background and never explained further.
- Jordan: "the slow tail is a queue" is a great insight for me: typical holds, tail crawls = not enough lanes. This one felt like a real diagnosis. Still: the fault row text gives away the answer ("at most 2, for 900 swipes a second").

## 91. U4 > L6 > Find the clue + Done
- Clue 5/5 (night, noon, first swipe, never public internet = deciding; 300 MB = background). The "first swipe of the morning" = min replicas above 0 (cold start), explained inline in brackets. Nice.
- Done: exam check autoscale = LAST again (4 options; 18 of 19). Right.

## 92. U4 > L7 "Smaller, then faster" > Intro + Incident + Try it
- Intro: Oskar: "The deep network catches 3 more frauds in 100. On GPUs it adds $2,100 a month. A fraud costs us $400." Jordan did the maths unprompted: 3 frauds per 100 FRAUDS (not per 100 swipes), so the value depends on fraud volume. Nice tension, but never resolved with numbers in the level.
- Incident (review U4 L1, 15 min after it was taught): 48,000 loan applicants nightly, read at 8 am -> batch job. Sure, right. Cloud Run glossed as "a food truck that only opens when there are customers": lovely.
- Try it: 32 -> 8 bit slider (1.2 GB / 160 ms -> 0.3 GB / 72 ms) or GPU replicas or distill. I quantized. Right: 86 caught (one fewer), bill flat. GPUs = 4x bill; distillation is "for when the first is far too big".
- Jordan: GOOD design: the slider gives numbers for one option only, and I had to judge whether "a little less detail" would keep recall >= 85 = a real informed bet. Level title "Smaller, then faster" doesn't give it away (both quantize and distill are "smaller"). Quantization photo analogy is perfect. Weak spot: "Recall" used in the brief here with only an underline; I had learned it as "caught of 100" long ago.

## 93. U4 > L7 > Find the clue + Done
- Clue 5/5 (100 ms, one point at most, bill cannot grow = deciding; trained on GPUs, 12 layers = background).
- Done: exam check asks about serving HARDWARE for boosted trees (CPU), not about quantization, the thing this level taught. Answer in the middle (2nd of 3). Right. "large transformers" untaught. The level's own idea (quantize vs distill vs GPU) is never examined in the exam check: mismatch.

## 94. U4 > path hub after L7
- 7 of 7 levels. Each level's "built" line now listed under its title (nice recap). "On call is quiet. Next incident Sunday." Section check visible here before launch (in earlier units it was only found after the launch, under the old tab).
- Oskar: "A fraud costs Tycho Bank $400. A false positive costs a customer their dinner. The whole check may cost $2,500 a month. Build it." Strong, short brief.

## 95. U4 > Launch 4 (build from blank, 5 slots)
- Brief: 100 ms, 40-900 swipes/s, 36,000 frauds/month at $400 each, BigQuery feature tables, no public internet, new version <= 5% of customers. Mirae >= 80/100 at 1 FP in 200; Tobi p95 < 100 ms incl. first swipe of the morning; Oskar < $2,500; Yara privacy + exposure.
- Picks: PSC private endpoint $460 / Feature Store $380 / deep net 8-bit CPU $350 / autoscale min 2 max 20 $700 / canary 5% $50 = $1,940. 5/5 checks, PAR ON FIRST TRY.
- The model slot was the real decision: trees $200 (84) vs 8-bit $350 (86) vs GPU $1,400 (87). I did the maths as a marketer: 2 more per 100 of 36,000 frauds = 720 x $400 = $288,000/month for $150 more. The par text said EXACTLY that: "$150 more a month than the lowest passing bill, and $288,000 a month less lost to missed frauds". BIGGEST DELIGHT OF THE GAME SO FAR: the game priced the business outcome the way I would, and rewarded thinking in money, not just "cheapest that passes".
- Twist named after launch: "payday noon is 22 times the night" (= min 0 Preview option would fail the first swipe; min 2 max 4 would fail noon). The "one fact changes an answer" was not obvious to me beforehand; I never found out which level answer it flipped. Reveal could be clearer.
- Scatter: 468 designs, 4 pass.
- Mid-month event: Black Friday on payday, 1,800/s; 8-bit net needs 70 ms CPU per swipe, all 20 replicas full by 11:50, p95 410 ms until 12:40. Swap one part for $300 or keep.

## 96. U4 > Launch 4 > mid-month event (Black Friday)
- Swap options for the model: GPU deep net $1,400 (bill would go to ~$2,990, over budget), trees CPU $200, keep. Jordan's reasoning: the bottleneck is CPU per swipe x 20 replicas max; trees are lighter; GPU busts Oskar's budget. Swapped to trees ($300 fee).
- Result: event par = trees ($1,790), "2 of 468 pass". Black Friday p95 41 ms. MATCHED PAR on first try.
- ANNOYANCE / scoring inconsistency: the result lines say:
  - swap: "bill $1,790 + swap fee $300 + $2,304,000 lost to missed frauds"
  - keep: "3 of 5 checks, bill $1,940 + $2,016,000 lost to missed frauds"
  So by the game's OWN money, keeping my build loses ~$288,000 LESS than the par swap. The keep figure seems to be just the normal month at 86/100 and does not count the 50 minutes of 410 ms answers at 1,800 swipes/s. Launch 4 itself taught me to think in money ($288k for $150); the event then rewards the opposite and shows numbers that contradict it. Either count the Black Friday losses in the keep line, or explain why a failed check outweighs $288k. As shown, it undercuts the best lesson of the unit.
- Also: the swap is "for the rest of the month", so I lose 2/100 frauds for weeks to fix 50 minutes. A real PM would ask "can I swap back on Monday?" The game doesn't let me think about that.

## 97. U4 > Change order 1 (fraud rings, tiny swipes)
- 8-bit net rounds tiny amounts; bar 85 (rings included), budget $3,000. Swapped model to GPU deep net ($1,400) -> $2,990. 5/5, PAR on first try. The change order names its own fix again ("a ring costs more than GPUs").
- BUG: result tiles are stale: Bill tile shows "$2,990, at most $2,500, OFF TARGET" in red while the brief/Oskar line says under $3,000 and par. Caught tile still says "at least 80" (bar is now 85). Option card for 8-bit still claims "Catches 86 in 100" with no note that rings break it. A careful player sees red "off target" on a passing build and doubts the game.
- Nice: "The full network on GPUs sees the pattern of tiny swipes": quantization's downside, finally concrete.

## 98. U4 > Change order 2 (regulator: no customer decided until 2 weeks reviewed)
- Swapped rollout canary -> shadow 2 weeks ($600) -> $2,490, $10 under budget. 5/5, PAR on first try. Here shadow wins: the "when does shadow win" question from L4 is finally answered in play. Good.
- Fine, but easy: the change order's wording is the definition of shadow.
- Then: U4 section check.

## 99. U4 > Section check (5 Qs) - 5/5, ~1 min
- Q1 8 versions; dispatch job names the model with NO version; analysts' jobs use champion and are frozen by audit -> move DEFAULT to v8, leave champion (B). Half GUESS: L3 showed a "default" alias in the table but never said "a job with no version uses default". Inferred it. Right. Best question of the unit check: two aliases doing two jobs.
- Q2 credit limit endpoint, history not in request, 150 ms, same definitions -> Feature Store (C). Confident. "Memorystore for Redis" untaught distractor.
- Q3 release rule 2 in 100 for a day -> canary 2% same endpoint (A). Confident.
- Q4 scikit-learn joblib, few images, team knows Docker -> prebuilt scikit-learn container (A). Confident; "knowing Docker is not a reason to build one" is a lovely trap line.
- Q5 pick 2: 1.8 GB -> 100 MB, dead signal 1 h -> distill (D) + export to the scanner/edge (C). Reasoned from L7's "distill when far too big" + 18x vs 4x maths. "Edge" only defined on this page. Right.
- Answer positions varied (B, C, A, A, C+D). 5/5. This check felt like real thinking, more than the levels did.

# UNIT 5: Pipelines (usage check before unit: 5h 42%, weekly 85%: OK)

## 100. U5 > L1 "Twice the same way" > Intro + Incident + Try it
- Intro: "retrain the returns model every week, the same way, with a record of what made each version". It ties back to my week-1 model and the drift page. Story payoff: nice. Previously box shows "8 bit, CPU / autoscale 3 to 20", but my Launch 4 was autoscale 2 to 20 and change order 1 moved to GPU. Minor continuity slip. The "Week 7 paged" note repeats on this intro, identical to U4's.
- Incident (review U4 L2): LightGBM has no prebuilt container -> custom container. Sure, right. Good twist on L2 (here the custom one WINS). "ONNX" untaught distractor.
- Try it: 4 hand steps (query saved nowhere, settings in a chat message), 0 retrains, 3 weeks wrong. Picked Agent Platform Pipelines (A, FIRST position). Right: Sunday 2:00 serverless; ML Metadata lineage -> v2 traces to orders snapshot + settings.
- New: DAG on Airflow (airport departure board across airlines), Ray cluster (crew split). "component = one step in its own container". Airflow vs Pipelines rule: "Airflow when ML is one task in a wider data schedule". Useful exam rule.
- Jordan: the "saved nowhere / settings in a chat message" line is painfully real (my team's Looker logic lives in Slack). Clear. Option text "with a record" in the brief points straight at Pipelines, so it's easy.

## 101. U5 > L1 > Clue + Done
- Clue 4/4 (Airflow = "could go either way", counted either way: generous).
- Done: first run 41 min, lineage to orders snapshot. T/F F/T/F all right.

## 102. U5 L2 "Do not pull it twice": Intro + Incident + Try it (no clue step)
- Intro: Oskar: "$18 of a $21 run... ran it 11 times... $231 for one edit." A clean money hook.
- Incident (review U4 L3): retrained fraud, upload as v4, champion stays on v2 -> A (FIRST position again). Sure, right. Small nit: the table shows v2 and "new" with no v3, so "v4" is puzzling unless you recall v3.
- Try it: sort 4 steps into reuse vs run again. My sort: snapshot pull = reuse; LIVE-table pull with the same query = run again (data changes); edited evaluate = run again; train with the same rows = reuse. Then turn caching on (A, first). Right: run 12 cost $2.
- GOOD trap card: the live-table pull with the same query. Caching would wrongly reuse it, so "caching off is right only for a step whose same inputs can give a different answer." That is a genuinely subtle exam point, taught well.
- BUT: still no per-card feedback on the sort. I don't know whether my live-table card counted as right.
- New: execution caching (reuse this morning's stock), enable_caching=False (fresh stock every dish), Template Gallery (recipe book).

## 103. U5 L2: Done
- $41 instead of $231. Exam check: "Turn on execution caching" is LAST again (4 options; the answer was last in 19 of 21 exam checks). Right.

## 104. U5 L3 "Check the rows, then the model": Intro + Incident + Try it
- Intro: "deployed returns v7... 3,390 of 3,400 flagged" + a plain "What this means". Good.
- Incident (review U4 L4): which of 2 recommenders SELLS MORE, in 2 weeks -> 50/50 A/B (B). Sure, right. EXCELLENT mirror of U4 L4: there canary won, here A/B wins because the ask is an outcome. This is the third "mirror" incident and they are the best thing about the incident system.
- Try it: ORDER 4 blocks (new mechanic; arrow buttons work) -> Pull, Check rows, Train, Compare/deploy. Then pick data validation after the pull (B). Right: the run stops at 2:04 and names past_returns.
- The feedback says the pipeline needs BOTH validation and an eval gate: a good, honest nuance.
- Analogies: data validation (check the ingredients), eval gate (taste vs the old dish), drift alert (fridge thermometer). Great again.
- Jordan: the order puzzle is nice but trivial (common sense). No feedback on my order either (did it count?).

## 105. U5 L3: Clue + Done
- Clue 5/5. Done: 2 Sundays (stopped Dec 13; v8 74 vs 72 shipped Dec 20). Exam check: "Validate the rows, then compare" is LAST again (20 of 22). Right.

## 106. U5 L4 "1 number, 2 paths": Intro + Incident + Try it
- Intro: "Test set, 72 in 100 caught. Live at checkout, 49. Same model, same week." Strong hook, but...
- Incident (claims to review U4 L5): fraud training rows joined to the 30-day average "computed on: today" -> POINT IN TIME LOOKUP (B). Said "Not sure"; right. NOT a review: point-in-time lookup was never taught in U4 L5 (it is defined on this page as "reading yesterday's newspaper"). I got it by linking "computed today" to the U2 leakage idea. A new concept was smuggled into a spaced-review slot.
- Try it: training SQL says 3 returns, checkout Java says 1 for the same shopper -> one feature table via Feature Store (C, last). Right: live 71/100.
- REPEAT: this is the U4 L5 lesson again (Feature Store against skew), nearly word for word. New nuance: a shared Python function (B) fixes the formula but not the history fetch, so a feature "built from other rows" needs a table. That nuance is useful, but the level feels like a rerun. 2nd repeated lesson (after U3 L8 = U2 L3).
- Analogies: master price list, one measuring cup in both kitchens.

## 107. U5 L4: Clue + Done
- Clue 5/5. Done: live 71 vs test 72. T/F F/T/T all right. The 1st (TRANSFORM can't count 90-day returns) was a GUESS: TRANSFORM was never explained (it was only named in L1's lineage table and as an option here). The guess was right.

## 108. U5 L5 "Before the returns come in": Intro + Try it (no incident)
- Intro: ticket "never again 3 weeks of a wrong returns model". Pays off the Week 7 page (still shown here, 3rd time). The teacher trio of analogies (reteach when scores drop / a new kind of class walks in / on the 1st of each month) is excellent.
- Try it: a 3-stop slider (Day 2 drift / the 1st schedule / Day 31 quality). I read all 3; each stop says what the retrain can LEARN FROM. Day 2 learns from last December's labelled holiday orders. Picked drift past 0.3 (C, last). Right: drift 0.44 on day 2, ship day 3, caught 66 not 41.
- Jordan: GREAT reasoning level. "Labels 30 days late" makes the quality trigger a month late; that is genuine insight and it maps to my world (attribution windows in marketing!). "CT, continuous training" defined inline.
- Visual: on first load the caught chart showed a flat dashed line with "70" and no drop; after interacting it redrew with the fall. Possible render-on-load glitch.

## 109. U5 L5: Clue + Done
- Clue 5/5. Done: spring sale drift 0.41 on day 2. Inconsistency: the chart peaks at "0.42" and the text says "0.41". Exam check: input drift in the MIDDLE (2nd of 3). Right.

## 110. U5 L6 "Test the code, train the model": Intro + Incident + Try it
- Intro: "Sunday's run died at 2:03 on a change nobody tested. I promised Market Monday." Fine.
- Incident (review U4 L6): min replicas 0 -> 429 not ready for 40 s -> min 2 (B). Sure, right. A good spaced review of "first swipe of the morning".
- Try it: order 4 blocks (commit, Cloud Build tests, deploy, Sunday retrain), then pick a Cloud Build trigger (B). Right: the commit fails in 3 min, naming price_band.
- Gold line: "CI tests the feature code... CD deploys the pipeline... CT is the pipeline retraining on its own trigger. A Sunday retrain tests the model, not the code." That is the cleanest CI vs CD vs CT definition I've seen. The analogies (spell checker on every save; bakery bakes when the shelves run low) work.
- Easy again; the order block is common sense.

## 111. U5 L6: Clue + Done
- Clue 5/5. Done: 12 commits this fortnight, all tested. Exam check: CI is LAST again (21 of 24 exam checks). Right.

# STOPPED HERE (usage cap)
- Usage check after U5 L6: 5-hour limit 48%, weekly all-models 86%. The brief's cap is 50% on the 5-hour limit. Launch 5, its event, 2 change orders and the U5 section check would cross 50%, and the report still has to be written. So I stopped play at the U5 path hub after L6, with Launch 5 not started.
- NOT played: Launch 5 (Pipelines) + event + change orders + U5 section check; all of Unit 6 (Watching); the ending; the 15-question practice check.
- Server: port 5192 is held by PID 11832, which is not mine (my own npx vite failed on strictPort). I left it running.

# RESUMED (parent session relayed the owner's approval: 5-hour cap raised to 90%, weekly cap stays 90%)
- Usage at resume: 5h 50%, weekly 86%.
- Server choice: the parent asked for a fresh port with --bypass-lock while keeping the saved state. Browser saved state is per origin (host + port), so a new port would start empty and could not resume at Launch 5. The existing 5192 server (PID 11832, not mine) is still up and holds my save, so I kept playing there.
- The path showed L6 as "Next up" (5 of 6 levels). I never pressed L6's last Continue, so its completion was not saved. I replay L6 quickly to unlock Launch 5.

## 112. Launch 5 (Pipelines)
- Brief twist: returns arrive up to 30 days after the order. Built: Agent Platform Pipelines $60, rows = 6 months of orders whose 30-day window closed ($30, final labels), data validation + eval gate $35, drift over 0.3 via Pub/Sub $110, Cloud Build tested path $25. Total $260 = PAR on the first try (8 of 552 pass).
- My reasoning: the weekly schedule is $30 cheaper but means ~1.5 more stale days per shift at $1,800/day; the game's par note agrees ("$950 a month less lost"). Labels-window twist is fair: it reuses U5 L5's "returns arrive late" idea.
- Event (spring shift + export renames basket_size, arrives blank): my build rides it out; data checks stop the run and name the column. Kept the build: "$260 + $1,350 lost to wrong days after a shift". Satisfying "I planned for this" moment, but no real decision this time (nothing to swap).
- Pub/Sub and Artifact were introduced on the launch screen with analogies (post office). Good.

## 113. U5 change order 1 (Tobi: promotions always start Saturday)
- Swapped drift trigger -> Sunday 2 am schedule. $230 = par, first try. Tiles were correct this time (no stale-tile bug like U4).
- Gripe: the change order's own text says "The Sunday 2 am run trains on the new baskets the next night." It names the fix. Same issue as U4's change orders.
- Nice lesson though: a schedule beats a drift trigger when you KNOW when the shift lands. Real exam thinking.

## 114. U5 change order 2 (Mirae: the shop checks its export against a data contract)
- Dropped data validation, kept the eval gate only. $245 = par, first try. Clear and fair: you stop paying twice for a check someone upstream now does.
- Started from my launch build (drift), not from change order 1's weekly build. Fine, each change order is independent, but the game never says so.

## 115. U5 section check: 5 of 5, 1 minute
- Q1 monthly job + lineage policy + nothing billed between runs -> Agent Platform Pipelines on a schedule. Confident. Right.
- Q2 pick 2: data validation + eval gate. Confident (this is exactly U5 L3). Right.
- Q3 retrain trigger for a slow slide with daily labels: monthly schedule. HALF-GUESS, right. The chart has no month ticks and its y-axis starts at 0, so the 84 -> 82 slide is a flat line; the review then says "quality slides one point a month" and "in the third month it reads 81". The chart should have shown that. Visual bug worth fixing.
- Q4 caching on, off only for the withdrawn-drug-list step. Confident (U5 L2's live-table card). Right. Great trap: "its first output is reused forever".
- Q5 one Python cleaning package imported by training and serving. Confident. Right. Note it re-tests training-serving skew a third time (U4 L5, U5 L4, here).
- Untaught: TFX (analogy given on the page), PR AUC (analogy given), Model Monitoring (analogy; it is the next unit). enable_caching flag named raw.

# UNIT 6: Watching (usage check before unit: 5h 53%, weekly 86%: OK under the raised 90%/90% caps)

## 116. U6 L1 "Before the labels come": Intro + Incident + Try it
- Intro: Oskar "Watching costs $40 a month. Market had none, and its 3 wrong weeks cost it $38,000." Strong hook. Says "New team: Tycho Care", though Care has appeared in section checks since Unit 1 (same nit as before). "Week 7. Paged while you were at Play" while the level says week 12: odd label.
- Incident (review of U4 L7): trees on GPU at 4% busy vs CPU 41% busy, same p95 -> CPU replicas. Sure, right. The load-test table makes it obvious, which is fine for a review.
- Try it: draw-the-curve again (recall after the switch to 90-day supplies). I drew it falling; the move shown was Model Monitoring (skew + drift, email). Right: alert on day 3, 27 days before the first label.
- The skew vs drift analogy ("this class's heights vs last year's class, and vs last month's") is the best one-line definition of the pair I've seen. Label tracking = "marking a test once the answer key comes back". Excellent.
- The bar chart (days_supply training vs this week) already shows the answer before I draw, so the draw step is decoration here, unlike U3 L2 where it mattered.

## 117. U6 L1: Clue + Done
- Clue 4/4 (30 days later; joins on day 10). Done screen shows a "quiet is the right answer" case: +40% requests, drift 0.12, nobody paged. Lovely: it teaches that volume is not drift. T/F 3 of 3 (drift is NOT vs training; skew is; late labels = no fast recall). All taught on the page. Good level.

## 118. U6 L2 "Same messages, new answer" (no incident in this level)
- Intro: "Recall 0.71 this week, 0.88 at launch. Every input monitor is green. Where did 17 points go?" Great hook: it directly attacks what I built in L1.
- Try it: threshold slider vs retrain on new labels. Picked retrain on 3 weeks labeled under the new rule. Right: recall 0.87. Data drift vs concept drift analogies ("different crowd in the same shop" vs "same crowd, the shop changed what counts as a sale") are perfect.
- This is a real mirror of L1: the tool I just learned is blind here. Exactly the "two lessons that look the same" pattern I want more of.
- Clue 5/5. Done: daily continuous evaluation, retrain under 0.82. Exam check: answer LAST again (now 22 of 25). The glossary "i" button inside the option ate my click again; the Check stayed disabled. Same bug as U2/U3.

## 119. U6 L3 "Who gets the worse answer": Intro + Incident + Try it
- Intro: Yara "Recall 0.86 overall. Which patients are in the 14% we miss, and would they know?" Best hook in the game for a marketer: averages hide segments, which is my day job.
- Incident (review U5 L1): 38 data tasks already on Airflow + 1 retrain -> leave it in the DAG. Sure, right. Good mirror of the "use Pipelines" lesson.
- Try it: tapped "overall recall 0.86" as the line to worry about, picked slicing recall by channel/language/age band with a 0.85 floor each. Right: phone 0.60, app 0.91; label 1,800 voicemails, retrain, phone 0.86.
- Gold: "Dropping the columns feels fair, but the transcript still gives the channel away, so the gap stays and now nobody can measure it." That is a real fairness insight I did not have. The voicemail-vs-typed example rows make it concrete.
- Still: option C is the longest and most specific again.

## 120. U6 L3: Clue + Done
- Clue 4/4 (86%, 5 in 100, 3 times as often; CPU = background). Done: the board report by slice, every slice >= 0.85. Exam check: answer LAST (23 of 26). Glossary "i" ate the click a second time in a row; I had to hit the radio itself.

## 121. U6 L4 "Why this one": Intro + Incident + Try it
- Intro: Yara "Can she tell him, in one sentence, why we flagged his refill?" Clear human stakes.
- Incident (review U5 L2): SELECT * FROM market.orders cached -> 0 new orders trained -> turn caching off for that step. Sure, right. Good review of the live-table trap.
- Try it: local vs global explanation. Picked ML.EXPLAIN_PREDICT on this refill. Right. The receipt table (baseline 0.18 + 0.31 + 0.12 + 0.04 = 0.65) is the cleanest explanation of feature attribution I could imagine: I now get SHAP-style attributions without the word SHAP. Receipt vs year's spending summary vs price list analogies are spot on.
- Easy: the question says "this refill", and only one option says "on this refill".

## 122. U6 L4: Done (no clue step in this level)
- Done: 140 calls with reasons; in 9 the top reason was wrong, which exposed a pickup-feed bug. "The reasons found a data bug the score alone would have hidden." Nice payoff: explanations as a debugging tool, not just a nicety. T/F 3 of 3, all taught.

## 123. U6 L5 "Both sides of the assistant": Intro + Incident + Try it
- Intro: Yara "If one asks for someone else's refills, what does it say?" 23 of 200 attack messages leaked. Real-feeling GenAI stakes.
- Incident (review U5 L3): v9 at 69 deployed over champion v6 at 72 -> gate on beating the champion. Sure, right. Continuity nit: I built exactly that gate in Launch 5, and here Market's pipeline has none.
- Try it: tapped "the tool can read every patient", picked Model Armor + a tool scoped to one patient. Right: 191 of 200 blocked, the 9 that pass hit a tool that can only read the signed-in patient, 0 leaks.
- Gold: "An instruction is text, and an injection is text that argues with it." Hotel-key analogy for a scoped tool. Defence in depth taught without the jargon. Loved it.
- Again the option with two parts ("X and Y") is the right one.

## 124. U6 L5: Clue + Done
- Clue 5/5. Done: launch night, 37 blocked, 12 card numbers masked, 3,980 of 3,980 records the patient's own. Exam check: this one had a real distractor ("tools keep their service account, and Model Armor screens messages") that sounds like the try-it answer. I had to think. Picked "each tool reaches only the signed-in patient's data". Right. Still LAST (24 of 27). "service account" untaught.

## 125. U6 L6 "Good enough, and cheaper": Intro + Incident + Try it
- Intro: Oskar "Flash Lite costs far less per token than Pro. What do we lose for the saving?" Very relatable to me (cheaper tool, same quality?).
- Incident (review U5 L4): weight bands cut with each night's own edges in a BigQuery ML scoring view -> move the bands into TRANSFORM. NOT SURE, right. The game's U5 L4 T/F only named TRANSFORM; I answered from "BigQuery ML + ML.PREDICT reads each row's columns" and a vague memory. Fourth time training-serving skew is tested (U4 L5, U5 L4, U5 check Q5, here).
- Try it: Gen AI evaluation service (grounding + safety, old vs new). Right: 94 -> 86 -> fixed prompt 93; the judge catches 21 replies promising early refills. "Word overlap scores a reply that says the opposite almost the same" is a killer line against ROUGE.
- "Look at how many replies have been checked" + "Replies checked 0" + the policy-pages sentence point straight at grounding. Easy.
- Gripe: "grounding" is used in the option before it is defined (the definition comes after the pick, inside the feedback). It was in the U1 section check as a page-term, but never taught in a level.

## 126. U6 L6: Clue + Done
- Clue 5/5. Done: 31,000 questions, $62 bill, 93 in 100 grounding, eval $9 a week. Exam check: answer in the MIDDLE this time (3 options). Right.

## 127. Launch 6 (Watching), the last launch
- Brief twist: the model never trained on a voicemail; 15 in 100 live messages are voicemails from day one. Nurses label the same day.
- Try 1: skew+drift sampled $60, daily continuous evaluation $90, recall per slice $30, feature attributions per message $70 = $250. Passes 4/4 checks but NOT par: "Par passes every check for $190, $60 less. Find it." My FIRST par miss in the whole game, and it felt good: the game finally pushed back.
- My reasoning for try 1: voicemails are there from day one, so drift vs earlier weeks is blind, so I need skew. True, but the real lesson: with same-day labels, a daily join sliced by channel finds the miss on day 2 (0.82, voicemail 0.40), so the input watch is redundant money. Try 2 without the input watch = $190 = par.
- That is the "one fact changes an answer from the levels" done right: U6 L1 taught monitoring inputs because labels came 30 days late; here labels come the same day, so you skip it. Best twist in the game; it tests whether I understood WHY, not WHAT.
- Event (heart drug; 80-plus band recall falls to 0.70): my build rides it out via the daily join + slice. Kept the build.
- Small gripe: the "Mid-month event" block didn't appear in get-page text on the first read; I had to scroll to see it. Minor.

## 128. U6 change order (Mirae: labels now arrive 30 days late via a clinical audit)
- Added back skew+drift sampled ($60) -> $250 = par, first try. "Skew against the training data fires on day 1, a month before the first audited label."
- Lovely: this is exactly my Launch 6 try-1 build. The game made my "wrong" answer right by changing one fact. Best pairing of launch + change order in the game.
- Small bug: Yara's result line is blank under her question on the result screen (every other ticket line has its result).
- Only 1 change order showed for this unit (other units had 2).

## 129. U6 section check: 4 of 5, 1 minute
- Q1 MISSED (a guess): Model Armor jailbreak detection + BASIC vs ADVANCED Sensitive Data Protection. "Basic only inspects, advanced masks." Never taught anywhere in the game; Sensitive Data Protection itself was only named on U6 L5's Done screen ("12 card numbers masked"). My first and only section-check miss, and it is on an untaught detail. Fair exam trap, unfair placement.
- Q2 pick 2: label 3,000 Spanish claims + 0.85 per-language floor in the release check. Confident (U6 L3). Right. Trap explanation good: a per-language threshold triples false approvals.
- Q3 concept drift: retrain on disputes since Sept 1. Confident (U6 L2). Right. Nice nuance: "mixed with years of old labels, the new rule is outvoted".
- Q4 Vertex Explainable AI deprecated, model signed off -> open source SHAP in the container. Deduction by elimination: right. SHAP and integrated gradients never taught in a level (integrated gradients got a page analogy).
- Q5 30% sample, daily, email -> D. Right. Sampling rate analogy (1 bag in 10 at the airport) given on the page.

## 130. THE ENDING (#ending, "Week 13, Friday. The board review.")
- How I got there: the only door is a "Read the sign off" button on Launch 6's result screen. I pressed "Back to the path" the first time and the path never shows an ending card (it says "Replay the launch"). I had to relaunch the par build to find the button again. A player who leaves the launch screen could miss the ending entirely. Real problem.
- Content: my final grid, then 4 sign-offs. Mirae: "Every number on that grid came from rows the model never saw. Where we missed, we said so first." Oskar: "Monitoring was the line I wanted to cut. I would not cut it now." Yara: "The ones I did not check, I can name. That is new." Then: "The board funds a second quarter and attaches a list of 9 more models. The reward for a model that works is another model." Great closing line, made me smile.
- "The quarter in one grid": each model x each person, passed or not checked. Then "What you built, all running": all 6 launch builds side by side with their numbers. That is a genuinely satisfying trophy shelf: I built 6 systems.
- Small inconsistency: Oskar says "6 launches, all at par"; my Launch 6 first try was $60 over par (it took 2 tries). It probably counts my best.
- Next-step card: "You are ready for a full practice check. The story is done. The exam is not." Honest and right. I did NOT take the practice check (usage budget).
- Gripe: the ending doesn't tell me how ready I am per exam section, or show my section-check record (I went 24 of 25 across the 5 I took... U1-U5 5/5, U6 4/5 = 29 of 30). That is the number I'd want on the last screen.
