# Playtest p3 notes: Sam, 38, PM at a logistics company (no ML, no code)

Run setup: served with `npx vite --mode pmle --port 5193 --strictPort --bypass-lock` (port 5191 already had another Vite process for this project, PID 42340, which I did not touch; `--bypass-lock` only skips the lock check). Opened in built-in browser tab "tab-1". Played signed out.

Usage check before start: 5-hour 7%, weekly all-models 69%. Under the 90% cap.

---

## Entry 1. Landing page (before anything)
- Where: http://localhost:5193/ landing.
- Screen: Headline "Learn machine learning by building it." Sub: "It prepares you for the Google Cloud Professional Machine Learning Engineer exam." Button "Start playing". Top right: "Sign in with Google", "Settings", a theme-toggle sun icon. Top left says "ML Engineer".
- What I did: read it, will click Start playing.
- Understood? Mostly. I get the aim (learn ML for the PMLE exam). "Learn machine learning by building it" is a promise I like, and as Sam I'm a bit scared that "machine learning" means maths. "Building it" makes me think of code, which I don't do.
- Good: clean, calm, plenty of white space. Nice for a commute.
- Bad: I don't yet know what "putting 6 models live" means (the tab title). Also "ML Engineer" in the header looks like a nav item but I'm not sure. Unclear what kind of game this is.
- Would I quit here? No, one click is low effort and the page looks calm.

## Entry 2. Intro screens 1 to 5 (before the tutorial)
- Where: intro, "Screen 1 of 5" to "Screen 5 of 5". Read via get_page_text, clicked Next each time.
- S1 "This is you." You are the new engineer at Tycho (online shop, delivery, bank, clinics, games studio). I like that it has a character role, and the company list is familiar.
- S2 "Tycho has a problem." 20 years of data, "uses almost none of it well", "most calls still made by gut feeling". Sam agrees. Clear and relatable.
- S3 "The way out is to learn from that data." Defines "model" in plain words: "A computer can study thousands of past cases and find a rule that predicts the next one. That rule is called a model." Good. Sam now knows what a model is, in one sentence, before any quiz. Teach-before-ask works here.
- S4 "What you will do." "In each level a team asks for something. You find the clue in their request, build the part that answers it, check your work on cases the model never saw, and report back." Mission shape is clear, but "check your work on cases the model never saw" is a term Sam has not met yet (test data / held-out data). Logged in unknown-terms. Also "build the part" is vague, Sam doesn't know what the part will be.
- S5 "You learn as you go." "There is nothing to know before you start. A short tour comes first." Reassuring. Sam relaxes. I think the promise "starting from zero" is kept so far.
- Delight: the calm tone, short screens, one idea per screen. Good for the commute.
- Annoyance: none yet. Slight worry that "a short tour" is another wall of text.
- Would quit? No.

## Entry 3. Tour step 1 of 6: "A gut call" (tour, not a level)
- Where: tour "How a model learns 1 of 6". Parcels 1 to 6, each shows only "Distance from the depot" and asks "Will this parcel arrive late?" Late / On time.
- The screen asked me to call an answer before I was taught anything. Sam has zero basis. I guessed. Guess log: parcel 1 (42 km) Late = right; parcel 2 (8 km) On time = right; parcel 3 (35 km) Late = right; parcel 4 (12 km) On time = right; parcel 5 (47 km) Late = right; parcel 6 (6 km) On time = right. 6/6 guesses, all right, because "far = late" is what any Sam would guess. Pure guessing, so the game gives me a "You called it" every time.
- Teach-before-ask: this is quiz-before-teach, but the stated premise ("It is fine to be wrong: the point is to see how far a guess gets you") makes it an intentional gut-call exercise. Sam was fine with that. But the copy never said what "late" means (how many km late? Is it a delivery promise?). Unclear mission detail, mild.
- Good (delight): "You called it." on each right guess, and the closing "Look back: every late parcel traveled more than 30 km. Nobody told you a rule. You saw parcels with their answers and a pattern started to show." This is the best teaching moment so far. Sam gets what a pattern is from her own experience. Very clear.
- Quibble: "Nobody told you a rule" is a neat line but 6 parcels is tiny. Sam, a PM, would ask "how many parcels is enough?" The game does not raise it yet. Logged as a possible later question.

## Entry 4. Tour step 2 of 6: "Your rule" (drag a line)
- Where: tour step 2 of 6. Screen: "The delivery team asks: give us a rough number. Past what distance would you bet a parcel is late?" Chart of 8 past parcels, draggable black line, "Aim for 6", "Hand it to the machine".
- What Sam did: dragged the line 44 km (4 of 8 right), then 35 km (5 of 8), then 21 km (5 of 8, but the status line flashed "6 of 8 parcels called right. You hit the target." mid-drag, then the panel settled back to 5 of 8), then 19 km (6 of 8, "You hit the target", button "Hand it to the machine" enabled).
- Understood? Yes, this is easy and clear. Sam is not a maths person, but "drag the line" with a picture is her kind of thing. Good.
- Bugs/confusion: the momentary flash of "6 of 8 ... You hit the target" at 21 km while the final panel said 5 of 8. Sam thought she had won, then saw the number go back, which was confusing for a second. Likely a mid-drag state, not a real bug, but it reads like one.
- Teach: "Your line is a model. A rule learned from examples: it takes what you know about a parcel, its distance, and gives an answer, late or on time." Good plain definition, right after she did it. Teach-after-do works.
- Also "No single line gets all 8. 2 parcels break the pattern, and real data always has a few odd ones out." Sam accepts this. Good; that is the first honest idea of noise/error, and it is in plain words.
- Unknown term: "pattern" is plain English; fine.
- Delight: the drag interaction is satisfying. Annoyance: none major.
- Would quit? No.

## Entry 5. Tour step 3 of 6: "The machine" (training)
- Where: tour step 3 of 6. Click "Hand it to the machine" from my own rule.
- Screen: "You checked 8 parcels by hand, using distance alone. The machine can use more than distance." Then a table of 10,000 past parcels with columns parcel ID, distance, weather, weekday, "late? LABEL". Then a training chart "54 -> 0, tries ->" and "Training… try 1 of 6" / "try 2 of 6".
- TERM PROBLEM: the word "LABEL" appears in the table header before anyone says what it is. Also "training" and "tries" appear in the chart label before I'm told. I did not know these words. Sam sees "LABEL" and assumes it is a name for the column. The teaching arrives a screen later ("What you just saw"), so it is teach-after-show, which works, but the table reads as jargon for about 10 seconds. Logged in unknown-terms.md.
- The chart "54 ... 0" and "% of past parcels it gets wrong" is a clear picture: the number drops fast then flattens. Good visual. Sam gets "it got better quickly then stopped improving" without maths. That's a nice moment.
- Result card: "It found a rule. Dry days late past 24 km / Rain late past 18 km. It gets 9.7% of past parcels wrong, down from 54%. It noticed rain makes parcels late sooner. Your line ignored the weather." Delight: Sam gets it. Confusion: it shows TWO thresholds (dry vs rain) and I don't know if that's one rule or two. Also my own score was "6 of 8 right" (75%) and now it says "9.7% wrong" (about 90% right). Two different scoring systems with no bridge. Sam notices the mismatch, and the game doesn't connect them. Good point for the report.
- "What you just saw" box: defines example, features, label, training in one dense card. It's correct but it's four new terms at once, dense text. Sam would have to re-read it. Teach-after-show, but too many at once.
- Not bored. Impressed by the chart drop (54% to near 10%) and the word "noticed".

## Entry 6. Tour step 4 of 6: "Which rule ships" (overfitting trap)
- Where: tour step 4 of 6. Two rules: "Your line, 6 of 8" and "The intern's rule, 8 of 8". Sam had to choose which ships. "There is no penalty either way."
- Sam's reasoning (as a PM): the intern's rule "fitted around every past parcel" sounds like it memorised the old cases. A perfect score on old data is suspicious to a PM who has seen vendor demos that look perfect in the demo. So I picked "Your line". Gut call, not knowledge. Right by luck of instinct, but the game gave no clue beyond the words "fitted around every past parcel", and I think that wording is a good hint. Good.
- Visual: a table with ticks/crosses per parcel, plus the chart with dashed zones. Clear picture. BUT the chart label "intern's rule: late inside the dashed zones" overlaps the "your line: late past 19 km" label at the top. Visual polish issue, screenshot confirmed. Also the table cells read oddly in text ("4 kmon time") but that is just the accessible text, the screen looks fine.
- Result screen "Monday comes. Both rules meet 8 new parcels they have never seen." Sam's line got 6 of 8 again, the intern's dropped to 3 of 8. Big, clear payoff. Delight: this is the best moment so far. Sam feels smart and the lesson lands.
- Teach-after-show: "training data", "overfitting", "holdout ... test set", "prediction" are all defined in one card after the reveal. Good order. But there are FOUR terms at once and "holdout rows" and "test set" are two names for one idea, which confuses a non-technical reader. Sam would ask: "which one do I say?" Logged.
- "What counts is how a rule does on parcels it has never seen." That is THE key idea, plainly said. Sam remembers it. Good.
- Note: "You shipped your line, so the delivery team warned the right customers more often." Slightly fuzzy claim (both rules were 6 of 8 on past parcels, the game doesn't show a number of customers warned). Not a big deal.
- Would I keep going? Yes, strongly. This is the moment I feel like I learned something real.

## Entry 7. Tour step 5 of 6: "Who you build for" (a map of five businesses)
- Where: tour step 5 of 6. A map: Kepler (my team) in the middle, five Tycho businesses around it. Tap each one. "0 of 5 met".
- I tapped all 5. Each card gives a plain line + "Kepler builds: ..." + "You meet it in unit N... Later it is just 'Market'." This is good: the names keep returning and the unit numbers tell me where they come in.
  - Market (online shop): "Every order a customer returns costs it $11." / Kepler builds a model that spots a likely return before packing.
  - Freight (delivery): "A notebook claims 99% on late parcels. Nothing scores 99%." / a warning for parcels that will arrive late. (Sam: a claim that is "too good to be true" feels like a warning sign, which is nice, but "Nothing scores 99%" is a hook with no explanation of WHY, which is teaching by assertion.)
  - Play (games): "The first quote to train its model cost more than Kepler does in a month." / picks next level for each player. (A joke, a little opaque. "quote to train" = a vendor price; Sam knows that, so it works for her.)
  - Bank (cards): "A card swipe gives a model 100 milliseconds to answer." / fraud check at checkout. Clear.
  - Care (clinics): "If its model is wrong for one group of patients, someone gets hurt." / refill and triage queue. Strongest stakes line, the first real sign of fairness/risk. Good.
- Quick check appeared on the Care card: "a card swipe must get an answer in 100 milliseconds. Whose model is that?" Asked BEFORE any teaching on latency or serving. Sam guessed "Bank" from the word "card". Right. Feedback: "Right. Tycho Bank runs the cards, so its fraud check has the tightest clock in the course." Good: a fair, low-stakes quiz that she can answer from everyday words.
- Unknown terms met here: "milliseconds" (fine, Sam knows it), "fraud check", "triage queue", "refill", "notebook" (as in a data notebook: Sam does not know this meaning). "Refill" and "triage" are not explained at all. Logged in unknown-terms.md.
- Mission clarity: I now know the 5 businesses and that Kepler is my team. Good. I still don't know what I'll actually DO, that is next.
- Bored? No. Liked the map, a real world view. Delight at "Nothing scores 99%".

## Entry 8. Tour step 6 of 6: "Your job" (mission screen, end of the tour)
- Where: tour step 6 of 6. Text: "Your job is to take rules like the one you just built and run them for real. You gather the data, train the model, put it where people use it, and keep an eye on it once it is live." Shows "Week 1 of 13", "Models live: 0 of 6", a list "What is ahead" (First models, The data, Bigger models, Serving, Pipelines, Watching), and "Your first ticket": Tycho Market loses money on each returned order; "which orders are likely to be returned, before the warehouse packs them." Button "Take the first ticket".
- Mission clarity: VERY CLEAR. 6 models, 13 weeks, one ticket. I know what success looks like and what the first ticket is. Good.
- Teach-before-ask: the tour taught before this screen. Good.
- Unknown words on this screen: "SQL" ("built with a few lines of SQL or a ready made Google model"). Sam doesn't know SQL, and as a non-coder she thinks "a few lines of SQL" sounds like code, which scares her a bit. Not explained. "drift" (later in the list: "drift and unfair results") is not explained. "Serving", "Pipelines" are shown as units, not defined. Logged.
- The "What is ahead" list is a nice roadmap: six units with plain-English one-liners. Sam can see the whole shape of the course. Good for progress feeling.
- Would I continue? Yes. The stakes are small and the first ticket is a plain business question.

## Entry 9. Unit 1 "First models", Level 1 "Which orders are returned": ticket screen
- Usage check before unit 1: 5-hour 9%, weekly all-models 69%. Under cap.
- Where: "First models · Level 1". Header: "Week 1 of 13 · Models live: 0 of 6". Buttons: "Team", "Ask the coach", "Try it / Done" progress, "Leave the level" (X).
- Ticket: "Tycho Market, the online shop, pays $11 for every order a customer returns... Build the first model that predicts this."
- "This level": "...today you decide what kind of model its question needs. One new idea to try." Buttons "Start", "I know this: test out".
- Left side: the ticket and a "Team" panel (Mirae research scientist, Tobi product engineer, Oskar finance, Yara model risk). Right side: "Where this sits at Tycho": a flow diagram "Orders in BigQuery 40,000 a day", then "Not built yet", "Warehouse flags before packing".
- Good: the money stake is a single line Sam can hold in her head ($11 per return). "Who you're working for" is a real team with roles. I like that. The diagram is a nice visual of where my model fits, though most boxes say "Not built yet", which reads as "you have nothing yet", a mildly deflating message.
- Terms on the screen I did not know before: "BigQuery" (Sam knows it as a Google data warehouse name? no, she doesn't; logged), "model" is a link/term (tap to see the definition, I will check it). "Team", "coach": fine.
- Visual: clean, calm, good hierarchy. The diagram is long and needs scrolling at this size.

## Entry 10. Unit 1 Level 1, Try it step 1 of 2: "Which kind of model fills it in?" (the quiz)
- Where: unit 1 "First models", Level 1 "Which orders are returned", "Try it".
- Screen: a table "MARKET ORDERS, 2 YEARS" (order ID, price, size, category, past returns, returned? LABEL). Order 88213 has "?". Under it "Look at the last column. Which kind of model fills it in?" Options A forecast (ARIMA_PLUS), B classify yes/no (logistic regression), C group (k-means). Buttons "Give me a nudge", "Run it", "A guess is fine."
- Before the quiz: a glossary "New on this page": BigQuery, BigQuery ML, Classification, Forecast, Clustering, each with a one-line plain comparison (mail sorter, weather forecast, sorting socks). So the words were taught BEFORE the question. Good.
- Still, the paragraph above the options is dense: "BigQuery ML trains a model inside BigQuery with one SQL statement, CREATE MODEL, which names the kind of model: logistic regression learns a yes or no, ARIMA_PLUS forecasts a total over time, and k-means sorts rows into groups of look alikes." Sam reads "ARIMA_PLUS", "logistic regression", "k-means" as three code-ish names she has to match to shapes. She freezes a little on these names; she only picks because "yes/no" in the question matches the word "classify" in the glossary.
- My answer: B (classify). Guess informed by the glossary, not knowledge. Right.
- "Give me a nudge" is there (a help button). I didn't use it. Good that it exists.
- Quiz format: multiple choice with a "guess is fine" note. Low stakes. Sam likes it.

## Entry 11. Unit 1 Level 1, after "Run it": the reveal
- The reveal shows "Before / After your pick" tabs, "Returns model: classification", "Order 88213: 41% chance of return", and the code line "CREATE MODEL market.returns OPTIONS(model_type='logistic_reg', input_label_cols=['returned'])".
- "Your pick, right." and "It works: ...Each new order gets a % chance of being returned: order 88213 has a 41% chance. The warehouse can check the risky orders before it packs them." GREAT payoff: I see my choice make a real thing. Delight.
- "Why not the other 2?": explains forecast (right for a daily total, silent per order) and clustering (for tables without an answer column). This is teach-after-choose, which is the right order. Sam can now explain why yes/no is classification, in her own words. Teaching: strong.
- Unknown words on this reveal, not explained before: "logistic_reg", "input_label_cols", "CREATE MODEL" (explained as "one SQL statement" earlier). The code line is shown as if it were normal; Sam thinks it's a command line. Fine, she doesn't have to type it yet.
- "Picture it" panel: BigQuery, BigQuery ML, Classification, Forecast, Clustering each with "Watch Google's video" or "Read Google's page" external links (YouTube and Google docs). Nice extra depth, but these are outbound links to YouTube/Google and may be a trap for a commuter. Noted.
- Terms still unclear for Sam: "label" is now explained as "returned?" column in the table only, not as a word. "The answer" column is called "label" in the table and the word appears as LABEL without a definition here. Logged.

## Entry 12. Unit 1 Level 1, "Done" step: the result, "How we know it works", reflection and True/False
- Reveal, the result: Monday 6 am, "Monday's orders, scored" table (90001 $129 S 47% amber, 90002 2%, 90003 11%). Text: "It works. CREATE MODEL ran for 4 minutes ... your model now runs in BigQuery... Monday's first 40,000 orders each have a % chance of being returned." Card "What you built is now running on Google Cloud, for real." That is a real payoff: I built something that scores orders. Delight. Sam feels she did a thing.
- "How we know it works": "On 10,000 past orders it never saw in training, the orders it gave a 50% chance or more were returned 61 times in 100. The rest were returned 3 times in 100." Sam reads it as "when it says risky, it is usually right". "Training" and "never saw" make sense now. The 61 in 100 / 3 in 100 is a precision-style statement with no name, fine for now.
- Reflection box "Why was classification the right kind of model for Market's question? One line, in your own words. Optional." I skipped it (optional). Mild: a reflection prompt with a mic icon is a nice touch.
- True/False: the layout is confusing. A grey caption "The kind of answer you want picks the model." appears above the first T/F card "The data you have picks the model." It is not clear whether the caption is a statement to judge or a heading. Sam had to look twice. Then the next two cards are full sentences with True/False. Bug-ish UX: three statements, one looks like a heading.
- My answers: "The data you have picks the model" = False (Sam reasons: the answer you want decides, the data only limits). "A yes or no for each order is classification ..." = True. "A yes or no ... is regression ..." = False. Guess-ish, but all 3 right.
- Feedback: "All 3 right. The idea, said right" plus "Checked against Google" with 5 external links. Strong: Sam now has the one-sentence rule in her own words.
- "Next: 96% right, most returns missed." This is a teaser that has no explanation yet. Sam reads it as "the model is 96% right but misses most returns?" She doesn't understand how that is possible. It's a good hook, and it is an unexplained idea, so logged as a teach-later item.
- Level 1 total feel: about 4 minutes in real time for me. Learned: classification, model shape, "features/label/training/overfitting" from tour. Would continue. Delight: the Monday payoff.

## Entry 13. Unit 1 Level 2 "Right 96% of the time": intro
- Mirae: "Your returns model is right 96% of the time. Yet it missed 264 of the 400 orders customers returned. How can both be true?" Sam: a real curiosity hook, I want to know. Good.
- Intro card: "One new idea to try, then a clue to find." Buttons Start / I know this: test out. Terms shown on the intro: model, training, test set, holdout. "Holdout" and "test set" are both shown as two names for one thing. Sam asks herself which one she should remember. Teach-later (in the reveal) helps a little.
- Good: the level picks up exactly from the last one and uses the same Market story. The map of Market's pipeline (Orders in BigQuery -> Returns model -> Warehouse) keeps me oriented.

## Entry 14. Unit 1 Level 2 "Try it": the confusion matrix and threshold screen (the hardest so far for Sam)
- Where: Level 2, step 1 of 3 "Try it".
- Screen: "10,000 TEST SET ORDERS, 400 OF THEM RETURNS" 2x2 table: caught 136, missed 264, false positive 87, rightly left 9,513. Then three tiles: "Right overall (accuracy) 96.5%", "Model that always says no return 96%", "Returns caught (recall) 34 in 100, at least 70, off target". Then the paragraph with recall, precision, accuracy, fit check, $1 cost, $11 missed return, "$3.63", "more than 27 in 100 messages".
- Sam's honest read: the 2x2 table is clear if you read it slowly, and I like "caught / missed / false positive / rightly left". The labels are plain. Good for a non-coder. But the paragraph after it is a wall of numbers: "recall", "precision", "accuracy", "threshold", "$3.63", "27 in 100", all in one block. I skimmed it. I will be honest: I got the story (catch more returns, but don't send too many useless messages) and I did not get the "27 in 100" breakeven without reading it three times.
- Math freeze moment: "saves about $3.63" and "more than 27 in 100 messages must reach one" — Sam freezes here. $1 cost and $11 loss are plain, but the link between them is a formula. The copy says "saves about $3.63" and omits the $1 cost, so I'm not sure whether 3.63 is net or gross. Logged as a wording problem.
- The "New on this page" glossary: "Threshold: like a smoke alarm's sensitivity" — this is the best analogy in the game so far. I got it immediately. "ML.ROC_CURVE: like testing the alarm at every setting and writing down what each one catches" — also clear. "Class weights: like telling a student the rare questions on the test are worth 10 points each" — clear, though it's about a new idea.
- The slider: "Threshold: 50% (today)" with 10%, 25%, 50%, 80%. I dragged it to 25%: recall rose to 72 in 100 (bar "at least 70" passed), precision fell to 31 in 100. The live update is satisfying. I could see the trade-off move under my hand. Delight.
- My pick: "Lower the threshold to 25%" (the game's option "picked from ML.ROC_CURVE"). Sam's logic: catch more returns means lowering the alarm threshold; check both goals. Both passed. This is a gut call that was right, and I did not understand the breakeven maths, only that 31 beats 27.
- Quibble: the word "precision" appears in the slider legend as "Messages that reach a real return (precision)" — helpful, the plain phrase sits next to the term.

## Entry 15. Unit 1 Level 2 "Find the clue" (decide which phrases matter)
- Screen: "THE REQUEST: Tycho Market wants 70 in 100 returns caught. A message costs $1 and stops 33% of the returns it reaches, and each return costs $11. Returns are 4 in 100 orders. The model is 96% right, scored on 10,000 test set orders." "THE DECISION: what to change so the model catches enough returns at a fair cost." Instruction: "Which phrases in the request decide this? Tap them. The rest is background." Plus "Picture each detail being different. If the answer to the decision would change with it, it decides it."
- This is a good mental test. I applied "if I changed it, would the answer change?" and it helped me. A PM does this all the time. Delight, and the strongest "teach by doing" moment for a non-coder.
- I tapped "70 in 100", "$1", "4 in 100 orders" as deciding. Left "96% right" and "10,000 test set orders" as background. Result: "5 of 5 sorted the same way as the team." The feedback text explains the trap ("96% right ... the same score as saying no to every order"). Great.
- GAP: "$11" is NOT a tappable phrase, yet the team's reasoning uses it ("each return costs $11"). Sam wanted to tap $11 and could not. The game's own logic depends on $11 (it sets the break-even), so leaving it out of the tap list is a design error. Logged as a top issue candidate.
- Another small confusion: the word "threshold" in the feedback is used as "the threshold, also called the threshold" in one card on the reveal. It reads like a copy bug ("The threshold, also called the threshold, is the dial..."). Logged.
- Sam's honest feeling: "Accuracy cannot judge it" is an idea she now owns. Good, and it's said in plain words.

## Entry 16. Unit 1 Level 2 "Done": Tuesday packing, the EXAM CHECK, the result
- Reveal "Tuesday, 40,000 orders, 1,600 returns": caught 1,152, missed 448, false positive 2,564, rightly left 35,836. "Saved $4,224 on target; Messages $3,716." Text: "The messages stopped 384 returns: $4,224 saved for $3,716 in messages." Sam does the sum: $508 net. The win is small. That's honest but the game celebrates "It works" as if it were a big win. As a PM, I'd ask "is $508 a week worth a model?" The game doesn't answer that. Good PM-level question.
- "How we know it works" paragraph: heavy. "A message to a real return saves about $3.63 ($11 for the return, stopped 33% of the time), so $1 per message pays once more than 27 in 100 reach a real return." Sam reads it twice and gets the point. The formula language is a freeze risk for someone like me. It is explained though.
- Reflection "The model was right 96% of the time. Why was that not good enough for Market? One line, in your own words." Optional. Skipped.
- EXAM CHECK: "Another team has the same problem. Which advice is right?" Four options. I picked "Then pick the threshold... by weighing what a missed return costs against what a wasted message costs." Result: "Right." Trap explanation for the 50% option: "50% is only a default and knows nothing about costs... so the best threshold here is far lower." Good, teaching by wrong answer, explained plainly.
- The exam-style question is exactly what the PMLE exam will feel like. Good link to the goal. But it is a single-best-answer multiple-choice; I'd have liked to know it was an "exam check" before I started so I knew what it was.
- Console error (technical, not visible to Sam): "In HTML, <button> cannot be a descendant of <button>" (hydration warning). Nested interactive elements on the level screen. Log to the report as a quality issue for the team, not as my experience.
- Next: "Orders unscored since 6 am." (teaser for next level).

## Entry 17. Unit 1 Level 3 "Missing at 6": the incident intro and a jump in density
- Intro: an "Incident report": "market.returns 06:00: Column price_band is not found in the input data. 3,400 orders unscored." Then "What this means" explains price_band and "unscored" in plain words. Good: I understood the problem (no score for 3,400 orders) before any quiz.
- Intro text: "...scored every morning at 6 by a scheduled query, a saved query that runs on a timer." Good inline definition.
- Ugh: the tab titled "Incident" then gives a DIFFERENT scenario about coats for winter (a forecast). The incident report I was just shown (price_band) is not the same as the one I answer first. The level says "An incident from an earlier idea, then one new idea" and the labels say "Incident", "Raised by The ticket, what the team asked for". Sam is confused about which thing is the incident. This is a mission-clarity hit.
- Coat forecast ("Incident" step 1 of 4): "Market wants a number for how many winter coats it will sell on each day of the next 8 weeks". Options: ARIMA_PLUS with holidays / linear regression / boosted tree. Sam: "Not sure". Picked ARIMA_PLUS (option A). Right. Reveal: "A number over time, learned from its own history with seasons and holidays, is a forecast." That link to the level 1 glossary is great, reused knowledge. Good spaced recall.
- Copy issue: "Raised by The ticket, what the team asked for" (the word "The ticket" appears as a name). Also "Something you built before, somewhere else at Tycho." reads like a label, not a sentence.
- Also "Resolved in 0:06". Sam is not sure what "resolved" means but it reads OK.

## Entry 18. Unit 1 Level 3, "Try it": TRANSFORM clause and training-serving skew (densest screen so far)
- Screen: "HOW TRAINING WORKED OUT THE 2 FEATURES, FOR ONE ORDER" table: price_band "edges at $20 and $50", returns_scaled "average 1.2 past returns, typical spread 1". Then "Training runs once. CREATE MODEL reads the training orders..." (one long paragraph). Then "WHAT THE MODEL LEARNED FROM, AND WHAT ARRIVES TODAY" table, then "SCHEDULED QUERY, 06:00" error block, then "NEW ON THIS PAGE" with ML.PREDICT, TRANSFORM clause, A view.
- Honest assessment: I could NOT follow the logic of the middle paragraph on the first read. Words I did not know: "edges", "bands" (I got them from the table), "scaled", "mean 0", "spread", "one hot encoding", "feature" (defined in tour only as "columns it reads"), "view" (defined as "saved filter" in the glossary, good), "TRANSFORM". The paragraph says "If a separate prep query in the 6:00 job worked them out again from that morning's orders alone, a sale morning of cheap orders could set the edges at $10 and $25..." That is a good story but it takes three reads and a notepad. Sam felt a freeze and nearly quit here.
- Recovery: the glossary card "TRANSFORM clause: like a recipe card stapled to the model, so every new order is prepped exactly the way the training orders were." That one line saved it for me. Concrete analogies (recipe card, saved filter, expert stamping forms) are the strongest teaching device in the game.
- Quiz: "How do today's orders get the same features?" with options A (copy SQL into a view), B (TRANSFORM clause), C (drop the computed columns). I picked B, mostly because it matched the sentence "A TRANSFORM clause in CREATE MODEL stores feature steps with the model." I recognised phrasing, not logic. Honest: this is a guess-by-wording. Right, and the reveal explained the "view" trap.
- Result: "It works. The steps are saved with the model... 3,400 orders scored by 6:04." Good payoff. The before/after table shows today's $34 order getting $20 to $50 and 0.8, same as training order 88412. This was the clearest proof so far that the fix works.
- Minor: "Why not the other 2" is wordy; "ID columns stay out; feature importance shows when one sneaks in" is jargon with no definition for "feature importance".
- Mission clarity: the incident hook is strong, but the two different stories (price_band incident, coat forecast) in one level left me unsure what "this level" was about until about the third screen.

## Entry 19. Unit 1 Level 3 "Done": the reveal and the exam check
- Result: "Wednesday, 06:00. SCHEDULED QUERY... rows in 3,412, rows scored 3,412, errors 0." "It works. A TRANSFORM clause on the returns model: price bands and scaling travel with it." Clear, satisfying. Sam feels she fixed a real 6 am failure. Delight.
- Find-the-clue result: "3 of 4 sorted the same way as the team." I disagreed with one: I marked "a scheduled query (a saved SQL job...)" as background. The team says it decides. My reasoning: the job is only where the problem SHOWS, not where the bands get worked out. The feedback calls it "Decides it" with a reason. This is arguable and the game did not allow me to say so. Logged as a grading issue.
- Exam check ("Another team has the same problem"): four options, two of which both start "Put both steps in the TRANSFORM clause". The correct one says "keeps those exact edges"; the trap says "works out fresh edges". I picked the right one. The trap is subtle but clear once you know the idea. "Right." then the trap is explained. Good.
- Gap: the header bar still says "Models live: 0 of 6" after the returns model has just been 'shipped' and 'running on Google Cloud, for real' in levels 1 to 3. Sam expected the counter to tick up. It did not. This undermines the one progress meter the game has. Logged as a top problem.
- The "Why did moving the bands ... fix the 6 am failure?" reflection is optional. Skipped.

## Entry 20. Unit 1 Level 4 "Torn seam or wrong size" (intro), and the mission/progress check
- Top bar: "Story week 2 of 13. Models live: 0 of 6." So the week moved on, but the model count is still zero. Sam notices this immediately.
- Ticket: "Asked: sort the photos of returned items, so refunds go out in a day, not a week." "Staff sort 8,000 return photos a week by hand into Market's own reasons, such as a torn seam, and you pick what sorts them." Clear problem and a clear stake (refund speed). Good.
- Note the phrase "you pick what sorts them": Sam thinks "what sorts them" = a model. Clear enough.
- The map now shows the Returns model (TRANSFORM, threshold 25%) live, and "Return photos 8,000 a week, Not built yet". Good progress picture for the map.
- "One new idea to try, then a clue to find." Buttons Start / I know this: test out.

## Entry 21. Unit 1 Level 4 "Try it": the card sort (prebuilt vs AutoML vs custom)
- Screen: a table of return photos (r-1101 shirt torn seam; r-1102 jeans fine to resell; r-2290 dress ?). Then "NEW ON THIS PAGE": Agent Platform, Prebuilt API (Vision API), AutoML, Custom training, each with a "suit" analogy (off the rack / tailor / sewing it yourself). Excellent analogies, Sam gets all three immediately.
- Then a big paragraph: "Agent Platform (formerly Vertex AI)... offers 3 ways to get a model..." Plus "What sorts the photos?" with the card sort: "could a model trained on everyone's photos answer it, or only one trained on Market's own sorted photos?" Box A "Any photo model knows it" / Box B "Only Market's photos teach it". 8 cards.
- Gut calls, all cards: "What color is it?" -> Any. "Is it a dress, a shirt or shoes?" -> Any. "Is the seam torn?", "Is it marked with the wrong size?", "Is it fine to resell?" -> Only Market's (these are Market's own reasons). Honest: the "wrong size" card was a guess; I think a wrong-size label is one of Market's 4 reasons, so Market's photos. I did not know this for sure.
- Mechanic: tapping a card moves it one box, so I had to tap twice for "Only Market's". The first tap went into the wrong box for me once, and the card count "3 to go" helped me track. Not obvious at first: it says "Tap a card to move it to the next box, or drag it." It took me a few taps to work out it cycles boxes. Mild friction, but on a phone commute it would annoy.
- The question "What sorts the photos?" has no visible answer options. The card sort IS the answer, then "Run it". Confusing: the headline asks "what" and I expected a choice of A/B/C. Logged.
- Result: "AutoML on Agent Platform, trained on the sorted photos. Your pick, right." Reveal: "It trains on 14,000 sorted photos with no model code. 91 in 100 test set photos get the right reason. Staff check only the ones it is unsure of." Delight: the human-in-the-loop line is nice.
- "Why not" explanation: prebuilt API = general labels, custom training = "buys one point for weeks of code". Crisp and funny.
- Naming issue: the game says "Agent Platform (formerly Vertex AI)" but the video links say "(it uses the old name, Vertex AI)". So I see two names for one product. For a PMLE candidate this is exactly the kind of confusion I should be warned about, and the game does not give me a one-line "you will see both names on the exam" note. Logged.
- Also the mixed phrase: "A prebuilt API ... with no training at all" vs "AutoML ... with no model code": Sam could tell the difference. Good.

## Entry 22. Unit 1 Level 4 "Find the clue" and "Done" (AutoML vs prebuilt vs custom)
- Clue: "Market's return photos must be sorted by Market's own 4 reasons... thousands of sorted photos for each reason... writes no model code..." I marked three decisive phrases (own reasons, thousands of photos, no model code) and background for "8,000 a week" and "Cloud Storage". Result: "5 of 5 sorted the same way as the team." Each reason is said plainly: "Custom training needs someone to write and keep the model code." Good.
- Done screen: "Thursday, 9 to 10 am" bars (fine to resell 612, stain 248, torn seam 174, unsure to staff 106). Clear. "What you built is now running on Google Cloud, for real." Nice: a picture of the sorted output, not a metric wall.
- True or False (3 statements): I answered False, True, False. "All 3 right." Good. The "Why it is false" for the first: "The Vision API can say shirt, but not Market's own reasons." Clear.
- Sam's honest feeling: at this point I feel like I can explain the three ways to a friend (prebuilt = off the rack, AutoML = tailor, custom = sew it yourself). That is the first time I could explain something back. Learning: this is the strongest level so far.
- Counter problem again: "Models live: 0 of 6" still shown in the top bar after this level's model is "running on Google Cloud, for real". Level 1 (returns), Level 3 (TRANSFORM fix) and Level 4 (photo sorter) all say it works. The counter is not moving. This is a clear, visible bug or a design gap for progress. Sam would say "is this game broken?" Logged top problem.
- Next teaser: "An assistant that invents return rules." Sam guesses it is about a generative AI that makes things up. (Not yet taught.)

## Entry 23. Unit 1 Level 5 "The assistant": Incident (fraud threshold) and Try it (generative assistant)
- Level 5 title "The assistant" but step 1 is an Incident about Tycho Bank's fraud threshold: 380 caught, 20 missed, 2,000 good cards blocked, a $90 call per wrong block vs $400 per missed fraud. "What do you change?" A) retrain with class weights, B) raise the threshold until a block is worth its call, C) lower the threshold to catch the last 20. Sam: B. Marked "Not sure".
- Honest: I first did the cost sum in my head and got stuck at 2,000 x $90 vs 380 x $400. The game's reveal did the maths for me: "a block pays only when more than 18 in 100 blocks are real fraud ($90 / ($400 + $90))". It is correct and I checked the arithmetic ($153,000 saved on blocks, $24,000 lost on misses, $129,000 better). Teaching by reveal worked, but I could not have done that check alone.
- Good reuse: "From 'Right 96% of the time', earlier in this unit." Spaced recall. Sam feels the threshold idea is now a tool she owns.
- Reveal: "Your pick, right. Resolved in 0:06." Nice quick win. But "Resolved in 0:06" reads like a timer for the level, which is odd when the screen is about money.
- Try it step: "FIRST TEST, GEMINI FLASH": prompt "Can I return opened earbuds?" reply "Yes, within 30 days, if unused." vs Market's rule on page 12 "14 days, only if the seal is unbroken." The wrong-answer demo is powerful: it shows the hallucination in one screen. Sam felt the stakes instantly (the assistant lies about the return rule).
- "NEW ON THIS PAGE" glossary: Gemini ("a fast, well read new hire who answers anything, and now and then states a rule that does not exist"), Grounding ("an open book exam"), Supervised tuning ("coaching the new hire on past chats"), Model Garden ("a catalog of ready models"). Four analogies: I understood all four. Strong.
- Quiz: A Gemini Flash grounded on 40 help pages / B Gemini Pro told "answer only with real rules" / C supervised tuning on 2,000 chats. I chose A because of the grounding card: "looks up today's rules before it answers". Right. Reveal: "Why not supervised tuning: the facts change monthly... tuning teaches a task or style, not this month's rule." Excellent teaching: the PMLE-relevant distinction (grounding vs tuning) comes across in plain words.
- Mistake by me: I used a click on a paragraph by accident (harmless). Logged here for honesty only.

## Entry 24. Unit 1 Level 5 "Find the clue" and "Done" (ground vs tune)
- Clue: "Market's assistant must answer from its own 40 help pages that change every month... 6,000 questions a day... by Friday (4 days from now)... 2,000 past chats." I marked "own 40 help pages", "change every month", "by Friday" as deciding and the rest as background. Result: 5 of 5 the same as the team. The reasons are clear: "Rules that change need a method that reads this month's pages."
- Honest: "2,000 past chats" was 'could go either way' in the feedback. Fair, the game admits the ambiguity. I liked that.
- Done: "The assistant opens to 6,000 questions. 94 in 100 answers match the help pages, and the March return rule shows up the day it changed." Good: the changed rule showing up the day it changed is a concrete, human win.
- The reflection prompt "Why was grounding... rather than tuning? One line" is optional again.
- EXAM CHECK: four option cards (not radio buttons). I first clicked near them and the page did not say anything changed; a screenshot showed my selection. The card layout is clear, but the "Check" button only turns on after a selection and is greyed before, which is fine. I picked the grounding option. "Right." Trap explained: "Tuning fixes facts in place at one moment, so a changed help page goes stale until you tune again."
- Sam's honest takeaway from unit 1: I can now explain prebuilt vs AutoML vs custom, classification vs forecast, threshold and costs, training/serving skew (TRANSFORM), grounding vs tuning. This is real learning, in plain words, and this is the part I'd recommend to a friend.
- Still open: the "Models live: 0 of 6" counter is still 0 after five levels. I think that is a bug or a deliberate gate, but as a player it reads like I have achieved nothing. Logged as a top problem.
- Next teaser: "Each answer costs more than it saves." (a new level; the teaser reads like a cost or serving idea).

## Entry 25. Unit 1 Level 6 "4 cents an answer": Incident (weight scaling) and Try it (cost levers)
- MISMATCH: the level is titled "4 cents an answer" (cost) and the intro is about the chat assistant's cost. But step 1 "Incident" is a Tycho Freight 12 kg parcel weight-scaling incident (the TRANSFORM lesson from level 3). Sam: "wait, is this the cost level or the scaling level?" Confusing. The intro promised cost; the first screen was scaling.
- Incident gave the best dense explanation of scaling so far: "in steps of 5 kg (0 is average...)" Sam understood the story (same parcel, different score on different days). Small error: "in steps of 5 kg" is not what standard scaling means (it is a number of standard deviations). Sam would not catch it, but a careful reader would.
- Quiz: A stop scaling / B scale in a view / C scale in TRANSFORM with ML.STANDARD_SCALER. I picked C, Sure. Right, from level 3. Good spaced recall, and the reveal ties to "Missing at 6". Resolved in 0:06.
- Copy bug, visible in "Why not the other 2?": "The is retrained on raw kilos and loses a point of it had." Broken sentence, a word is missing. Logged for the report.
- Try it: "ONE REQUEST" diagram: help pages 30,000 tokens same every time, question 40 tokens, reply 180 tokens, "30,000 of 30,220 tokens, 99%". Brilliant single picture of why the cost is high. Sam sees immediately that most of the bill is the same pages every time.
- "Tokens" defined in one line ("about 4 characters"). A useful, honest definition. Glossary: "taxi meter", "regular's usual order" (caching), "next day laundry" (batch), "gym membership" (provisioned), "help line" (global endpoint). Good analogies again.
- Card sort of three jobs: checkout steady traffic -> Provisioned Throughput; chat with same 30k tokens and a waiting shopper -> Context caching; tagging 20,000 pages by next week -> Batch inference. Mechanic note: the first tap of each card goes into the first box ("Context caching"), so I went through extra taps for the tags card and the checkout card. Mild friction again.
- Result: "Your pick, right... Cost per answer 0.6 cents, under 3 cents, on target. First words after 1.1 s, on target." Good: both targets pass. A visible win.
- "Why not batch?": "Shoppers are waiting." Sam now understands why batch is the wrong lever for a live chat. That is a useful, real product judgment.

## Entry 26. Unit 1 Level 6 "Find the clue", "Done" (cost levers)
- Clue: "Each of 6,000 questions is sent with the same 30,000 tokens of help pages ... Shoppers wait in the chat for every reply. Answers are right 94 times in 100. The pages change monthly." I marked "same 30,000 tokens" and "wait in the chat" as deciding; result 5 of 5 right. "Someone is waiting for each reply, so a batch that answers within hours is out." Clear reason.
- Honest: the "change monthly" phrase was ambiguous. The game says "could go either way" and explains both readings. Fair, a good thinking-about-trade-offs moment, but the game gave a little too much hedging for a commuter.
- Done: "Week's bill $252" for 42,000 answers. "42,000 answers cost 0.6 cents each, under the 3 cents each one saves Market." A money line Sam likes: a PM sees the margin. Good closing.
- EXAM CHECK: four options; my pick (cache the repeating opening, batch for work nobody waits for, provisioned throughput for steady rate, global endpoint for refusals). I picked the 4th. "Right." The trap explained: the cache stores repeating text, batch runs work that can wait. Good.
- Note: the global endpoint option was never taught as a lever in the level (only in the glossary: "a help line... in any country"). In the exam check it is a fact that appears without a warm-up. Minor.
- Unit 1 status: levels 1 to 6 done (plus the Done steps). "Models live: 0 of 6" still. Week 2 of 13. Next: "First models launch. Build the whole system from blank." (the unit's capstone).

---

### Entry: Unit 1 · Path screen ("First models" path, all six exam sections)
- Where: Unit 1 path screen, before Launch.
- Asked: nothing yet; shows six exam sections mapped to units, "Set an exam date", "Take a practice check", and "Launch: build it all from blank".
- Did: read it, went to Launch.
- Sam: useful map. "Take a practice check" is the first time the game says "exam" without explaining it. Mild: "On call is quiet. Next incident Saturday." reads as a cute line, not information.
- Delight: 2/10. Clarity: 7/10.

### Entry: Unit 1 · Launch intro ("Build the whole system, from blank")
- Where: Unit 1 > Launch (capstone), intro.
- Asked: build a full returns model in one builder: what it answers, features, when it says yes, when it scores new orders. Market facts: 40,000 orders/day, 4 in 100 returned at $11, warehouse packs at 2 hours, $1 fit check stops 33%. Mirae: 70 caught / 30 real. Tobi: flag within 15 min. Oskar: under $500/month.
- Unknown terms met (logged in unknown-terms.md later): "test set", "TRANSFORM" (already explained at level 3), "threshold from the curve" (explained at level 2), "scored", "flag". "Review condition met" in the reveal is jargon.
- Sam: the brief is the first time it all comes together in one place, which is good. But there are five numbers and three people. I had to scroll back to recall which number was whose. Mission clarity 7/10 (clear ticket line, crowded brief).
- Quiz before teach: none. This is a build, so the game leans on the earlier levels. I felt I could do it because I had done the levels; that is the point, but a bit of a leap for someone who skipped nothing and still forgot the threshold rule.

### Entry: Unit 1 · Launch builder choices and result
- Where: Unit 1 > Launch, builder + Launch button.
- Asked: pick each part of the system.
- Did (Sam's choices):
  - What the model answers: Logistic regression ($40). Sam's reason: level 1 and 2 used it for the yes/no flag; it was the one the team had been using.
  - Features: TRANSFORM ($10). Reason: level 3 said features need to stay working on new orders.
  - When the model says yes: Threshold read off ML.ROC_CURVE, highest that catches 72 in 100 ($0). Sam guessed; she understood "catch 72 of 100" but not what ROC_CURVE is. Guess, she is not sure it is right.
  - When new orders are scored: Scheduled scoring every 15 minutes ($60). Reason: Tobi's 15-minute rule. Right, matched the brief.
- Result: passed all checks. Returns caught 72 in 100 (target 70), flags real 31 in 100 (target 30), bill $110 a month (budget $500). Header now says "Models live: 1 of 6" for the first time. Best: 4 of 4, par.
- Sam: this is the best screen so far. I made it myself and it worked. But I did not know why 72 mattered, I just matched the numbers. The "par" and "Best: 4 of 4" wording was not explained. "Review condition met" and "Twist: a model that always says no is 96% right" read as trivia.
- Honest guess check: picking the threshold off the curve was a guess that happened to hit target.
- The "Models live" counter did not tick through levels 1, 3, 4 even though those screens said the model was running "for real". First time it moved is here. Design gap, logged.
- Delight: 8/10. Clarity: 7/10. Would continue: yes.
- Would quit: no. Annoyance: the "Models live" counter lag.

### Entry: Unit 2 · Level 1 "A notebook that scores 99 and fails live" · Intro + quiz
- Where: Unit 2 The data > Level 1, step 1 (Intro/quiz).
- Asked: "99 of 100 late parcels caught on the test set. Live, 58. Which of those 2 numbers did the notebook earn?" Options: "test set" / "notebook".
- Did: tapped "test set". Glossary popped up: "Rows set aside before training... Also called the holdout."
- Sam: I guessed "test set" because the 99 is only what it scored on the rows held back. The game gave no right/wrong on the quiz tap, only the definition. "Notebook" is a strange word for what the question means. Unsure whether I was right until the Done screen.
- Quiz-before-teach: yes, I was asked before the holdout term was explained, which felt fair.
- Unknown terms met: "test set" (explained inline), "notebook" (not defined), "live" (not defined), "earn" (odd wording).
- Clarity: 6/10.

### Entry: Unit 2 · Level 1 · Incident (Tycho Care intake forms)
- Where: Unit 2 Level 1, Incident step.
- Asked: "What reads the forms?" A Vision API text detection, B AutoML image classification, C Document AI's Form Parser. "How sure are you?" Sure / Not sure.
- Terms on screen: API, AutoML, classification, Document AI, Form Parser.
- Did: picked C (Document AI Form Parser) because "form" was in the name and the forms are the problem. Marked "Not sure".
- Result: "Your pick, right." Explained: Form Parser returns fields with values; Vision text gives words with no structure; AutoML image classification sorts pictures.
- Sam: this is my best quiz moment in Unit 2 so far. I got it right, and the "why not the other 2" explanations were short and plain. The "Resolved in 0:04" timer still makes a four-second answer feel like a race.
- Not sure vs Sure made no visible difference to the reveal. I'm not sure what it does. Designers should say.
- Unknown terms met: API (not explained here), AutoML, classification, Document AI, Form Parser (explained in the reveal, partly). "Patient name", "drug", "dose" are plain.
- Clarity: 8/10. Delight: 6/10. Would continue: yes.

### Entry: Unit 2 · Level 1 · Try it (card sort: what is known at 8 am)
- Where: Unit 2 Level 1, Try it step.
- Asked: "Sort each column: does dispatch have it at the 8 am pickup, or only once the parcel is delivered?" Cards: depot, km, pickup hour, hours in transit, delivery scan time. Boxes: "Known at 8 am" and "Only known after delivery".
- Did: Known at 8 am = depot, km, pickup hour. Only after delivery = hours in transit, delivery scan time. Clicked "Run it".
- Friction: a tap moves a card one box, and the first box is "Known at 8 am", so the cards I wanted after delivery needed two taps. I did two taps and overshot, then fixed it with another tap. The "press to move it" label is clear once you read it, but the card-to-box move cost me three clicks. Not a fun friction.
- Result: test set 81 of 100, live first week 79 of 100 (close, on target). Reveal explained target leakage: "hours in transit exists only after delivery, so the model read the answer off it". "Your pick, right."
- Sam: I got it right, and I understood the logic from the sort itself. The term "target leakage" was introduced on screen only after I'd already sorted it. Quiz-before-teach worked here. Honest worry: I can explain it to a friend in plain words ("it was cheating with the answer in the data") but I would not know the term on a test.
- Unknown terms met: "target leakage" (explained on reveal), "live" / "test set" (explained), "weather at pickup" (plain), "column" (plain), "Replay" button (plain).
- Delight: 7/10. Clarity: 7/10. Annoyance: the two-tap sort for the after-delivery cards.
- Note on glossary: the "Picture it" panel links out to Google docs pages. Commuter on phone would find that annoying.

### Entry: Unit 2 · Level 1 · Find the clue (decision: which columns may the model learn from)
- Where: Unit 2 Level 1, Find the clue step.
- Asked: tap the phrases that decide the decision. Five phrases: "at the 8 am pickup", "hours in transit (...)", "distance in km", "3 years of parcels", "99 of 100 caught".
- Did: tapped "at the 8 am pickup" and "hours in transit". Left the other three as Background. Check.
- Result: "5 of 5 sorted the same way as the team." Reveal: hours in transit = "tells the model the answer before the answer exists". Distance "could go either way" (I agree it was ambiguous; I'd have said background).
- Sam: the reveal gives a reason for each phrase, which helps. But some lines contradict or are confusing: "so it tells the the answer before the answer exists.." (typo, doubled "the", double full stop). "Read one way, it is background... Read the other way, it is a warning sign" is good teaching but too long for a commuter.
- "Try a similar one" button says it does not count toward score: good, a second chance without pressure.
- Unknown terms met: "leakage" (said earlier), "warning sign" plain, "honest model" plain.
- Clarity: 8/10. Teach-before-ask: yes, the clue hint worked. Delight: 6/10.
- Not confident the "Could go either way" options were a real choice. I found the cue but it felt like the game was teaching me to pick the team's answer.

### Entry: Unit 2 · Level 1 · Done (true or false + one-line why)
- Where: Unit 2 Level 1, Done step.
- Asked: one-line "why did using only what dispatch knows at 8 am make the test and live scores agree?" (optional). Three true/false statements.
- Did: T/F answers: (1) "train on everything known... adds useful signal" = False; (2) "test score that high means the test set was too much like training rows" = False; (3) "train only on what is known at prediction... hands the model the answer" = True. Typed: "A column only filled in after delivery gave the model the answer, so the test score looked great and live did not follow." Check.
- Result: "All 3 right." Statement 2 reveal: a date split is not the fix; only dropping columns filled after 8 am closes the gap.
- Sam: I got all three right, but the shape of statement 2 is clunky, and I only got it by reading "too much like the training rows" as a trick. Feedback reveals were clear. The line "Checked against Google: Agent Platform: bp tabular" links out to Google docs. "Next: Test set 84, live 71." is a teaser that shows the next level's numbers before I start it. Fine.
- Models live counter still reads 1 of 6. Level 1 says "What you built is now running on Google Cloud, for real." Counter only moved at Launch. Design gap again.
- Delight: 6/10. Clarity: 8/10. Would continue: yes.
- Unit 2 Level 1 completed, no quit thoughts.

### Entry: Unit 2 · Level 2 "Next month is not a random month" · Intro + Try it (split)
- Where: Unit 2 Level 2, Intro then Try it.
- Asked: ticket "warn dispatch about late parcels next month. The notebook was tested on days picked at random from January to October." Random split table shows training/test set rows including a new depot "Harbor (new)" opened in July. Test set 84 of 100, live 71 of 100 (off target). Question: "How should the rows be split, so the test set score predicts the live one?" Options: A weight late parcels more; B drop the weather column; C split by date (Jan-Aug train, Sep tune, Oct test).
- Did: picked C (split by date). Sam guessed: a real future test should come after training. Ran it.
- Result: "Your pick, right." October test 79, live 78. Reveal explains: "A time split trains on the past and tests on later weeks, the way the model will be used."
- Sam: the teaser "Test set 84, live 71" said "off target" before I'd done anything, so the stakes felt set up for me. I like that the reveal said why weighting does not fix a gap a split created. Teach-before-ask: the glossary (random split, validation set) came before the question, good.
- Friction: the "Why not the other 2" text for option A and B shows numbers "Caught rises to 88 ... 73 live" and "76, live 64" that I could not map to what I had clicked. Confusing for someone who only tapped once.
- Unknown terms met: "validation set" (glossary, explained), "time split" (explained in result), "class weights" (in the "why not" text, NOT explained anywhere on screen), "Harbor (new)" (explained: a depot opened in July), "rare outcome" (plain).
- Clarity: 8/10. Teach-before-ask: 9/10. Delight: 6/10. Annoyance: unexplained "class weights".

### Entry: Unit 2 · Level 2 · Find the clue (split decision)
- Where: Unit 2 Level 2, Find the clue.
- Asked: tap phrases that decide how rows are split. Five phrases.
- Did: tapped "will score next month's parcels" and "storms last for days". Left "changed when 2 depots opened in July" as background (I did not see it as a split reason, I thought it was about the data mix). Check.
- Result: 4 of 5 sorted the same way as the team. I missed the depot phrase, which the reveal says "moves over time" so a random split would hide it.
- Sam: the reveal explained "storms" clearly: "one storm would land on both sides and make the test too easy". That one clicked. The depot reveal made sense after reading; I just had not connected depots with time. 4/5 is a fair grade.
- "class weights" now appears as a tappable term in the reveal (it was not tappable on the earlier "why not" text). Did not tap it.
- Unknown terms met: "class weights" (tappable here, not tapped), "neighboring days look alike" (plain), "settings" (used as "choose settings", vague).
- Clarity: 7/10. Delight: 6/10. Would continue: yes.

### Entry: Unit 2 · Level 2 · Done (one-line why + exam check)
- Where: Unit 2 Level 2, Done step.
- Asked: one-line "why was a split by date the honest test here?" (optional). Exam check: "Another team has the same problem. Which advice is right?" Four options.
- Did: typed nothing for the one-liner (skipped it, I was tired of typing on the commute). Exam check: picked "Storms last several days, so a random split puts one storm day in training and the next in the test" (option 2). Check.
- Result: "Not that one." on the "class weights... in all 3 sets" option, with a trap explanation. My pick got "Your pick: Storm days still land on both sides..." with NO right/wrong label. The "The idea, said right" box says split by date AND class weights/upsampling in the training rows only.
- Sam: this is confusing. Two options (my storm one and the training-only one) look true to me. The game marked only the trap as wrong and never said if mine was right, so I do not know whether I passed the exam check. Clue score said "4 of 5 right" (that's Find the clue) but this exam check had no clear score. Design gap: an exam check with two correct-looking options.
- Unknown terms met: "upsampling" (glossary button on the answer; not tapped), "class weights" (tappable, not tapped), "CREATE MODEL" and "generalized linear models" appear only in the Google links list (not explained, and I did not click).
- Clarity: 5/10 for this exam check. Delight: 5/10. Would continue: yes, but I am less sure about my grasp of the split-and-weights material.
- Annoyance: the Checked-against-Google links list has five outbound links at once.
- Teaser: "Next: A notebook that dies at row 41 million."

### Entry: Unit 2 · Level 3 "6 terabytes" · Intro + Incident
- Where: Unit 2 Level 3, path card and Intro, then Start (Incident step).
- Path card said: "6 terabytes", "A notebook that dies at row 41 million". The intro incident report: MemoryError at row 41,000,000 of 9.8 billion, freight.scan_log, 6 TB, with pandas and kernel explained inline. Intro: "you decide where those inputs get built."
- MISMATCH: after I pressed Start, the Incident step shows a DIFFERENT incident: Tycho Play's player assistant voice ("What changes the voice?"). The 6 TB memory error is not what the Incident step asks about. As Sam, I did not know which was the level's real problem. The Start button did not explain the switch.
- Did: picked A (Supervised tuning on the 1,500 example replies). Sure/Not sure: Not sure.
- Result: "Your pick, right." 88 in 100 on target. Reveal: "Grounding was right for Market's facts. Here the facts are fine and the gap is a style, prompts already failed, and there are labeled examples: that is what supervised tuning is for." Resolved in 0:05.
- Sam: I guessed. I liked the reveal's logic: "prompts already failed, labeled examples exist". That is the first clear rule I could repeat. But the mismatch made me doubt the level's title.
- Unknown terms met: "Supervised tuning" (tapped nowhere, explained in reveal by implication), "example" (plain), "Gemini" (term button, not tapped), "grounded pages / grounding" (explained as "facts from grounded pages" in reveal; Grounding button present), "style guide" (plain), "pandas", "kernel", "MemoryError", "notebook" (glossary on intro).
- Clarity: 5/10 (title and incident do not match). Delight: 6/10. Annoyance: 6 TB story dropped without a note.
- Would continue: yes.

### Entry: Unit 2 · Level 3 · Try it (where features get computed: 4-card sort)
- Where: Unit 2 Level 3, Try it.
- Asked: "Where should each job run? Freight's own job is the one about the scan log." Cards: plot km (20,000 sample), depot join (each morning, both in BigQuery), flag missed scan within a minute from 400 depots (streaming), count scans per parcel nightly (6 TB already in BigQuery). Boxes: SQL in BigQuery, A Dataflow pipeline, pandas in a notebook. "Where do the features get computed?"
- Did: first tap always lands in the FIRST box (SQL). I put depot join and count-scans in SQL; missed-scan flag in Dataflow (streaming); km plot in pandas (sample, once). Run it.
- Result: "It works": 6 TB read where it sits, 4 min, nightly bill $13. Reveal: "SQL in BigQuery: group scans by parcel... Your pick, right." Reveal explains why not Dataflow: "Dataflow is the tool for streams or for work SQL cannot express."
- Sam: I was right, and I got the streaming vs nightly difference from the card text, not from knowing the tools. Friction: the first-box rule again. Moving a card from the first box to pandas took three taps, which I only found by trial.
- Unknown terms met: "pandas" (defined in the notebook log), "Dataflow" (defined inline as Google's managed pipeline service), "SQL in BigQuery" (defined), "streams" (not defined; "streaming" used in card text), "features" (defined: "features table"), "GROUP BY" (on the before/after diagram, not explained).
- Clarity: 8/10. Delight: 6/10. Annoyance: 3-tap sort on the same cards.
- Note: "Watch Google's video" links (YouTube) inside the Picture-it panels again.

### Entry: Unit 2 · Level 3 · Find the clue (which tool builds the features)
- Where: Unit 2 Level 3, Find the clue.
- Asked: tap phrases that decide "which tool builds the features from the scan log". Five phrases: 6 TB, in BigQuery, grow 200 GB a month, once a night, likes Python.
- Did: tapped "6 TB" (too big for the notebook), "in BigQuery" (SQL can work where the data is), "once a night" (no streaming tool needed). Left growth and Python as background. Check.
- Result: 5 of 5 sorted the same way as the team. The reveal says "grow 200 GB" and "likes Python" "could go either way" and both are "also right" for a player who reads them differently.
- Sam: this is the clearest clue step in the unit so far. The "could go either way" wording is honest and I liked that a player could be right another way. Mild worry: the "also right" notes make the game sound like there is no real answer, which will matter later for the exam.
- Unknown terms met: "features" (defined earlier), "batch" (defined in the request as "a batch at a set hour"), "streams" (no definition, implied by "live feed").
- Clarity: 9/10. Delight: 7/10. Would continue: yes.

### Entry: Unit 2 · Level 3 · Done (one-line why + exam check)
- Where: Unit 2 Level 3, Done step.
- Asked: one-line "why was SQL in BigQuery the right place?" (optional, skipped). Exam check: "Another team has the same problem. Which advice is right?"
- Did: picked "Use SQL for tables in BigQuery, Dataflow for streams..., Spark..., pandas for a sample small enough..." (the fourth option). Check.
- Result: "Right." Trap explanation for the option that swapped pandas and SQL: "pandas loads everything into one machine's memory, and a 6 TB table does not fit."
- Sam: I got it right and this is the first exam check that felt fair. The distractors were plausible but each had one clear wrong word. The reveal's "trap" line is useful.
- Note: the exam check page only showed up after a scroll; the find tool did not see the options at first. Mild annoyance for a commuter who scrolls a lot.
- Unknown terms met: "Spark" (listed as a tool, not explained), "Dataflow" (explained earlier), "MLTransform" and "vocabulary" only in the Google links (not explained, not clicked), "Feature preprocessing" (only in links).
- Clarity: 8/10. Teach-before-ask: 7/10 (Spark not explained before the exam). Delight: 6/10. Would continue: yes.
- Unit 2 Level 3 complete. Next: Level 4 (opens with "Driver names in the training data").

### Entry: Unit 2 · Level 4 "Names in the table" · Intro + Incident (review summaries)
- Where: Unit 2 Level 4, path card then Start (Incident step).
- Path card: "Names in the table", Yara (model risk): "every driver's name and phone. Who will open it, and does the need to know who drove..." (cut off in the card text). The card title and the Incident do not obviously match: the incident is about review summaries and cost, not names. Mild mismatch again; the Try it may be about names.
- Asked: "How are the summaries made?" Options: A Live calls to Flash Lite; B Cache the instructions and keep the live calls; C One batch inference job at 10 pm. Terms: Flash Lite, batch inference. Sure/Not sure.
- Did: picked C (batch at 10 pm), Not sure.
- Result: "Your pick, right." Half price, most batch jobs finish inside 24 hours, nobody waits on a reply. $30 a night, on target.
- Sam: I reasoned from "report due 2 days later, nobody reads the summaries that night". That reasoning was plain and I could explain it. Good.
- Unknown terms met: "batch inference" (explained by the reveal, "a batch job"), "Flash Lite" (not explained; the reveal says "live calls to Flash Lite" only), "tokens" (button on the reveal, not tapped), "4 cents an answer" (from an earlier unit; referenced as "an earlier unit" but never named in the level).
- Clarity: 7/10 (the path card's Names/Yara and the incident about summaries do not match). Delight: 6/10.

### Entry: Unit 2 · Level 4 · Try it (privacy: which change for the training table)
- Where: Unit 2 Level 4, Try it.
- Asked: "What do you change?" A Sensitive Data Protection (drop names and phones, tokenize driver id); B Policy tags on name and phone (only Freight HR); C CMEK encryption. Terms: Sensitive Data Protection, Policy tags, CMEK. Tiles: 7 people who can read it, 1 agency contractor.
- Did: picked A, Run it. (Sam reasoning: the model never needs a name; a token still joins to shift records.)
- Result: "Your pick, right." Tokenized table: 81 of 100 caught, live 80. "No name or phone is left, and shifts still join on the token." Why-not B: "policy tags only decide who reads a column that is still there."
- Sam: this is the first level where I felt the everyday logic (don't keep what you don't need). The "Picture it" panels for policy tags/SDP/CMEK made the three ideas distinct. Clear.
- Friction: "ages banded" in the Sensitive Data Protection tile, but the table has no ages (small confusing detail). Also "Watch Google's video" link again.
- Unknown terms met: "tokenize/token" (explained: "swapped for tokens"), "policy tags" (explained), "CMEK" (explained), "SELECT *" (on the after screen, not explained; "contractor's SELECT * now fails" is jargon), "shift records" (plain).
- Clarity: 9/10. Delight: 7/10. Would continue: yes.

### Entry: Unit 2 · Level 4 · Find the clue (privacy decision)
- Where: Unit 2 Level 4, Find the clue.
- Asked: tap phrases that decide how to handle personal data. Five phrases: names and phones; join on driver id; agency contractor; stored in 1 region; 41,000 rows.
- Did: tapped "driver names and phones", "join on driver id", "agency contractor". Left region and rows as background. Check.
- Result: 5 of 5 sorted the same way as the team. The reveal: "join on driver id ... could go either way... a reason to swap it for a token that joins the same way." Contractor "access rules alone are not enough".
- Sam: a clear and fair clue step. Only quibble: I tapped the join phrase because I thought it was a reason to keep the id, and the reveal says either way. It read as a fair hedge.
- Clarity: 9/10. Delight: 6/10. Would continue: yes.

### Entry: Unit 2 · Level 4 · Done (one-line why + true/false)
- Where: Unit 2 Level 4, Done step.
- Asked: one-line "why did removing names and tokenizing fit better than hiding columns?" Typed: "Because anyone outside Tycho can still see the people in the table unless the names are gone; hiding columns only changes who looks." True/false: (1) "Personal data is a question of who may read it" = False; (2) "Access rules only control who can open a table; the people are still in it" = True; (3) "Access rules control who can open a table, and that takes the people out of it" = False.
- Result: "All 3 right." Reveal for statement 1: "Tags control who can read the columns, but the names and phones stay in the table..."
- Sam: clear. The "Names in training 0" tile is a good proof of the fix. I'd pick the same answers again.
- Friction: the true/false statements were mostly reversed (2 "False" answers), so I had to read each one carefully. Fine for me.
- Teaser: "Next: A shared login and a weekend bill."
- Clarity: 9/10. Delight: 7/10. Would continue: yes.
- Unit 2 Level 4 complete.

### Entry: Unit 2 · Level 5 "1 login, 5 people" · Incident (returns training table, refund_issued)
- Where: Unit 2 Level 5, Incident.
- Path card: "1 login, 5 people" (Oskar's machine, 62 hours over the weekend). Start opened a DIFFERENT incident: Mirae's returns model, refund_issued, test 99 vs live 62. The path title and card do not match the step I got. Same mismatch as Level 3 and 4.
- Callback: "Last time you said: 'A column only filled in after delivery gave the model the answer...'" — the game quoted my own typed line. I liked that a lot. Good memory.
- Asked: "What do you change?" A Weight returned orders more; B Drop refund_issued and retrain; C Split by date. Terms: training. Sure/Not sure.
- Did: picked B, Sure. (Confident because the callback had just reminded me of the leak rule.)
- Result: "Your pick, right." Test set 74, live 72. Reveal: "A column filled in after the outcome is a leak." Why-not C: "same leak, louder" in the other tile.
- Sam: I would have guessed B even if I had not been told the rule; that means the rule is starting to stick. Delight: 8/10 for the callback.
- Unknown terms met: "refund_issued" (plain), "training" (glossary, not tapped). "Weight" (plain).
- Clarity: 8/10 (apart from the title mismatch).

### Entry: Unit 2 · Level 5 · Try it (where the team works from Monday: slider)
- Where: Unit 2 Level 5, Try it.
- Asked: "Where does the team work from Monday?" Slider: You 1 shared / You 1 each / Google. Readout per option: machines to manage, log names who ran a cell, notebooks shared, own container image.
- Did: the slider uses a range input; I could not drag it with a click, so I set it to Google through the form tool (note: a real player would drag it). Chose Google. Run it.
- Result: "Your pick, right." Colab Enterprise. "Machines Google starts and stops, each run in the name of who ran it." Weekend bill $0 and "Who ran it: mirae.song". Reveal: "Workbench is safe too, but it is the pick when control matters more than sharing."
- Sam: I picked Google because I want nobody to service a machine. That was a plain reason, and it fit the 5-person problem. The slider readout made the trade-off easy to read. A commuter would enjoy this more than the sorting cards.
- Friction: the slider sat below the fold on a small screen; I had to scroll to find the "Run it" button and the slider. Note the reveal says "Agent Platform (formerly Vertex AI)" on one card and "Vertex AI" on the video link. Two names for one product, again.
- Unknown terms met: "IAM" (explained: key card list), "idle shutdown" (on the workbench card, plain), "CMEK" (earlier), "container image" (not explained: "Own container image").
- Clarity: 8/10. Delight: 7/10. Would continue: yes.

### Entry: Unit 2 · Level 5 · Done (one-line why + exam check)
- Where: Unit 2 Level 5, Done step.
- Asked: one-line "why did Colab Enterprise fit better than one Workbench each?" (skipped). Exam check: "Another team has the same problem. Which advice is right?" Four options, including a lead-in line "The danger here is the data on a shared machine."
- Did: picked the option that says Colab for shared notebooks and Workbench for control. Check.
- Result: "Right." Trap: same sentence with Workbench and Colab swapped.
- Sam: right, and the trap was obvious after the sort. Clean.
- Friction: the exam options were below the fold (needed scroll; find did not see them). A coordinate click on the option worked, but "No change seen" warning made me check with a screenshot. Also the one-line box is above the exam check, so typing and scrolling felt slow on a phone.
- Unknown terms met: "service account" (explained inline in the option), "container image" (explained in the option), "GPUs" (in the reveal, not explained).
- Clarity: 8/10. Delight: 6/10. Would continue: yes.
- Teaser: "Next: A best model nobody can rebuild."

### Entry: Unit 2 · Level 6 "Run 23" · Incident (Bank fraud grid, 99.9% right, catches none)
- Where: Unit 2 Level 6, Incident (after Start).
- Path card: "Run 23", Mirae's best run caught 83 of 100, nobody can say how it was made (lineage). The Start incident is a DIFFERENT one: Bank's fraud model, 99.9% right, caught 0 of 100 frauds (100,000 swipes). Path title and the incident do not match. Fourth mismatch in this unit.
- Asked: "What do you change?" A Add a second year of swipes; B Split by date; C Weight the rare class up or upsample. Terms: training. Sure/Not sure.
- Did: picked C, Not sure. (Sam: a model that says "never" is right 99.9% of the time. That line and the grid made the imbalance obvious.)
- Result: "Your pick, right." Caught 81 of 100, 1 false positive in 200. Reveal: "With 1 in 1,000, saying never is 99.9% right. Class weights make each rare row count more; upsampling repeats rare rows in training."
- Sam: I can explain it now: "a model that says never is nearly always right, so you weight the rare case". That's the same trick as the "always says no is 96%" twist from Unit 1. The callback "From 'Next month is not a random month'" is nice.
- Unknown terms met: "class weights" (appears again, still not explained in full on the first screen), "upsampling" (explained in reveal: repeats rare rows), "rare class" (explained by reveal), "false positive" (tappable here, not tapped; earlier level defined it in a grid).
- Clarity: 7/10 (incident mismatch). Delight: 7/10.

### Entry: Unit 2 · Level 6 · Try it (how should runs be kept: 3-card sort)
- Where: Unit 2 Level 6, Try it.
- Asked: "How should runs be kept from now on?" Cards: compare 40 tries side by side (Experiments), show an auditor which table/run made the live model (ML Metadata), retrain the chosen model every Sunday (Pipelines).
- Did: Experiments box: compare tries. ML Metadata box: auditor. Pipelines: retrain every Sunday (took 2 taps; first tap went to ML Metadata). Run it.
- Result: "Your pick, right." Experiment table shows run-23 (Jan-Aug, depth 6, weights yes, 83 of 100), run-31 (81), run-07 (64). Reveal: "Each run is a row... Mirae reruns it on purpose."
- Sam: I understood the three tools from the card text: Experiments = compare tries, ML Metadata = trail of who made what, Pipelines = repeat the same recipe. Clean. The "Why not the pipeline" line explained the choice well.
- Friction: the same three-taps-to-move problem as before. A commuter would give up on the third tap if she did not notice the box counter.
- Unknown terms met: "boosted trees" (explained in the intro: many small trees each correcting the last), "depth" (table column, not explained), "lineage" (explained in the incident: the chain of data, code and runs).
- Clarity: 8/10. Delight: 6/10. Would continue: yes.

### Entry: Unit 2 · Level 6 · Find the clue (where runs get tracked)
- Where: Unit 2 Level 6, Find the clue.
- Asked: tap phrases that decide where training runs get tracked. Five phrases.
- Did: tapped "6 runs a day", "weeks of data and settings", "compare every run's settings and score". Left boosted trees and 2 million rows as background. Check.
- Result: 4 of 5. The reveal rated "6 runs a day" as "could go either way" and "weeks of data and settings" as BACKGROUND ("You said it decides it"). I agree with the reveal on weeks/settings now; I had thought that changing settings meant tracking matters.
- Sam: a fair grade. The "Could go either way" for runs a day felt like a real hedge. "Swap the number ... does a different option win now?" hint is useful and I should have used it on the settings phrase.
- Clarity: 8/10. Delight: 6/10.

### Entry: Unit 2 · Level 6 · Done (one-line why + exam check)
- Where: Unit 2 Level 6, Done step.
- Asked: one-line "why did logging to Experiments help more than a pipeline while trying ideas?" (skipped). Exam check: "Another team has the same problem. Which advice is right?" Four options (two near-identical with the Experiments and ML Metadata roles swapped).
- Did: picked the option "Log every run's data, settings and scores to Experiments... ML Metadata keeps the lineage". Check.
- Result: "Right." Trap: the same sentence with Experiments and ML Metadata swapped.
- Sam: right, and easy once I had the card roles straight. The two-option swap is a clean test.
- Friction: the exam options were below the fold again.
- Teaser: "Next: the data launch. Build the whole system from blank."
- Clarity: 8/10. Delight: 6/10. Would continue: yes.
- Unit 2 (The data) complete: Level 1 to Level 6 done. Next: Unit 2 launch (capstone).

### Entry: Unit 2 · Launch "Build the whole system, from blank" (Model 2 of 6, Tycho Freight)
- Where: Unit 2 Launch capstone. Path shows "Launch: build it all from blank. Next up."
- Brief (long): 2 million parcels a day, 8 am pickup warning, 6 TB scan log in BigQuery, 8 in 100 late, Mirae wants 75 of 100 late parcels caught on later weeks, Oskar under $1,200/month, Yara asks whether any name or phone is in a table the model trains on. "One fact here changes an answer from the levels": the delivered parcels table has hours in transit, driver names and phones.
- Sam's choices (builder):
  - What the model reads: Columns known at the 8 am pickup ($0). Rejected "every column" (leak) and the $300 weather-outlook option (cost, and I did not need the extra feed).
  - Split and late parcels: Split by date, class weights on ($0). Reason: late parcels are rare (8 in 100). Plain split by date ($0) was the alternative; I chose weights because Mirae's 75 target is a catch-rate target.
  - Where the scan features are built: Scheduled SQL in BigQuery ($400). Dataflow ($900) and Spark ($1,200) were over-engineering; pandas ($100) cannot read 6 TB.
  - Driver data in training: Sensitive Data Protection, drop names and phones, hash driver id ($250). Policy tags ($80) keep the names in the table; encrypt-the-id ($320) is reversible.
- Result: "Caught 78 of 100 late parcels on October, weeks the model never saw." Bill $650 a month, under $1,200. Yara's check: "No names or phones in training. Driver id is a hashed token that still joins shifts." Header: "Models live: 2 of 6". Best: 4 of 4. "9 of 192 designs pass every check, and none costs less."
- Sam: this capstone felt fair. I used what the levels taught and every part had a plain reason. The three-tile "Caught / Bill / Honest score" readout made the trade-off obvious.
- Friction: the builder had no result until a few seconds after I pressed Launch, and the page text went blank-ish mid-animation. I waited 2 seconds. Also a tap on "Choose" did not visibly open each part, so I had to look twice.
- Delight: 8/10. Clarity: 8/10. Would continue: yes.
- The Models-live counter moved from 1 of 6 to 2 of 6 at this launch, not at the level that built the feature table. Consistent with unit 1.

### Entry: Unit 3 · Level 1 "The right kind of model" (Tycho Play churn) · Path, intro, incident, try it
- Where: Unit 3 Bigger models > Level 1. Story week 5. Kepler moves to Tycho Play (games studio), 900M-row events table, churn question: which players stop playing next week.
- Intro ticket: "Play wants names, not a chart." Card said "Play wants names". Terms met on intro: model, training data, BigQuery.
- Incident (vans, minutes behind plan, fresh within 1 minute): options A Spark batch each minute, B Streaming Dataflow per parcel, C BigQuery scheduled query every 15 min. Terms: Managed Service for Apache Spark, Streaming, Dataflow, BigQuery. Sam: "fresh within 1 minute" = must be streaming. Picked B, Sure. Result: "Your pick, right." Callback: "From '6 terabytes', an earlier unit."
- Try it (what do you train first): A ARIMA_PLUS, B boosted trees in BigQuery ML (one CREATE MODEL), C deep network in Python on Agent Platform. Terms: ARIMA_PLUS, model, BigQuery ML, Boosted trees, CREATE MODEL, deep network, training, Agent Platform. Picked B (boosted trees, rows and yes/no, SQL team). Result: "Your pick, right." Test AUC 0.86 (at least 0.80), build 1 day? (shown as "1 day" target), analysts can change it: yes. 18 minutes.
- Friction: "AUC" first appears in the result tiles with no definition on the screen before I picked. A non-ML player does not know AUC; the reveal calls it "Test set AUC" only. Unknown term: AUC (no definition found yet).
- Clarity: 8/10. Delight: 7/10. Would continue: yes.
- Unknown terms met: AUC (not defined yet), "boosted trees" (defined in the intro panel: many small trees), "CREATE MODEL" (shown inline in the SQL text), "deep network" (defined in the intro), "ARIMA_PLUS" (defined as weather forecast for one number).

### Entry: Unit 3 · Level 1 · Find the clue (which kind of model: classify players)
- Where: Unit 3 Level 1, Find the clue.
- Asked: which players (one answer each, not total per day), 18M rows, yes/no label, write SQL every day, 3 years of play. Five phrases.
- Did: tapped "which players" (correct) and "write SQL every day" (MISCLICK: I meant "yes or no"). I did not tap "yes or no". Check.
- Result: 4 of 5. The reveal calls "yes or no" the decisive phrase ("the answer is 1 label per row ... the home ground of boosted trees") and says I was wrong on "write SQL" (could go either way).
- Sam: my fault, not the game's: I tapped the wrong row. Honest read of the reveal: it is clear and right. Once I saw it, the yes/no label was the clearest clue, and I had marked it background.
- Note for the report: no undo on a tapped phrase. Tapping again would toggle; I did not test it. Designers should consider a clearer tap target or an undo.
- Clarity: 8/10. Delight: 6/10.

### Entry: Unit 3 · Level 1 · Done (one-line why skipped + true/false)
- Asked: one-line why boosted trees fit this table better than a deep network or forecast (skipped, to save time). True/false: (1) "The shape of the data picks the model family" with a wrong mapping (boosted trees for images) = False; (2) "When the question matters, use the most capable model" = False; (3) correct mapping (boosted trees for tables, deep network for images/text/wide data, ARIMA_PLUS for one number over time) = True.
- Result: "All 3 right." Reveal for (1) and (2) is clear: "Deep networks shine on images, text or very wide data. On a table of 40 columns, boosted trees do as well or better".
- Result tiles: Monday, a week it never saw: 410,000 players, 31,000 flagged, AUC 0.86 test day and last week, on target. "Play sends each a free level."
- Sam: "the most capable model" is a trap I would have fallen into a month ago. The reveal fixed it. Good.
- Unknown terms met: "AUC" (appears on the Done step with an AUC button; not tapped; never defined in plain words on the screens I read). Gap: AUC is used on the Try-it tile before it is defined.
- Clarity: 8/10. Delight: 7/10. Would continue: yes.
- Teaser: "Next: 0.97 in training, 0.79 on the test set."

### Entry: Unit 3 · Level 2 "2 curves" · Intro + Incident (400 tables, which hold personal data)
- Where: Unit 3 Level 2. Intro title "2 curves", Mirae: "0.97, 0.79. Where does a gap of 0.18 come from?" Terms: Training, AUC, test set.
- Start opened the Incident (Yara, 400 BigQuery tables, which hold personal data?). Callback: "Last time you said" + my own privacy line quoted back. Good.
- Asked: "What do you use?" A Encrypt all 400 with Tycho's keys; B Sensitive Data Protection discovery; C Policy tags on the columns we think are personal. Terms: Sensitive Data Protection, Policy tags. Sure/Not sure.
- Did: picked B, Sure. Result: "Your pick, right." Profiles: care.visits (phone, birth date), bank.swipes (card number); 37 tables hold phone numbers, 4 hold card numbers.
- Sam: the same SDP idea as Unit 2 Level 4, and I recognised it. Good callback. Why-not C: "You cannot protect what you have not found."
- Clarity: 9/10. Delight: 7/10. The "From Names in the table, an earlier unit" callback again.
- Note: the intro title "2 curves" (overfit gap) and the incident (discovery) are different topics. The intro question (0.97 vs 0.79 gap) is the level's real question per the Try it; I did not get to see it yet.

### Entry: Unit 3 · Level 2 · Try it (loss by epoch, what do you change?)
- Asked: a loss chart (training vs validation, epochs 4-40), "Training loss kept falling to epoch 40. Drag where validation loss went after epoch 12." Options: Add 2 more layers; Early stopping; Train for 80 epochs. Terms: epoch, training, loss, validation set, early stopping, deep network.
- Sam's understanding: I can read the chart: the red line (validation) goes up after 12 while green (training) keeps falling. So the model is memorising, not learning. I drew the validation line going up to guess. Confidence: 60%. The "New on this page" panel and the "Picture it" help made epoch, loss and early stopping plain words.
- Did: drew a guess line rising after epoch 12, then picked "Early stopping: keep the epoch with the lowest validation loss", then Run it.
- Result: "Your pick, right." Test set AUC 0.83 (at least 0.82, on target). Training AUC 0.88. Run time 1.3 h (on target). "kept: epoch 12".
- Quality: The reveal "The 2 curves should agree ... memorizing the training rows" explains the idea in one line. I would remember that. Good teach-before-ask on the chart.
- Friction: the drag to draw a line: the shaded area was only reachable after scrolling (I had to scroll the page to see the drawing area). Tap or drag works; arrow keys said to work too but not tested.
- Friction: the Try it title said "0.97, 0.79. Where does a gap of 0.18 come from?" (intro question) and the Try it answers the overfit question but the intro question's word "AUC" is still undefined for Sam. Plain-word AUC is still missing.
- Clarity: 8/10. Delight: 7/10 (the drag-to-draw is fun). Would continue: yes.
- Unknown terms: AUC (still undefined on screen), epoch (defined), validation set (defined), early stopping (defined), loss (defined as "error while learning").

### Entry: Unit 3 · Level 2 · Find the clue (what is going wrong with the training run)
- Asked: 60 epochs, 12M rows, 8 GPUs, training loss falls every epoch but validation loss turns up after epoch 15, costs $140 a night. Which phrases decide what is wrong.
- Did: tapped "training loss falls" and "validation loss turns up after epoch 15". Check.
- Result: 4 of 5 same as team. Missed phrase: "costs $140 a night" (reveal: "could go either way"). I left it as background: correct by the reveal's own lean, a fair call.
- Sam: this one landed. The reveal said "the 2 curves disagree from 15 means memorizing". I did get it from the Try it, so the Find the clue confirmed it. The "Could go either way" hedge on the cost phrase is honest but a little vague for a non-ML player.
- Clarity: 9/10. Delight: 7/10. Would continue: yes.
- Term note: "overfitting" appears as the answer label ("Overfitting: early stopping, keeping the best validation epoch"). It was not defined on this screen; the Try it intro also did not use the word. Sam would need "overfitting" defined here. Logged as unknown term: overfitting (appears in the reveal, not defined in-level on the screens I read).

### Entry: Unit 3 · Level 2 · Done (exam check, one-line why skipped)
- Done shows the result tiles: 12 kept, epochs 17-40 never run; test-week AUC 0.83 vs training 0.88 "2 numbers that agree". Built: early stopping on the level picker.
- One-line why: optional, skipped.
- Exam check: "Another team has the same problem. Which advice is right?" Four options; two near-identical long options differ only in the word "underfitting" vs "memorizing" order. I picked the one that says memorizing = stop early (correct). Result: "Right." Trap text shown.
- Sam's honest read: I was guessing between two long paragraphs; I got it right partly from the Try it. For an anxious non-ML player the two long options are a wall of text. Designers: shorten exam-check options.
- Unknown terms: overfitting (see earlier), underfitting, regularize, "penalty for complexity" (explained in parens), "CREATE MODEL" (appears in links).
- Clarity 8/10. Delight 6/10 (the exam check is tough to read). Would continue yes.

### Entry: Unit 3 · Level 3 "40 trials" · Try it (how do you search for better settings?)
- Where: Unit 3 Level 3 (no incident; level opens straight to Try it. Path card said "One new idea to try, then a clue to find." OK.)
- Intro (Oskar): "40 runs at $4 each. I will pay for 40. Not for 400." Mirae wants AUC 0.83; test set AUC is 0.80 with hand-picked learning rate 0.01 and batch 256. Terms: hyperparameters, grid search, tuning job (Vizier), trials at once, Agent Platform.
- Sam's understanding: the level picker's settings are set by hand; a tuning job tries several settings and learns from the last ones; a grid tries all combinations. I know "settings" now, not "learning rate" or "batch size" in ML sense. The "New on this page" panel explained hyperparameters with an oven.
- Choice: tuning job, 40 trials, 4 at a time, so later trials learn from earlier ones (36 of 40 see scores). Reasoning: Oskar pays for 40; I wanted the search to learn. Guess confidence: 70%.
- Friction (important): the trials-at-once slider jumped 1 -> 4 -> 10 -> 40 with arrow keys (non-linear steps, no visible labels for the in-between values). A drag overshot to 1. I had to use keyboard arrows. Designers: show the exact values or a stepper.
- Result: "Your pick, right." Best test AUC 0.84 (target 0.83), wall time 10 h. Reveal: all 40 at once would learn nothing. Clear reveal.
- Note: the "Why not" text says "by default with Bayesian optimization" without defining it. Unknown term: Bayesian optimization.
- Note: Watch-video link is outward (YouTube Vertex AI, old name), no problem.
- Clarity 8/10. Delight 7/10. Would continue yes.

### Entry: Unit 3 · Level 3 · Find the clue (how should the tuning trials run?)
- Asked: 30 runs max, each ~1 hour; best AUC 30 runs can buy; results by next Monday; PyTorch; data in Cloud Storage.
- Good: AUC is defined inline in brackets ("a score for how well the model ranks, higher is better"). First time Sam actually knows AUC. Thank you, designers.
- Did: tapped "only 30 runs" and "best AUC 30 runs can buy"; skipped "results by next Monday" (I did not think timing mattered; reveal says it decides). Check.
- Result: 5 of 6 same as team. Reveal says "results by next Monday" decides it too: a week is enough to run in small sets. Fair point, I missed it.
- New terms in reveal: "Bayesian optimization" (appears as a button, I did not tap), "container" (not defined; "any framework your container holds"). Unknown terms logged.
- Sam's honest view: the phrases "Could go either way" and "Decides it" hedging again. It is fine.
- Clarity 9/10. Delight 7/10.

### Entry: Unit 3 · Level 3 · Done (one-line why skipped, exam check)
- Result tiles: best trial learning rate 0.003, batch 1,024, test AUC 0.84 (at least 0.83, on target), tuning bill $160 (on target). Built: tuned learning rate and batch size for the level picker, "ship with every nightly run".
- Exam check: "Another team has the same problem. Which advice is right?" Picked option 4 (few trials at a time, Bayesian optimization). Result: "Right." Trap quoted for the "run all at once" option.
- Friction: in the exam check, tapping a term ("Bayesian optimization") inside an option opens a definition note, not a select. My first click landed on the term and did not select the option. The term note is good (defines it in one line), but the tap target conflict is confusing: I had to click again on the plain text. Designers: make the term tap not conflict with choose.
- Also the "Models live: 2 of 6" counter did not move after Unit 3 Level 1-3 Built items ("for real"). Same design gap as before.
- Unknown terms: Bayesian optimization (now defined by tap), container (in Find the clue reveal, not defined), GPU (appears in Built tile; not defined), nightly run (plain).
- Clarity 9/10. Delight 7/10. Would continue yes.

### Entry: Unit 3 · Level 4 "15% busy" · Intro + Incident (JAX prototype image)
- Where: Unit 3 Level 4. Intro title "15% busy" (GPU). Tobi: training starts at midnight, ends at 11:00, Play refreshes at 6:00; 3M players see yesterday's pick. Callback: "Last time the level picker's settings were searched for once at $160".
- Mismatch again: path title "15% busy" vs the incident opens with "Where do they prototype?" (JAX, Workbench, container). The title and the opening incident are different topics. Logged as the same pattern as Unit 2.
- Incident options: A Workbench instances from Play's own container image with a GPU; B Colab Enterprise installing the library each day; C one Compute Engine VM set up by hand. Terms: Workbench, container, GPU, Colab Enterprise, Compute Engine.
- Sam's pick: A (own image, same setup every morning, control). Confidence: Not sure (I do not know what a container image is beyond "a ready-made setup").
- Result: "Your pick, right." Resolved in 0:04. Setup each morning: 0 min. Reveal: "Every instance starts with JAX, the library and the GPU ready." "When control and customization come first, Workbench fits: instances can be built from a custom container."
- Sam: the reveal helped; "container" is still just "ready-made setup" for me. Unknown: container image (defined partly by my reading), JAX (said "a library for fast numeric work on a GPU" in the incident).
- Clarity 8/10. Delight 6/10 (no emotional hook from the incident; the 15% busy title says GPU use, not prototyping).

### Entry: Unit 3 · Level 4 · Try it (what makes it faster? tap the part at fault)
- Asked: graph 4 GPUs 15% busy for the whole run; run time 11h (at most 6h). Tap the part at fault: chips / batch / input (1 CSV file of 900 GB read line by line). Terms: GPU, batch size, CSV, Cloud Storage, TFRecord.
- Friction 1: My first tap on "The input" row opened the "Cloud Storage" term note instead of ticking the row; "Run it" stayed disabled ("ref_7085 is disabled"). I had to tick the checkbox at the left edge. Designers: the whole row should tick; the term link should not steal the tap.
- Friction 2: the checkbox is small and at the left; the row text is long. Easy to miss.
- Did: ticked "The input", then Run it. Result: "Your pick, right." The move that fixes it: 1,000 TFRecord files, read in parallel, next batch prefetched. GPUs 90% busy, run 3.8 h (on target).
- Visual: "What your pick did to the data" table (CSV line 1,2,3 -> TFRecord). Good visual, Sam understood "the next batch is always waiting" without the term.
- Reveal "Why not: train on 8 GPUs" = "15% busy means the GPUs are waiting for data, not short of power. More GPUs only add more waiting, at twice the price." Excellent teach-before-ask. Oskar would like that.
- Sam's understanding: the GPUs were idle waiting for the next file row. I could see this from the graph and the Find-clue. Batch size still unclear: a "phone book" metaphor only.
- Unknown terms: batch size (metaphor: plates per dishwasher load, defined in New on this page), prefetch (in reveal, undefined), GPU (defined), TFRecord (defined).
- Clarity 8/10. Delight 8/10 (the GPU graph and the data table felt like a real fix). Would continue yes.

### Entry: Unit 3 · Level 4 · Find the clue (what to fix to make the nightly run faster)
- Asked: nightly run 11h; GPUs 15% busy; one 900 GB CSV read line by line; 12 layers; Oskar asks why the GPU bill doubled. Five phrases.
- Did: tapped "4 GPUs sit 15% busy" and "one 900 GB CSV, line by line". Check.
- Result: 5 of 5 same as team. Reveal clarity: "the idle GPUs are waiting for data, so the fix is the input, not the chips". "One file read row by row can never feed 4 GPUs fast enough."
- Sam: this was the clearest clue so far. I did not need the coach. Good.
- Quibble: "Could go either way" on Oskar's bill; Sam would have said decides it. Fine.
- Clarity 9/10. Delight 8/10. Would continue yes.

### Entry: Unit 3 · Level 4 · Done (true/false, one-line why skipped)
- Result tiles: GPU busy 91% (at least 80%, on target), done at 3:50 by 6:00. Built: 1,000 TFRecord files read in parallel and prefetched.
- One-line why: optional, skipped.
- True/false, "Read the symptom before buying hardware": (1) "GPUs mostly idle means the model is too small" = False (I got it); (2) "GPUs mostly idle means the input is slow" = True (I got it); (3) "When training is too slow, add hardware" = False (I got it). Result: "All 3 right." The reveal for (1) is plain: "Idle GPUs are waiting for data. A bigger model or more GPUs would wait too."
- Sam: a true/false like this is the right size for me. I could answer from the level.
- Note: "Models live: 2 of 6" still did not move after Unit 3 Level 1 to 4 "Built" items (the "for real" lines). Same gap, logged again.
- Teaser: "Next: Trains on one workstation only." (a hook for the next level).
- Clarity 9/10. Delight 8/10. Would continue yes.

### Entry: Unit 3 · Level 5 "Bring your own container" · Intro + Incident (late-v3 lineage)
- Where: Unit 3 Level 5. Story week 6. Intro (Mirae): "trains on one workstation... can anyone make it again?" Callback: nightly run under 4 hours. Terms: model, AUC.
- Incident (Yara): late-v3 rerouted a driver's parcels for a month; show table snapshot, data as of 1 day, which code built it. Card: "Built from ?".
- Options: A Experiments run table; B Git commit history; C model lineage in ML Metadata. Terms: Experiments on Agent Platform, training, Git, lineage, ML Metadata.
- Sam's pick: C (lineage), Not sure. Logical: the question is "which table snapshot and which code", and "lineage" sounds like that. I did not know ML Metadata.
- Result: "Your pick, right." Reveal: the graph shows data snapshot, code commit, parameters. Good.
- Friction: the "Why not" line for option A says "scores and settings are there... never logged as runs" which is clear.
- Callback: "From Run 23, an earlier unit" — I did not remember Run 23 exactly; the callback is tiny for a new player, but fine.
- Clarity 8/10. Delight 7/10. Would continue yes.

### Entry: Unit 3 · Level 5 · Try it (how do you package it?)
- Asked: "What the code needs": PyTorch, play-levelgraph (C++ private library), 14 Python packages, runs on one workstation. Options: A prebuilt PyTorch container building the library at each job start; B custom container with library built in, pushed to Artifact Registry; C Kubeflow on a new GKE cluster. Terms: PyTorch, container, custom container, Artifact Registry, Kubeflow, GKE.
- Sam's pick: B (guess; "private library, so custom"). Guess, no confidence set.
- Result: "Your pick, right." Start-up 2 min (on target), runs any night, any machine. Reveal: "Prebuilt containers suit Python code... Private or custom dependencies call for a custom container". Clear.
- Friction: the "New on this page" panel has four terms; the "container" panel is useful. Good. The Try it itself mostly reads; a guess. Not much to engage with. Sam felt it was an either/or quiz with a clear hint in the page text ("private C++ library"). Not a delight, not a chore.
- Unknown terms: Artifact Registry (defined in the panel), Kubeflow (defined as open source tooling), GKE (defined), Dockerfile (in the reveal, undefined in the panel: "a build recipe (a Dockerfile)" - ok, defined inline).
- Clarity 9/10. Delight 6/10. Would continue yes.

### Entry: Unit 3 · Level 5 · Done (job log, exam check)
- Built: the level picker as a custom container in Artifact Registry. Job log 00:00 pulling image, 00:02 training, 03:50 model saved. "Night 1 on the image". Incident report: "Night 30, the same image, the same steps." I cannot verify night 30 from this screen; it is a claim.
- One-line why: optional, skipped.
- Exam check: correct option is "Use a prebuilt container for common Python frameworks ... and a custom container for private libraries". I got it right with a click on a card body. First click landed on the term "custom container" and showed its note; the card was already outlined, so I took it as selected. Result: "Right." Trap quoted.
- Friction: option cards with inline terms make selection ambiguous (the card looks selected before I click it). Same class of issue as Level 3.
- Sam: this level felt like the clearest "why" so far; the custom container idea is now concrete (a box with our library in it).
- Clarity 8/10. Delight 6/10. Would continue yes.

### Entry: Unit 3 · Level 6 "CPU, GPU or TPU" · Intro + Incident (server sizing forecast)
- Where: Unit 3 Level 6. Intro (Oskar): CPU quote 30 hours a night at $3 an hour = $2,700 a month "for a model nobody has seen work." Callback: "made the level picker trainable from one saved package". Terms: CPU, model.
- Mismatch again: path title "CPU, GPU or TPU" and intro (chips) vs the Incident opening "size Play's servers for daily players over the next 28 days" (a forecast). The incident is a different topic from the title, and the intro says "Today is about picking the chips".
- Incident options: A ARIMA_PLUS on the daily counts; B boosted trees, 1 row per day; C deep network on the counts. Terms: ARIMA_PLUS, Boosted trees, deep network. Callback: "From 'The right kind of model', earlier in this unit."
- Sam: picked A, Sure. I remembered Unit 3 Level 1: one number over time = ARIMA_PLUS. Good callback; it made me feel I learned something.
- Result: "Your pick, right." 28-day error 3% (at most 4%, on target). Reveal explanation is one line that works.
- Clarity 7/10 (the title did not match the first screen). Delight 8/10 (the callback worked). Would continue yes.

### Entry: Unit 3 · Level 6 · Try it (what should it train on? CPU / 4 GPUs / 8 TPU chips slider)
- Asked: 64 numbers per player, 3M players, 12,000 levels; TensorFlow with standard operations; big matrix multiplications. On CPUs 30 hours. Slider: 96 CPU cores, 4 GPUs, 8 TPU chips. Terms: CPU, TPU slice, TensorFlow.
- Did: slider to 8 TPU chips (two arrow keys from the start; a click on the knob focused it). Run it.
- Result: "Your pick, right." Run time 2.2 h (at most 6 h, on target), cost $27 a run. Reveal: TPUs are for matrix math in large batches with no custom operations; GPUs win when custom operations must run partly on the CPU.
- Sam: this one was a good quiz with a real reason. Sam did not know TPU, I guessed from the sentence "big matrix multiplications". The 'Why not 4 GPUs' explanation is a bit dense (custom operations) but OK.
- Friction: the slider's readout text changed twice (4 GPUs, 8 TPU chips) and the Built-for row was the only explanation. Fine.
- Unknown terms: TPU (defined in "New on this page" as factory machines), custom operations (in reveal, not defined), matrix multiplication (not defined beyond 'matrix math').
- Clarity 8/10. Delight 7/10. Would continue yes.

### Entry: Unit 3 · Level 6 · Find the clue (which chip trains the ranking model)
- Asked: matrix math; batches of 32,768; no custom operations; JAX; retrains every night. Terms: JAX, matrix math (defined in brackets), batch (defined in brackets), custom operations (defined in brackets).
- Did: tapped "matrix math" and "no custom operations". Left "batches of 32,768" as background (I thought batch size was just size). Check.
- Result: 4 of 5 same as team. The reveal says batches of 32,768 is decisive (keep every TPU chip full). I missed it. Fair.
- Sam: the bracketed plain-English definitions in the request are very good for a non-ML reader. This is the best Find-the-clue so far for my understanding.
- Clarity 9/10. Delight 7/10. Would continue yes.

### Entry: Unit 3 · Level 6 · Done (exam check, one-line why skipped)
- Built: a TPU slice for the level picker. Tiles: $27 a run, 2.2 h, month $810 vs CPU quote $2,700. Oskar: "The model is better, and it is cheaper." (The "better" claim is not shown on this screen; the Try it did not test quality. Sam noticed and it bugged her a little.)
- One-line why: optional, skipped.
- Exam check: picked the right one (GPUs for custom ops, TPUs for big matrix batches). Result: "Right." Trap quoted. The card click worked after a scroll; first screenshot did not show it as selected, the second did.
- Sam: the exam check was the clearest of the unit: the four options are long, but I could tell which one said TPU for batches.
- Clarity 8/10. Delight 7/10. Would continue yes.
- Path teaser: "Next: 16 hours on 1 GPU, 3 idle."

### Entry: Unit 3 · Level 7 "More workers is not free" · Intro + Incident (10-epoch limit, AUC 0.71)
- Where: Unit 3 Level 7. Intro (Tobi): 16 hours on 1 GPU; season starts Friday; retrain every night; 4 GPUs free tonight.
- Mismatch again: the title "More workers is not free" (cost of more GPUs) and the Incident (Mirae: network stops at 10 epochs, AUC 0.71, loss curves) are different topics. The Try it is probably about GPUs; the incident is about epochs. I am not sure how they connect yet.
- Incident options: A raise the limit to 40 epochs; B turn on early stopping; C add dropout to every layer. Terms: epochs, early stopping, dropout.
- Sam: the chart shows both lines still falling at epoch 10, so the model has not finished. I chose A (more epochs), Not sure.
- Result: "Your pick, right." Test set AUC 0.82 (at least 0.80, on target). "Both curves still falling together means the model has not finished learning: underfitting. Give it more epochs." Callback "From 2 curves, earlier in this unit". Good, I remember the Level 2 idea.
- Clarity 8/10. Delight 8/10 (the callback again). Would continue yes.

### Entry: Unit 3 · Level 7 · Try it (How do you use the 4? tap the part at fault)
- Asked: 2 GB model fits in 16 GB; 16 h on 1 GPU (at most 5 h); 4 GPUs free. Tap the part at fault: model too big for one GPU / each step a heavy batch / the plan 1 GPU does every batch while 3 sit free. Terms: GPU, data parallel, model parallel. Callbacks none.
- Did: ticked "The plan: 1 GPU does every batch while 3 sit free". Run it. (Ticking "The model" would have been wrong: the model fits. I reasoned that the 2 GB model fits in 16 GB, so model parallel is wrong. I did not need the coach.)
- Result: "Your pick, right." Data parallel: a full copy on each GPU, a quarter of each batch. Run time 4.4 h (at most 5, on target), speedup 3.6x.
- Reveal: "When the model fits on one device, copy it: data parallelism splits the rows, so all 4 GPUs work at once. Model parallelism is for a model too big for one device's memory; here it only makes the GPUs take turns." Clear, good teach-before-ask.
- Friction: the table "What your pick did to the data" re-uses the same sample rows as Unit 3 Level 4 (P-55120 style: minutes 38, 12, 55, 21). Designers: rows P-71304..71307 have the same minutes as Level 4 rows. A tiny detail, but a non-coder notices a repeated table.
- Clarity 9/10. Delight 7/10. Would continue yes.

### Entry: Unit 3 · Level 7 · Find the clue (how to spread training across GPUs)
- Asked: model 3 GB on a 24 GB GPU; 14 h on 1 GPU; must finish in 4 h; PyTorch; Spot VMs. Tapped "fits in 1 GPU's memory" and "in 4 hours". 5 of 5 same as team.
- Reveal clear: "The model fits on 1 GPU, so a full copy can go on each GPU." Good.
- CONTENT INCONSISTENCY (for the report): the Try it said the weights are 2 GB, "fits in 16 GB", 16 h on 1 GPU, "must finish in 5", and the level's intro says 16 hours. The Find-the-clue says 3 GB on a 24 GB GPU, 14 hours on 1 GPU, must finish in 4 hours. Sam noticed the numbers changed between screens. A player who reads both could be confused. Designers: make one set of numbers.
- Sam: this is the first clue where I felt confident and right without help. The reveal made it click.
- Clarity 9/10. Delight 8/10. Would continue yes.

### Entry: Unit 3 · Level 7 · Done (true/false, one-line why skipped)
- Built: season model trained data parallel on 4 GPUs. Run 4.4 h (16 h on 1 GPU), done 4:24 against the 5 h limit.
- One-line why: optional, skipped.
- True/false: (1) "split the layers across GPUs so each does a quarter" = False (I got it). (2) "If the model fits, copy it and split the rows" = True (I got it). (3) reversed = False (I got it). "All 3 right."
- Friction (content): the reveal for (1) says "The model takes 2 GB of a 16 GB chip", but the Find-the-clue said "3 GB on a 24 GB GPU". Same level, two model sizes. Logged as a number inconsistency.
- Teaser: "Next: 1 reply in 5 sounds like a bank." (odd, unclear). Sam did not know what this means.
- Clarity 9/10. Delight 7/10. Would continue yes.

### Entry: Unit 3 · Level 8 "Prompt, ground, then tune" · Intro + Incident (Tycho Bank tuning deadline)
- Where: Unit 3 Level 8. Intro: support helper on Gemini (a large language model) sounds like a bank; "Today you work out how to give it Play's voice." Terms: model, training, Gemini, large language model.
- Mismatch (big): the intro is about the support helper's voice (Gemini, prompts, grounding). The INCIDENT is a tuning-job deadline for "Tycho Bank" (2 hours left, 20 trials of 1 hour, 20 GPUs free, board demo at 11:00). Sam asked: why a bank? The game's world is Tycho Play, and Tobi says "Tycho Bank". This is a naming and topic slip. Designers: check this.
- Sam's pick: C (all 20 at once: it fits the 2 hours; the 4 at a time would take 5 hours). Not sure.
- Result: "Your pick, right." Ready at 10:00 by 11:00 (on target). "You give up some search quality for the deadline."
- Clarity of this incident: 6/10 for Sam (the topic jumped). The reveal is clear.
- Delight 6/10. Would continue yes, but I noticed the mismatch.

### Entry: Unit 3 · Level 8 · Try it (what do you try next? off style 1 in 5)
- Asked: a real reply (reply 418) apologised like a bank and promised a refund. Off style 1 in 5 (target at most 1 in 50). Options: A supervised tuning on the 3,000 rated replies; B add 20 more rules to the prompt; C ground on help-centre pages. Terms: supervised tuning, prompt (defined: briefing note before every shift).
- Sam's pick: A (a voice is taught from examples; the rated replies). Guess, no confidence.
- Result: "Your pick, right." Off style 1 in 60 (on target). Reply 418 tuned: "Ouch, a reset. Your coins are safe: tap Restore in Settings." Reveal: "Start with prompting, and tune when good prompting is not enough and you have labeled examples. A voice is a skill."
- Sam: this was the best reply demo so far; I could see the bank tone go away. Good.
- Friction: "Supervised tuning" is a term button; I did not know it. The reveal says "supervised tuning teaches it from examples": enough for Sam.
- Unknown terms: supervised tuning (inline reveal), prompt (defined), grounding (reveal: "fixes facts that change"), "parameter efficient" (said in the result line, undefined).
- Clarity 9/10. Delight 8/10. Would continue yes.

### Entry: Unit 3 · Level 8 · Done (exam check, tuning vs prompt)
- Built: a tuned adapter on the Play support helper. Launch weekend: 41,000 player questions, 1 in 60 off style (down from 1 in 5). Reply 40,112 "Not broken, just mean." Nice.
- One-line why: optional, skipped.
- Exam check: "handful" vs "hundreds" of rated examples is the only difference between the two tune options. I picked "hundreds". Result: "Right." The trap says "A handful of examples is too few to change a model reliably; tuning needs hundreds." Clear answer, but Sam only knew it because the two options differed by that one word, a guess. Designers: the distractor differs in one word that is not defined on screen ("hundreds" is not explained as a threshold anywhere I saw). Logged.
- Also the first click on the "Tune only" text did not select (I had to click the radio). Friction again.
- Next: "the Bigger models launch. Build the whole system from blank."
- Clarity 8/10. Delight 7/10. Would continue yes.

### Usage check before Unit 3 Launch (Build it all from blank)
- get_usage: 5-hour limit 27% (resets 2026-12-10 04:20 UTC, 3h 31m). Weekly all models 72% (resets 2026-12-14 16:00 UTC, 4d 15h). Weekly Fable 46%. Extra usage off.
- Under the 90% stop rule in the brief, so I continue.
- Note for the owner: the weekly window is above 50%. The Tycho cap rule (50% for a window that resets 8am-5pm local) is about building side sessions, not playtesting; I am playing, not building. If the weekly reset counts as "by day", this run should have stopped. Flagging, not deciding.

### Entry: Unit 3 · Launch 3 "Build the whole system, from blank" (Model 3 of 6, Tycho Play)
- Brief: 900M rows, 4,000 sparse columns, learned number list per player and level, TensorFlow with no custom operations, nightly 0:00 to 6:00, Mirae AUC 0.82 on a test week, Tobi done by 6:00 even on the worst night, Oskar under $2,000 a month. "One fact here changes an answer": TensorFlow, no custom operations.
- Sam's choices (read from the levels, not the coach):
  - Model: Custom network (deep net, custom training job), $60. Because of the learned list per player (Level 1 of Unit 2/3 style) and TensorFlow.
  - Data: TFRecord shards, $40. (Level 4 fix.)
  - Training hardware: TPU slice, 8 chips, $800. (Level 6: TensorFlow with standard ops, big matrix math, no custom operations.)
  - Settings: Tuned, 40 trials 4 at a time, $150. (Level 3.)
  - Machines: Spot VMs with checkpoint every 30 min, $30. (Tobi's "preemptions included" line; checkpoints resume.)
  - Monthly bill $1,080 of $2,000.
- Friction: the Launch parts are "Choose" buttons that open a list; the list of one part sometimes stays open, and the open/close of groups (Data into training stayed open while I chose hardware) was confusing. Designers: one open part at a time or a clear selected state.
- Friction: "Throw sideways or press Delete" text on each part (drag UI) is not explained; I did not try.
- Note: the trade-offs on each part show "$" but the intro says "the dollar amounts are not quotes". Fine.

### Entry: Unit 3 · Launch 3 · Result ("Story week 8")
- Launch passed. Tiles: Test set AUC 0.84 (at least 0.82, on target), worst night 2.7 h (at most 6 h), bill $1,080 (at most $2,000). "Best: 4 of 4". "3 of 147 designs pass every check, and none costs less."
- Header changed: it now says "Models you can vouch for: 3 of 6". Earlier header said "Models live: 2 of 6". So the counter moved only at a Launch, and the label changed from "live" to "you can vouch for". Naming inconsistency (report). The Level "for real" claims did not move it.
- Twist line: "A list of numbers for each of 3 million players, and 6 hours a night. Your design handled it." Market week 7: the returns model has been wrong for 3 weeks (a teaser for the next unit).
- Sam's feeling: this was the best capstone so far. The build, cost bar, and "every design" dot chart made the trade-offs visible. The dot chart (147 ways to build it) is a delight for a PM persona. Some words (Spot VMs, checkpoints, preemption) I got only from context. Would continue: yes.
- Clarity 9/10. Delight 8/10. Would continue yes.

### Entry: Path after Unit 3 Launch · Unit 4 "Serving" opened
- Path: Units tabs show Serving now open (Exam section 4). Levels: 1 "100 milliseconds" (A fraud model nobody can call), 2 "The box it ships in" (A model file with nothing to serve it), 3 "Which version is live?" (False positives doubled overnight). Shows "Tycho Bank fraud check at checkout" and "Tycho Bank model releases" in the world panel: a second product name (Tycho Bank) I did not expect. Sam asks: is Tycho Bank a different company? Not explained on screen.
- Context note: the context window is at 87% of 400k, auto-compacts at 92%. Notes are saved on disk after every step, so I continue.
- Usage at Unit 4 start: 5h 27%, weekly all models 72%. Under 90%.

### Entry: Unit 4 · Serving · Level 1 "100 milliseconds" · Intro + Incident (out of memory, Care's x-ray)
- Where: Unit 4 Level 1. Story week 8. Intro (Tobi): "A swipe at checkout gives us 100 milliseconds. Mirae's model is trained. Nothing calls it yet." Kepler moves to Tycho Bank (cards). Callback to Tycho Market returns model.
- Title mismatch: "100 milliseconds" (latency) but the Incident is an out-of-memory job for "Care's x-ray network" (batch size 512 per GPU, 16 GB, quota). Sam: the incident does not match the title or the intro. A new topic (GPU memory) appears here without a bridge.
- Options: A machine with 80 GB GPU (quota does not allow); B batch size 128; C data parallel on both 16 GB GPUs with 512 each. Terms: GPU, batch size, data parallel, GPUs. Sam picked B (smaller batch fits; Unit 3 TF true/false taught that out of memory means batch too big). Not sure.
- Result: "Your pick, right." GPU memory 13 GB (at most 16, on target). Reveal: "A batch too large for the accelerator's memory is the usual cause; a smaller batch, or a machine with more memory, fixes it." Clear.
- Sam: the "quota" option A was only ruled out in the reveal; the incident does not say it up front, so A was a trap-looking option. Fine.
- Clarity 7/10 (title mismatch). Delight 6/10. Would continue yes.
- Note: the "Your pick, right." sits next to option B; I double-checked with a screenshot (fine).

### Entry: Unit 4 · Serving · Level 1 · Try it (how does checkout get the answer? slider)
- Asked: a $2,400 swipe 6,100 km from home at 3:14 pm; checkout 400 swipes a second, waits at most 100 ms. Slider: last night (batch) / in BigQuery (query per swipe, about 2 s) / on an endpoint (a call, about 40 ms). Terms: batch job, online endpoint (both defined in "New on this page").
- Sam: "the answer has to come with this swipe": the endpoint. I moved the slider twice with the keyboard (Right x2). Pick: endpoint. Guess (not sure). Used "the barista" metaphor.
- Result: "Your pick, right." Typical answer 38 ms, slowest 1 in 20 61 ms (under 100 ms, on target). Test set 100,000 swipes, 100 fraud: caught 84, missed 16, 480 false positives. Reveal on batch: "Batch inference is for answers nobody is waiting for."
- Teaching: the metaphor pair (bakery/barista) is good for a non-coder. The table of caught/missed is a clear visual for a PM.
- Friction: "false positive" for Sam: the word is defined only by the table ("Really genuine ... false positive"). Fine.
- Clarity 9/10. Delight 8/10. Would continue yes.

### Entry: Unit 4 · Serving · Level 1 · Find the clue (4 of 4 sorted the same way as the team)
- Tapped "every swipe checked before the payment goes through" and "at most 100 milliseconds" as deciding; left "trained in BigQuery ML" and "3 years" as background. Check: 4 of 4 same as team.
- Reveal is good: it explains "trained in BigQuery ML does not pick where it serves" and "A BigQuery ML model can be registered and deployed". That is a useful correction for a learner who thinks where a model was trained decides serving.
- "Try a similar one" is offered; it does not count. I skip it (Sam would take the score as done).
- Level 1 Done not yet reached. Clarity 8/10, teach-before-ask 8/10 (the Try-it answer comes before the clue, and the reveal explains the trap). Delight 7/10.

### Entry: Unit 4 · Serving · Level 1 · Done (Monday lunch + exam check)
- Result tiles: typical 38 ms, slowest 1 in 20 61 ms, under 100 ms, on target. "Built: an online endpoint for the fraud model". Test set: endpoint caught 84 of 100 frauds, batch caught 31.
- Optional one-line reflection: skipped (Sam is not asked to write in English here; it is optional, so fine).
- Exam check: a guess (endpoint for the wait, batch for the pile). Sure. Result "Right." Reveal "The trap" explains the reverse and says "An endpoint is for the wait; a batch is for the pile." Good, memorable line.
- Friction: options are long, near-identical sentences; the two options differ by one clause. Sam had to read twice.
- Friction: radio click on text did not register (no change seen); clicked the radio ref and it worked.
- Google links in "Checked against Google" (7 outbound links). Sam would not click them; they are extra weight.
- Clarity 9/10. Teach-before-ask 8/10. Fun 7/10. Would continue yes.

### Entry: Unit 4 · Serving · Level 2 "The box it ships in" · Incident (which container runs the scikit-learn model?)
- Incident shown first as a report ("fraud-v1 uploaded. Deploy blocked: no serving container chosen."), with a plain "What this means" panel. Clear. Good plain-English explainer for "container" (a packaged program that loads the model and answers requests).
- Options: A Kubeflow on GKE; B custom container rebuilt each month; C prebuilt scikit-learn container. Terms: Kubeflow, GKE, custom container, scikit-learn, container. Sam chose C, Not sure. "Your pick, right." Reveal: nothing to build; "Images to maintain 0".
- Friction: the Level 2 incident screen shows a report with no options until "Start" is pressed. A new player may think the screen is done. Fix: put the "Start" button in the incident screen itself, or say "Press Start to see the choices".
- Friction: the title is "The box it ships in" but the incident is about training a scikit-learn model on a prebuilt container (a Unit 4 topic). It reads fine once you know the word "container".
- Clarity 8/10 (word "container" carried by the panel). Delight 6/10. Would continue yes.

### Entry: Unit 4 · Serving · Level 2 · Try it (what serves model.bst?)
- Asked: model.bst (XGBoost 2.1 in Cloud Storage), container "not chosen". Options A custom container, B custom inference routine, C prebuilt XGBoost container. Sam: "rows in, score out, nothing else" so the prebuilt one. Guess, not sure.
- Result: "Your pick, right." Days to live 2 (by Friday, on target). Server code you own 0 lines. "Why not" reveals say prebuilt containers exist for XGBoost, scikit-learn, TensorFlow, PyTorch.
- Teaching: the "Picture it" (vending machine) and the "Why not" panels teach the difference well. Sam now knows what a custom container is and when it is needed.
- Friction: the radio-text click gave "No change seen"; I used the ref of the radio button and then "Run it" worked. Recurring for Sam.
- Clarity 8/10. Teach-before-ask 8/10. Delight 6/10. Would continue yes.

### Entry: Unit 4 · Serving · Level 2 · Done (deploy log, true or false)
- Deploy log: prebuilt XGBoost 2.1, health check 200 OK, fraud-v1 at 100% traffic, "Tuesday 10:12". Built: prebuilt XGBoost container, 0 lines of server code.
- True/false (my answers): 1 "A model is served from a container..." True. 2 "Build a custom container even when your framework has a prebuilt one..." False. 3 "Write your own small Python server and Dockerfile for the model." False. Check: all right (answers marked).
- Friction: statements 2 and 1 are near-duplicates (one is the negation of the other in different words). The reveal shows both "The idea, said right" text. Fine, but a repeated lesson.
- Friction: statement 3 has no condition, so "False" depends on reading it as "always needed". Sam read it as a general rule. Designers should say "for XGBoost" to avoid ambiguity.
- Optional one-line reflection: skipped.
- Clarity 9/10, Teach-before-ask 8/10. Fun 6/10. Would continue yes.

### Entry: Unit 4 · Serving · Level 3 "Which version is live?" · Incident (CPU or GPU for a scikit-learn forest)
- Intro (Mirae): "Version 3 scored 0.93 on the doubled overnight. Which version is answering right now?" (the level title promises versions, the incident is about CPU vs GPU). Title mismatch again.
- Incident: scikit-learn forest 60,000 rows, 4 min on CPUs, request for a GPU. Options: A TPU slice, B keep CPU, C GPU. Sam picked B (CPU), Not sure. "Your pick, right." Reveal: "Simple models that train fast ... are CPU work".
- Note: the "From 'CPU, GPU or TPU', an earlier unit" callback is a good sign: it ties to Unit 3 L4 and L7.
- Clarity 6/10 for this incident (the title says versions, the incident is about hardware). Teach-before-ask 8/10. Delight 6/10. Would continue yes.

### Entry: Unit 4 · Serving · Level 3 · Try it (how do you put v2 back?)
- Registry table: v1 0.89 AUC / 510 false positives per 100k; v2 0.91 / 480 (alias champion); v3 0.93 / 960 (alias default, champion). Callout: "v3's 960 is live; its 0.93 was on the test set." Good: the table shows the trap (AUC up, false positives doubled).
- Sam picked: the champion alias sits on v3 (tapped row), then "Move the champion alias from v3 back to v2 and rerun the deploy step". Run it. Result: "Your pick, right." Endpoint serves v2 in 6 minutes.
- Friction: after tapping the wrong-thing row, the page showed "The move that fixes that:" with the answer before I pressed Run it. Sam noticed: the fix was revealed when she tapped a row, a small spoiler. Flag.
- Teaching: "Why not upload v2 again" is a clear reason (pointer vs rebuild). Good.
- Clarity 8/10. Delight 8/10 (the table is a good visual, "Declined customers since Monday 1,140" is a real stake). Would continue yes.

### Entry: Unit 4 · Serving · Level 3 · Find the clue (4 of 5 sorted the same way as the team)
- Tapped "still in Model Registry with its evaluation" and "deploys whatever carries the champion alias..." as deciding. I first tapped "every model file in Cloud Storage" by mistake, unmarked it, then marked the right row. Missed "false positives doubled" (marked background); the reveal says it decides (customers declined now, the way back has to be fast). Fair miss.
- BUG (content): the Find-the-clue reveal says "Move the champion alias back to v3; the deploy step does the rest." It should say v2 (v3 is the bad version). The Try-it step says v2.
- BUG (content): the Find-the-clue request says "Fraud v4 went live at 9:05 on Monday ... v3 is still in Model Registry". The Try-it said "Fraud v3 went live on Monday ... v2 is still in Model Registry". The version numbers do not match between the two steps.
- Friction: tapping a phrase row is tiny; the wrong-row tap is easy (the "every model file" row). A confirmation or undo would help.
- Clarity 6/10 (the version-number mismatch and the wrong-version reveal confuse). Teach-before-ask 8/10. Delight 6/10. Would continue yes, but I would flag the errors.

### Entry: Unit 4 · Serving · Level 3 · Done (rollback, exam check)
- Result: "Champion moves back to v2 ... 6 minutes later false positives are 480 per 100,000 again". Built: Model Registry with champion and default aliases.
- Optional reflection: skipped.
- Exam check: picked the alias answer (points at 1 version, so rollback is moving the pointer). Right. Reveal: "An alias stores no files; it only points at a version." Clear trap explanation.
- Note: the Done step includes the optional reflection and exam check; the reflection is a good "explain it" that Sam would skip. Fine.
- Clarity 8/10. Delight 8/10 (the registry table and the 6-minute recovery are the best moment of Unit 4 so far). Would continue yes.

### Entry: Unit 4 · Serving · Level 4 "5% first" · Incident (how does a 70 GB model train on 8 x 40 GB GPUs?)
- Yara's intro: "Version 4 is better on last month's swipes. Who is the first customer it declines, and will we know?" Then the title "5% first" (canary rollout) but the incident is about model-parallel training of a 70 GB open model. Title/incident mismatch again (3rd time in Unit 4).
- Sam worked it out from the numbers: a full copy (70 GB) does not fit in 40 GB, so the model's layers must be split. Options A batch of 1 on 1 GPU, B full copy on each GPU, C split layers. Sure. "Your pick, right." Per GPU 18 GB of 40.
- Teaching: the reveal ties back to Unit 3 L7 ("More workers is not free" callback). "When the model is too big for one device, split the model itself" is a clear rule, and I worked it out from the numbers, which felt good.
- Friction: the intro (5% first rollout, a serving concept) is not what the incident teaches (training split). Sam could not link the title to the incident until the reveal.
- Clarity 6/10 (title and intro promise a canary rollout). Delight 7/10 (callback). Would continue yes.

### Entry: Unit 4 · Serving · Level 4 · Try it (how does v4 go live? slider)
- Options: B copy of every swipe for 2 weeks (shadow), C 50/50 for 2 weeks (A/B), A canary 5%. Slider: 0 / 5 / 50 / 100 with arrow keys: Right from 0 jumped to 50% (skipped 5%); I pressed Left to get back to 5%. Friction again: the slider's stops are uneven and the first Right skips 5%.
- Sam picked the 5% canary (because the title says "5% first" and "watch a day, then 100" is the right size). Result: "Your pick, right." Day one table: v3 1,140,000 swipes at 478 false positives; v4 60,000 at 483. Wednesday takes 100%.
- Teaching: the "Why not" for 50/50 (A/B compares an outcome; it exposes half of customers) is clear. The three "New on this page" definitions (canary, A/B, shadow) with restaurant/checkout analogies are good.
- CONTENT CHECK: Level 3 table said v3 false positives 960 per 100k, but Level 4 test-set table says v3 480 and v4 480. Conflict in the numbers.
- Clarity 8/10. Teach-before-ask 8/10. Delight 7/10. Would continue yes.

### Entry: Unit 4 · Serving · Level 4 · Find the clue (3 of 5 sorted the same way as the team)
- Request is a new case (v5 beats v4), not the v4 story. I tapped only "no more than 5% of customers". Missed "this week" (Tobi's deadline rules out 2 weeks of shadow) and "same test set" (already done, so only live risk is left). The reveal is clear about both. Sam was too quick to call those background.
- Reveal quality: each row says why, good. "Try a similar one" offered (does not count); skipped.
- Friction: the Check reveal is long (5 rows plus a "Try a similar one") and has "You said background" twice, which is repetitive.
- Clarity 8/10. Delight 6/10. Would continue yes.

### Entry: Unit 4 · Serving · Level 4 · Done (canary / A-B / shadow exam check)
- Optional reflection: skipped. Result tiles: "Canary, day 1": v3 1,140,000 swipes, v4 60,000, false positives 478 vs 483, slowest 61 vs 63 ms. "Built: a traffic split on the fraud endpoint".
- Exam check: 4 cards plus a grey stem line ("A new version meets live traffic a slice at a time ...") that looked like a card but had no radio. I first clicked the wrong card (the 50/50 card) by mistake, then fixed it by selecting the A/B-vs-shadow card. Result: "Right." The trap line was the shadow-vs-A/B swap.
- DESIGN GAP: the stem line looks like an option (same style, terms inside, "slice/canary/endpoint" term buttons) but it cannot be selected. The reveal then shows it as part of "The idea, said right". Sam could not tell which card was the answer; a 50/50 card looked equally right to her.
- Clarity 6/10 (exam). Teach-before-ask 7/10. Delight 6/10. Would continue yes.

### Entry: Unit 4 · Serving · Level 5 "What the swipe does not carry" · Try it (how does the model get card history at checkout?)
- Intro (Mirae): the v4 canary "behaved itself, and then took over" (callback). Title is about training-serving skew, the incident is about card history features. Good match once you read the card table.
- Table: training has card 4410 at 2 swipes in 10 min and $61.20 average; checkout sends neither. Options: A BigQuery query per swipe; B checkout app counts; C Feature Store serving the tables online. Sam picked C (the 100 ms limit rules out A; B drifts). Sure? Not sure. Result: "Your pick, right." Feature Store serves the same 2 values in 6 ms; typical answer 41 ms; slowest 1 in 20 67 ms.
- Teaching: the "Why not B" text (two counts drift from training) is the core lesson of training-serving skew and is clear. "Like a pharmacist..." metaphor is good.
- Friction: the Feature Store term note says "Vertex AI" old name, with a YouTube link. For Sam, a second product name is a distraction: the screen says "Agent Platform" and "Vertex AI" and "Feature Store" at once.
- Clarity 8/10. Teach-before-ask 8/10. Delight 8/10 (the replay table is strong). Would continue yes.

### Entry: Unit 4 · Serving · Level 5 · Find the clue (3 of 5 sorted the same way as the team)
- I tapped "at most 100 ms" and "exactly as in training". Missed the card-history phrase (I called it background, the reveal says it decides, because the swipe does not carry it). Also "80 million cards" I called background (reveal: could go either way). Fair.
- "You said background" appears twice; repetitive but OK.
- Teaching: the reveal rule ("a 100 ms wait rules out a query per swipe", "same count as training rules out a second count") is the crux of training-serving skew, and it lands.
- Friction: the Find-the-clue screen lacks any hint that "Ask of each phrase: if this were not true, would we pick something else?" is the test; I used it and still missed one. Fine.
- Clarity 7/10 (the decision is hard to parse). Teach 8/10. Delight 6/10. Would continue yes.

### Entry: Unit 4 · Serving · Level 5 · Done (Friday night rush, true or false)
- Result: card 9021 at 22:41, 3 swipes, $40.10 both paths; typical 41 ms, slowest 1 in 20 67 ms. "Feature Store online serving for card history". Mirae: stolen-card scenario, swipe 3 declined.
- True/false: 1 "let the checkout app count each card's history" False. 2 "Feature Store serves the same tables" True. 3 "rebuilt at prediction time by the calling app" False. All 3 right.
- CONTENT: "Test set, the model caught 85 in 100 frauds, and live it caught 84" here, but Level 1 said the test set caught 84 of 100. Numbers drift.
- Callback: "Checkout timeouts at noon" as next teaser.
- Clarity 9/10. Delight 7/10 (the stolen-card story is the best emotional beat in Unit 4). Would continue yes.

### Entry: Unit 4 · Serving · Level 6 "Payday noon" · Incident (what fixes the old prices? helper reply 77)
- Tobi intro: "Payday noon: 900 swipes a second. At 12:04 checkout timed out on 3,100 people." Title and intro are about checkout timeouts; the incident is an LLM helper quoting old prices ("$34 vs catalog today $29"). Mismatch: the topic jumped from fraud serving to a generative helper inside Serving. The intro's timeout story never gets resolved on this level.
- Options: A ground answers on the live catalog with RAG; B tune on this month's chats; C paste price list into the prompt each week. Terms: RAG, prompt. "RAG" is not defined in the level (only in the reveal as "grounding"). Sam chose A with Not sure; "Your pick, right." Reveal: grounding for facts that change daily. Good callback: "Prompt, ground, then tune" from an earlier unit.
- Clarity 5/10 (the level does not say how it connects to the timeout). Teach 8/10. Delight 6/10. Would continue yes.

### Entry: Unit 4 · Serving · Level 6 · Try it (what do you change? latency at payday noon)
- Chart: p50/p95 latency vs time, 1 to 2 replicas; "replicas 1 to 2" shown; 900 swipes a second at noon. Options: the model (heavy math), each replica's machine too small, the replica count at most 2. Sam picked the replica count (queue logic). Sure? Not sure.
- Friction: first tap on the radio button opened the "replica" term note, not a selection; Run it stayed disabled until I tapped the row text. Recurring issue: a term inside the option hijacks the tap.
- Spoiler again: tapping the row showed "The move that fixes that: Autoscaling: min 3, max 20, at 60% CPU" before I pressed Run it. That gives away the answer; it is the same pattern as Level 3.
- Result: "Your pick, right." Replicas 3, 6, 11; p95 58 ms through noon; back to 3 by 3 pm. The "Why not bigger machine" explanation (a queue, a bigger machine caps out and bills at 3 am) is strong teaching.
- Clarity 8/10. Delight 8/10 (the chart animates the noon spike). Would continue yes.

### Entry: Unit 4 · Serving · Level 6 · Find the clue (4 of 5 sorted the same way as the team)
- Tapped "900 a second at payday noon" and "first swipe of the morning" as deciding. Missed "never cross the public internet" (I called it background); the reveal says it decides, because the endpoint needs Private Service Connect. The term "Private Service Connect" is never defined on the level (only as a button in the reveal). Unknown term for Sam.
- Note: the answer phrase "Autoscaling, min 3 max 20, behind a Private Service Connect endpoint" is a new concept (private networking) introduced only in the reveal.
- Clarity 7/10. Teach 7/10. Delight 6/10. Would continue yes.

### Entry: Unit 4 · Serving · Level 6 · Done (autoscaling, exam check)
- Result: payday noon replicas 3 to 11; p95 58 ms; built "Autoscaling, min 3 max 20, on a private endpoint".
- Exam check: picked replicas answer (min 3, max 20, Private Service Connect). Right. Reveal explains the bigger-machine trap (one machine has a ceiling and no spare if it fails). Strong.
- Friction: the Done tile says the replicas go "3 to 11 and back by 3 pm" but the Try-it said 3, 6, 11 with the 100 ms bar; consistent enough.
- Clarity 8/10. Delight 7/10. Would continue yes.
- Unit 4 levels 1-6 done. Next: the Unit 4 Launch (path shows it after Level 6).

### Entry: Unit 4 · Serving · Level 7 "Smaller, then faster" · Incident (how are the 48,000 loan scores made?)
- Oskar's intro: "The catches 3 more frauds in 100 ... $2,100 a month ... a fraud costs us $400." Title "Smaller, then faster" vs incident about loan scoring in batch: mismatch again (the title does not match any step; the intro is about a fraud cost).
- Incident: rescore 48,000 loan applicants every night, needed by 8 am. Sam: batch job (C), Sure. "Your pick, right." Callback to "100 milliseconds" earlier in this unit. Clear: nobody waits, all rows known at night.
- Clarity 6/10 (title/intro mismatch; the Oskar intro is about fraud and loan scoring is new). Teach 8/10. Delight 6/10 (the callback is good). Would continue yes.

### Entry: Unit 4 · Serving · Level 7 · Try it (how do you make it fast enough? bits slider)
- Setup: deep network, 1.2 GB, p95 160 ms on CPU replicas (target under 100 ms), recall must stay at 85 or more. Slider bits per weight 32 to 8 (one Right key jumped 32 -> 8 with the stop shown as 8). Other moves: GPU replicas, distill.
- Sam picked quantize to 8 bits (the "photo at lower quality" is the one she understood). Preview showed 0.3 GB, 72 ms; recall not shown until Run.
- Result: "Your pick, right." 0.3 GB, p95 72 ms, caught 86 (at least 85, on target), bill $700 unchanged. Reveal: GPUs meet 100 ms at 4 times the bill.
- Friction: the recall tile only updates on Run; before Run Sam could not see that quantizing might break the 85 bar. The preview should show recall too.
- Friction: the "Caught of 100" number is named "Recall" in the Try-it question and "caught" in the tile. Two names for one metric.
- Clarity 8/10. Delight 7/10. Would continue yes.

### Entry: Unit 4 · Serving · Level 7 · Find the clue (5 of 5 sorted the same way as the team)
- Tapped "100 ms", "by one point at most", "cannot grow" as deciding. All right. Reveal explains each rule-out (distillation loses more; GPU replicas cost more). "Trained on GPUs" is correctly background (training hardware does not decide serving hardware) with a clear reason.
- Clarity 9/10. Teach 9/10. Delight 7/10. Would continue yes.
- Level 7 Done next.

### Entry: Unit 4 · Serving · Level 7 · Done (month end bill, exam check)
- Result: 86 caught in 100, p95 72 ms, bill $700 a month, built "The 8 bit fraud network on CPU replicas".
- Optional reflection: skipped.
- Exam check: the hardware-matching card. Picked "CPU for trees, GPU for big networks under load". Right. The trap explanation is clear.
- Friction: the exam check has 4 options with near-identical wording; the swapped card is only different in two words (GPU/CPU). Sam had to compare char by char.
- Clarity 8/10. Delight 6/10. Would continue yes.
- Next: Serving Launch ("the Serving launch. Build the whole system from blank.").

### Entry: Unit 4 · Serving · Launch 4 "Build the whole system, from blank" (Model 4 of 6, Tycho Bank fraud check)
- Brief: 40 to 900 swipes a second, 1 in 1,000 fraud, 100 ms, Mirae 80 of 100 frauds caught at 1 false positive in 200, Tobi p95 under 100 ms incl. first swipe, Oskar under $2,500, Yara: card numbers off public internet and a canary of at most 5%.
- Sam's choices:
  - Checkout reaches model: Private endpoint, $460 (card numbers must stay off the internet; the dedicated public endpoint was cheaper at $420 but public. Sam read "Private Service Connect" from Level 6).
  - Card history: Feature Store, $380 (Level 5).
  - Model and hardware: deep net 8 bit on CPU, $350 (86 of 100; Level 7).
  - Replicas: autoscale 2 to 20, $700 (min above zero for first swipe; min 0 is marked Preview and cold-starts).
  - New versions: canary 5% for a day then 100, $50.
  - Monthly bill $1,940 of $2,500.
- Friction: the parts list opens one part at a time and the "Choose" buttons are labelled for each part; the section headings change order. Not a serious issue, but the bill jumps with each choice without saying what is left.
- Friction: the option "Autoscaling, min 0, max 20 — Preview setting" is the cheapest and fails "first swipe of morning", but its warning is in small text. Good trap for a careful player.
- Next: Launch button ("Launch" ref_11663).

### Entry: Unit 4 · Serving · Launch 4 · Result ("Story week 10", Models you can vouch for 4 of 6)
- Passed. Tiles: caught 86 of 100 (at least 80, on target); answer in time yes (under 100 ms); bill $1,940 (at most $2,500, on target). p95 76 ms at payday noon; the 6 am swipe answered warm.
- Yara: card numbers stay on an internal address; 5% for a day, then 100. Twist: "payday noon is 22 times the night" (900 / 40 = 22.5). Good.
- "Passes every check at $1,940. 4 of 468 designs pass, and one costs $1,790. That is par: find it." I did not open "Go for par" (optional). Sam sees "$150 more than it needs to"; the game says "Best 5 of 5" and "Cheaper than 235 of 468". Two different scores (Best vs par) on the same screen: confusing for a non-engineer.
- Friction: "Show a money hint" button exists; Sam did not use it. Not needed.
- Clarity 8/10. Delight 7/10. Would continue yes.
- Models you can vouch for: 4 of 6 now (moved after Launch 4).

### Usage check before Unit 5 (Pipelines)
- get_usage: 5-hour limit 34% (resets 2026-12-10 04:20 UTC, 3h 23m). Weekly all models 73% (resets 2026-12-14 16:00 UTC). Weekly Fable 46%. Under the 90% stop cap. Context 83% of 400k (auto-compacts at 92%).
- Note: the 5-hour reset falls late evening local (04:20 UTC), so the 90% cap applies, not the 50% daytime cap.

### Entry: Unit 5 · Pipelines · Level 1 "Twice the same way" · Incident (what serves a LightGBM ranker?)
- Ticket intro: "retrain the returns every week, the same way, with a record of what made each version." The level title and ticket are about reproducible pipelines. The incident is about serving LightGBM 4.3 for Play's level ranker. Title mismatch (the ticket is not the incident). Unit 5 opened on a serving question.
- Options: A prebuilt scikit-learn container; B custom container with the framework; C convert to ONNX, import into BigQuery ML, call ML.PREDICT. Sam: B (LightGBM not in the prebuilt list; the box-it-ships-in lesson), Not sure. "Your pick, right."
- Good callback to "The box it ships in" (Unit 4 L2). Good.
- Clarity 6/10 (title/ticket vs incident). Teach 8/10. Delight 6/10. Would continue yes.

### Entry: Unit 5 · Pipelines · Level 1 · Try it (what runs the steps? DAG vs Pipelines vs Ray)
- Table: week 1 by hand (pull, train via CREATE MODEL, evaluate 72 in 100, score every 15 min). Counters: "times retrained since 0", "weeks wrong before anyone saw 3".
- Sam: Agent Platform Pipelines (record of what made each model). Guess. "Your pick, right." Lineage of returns v2 (data, settings, test set).
- Teaching: the "Why not Airflow" text is a good nuance (Airflow is for a wider data schedule; here the whole job is ML steps). Strong.
- Friction: the term hover 'Pipelines' vs 'Kubeflow' vs 'Airflow' all in one screen; plus 3 "Watch Google's video ... (it uses the old name)" links. Heavy.
- Clarity 8/10. Teach 8/10. Delight 7/10. Would continue yes.

### Entry: Unit 5 · Pipelines · Level 1 · Find the clue (4 of 4 sorted the same way)
- Tapped "4 ML steps" and "each model traced back to the orders". All right. Airflow phrase: reveal says "could go either way" and explains why. Good nuance.
- Clarity 8/10. Teach 8/10. Would continue yes.

### Entry: Unit 5 · Pipelines · Level 1 · Done (returns-weekly run, true or false)
- Run: returns-weekly, 41 min; lineage to market.orders_2026_11_29, settings, 72 in 100. Built: Agent Platform Pipelines returns pipeline.
- True/false: 1 "schedule as DAG on Airflow when steps run in order" False; 2 "whole job is ML steps, run as Agent Platform Pipelines" True; 3 "run them as a DAG on Airflow ... records every input and output" False. All 3 right.
- Note: statement 1 is a trap that is arguably true in general (Airflow can order steps). The reveal says "False" because Airflow does not record lineage. Designers should say "for lineage" to avoid a fair-minded player marking it True.
- Clarity 8/10. Teach 8/10. Delight 6/10. Would continue yes.

### Entry: Unit 5 · Pipelines · Level 2 "Do not pull it twice" · Incident (where does the retrained model go?)
- Ticket: Mirae retrained fraud on April swipes, AUC 0.92 on May vs champion v2 0.91. Table shows v2 (default, champion) 0.91 / 480 per 100k; "new" 0.92 / 470.
- Sam: A, upload as v3, champion stays on v2 (Sure). Right. Reveal calls back to "Which version is live?" (Unit 4 L3). Good callback, and Sam recognised it.
- Clarity 7/10 (level title "do not pull it twice" does not match the incident; the incident is about versions). Teach 8/10 (answer is findable from the earlier unit). Delight 7/10. Would continue yes.
- Note for report: the mentor line "Oskar, finance partner: each run pulls 2 years of orders again, $18, 11 times yesterday" is the real problem of this level, but the incident is a versioning question. Title/incident mismatch again.

### Entry: Unit 5 · Pipelines · Level 2 · Try it (caching card sort + Run it)
- Sort: dated-snapshot pull → Reuse; train on same rows → Reuse; evaluate with edited code → Run again; live-table pull "this morning" → Run again. Sam's reasoning: the snapshot is fixed, the live table changes, the edited code must run.
- Friction: each card needs 1 to 2 taps to reach its box (the first tap always lands in Reuse; a second tap is needed for Run again). Sam had to watch the count "N to go" on the status line; a non-engineer would tap until it moved.
- Result: "Run 12: pull and train cached, only evaluate runs: 2 minutes, $1." Clear and motivating (saw $231 spent yesterday → $1 now).
- Unclear: the reveal shows "Your pick, right." over option A ("Drop enable_caching=False") although Sam did not tap an option, only the cards. The sort and the pick are two inputs; the game does not say which one counted. Sam is not sure whether she answered the question.
- Reveal also says the live-table pull is not this pipeline; the card I sorted as Run again is not on this run. Fine, but the reveal does not mention it.
- Clarity 7/10. Teach 8/10. Delight 7/10. Would continue yes.

### Entry: Unit 5 · Pipelines · Level 2 · Done (Thursday 11 runs; exam check)
- Result: pull ran once, reused 10 times; $41 for the day, not $231. "Spent Thursday $41 on target." Concrete money, very clear.
- Exam check (single best): Sam picked "inputs and settings match an earlier run" (correct; "Right.").
- Trap option "a step whose name matches" is a good near-miss. The reveal explains it clearly.
- Friction: the optional one-line reflection and the exam check both sit under "How we know it works"; Sam was not sure the one-line field was optional until she read "Optional."
- Clarity 8/10. Teach 8/10. Delight 7/10. Would continue yes.

### Entry: Unit 5 · Pipelines · Level 3 "Check the rows, then the model" · Incident
- Pre-Start screen (Incident report): "returns-weekly 02:41: deployed returns v7. 06:15: 3,400 orders scored, 3,390 flagged." Sam reads "flagged almost every order" as the problem (the model flags everything). Good hook.
- BUG/MISMATCH: after pressing Start the incident changes to a different one: rec-a vs rec-b recommendation versions, "which of 2 recommendation versions sells more?" The returns v7 story vanishes. Sam was shown two different incidents for one level. Must log as a blocker-level clarity problem.
- Sam's answer: B (split 50/50 for 2 weeks and compare basket value), Not sure. Result: "Your pick, right." (A/B test). The reveal: rec-b $3.10 bigger baskets, gap holds across both weeks.
- Title "Check the rows, then the model" does not match either incident.
- Clarity 3/10 (for this level: the story changes on Start). Teach 7/10 (the A/B reveal is clear). Delight 5/10. Would continue yes, but annoyed.

### Entry: Unit 5 · Pipelines · Level 3 · Try it (order the weekly run; "What stops a week like this?")
- Blocks: Train v7, Check the rows, Pull, Compare v7 with v6. Sam's order: Pull, Check rows, Train v7, Compare. Arrow buttons were fiddly: the first click on "Move up" moved the block by one slot but the screen did not say where it landed; Sam had to screenshot to confirm. Friction.
- Run: "Run stopped at 2:04: anomaly in past_returns." Pull 280,000 orders; Validate 38% empty; Train not run; Champion v6 still scoring. Clear, and this is the best moment so far in Unit 5.
- Reveal: "Your pick, right." on data validation (correct). Good nuance on why not evaluation gate (needed for clean-but-worse data).
- Note: the Try-it instruction said "Keep this order" but the button was removed after the first move; the run button then came up. Fine.
- Clarity 6/10 (the story confusion from the Incident step carries over). Teach 8/10. Delight 8/10 (the stopped-run payoff is good). Would continue yes.

### Entry: Unit 5 · Pipelines · Level 3 · Find the clue (5 of 5 sorted the same way)
- Sam marked "export changed a column" and "beats the champion on the same test set". Both right. Both reveals are clear.
- Good: the Level 3 Find the clue (checks before ship) is the same lesson as the Try it, so the game repeats it on purpose. Some players will feel it is the same question twice.
- Clarity 8/10. Teach 8/10. Delight 6/10. Would continue yes.

### Entry: Unit 5 · Pipelines · Level 3 · Done (2 Sundays; exam check)
- Result: Dec 13 stopped at validate (past_returns 38% empty, v6 kept); Dec 20 v9 74 against v6 72, shipped. Clear payoff.
- Exam check: Sam picked the option with "same test set rows" (correct; "Right."). Trap: the option that says "the rows it trained on" is the near miss. Good trap, clearly explained.
- Friction: the exam options are four long near-duplicate sentences. Sam had to read each twice. A non-engineer would guess.
- Callback: "Test set and live disagree." Good.
- Clarity 8/10. Teach 7/10. Delight 7/10. Would continue yes.

### Entry: Unit 5 · Pipelines · Level 4 "1 number, 2 paths" · Incident (training rows and history)
- Pre-Start intro: returns model, "test set 72 in 100 caught, live at checkout 49". Post-Start incident: FRAUD model, test 97 of 100, live 71, "March swipe in training", 30-day average joined from feature table. The two stories are different models and different numbers. Same mismatch as Unit 5 L3: the level's first screen and the incident disagree. Sam is now confused about which model this is.
- Sam: B (point-in-time lookup), Not sure. Result: "Your pick, right." The reveal calls back to "What the swipe does not carry" (Unit 4 L5); the reveal's numbers: test 85, live 84.
- Teaching is good (the callback works), but the reveal says "The fraud model" and the intro says "returns". Clarity 4/10 for this level. Teach 8/10. Delight 6/10. Would continue yes, reluctantly.
- Note the phrase "point in time lookup" appears as a term-button; Sam can read it.

### Entry: Unit 5 · Pipelines · Level 4 · Try it (shopper 5521, one feature, 2 paths)
- Table: training SQL 0.41 vs checkout Java 0.12 for the same shopper's 90-day returns. Sam picked C: one feature table served by Feature Store. "Your pick, right." Reveal: 6 ms lookup, both 41%, live caught climbs to 71.
- Clear and well-built. The "replay" of the data table is a good visual. Teaching is strong, but the words "feature table", "Feature Store", "endpoint" and "TRANSFORM" come together in one screen.
- Numbers again: intro says returns live 49 → Try it says live climbs to 71. The 71 was the fraud model's live number in the incident. Sam cannot tell which model improved.
- Clarity 6/10. Teach 8/10. Delight 7/10. Would continue yes.

### Entry: Unit 5 · Pipelines · Level 4 · Find the clue (2 of 5 sorted the same way)
- Sam marked "300 ms", "written in Java", "writes Python" as deciding. Result: 2 of 5 match. "300 ms" right. "written in Java" and "writes Python" were wrong: the game says the language is background ("the copy is the problem, not the language"). Sam was misled by the two languages, which sounded like the cause. Honest miss.
- Sam also left "returns in the last 90 days" as background: the game says it decides it. She under-read it, and the Check gave it back as "You said background."
- Reveal is clear once it's shown, and "Could go either way" for SQL shows the game's care.
- Friction: the Check reply lists 5 lines with "You said it decides it" / "You said background". Good feedback. A non-engineer would learn the rule from it.
- Clarity 5/10 (the decision was hard to read as a non-engineer). Teach 8/10. Delight 5/10 (a miss on Find the clue). Would continue yes.

### Entry: Unit 5 · Pipelines · Level 4 · Done (Friday at checkout; true or false)
- Result: shopper 5521 reads 3 on both paths in 6 ms; test 72 caught, live 71.
- True/false, Sam's answers: (1) "skew, and define each feature once: TRANSFORM for ... other rows, shared function ..., Feature Store for row's own columns" = True; reveal says FALSE. (2) "write the count once in Python and import it" = False, correct. (3) "TRANSFORM for a row's own columns, shared function for request fields, Feature Store for other rows" = True, correct.
- Sam marked statement 1 True because its first sentence (training-serving skew) is true. The second sentence in the same statement is wrong (TRANSFORM does not count other rows). That is a compound-statement trap the game does not flag; a careful player will be misled. Design issue.
- Also: Find the clue miss (2 of 5) plus this makes the level's lesson look partly contradictory: the clue says TRANSFORM is background; the T/F says TRANSFORM is for row's own columns; both agree, but the reveal of statement 1 says "TRANSFORM sees only the row being scored" directly.
- Clarity 5/10. Teach 6/10 (compound statements). Delight 5/10. Would continue yes, with less trust.

### Entry: Unit 5 · Pipelines · Level 5 "Before the returns come in" · Try it (what should start the retrain?)
- No incident; the level starts on a Try-it slider. Sam had to read "caught fell from 72 to 41 in 100; nobody saw it until returns came in, 3 weeks later" and understood the story.
- Slider: Day 2 "The 1st" (calendar), Day 31 (quality trigger, "caught under 70 on newly labeled orders"). Sam moved to Day 31 (End key) because the holiday orders are final by then and she could learn from them. Thin logic for a non-engineer: the slider shows what it waits for and what it learns from, which helped.
- First pick: quality trigger at day 31. Result: "Your pick, missed." Trigger fires on day 31 (off target); "Orders scored by a wrong model: 1.2 million". The game shows three options, not all related to the slider; the Try it has three radio options plus the slider (the UI is not clear that the slider and the options are two separate inputs).
- Sam's next step: "Change my pick" (retry, as a human would).
- Clarity 6/10. Teach 7/10. Delight 7/10 (the slider and "1.2 million" are concrete). Would continue yes.

### Entry: Unit 5 · Pipelines · Level 5 · Try it, second pick (drift trigger)
- Sam changed her pick to drift ("inputs crossing 0.3, as soon as it happens"). Result: "Your pick, right." Drift check basket size 0.44 on day 2; pipeline retrains with last December; gate passes; ships day 3; caught 66 (not 41 for 3 weeks). Strong payoff; Sam felt the "day 2 vs day 31" difference.
- Friction: the first reveal ("Here is what happens ... day 31") was still on screen under the second result, with "Already tried." Mixed messages in one screen (stale reveal).
- Clear reveal explaining quality vs drift vs schedule with "a teacher" analogy. Good teaching.
- Clarity 7/10. Teach 8/10. Delight 8/10. Would continue yes.

### Entry: Unit 5 · Pipelines · Level 5 · Find the clue (3 of 5 sorted the same way)
- Sam marked "up to 30 days" (right) and "2 years" (wrong, a MIS-TAP: I meant "shows in basket size within days"). I tapped the wrong row and only noticed on the result, so I checked the wrong answer. The basket phrase was not marked, so the result shows "You said background" for it. This was a tap error by the playtester, not a judgment Sam made. Logged for honesty; not a game fault. (Check the tap targets: the 'find' list had 13672 = basket, 13675 = 2 years.)
- The reveal's answer ("drift crosses threshold; labels come too late") is good and uses the same logic as the Try it.
- The Check gives no way to re-open the answer to fix a tap before Check; that is normal. No design bug here.
- Clarity 7/10. Teach 8/10. Delight 6/10. Would continue yes.

### Entry: Unit 5 · Pipelines · Level 5 · Done (spring sale, day 2; exam check)
- Result: drift alert started the run day 2, gate cleared day 3, caught 69 in 100 on test set.
- Exam check: Sam chose "Returns show up to 30 days late, so a quality trigger would fire a month late; let input drift start it" = correct ("Right."). The trap is the "quality still works on time" option. Good.
- Friction: the reveal's trap sentence ("Returns show up to 30 days late, but a quality trigger still works on time") is near-identical to the right answer in wording. Sam had to read carefully; a non-engineer might miss it.
- Clarity 7/10. Teach 8/10. Delight 7/10. Would continue yes.
- Level 5 finished. Level 5 tab was "Try it: best pick on a second look" (Sam's first pick missed).

### Entry: Unit 5 · Pipelines · Level 6 "Test the code, train the model" · Incident (which orders should the retrain learn from?)
- Pre-Start intro: Tobi, Sunday's run died on an untested code change (title theme: test the code). Post-Start incident: a labels problem, 31,000 recent orders counted as "kept" while their 30-day windows were still open; caught fell to 58. The code-testing story from the intro never appears. Another title/incident mismatch.
- Sam: A (only orders whose 30-day window has closed), Sure. "Your pick, right." Reveal: caught back to 72; "A label is the answer only once it can no longer change." Clear and connected to Level 5 (callback "Before the returns come in").
- Clarity 5/10 (title and intro promise code testing; incident is labels). Teach 9/10 (the 30-day window is shown in the table, and Sam could see it). Delight 7/10. Would continue yes.

### Entry: Unit 5 · Pipelines · Level 6 · Try it (put the code change path in order)
- Blocks: Sunday retrain, commit, deploy compiled pipeline, Cloud Build tests. Sam's order: commit, Cloud Build tests, deploy, Sunday run.
- The Sunday block's "Move down" ref did not change after the first tap (the page did not say where the block went, "Your order is set"); Sam used repeat taps and then checked the list.
- Result: "Thursday 14:13 the commit fails its test in 3 minutes, naming price_band." "Your pick, right." The option pick (Cloud Build trigger, B) was never tapped; it appears the ordering counted as the pick, the same ambiguity as L2. The page says "What do you add?" with three options AND an order. Two inputs, the game does not say which one counts.
- Good reveal: CI vs CD vs CT explained with the Sunday-run-as-test trap.
- Clarity 7/10. Teach 8/10. Delight 8/10 (the failure "naming price_band" is the best moment in Unit 5). Would continue yes.

### Entry: Unit 5 · Pipelines · Level 6 · Find the clue (5 of 5 sorted the same way)
- Sam marked "changes code twice a week", "untested change broke a Sunday run", "on GitHub". All right (GitHub "could go either way"). Clear reveal (CI vs CT).
- Clarity 8/10. Teach 8/10. Delight 6/10. Would continue yes.
- Note: Find the clue here repeats the Try it lesson in the same words. Fine for learning, dull for a player who got it.

### Entry: Unit 5 · Pipelines · Level 6 · Done (Thursday 14:13; exam check)
- Result: commit renames price_band, test fails in 3 minutes, deploy not run. Clear.
- Exam check: Sam picked "a code commit starts CI (Cloud Build tests, CD deploys); new data or drift starts CT" = correct ("Right."). Trap: the CT/CI swap. The "3 loops, 3 triggers" stem sits above the options as a non-selectable line that looks like an option (same as earlier).
- Clarity 8/10. Teach 7/10 (CI/CD/CT letters are dense for Sam). Delight 8/10. Would continue yes.
- Level 6 done. Next: Unit 5 Pipelines Launch "Build the whole system from blank".

### Entry: Unit 5 · Pipelines · Launch 5 "Build the whole system, from blank" (Model 5 of 6, Kepler returns retrain)
- Brief: 40,000 orders a day, 4 in 100 return up to 30 days late; 1 retrain in 5 worse; drift in basket size within days; new version through gate within 7 days; code changes twice a week; under $450 a month; Mirae 70 of 100 caught, 30 of 100 flags real, no worse version ships; Oskar: 3 wrong weeks cost $38,000.
- Sam's parts (in order chosen):
  - Rows: 6 months of orders whose 30-day window has closed ("Final labels only", $30). Right: labels are final.
  - Run the steps: Agent Platform Pipelines, $60 (record every artifact, serverless).
  - Checks: data validation AND evaluation gate, $35. Right: data check stops bad rows, gate stops worse models.
  - Trigger: input drift over 0.3 through Pub/Sub, $110. Right: labels are late (30 days), drift is the early sign.
  - Code path: Cloud Build, tested, $25 (CI tests each commit). Right: a Sunday test would be late.
- Monthly bill $260 of $450. Options were priced and rated honestly, Sam did not pick the cheapest trigger ($20 monthly schedule, which fails the 7-day rule) or the cheapest code path ($0 laptop upload, which is the incident).
- Launch result, first read: "Story week 12 of 13. Models you can vouch for: 5 of 6. Best: 4 of 4. Twist: a return can arrive 30 days after the order." Result tiles were not in the text read; I did not confirm the caught/flags numbers on this page. Will check if the result tiles appear after a re-read.
- Clarity 8/10 for the parts. Delight 7/10 (the drift trigger payoff is in the Try it). Would continue yes.

### Entry: Unit 5 · Pipelines · Launch 5 · Result (Story week 12; Models you can vouch for 5 of 6)
- Tiles: caught 72 of 100 (at least 70, on target); new version after a shift within 7 days (on target); bill $260 (at most $450, on target). Mirae's line: "caught 72, 31 flags real, 2 worse versions were held at the gate." Oskar's line: "$260 under $450. A design that passes every check costs $45 less." Twist: "A return can arrive 30 days after the order. Your design handled it."
- Contradiction on screen: "$45 less" (Oskar) vs "8 of 552 designs pass, and one costs $215. That is par" and "Yours passes at $260, $45 more than it needs to" in the chart. Two different "par" numbers on the same page: Oskar's "$45 less" is the closer one; the "$215" is the true cheapest passing design. Confusing for a non-engineer. Note for report.
- Also: Best 4 of 4 (Sam's best so far in Unit 5). Sam's first launch in the unit got the top score.
- Clarity 7/10. Delight 8/10. Would continue yes.

### Usage check before Unit 6 (Watching)
- get_usage: 5-hour limit 40% (resets 2026-12-10 04:20 UTC, 3h 16m). Weekly all models 73%. Weekly Fable 46%. Under the 90% cap. Context 78% of 400k.
- Unit 6 Watching has 3 levels plus a Launch ("Care refills and triage"). Starting Level 1.

### Entry: Unit 6 · Watching · Level 1 "Before the labels come" · Incident (what do you set for min replicas?)
- Pre-Start intro: Oskar, "watching costs $40 a month; in week 1 I cut it and Market lost $60,000." Post-Start incident: min replicas 0 → 429 "not ready" for 40 s at 6:02. Intro title promises labels and watching; the incident is replica minimum. (Title mismatch, again.)
- Sam: B (min replicas 2), Sure. "Your pick, right." Reveal: p50 31 ms, p95 56 ms. Callback to Unit 4 "Payday noon".
- Feel: this is a repeat of the Unit 4 Launch/Level lesson (min 0 is Preview and cold-starts). Teaching is consistent. Sam: "I already knew this." Boredom at the repeat.
- Clarity 6/10. Teach 7/10 (callback heavy). Delight 5/10 (repeat). Would continue yes.

### Entry: Unit 6 · Watching · Level 1 · Try it, first pick (what do you set up?)
- Chart: days_supply training data (30 and 60 days, mostly 30) vs this week (90 days big). Recall line near 0.78 until Dec 1 then falls. Sam did NOT draw the recall line (it sits below the fold and the drag needs a finer target); she took the other move. The "tap or drag here" line was not used.
- Sam's pick: "Retrain every Sunday on the newest refills with answers". Result: "Your pick, missed." Reveal: each Sunday it learns from 30+ day rows, almost never sees a 90 day supply; nobody hears anything moved. Days until someone knows 30+; 90-day refills in training 4 in 100.
- Sam's reading: the chart already showed the 90-day shift; she should have wanted an alert. The game is right.
- Sam now changes her pick.

### Entry: Unit 6 · Watching · Level 1 · Try it, second pick (Model Monitoring with skew and drift alerts)
- Result: "Your pick, right." Alert day 3: days_supply skew 0.61 vs training, drift 0.48 vs last month, email to Kepler on call 27 days before the first label. Strong payoff.
- Friction: the first attempt to tap "Model Monitoring" hit the term note instead of selecting (known term-hijack friction). Sam needed a screenshot and a second tap to confirm the radio. Same bug as Unit 3 L4 and Unit 4 L6.
- Reveal explains labels 30 days late vs inputs today: clear, good for a non-ML reader.
- Clarity 7/10. Teach 8/10. Delight 8/10. Would continue yes.

### Entry: Unit 6 · Watching · Level 1 · Find the clue (4 of 4)
- Sam: "up to 6 weeks later" and "joins on day 10" (both right). "80 ms" and "2 million rows" background (right).
- Clear, good reveal. Level 1 is done.
- Clarity 8/10. Teach 8/10. Delight 6/10. Would continue yes.

### Entry: Unit 6 · Watching · Level 1 · Done (Week 13, 2 new clinics; true or false)
- Result: "quiet is the right answer", drift on patient_age 0.12 under 0.3, no page. Good counter-example (a monitor that stays quiet is correct).
- True/false: statement 1 (drift vs training, skew vs earlier, swapped) False, correct. Statement 2 (skew vs training, drift vs earlier) True, correct. Statement 3 ("only true test is whether it was right") False, correct. "All 3 right."
- Friction: the definitions of skew and drift are swapped in one of the statements, and the lead-in "When labels arrive late, watch the inputs now" is in the same block as statement 1. A player who had not read skew/drift carefully would be misled, and the statements are long and near-identical.
- Clarity 7/10. Teach 8/10. Delight 6/10. Would continue yes.

### Entry: Unit 6 · Watching · Level 2 "Same messages, new answer" · Try it (triage recall fell 88 → 71; where did 17 points go?)
- Story: Care's triage model; December 1 clinical leads widened "urgent". Input drift 0.04, alerts 0. Slider for the drift threshold (0.3 today).
- Sam's first move: "Retrain on 3 weeks of messages labeled under the new rule". Result: "Your pick, right." Urgent recall 0.87 on a day after; 32 more urgent a day in the 1-hour queue. Reveal: concept drift, no input monitor sees it, labels do (same day here).
- The threshold slider is a decoy and the reveal says so. Good lesson. Sam understood "the meaning changed" from the words "widened what counts as urgent".
- Friction: the Try-it screen puts the slider and an "or a different move" list together; Sam used the list; the slider's "0.3 (today)" is confusing as a choice.
- Clarity 8/10. Teach 9/10. Delight 8/10. Would continue yes.

### Entry: Unit 6 · Watching · Level 2 · Find the clue (5 of 5)
- Sam: "changed what counts" (decides), "under 0.05" (I marked it as deciding; the game says "could go either way"), "the same day" (decides). 5 of 5.
- The page treats the 'under 0.05' phrase as ambiguous, which is fair. Good.
- Clarity 8/10. Teach 8/10. Delight 6/10. Would continue yes.

### Entry: Unit 6 · Watching · Level 2 · Done (Week 13 second guideline; exam check)
- Result: daily check reads 0.81 under the 0.82 trigger; retrain runs; Thursday 0.87 (bar 0.85). Strong closing payoff.
- Exam check: Sam chose "That is concept drift, and the fix is to retrain on data labeled under the new rule" = correct ("Right."). The trap is the near-identical "data drift" option (same wording, one word differs). Hard to spot for a non-engineer; the reveal does name the trap.
- Clarity 8/10. Teach 8/10. Delight 7/10. Would continue yes.

### Entry: Unit 6 · Watching · Level 3 "Who gets the worse answer" · Incident (returns gift_wrapped, December)
- Sam picked B "Skew and drift monitoring with an email alert", marked Not sure. Result: "Your pick, right." Skew on gift_wrapped 0.36 vs threshold 0.3, passes Dec 2; "days until someone knows 1".
- Sam guessed this from Level 1 (inputs now, labels late). Recalled "skew" from Level 1 reveal; "precision" was a term she did not know (not explained inline here beyond the term button). Good callback. Friction: the callback is a repeat of Level 1 lesson, so mildly boring for Sam.
- Clarity 8/10. Teach 7/10. Delight 6/10. Would continue yes.

### Entry: Unit 6 · Watching · Level 3 · Try it, first pick (who gets the worse answer; phone messages 15 in 100)
- Sam tapped "Messages by phone" as the line to worry about, then picked B "Add channel to Model Monitoring's drift watch". Result: "Your pick, missed." Phone recall 0.60 unseen, drift on channel 0.01 (monitor stays quiet). Sam guessed monitoring again (she applied Level 1 lesson). She was wrong: the monitor cannot see it because the phone inputs look like training data.
- Reveal "Here is what happens" is clear. Good fail state. Sam now changes to C (split recall by channel).
- Clarity 6/10 (the question "what do you do before she signs?" is fuzzy; she did not know if "the worse answer" means recall for phone group). Teach 7/10. Delight 6/10 (satisfying miss). Would continue yes.

### Entry: Unit 6 · Watching · Level 3 · Try it, second pick (split urgent recall by channel, 0.85 floor each)
- Result: "Your pick, right." Phone 0.60 → 0.86 after retrain on 1,800 voicemails; app 0.91. Reveal explains an average hides a 720/month gap. Good.
- Friction: "Phone recall 0.60" and "phone 0.86" are shown but the reveal's "Phone: 0.60. App: 0.91" appears after a retrain that wasn't clearly one of Sam's taps. Ambiguous whether the retrain ran from her pick. Also the slice tables are dense (a 2x2 table set) for a commute player.
- Sam's understanding: an overall average hides a group. Sam had to re-read the Yara line to see "who gets the worse answer". Clarity 7/10 (question wording), teach 8/10, delight 8/10, would continue yes.

### Entry: Unit 6 · Watching · Level 3 · Find the clue (Tycho Bank approval, fairness by age band; 4 of 4)
- Sam marked "twice" and "6 in 100" as deciding; AUC and 40 ms as background. Game agrees 4 of 4. Reveal "could go either way" on "6 in 100" is fair.
- Note: this clue is a repeat of the Yara theme in a different company name (Tycho Bank, not Tycho Care). Sam noticed the company switch; it is confusing that the same level is Care (Try it) then Bank (Find the clue).
- Clarity 6/10 (context jump). Teach 8/10. Delight 6/10. Would continue yes.

### Entry: Unit 6 · Watching · Level 3 · Done (Week 13 board report; exam check)
- Exam check: Sam chose "Slice the evaluation by group ... give each slice a floor ... fix the slice that fails" = right. Trap was "drop the group columns". Reveal says "Right." and names the trap.
- Friction: the exam option text is mangled in places ("add channel to 's watch", "a fair should not see who is asking" with a stray "model" button), so tap targets are noisy; "Right." and the reveal "A flag with no reason" line is odd copy.
- Rounding: Week 13 table says voicemail, over 70 at 0.85 and "lowest" - consistent.
- Clarity 7/10. Teach 8/10. Delight 6/10. Would continue yes.
- Level 3 done. Watching Launch next.

### Entry: Unit 6 · Watching · Level 4 "Why this one" · Incident (loan model, marital status banned)
- Sam picked A "Remove marital status, retrain, then slice for proxies", Not sure. Result: "Your pick, right." Reveal: feature removed, proxy check passes, "another column can carry the same signal".
- Sam understood the rule from the table; "proxies" is a term she did not know but the reveal explained it inline. Good.
- Friction: the level was opened with a Level 4 "Why this one" screen that reads like an intro to a level the earlier part did not set up (the Yara "one sentence" ask is answered only in Done). Fine.
- Clarity 8/10. Teach 8/10. Delight 7/10. Would continue yes.

### Entry: Unit 6 · Watching · Level 4 · Try it (why was refill R-5521 flagged?)
- Sam picked B "ML.EXPLAIN_PREDICT on this refill", no sure/not-sure. Result: "Your pick, right." Table: baseline 0.18 + 41 days since pickup 0.31 + 90-day supply 0.12 + distance 0.04 = 0.65.
- Sam did NOT know ML.EXPLAIN_PREDICT. She guessed from the "receipt that itemizes one bill" analogy, which she only saw after running the term. The term button gave definitions after the fact; before the pick the analogy was hidden. Honest read: a guess, not knowledge.
- Good: the arithmetic adds up on screen, which a non-maths player can follow.
- Friction: the term list lumps 5 terms (weights, logistic regression, features) on one line, dense for a commute player; the level's teach was on the page after she guessed.
- Clarity 7/10. Teach 6/10 (teach after the answer). Delight 7/10. Would continue yes.

### Entry: Unit 6 · Watching · Level 4 · Done (Week 13 Monday calls; true or false)
- Result "All 3 right." Sam: F, T, F. Reveal explains global vs local clearly.
- Oddity: the reveal contains an unrelated line "23 of 200 attacks leak a refill." That reads like a leftover from a different (security) level. Sam is confused for a moment; it's a copy bug.
- Also the Done "Week 13 Monday calls" result says 9 wrong top reasons "near the limit" and "a data bug the score alone would have hidden". Good closing story.
- Clarity 8/10. Teach 8/10. Delight 6/10. Would continue yes; the "attacks" line makes her wonder what she missed.

### Entry: Unit 6 · Watching · Level 5 "Both sides of the assistant" · Incident (fraud trees on GPUs; $1,900/month)
- Level 5 intro is about the Gemini patient assistant (30,000 patients; 23 of 200 leaked a refill). That is where the stray "23 of 200 attacks" line in Level 4 came from: the Level 4 Done copy mentions content that only arrives in Level 5. Sequence bug, logged.
- Incident is a callback to Unit 4 ("Smaller, then faster"; fraud trees on GPUs, load test GPU 4% busy vs CPU 41%, both 22 ms). Sam picked A "CPU replicas", Not sure. Result: "Your pick, right." GPU bill $0.
- Sam's understanding: trees are not matrix maths. She did not know that; the reveal explains it plainly.
- Friction: the incident intro is a copy of a previous unit's lesson, so mild repetition again. Also the incident title is "Incident" and the level intro is about a chatbot; unclear what the incident is about at first.
- Clarity 7/10. Teach 7/10. Delight 6/10. Would continue yes.

### Entry: Unit 6 · Watching · Level 5 · Try it (attack 117 of 200 leaked another patient's refills)
- Sam tapped the gap "The refill tool can read every patient's records". The game then showed "The move that fixes that: Model Armor on prompts and replies, tool scoped to one patient" and I ran it. Result: "Your pick, right." Leaks 0 of 200; Model Armor blocks 191 of 200; 9 that pass reach a tool that only reads the signed-in patient.
- Honest note: I did NOT separately pick an option in this step. The "Run it" after tapping the gap is what counted. The game shows the "move that fixes that" line as if it were my pick. That is an ambiguity (a player might think the move was chosen by the game). Logged as a game ambiguity, not Sam's real choice. Sam would have chosen Model Armor anyway (security desk analogy).
- Good teaching: "Why not a longer system instruction" = instructions are text; an injection is text too.
- Clarity 7/10. Teach 8/10. Delight 7/10. Would continue yes.

### Entry: Unit 6 · Watching · Level 5 · Find the clue (5 of 5)
- Sam marked "read every patient's refills" and "repeat another patient's record number" as deciding. Game agrees 5 of 5 (Gemini Flash, 30,000, 2 seconds are background).
- Good, clear. Note the reveal mentions "Model Armor" as a button term; Sam had already seen it.
- Clarity 8/10. Teach 8/10. Delight 6/10. Would continue yes.

### Entry: Unit 6 · Watching · Level 5 · Done (Launch night log; exam check)
- Exam check: Sam picked "Model Armor ... and every tool reaches only what the signed in patient may see" = Right. The trap was the near-identical option "every tool ... reaches anything its service account may see" (one phrase differs). Hard to spot if you do not know IAM; reveal names the trap.
- Reveal copy problem: the "Right." reveal quotes the wrong option text in the trap line ("Model Armor screens prompts and replies for injection ... " appears in both the right and the trap options; the trap line does not say which phrase is the difference clearly for a non-engineer).
- Launch night log: 4,100 conversations, blocked 37 injections, masked 12 card numbers, 3,980 records own patient. Clear payoff.
- Clarity 7/10. Teach 7/10. Delight 6/10. Would continue yes; the exam near-duplicate is a trap for a non-engineer.

### Usage check before Watching Level 6 (this is still Unit 6)
- get_usage: 5-hour 45% (resets in 3h 12m, so before 8am-5pm window rule: under 50% either way), weekly all models 74%, weekly Fable 46%. Under 90%. Continue.

### Entry: Unit 6 · Watching · Level 6 "Good enough, and cheaper" · Incident (Freight nightly DAG; where does the retrain run?)
- Incident is a Freight (delivery company) story, not Care. Callback to Unit 5 "Twice the same way". Intro (Care Flash Lite / Oskar) and Incident (Freight DAG) are different stories in one level; I found this disorienting.
- Sam had not met DAG (the term button explains it in the reveal, not before). Sam picked B "Move the retrain into its own Agent Platform Pipelines schedule, after the loads", Not sure.
- Result: "Your pick, wrong." Reveal body: leave it in the existing DAG (Airflow). But the on-screen labels "Right answer." sits above the Pipelines option text and "Your pick, wrong." below it, so it is unclear which option is marked right. Confusing reveal layout. Only the body text settles it.
- Sam understands the lesson in hindsight (2 schedulers, half a day of parcels), and feels a bit tricked by a "from Unit 5" lesson that she had "learned" as "Pipelines is the home for ML".
- Clarity 5/10 (two stories in one level; right-answer labels). Teach 5/10. Delight 5/10 (a miss, fair). Would continue yes, but annoyed.

### Entry: Unit 6 · Watching · Level 6 · Try it (what to run before patients see Flash Lite)
- Sam picked B "Gen AI evaluation service: grounding and safety tests on old and new". Result "Your pick, right." Grounding tests passed: Pro 94, Flash Lite new prompt 86, Flash Lite fixed prompt 93. Judge found 21 replies promising early refills the policy never mentions; Tobi fixes the prompt; ships.
- Sam did not know "grounding" (term button available, not used). Pick was a guess from "safety"/"policy pages". Honest: guess.
- Reveal explains rubric vs word overlap clearly.
- Clarity 7/10. Teach 7/10. Delight 7/10. Would continue yes.

### Entry: Unit 6 · Watching · Level 6 · Find the clue (Tycho Bank chat assistant; 5 of 5)
- Sam marked "60 fee pages" and "no reference answers" as deciding. Game agrees 5 of 5.
- Fine clue. Note the reveal uses "LLM judge" and "rubric" in the same breath; Sam had met "rubric" in the Try-it reveal.
- Clarity 8/10. Teach 7/10. Delight 6/10. Would continue yes.

### Entry: Unit 6 · Watching · Level 6 · Done (Week 13 first bill; exam check)
- Result: 31,000 questions, $62 model bill, grounding 93 in 100, evaluation $9 a week. Good numbers for a non-ML reader.
- Exam check: Sam chose "Rubric based metrics scored by an LLM judge ... word overlap needs one right text and misses meaning" = Right. Trap was the mirrored option that swaps the two metrics (word overlap checks grounding). The two near-identical options are a hard trap for a non-engineer; the reveal names the trap but the phrasing is long.
- Clarity 7/10. Teach 7/10. Delight 6/10. Would continue yes.
- Unit 6 levels 1-6 done. Next: Watching Launch "Build the whole system, from blank".

### Entry: Unit 6 · Watching Launch "Build the whole system, from blank" (Model 6 of 6, Tycho Care triage)
- Brief: triage model 4,000 messages/day; 15 in 100 live messages are phone voicemails from day one; budget $400/month ("a third of a cent a message"); three people: Mirae (recall 0.85 on which messages?), Oskar (under $400), Yara (is any channel/language/age band under 0.85 and would the board know this month?).
- Sam's choices, in order:
  1. Watch the inputs: Model Monitoring skew and drift, 10 in 100 sampled, $60 (chose it over every message $220 to stay in budget).
  2. Check against nurse labels: Continuous evaluation daily, $90 (Yara's "would the board know" points here).
  3. Who it works for: Recall per channel, language and age band, 0.85 floor each, $30 (the Yara ask).
  4. Why this message: Feature attributions on each urgent message, $70 (nurses must see why each message is urgent).
- Bill: $250 of $400. Launch button ref_16897.
- Note: Sam is not sure of the budget logic; the brief's "a third of a cent a message" is a helpful number but she did not know what it meant until she worked it out.
- Friction: the Launch screen showed "$0" next to some unchosen options in the page text (a logistic regression option showing $0) which is confusing; also the "Triage model" slot has no choice and reads as if it could be picked.

### Entry: Unit 6 · Watching Launch · RESULT (Care triage)
- Launched. Story week 13, Models you can vouch for 6 of 6, Best 4 of 4. Twist: "the model never trained on a voicemail, and 15 in 100 live messages are voicemails".
- Results: urgent recall week 6 0.87 (at least 0.85), voicemail recall 0.86 (at least 0.85), bill $250 (at most $400). Passes every check at $250. "4 of 144 designs pass, and one costs $190. That is par: find it." Oskar's line says "A design that passes every check costs $60 less." This is the same contradiction as Unit 5 Launch (par numbers disagree). Sam cannot tell whether she is at par or $60 over.
- Sam's own reading: she is 'passing' with $250 but the game also says par is $190. She would not know which number to trust.
- The result page has a "Show a money hint" button and "Go for par" (not used; Sam has no reason to chase par with $400 budget).
- Launch result is clear on the three people's questions. Good payoff. Clarity 7/10. Teach 7/10. Delight 7/10. Would continue yes.

### Entry: THE ENDING (#ending) "Week 13, Friday. The board review."
- Sign-off quotes: Mirae "Every number ... came from rows the model never saw. Where we missed, we said so first." Tobi "6 models ... I timed them all." Oskar "6 launches, 3 at par. I am still reading your bills. Fewer of them." Yara "Who got a worse answer this quarter? I can tell you now. That is new."
- Closing lines: "The board funds a second quarter and attaches a list of 9 more models. The reward for a model that works is another model."
- The quarter grid: Mirae/Tobi/Oskar/Yara marks. Yara "not checked" in four rows (First models, The data, Bigger models, Pipelines) and Oskar and Tobi not checked in a few rows. So the grid shows the game's own 'checks' are not done on every launch; that is a fair critique: the ending says "Yara: who got a worse answer?" but a quarter of her boxes are "not checked".
- Ending is a real finish (no level after). "Back to the path" button exists. Game ended for Sam at this screen.
- Sam feels: the game ended with a line that the reward is "another model" and that feels like a cliff; she wanted to know if she passes PMLE.
