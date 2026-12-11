# Sam playtest notes, round 2, p3

## Setup

- Earlier attempt on port 5193 was blocked and never played. Per instruction, that attempt is replaced by this run.
- Server: `npx vite --mode pmle --port 5293 --strictPort --bypass-lock`, started from the repo folder by me. Port 5293 is my own server.
- Browser: tab-1 at http://localhost:5293/. localStorage was cleared once on this origin, and the page reloaded before the first screen.
- Usage before the first unit: 5-hour 3%, weekly all-models 80%. Caps are 50% (5-hour) and 90% (weekly all-models).

## Entry 1: landing (signed out)

- Where: landing, before any unit.
- Screen says: "Learn machine learning by building it." Sub-line: "It prepares you for the Google Cloud Professional Machine Learning Engineer exam." One button: "Start playing." Footer: "Progress is kept on this device, and in your account if you sign in." Sign-in button is there; I am not using it.
- What I did: nothing yet. Next I click "Start playing".
- Understood? Yes. Clear enough. I know what the game is for and that it is free to try without signing in.
- Good: one clear action. No quiz, no jargon on this screen.
- Note: the earlier 5193 landing showed 40% practice readiness on every section before any play. This fresh origin does not show that. The earlier reading was likely leftover state, and I will not count it.

## Entry 2: intro, screen 1 of 5 ("This is you.")

- Where: intro, before the tutorial. Progress shows "Screen 1 of 5".
- Screen says: "You have just joined Tycho as its new engineer. Tycho runs an online shop, a delivery service, a bank, clinics and a games studio." Buttons: Next, Skip.
- What I did: clicked "Start playing", then read it.
- Understood? Yes, mostly. I'm a new engineer at a company with five businesses. Sam doesn't yet know why the businesses matter to a machine learning course.
- Unexplained terms so far: none.
- Would-quit? No. Short, plain, and calm.

## Entry 3: intro, screen 2 of 5 ("Tycho has a problem.")

- Where: intro, screen 2 of 5.
- Screen says: "It has 20 years of data on every order, parcel, loan and visit, and it uses almost none of it well. Most calls are still made by gut feeling." Buttons: Next, Back, Skip.
- What I did: clicked Next, then read it.
- Understood? Yes. The story gives a reason for machine learning: data that isn't used well. Sam likes that it's a business problem, not a formula.
- Unexplained terms: none yet. "gut feeling" is plain English.
- Mission clarity: the goal is still hidden. I don't yet know what I have to do.
- Would-quit? No. Still short and readable.

## Entry 4: intro, screen 3 of 5 ("The way out is to learn from that data.")

- Where: intro, screen 3 of 5.
- Screen says: "A computer can study thousands of past cases and find a rule that predicts the next one. That rule is called a model. Your job is to build models Tycho can trust."
- What I did: clicked Next, then read it.
- Understood? Yes, and this is the first real idea. "Model" is defined here as "a rule that predicts the next one." Sam would now explain it to a friend as "a rule learned from past data."
- Unexplained terms: none. "model" was explained on this screen.
- Mission clarity: partly clear. "Build models Tycho can trust" tells me the goal, but "trust" is vague. I don't yet know how trust is measured.
- Would-quit? No. Good pacing, one idea per screen.

## Entry 5: intro, screen 4 of 5 ("What you will do.")

- Where: intro, screen 4 of 5.
- Screen says: "In each level a team asks for something. You find the clue in their request, build the part that answers it, check your work on cases the model never saw, and report back to the team."
- What I did: clicked Next, then read it.
- Understood? Mostly. The loop is clear: request, clue, build, check, report. "cases the model never saw" is not explained. Sam would guess it means data kept back from training. That is a guess, and I can't confirm it.
- Unexplained terms: "cases the model never saw" (logged in unknown-terms.md).
- Mission clarity: good. This is the clearest screen so far because it names the steps.
- Would-quit? No, but I'm wondering when I'll actually see a real request.

## Entry 6: intro, screen 5 of 5 ("You learn as you go.")

- Where: intro, screen 5 of 5.
- Screen says: "There is nothing to know before you start. A short tour comes first. For anyone who has heard of machine learning and wants to know what it really is, starting from zero." Button: "Start the tour". Back is there.
- What I did: clicked Next, then read it.
- Understood? Yes. This matters to Sam most of all: "nothing to know before you start" is exactly what she needs, and it's the first promise the game keeps.
- Unexplained terms: none.
- Good: "starting from zero" is said plainly and explicitly.
- Would-quit? No. Relieved. Next: the tour.

## Entry 7: tutorial, "How a model learns · 1 of 6" ("A gut call")

- Where: tutorial, step 1 of 6.
- Screen says: "Tycho's delivery team wants to warn customers whose parcel will arrive late, before the van leaves. All you have is how far each parcel travels. Make a gut call. It is fine to be wrong: the point is to see how far a guess gets you." Parcel 1 of 6, distance 42 km, question "Will this parcel arrive late?" Buttons: Late, On time. Also "Skip the tour" and a score line "Called right so far: 0 of 0".
- Understood? Yes, the task is simple. Sam is going to guess on a parcel: a 42 km trip. She doesn't know Tycho's routes.
- My move: GUESS. I think 42 km is far enough to be late, so I'll pick "Late". I know this is a guess, not knowledge.
- Good: "It is fine to be wrong" lowers the pressure. Sam is anxious about math, and this removes the freeze.
- Mission clarity: very clear. Warn about late parcels, and one question per parcel.
- Teach before ask: this asks before explaining anything. The game is asking me to make a gut call first, with no data and no term defined yet. That is the "quiz before teach" the brief flags, although the screen frames it as a guess. Logged.
- Unexplained terms: "model" (already explained), "gut call" (plain English).

## Entry 8: tutorial, parcel 1 of 6 answered

- My answer: "Late" (guess). Result: "It arrived late. You called it. Called right so far: 1 of 1." Right, by luck. I had no idea what "late" means in this data, so this did not teach me anything.
- Good: instant, clear feedback. "You called it" is delightful for someone who feels she's guessing. Score line updates. Sam likes that.
- Concern: the game praised a guess as if it were skill. The brief's "learning" question now: did I learn a rule? No. It rewarded a coin flip without showing why.
- Would-quit? No. The reward is nice. I want the next one.

## Entry 9: tutorial, parcel 2 of 6 (8 km)

- Screen says: "Parcel 2 of 6, distance from the depot 8 km, Will this parcel arrive late? Late / On time." Score: 1 of 1.
- My move: GUESS "On time". 8 km feels close, so I think it's on time. Guess.
- Understood? The question is clear. The only data is distance. Sam thinks it is pattern-matching on distance, but she still has no idea what the game expects.
- Unexplained terms: none.
- Would-quit? No, but the repeated guessing with no explanation is starting to feel like a quiz, not a lesson.

## Entry 10: tutorial, parcel 2 answered

- My answer: "On time" (guess). Result: "It arrived on time. You called it. 2 of 2." Right again.
- Honest note: two lucky guesses. Sam now thinks she's good at this, which is the wrong lesson. She has learned nothing about why 8 km is on time.
- Good: the streak feels rewarding and fast. Sam feels competent, which keeps her going. Would-continue: yes.
- Concern: no explanation is given, so the streak looks like skill without knowledge. A later check could expose this.

## Entry 11: tutorial, parcel 3 of 6 (35 km)

- Screen: "Parcel 3 of 6, 35 km, Will this parcel arrive late? Late / On time." Score 2 of 2.
- My move: GUESS "Late". 35 km is further than the 8 km one, so Sam leans late. Guess.
- Understood? Yes, the question is clear, but I still don't know the rule. Sam is now pattern-guessing on distance alone.
- Unexplained terms: none.
- Would-quit? No. Getting bored of guessing, but the feedback keeps me going.

## Entry 12: tutorial, parcel 3 answered

- My answer: "Late" (guess). Result: "It arrived late. You called it. 3 of 3." Right again.
- Sam is now 3 for 3 on guesses with no rule shown. She is starting to feel she's a natural, and that is a warning sign: the game has taught her nothing yet, and a reversal later will feel unfair to her.
- Good: fast loop, one tap, immediate answer. Ideal for a commute.
- Bored? A little. Three identical screens.

## Entry 13: tutorial, parcel 4 of 6 (12 km)

- Screen: "Parcel 4 of 6, 12 km, Will this parcel arrive late?" Score 3 of 3.
- My move: GUESS "On time" (short distance). Guess.
- Understood? The question is clear. I still have no rule and no explanation.
- Unexplained terms: none.
- Would-quit? No.

## Entry 14: tutorial, parcel 4 answered

- My answer: "On time" (guess). Result: "It arrived on time. You called it. 4 of 4." Right again.
- Sam's read: four for four with no rule. She is starting to think the game is easy, which is false. The next one is where it may test her.
- Good: consistent, fair, fast. Feels like a warm-up.

## Entry 15: tutorial, parcel 5 of 6 (47 km)

- Screen: "Parcel 5 of 6, 47 km, Will this parcel arrive late? Late / On time." Score 4 of 4.
- My move: GUESS "Late" (47 km, far). Guess.
- Understood? The question is clear, but I'm still on guesses with no rule.
- Unexplained terms: none.
- Would-quit? No.

## Entry 16: tutorial, parcel 5 answered

- My answer: "Late" (guess). Result: "It arrived late. You called it. 5 of 5." Right again.
- Sam's read: five for five and still no rule shown. Her confidence is built on luck. If the game never explains why, a later failure will feel like a trick.
- Good: the streak and the instant "You called it" are rewarding. It keeps the commute pace.
- Bored? Getting there. Five identical moves.

## Entry 17: tutorial, parcel 6 of 6 (6 km)

- Screen: "Parcel 6 of 6, 6 km, Will this parcel arrive late? Late / On time." Score 5 of 5.
- My move: GUESS "On time" (6 km, closest yet). Guess.
- Understood? The question is clear. I know nothing more about how the answer is reached.
- Unexplained terms: none.
- Would-quit? No.

## Entry 18: tutorial, parcel 6 answered, then the look-back

- My answer: "On time" (guess). Result: "It arrived on time. You called it. 6 of 6." Then a card: "You called 6 of 6 from distance alone. Look back: every late parcel traveled more than 30 km. Nobody told you a rule. You saw parcels with their answers and a pattern started to show: long trips run late." Button: "Write the pattern down".
- THIS is the first teaching moment, and it lands. I now see the rule (over 30 km, late). It came after I'd already answered, which is the right order: I guessed, I saw the answers, and then the game named the pattern.
- Good: "Nobody told you a rule" frames the learning as discovery. Sam likes it.
- Concern (teach before ask): the game told me all 6 guesses were correct from distance alone, which made me feel strong. It did not say a model is a rule learned from many cases, with some noise. The 30 km threshold is clean and fake-simple. Real parcel data would not be this neat, and the card implies it would.
- Would-quit? No. This is the first moment I feel I learned something.

## Entry 19: tutorial, "How a model learns · 2 of 6" ("Your rule")

- Where: tutorial, step 2 of 6. I tapped "Write the pattern down".
- Screen says: "The delivery team asks: give us a rough number. Past what distance would you bet a parcel is late?" Instruction: "Drag the black line to your number. Parcels past it, you call late. Parcels before it, you call on time." Shows 8 past parcels, a dot per parcel (late/on time, called right/wrong), "4 of 8 parcels called right", "Aim for 6", "Your line: late past 44 km." Button: "Hand it to the machine" (grey until a line is set).
- Understood? Yes, the task is clear: move one line so most parcels land on the right side. "Aim for 6" is a clear target.
- Unexplained term: "the machine" in "Hand it to the machine". I don't know what it means. Logged. Also "called right" and "called wrong" appear as legend terms: clear enough.
- Mission clarity: very clear. Good.
- My move: Sam drags the line from 44 km to about 30 km, based on what she saw in step 1. Then she checks the count. I expect to be wrong on the 22 km late parcel.
- Would-quit? No. I like the drag. It is a calm, visual task and is easy to see.

## Entry 20: tutorial, step 2, line moved to 30 km

- Action: dragged the line from 44 km to 30 km. Result: "5 of 8 parcels called right", "Your line: late past 30 km." A new hint appeared: "Try the gap between the near parcels and the far ones."
- Understood? Yes. The hint helps. I can see it's a gap question, but I do not yet know what "the gap" should be tuned to. "Aim for 6" is still the target.
- Good: the live count updates as I drag. Strong feedback loop, and the hint is a gentle nudge.
- Sam's read: she is doing a search by eye, which feels like a game, not a math quiz. Her math anxiety is not triggered.
- Would-quit? No.

## Entry 21: tutorial, step 2, line at 29 km, the model is named

- Action: dragged the line from 30 km to about 29 km. Result: "6 of 8 parcels called right. 6 of 8. You hit the target."
- New explanation on screen: "No single line gets all 8. 2 parcels break the pattern, and real data always has a few odd ones out." Then: "Your line is a model. A rule learned from examples: it takes what you know about a parcel, its distance, and gives an answer, late or on time."
- This is the best teaching moment so far. It defines "model" in a concrete way. Sam can now explain it to a friend: a line, learned from examples, that gives an answer from one input.
- Teach-before-ask: the game let me try the task first, then named the term. That order works. Sam was never asked to define a term before she had seen one.
- Concern: "a rule learned from examples" is a fair definition, but the game has not said that the line I dragged was "learned" by a machine, and that a machine could find it without me. The next screen should show that.
- Unexplained term: "the machine" (in "Hand it to the machine"). It has not been named yet. Logged in unknown-terms.md.
- Would-quit? No. Satisfied, and proud of 6 of 8.

## Entry 22: tutorial, "How a model learns · 3 of 6" ("The machine")

- Screen says: "You checked 8 parcels by hand, using distance alone. The machine can use more than distance. It reads 10,000 past parcels, with their weather and weekday too. On each try it tests a better rule on all 10,000 and keeps the one that gets fewer wrong."
- A table: parcel ID, distance, weather, weekday, late? with a column header "LABEL". Five example rows. Then "Training on the 10,000 past parcels", "Training… try 2 of 6", a small chart of "past parcels it gets wrong" against "tries". Caption: "Up: % of parcels it gets wrong. Across: tries."
- Understood? Mostly. I see the machine is a loop that tries a rule, measures wrong answers, and keeps the better one. That makes "training" feel explained.
- Unexplained terms: "LABEL" (in the table header, not defined yet). Also "training" (only described in plain words, not named as a term). "tries" is plain. Logged in unknown-terms.md.
- Good: the table is concrete. The chart makes a "less wrong" idea visible in a moving line.
- Concern: the chart's axis reads "% of parcels it gets wrong", but the value shown is "54 / 0". I can't tell at a glance whether a lower number is better, though the caption says "wrong", so the reading is "lower is better". Sam would need a moment.
- Would-quit? No. Interested. The table is a moment of "this is real data," which matters for a non-ML player.

## Entry 23: tutorial, step 3 result ("It found a rule")

- Screen says: "It found a rule. Dry days: late past 24 km. Rain: late past 18 km. It gets 9.7% of past parcels wrong, down from 54%. It noticed rain makes parcels late sooner. Your line ignored the weather."
- Then a card "What you just saw": "Each past parcel, with how it really arrived, is an example. Distance, weather and weekday, the columns it reads, are features. The late? column, the answer it learns to give, is the label. The tries that took it from 54% wrong to 9.7% are training." Next: "Pick a rule to ship".
- Understood? Yes, clearly. This is the best part so far. The four terms (example, feature, label, training) are defined in one card, and the table on the screen before gives each one a concrete column to point at.
- Unexplained term resolved: "LABEL" and "training" are now explained. "features" and "example" are explained. Logged in unknown-terms.md as explained later.
- Learning: Sam could now explain to a friend: "The machine tries rules on past examples, keeps the one with fewer wrong answers, and the answer column is the label." She would miss what "wrong" means as a percentage.
- Concern: I was told that my hand line "ignored the weather," which is clear. But the machine's rule has two thresholds, one per weather type. That is the first time a "rule" is split by a second input. I did not get an explanation for why 24 km and 18 km, just the outcome.
- Would-quit? No. I'm glad I'm learning rather than reading. Relieved that the machine explains itself.

## Entry 24: tutorial, "How a model learns · 4 of 6" ("Which rule ships")

- Screen says: "The delivery team starts using one rule on Monday. You have 2 to choose from. An intern wrote a second rule: 3 late zones, fitted around every past parcel. It calls all 8 past parcels right. Your line calls 6." Then a table: both rules on the 8 past parcels. Intern's rule: 8 of 8. My line: 6 of 8. Choice: "Your line" or "The intern's rule". Under it: "There is no penalty either way. You will see Monday's parcels next."
- Understood? The question is clear: which rule do I ship. The numbers favour the intern.
- MY PICK (a guess, logged as one): "The intern's rule, 8 of 8." Sam would pick it: 8 of 8 looks strictly better, and the zones are easy to see. She has no idea a rule fitted to every past parcel might fail on new ones. I did not know that, and the game did not say it yet.
- Unexplained terms: "zones" is plain. Nothing new.
- Teach-before-ask: this is a choice with no lesson first. A new player can't yet judge "fitted around every past parcel." The brief flags this kind of quiz before teaching.
- Would-quit? No. The trap is clever, but I'd like to know why my pick was wrong before anything else.

## Entry 25: tutorial, step 4, selection made

- Action: selected "The intern's rule, 8 of 8 past parcels right". The first tap did not show in the text read, but the screenshot shows it highlighted, so it registered. Note: the highlight is subtle (a thin blue border on the option card).
- Visual polish note: on the chart, the "intern's rule: late inside the dashed zones" label sits on top of the black "your line" marker and its dashed zone border. The two labels crowd each other. Small, but it's the first thing I noticed on a polished screen.
- Table note: the header row reads "4 km on time", "9 km on time" etc. Readable, but the time label and the distance are squeezed together. Fine on screen.
- Would-quit? No.

## Entry 26: tutorial, step 4 result (Monday reveal, overfitting)

- Screen says: "Monday comes. Both rules meet 8 new parcels they have never seen." Result: Your line 5 of 8 on Monday. The intern's rule 3 of 8. Text: "On the past parcels the intern's rule was perfect, 8 of 8. On new parcels it called 3 of 8 right... You shipped the intern's rule, so the delivery team got 5 of 8 parcels wrong on Monday. What counts is how a rule does on parcels it has never seen."
- Then a card "What you just saw": training data; overfitting ("The intern's rule fitted them so tightly it failed on new ones"); holdout rows, also called a test set; prediction. Button: "Continue".
- Understood? Yes, very clearly. The reveal is dramatic: my pick looked great and failed on Monday. I finally get why 8 of 8 is not the goal. That is the most memorable thing so far.
- Learning: Sam could now explain overfitting to a friend: "it memorized the past instead of learning the pattern."
- Concern 1 (wording): "There is no penalty either way" was said before I picked, but after the Monday result, the text says the team "got 5 of 8 parcels wrong." That sounds like a penalty. Mixed message. Sam noticed.
- Concern 2 (new terms in one card): training data, overfitting, holdout, test set, prediction, all in one card. Each is named, but five terms at once is a lot for someone with no ML background. Some are unexplained before this card (the word "holdout" first appears here).
- Would-quit? No. Strong. I'd like this to come sooner, before the choice, so the pick is a real test of my understanding.

## Entry 27: tutorial, "How a model learns · 5 of 6" ("Who you build for")

- Screen says: "You are joining Kepler, a new machine learning team at Tycho. Tycho is 5 businesses, and Kepler builds a model for each. Later levels call them by their short names. Tap each one to meet it." Map: Kepler in the middle with five businesses (Market, Freight, Play, Bank, Care). "0 of 5 met." Button: "Next: your job".
- Understood? Yes, the setup is clear: I'm on a team, there are five businesses, each needs its own model.
- Good: clear framing and a tap-to-meet map. A better fit for Sam than a wall of text. It's a calm, low-stakes way to meet the cast.
- Unexplained: none yet. "Kepler" is the team name.
- Concern: "Later levels call them by their short names" hints at naming but doesn't say which names. Fine for now.
- Would-quit? No. Next: I'll tap each business to meet it.

## Entry 28: tutorial, meeting the businesses (1 of 5: Tycho Market)

- Tapped: Tycho Market, "the online shop". Text: "Every order a customer returns costs it $11. Kepler builds: A model that spots a likely return before the order is packed. You meet it in unit 1, First models, and again in unit 5, Pipelines. Later it is just 'Market'."
- Good: the money figure ($11 per return) gives a concrete stake, and it is the kind of number Sam reads at work. "Spots a likely return" is plain English.
- Good: the note that I'll meet it again in unit 5 tells me how the course is laid out. That's a roadmap, and it's the first hint of "units" as a structure.
- Unexplained: "unit 1, First models" and "unit 5, Pipelines" are named but not yet opened. Fine: they are signposts.
- Would-quit? No. This is the most concrete thing so far.

## Entry 29: tutorial, meeting the businesses (2 of 5: Tycho Freight)

- Tapped: Tycho Freight, "the delivery service". Text: "A notebook claims 99% on late parcels. Nothing scores 99%. Kepler builds: A warning for parcels that will arrive late. You meet it in unit 2, data. Later it is just 'Freight'."
- Good: the joke "Nothing scores 99%" is a hook, and it's the first hint of how to judge a model. Sam likes a plain warning.
- Unexplained term: "99%" on a "notebook" with no definition of what the 99% measures. Sam would ask "99% of what?" That's a score/accuracy idea not yet taught. Logged in unknown-terms.md.
- Polish note: the unit name is lowercase here ("unit 2, data") but capitalised earlier ("unit 1, First models", "unit 5, Pipelines"). Inconsistent naming. Small, but noticed.
- Would-quit? No.

## Entry 30: tutorial, meeting the businesses (3 and 4 of 5: Tycho Play, Tycho Bank)

- Play, "the games studio": "The first quote to train its model cost more than Kepler does in a month. Kepler builds: A model that picks the next level for each player. You meet it in unit 3, Bigger models."
  - Understood: yes. "Next level for each player" is plain. "Train" is familiar from the machine. Sam likes that it's a game, because it's her taste.
  - Unexplained: "quote" to train a model (a cost idea, not yet taught). Plain enough for Sam.
- Bank, "the bank that runs the cards": "A card swipe gives a model 100 milliseconds to answer. Kepler builds: A fraud check at checkout. You meet it in unit 4, Serving."
  - Understood: "fraud check" is plain. "100 milliseconds" is a speed limit, and Sam can picture it. The word "Serving" as a unit name is not explained yet.
  - Unexplained: none new that she can't infer.
- Good: each business has a plain stake and an everyday hook (a game, a card swipe, a parcel, a return). Sam wants this.
- Concern: the unit names (First models, data, Bigger models, Serving, Pipelines) are shown with no sign of what each covers. Sam can't see a map of the course yet.
- Would-quit? No.

## Entry 31: tutorial, meeting the businesses (5 of 5: Tycho Care) and a recall check

- Care, "the clinics": "If its model is wrong for one group of patients, someone gets hurt. Kepler builds: A model that orders the refill and triage queue. You meet it in unit 6, Watching."
  - Understood: yes. The stakes are clear and serious. Sam feels the weight of "someone gets hurt" and appreciates it's stated plainly.
  - Concern: the tone shifts from playful (Play, Market) to grave (Care). That's honest, but it's abrupt. Sam notices.
  - Unexplained: "triage queue" (medical term, plain enough: who's seen first).
- Recall check: "Quick check: a card swipe must get an answer in 100 milliseconds. Whose model is that?" Options: Market, Freight, Play, Bank, Care.
  - My answer: Bank (I read it on the Bank card). Not a guess; a recall.
  - Good: it's a fair check on something shown on screen.
  - Concern: it's a quiz right before the tutorial ends, but it tests a card I read, so this is fine (teach then ask).
- Would-quit? No.
- Bank, "Whose model is that?" is the next tap.
- Result: "Right. Tycho Bank runs the cards, so its fraud check has the tightest clock in the course." Correct on the first try. Sam feels good, but she can also see the check was easy.

## Entry 33: tutorial, "How a model learns · 6 of 6" ("Your job") and the end of the tutorial

- Screen says: "Tycho runs an online shop, a delivery service, clinics, a bank and a games studio. It has 20 years of data and not one prediction model in daily use. Its board has given Kepler, the new machine learning team, 13 weeks to put 6 models live. You are Kepler's engineer." Then: "Your job is to take rules like the one you just built and run them for real. You gather the data, train the model, put it where people use it, and keep an eye on it once it is live."
- Status: "Week 1 of 13. Models live: 0 of 6."
- Units ahead: First models; The data; Bigger models; Serving; Pipelines; Watching. Each has a one-line promise.
- Note on names: "Google renamed Vertex AI to Agent Platform. Older docs and videos use the old name; this game uses the new one." Sam's reaction: this sentence makes her feel uneasy. She'll search for "Vertex AI" later and be confused. A new player has no reason to know the old name, so the note isn't useful to her yet.
- First ticket: "Tycho Market, the online shop, loses money on every order a customer returns. They want to know which orders are likely to be returned, before the warehouse packs them." Button: "Take the first ticket".
- Mission clarity: very clear. Six models live in 13 weeks, with one first ticket.
- Teach-before-ask: the tutorial did teach before the first graded task, which the brief asks for. Good.
- Unexplained terms at the end (logged in unknown-terms.md): SQL, "ready made Google model", "experiments", "splitting", "cleaning", "drift", "unfair results", "retraining", "releases", "pipeline". Several of these are named only in one line each and are not explained. Some (SQL, Vertex AI) will be hard for Sam.
- Tutorial verdict for Sam: she came in not knowing ML and leaves knowing what a model is, what training and overfitting mean, and the stakes. She does not yet know how to do the real work, which is expected. Would-quit? No. Would-continue: yes.

## Entry 34: Unit 1 "First models", Level 1 "Which orders are returned" (opening screen)

- Where: unit 1 "First models", level 1 of 1+. Status bar: "Week 1 of 13 · Models live: 0 of 6."
- Screen says: "Tycho Market, the online shop, pays $11 for every order a customer returns. They want to know which orders are likely to be returned, before the warehouse packs them. Build the first model that predicts this."
- Sidebar "New on this page": BigQuery ("like a spreadsheet the size of a warehouse") and Classification ("like a mail sorter for rows: each one drops into one slot or the other"). Both are defined inline. Good.
- "This level": "Welcome to Kepler... today you decide what kind of model its question needs. One new idea to try."
- Right side: a map "Where this sits at Tycho": Orders table, 40,000 a day; several "Not built yet" boxes; Warehouse "flags before packing". Clear picture of where my model goes.
- Buttons: "Start" and "I know this: test out" (I will not test out; Sam is a beginner). Also "Ask the coach", "Team" (roles: Mirae research scientist watches how often it is right; Tobi product engineer watches speed; Oskar finance partner watches cost; Yara model risk watches harm), "Step 1 of 2: Try it / Done".
- Understood? The mission is clear: make a model that predicts returns. What I'm to do with it is not yet clear. "Build the first model" without a how is a gap for Sam.
- Good: the "Team" panel gives the four ways a model gets judged (right, speed, cost, harm). That's the first time "how a model is judged" shows up, and it's a nice frame for a PM.
- Would-quit? No. Interested. Going to "Start" (not "test out") as Sam.

## Entry 35: Unit 1, Level 1, step 1 of 2 ("Try it"): the order table and the kind-of-model question

- Screen says: "Tycho Market keeps 2 years of orders in BigQuery, shown in the table. A model fills the last column for each new order, so risky ones get checked first. Models answer yes or no, a number (regression), a number over time, or look alike groups. Which kind of model fills in the last column?"
- The table: order ID, price, size, category, past returns, returned? LABEL. Four rows; order 88213 is new and has "?". Under the table: "Each row is one order: its number, price, size and category, how many orders the shopper has returned before, and whether this order was returned... Order 88213 is new. Its returned? column is blank: that is what the model fills in."
- Mini-glossary on the side: Forecast ("like a weather forecast for one number, built from its own past") and Clustering ("like sorting socks into look alike piles, with nobody naming the pairs"). Both are defined in plain words. Good.
- Then a sorting exercise: four questions to match to Forecast, Classification or Clustering. Plus three answer cards A/B/C. Plus "Give me a nudge" and "A guess is fine. Run it."
- Unexplained terms: "regression" (a number) in brackets, no explanation given. "Classification" is defined earlier in unit 1's new-on-page list. "label" is shown in the table header with no definition on this step (it was taught in the tutorial, so it's fair).
- My read: "Which kind of model fills in the last column?" is a question I cannot answer without knowing the difference between yes/no and a number. I know now: yes/no is classification. I'll try.
- Good: the table is concrete and easy to read, and the "?" is a clear picture of what the model must do.
- Concern: this is a quiz before I'm asked to build anything. The four-card sort is a new kind of task, and I'm not told how many cards there are until I scroll.
- Would-quit? No, but I'm slightly anxious. This is the first moment of "I might be wrong."

## Entry 36: Unit 1, Level 1, step 1: the four-card sort and the option pick

- Sort, my picks (all guesses, though I think I know these):
  1. "Which shoppers behave alike? No column says." → Clustering (right by the game's own clue "no column says").
  2. "Will an order be returned: yes or no?" → Classification (yes/no = classification; I'm fairly sure).
  3. "How many returns will come in next week?" → Forecast (a number over time; the Forecast glossary says "one number, built from its own past").
  4. "Which of Market's 4 return reasons will an order have?" → Classification (a category, not a number). I'm a guess here: it has four reasons, so Sam is not sure whether that is still classification.
- Final question "Which kind of model fills in the last column?": I picked option B, "Classify: for each order, predict yes, the customer returns it, or no." Logged as my reasoning: the last column is a yes/no answer per order. Reasonably confident.
- Good: the sort is tactile. Tap a box, watch the card drop in. The count "4 to go" goes down. Calm, quick, a commute-sized task.
- Good: the "Terms: Forecast" tray makes the words clickable.
- Concern: the instruction "Every card has a box. Tap another box on a card to move it. Then pick your move below." reads as if the sort and the final pick are two separate tasks. The A/B/C options look like a second quiz with no link to the four cards.
- Concern: the first tap on "B" did not show as selected in the text read. The screenshot showed it selected (a blue ring). The state shows in the visual only, not in the text. A screen-reader user would have trouble.
- Would-quit? No. Engaged.

## Entry 37: Unit 1, Level 1, "It works" (result of my pick)

- Result: "You picked: B... Your pick, right. It works. It learns yes or no from 2 years of orders. Each new order gets a % chance of being returned: order 88213 has a 41% chance. The warehouse can check the risky orders before it packs them."
- Explanation panel: "Why not 'Forecast how many orders are returned each day': Market asked a yes or no about each order, and 2 years of past orders already hold that answer: that is classification. A forecast is right about the daily total and silent about each order. Clustering is for tables with no answer column at all." That is a clear, concrete reason for each wrong choice. Strong teaching-after-the-action. Sam learns something she can say out loud.
- Good: the "It works... 41% chance" line gives a payoff: a real number on a real order. That's the reward Sam needs.
- Concern (intimidating): the screen shows a line of code, "CREATE MODEL market.returns OPTIONS(model_type='logistic_reg', input_label_cols=['returned'])", in the middle of the screen with no line-by-line explanation. Sam freezes at this. The brief says her formula anxiety is real. I did not read it closely; I skipped it. A non-coder would be stopped here.
- Concern: "A question in SQL: returns per category last year?" appears as a "picture it" example. SQL gets a one-line gloss, which is only partly enough. Logged in unknown-terms.md.
- Concern: the explanation links ("Read Google's page on classification, with pictures", "Watch Google's video") go outside the game. Sam would not follow them mid-commute. Fine as an option, but it breaks flow.
- Would-quit? No. This is the first real "I did a thing and it worked" moment. Pleased.

## Entry 38: Unit 1, Level 1, step 2 of 2 ("Done"): Monday scoring and the check

- Screen: "Monday, 6 am. Monday's orders, scored: 90001 ($129, 47%), 90002 ($22, 2%), 90003 ($64, 11%). Amber: likely to be returned, so worth a check before packing." Then "It works... CREATE MODEL ran for 4 minutes on 2 years of orders, and your model now runs in BigQuery, scoring every new order."
- Built: "A returns model in BigQuery ML: classification, trained on 2 years of orders."
- How we know it works: "On 10,000 past orders it never saw in training, the orders it gave a 50% chance or more were returned 61 times in 100. The rest were returned 3 times in 100." Plain. I follow the 61 and 3 out of 100. I do not know what the words "precision" or "recall" would be, and the game doesn't use them here, which is good for Sam.
- Good: this is the best payoff so far. The chance column is real and Monday's orders are scored. Sam feels she did something real. This is the reward she needs to keep going.
- Concern: "CREATE MODEL ran for 4 minutes" is said as if I ran something. I didn't write any SQL, so I'm unsure what I actually did. Sam is not sure which button did the work.
- Check: "Why was classification the right kind of model... One line, in your own words." Optional text.
- Check: True or False. Three statements:
  - "Finding orders that look alike, with no answer column, is forecasting." Sam's answer: False (the sort card said Clustering, and I know that's the no-answer-column case). Confident.
  - "'Will this order be returned?' is a classification question." Sam's answer: True. Confident.
  - "Predicting what a return will cost is classification." Sam's answer: False. Reasoning: cost is a number, and the game said classification is "yes or no." This is reasoning from on-screen facts, not a fact she was taught about regression. Half-guess.
- Good: the check is short and fair. It tests the sort and the glossary.
- Would-quit? No. Good.

## Entry 39: Unit 1, Level 1, the check result ("All 3 right.") and the teaser

- My answers: S1 False, S2 True, S3 False. Result: "All 3 right."
- Explanation after the answer: "With no answer column, grouping alike rows is clustering. Forecasting predicts a number over time." "A number is regression. Classification picks between answers like yes or no." Then "The idea, said right": classification = yes/no per row; regression = a number; forecasting = a number over time; clustering = no answer column. The term "regression" finally gets defined here, so it's no longer unknown. Good.
- Good: "Why it is false" is given right after each answer. Honest, short, and it explains my half-guess (cost) properly. I'm pleased that I got it right, and I understand why.
- Good: the "Say it at work" quote gives a plain line a PM could repeat in a meeting. Very useful for Sam's career goal.
- Optional one-line answer: I typed "Each order gets a yes or no answer, so it is classification." After Check, my line is not shown back on screen in the text read. The "shown back to you the next time an incident uses this idea" promise is unclear: I don't know whether it saved.
- Teaser: "Next level, Right 96% of the time: 96% right, most returns missed." This is the first time accuracy appears as a number that hides a problem. It links to the 99% claim (Freight notebook). I suspect the game will teach the accuracy trap here. Logged for later.
- Sources (5) panel: more outside links (Google pages, "opens in a new tab"). Sam would not click mid-commute. Not a problem, but noisy.
- Would-quit? No. Good level for Sam so far. Delighted by "All 3 right" and the real payoff. Would-continue: yes.

## Entry 40: Unit 1, Level 2 "Right 96% of the time" (opening screen)

- Where: unit 1 "First models", level 2. "Step 1 of 3: Try it / Find the clue / Done."
- Screen says: "Your returns model is right 96% of the time. Yet it missed 264 of the 400 orders customers returned. How can both be true?"
- The "This level" text explains the setup: the test set (engineers call them the holdout) gave 96% right, but it missed 264 of 400 returns. "Today you work out how a model can score so well and still miss so much."
- New on this page: Threshold ("like a smoke alarm's sensitivity... catches every fire, and your toast too") and Class weights ("like telling a student the rare questions on the test are worth 10 points each"). Both analogies are clear and friendly.
- Sam's read of the numbers: 264 of 400 is two-thirds missed. Sam is fine with that much arithmetic. Her gut: "96% sounds great, but two-thirds of the returns are missed, so 96% is hiding something."
- Good: the question "How can both be true?" is the best hook so far. It's a real puzzle, and Sam wants to solve it.
- Concern: the term "class weights" appears on the opening screen before any "class" has been explained. The analogy helps, but Sam hasn't met "class" yet. Logged.
- Concern: "test set" and "holdout" are reused with a parenthetical. Fine, but it's the third time Sam has met these in the unit.
- Would-quit? No. Interested. Start the level.

## Entry 41: Unit 1, Level 2, step 1 ("Try it"): the confusion table, recall and precision

- Screen says (after Start): "Tycho on Google Cloud. Threshold 50%: the model flags an order when its chance of return is above 50%." A 2x2 table on 10,000 test set orders (400 returns): Really return: 136 caught, 264 missed. Really kept: 87 false positives, 9,513 rightly left.
- Numbers: "Right overall (accuracy) 96.5%", "Model that always says no return 96%", "Returns caught (recall) 34 in 100", target "at least 70", "off target".
- Then the text: "Recall, the share of returns caught, is 34 in 100. Precision, the share of flags that are real, is 61. Accuracy is 96%, as for flagging nothing. A $1 message stops a third of the returns it reaches; a missed return costs $11, so messages pay while precision is above 27." Then the task: "Market wants 70 in 100 caught, and messages that pay. What do you change?"
- Options: a slider for the threshold (10%, 25%, 50% today, 80%), or "Retrain with class weights and keep the threshold at 50%". "A guess is fine."
- ANXIETY POINT (brief: formulas freeze Sam). This screen is the first with a 2x2 table, four named measures (accuracy, recall, precision, threshold) and a dollar break-even. The sentence "messages pay while precision is above 27" is a formula with no working. Sam freezes here. I did not work it out. I'm treating it as a guess-and-watch task, which is what the game invites ("drag the threshold and watch both numbers move").
- Teach-before-ask: the terms appeared in the text right before the quiz (recall, precision, accuracy are defined inline in one sentence each). That's better than the earlier screens. But "precision above 27" is not defined. It's a number Sam can't use.
- Concern: "Recall" and "Precision" each get one line. Sam will confuse them. I'm not sure which is which. Logged.
- Good: the slider gives me something to play with, and two numbers move at once. A PM would like the trade-off.
- Would-quit? Not yet. I'm less calm than before. The dense text and the freeze are the first real risk to Sam staying.

## Entry 42: Unit 1, Level 2, step 1: moving the threshold to 25%

- Action: tried to drag the slider from 50% to 25%. The drag and clicking the "25%" label did nothing visible (the text did not change). A keyboard-style set (the range input) moved it. I did this through the page's range control, not by mouse. Sam would have dragged and failed, then tried again.
- Usability note: a drag on the slider did not register for me. I only got it to move through the underlying range control. A player who drags the thumb and sees nothing will think the game is broken. Logged.
- Result at 25%: "Returns caught (recall) 72 in 100" (target 70, so it's met). "Messages that reach a real return (precision) 31 in 100." Text: "You are on: Lower the threshold to 25%, picked from the curve."
- Sam's reasoning (guess, but grounded): the target is 70 caught; 72 clears it. The break-even was "precision above 27"; 31 is above 27. So "messages pay." Sam trusts the number and doesn't know why 27 is the break-even. She accepts it.
- Good: the two numbers move together and the target is in the same line. Immediately readable. This is the best part of the level.
- Concern: "messages pay while precision is above 27" is a formula with no working. Sam can't check it. Teach-before-ask is missing for this specific break-even.
- Would-quit? No. Relieved the numbers come out right.

## Entry 43: Unit 1, Level 2, result: "You picked: C... It works."

- Result: "Right overall falls to 92.5%. Nobody at Market asked for that number." Good line: the accuracy trap made concrete. I like that the game shows accuracy going DOWN and says it doesn't matter to the business.
- "What your pick did to the data": five test rows, with chance of return and flagged yes/no. Row 90086 at 28% is now flagged and was a real return that 50% missed. Clear.
- Result numbers: at 25%, 288 caught, 641 false alarms, 72 in 100 recall, 31 in 100 precision. I checked the arithmetic: 288/(288+641) is about 31%, and (288+8959)/10,000 is 92.5%. The game's numbers are consistent.
- "It works. Next month, with a 25% threshold... That is enough for the messages to pay for themselves." The pay-off is stated, but the "27" break-even is still not explained. Sam accepts it on trust.
- "Why not 'Retrain with class weights...'": "The threshold, also called the cutoff, is the dial between recall and precision, and the costs pick the setting: a message costs $1, a missed return $11." Good: the cutoff is named and the cost logic is spelled out. A PM would like this.
- Concern: the "Why not" text says "the retrain moved every score and left the threshold where nobody chose it." Hard to parse for a non-ML reader. Logged.
- Concern: the "Read Google's page on recall and precision, with pictures" link again leaves the game.
- Good: option C was correct, and I know why. The explanation is the clearest in the game so far on the trade-off.
- Would-quit? No. Hooked on the trade-off. I want the next level.

## Entry 44: Unit 1, Level 2, step 2 of 3 ("Find the clue")

- Screen says: "THE REQUEST: Tycho Market wants 70 in 100 returns caught. A message costs $1 and stops 33% of the returns it reaches, and each return costs $11. Returns are 4 in 100 orders. The model is 96% right, scored on 10,000 test set orders. THE DECISION: What to change so the model catches enough returns at a fair cost. Which phrases in the request decide this? Tap them. The rest is background. Picture each detail being different. If the answer to the decision would change with it, it decides it."
- A good idea: the "Picture each detail being different" test is a clean way to separate what matters from what doesn't. Sam uses it.
- My taps (Sam's reasoning, not a guess):
  - "70 in 100": decides it. Changing the target would change the threshold. TAPPED.
  - "$1": decides it. A cheaper or dearer message changes the break-even. TAPPED.
  - "4 in 100 orders": decides it. A rarer or more common return changes precision. TAPPED.
  - "96% right": background. If it were 90% right, the threshold choice would not change. Not tapped.
  - "10,000 test set orders": background. The count doesn't change the decision. Not tapped.
- Good: this teaches "what matters vs what's noise" directly, and the accuracy trap is a distractor the game set up on purpose. Sam is going to feel clever if she gets it right.
- Concern: "$11" and "33%" are in the request but are not tappable choices. Sam's first thought: why can't I tap the $11 cost? It matters too. The game's choice list is missing a number that matters. Logged.
- Concern: the phrase "returns caught" and "a fair cost" are abstract. Sam can read them, but this "Find the clue" step is harder than it looks on a commute.
- Would-quit? No. I like the detective framing.

## Entry 45: Unit 1, Level 2, step 2 result ("5 of 5 sorted the same way as the team")

- All five matched the team's sort. Sam is pleased.
- The explanation is the payoff I was waiting for: "Each one that does saves about $3.63 ($11, stopped 33% of the time), so more than 27 in 100 must." So the mysterious "27" from the question screen is now explained as 33% of $11 ≈ $3.63 against a $1 message, which gives a break-even near 27.5%. That is the clearest explanation of a formula so far. Sam can follow the single line "a message saves $3.63 and costs $1."
- "“4 in 100 orders”... So rare that a model saying no return to every order is 96% right. Accuracy cannot judge it; recall and precision can." Good. This is the accuracy trap put in one sentence.
- "“96% right”... This is the trap: the same score as saying no to every order." Clear. Sam will remember this.
- Concern: a few sentences in the text read drop a word ("The must catch at least 7 in 10 returns", "so the catches enough returns", "cannot judge it; and can", "they do not move the"). Likely the missing word is a button (model, threshold, recall, precision) that the text read skips. It reads fine on screen as far as I can tell from the buttons, but a reader might trip. Logged as a possible text-extraction gap; not verified visually.
- Concern: the page offers "Try a similar one" (practice, not scored). I'm skipping it for now and will take practice at the unit check.
- Would-quit? No. Sam feels she understands accuracy vs recall vs precision for the first time. Very satisfied.

## Entry 46: Unit 1, Level 2, step 3 of 3 ("Done"): Tuesday packing and an exam check

- Screen: "Tuesday, 40,000 orders, 1,600 returns." Results: 1,152 caught, 448 missed, 2,564 false positives, 35,836 rightly left. "Saved $4,224 on target. Messages $3,716." Text: "3,716 of 40,000 orders flagged before packing; customers returned 1,152 of them. The messages stopped 384 returns: $4,224 saved for $3,716 in messages."
- Sam's sanity check: 384 returns × $11 = $4,224. OK. The net is $508. The game does not say the net, so Sam does the sum and feels smart. That's a good everyday-number moment (not formula-freezing).
- "How we know it works": "...31 in 100 messages reached a real return, above the 27 in 100 it needs to pay for itself... The same check works for any flag, with any costs: work out what the flags save on the real ones and what they cost on the rest. If they cost more than they save, raise the threshold; if they save more, lowering it can catch more." This is a reusable rule. Sam can carry it to any vendor demo. Very useful for her PM goal.
- Reflection: "The model was right 96% of the time. Why was that not good enough for Market? One line, in your own words." Optional. I'll answer in one line, as Sam would.
- Exam check: "A shop flags orders likely to come back. A missed return costs $11, and a message costs $1. Where does the threshold go?" Four options: leave at 50% (the default); raise until nearly every flag is real; keep 50% and retrain with class weights; below 50%, weighing an $11 miss against a $1 message.
- My answer: "Below 50%, weighing an $11 miss against a $1 message." This is the reasoning the level just taught. Confident.
- Concern: "chosen from ML.ROC_CURVE" appears on the model card. ROC curve is not explained, and Sam won't know it. Logged.
- Concern: option 3 reads "Keep 50% and retrain with class weightsi" (stray letter "i" at the end). A small typo on an exam question. Logged for polish.
- Concern: the exam check is the first place the game uses the word "exam" for a quiz. Sam realises the course is building toward the real exam. That is good, and makes the stakes real.
- Would-quit? No. Good level. Feels like progress.

## Entry 47: Unit 1, Level 2, exam check result ("Right.") and the next level teaser

- Result: "Right." Explanation: "The trap: 50% knows nothing about costs. With misses 11 times dearer than messages, the best threshold is far lower." And "The idea, said right": accuracy hides rare things; count recall and precision; pick the threshold by weighing a miss against a wasted message. Clean, short, memorable. Sam would say this at work.
- "Say it at work" quote from Mirae: "Accuracy hides rare cases. Set the threshold from what a miss and a false alarm each cost." Good, repeatable.
- Concern (again): "Keep 50% and retrain with class weightsi" still has a stray "i" in the option text.
- Teaser: "Next level, Missing at 6: Orders unscored since 6 am." Unit 1 seems to continue.
- Level 2 total: about 40 minutes of real play time for Sam. Good density, but many screens. On a commute it's long for one level.
- Would-quit? No. Good.

## Entry 48: Unit 1, Level 3 "Missing at 6" (incident, opening screen)

- Screen: incident report "market.returns 06:00: Column price_band is not found in the input data. 3,400 orders unscored." "What this means: At 6 this morning the returns model gave no return chance to 3,400 orders, so the warehouse packed them unchecked. The model expected a column called price_band... 'ml.predict' is the step that asks a model for its scores, and 'unscored' means an order got none."
- New on this page: ML.PREDICT ("like handing a stack of forms to an expert who stamps a score on each one") and TRANSFORM clause ("like a recipe card stapled to the model"). Good analogies. The second line in the text read drops a word ("stapled to the so every new order"). Possibly a missing word, same as before.
- "This level": "scored every morning at 6 by a scheduled query, a saved query that runs on a timer." Scheduled query is defined inline. Good.
- Sam's read: a real production problem with a plain story. Better than a quiz. The stakes (warehouse packed unchecked) are clear, and she likes incidents.
- Concern: the level opens with a debugging task before Sam has a feel for the pipeline. The "Where this sits" diagram helps.
- Would-quit? No. Interested. Start.

## Entry 49: Unit 1, Level 3, "Incident" (a new task, not the price_band fault)

- Screen: "Last time you said: 'Each order gets a yes or no answer, so it is classification.'" Sam is delighted: the game quotes my own line back to me. That is the best callback so far. It makes the learning feel personal.
- Ticket: "This is a request, not a fault: Market wants a number for how many winter coats it will sell on each day of the next 8 weeks, so it can order the right stock." Chart: coats sold per day, 3 years, rising every winter and falling every spring.
- Question: "Which model does Market build?" A: ARIMA_PLUS on the daily sales with holidays. B: Linear regression on day of year, price and a holiday flag. C: A boosted tree regressor on last year's sales for the same day.
- New on this page: ARIMA_PLUS, linear regression, boosted tree, decision trees, each with a one-line analogy.
- My answer: A (ARIMA_PLUS). Reasoning: the ticket wants a number over time (a forecast), and the screen earlier said forecasting is "a number over time." ARIMA_PLUS is the forecasting option. Sam is NOT sure: she's met the word only once.
- Honest confidence: "Not sure." I'm logging this as a guess with a reason, not a fact.
- Concern: the question asks me to pick among three names I met for the first time on this screen. The analogy text helps, but the choice is still largely a guess for Sam. Teach-before-ask is weak here: the names were introduced in the same breath as the question.
- Concern: a text glitch on the ticket header: "Raised by The ticket, what the team asked for." Looks like a template issue.
- Would-quit? No. Still interested. The callback did a lot for me.

## Entry 50: Unit 1, Level 3, "Incident" result ("Your pick, right", "Resolved in 0:10")

- Result: right. "A number over time, learned from its own history with seasons and holidays, is a forecast. ARIMA_PLUS finds the yearly pattern and can adjust for the holidays of a region." That is a clear, correct definition of forecast, now connected to the earlier "forecast" card.
- The "Why not the other 2?" text gives a concrete reason for each: linear regression "misses the peak"; the boosted tree copies last year and is off by 160 coats a day when two holidays move. Good, concrete, memorable.
- I marked "Not sure" and got it right. That's a lucky guess with a reason, but the reason was thin. Sam knows the answer now and can say why, but she would not have trusted her own first pick.
- Good: "Resolved in 0:10" is fast. The incident is quicker than the earlier sort.
- Concern: the callback "Last time you said" made me feel that the course remembers me. Keep it.
- Would-quit? No. Would-continue: yes.

## Entry 51: Unit 1, Level 3, step 2 ("Try it"): how do today's orders get the same features?

- Screen: a feature table (price_band "edges at $20 and $50"; returns_scaled "average 1.2 past returns") and a "today 6:00" row where price_band and returns_scaled are missing. Text explains: "Training runs once... Steps in a TRANSFORM clause are saved inside the model with those exact numbers." It gives a concrete example: a cheap morning could set the band edges at $10 and $25, so the same $34 order would land in the wrong band.
- Good: the example makes the problem concrete. Sam can see the "wrong band" story, and that's a real product risk she can explain to an engineer.
- Concern (anxiety): this is the densest screen so far: two feature tables, a SQL-ish query, a red error line, and five terms in the tray (feature, SQL, TRANSFORM clause, CREATE MODEL). Sam's math/formula freeze is triggered by "returns_scaled ... 0.8 above the average", and "the same $34 order would land in the top band". She followed it, but slowly.
- Question: "How do today's orders get the same features?" A: copy the feature SQL into a view that scoring reads too. B: put both steps in a TRANSFORM clause in CREATE MODEL. C: drop the computed columns and train on raw ones.
- My answer: B. Reason from the text: "Steps in a TRANSFORM clause are saved inside the model with those exact numbers." A view would re-run the logic each time, and a retrain could drift. Sam picks B with reasonable confidence.
- Would-quit? Not yet, but I'm tiring. This level is a lot of reading for a commute.
- RESULT: "You picked: B... It works. The steps are saved with the model. ML.PREDICT takes raw orders and applies them itself... 3,400 orders scored by 6:04." Good. The "why not a view" explanation is clear: a view re-computes edges from whatever rows it is given, so today's edges differ from training's.
- Usability: the option tap on the text did nothing; the button wrapper registered. Same pattern as earlier. Sam would tap the text, get nothing, and tap again. Logged.
- Text glitch (again): "a recipe card stapled to the so every new order..." drops the word "model", which is a button in the DOM. Not checked visually.
- Would-quit? No. Clear payoff: the scored orders now show.

## Entry 53: Unit 1, Level 3, step 3 ("Find the clue"): the phrase sort, 3 of 4

- Request: "a returns model cuts price into bands... set by where the training orders fell. Each morning a scheduled query (a saved SQL job...) sends raw orders... The table has 40 columns. The team writes SQL all day (so a view of the band steps is easy...)." Decision: "Where the price bands get worked out."
- I tapped only the band phrase. I marked the scheduled query as background, and the game says it DECIDES it. The game's reason is good: "The job sends orders exactly as the shop recorded them, with no price band. Any step that is not stored with the model is simply missing when the orders are scored." I missed that link. Sam would take the correction and learn from it.
- Correct on 40 columns (background) and the SQL-skill phrase: the game says "could go either way." That's honest, and it teaches that the view is a tempting but non-deciding detail.
- Result: "3 of 4 sorted the same way as the team." Fair. My mistake, now explained.
- Concern: the clue had an "either way" phrase, which Sam can't score cleanly. Fine as teaching, but a little unfair for a beginner.
- Would-quit? No. This is the first time I was wrong and the explanation changed my mind. Good.

## Entry 54: Unit 1, Level 3, "Done": the 6 am run and an exam check

- Result: "Wednesday, 06:00. rows in 3,412, rows scored 3,412, errors 0." "It works. A TRANSFORM clause on the returns model: price bands and scaling travel with it." Clear, satisfying end. The incident is fixed in the story.
- Reflection prompt (optional): "Why did moving the bands and scaling into the TRANSFORM clause fix the 6 am failure?" I skipped it, since the level said it's optional and I'm tired.
- Exam check: "A model bands prices at training. At the 6 am scoring, the same $34 order lands in a different band. What fixes it?" Options: re-work the edges daily (wrong, the edges must stay fixed); move banding into a view (the same trap as before); drop the bands (a loss of information); put the banding in TRANSFORM, which keeps training's edges.
- My answer: "Put the banding in TRANSFORM, which keeps training's edges." Sure.
- Concern: option 4 has a stray "i" ("keeps trainingi's edges"). Same typo as before, now on a second exam check. Logged.
- Concern: "Clue: 3 of 4 right" counter at the bottom. Sam is 3 of 4 on this level. Slightly deflating, but the explanation was fair.
- Would-quit? No. Would-continue: yes. Long unit, but each level ends with a clear result.

## Entry 55: Unit 1, Level 3 exam check ("Right.") and the next teaser

- Result: "Right." The trap line: "Work the edges out again... That is the bug. Edges worked out again move, so the model scores orders in bands it never learned." That's the clearest phrasing of training-serving skew so far. Sam could repeat it.
- "The idea, said right": put both steps in TRANSFORM so the model keeps the exact edges. Also: "Leave out columns that only name a row, like the order id." Useful tip, Sam notes it.
- Concern: option 4 still reads "keeps trainingi's edges". The stray letter is still there.
- "Say it at work": "Put the feature steps in TRANSFORM, so new rows get the same bands training used." Good PM line.
- Teaser: "Next level, Torn seam or wrong size: 8,000 return photos a week, sorted by hand." That's a new topic (images or photo review). Sam wonders if the course moves into a new unit.
- Would-quit? No.

## Entry 56: Unit 1, Level 4 "Torn seam or wrong size" (opening screen)

- Ticket: "Asked: sort the photos of returned items, so refunds go out in a day, not a week." Simple and concrete; Sam likes a clear ask.
- New on this page: Agent Platform ("the workshop where Kepler builds and runs its models") and Prebuilt API ("a suit off the rack, ordered with one call. Ready now, not cut for you."). Good analogies. Sam notices "Agent Platform" is the renamed Vertex AI from the intro; the rename note is now useful, a small win.
- Step 1 of 3: Try it, Find the clue, Done. Status bar: "Story week 2 of 13. Models live: 0 of 6." Still zero models live; Sam wants the number to move.
- Concern: this is a new level type (a prebuilt API, not a model she trains). Sam may wonder whether she's still building a model.
- Would-quit? No. Eager for the first "models live" move.

## Entry 57: Unit 1, Level 4, Try it: the five-card sort and the option pick

- Sort (five cards): "What color is it?" → any photo model knows it (my pick). "Is the seam torn?" → only Market's photos teach it. "Is it marked with the wrong size?" → only Market's. "Is it fine to resell?" → only Market's. "Is it a dress, a shirt or shoes?" → any photo model knows it.
- Sam's reasoning: general things (color, clothing type) are common; Market's own reasons (torn seam, resale rule) need Market's labeled photos. Sam is confident on this. Good teaching through the question wording.
- Concern: the sort's text says "Any photo model knows it" vs "Only Market's photos teach it." Sam had to decode both labels. Fine.
- Option pick: A, "AutoML on Agent Platform, trained on the sorted photos", because nobody at Market writes model code. Confident.
- Would-quit? No. Sort was quick and clear.

## Entry 58: Unit 1, Level 4, result ("Your pick, right", "It works")

- Result: "It trains on 14,000 sorted photos with no model code. 91 in 100 test set photos get the right reason. Staff check only the ones it is unsure of." Clear payoff. "No model code" matched the team's note, and Sam is relieved.
- "Why not the Vision API": "A prebuilt API knows the general world... Market's reasons are its own, and it has thousands of sorted photos for each, which is what AutoML needs. Custom training buys one point for weeks of code." Good, plain, and it gives Sam a decision rule she can say at work.
- Concern: the "Models live" counter did not move. Still 0 of 6 after a working model. Sam expected the counter to rise. Logged: the status bar says "Models live: 0 of 6" at the top after this level. I'm not sure whether a model goes live only in a later step.
- Would-quit? No. Good, and I learned the three build paths (prebuilt, AutoML, custom).

## Entry 59: Unit 1, Level 4, step 2 ("Find the clue"): 5 of 5 right

- Tapped three decisive phrases: Market's own 4 reasons (rules out the prebuilt Vision API), thousands of sorted photos per reason (enough for AutoML), and "writes no model code" (rules out custom training). Left the 8,000-a-week and the storage location as background.
- Result: "5 of 5 sorted the same way as the team." Explanations are clear and each one names the option it rules out. Sam is pleased, and the decision rule ("own labels, enough examples, no code: AutoML") is easy to repeat at work.
- Concern: the phrase sort takes about 15 taps for a single decision. On a commute, that's a lot of tapping for one idea. Not a blocker.
- Would-quit? No.

## Entry 60: Unit 1, Level 4 "Done": True/False check, 3 of 3

- Result: "All 3 right." The "idea, said right": prebuilt API for general labels, AutoML for your own labels with examples, custom training only when neither fits. A clear decision rule.
- Concern: the top bar still says "Models live: 0 of 6" after this level says "What you built is now running on Google Cloud, for real." The counter never moved. Sam can't tell whether a live model counts. This is a real progress-clarity problem.
- Next level teaser: "The assistant: An assistant that invents return rules." Sam is interested.
- Would-quit? No.

## Entry 61: Unit 1, Level 5 "The assistant" (opening screen)

- Ticket from the product engineer (Tobi): "Market's support chat gets 6,000 questions a day. I told them an assistant answers by Friday." Sam, a PM, finds this relatable: a promise made before the work.
- New on this page: Grounding ("like an open book exam. The model looks up today's rules before it answers") and Model Garden ("like a catalog of ready models, side by side"). Analogies are clear. Grounding is a new idea that suits Sam's product interest.
- Step 1 of 4: Incident, Try it, Find the clue, Done.
- Would-quit? No. Relevant and fun.

## Entry 62: Unit 1, Level 5, "Incident" (Bank fraud threshold, a new case)

- Ticket: Oskar (finance) raised "the fraud model blocks cards above its threshold; support and the fraud team disagree about where it sits." Table for one day: 380 frauds caught, 20 missed, 2,000 good swipes blocked, 997,600 good swipes let through. Costs: a good card blocked = $90 support call (and often a lost customer), a missed fraud = $400.
- Sam does the sums: 2,000 blocks × $90 ≈ $180,000; 20 misses × $400 = $8,000. The blocks cost far more than the misses. Clear everyday maths, not a formula freeze.
- Options: A retrain with class weights; B raise the threshold until a block is worth its call; C lower the threshold to catch the last 20 frauds.
- My answer: B. Marked "Sure." The arithmetic backs it, and this one is simple enough for Sam.
- Good: this is the first incident where the cost trade-off is in the story. Sam, as a PM, sees the business case in the numbers.
- Concern: the "Terms: class weights, threshold" tray is good, but the question itself is quick to answer once the math is done. Feels like the game is rewarding a single step.
- RESULT: "Your pick, right. Resolved in 0:09." Explanation: the blocks already cost more than they save; a block pays only above 18 in 100 blocks being real fraud ($90 ÷ ($400 + $90)); today it's 16 in 100. I checked: 380/2,380 = 16%, and 1,700 × $90 = $153,000, 60 × $400 = $24,000. The numbers are consistent. Sam can follow this and say it at work.
- Good: the explanation repeats the Market break-even logic in reverse ("the same dial as Market's, turned the other way"). That's a useful callback that makes the course feel like one idea.
- Concern: "18 in 100" is the rule, and it appears without an explanation of why 18 (the formula is in parentheses). Sam can check it, but it's a formula she'd freeze on alone. Logged.

## Entry 64: Unit 1, Level 5, step 2 ("Try it"): grounded assistant, result "Your pick, right"

- Try-it: a first test of Gemini Flash answered "Yes, within 30 days, if unused" against Market's real rule "14 days, only if the seal is unbroken." Clear wrong-answer demo. Sam sees the hallucination as a product risk.
- Options: A Gemini Flash grounded on the 40 help pages (picked, "Sure"); B Gemini Pro told to answer only with real rules; C supervised tuning on 2,000 past chats.
- Result: "It works. The right page goes in with each question, and the reply comes from it: '14 days, only if the seal is unbroken (page 12).' When a page changes, the next answer changes with it." Sam loves that: a PM would see the update path immediately.
- "Why not the other 2?": B "a bigger model cannot know a page it never sees"; C "tuning teaches a task or a style, not this month's rule, and takes longer than the 4 days". Clear, and the timeline pressure is real.
- Teaching terms defined in plain words: Gemini, grounding, RAG (retrieval augmented generation, defined), supervised tuning, Model Garden.
- Concern: the product engineer's deadline ("4 days") appears only in the explanation, not on the question. Fine.

## Entry 65: Unit 1, Level 5, step 3 ("Find the clue"): 5 of 5 right

- Tapped: its own 40 help pages (needs the pages handed in), change every month (rules out tuning), by Friday (4 days leaves no time to tune). Left the 6,000 questions and the 2,000 chats as background or "could go either way."
- The "2,000 past chats" phrase is honest about its two readings. I like that the game says so.
- Result: 5 of 5. The phrase sort teaches the same decision rule each time (rules that change need a method that reads them at question time).
- Concern: this phrase-sort pattern has now repeated 4 times. Sam can predict the answer shape before she reads. Pattern-fatigue risk.

## Entry 66: Unit 1, Level 5, "Done": result and exam check

- Result: "Friday, 9 am. Grounded reply: 14 days, only if the seal is unbroken. 94 in 100 answers match the help pages, and the March return rule shows up the day it changed." Strong payoff for a PM: the rule change shows up the same day.
- Exam check: "A help assistant must answer from 40 help pages that change every month. It makes up rules. What do you do?" Options: tune on past chats (stale rules inside the model); tell it in the prompt to use only real rules; move to a larger model; ground it on the help pages, read fresh on every answer.
- My answer: option 4 (ground it on the help pages). Same logic as the level. Confident.
- Concern: several options contain a stray "i" ("the modeli", "the prompti", "a larger modeli"). The typo now appears across several exam options. Looks like a template bug, not a one-off.
- Concern: "Clue: 5 of 5 right" shows Sam is doing well. Pleasant, but the level is now easy enough that it doesn't feel like a test.
- Would-quit? No. Strong.

## Entry 67: Unit 1, Level 5, exam check result and level end

- Picked option 4 (ground it on the help pages). Result: "Your pick, right." Trap explained: "Tune it on past chats" freezes rules; grounding reads current pages.
- The "idea, said right" block restates the level's rule in one paragraph: pick a model in Model Garden, try a prompt first, ground when facts are yours and change, tune only for style prompting cannot reach. Clear, and the best single takeaway so far.
- "Checked against" links to Google docs with a "Why click" line. Useful, but it's a lot of links to a non-expert; I did not open them.
- Level ends with "Next level, 4 cents an answer: each answer costs more than it saves." Good hook; the cost framing is the first time Sam sees money as a teaching lever.
- Still open: top bar "Models live 0 of 6" has not moved through all of Unit 1 even though "It works" says the assistant is running for real. Biggest progress-clarity gap.
- Exam-option typo "modeli" / "prompti" appears again. Logged as a template bug.
- Would-quit? No.

## Entry 68: Unit 1, Level 6 "4 cents an answer", step 1 "Incident" (Freight scaling bug)

- Opening: Oskar's cost frame is clear ("4 cents an answer, against 3 cents saved"). Two new terms, Tokens and Global endpoint, are explained in a side box BEFORE the Start button. Good teach-before-ask.
- The Start button sits below the fold in the left column. I had to scroll to find it. Minor, but a first-time player could miss it.
- Incident: Mirae's Freight case reuses "Missing at 6" (scaling). The table makes the bug visible: 12 kg reads 0.4 in training, -0.2 on Monday, 0.9 on Tuesday. Clear and concrete.
- Terms used without a definition on the screen: "scaled", "average", "spread", "mean". The incident defines scaling as distance from average in 5 kg steps. "Spread" and "mean" are not defined.
- Question: "What do you change?" Options: A stop scaling; B scale in a view both paths read; C scale in TRANSFORM with ML.STANDARD_SCALER. Sure/Not sure is asked before the answer is shown.
- My answer: C, marked Not sure. Result: "Your pick, right". Explanation: training stores its mean and spread; TRANSFORM stores statistics and applies them at prediction. "Scaling must use training's numbers forever after" is plain and correct.
- Concern: the "Why not the other 2?" text for option A is garbled: "The is retrained on raw kilos and loses a point of it had." Copy bug.
- Concern: after the answer, nothing shows that I marked Not sure. The Sure/Not sure choice has no visible effect, which weakens its point.
- Clarity: mission is clear. Learning: good, the table does the work.
- Would-quit? No.

## Entry 69: Unit 1, Level 6, step 2 "Try it" (cost levers, sort)

- Screen: a request is 30,000 tokens of help pages (same every time) + 40-token question + 180-token reply. Cost 4.0 cents against a target under 3 cents. "First words after 3.9 s." Clear numbers; the 99% share in the bar is the key point.
- Terms new on this screen, each explained in a side box before the sort: Context caching ("like a regular's usual order"), Batch inference ("like next day laundry"), Provisioned Throughput ("like a gym membership"). The analogies make these easy for Sam.
- Concern: the body text still says "A token is a small piece of text, about 4 characters, and the model bills..." That is clear, but it also appears on the previous screen. Repetition.
- Concern: the sort has three cards and three boxes, and each card names a job. "Market's chat: the same 30,000 tokensi start every question" has the stray "i" again.
- Concern: the list "What cuts the cost of each answer?" and the sort both appear on one screen, plus a "Give me a nudge" button. Two prompts for one decision. Sam is not sure which one to answer.
- Sam's plan: chat (same 30,000 tokens, shopper waiting) = context caching; checkout 300 requests a minute that must never be refused = Provisioned Throughput; tag 20,000 old pages by next week = batch inference.
- Sort mechanics: each card has three chips; a tap moves the card, and the page scrolls after each tap. I needed about 12 actions and several scrolls to finish three cards. Tedious for a commuter. The cards also re-order on screen, so my first click landed correctly but I had to re-screenshot before every next tap.
- Pick: C (context caching) under "What cuts the cost of each answer?", then Run it. I did not use "Give me a nudge".
- Result: "Your pick, right." Cost falls from 4.0 cents to 0.6 cents, first words from 3.9 s to 1.1 s. "99 in 100 tokens of every request are the same pages" is the best line on the screen: one number explains the whole level.
- The "Why not" block explains batch and provisioned briefly and fairly. The "Picture it" block with analogies and "Read Google's page" links repeats every term already shown. Good for re-reading, heavy for Sam.
- Concern: the stray "i" again in the card text ("tokensi"), now on a drag card.
- Would-quit? No, but the sort is the first screen in this game where the mechanic costs more effort than the thinking.

## Entry 70: Unit 1, Level 6, step 3 "Find the clue": 5 of 5 right

- Clue screen: tap the phrases that decide the lever. Sam marked "the same 30,000 tokens" and "wait in the chat". The "right 94 times in 100" tap landed by mistake on my second click (the ref moved); I unmarked it and marked the right phrase. Mechanic is fine, but there is no undo label and the count only shows "N of 5", so a wrong tap is easy to miss. Mine was caught only because I checked the count.
- Result: "5 of 5 sorted the same way as the team." Each phrase gets a short reason. "Someone is waiting for each reply, so a batch that answers within hours is out" is the clearest line.
- "change monthly" is marked "could go either way" and the reasoning given is honest (a monthly rebuild is tiny next to 6,000 questions a day). I like that the game does not force a single answer.
- Concern: "Quality is fine already, so nothing here calls for a bigger It does not pick a lever" has a broken sentence ("a bigger It"). The word "model" is missing and a button ("model") sits inline. Copy bug on the same reason text.
- Offer "Try a similar one" does not count toward score. Clear.
- Would-quit? No.

## Entry 71: Unit 1, Level 6, step 4 "Done" and exam check: 1 of 1 right

- Done screen: "The first full week": 42,000 answers, cost 0.6 cents, week's bill $252. The bill number is the first concrete money payoff Sam has seen. Clear and satisfying. Arithmetic checks out (42,000 x 0.6 cents = $252).
- Optional one-line reflection box offered ("shown back to you the next time an incident uses this idea"). I skipped it. The reward is only described, not shown.
- Exam check: "What cuts the bill most?" Sam picked "Cache the opening". Result: "Your pick, right." The batch trap is explained in one line: shoppers wait.
- Concern: the "idea, said right" paragraph includes "send refusals at peak to the global endpoint unless the data must stay in 1 region." This is muddled: "refusals" is not a term defined earlier, and the earlier global-endpoint side box described it as "whichever office is free" with "no say over which." Sam cannot tell what to do with that sentence.
- Concern: exam options again have "Provisioned Throughputi" and "global endpointi" with the stray "i".
- Level ends with "Next: the launch. Build the whole system from blank." Clear hook.
- Models live still shows 0 of 6 after 6 levels that each say it works "for real." Top-bar progress is not tied to the story. Biggest clarity gap so far.
- Would-quit? No.

## Entry 72: Unit 1 "First models" map (#path) after Level 6

- Map: "Weeks 1 to 2 of 13. Models live: 0 of 6." Six levels listed as Done, then a "Launch: build it all from blank" card (Next up). Then a "Section check: Low code AI" (5 exam questions, optional) and a "Practice check" (15 questions, "never blocks the path").
- The map shows six exam sections, each "Opens after launch N". This is the clearest map yet: Sam can see the structure. Good.
- Concern: "Models live: 0 of 6" is still on the top bar and the map. Six levels said "running on Google Cloud, for real." The counter and the story disagree. I'd call this the top-priority problem for a PM who wants a visible result.
- Concern: "Pause flow in Market returns model: 5 of 5 parts built" and similar buttons. Unexplained label "parts" and "flow" (not yet defined). Noted in unknown-terms.
- Concern: Oskar's line "The model may cost $500 a month" is the first mention of a monthly budget. Clear.
- Sam is not sure what "Launch" asks; the card says "Build it all from blank." She'll open it.
- Would-quit? No. Relief that there is a visible end to Unit 1.

## Entry 73: Unit 1, Launch "Build the whole system, from blank" (model 1 of 6, Tycho Market returns)

- Brief: dense. 40,000 orders a day, 4 in 100 returned at $11 each, a $1 fit check, 2-hour warehouse window, Mirae wants 70 of 100 returns caught and 30 of 100 flags real, Tobi wants the flag before packing, Oskar wants under $500 a month. Five new terms in a side box (linear regression, logistic regression, k-means, boosted tree, ML.ROC_CURVE) before the sheet. Sam can read it but it is a lot at once.
- Sam's concern: the brief says "one fact here changes an answer from the levels", which is a clue, but it is not labelled. Sam is not sure which fact.
- Part 1, "What the model answers": picked Logistic regression ($40). It answers "a chance of return for each order" and fits the flag, and it is cheap. Boosted tree ($120) was the other option. My choice was a guess on cost and simplicity.
- Part 2, "Features": picked "Bands and scaling in a TRANSFORM clause" ($10). This ties to the Freight fix in Level 6 (scaling must travel with the model). The "every column, order and shopper IDs included" option ($0) looked like a trap.
- Part 3, "When the model says yes": picked "Threshold read off ML.ROC_CURVE: catches 72 in 100" ($0). Mirae's 70 floor is met, so the 72 threshold is the clear answer. Option "class weights" ($50) looked like a distractor.
- Part 4, "When new orders are scored": picked "Scheduled scoring every 15 minutes" ($60). 2 am is too late for the 2-hour pack window. One prediction per order ($400) also meets the window but is costly. 15 minutes meets the window cheaply. Monthly bill now $110 of $500.
- Clarity: the four parts map clearly to the brief. "Ready to launch" appears. The mapping of the brief to each part is the best teaching so far, because Sam can check each decision against a stated number.
- Concern: "Monthly bill $110 budget $500" is shown only at the bottom. Sam had to scroll to see it.
- Concern: the "Bills come from the game's price model, scaled for Tycho... the dollar amounts are not quotes" line is honest, but it arrives after the numbers.
- Would-quit? No. This is the first screen where Sam feels she is building something real.

## Entry 74: Unit 1, Launch result: Models live 1 of 6

- Pressed Launch. Top bar moved from "Models live: 0 of 6" to "1 of 6" for the first time in this run. Sam feels the payoff here: the counter finally matches the story.
- Result card: returns caught 72 in 100 (at least 70), flags real 31 in 100 (at least 30), bill $110 a month (at most $500). Each check ties to a number in the brief. "Best: 4 of 4 checks." Very clear.
- Visual: the pipeline strip reads "Every new order is flagged before it is packed." Simple and reassuring for a PM.
- Teaser: "Twist: a model that always says no is 96% right." Sam is curious: she can see why accuracy alone misleads, which is the next lesson.
- Concern: after the 0 to 1 jump, the page offers no obvious "next" button. The only way forward is "Leave the launch". Sam could miss that the map has changed.
- Concern: "Pause flow in Tycho Market's returns model" is a new control, with no explanation of pausing.
- Usage check before Unit 2 (The data): 5-hour 14%, weekly all models 81%. Under both caps (50% and 90%). Continue.
- Would-quit? No. The first real success.

## Entry 75: Unit 2 "The data", Level 1 "99%", incident (Tycho Care forms)

- Left the launch; Unit 2 is open. Map: "On call is quiet... Your next level opens with one of your ideas, back as an incident." Level 1 "99%", Level 2 "Next month is not a random month", Level 3 "6 terabytes" (locked until the level before is done).
- Level 1 opening (Mirae's 99 of 100 vs live 58, "test set" and "notebook" underlined) is a hook, but the Start button leads to a different incident about Tycho Care. The opening question about the notebook is never answered on this level as far as I can see yet. Sam is confused about which story she's in.
- Recap box "Previously at Tycho: Market returns model, as you left it" shows "Threshold 25%, from ML.ROC_CURVE". My launch used "threshold from the curve, catches 72 in 100". The recap contradicts what I built. Copy inconsistency.
- Incident (Tycho Care): 2,000 refill forms a day typed by hand, 3 days backlog. "What reads the forms?" Options: Vision API text detection, AutoML image classification, Document AI Form Parser.
- The incident says it "needs what you learned in 'Torn seam or wrong size'", which was AutoML. The answer is Document AI, a different product that was never taught. The link to the earlier level is weak. Sam did not know Document AI. The side box "Document AI: like a clerk who reads paper forms" saved her.
- My answer: C (Form Parser), marked Not sure. Result: "Your pick, right." Explanation: fields with values; plain text detection gives words with no structure. Clear.
- Sure/Not sure: again no visible trace after the answer.
- Copy glitch: the Level 1 opening question reads "Which of those 2 numbers did the earn?" with the word missing (the notebook button is separate).
- Would-quit? No. Good analogy-led teaching; the mismatched prerequisite is the weak spot.

## Entry 76: Unit 2, Level 1 "99%", step 2 "Try it" (leakage sort + fix)

- Screen: parcels table with label "late?", one parcel at 8 am with "not yet" for hours in transit. Test 99 of 100 vs live 58 of 100, "41 below test set". The gap is shown as a number first. Clear.
- Sort: five cards (depot, km, pickup hour, delivery scan time, hours in transit) into "Known at 8 am" or "Only known after delivery". The sort is the leakage lesson, and the card names map cleanly. About 15 taps and several scrolls, because the cards sit above the fold and the page jumps after each tap. The sort is the most tiring interaction so far.
- Question: "What do you change?" Options A (split by date), B (drop the two after-delivery columns), C (weight late parcels). Sam picked B. Result: "Your pick, right". 
- The "why not A" line is the best teaching on the level: "A time split makes the test fairer but keeps the column, so the test set score still lies." Sam now understands leakage.
- Result: test 81, live 79, "close to test set" "on target". The before/after table shows the two columns removed. Clear and satisfying.
- Concern: "What the model leans on" lists "weather at pickup 29%", but there is no weather column in any table shown on this level. Sam can't see where weather came from. Data inconsistency.
- Concern: the test-set number dropped from 99 to 81. The page does not say why a lower number is better, beyond "the two numbers agree". Sam gets it, but a non-expert might read 81 as a worse model. Consider a sentence.
- Sure/Not sure is not offered on this step (only on incidents). Fine.
- Would-quit? No. This is the best lesson in the game so far for a PM.

## Entry 77: Unit 2, Level 1, step 3 "Find the clue": 5 of 5 right

- Marked "at the 8 am pickup" and "hours in transit" as deciding. Result 5 of 5. Explanations are the best of the game: "The warning has to go out at pickup, so the model may only learn from facts that exist at pickup."
- Good nuance: "99 of 100 caught" is marked "could go either way", with the warning-sign reading: "no honest model scores this well on a hard problem, which hints that some column already knew the answer." That line taught Sam how to read a too-good score. Strong.
- Copy glitches: "so it tells the the answer before the answer exists.." (double "the" and double period), and "the may only learn" (the word "model" is missing; a button "model" sits inline). Same bug as Level 6.
- Would-quit? No. Delight moment: Sam now sees why 99 was suspicious.

## Entry 78: Unit 2, Level 1, Done and true/false: 3 of 3 right

- Done: "Test set 81, live 79. 2 numbers that agree." The result is satisfying and easy to read.
- New "weather" column appears in the Done table for the first time (it was named in the "leans on" list on the previous step but never shown). Sam noticed this. Small inconsistency.
- Optional one-line box offered. Skipped.
- True/false: F, F, T. All 3 right. Each false answer has a short reason. Clear.
- Copy glitches again: "A column filled in after the like delivery time, is safe to train on." (stray "like"); "A should train only on what is known..." (missing "model").
- Teaser for Level 2: "Test set 84, live 71." Sam can tell the next level is about time, not leakage, because the title says so ("Next month is not a random month").
- Would-quit? No.

## Entry 80: Unit 2, Level 2, step 2 "Find the clue": 4 of 5 right

- Marked "storms last for days" and "will score next month's parcels" as deciding. Left "changed when 2 depots opened in July" as background. The game counts the depot phrase as deciding. My miss: I read it as a detail about the data, not about the split. "You said background." is shown plainly, which is honest feedback.
- The explanations are clear: the pattern moves over time (depots), neighboring days look alike (storms), the test should match the newest weeks (next month).
- Copy glitches: "the will face" (missing "model"), "which is a reason for so it does not choose" (missing words). "Late parcels are rare, which is a reason for class weights" is a good note.
- Concern: 4 of 5 with the one miss on the phrase that matters most for Freight's depots. Sam would have accepted the result without seeing why, if the reason were not on screen.
- Would-quit? No.

## Entry 82: Unit 2, Level 3 "6 terabytes": incident (Tycho Play voice), Sure, right

- Level 3 opening: MemoryError on a 6 TB scan log; "pandas" and "kernel" explained right on the incident card ("What this means") and in side boxes (pandas, SQL in BigQuery). Clear.
- Incident (Play, reply voice): "needs what you learned in The assistant" (matches Unit 1 Level 5). Options: A supervised tuning on 1,500 example replies; B ground on the style guide; C Gemini Pro. Sam picked A, marked Sure. Result: "Your pick, right" with the reason "prompts already failed, and there are labeled examples". Good reasoning.
- Copy glitches: "The tuned writes in Play's voice" (missing "model"), "was right for Market's.." (double period).
- The Sure/Not sure choice was recorded this time as Sure, but the page still shows nothing about it after the answer. The label has no payoff.
- Would-quit? No.

## Entry 83: Unit 2, Level 3, step 2 "Try it" (where each job runs), right

- Screen: notebook log, MemoryError at 41 million of 9.8 billion rows, 6 TB log, 52 GB notebook memory. Clear and visual. Two side boxes (Dataflow, Spark) and five words underlined. Good.
- Sort: four cards (plot km with pandas; join depots with SQL; count scans per parcel with SQL; flag missed scans within a minute with Dataflow). Each card names its job clearly. Sort took about 12 actions with scrolling.
- Decision: C (SQL in BigQuery nightly features table). Result: "Your pick, right": 4 min run, $13 nightly, 300 MB features table that fits in the notebook. The "Why not Dataflow" line is the clearest tool comparison so far: "Dataflow is the tool for streams or for work SQL cannot express."
- Sam's concern: the sort mixes "streaming" and "nightly" in a way she can follow only because the card says "as scans stream in" and "every night". A non-engineer may not spot that.
- Copy glitch: "BigQueryi" (stray "i") on two cards. Same bug.
- Would-quit? No. Good value, though long for one screen.

## Entry 84: Unit 2, Level 3, step 3 "Find the clue": 5 of 5 right (with my own mis-tap)

- My mistake: on the first pass I tapped "likes Python" instead of "once a night" (I used a ref from the wrong line). The page showed "3 of 5" with Python marked. I unmarked it and marked "once a night". The final set was: 6 TB, in BigQuery, once a night. Result 5 of 5.
- The explanations are strong: "This is far more than any notebook can hold". "The data already lives in BigQuery, so SQL there can build the features without moving anything." The "could go either way" lines for "grow 200 GB" and "likes Python" are honest and fair.
- Key point for the report: the phrase counter shows "N of 5" but not which phrase is marked as wrong. A careless tap like mine looks identical to a right one until the count is read. Sam was lucky she checked the count.
- Would-quit? No.

## Entry 85: Unit 2, Level 3, Done and exam check: right

- Done: nightly SQL "02:00 start, 02:04 done", 6.1 TB, 2 million rows, $13 nightly bill. "The notebook reads 300 MB and never restarts." A real before/after that Sam can picture. Good closure for a non-engineer.
- Exam check: "A 6 TB scan log sits in BigQuery and grows every month... What do they use?" Sam picked "SQL in BigQuery, where the 6 TB already sits." Result: "Your pick, right". The "idea, said right" paragraph sums up the four tools in one place, the best summary of the four tools so far.
- Copy glitches: the exam options have a stray "i" on almost every term ("pandasi in a notebooki", "SQLi in BigQueryi"). Visible across the whole check. Clear bug.
- Teaser: "Next level, Names in the table: Driver names in the training data." A privacy-flavoured level is next.
- Would-quit? No.

## Entry 81: Unit 2, Level 2, Done and exam check: right

- Done: October test 79, live November 78. Confusion table for November: 156 caught, 44 missed, 230 false alarms, 2,070 rightly left. Sam can read it, but "false alarms" in the cell is not explained as a term (it's a plain label, so I could follow it). Good.
- Mirae's line: "The test looked like the future because it was the future." Quotable.
- Optional one-line reflection offered. Skipped.
- Exam check: "A late parcel model scored 84 on a random split, then 71 on the month after. What do you change first?" Sam picked "Split by date: test on the newest month". Result: "Your pick, right." The trap explanation for upsampling is clear.
- Copy glitch in exam options: "Add class weightsi so the modeli learns rare late parcels" (stray "i" again) and "Add so the learns" in the radio text (words missing).
- Level 2 total: 2 right checks, 1 miss on the depot phrase.
- Would-quit? No.

## Entry 79: Unit 2, Level 2 "Next month is not a random month", step 2 "Try it" (split by date)

- Opening: "The ticket" box mentions the notebook but the word "notebook" is a link and the sentence reads "The was tested on days picked at random" (missing word). Copy glitch.
- Random split table with "storm" and "Harbor (new)" depots. Test 84, live 71, "13 below test set". Clear, the gap is shown as a number.
- The question offers three options: A class weights, B drop weather, C split by date (Jan-Aug train, Sep validation, Oct test). Sam picked C. Good: the gap is about time, which the level title already hinted at.
- Result: "Your pick, right." Oct test 79, live 78. The before/after table is clean.
- Explanation of why not A is sharp: "Class weights help catch a rare outcome but cannot close a gap the split created."
- Copy glitch: "time splitSorted by date" (missing space).
- Validation set was explained in the side box before the question as "a practice exam". Taught before asked. Good.
- Would-quit? No.
- Would-quit? No.

## Entry 86: Unit 2, Level 4 "Names in the table", incident (Market review summaries), Sure, right

- Opening: Yara (model risk) asks who will open a table with driver names and phones. A privacy question, clearly framed. Side box explains "policy tags" (a locked drawer) before the Start button.
- Teaser recap mentions "8 am warnings start Monday." Good continuity.
- Incident (Market, Oskar): 50,000 reviews a night, $60 live, wants under $40, report due 2 days later. Options: live calls to Flash Lite, cache instructions, batch inference at 10 pm. Sam picked C (batch), marked Sure. Result: "Your pick, right"; "nobody waits on a reply" is the right reason.
- Copy issues: "The instructions are 200 too short to cache" (odd: no unit). The option A reason "Cheaper, and the summaries lose the detail" sits under the live-calls option, which is correct, but the cache option's reason reads like a sentence about a different thing.
- Would-quit? No.

## Entry 87: Unit 2, Level 4, step 2 "Try it" (privacy root cause + move), right

- Screen: training table with driver names, phones, driver id. Tiles: 7 people can read it, 1 agency contractor. Strong visual.
- Two-part step: tap the root problem (three choices; Sam ticked "names and phones sit in a training table whose model never uses them"), then pick a move. Sam picked A (Sensitive Data Protection: drop names and phones, tokenize driver id). Result: "Your pick, right".
- The sharpest line of this level: "Policy tags only decide who reads a column that is still there."
- Result: de-identified table, names gone, token joins still work, test 81 and live 80. Sam can follow it.
- Concern: "Names dropped, ages banded" in the "Picture it" box, but the table has no age column. Tiny inconsistency.
- Concern: the two-part step (root, then move) is not signposted before the first tap. Once the root is ticked, the page says "Now pick the move below."
- Would-quit? No.

## Entry 88: Unit 2, Level 4, step 3 "Find the clue": 5 of 5 right

- Marked "driver names and phones", "join shifts on driver id", and "An agency contractor" as deciding. Result 5 of 5.
- The "join shifts on driver id" line is the subtle one: "could go either way... a reason to swap it for a token that joins the same way." The game does not pretend there is one answer. Sam likes this.
- "An agency contractor" line: "access rules alone are not enough and the personal data should be out of it." Clear reason for removing data rather than only locking it.
- "Stored in 1 region" and "41,000 rows" correctly background. Sam was not tempted by either.
- Copy glitch: the "join shifts" explanation is cut ("The r."), and the first clue line "The never uses names" is missing "model".
- Would-quit? No.

## Entry 89: Unit 2, Level 4, Done and true/false: 3 of 3 right

- Done: "The contractor's first day." Names in training: 0. Yara: "The agency contractor opens the table... No driver has a name in it, and shifts still join." Satisfying, and the names count is a clear success number.
- Optional reflection box offered. Skipped.
- True/false: F (same driver, same token), T (access rule leaves names), F (encryption does not stop allowed readers). All 3 right, each with a short reason.
- "The idea, said right" adds a useful point Sam did not know: band a value (age 30 to 39), not an exact value. It also states plainly "Access rules only control who can open a table; the people are still in it." Strong idea paragraph.
- Teaser for Level 5: "1 login, 5 people: a shared login and a weekend bill." Sam guesses it is about shared accounts and cost.
- Would-quit? No.

## Entry 91: Unit 2, Level 5, step 2 "Try it" (where the team works from Monday), slider, right

- Screen: five people, one login, public IP, $310 weekend, "Who ran it? jupyter (shared)". Tiles all red. Clear problem statement.
- Slider with three positions: "You, 1 shared", "You, 1 each", "Google". Table updates as the slider moves (machines to manage, log names who ran a cell, notebooks shared, own container image). This is the best interactive table in the game: Sam could compare options without reading a paragraph.
- Sam dragged to Google and pressed Run it. Result: "Your pick, right." Colab Enterprise: notebooks shared through IAM, idle runtimes shut down; weekend bill $0; machines to manage 0. "Each person's code runs with their own access, so the log names who ran what."
- The "why not" for Workbench is fair: "Workbench is the pick when control matters more than sharing."
- Copy glitches: the result line reads "You picked: B." Letter labels on the options (A Workbench, B Colab, C CMEK) do not match the slider position names, so "B" is a surprise for a player who thought of the slider as the pick.
- Concern: the table shows "Own container image: No" for Google. The game does not say whether that matters for the team. Sam would want a sentence on that trade-off.
- Would-quit? No. This is the first level where Sam felt the trade-offs were the point.

## Entry 92: Unit 2, Level 5, Done and exam check: right

- Done: "Monday morning." People sharing 5, weekend bill $0, runs with a name 100%. Three numbers, all green. Clear success.
- Optional reflection box offered. Skipped.
- Exam check: 5 analysts, 1 login, email notebooks. Sam picked "Colab Enterprise, with notebooks shared through IAM". Result: "Your pick, right." The trap line about Workbench ("5 machines to run, and they want none") is clear.
- Interaction glitch: my first click on the option text did nothing and the Check button stayed disabled. The radio itself was needed. Sam had to find the radio control. A first-time player would likely think the button is broken.
- Copy glitches: "One Workbenchi instance", "Colab Enterprisei," (stray "i").
- Teaser: "Next level, Run 23: A best model nobody can rebuild." Sam reads it as a reproducibility lesson.
- Would-quit? No.

## Entry 93: Unit 2, Level 6 "Run 23", incident (Bank fraud, 99.9% accuracy, caught 0 of 100), Sure, right

- Level 6 opens with a 2x2 grid: 100,000 test swipes, 0 caught, 100 missed, 99,900 rightly left. Sam understood the problem in seconds: "right 99.9%" while catching nothing. Strong teach through a concrete table.
- Incident needs "Next month is not a random month" (Level 2). Good continuity.
- New term "false positive" introduced with "smoke alarm going off for toast". Memorable.
- Options: A more years of swipes (wrong), B split by date (wrong, Sam considered it), C weight the rare class or upsample (right). Sam picked C, marked Sure. Result: "Your pick, right". Caught 81, 1 false positive in 200.
- Result explanation is clear: "With 1 in 1,000, saying never is 99.9% right." Best explanation of the accuracy trap so far.
- New terms in the result: "Class weights", "upsampling", "false positive". Class weights and upsampling are named but only half-explained ("upsampling repeats rare rows in training"). Sam had no idea what "upsample" meant before choosing C; she guessed from "weight the rare class up". The incident asked the user to choose between phrases she did not yet understand. Teach-before-ask: partial.
- Copy glitch in the incident text: "on the it .." (truncated). In the result: "An honest test of a that still says genuine" (missing word).
- Would-quit? No.

## Entry 94: Unit 2, Level 6, step 2 "Try it" (sort 4 cards into 3 tools, then a move), right

- Screen: "What is known about the best run" table with "?" in weeks, settings, notebook version. Good visual of the gap.
- Sort step: three cards (auditor, retrain every Sunday, compare 40 tries) into Experiments, ML Metadata, Agent Platform Pipelines. Sam placed auditor in ML Metadata, retrain in Pipelines, compare in Experiments. Each placement took one tap, and the counter ("3 to go", "2 to go", "1 to go") worked well.
- Then Sam picked A (log each run's data range, settings and scores to Experiments) and Run it. Result: "Your pick, right". The run table fills in: run-23 Jan to Aug, depth 6, weights yes, caught 83.
- Strongest line: "Experiments does that with a line or 2 of logging. A pipeline is for repeating a run you already chose, and lineage is only there if something recorded it." This gives Sam a real working distinction between the three tools.
- Problem: the instruction "Tap the box each card belongs in" changes to "Every card has a box. Tap another box on a card to move it. Then pick your move below." mid-step. The second part (choose the move A, B or C) is not signposted; it appeared only after the cards were sorted.
- Terms here not explained until this screen: "ML Metadata" and "Agent Platform Pipelines" were in the "New on this page" box before this step, but "Experiments" appears first in the pill row with no definition on this step; the "Terms" line lists six terms at once (Experiments, notebook, Agent Platform Pipelines, pipeline, model, lineage, ML Metadata). Heavy.
- Would-quit? No.

## Entry 95: Unit 2, Level 6, step 3 "Find the clue": 5 of 5 right (after I tapped three)

- Marked "6 runs a day", "weeks of data and settings", and "compare every run's settings and score". Check: 5 of 5 sorted the same way as the team.
- The feedback is the best of this level: "Could go either way" for the first two, with a reason for each. Sam learned that the two "could go either way" lines are the tricky ones, not the wrong ones.
- The "Decides it" line for compare is clear: "Seeing runs side by side with their settings and scores is what Experiments is for."
- Sam's first guess ("6 runs a day") was not clearly wrong, but the game still marked it only partly. "Could go either way" is a fair label. Sam liked that the game did not punish reasonable guesses.
- Copy glitches: "instead of building a for every ide." (missing "pipeline" and a letter), "Runs from any kind of can be logged" (missing "model").
- Would-quit? No.

## Entry 96: Unit 2, Level 6, Done and exam check: right

- Done: "Run 23, again." Rerun from logged weeks and settings gives 83 of 100, the same. Strong proof for the lesson. Sam felt the rerun was the real payoff.
- Optional reflection offered; skipped.
- Exam check: "Log every run in Experiments" right. Trap line about lineage is clear. Copy glitches: "Turn the notebooki into a pipelinei", "Read the best modeli's lineagei in ML Metadatai" (stray "i" again).
- Idea box cites "run 4 used 3 months of parcels and caught 71%" which was never shown on any screen. Small reference to hidden data.
- Teaser: "Next: the launch. Build the whole system from blank." Sam is ready for it.
- Would-quit? No.

## Entry 97b: Unit 2, Launch 2 result and mid-month event (weather sensors blank at 3 depots)

- Result: caught 78 of 100 on October (156 caught, 44 missed, 230 false positives), bill $650, "Best: 4 of 4 checks". Clear scoreboard with targets ("at least 75", "at most $1,200").
- Par explained: "9 of 192 designs pass every check, and none costs less." Sam did not know what "par" meant at first; the text explains it inline ("par: the best buy of those"). Good.
- Mid-month event: lightning takes out weather sensors; caught drops to 74 (fails Mirae's 75). Offered: swap one part for $200 once, or keep the build and take the loss. Sam chose "Keep my build, take the loss" (no cost). The result: "2 of 4 checks for the rest of the month. This month: $650."
- Weak point: the event's "swap one part" option gives no hint which part would fix a blank weather column. Sam did not know whether the swap would help. Teach-before-ask missing for this choice. Also, the "par costs $800" in the event view versus "$650" in the main launch view is confusing: Sam could not tell whether the event changed the par.
- The all-192-designs dot chart is dense. Sam did not read it. Fine as an optional extra, but it is a wall of data for a newcomer.
- Copy glitches: "Honest score,enough caught" (missing space), "Flattered by a leakor a random split" (missing space), "not scored" for Oskar (ok).
- Would-quit? Mildly. The event is a fair test, but the swap decision asked for knowledge she did not have.

## Entry 98: Unit 3 "Bigger models", Level 1 "The right kind of model", opening

- Usage check before the unit (5-hour 24%, weekly all models 82%): under both caps (50% and 90%). Continue.
- Path: the Unit 3 tab shows "Bigger models: scaling prototypes" with three levels; only Level 1 is open, Levels 2 and 3 say "Opens after the level before". Clear progression.
- Opening ticket: "which players will stop playing next week? Play wants names, not a chart." Good, concrete.
- Recap is long and dense: five lines of Freight state ("Scan log, 6 TB in BigQuery, Nightly SQL, features by parcel...") rendered as a tiny map. Sam skims it. It is a good recap but heavy for a 2-line context.
- "New on this page" box introduces Deep network ("like a stack of filters") and ARIMA_PLUS ("like a weather forecast for one number") before any task. Teach-before-ask: strong, but two new names with no link to the incident yet.
- Would-quit? No.

## Entry 99: Unit 3, Level 1, incident (Freight van minutes-behind-plan feature), Not sure, right

- Incident: 3,000 vans, a ping every 10 s, feature must be fresh within 1 minute. Three options: Spark batch each minute (A), streaming Dataflow per parcel (B), BigQuery scheduled query every 15 minutes (C).
- Sam knew "6 terabytes" (Unit 2) but not "Streaming", "Dataflow" as a concept here. She picked B and marked "Not sure" (honest). Result: "Your pick, right". The rule "fresh within 1 minute" decides it. Clear.
- Teaching issue: the phrase "fresh within 1 minute" is the whole answer, and the game explains it in the card. Good.
- "Why not" for C is useful ("each run has to start... before the next is due"). Good.
- Copy glitches: the incident label reads "Raised by The ticket, what the team asked for" (the card title in the wrong slot). The "Terms" line lists Managed Service for Apache Spark, Streaming, Dataflow, BigQuery, but the "New on this page" box only defines Streaming.
- Result says "Workers scale with the morning rush." Sam can follow. "Sure/Not sure" still no visible payoff: she marked Not sure and the result never mentions it.
- Would-quit? No.

## Entry 100: Unit 3, Level 1, step 2 "Try it" (sort 4 questions to 3 models, then choose the first to train), right

- Four cards: crashed-game screenshots, back next week from 40 columns, stop next week from weekly totals, logins per day next month. Sam put screenshots in Deep network, back-next-week in Boosted trees, the two time-series questions in ARIMA_PLUS.
- Sam felt the screenshot card was a fair "deep network" case (images), but the card "Which screenshots show a crashed game?" is off-topic for Play's churn table. It reads like a trick; it is a fair teaching example of when a deep network fits, but it is not a player question.
- Move choice: B (boosted trees in BigQuery ML, one CREATE MODEL) over A (ARIMA_PLUS) and C (deep network). Right. Result: test AUC 0.86, build 18 min, "analysts can change it: yes".
- The result's "why not" for the deep network is strong: "A deep network earns its extra code on images, text or very wide data, and here it scores no better."
- The game does not react to the card sort itself: the result only says "Your pick, right" for the move; it never says whether the screenshot card or the time-series cards were in the right boxes. Sam thinks this is a gap: the sort is graded silently.
- Terms: "AUC" appeared in the brief ("judge models by AUC, how well they rank leavers above stayers") with no explanation at that point; the rank definition is given only later. Logged in unknown-terms.
- Copy glitches: "Boosted trees in BigQuery ML, one CREATE MODEL statement" displayed as "Option B" fine; "the an..." truncated in the status line.
- Would-quit? No.

## Entry 101: Unit 3, Level 1, step 3 "Find the clue": 5 of 5 right

- Marked "which players (one answer for each player)", "yes or no (label)", and "write SQL every day" as deciding. Check: 5 of 5 sorted the same way.
- Strong explanation of "forecast is out": "A time series gives one total per day, so ARIMA_PLUS is out." Clear.
- "Write SQL every day" was tagged "could go either way". Sam liked that.
- INCONSISTENCY: this clue says "18 million rows" and "60 columns", but the Try it table said "2.0 M" rows and "40 columns" a minute earlier. Sam noticed. A careful reader loses trust here.
- Copy glitches: "the cannot be a A time series gives one total per day..", "classification on a table. That is the home ground of so it points to ...", "A team can keep and rerun a that lives in", "A long history does not turn this into a The question" (all missing words).
- Would-quit? No.

## Entry 102: Unit 3, Level 1, Done and true/false: 3 of 3 right

- Done: "Monday, a week it never saw." 410,000 players, AUC 0.86 on last week, 31,000 flagged. Play sends each a free level. Sam likes that the result is a business action.
- Optional reflection skipped.
- True/false: F (ARIMA_PLUS forecasts one number), F (deep network not first for a 40-column table), T (boosted trees usually do best on ordinary tables). All 3 right with reasons.
- "The idea, said right" gives a 5-way map (table: boosted trees; one number over time: ARIMA_PLUS; images/text: deep network; language: Gemini; readable weights: linear). Very useful one-glance summary.
- Concern: the "Checked against" line mentions AutoML and linear regression; fine.
- Level 1 has a 4-step shape (incident, try it, clue, done) and felt tight and fair. Best level of Unit 3 so far.
- Would-quit? No.

## Entry 103: Unit 3, Level 2 "2 curves", incident (Freight: find personal data in 400 tables), Sure, right

- Level 2 opens with "Training AUC 0.97, test set 0.79. Where does a gap of 0.18 come from?" Good hook. Then the recap teaser: a harder model that picks the next level, looks great on training rows, worse on new rows.
- New-on-page teaching before Start: "Epoch" (one full read of the textbook) and "Training and validation loss" (homework vs fresh questions). Analogies land, but two more terms before the task.
- Incident is off-topic from the level's own question (overfitting, 0.97 vs 0.79). The incident asks about discovering personal data in 400 tables and needs "Names in the table" (Unit 2 L4). Sam felt a jump in topic. The level title "2 curves" and incident "400 tables" are unrelated until the Try it step.
- Yara "raised a case at Freight" while this unit is set at Play. Small inconsistency.
- Options: A encrypt all 400 (wrong), B Sensitive Data Protection discovery (right), C policy tags on guessed columns (wrong). Sam chose B, Sure. Result: "Your pick, right". Clear reason: "You cannot protect what you have not found."
- Result numbers: "37 tables hold phone numbers, 4 hold card numbers", but the discovery table shows only two rows (care.visits, bank.swipes). Mismatch Sam saw.
- Would-quit? No.

## Entry 104: Unit 3, Level 2, step 2 "Try it" (draw the validation curve, then move), right

- Chart "Loss by epoch" 4 to 40: training falls, validation tracks then flattens. Prompt: "Training loss kept falling to epoch 40. Drag where validation loss went after epoch 12." Sam found the chart below the fold (needed a scroll); the first view showed only the top half of the step.
- Drawing: Sam dragged a rising line from epoch 12 to 40. The move then appeared automatically: "If the line goes like yours, the move is: Early stopping: keep the epoch with the lowest validation loss." This design is clever, but it removes the choice: Sam did not pick the move, the line did. Note for the report.
- Run it: training AUC 0.88, test AUC 0.83 (up from 0.79), run time 1.3 h. Result "Your pick, right", and "Why not" explains that 80 epochs feeds memorizing. Strong overfitting explanation: "When validation turns up while training keeps falling, the model is memorizing the training rows."
- Teaching detail: the three moves on the card were A (add 2 layers), B (early stopping), C (80 epochs). Sam saw A and C as tempting. Good.
- Copy glitches in the Try-it text: "its fell on..." (missing word, "its loss") and "ran 40 256 rows at a time" (missing comma/"of").
- The overfitting words "memorizing", "underfitting" are explained inline. Good.
- Would-quit? No.

## Entry 105: Unit 3, Level 2, step 3 "Find the clue": 5 of 5 right

- Marked "training loss falls" and "validation loss turns up after epoch 15" as deciding. Check: 5 of 5. The "could go either way" on cost ($140 a night) is fair.
- Strong explanation: "The 2 curves disagree from epoch 15, which means the model is memorizing the training rows."
- INCONSISTENCY: this clue says the validation turn is at epoch 15 and the run is 12 million rows. The Try-it step said "epoch 12" and the request sentence earlier said 12 million (the Level 1 play table said 18 million, and Level 2 intro "900 M rows"). Sam noticed the drifting numbers; they make the game feel unreliable.
- Note: "Imagine the opposite of each phrase. If the answer flips, it decides it." is the clearest clue instruction so far.
- Copy glitches: "12 million rows is plenty, and the trouble is past the best not too little data" (garbled), "the is memorizing the rows", "the model trains" fine, "with the It can also decide it" (missing word), "fix is to keep epoc..." (cut).
- Would-quit? No.

## Entry 106: Unit 3, Level 2, Done and exam check: right

- Done: "The test week." Epoch 12 kept, AUC 0.83 on a week never seen, against 0.88 in training. "2 numbers that agree." Clear.
- INCONSISTENCY: Done says "Epoch 12 kept" and the exam says "turned up at epoch 12"; the clue said 15. Sam is no longer sure which epoch is right.
- Exam check: the first click on the radio dot did not enable Check (it showed a glossary note "One full pass over the training rows." because I hit the "What is epoch?" area). A second click on the option text worked and Check enabled. A player could think Check is broken. Usability issue.
- Result: "Your pick, right". Trap: "Train more epochs... It is memorizing." The idea paragraph is the best summary yet of overfitting vs underfitting.

## Entry 107: Unit 3, Level 3 "40 trials", opening

- Opening ticket: Oskar, "40 training runs at $4 each. I will pay for 40. Not for 400." Clear budget, short, punchy.
- Recap: "the settings the model runs on were picked by hand". New on this page: Hyperparameter ("oven heat and baking time, picked before the cake goes in") and Grid search ("baking one of every cake on the menu"). Two good analogies. Teach-before-ask strong.
- Structure: this level has NO Incident step (Try it, Find the clue, Done only), unlike Levels 1 and 2. Sam did not know it would skip the incident. Mild shape change; fine but unannounced.
- Would-quit? No.

## Entry 108: Unit 3, Level 3, step 1 "Try it" (how many trials to run at once), right

- Screen: "Settings picked by hand" table (learning rate 0.01 tried once, batch 256 tried once), test AUC 0.80 vs "at least 0.83", "Runs paid for 40, one run 1 h". Clear picture.
- Choice: three ways to spend 40 runs (A tuning job all 40 at once, B grid search 5 by 8, C tuning job 4 at a time). The slider for "trials at once" (1, 4, 10, 40) shows hours and how many trials see earlier scores; a live table. Good interactive trade-off.
- Interaction issue: the slider starts at 10 and Sam could not drag it with the pointer easily; I set it with form_input. A player with a mouse may find the slider fiddly (the first drag attempt did not register in the tool). Logged; not a design problem per se.
- Sam chose C (4 at a time) with 36 of 40 trials seeing earlier scores, 10 h. Run it: best AUC 0.84 (target 0.83). Result "Your pick, right".
- "Why not" for A is excellent: "All 40 at once is fastest and learns nothing." Clear. The term "Bayesian optimization" appears in the result and is not explained beyond its name. Logged.
- Copy glitch: the Try-it line "The is how." (missing word), "The level picker's learning rate, the size of each step" fine.
- Would-quit? No.

## Entry 109: Unit 3, Level 3, step 3 "Find the clue": 4 of 6 (my mistake: tagged Python, missed "results by next Monday")

- The request: "Oskar pays for only 30 runs" (clue). The Try-it card earlier said 40 runs. INCONSISTENCY again: 40 vs 30 runs.
- I tapped three phrases: "only 30 runs" (right), "the best AUC 30 runs can buy" (right), "Python" (WRONG: the game marked it background, "Tuning jobs run any framework your code uses"). I did not tap "results by next Monday", which the game marks as deciding. Result: "4 of 6 sorted the same way as the team." The clue counts 6 phrases here (the other levels had 5), which is a shape change the screen does not announce.
- The game's "Could go either way" on "about an hour long" is a reasonable label. Its reason sentence has a garbled end: "since it is what shows that 30 one hour runs fit in a week in small sets".
- My mistake is recorded as mine. The check cannot be retried, so the score stays 4 of 6 for this step.
- Copy glitch: "The goal is the best score from a small number of runs, so search quality matters more than speed. T..." (cut), "The model is Python and its data sits in Google Cloud's file storage" fine. "You said background." / "You said it decides it." labels appear in the reasoning list. Helpful for a player who misses one: good design.
- Would-quit? No.

## Entry 110: Unit 3, Level 3, Done and exam check: right

- Done: "40 trials, paid once." Best trial: learning rate 0.003, batch 1,024, AUC 0.84, tuning bill $160 (matches $4 x 40). The numbers add up and Oskar's ticket is closed.
- Exam: "A few at a time, learning as it goes" right. Trap: "All 40 at once... cannot learn from each other." The idea paragraph names Bayesian optimization again with a plain sentence ("keeps the ones that score best on the validation set, by the metric you name").
- Clue was 4 of 6 right (my Python error). The Done screen does not show the clue score in a way that tells Sam what she missed; only the bottom badge says "Clue: 4 of 6 right". Fine.
- The level's tail teaser: "Next level, 15% busy: GPUs 15% busy, runs of 11 hours." Sam expects a GPU-utilization problem next.
- Copy glitch: Done "Oskar" quote "A grid spends the budget on dead ends." fine.
- Would-quit? No.

## Entry 111: Unit 3, Level 4 "15% busy", opening and incident (Play prototype: JAX, own image, GPU), Sure, right

- Level 4 opening: Tobi's "training starts at midnight and ends at 11:00; Play refreshes at 6:00; 3 million players see yesterday's pick." Strong stakes, plain numbers.
- Recap says Level 3 "tuned settings" shipped; Level 4 ties to "40 trials" and "early stopping". Good continuity.
- New-on-page box before Start: JAX, container, Compute Engine, PyTorch, scikit-learn: five new names, each with a one-line analogy. Dense but each analogy lands. Sam felt the density; the level opens with more terms than any level before it.
- Incident (Tobi): needs JAX, a GPU, a custom image, the same setup each morning for Thursday's demo. Options: A Workbench from Play's own container with a GPU, B Colab Enterprise installing the library each day, C one Compute Engine VM by hand. Sam chose A, Sure. Result: "Your pick, right". The result line "Setup each morning: 0 min" is a clear payoff.
- Tension worth noting: Unit 2 Level 5 said Colab Enterprise for shared teams and Workbench for "control". This incident gives a clear reason to pick Workbench (own image). Sam felt the choice was consistent.
- Copy glitches: "Tobi says Play's 4 person prototype needs a library for fast numeric work on a a chip that speeds .." (duplicate "a", cut); "Raised by Tobi, product engineer" fine. The "Why not" for B: "It runs after a day of driver and library installs" (references drivers, unexplained).
- Would-quit? No.

## Entry 112: Unit 3, Level 4, step 2 "Try it" (tap the part at fault, then a fix), right

- Screen: "One CSV file 900 GB, reader line by line, 4 GPUs 15% busy." Clear visual of the waste. The question "Something in this run makes everything else wait" is the best framing so far.
- Tap-the-part: three choices (chips, batch, input). I tapped "The input" (correct). The game confirmed "Marked as the fault. Now pick the move that fixes it, below." Good signposting this time (compare with Unit 2 Level 4, where the two-part step was not signposted).
- Move: C (1,000 TFRecord files, read in parallel, prefetch). Result "Your pick, right". Before/after table shows rows moving from one CSV "line 1" to TFRecord reads. GPU busy 15% to 90%, run 11 h to 3.8 h.
- Strong "why not" for B: "15% busy means the GPUs are waiting for data, not short of power... More GPUs only add more waiting, at twice the price."
- Mechanics issue: when I clicked option C, the page did not show a visible selection mark (no "C" letter, no highlight in the text). I pressed Run it on trust. A first-time player would not know whether the tap registered. Logged.
- Terms here: "prefetch" appears in the result and in option C with no definition. Logged in unknown-terms.
- Would-quit? No.

## Entry 113: Unit 3, Level 4, step 3 "Find the clue": 5 of 5 right

- Marked "4 GPUs sit 15% busy" and "one 900 GB CSV, line by line" as deciding. Check: 5 of 5.
- The "Could go either way" for "asks why the GPU bill doubled" is a fair, careful label. The "takes 11 hours" line says "the busy share says which", which is exactly the lesson of the level.
- Copy glitches: "So the 11 hours ." (missing word), "So split it into pieces and read the pieces ." (stray space), "The idle are waiting" (missing "GPUs"), "since ." (cut), "size sets how much math" fine.
- Would-quit? No.

## Entry 114: Unit 3, Level 4, Done and true/false: 3 of 3 right

- Done: "Midnight to 3:50." GPUs 91% busy, done 3:50 before the 6:00 refresh. The before/after is shown as a clock bar. Strong payoff, tied to Tobi's ticket.
- No exam check on this level, only true/false (3 items), so the level shape differs slightly from Level 2 (exam check) and Level 1 (true/false). Sam did not mind.
- True/false: F (OOM means batch too big, not more GPUs), T (idle GPUs usually slow input), F (NaN loss means steps too big or bad inputs). All 3 right.
- The idea paragraph adds "restarting from zero means no checkpoints were saved", a term (checkpoint) never explained before. Logged.
- Teaser: "Next level, Bring your own container." Sam connects it to the container image from the incident.
- Would-quit? No.

## Entry 115: Unit 3, Level 5 "Bring your own container", opening

- Opening question from Mirae: "The model trains on one workstation and nowhere else. If one machine made that AUC, can anyone make it again?" Good, short. It links to the reproducibility theme from Unit 2 L6 (Run 23).
- Recap is clear and ties to the 4-hour result.
- New-on-page: "Custom container in Artifact Registry" with one analogy ("furnishing your own place, and keeping the plan"). Sam accepts it.
- Level shape: Incident, Try it, Done (no clue step). The "This level" box says "An incident from an earlier idea, then one new idea to try." Consistent with the stated format.
- Would-quit? No.

## Entry 116: Unit 3, Level 5, incident (Yara: which snapshot and code built late-v3), Sure, right

- Incident: "Built from ?" on a model card. Yara needs the table snapshot, data as of one day, and the code that built it. Options: A experiment run table, B Git commit history, C ML Metadata lineage. Sam picked C (lineage) with Sure. Result: "Your pick, right". Lineage shows data freight.training@2026-10-31, code commit 4e1b9c, pipeline run 118.
- The before/after graph is the clearest lineage picture in the game. It makes "lineage" concrete.
- Teaching link: "Run 23" (Unit 2 L6) is referenced; Sam recalls ML Metadata there. Good continuity.
- "Why not" for Git: "Every code change is there... Which commit and which table snapshot built late-v3 is not recorded." Clear.
- Minor copy issue: "the data as it stood on 1 day" (missing a date), "Built from" with "?" fine.
- Would-quit? No.

## Entry 117: Unit 3, Level 5, step 2 "Try it" (how to package the PyTorch code with a private C++ library), right

- "What the code needs": PyTorch, play-levelgraph (C++, private), 14 Python packages, runs on one workstation. Clean inventory table.
- Four options: A prebuilt PyTorch container (building the library at each start), B custom container with the library built in, pushed to Artifact Registry, C Kubeflow on a new GKE cluster. Sam chose B. Run it: image levelpicker:v3, starts in 2 min, runs any night, any machine. Result "Your pick, right".
- The "Why not" for A is the sharpest: "Private or custom dependencies call for a custom container, built once so every run starts ready." Clear rule.
- Terms first seen here with no definition at the point of choice: "Kubeflow", "GKE", "Artifact Registry" (defined only in the Kubeflow/AR cards and the Why-not), "Dockerfile" (named inside a card). Logged.
- Copy glitch: the "Prebuilt container" card reads "Read Google's page on prebuilt serving containers" for a training choice, a mismatch with the training context.
- The "What the code needs" card says "14 Python packag..." (cut). Minor.
- Would-quit? No.

## Entry 118: Unit 3, Level 5, Done and exam check: right

- Done: "Night 1 on the image." A job log with timestamps (00:00 pull, 00:02 training, 03:50 saved). The job log is concrete and reads like a real run. Sam liked it.
- Optional reflection skipped.
- Exam check: "A custom container with the library built in" right. Trap: prebuilt "installing the library each night" is slow and "can change". Clear.
- The idea paragraph uses "AutoML in its step by step form" with no explanation of "step by step form" (vague). Logged.
- Teaser: "Next level, CPU, GPU or TPU: 30 hours a run on CPUs." Sam is ready.
- Would-quit? No.

## Entry 119: Unit 3, Level 6 "CPU, GPU or TPU", opening and incident (Play server sizing, daily players), Sure, right

- Opening: Oskar, "The CPU quote is 30 hours a night at $3 an hour. That is $2,700 a month for a model nobody has seen work." The level's opening sentence on the page ("a nobody has seen work" in the first version of the ticket) is garbled ("for a nobody has seen work" in the card text); a typo in the headline quote. Logged.
- Recap: "running on 4 GPUs borrowed for the week, about 4 hours a night". Good continuity with Level 4's fix. But note: Unit 3 Level 4 said the run finished at 3:50, Level 6 says about 4 hours; consistent.
- The "This level" box mentions "CPU, GPU or TPU" but the level's Try-it is not yet seen; the incident is a model-type question (ARIMA_PLUS vs boosted trees vs deep net) rather than a chip question. Mismatch: the title and the opening promise chips, the incident asks about models. Sam noticed. Logged.
- Incident: "size Play's servers for daily players over the next 28 days" with 3 years of counts and weekend peaks. Options: A ARIMA_PLUS on daily counts (right), B boosted trees 1 row per day, C deep network. Sam chose A, Sure. Result: "Your pick, right". Resolved in 0:04. 28-day error 3%, at most 4%.
- "Why not" for B: "1,100 rows is little for a network" — the row count is given as 1,100 but the incident never showed it; the sentence about "1,100 rows" in the result is a new fact. Logged.
- Would-quit? No.

## Entry 120: Unit 3, Level 6, incident (ARIMA_PLUS, Sure, right) and Try it (CPU, GPU or TPU, chose 8 TPU chips, right)

- Incident: picked A, ARIMA_PLUS, Sure. "Your pick, right". 28-day error 3%, at most 4%. The "Why not" for boosted trees cites "1,100 rows", a number never shown. Sam felt the incident was a model-type question inside a level titled "CPU, GPU or TPU", a mismatch with the level title. Logged.
- Try it: the chip slider (form_input on a range) with CPU, GPU, TPU. Sam dragged to TPU chips. Choice shown as "A TPU slice, 8 chips" then Run it: 2.2 h, $27 (run result "2 hours 10 minutes at $27"). Result "Your pick, right".
- Copy glitch in "Why not": "It works: 4 hours, at $44 a run. The does it faster for less on this" (missing word: "The GPU box"). Logged.
- Sam found the slider label "96 CPU cores / 4 GPUs / 8 TPU chips" clear. The "Built for" row helped her compare. Good.
- Would-quit? No.

## Entry 121: Unit 3, Level 6, Find the clue: 4 of 5 right (my own mistake on one phrase)

- Clue: "Which kind of chip trains the level picker." I tapped "matrix math", "batches of 32,768", "no custom operations" and (wrongly, from a habit of tapping the tool name) "written in a Python library for fast math". I meant to skip "every night" but tapped the library phrase; the game shows "Could go either way" for it. Result: 4 of 5. Honest mistake, and the feedback did explain the library phrase fairly.
- "Decides it" reasons are good, especially "no custom operations ... nothing pushes the model toward GPUs". "every night": "Retraining often raises the stakes of the bill, not the choice of chip". Clear.
- Copy glitch: "The decision: Which kind of chip trains the level picker." reads fine; "That library runs on and TPUs alike" (missing word "GPUs"). Logged.
- "You said it decides it." shown under the wrong phrase; the label reads as a scolding for my choice. Fine.
- Would-quit? No.

## Entry 122: Unit 3, Level 6, Done and exam check: right

- Done: "The first TPU bill." 2.2 h and $27 a run; $810 for the month against a $2,700 CPU quote. Oskar's card is the cost story the level needed; Sam felt the money was finally the point.
- Copy failures on the Done card: "The model is better..." is cut in the card text ("The is better, and it is chea..."). Logged as a truncated line, plus the earlier "The is ..." style gap.
- Exam: "TPUs, built for big matrix math", right. The trap line explains the GPU option cleanly.
- The idea paragraph: "Match the chip to the math." Sam likes the one-line rule.
- Teaser: "Next level, More workers is not free: 16 hours on 1 GPU, 3 idle." (the teaser says "3 idle" with no unit; ambiguous). Logged.
- Would-quit? No.

## Entry 123: Unit 3, Level 7 "More workers is not free", opening and incident (Freight, 10 epochs, AUC 0.71), Not sure, WRONG

- Opening: Tobi, "16 hours on 1 GPU. Play's season starts Friday and the model retrains every night. I promised them Friday." Clear stakes, good. Sam felt the deadline pressure, which helps.
- Opening paragraph: "Tycho Play wants a second model" (odd phrase; "Play" and "Tycho" both used for the same company). Logged.
- Incident: Mirae's Freight model stops at 10 epochs, test AUC 0.71. The page offers loss charts (training and validation, both still falling). Options: A raise to 40 epochs, B turn on early stopping, C add dropout. Sam picked B (early stopping), Not sure. Game says: "Your pick, wrong". Right answer A.
- Sam's reasoning: she read "stops at 10" as the cause and stopping sooner sounded like a fix. The unit's lesson is that both curves still falling means underfitting, which the level then explains. Fair test; it caught her.
- Contradiction in the result text: "Validation never stops improving, so nothing changes" — but the chart shows validation falling. Sam was confused for a moment. Logged as a copy/logic error.
- Freight's "AUC 0.69" in the "why not dropout" card, vs "0.71" elsewhere: the dropout number is new and unshown before. Logged.
- Terms this screen: "epochs", "dropout", "early stopping", "underfitting" (in the fix), "test set", "validation set". Epochs and validation were taught earlier; dropout was taught in the New-on-this-page card ("like practicing with a random few teammates benched"). Sam accepted that.
- Would-quit? No. Annoyed at getting it wrong, but she learns from the answer.

## Entry 124: Unit 3, Level 7, Try it (data parallel vs model parallel), right; a data bug on the screen

- Tapped "The plan: 1 does every batch while 3 more on the machine sit free" as the fault. Good: it is the right row, and the game signposted "Marked as the fault. Now pick the move that fixes it, below." Sam understood the two-part step.
- Move A (data parallel) chosen. Run it: 4.4 h, speedup 3.6x, "Your pick, right".
- BUG on the Try it result: the table "WHAT YOUR PICK DID TO THE DATA" shows all four rows (P-71304 to P-71307) trained on "GPU 1", while the text says "Each GPU holds a full copy of the model and takes a quarter of the batch, so all 4 rows train at once." Sam read the table and was confused: the four rows say GPU 1 each. Logged as a contradiction on the diagram.
- Unexplained wording before the pick: "Its weights, the numbers it learned, take 2 GB" (weights explained inline, good). "Model parallel" is explained in the card.
- Copy glitches: "Its the numbers it learned, take 2 GB. ..." (missing "Its"/"weights" grammar), "When the fits on one device" (missing "model"), "The modeli: too big to fit on 1 GPUi" stray i, "Tap what keeps the run so long." (unclear).
- Would-quit? No, but the table bug undermined the "after your pick" payoff.

## Entry 125: Unit 3, Level 7, Find the clue: 5 of 5 right

- Clue: "How to spread the training across several GPUs." Sam marked "fits in 1 GPU's memory", "takes 14 hours", "in 4 hours". Check 5 of 5.
- Reasoning lines are clear: "1 GPU cannot make it, but several ... can".
- Inconsistency: this request says the model "takes 3 GB on a 24 GB GPU", but the Try-it said "Weights 2 GB, fits in 16 GB" and the Try-it said "must finish in 5" while this request says "finish in 4 hours". Logged as numbers changing between steps.
- Terms: "cheap machines Google can take back" (this is preemptible/Spot, never named here); "saved progress" in the explanation. Logged as an unexplained term at this point, later maybe explained in a Spot card (check later).
- Copy glitches: "How to spread the across several" (missing "training"/"GPUs"), "So the work must be spread out.." (double period), "does and both" (missing PyTorch), "If it took 3 hours, there would b." (cut).
- Would-quit? No.

## Entry 126: Unit 3, Level 7, Done and true/false: 3 of 3 right

- Done: "Season eve", 4.4 h, data parallel on 4 GPUs, done at 4:24 vs the 5 hour limit. Tobi's line says "Done at 4:24, and the season opens Friday on time." Good payoff, Sam glad the deadline was met.
- Done card: "4 a full copy each, a quarter of every batch..." (the Tobi line starts with a stray "4"). Cut text "and the season op." in the first version. Logged.
- True/false: F (halving batch is not shorter), T (fitting model copied), F (model parallel is not the usual for fitting models). All 3 right.
- The idea paragraph is clear and quotable.
- Teaser: "Next level, Prompt, ground, then tune: 1 reply in 5 sounds like a bank." Sam: a jump to generative models (prompt, grounding, tuning) with the "1 reply in 5" joke. Note the unit may be changing topic.
- Would-quit? No.

## Entry 127: Unit 3, Level 8 "Prompt, ground, then tune", opening and incident (Tycho Bank, 20 trials, 2 hours), Sure, right

- Usage check (before the new level block): 5-hour 33% (cap 50%), weekly all models 84% (cap 90%). OK to continue.
- Level 8 opening: "the support helper must sound like Play. Today it sounds like a bank." Gemini, a large language model. Clear and short. But the title is "Prompt, ground, then tune" and the first incident is about tuning trials. Sam is fine with that.
- Incident: "Tycho Bank needs tuned settings by 11:00 ... 20 trials of 1 hour each, and 20 GPUs are free." Options A 4 at a time (learning from the last), B grid over 2 settings, C all 20 at once. Sam picked C (Sure). Result: "Your pick, right". Ready at 10:00 vs 11:00 deadline.
- Problems: "Tycho Bank" is a new team that the opening never introduced; the narration says "New team: Tycho Bank runs Tycho's cards." Good, but the incident is the first hint of a new team with its own tone. The incident asks about trials, but the level is about prompting and grounding. The title and the incident do not match. Logged.
- "20 GPUs are free" conflicts with the earlier "4 GPUs free tonight" (Unit 3 L7). Logged.
- "Why not" for A says "20 pairs, run 4 at a time, take 5 hours" — the explanation is clear and fine.
- Terms: "trials" (taught), "grid" (new in the option text, "A grid over the 2 settings" with no definition). Logged.
- Would-quit? No.

## Entry 128: Unit 3, Level 8, Try it (supervised tuning on 3,000 rated replies), right

- Opening screen of the Try it: a real-looking reply (reply 418): "We sincerely apologize... A full refund will be processed." Sam understood the problem at once. Good hook. "Off style 1 in 5" against "at most 1 in 50". Clear.
- Teaching: "New on this page" gives "Prompt: like a briefing note handed over before every shift." Sam got it. The prompt and 12 sample replies are described.
- Options: A supervised tuning (right), B 20 more rules, C grounding. Sam picked A. Run it: "Off style 1 in 60", "Weights tuned: a small set". Result "Your pick, right".
- Terms that appear without explanation: "parameter efficient tuning job" (PEFT, never named), "labeled examples", "Gemini" (named in the level opening: "a large language model"), "grounding" (named in the option). Logged.
- Copy glitch: "The grows to 3 pages" (missing "help center"). Logged. Also "Why not the other 2?": "1 reply in 6 still breaks the style" vs the Try-it "1 in 5". Inconsistent. Logged.
- Would-quit? No, but the "tuning job" concept felt heavy for Sam. She was not sure what "labeled" meant.

## Entry 129: Unit 3, Level 8, Done and exam check: right

- Done: "Launch weekend." A player's real-looking question ("boss on 22 is broken lol") and a helper reply in voice: "Not broken, just mean." Sam smiled. This is the best moment of the level.
- Results: 41,000 questions, 1 in 60 off style (from 1 in 5). "No refund promised that staff did not approve." Clear payoff.
- Optional reflection left blank.
- Exam: "Tune it on the rated replies", right. The trap ("Ground it...") is explained: grounding brings facts; style is what fails.
- Sam noticed: the idea paragraph says "supervised, parameter efficient tuning of Gemini on an open model from Model Garden". That mixes two things (Gemini is not an open model). Sam got confused. Logged as a factual-looking inconsistency.
- Exam check label: "Add 20 more rules to the prompti" (stray i), "Move up to a larger modeli". Logged.
- Level 8 had no clue step (Incident, Try it, Done). The "This level" card said "one new idea to try" so Sam expected it. Good.
- Teaser: "Next: the launch. Build the whole system from blank." Sam is ready.
- Would-quit? No.

## Entry 130: Map after Unit 3 Levels 1-8 (Bigger models: scaling prototypes)

- The map now shows Unit 3 with 8 of 8 levels done and a "Launch: build it all. Next up." card (Oskar: "A player who stays earns Play $3 a month. Build me a level picker that costs less than the players it keeps.").
- Section check "Scaling prototypes" (5 exam-style questions, optional) is open. Practice check (15 questions) shows "New", and "It never blocks the path." Clear.
- The map's Unit 3 record lists: The right kind of model, 2 curves, 40 trials, 15% busy, Bring your own container, CPU/GPU/TPU, More workers is not free, Prompt ground tune. Good progress trail.
- Problem: Unit 3 "Bigger models" map title is "scaling prototypes" while the unit name on the tab is "Bigger models". Sam was unsure which name to use. Logged.
- Would-quit? No.

## Entry 131: Unit 3 Launch 3 "Build the whole system, from blank", build screen (parts, budget)

- Opening: a long brief. Model 3 of 6. Four tickets (Mirae AUC 0.82 on a held-out week, Tobi done by 6:00 even with preemptions, Oskar under $2,000 a month). Sam read the tickets carefully; they are clear. Sam felt the stakes and liked that each person has one line.
- The brief says "One fact in this brief changes an answer from the levels." Sam found it: "TensorFlow with no custom operations" plus "a learned list of numbers for every player and every level" (so a deep network with embeddings, on TPUs). Good. But the brief never says which fact is the one; Sam guessed. Logged as a hunt, not a clue.
- Build: the parts are grouped by stage; each stage has a price; the monthly bill and budget bar update. This is the best screen in the game so far for a non-expert: she can see the money move.
- Choices: Model = custom network ($60). Data = TFRecord shards, 1,000 files ($40). Hardware = TPU slice, 8 chips ($800). Settings = tuned, 40 trials 4 at a time ($150). Machines = Spot VMs with checkpoint every 30 minutes ($30). Bill $1,080 of $2,000.
- Problems: the part names in the build use the Unit 2 and 3 jargon ("pandas DataFrame in memory", "Spot VMs", "Checkpoint", "Custom operation", "grid search" and "Tuned, 4 at a time") with only one "New on this page" block for three of them. "Grid search" not explained in-line. Logged.
- Copy glitches: "Tuning job once a month: 40 trials, all at once" (wording). "Settings" card says "Learning rate 0.01, batch size 256. No search." OK.
- The "Standard VMs ... About $600 a month more at this size." Clear trade-off.
- Would-quit? No. Good tension. Sam would like the choice to say what it costs to miss the deadline.

## Entry 132: Unit 3 Launch 3, launched; result; mid-month event; kept build

- Launch result: "Best: 4 of 4 checks." Test set AUC 0.84 (at least 0.82). Worst night 2.7 h (at most 6 h). Bill $1,080 (at most $2,000). Models you can vouch for: 3 of 6 (up from 2).
- Par: "$1,080 a month: par. 3 of 147 designs pass every check, and none costs less." Sam did not follow "par" (a new word) without the explanation. The copy says "par: the best buy of those, bill plus the losses the brief prices" only in the grid legend. Logged as unexplained, and the same word was in Launch 2 (Entry 97b).
- Mid-month event (week 3, Thursday night): "Another customer books most of the region's spare chips for a week. Spot runs are preempted 5 times, not once." Options: swap one part for $150, or keep the build and take the loss. Sam kept the build. Result: worst night 4.7 h, done before 6:00. "The rest of the month: 4 of 4 checks. This month: $1,080."
- Inconsistency: the event screen says "2 pass every check" (and "Every design under the event"), but the par line directly above says "3 of 147 designs pass". Sam saw both. Logged.
- The "Market, week 7" note: "the returns model has been wrong for 3 weeks ... nobody was watching." Sam likes that the game brings up monitoring as a story without a lesson yet. But the lesson on drift is not in any unit she has played (monitoring is a later unit). Logged as a forward reference.
- The grid chart of 147 designs is a delight. Sam liked the dots; she would have liked a one-line "what you learned" under it.
- Would-quit? No. Sam feels the launch was the most like a real product decision so far.

## Entry 133: Map after Unit 3 Launch 3; Unit 4 "Serving" opens

- Unit 3 "Bigger models" is complete: 8 of 8 levels and Launch 3 (3 of 6 models you can vouch for). Section check and practice check for Unit 3 are optional; Sam skipped them for now (note: the Unit 2 section and practice checks also remain unchecked).
- Usage check before Unit 4: 5-hour 35% (cap 50%), weekly all models 84% (cap 90%). OK.
- Unit 4 "Serving: serving and scaling" opens on the map: 7 levels, "Your next level opens with one of your ideas, back as an incident." Level 1 "100 milliseconds: A fraud model nobody can call".
- Map copy: "Tycho Bank runs our cards. A card swipe at checkout gives a model 100 milliseconds. A model that answers in 101 did not answer." Clear stakes for a non-expert.
- Problem: the map label "Opens after launch 4: Serving" appears on the Pipelines tab, but the Serving tab says "Exam section 4" and the launch order is different. Logged as a small naming issue.
- Would-quit? No.

## Entry 134: Unit 4 (Serving), Level 1 "100 milliseconds", opening and incident (Care, out of memory), Sure, right

- Level title says "100 milliseconds", the opening is about Tobi's checkout latency. But the incident is a different team, "Tycho Care" (clinics and pharmacies, x-ray network), out of memory on a GPU. Sam: "Which fraud model? I was told about Bank." Two new teams in one level (Bank, then Care). Logged as a confusing hand-off.
- Incident: options A 80 GB GPU (not in quota), B batch size 128, C data parallel on 16 GB GPUs with 512 each. Sam picked B, Sure. Result "Your pick, right". GPU memory 13 GB of 16 GB.
- Problem: the "Why not" for data parallel says "Out of memory on both", but the status line after the pick reads "A quarter of the images in memory at once. It fits and trains." which describes data parallel, not batch size 128. Mismatch. Logged.
- "Previously" and "Where this sits" text is long; the "Weights" card is re-explained (taught in Unit 3). Fine.
- Another new term: "quota" (explained in the job log line "two 16 GB GPUs; no larger GPU type in the region"). OK.
- Would-quit? No.

## Entry 135: Unit 4, Level 1, Try it (where the score is computed, online endpoint), right

- Try it: "Checkout 400 swipes a second", "Answer nothing calls it". The one-swipe table with a "?" in the LABEL column is a good visual: Sam understood the question at once.
- Options on a slider: "Scored: last night / in BigQuery / on an endpoint". Sam set on an endpoint. The slider readout (sees this swipe: yes; checkout waits for a call about 40 ms; runs a server all day) makes the trade-off concrete. Good.
- Run it: typical 38 ms, slowest 1 in 20 at 61 ms (under 100 ms). 84 of 100 frauds caught, 16 missed, 480 false positives. Clear.
- Copy glitches in the result: "so the must see this swipe's amount" (missing "model"), "answer inside 100 ms. ." (double period).
- Terms: "Agent Platform" (online endpoint) and "online endpoint" (defined by the card), "ML.PREDICT" (named in the option; not explained; this is BigQuery's prediction call, first met in Unit 1 maybe). "Batch inference" (defined in the Why-not card: "for answers nobody is waiting for"). Logged.
- Would-quit? No.

## Entry 136: Unit 4, Level 1, clue 4 of 4 right; Done; exam check right

- Clue "How the fraud model answers at checkout." Sam marked "checked before the payment goes through" and "at most 100 milliseconds". 4 of 4. The reasons are clear: "The input exists only at the swipe".
- Copy glitch: "100 milliseconds rules out a query per swipe, and an endpoints answers in tens..." ("an answers"), "the so the" fine. "the model" shown as "model" chip ok.
- Done: "Monday lunch." Typical 38 ms, slowest 1 in 20 at 61 ms, "Checkout never waits." Result: online endpoint caught 84 of 100 frauds, nightly batch job caught 31. The "31" figure was never shown before this card (only the endpoint figure was in Try it). Logged.
- Exam: "Deploy it to an online endpoint", right. The trap ("Score every card in a nightly batch job") is explained well.
- Exam option labels show stray "i" again ("ML.PREDICTi in BigQueryi", "online endpointi"). Logged.
- "Next level, The box it ships in" teased.
- Would-quit? No. Sam now trusts the "Why not" cards: they explain the trade-off well.

## Entry 137: Unit 4, Level 2 "The box it ships in", opening and incident (Market, scikit-learn container), Sure, right

- Opening: "fraud-v1 uploaded. Deploy blocked: no serving container chosen." Sam understood "upload worked, deploy stuck" quickly. "What this means" is a good plain-English paragraph.
- Terms in the opening: "serving container" (defined inline: "a packaged program that loads the model file and answers requests"). Good.
- Incident is about Market (Oskar), not the fraud model: "scikit-learn plus 3 common Python packages." Title "Before we look at the fraud model" but the incident is Market's. The mismatch repeats from Level 1 (a different team each time). Sam: "Which model am I fixing?" Logged.
- Options: A Kubeflow on GKE, B custom container rebuilt monthly, C prebuilt scikit-learn container. Sam picked C, Sure. Result "Your pick, right". Images to maintain 0.
- Copy glitch: "A cluster to run for a that trains in 6 minutes." (missing word). Logged.
- Would-quit? No.

## Entry 138: Unit 4, Level 2, Try it (what serves model.bst), right

- Try it: "fraud model files" card (gs:// path, XGBoost 2.1, container not chosen). Sam understood the three options. The "New on this page" words "serving container" (vending machine) and "custom container" (vending machine from parts) are good analogies.
- Sam picked C (prebuilt XGBoost container). Run it: "Days to live 2, by Friday", "Server code you own 0 lines". Result "Your pick, right".
- Copy and logic problems: 
  (a) In the Try-it intro, "An runs it inside a a packaged server..." (grammar, "An" and "a a").
  (b) "Why not" for A: "It works after 9 days. You wrote a server, its and its and now patch its base image every month." (garbled, "its and its").
  (c) Result text says "Live on Tuesday." But the Try-it said Tobi promised Friday and the result card's "Days to live" says "2". Sam confused whether it is live Tuesday or Friday. Logged.
  (d) The "Why not" for B ("The routine builds a for you") is missing the word "container".
- The phrase "health check and a predict route" is explained by the card as "answers on the routes the endpoint expects" — Sam did not really understand "route". Logged.
- Would-quit? No.

## Entry 139: Unit 4, Level 2, Done and true/false: 3 of 3 right

- Done: "Tuesday, 10:12." Deploy log: image prebuilt XGBoost 2.1, health check 200 OK, deployed fraud-v1 at 100% of traffic. "No server code, no Dockerfile, 3 days before Friday." Clear and satisfying.
- Done vs Try-it: Try-it said "Live on Tuesday", Done says Tuesday 10:12. Consistent.
- True/false: F (no extra code: prebuilt is enough), T (XGBoost has a prebuilt container), T (no prebuilt framework: custom). All 3 right.
- The idea paragraph is clear.
- Accidental click: I clicked the "Google's page" link in the Try-it "Picture it" card. The browser pane blocked the new tab (no page opened). No harm. Logged as a note, not a finding.
- Teaser: "Next level, Which version is live?: False positives doubled overnight." Sam: the same model, a new surprise.
- Would-quit? No.

## Entry 140: Unit 4, Level 3 "Which version is live?", opening and incident (Market forest on CPU), Sure, right

- Opening: "Version 3 scored 0.93 on the test set. False positives doubled overnight. Which version is answering right now?" Clear question, and the "This level" recap is clear: version 3 scored best on test, but overnight it flagged twice as many genuine swipes. Sam: "so it is version 3 that's broken, or the test set is wrong."
- Problem: the level asks "which version is live", but the incident is about Market's scikit-learn forest and whether to use a GPU. The incident has nothing to do with versions. Second level in a row where the incident is about Market. Sam felt the level was being used as a grab-bag. Logged as a mismatch.
- Terms: "Model Registry" (named in the card: "a library catalog that keeps every edition"), "decision trees" (defined in the card), "test set" (taught earlier).
- Incident result: keep the CPU machine (right). "4 minutes is already fast. Nothing to buy." Good.
- Would-quit? No, but a bit flat. The version question is more interesting than the chip question.

## Entry 141: Unit 4, Level 3, Try it (roll back by moving the champion alias to v2), right

- Model Registry table: v1 AUC 0.89 / 510 false positives per 100k; v2 0.91 / 480; v3 (default, champion) 0.93 / 960. "v3's 960 is live; its 0.93 was on the test set." Sam read this as the clearest sentence of the level: the test score is not the live score. Good moment.
- Definitions in the card: "Each row is 1 version" and "aliases are labels pinned to a version". Sam understood.
- Fault row tapped: "The champion alias sits on v3, so the deploy step ships v3" (a long row). Then move B (move alias back to v2 and rerun deploy). Run it: "Back to normal, 6 minutes." Result "Your pick, right".
- Problems: the fault options read "The fraud model holds v3 beside v1 and v2" and "v2 has to be uploaded again" (distractors) without a clue which is correct until chosen; fine. But the table in Try-it says "AUC, test set" and "false positives per 100k" while the level's opening says "false positives doubled overnight" (480 to 960). Consistent. Good.
- Copy glitches: "Each row is 1 version of the fraud Aliases are labels pinned to a version, is a score from 0 to 1 .." (missing "model" and "AUC"), "The now serves a with no history" (missing "model"), "The sits on v3" (the champion alias chip is missing its word). Logged.
- Would-quit? No. Sam likes the pointer metaphor.

## Entry 142: Unit 4, Level 3, Find the clue: 3 of 5 right (my mistake: wrong row tapped)

- Clue "How to put the old model back." I meant to mark "still in Model Registry with its evaluation" and "deploys whatever carries the champion alias". I tapped "deploys ..." and then, by a bad row reference, "every model file in Cloud Storage" instead of "still in Model Registry". Result 3 of 5. Sam's own error (not the game's); the feedback shows she was "You said background" on two phrases she thought she had marked. That feedback is good. It told her what she tapped.
- Feedback lines are the best of the level: "Moving 1 label and rerunning the deploy takes minutes." and "Customers are being declined now, so the way back has to be fast." Clear reasons.
- Copy: "How to put the old back." (the decision line in the feedback says "the old model back" elsewhere; small). "moving 1 and rerunning" (missing "label"). "The files being kept means v2 could be uploaded again..." clumsy but understandable. Logged as copy.
- Would-quit? No.

## Entry 143: Unit 4, Level 3, Done and exam check: right

- Done: "Tuesday, 7:06 pm." Live false positives back to 480 per 100k. Mirae: "v3 waits in the registry for a post mortem." Strong, clear close. The "Champion" and "false positives" chips work.
- Copy: "moves back to v2 and the deploy step reruns. 6 minutes later are 480 per 100,000 again, and v3 wait." (grammar: "are" / "wait" with the wrong subject). Logged.
- Exam: "v3 of a fraud model is catching less." WRONG premise: v3 flags more genuine swipes (false positives doubled), it is not "catching less". Sam noticed. Logged as a factual error in the question. Answer "Move the champion alias back to v2, with nothing copied" right. Trap text is clear.
- Exam option labels show stray "i" (modeli, endpointi, championi, aliasi). Known pattern, logged again.
- Teaser: "Next level, 5% first: A better version nobody dares ship."
- Would-quit? No.

## Entry 144: Unit 4, Level 4 "5% first", opening and incident (Play, 70 GB weights on 40 GB GPUs), Not sure, right

- Opening: Yara, "Version 4 is better on last month's swipes. Who is the first customer it declines, and will we know by lunch?" Clear, sharp, the question is a good one. The recap is clear.
- Problem: the level is about rolling out version 4 to a share of customers (shadow / canary). The incident is about Play's open model training on 8 GPUs (weights 70 GB). Unrelated to the level. Sam's view: "I was told about 5%. Now I'm on GPUs." Logged as the same mismatch seen in L1, L3, L4 of this unit. The incident title says "Before we look at the fraud model", which is wrong.
- Incident answer: C split the model's layers across GPUs. Sam marked Not sure; right. Result "Per GPU 18 GB of 40". The explanation ("When the model is too big for one device, split the model itself.") is clear.
- Copy: "The alone still do not fit." (missing "weights").
- Would-quit? No, but she is getting tired of unrelated incidents.

## Entry 145: Unit 4, Level 4, Try it (5% canary of v4), right

- Try it: "same test set swipes" table: v2 caught 84, v4 caught 86, both 480 false positives per 100k. The chart "v2 100% of swipes / v4 0%" is clear. "Canary" and "A/B test" each have a one-line picture. Good.
- Problem: the level's own text says "Fraud v4 beat v2 on the same test set" but the table shows 480 vs 480 false positives. Not a beat on the false-positive number, only +2 caught (86 vs 84). Sam: "a 2-point gain is not a beat". Logged.
- Also the earlier Level 3 showed v2 at 0.91 AUC and 480 false positives; this table shows v2 caught 84, which matches the Serving L1 endpoint "84 of 100". Logged as a possible confusion: two different "84"s.
- Slider: 0%, 5%, 50%, 100% of swipes. Sam picked 5% (form_input value 1). Run it: day one, v4 60,000 swipes, false positives 483 vs 478, slowest 1 in 20 63 ms vs 61. Result "Your pick, right" for the canary.
- Copy: "Fraud v4 beat v2 on the same test set, but those swipes are last month's. Both versions can sit on the one fraud endpoint." Clear.
- Would-quit? No.

## Entry 146: Unit 4, Level 4, Find the clue: 4 of 5 right

- Clue "How the new version first meets live customers." Sam marked "no more than 5% of customers" and "this week". The game also counted "same test set swipes" as deciding, which Sam had marked as background. Her reason ("the comparison is done"). The game's feedback says it decides, because the comparison is done and only live risk is left. Sam accepted the explanation. 4 of 5.
- Nice feedback: "A 5% slice is 60,000 swipes a day, enough for a canary to show trouble fast." Ties back to the day-one numbers.
- Copy: "which an would not a." (garbled: "which an A/B test would not answer"), "would also let.." (cut).
- Would-quit? No.

## Entry 147: Unit 4, Level 4, Done and exam check: right

- Done: "Canary, day 1." Table: v2 1,140,000 swipes, v4 60,000; false positives 478 vs 483; "Wednesday it takes 100%". Sam liked the ending: "nobody outside Kepler noticed the change."
- Done reflection: "Why did a 5% canary suit v4 better than a 50/50 A/B test?" Skipped.
- Exam check: "v4 beat v3 offline." Premise error again: the level has v4 beating v2, not v3 (the Level 3 registry had v3 as the bad one). Logged. Answer "A canary" right; the shadow trap is well explained.
- Done copy: "Its and speed match v2" (missing "false positives"). Logged.
- Teaser: "Next level, What the swipe does not carry: The best feature missing at checkout."
- Would-quit? No. The unit's pattern of "mismatched incident + right answer" is wearing thin, but the core lesson is sound.

## Entry 148: Unit 4, Level 5 "What the swipe does not carry", Try it (Feature Store), right

- Opening: Mirae, "Swipes in the last 10 minutes was the strongest feature in training. At checkout, where does that number come from?" Clear, and the level text is one of the best so far: "the swipe arrives with only an amount, a merchant and a card."
- Try it: "card 4410 at 12:01" table: training tables 2 swipes / $61.20, checkout request "not sent". Sort game: 4 cards to put in boxes. Sam put the swipe count and 30-day average in "It must come from elsewhere", amount and card number in "Checkout sends it". Sort step works well (boxes, "4 to go" counter).
- Terms met before explained: "Feature Store" was explained in the "New on this page" box (pharmacist analogy). "BigQuery" and "Agent Platform" were shown in the Terms row before the pick. "Feature Store" is shown as "Agent Platform Feature Store" in option C, then "Vertex AI Feature Store" in the Learn link (old name). Logged as a naming confusion.
- Result: "Your pick, right." "Feature Store serves the BigQuery feature tables online by card ID." Good. Replay table and "Checkout counts its own way: by its own clock, failed swipes included" is clear.
- Copy: "The top row is what the learned from" (missing "model"), "The fraud learned from ... in the last 10 mi.." (cut), "How does the get the card's history" (missing "model").
- Teaser on Sam's side: a "Why not" block explains the wrong options. Good.
- Would-quit? No.

## Entry 149: Unit 4, Level 5, Find the clue: 4 of 5

- Sam marked "at most 100 ms", "exactly as in training" and the 30-day/10-minute phrase as deciding. The game counted "80 million cards" as "could go either way" and said the 10-minute phrase decides it. Result 4 of 5. Sam found the "could go either way" label confusing: the game says the size is "mostly background" but also "points toward Feature Store". Logged as an unclear label.
- The clue feedback is good: each phrase gets a reason. The "Decides it / Background / Could go either way" chips work.
- Copy: "So many cards could argue for ... which points toward But the ." (cut, missing the answer name). "Counting the same way as in rules out" (missing "training"). Logged.
- Would-quit? No.

## Entry 150: Unit 4, Level 5, Done and true/false set: 3 of 3

- Done: "Friday night rush", card 9021, a stolen card with 14 small swipes; Feature Store "hands the model the same count training used". Strong story, the best use of the team in the unit. Live caught 84 of 100 vs test 85 of 100 (Entry 148 showed v2 at 84 caught; this is a second "84"). Logged as a number to check.
- Done reflection skipped.
- True/false: "A BigQuery query is fast enough for a 100 ms checkout" (False), "Feature Store serves a card's last 30 days of spending" (True), "Rebuilding features in the calling app keeps them in step" (False). Result "All 3 right". The feedback ("A query takes seconds") is clear. Small concern: "last 30 days of spending" is an average, not a list of spending; Sam guessed True and was marked right. Logged as an imprecise true statement.
- Copy: "at time" for "at prediction time" (cut), "Rebuilding in the calling app keeps them in step with" (missing "training"), the Done text is clear.
- Teaser: "Next level, Payday noon: Checkout timeouts at noon."
- Would-quit? No.

## Entry 151: Unit 4, Level 6 "Payday noon", opening and incident (Market price chat, RAG), Sure, right

- Opening: Tobi, "900 swipes a second. At 12:04 checkout timed out on 3,100 people." Good, urgent, clear. "Replica" and "Autoscaling" are explained in New on this page with one-line analogies.
- Problem: a mismatch again. Level is about scaling for load (replicas, autoscaling). The incident is about Market's chatbot quoting old prices (RAG / grounding). Sam: "Price chat, then payday?" Logged.
- The "Start" click once landed on a stale ref and did nothing; a fresh find fixed it. Logged as a UX glitch (no feedback when the button is missed).
- Incident answer: A ground answers on live catalog with RAG. Sure, right. Result "Resolved in 0:04". Feedback is clear. Sam notes the incident itself is good teaching, but it belongs in another level.
- Would-quit? No.

## Entry 152: Unit 4, Level 6, Try it (autoscaling, right)

- Try it: p50/p95 chart at payday noon, replicas 1 to 2. Sam tapped "The count: at most 2, for 900 swipes a second" as the fault, then autoscaling min 3 / max 20 / 60% CPU. Result "Your pick, right". "From 11:50 replicas go 3, 6, 11. p95 holds at 58 ms." Clear.
- Copy problems: "The model: each answer takes heavy math" shows as "The modeli:" (stray i again). Fault row label "The count: at most 2" differs from the Try it text ("The replicai count", stray i). Fault options read as a hint but "Autoscaling: min 3, max 20" is pre-written as the answer, so the choice is almost given.
- Mismatch: the level says "1 replica, at most 2" but the autoscaling pick goes to 20. The text "at most 2" still on the page. Sam asks: "which is it?"
- Would-quit? No. Easiest pick of the unit so far, and the "Why not" text is good ("A bigger machine still caps out and bills the same at 3 am").

## Entry 153: Unit 4, Level 6, Find the clue: 4 of 5

- Sam marked "900 a second at payday noon" and "first swipe of the morning" as deciding; left "never cross the public internet" as background. The game says it decides (a private endpoint). Sam missed it: she read the internet line as a security note, not a sizing choice. That is her miss; the feedback taught it. Logged.
- Feedback ("Autoscaling, min 3 max 20, behind a private endpoint.") pulls the Try-it and Find-the-clue pieces together. Good.
- Copy: "so size does not change how the scales." (missing "endpoint"). "the needs enough copies at the peak" (missing "endpoint"). "Quiet nights could suggest shrinking..." OK.
- Would-quit? No.

## Entry 154: Unit 4, Level 6, Done and exam check: right

- Done: "Payday noon." Replicas 3 to 11, p95 58 ms. Clear. Good ending for the level.
- Exam: "At the payday peak an endpoint gets 900 requests a second... What do you change?" Four options. Autoscale is right. But "Put the endpoint behind Private Service Connect" is also a plausible change (it is a real part of this setup) and is not a fault for the queue. Sam found the question ambiguous; the game marked the autoscale answer right and the trap text only addresses the "bigger machine" option. Logged as an ambiguous exam question.
- Exam options show "GPUi", "replicai", "endpointi", "Autoscale replicasi" (stray i). Known pattern. Logged again.
- Copy: "At the payday peak an endpoint" fine; "...an gets" in the other rendering. Logged.
- Teaser: "Next level, Smaller, then faster: A better model too slow for checkout."
- Would-quit? No.

## Entry 155: Unit 4, Level 7 "Smaller, then faster", opening and incident (Bank overnight scores, batch), Sure, right

- Opening: Oskar, "The deep network catches 3 more frauds in 100. On GPUs it adds $2,100 a month. A fraud costs us $400." The money framing works for Sam: she can do the sum. Good.
- "Distillation (distill)" is in New on this page with a student analogy. "deep network" and "GPUs" are in the level text as terms. Fine.
- Problem: the incident is Bank's loan-applicant batch scoring, and its title says it "needs what you learned in 100 milliseconds". The lesson is a batch job, which contradicts the 100 ms lesson. Sam: "Batch is the opposite of 100 ms, why is it linked?" Logged as a mismatch.
- Incident answer: C, batch job. Sure, right. Result "Resolved in 0:04". "Done by 1:40" is clear.
- Copy: "The answers 48,000 calls in an hour, then sits idle for 23. Its are billed all day." (garbled: "The endpoint answers 48,000 calls in an hour, then sits idle for 23 hours. Its replicas are billed all day.")
- Would-quit? No.

## Entry 156: Unit 4, Level 7, Try it (8-bit quantization), right

- Try it: chart rows (model size 1.2 GB, p95 160 ms off target, caught 87, bill $700) with a slider "Bits per weight: 32 (today)". Sam moved it one step to 8 bits (form_input; the slider's steps were not labelled in the page text until moved). Result: 0.3 GB, p95 72 ms, caught 86, bill $700. "Your pick, right."
- Problem: the slider step names are not visible until moved (Sam could not see the other steps before choosing). Logged.
- Problem: the level text says "Recall must stay at 85 in 100 or more", while the Try-it table says "Caught of 100: 87, at least 85". Fine. But the "Why not" text says GPUs cost "4 times the bill" and the game never shows that number. Logged as an unverifiable claim.
- Problem: the Try-it card shows "Caught of 100" and the Done/feedback calls the same thing "recall". Two names. Logged.
- Copy: "3 weeks of and evaluation. The student answers in 20 ms but catches 84, no better than the trees it." (garbled), "Mirae's catches more fraud than the trees, but on the it is too slow" (missing "CPU replicas"; in the other copy, "Mirae's deep network"), "Drag how many bits each of the network's is stored in, on the same" (cut off).
- Would-quit? No.

## Entry 157: Unit 4, Level 7, Find the clue: 5 of 5

- Sam marked "100 ms", "by one point at most" and "cannot grow" as deciding; the rest as background. The game matched all five ("5 of 5 sorted the same way as the team"). Strongest clue step so far. Sam felt she had reasoned it out, not guessed.
- Feedback is clear, each phrase gets a reason, and "trained on GPUs" is explained as a trap (training hardware does not decide serving hardware). Good teaching.
- Copy: "A bill that cannot grow rules out paying for" (missing "GPU replicas", which appear on the next line), "hardware does not decide servi.." (cut), "Depth alone does not say how to make the faster." (missing "model").
- Would-quit? No.

## Entry 158: Unit 4, Level 7, Done and exam check: right

- Done: "The month end bill." Caught 86, p95 72 ms, bill $700. Oskar's line "The 8 bit network catches 86 in 100 at 72 ms on the same The serving bill is $700" (broken sentence, missing a full stop and "CPU replicas"). Logged.
- Done question: "Why was quantizing the network a better way to reach 100 ms than moving it to GPUs?" skipped (optional).
- Exam: "A boosted tree model must answer under steady load... Which hardware serves it?" Plain CPU replicas, right. The trap text for "GPU replicas, since GPUs are faster" is good. Exam options show stray i ("TPUi", "CPUi", "GPUi", "GPUsi"); "since are faster" (missing "GPUs"). Logged.
- Teaser: "Next: the launch. Build the whole system from blank." Good hand-off to Launch 4.
- Note: Sam's Unit 4 "Models you can vouch for: 3 of 6" has not moved since Unit 3 Launch 3. Logged as "nothing has changed on the score, so Sam does not know which model she is vouching for."
- Would-quit? No.

## Entry 159: Unit 4, Launch 4 "Build the whole system, from blank" (built and launched, 5 of 5 checks)

- Opening: "Build it all from blank", model 4 of 6, Tycho Bank. The brief is long but clear: four tickets (Mirae, Tobi, Oskar, Yara) with named numbers. Sam read it twice and felt the brief was fair. "Twist: payday noon is 22 times the night" is a good hook.
- Problem: the Launch brief says "One fact here changes an answer from the levels" and "New on this page" only gives Cloud Run, though the fraud check uses Private Service Connect, Feature Store, quantized CPU, canary. Those names are not explained on the page (they were taught in the levels). Acceptable for a launch; Sam noted she had to think back.
- Build, with Sam's picks and the parts' prices (running total): Private endpoint PSC $460 → Feature Store $380 (card history) → Deep net 8 bit CPU $350 → Autoscale 2 to 20 $700 → Canary 5% $50. Monthly bill $1,940 of $2,500. The parts panel has "Choose" buttons that open lists; the lists are clear and show the prices.
- Copy/UX: the Choose button and the part panel first showed "not built" with no clue that the clicks would open a list; after the click, the list opened in the same panel. Fine.
- Result: "Best: 5 of 5 checks". "Caught of 100 86, at least 80, on target"; "Answer in time yes, under 100 ms"; "Bill $1,940 a month, at most $2,500". "Models you can vouch for: 4 of 6" (up from 3). Sam finally sees a score move. Good.
- Note: the result screen had no mid-month event on this launch (unlike Launches 2 and 3), at least not in the text I read. Logged.
- Note: the Launch parts list mixes "Autoscale 2 to 20" (a value the levels did not teach: min 2, max 20, while the Level 6 pick was min 3). Sam chose min 2 because the price was lower. Logged as a detail to check.
- Would-quit? No. This is the first build she is proud of.

## Usage (before Unit 5 check)
- 5-hour 44% (resets in about 4h 11m), weekly all models 85% (resets in about 4d 1h). Caps: 50% and 90%. Context about 54%.

## Entry 160: Unit 5 "Pipelines", Level 1 "Twice the same way", opening and incident (Play LightGBM, custom container), Sure, right

- New unit opened ("Pipelines"). Usage was 44% (5-hour) before it, under the 50% cap. Cleared to continue.
- Opening: the ticket is clear ("retrain the returns model every week, the same way, with a record of what made each version"). Problem: "Previously at Tycho" shows Bank's fraud network with "autoscale 3 to 20", but Sam's Launch 4 build was "autoscale 2 to 20". Logged as a state mismatch.
- New terms on the opening: "DAG on Managed Service for Apache Airflow: like an airport's departure board" (explained in New on this page). "Week 7. Paged while you were at Play" is a side card. OK.
- Incident: Play's LightGBM 4.3 ranker. Sam chose B, a custom container, Sure: right. "The server answers health checks and predictions on the routes" is clear.
- Problem: the incident uses "model.txt", "health check", "predict route" before they are explained here. Sam guessed from the previous unit's "box it ships in". Logged.
- Copy: "Prebuilt containers cover and This one cannot load a LightGBM file. The passes; every fails." (missing words "TensorFlow, PyTorch..." and "the prebuilt"), "each query takes about 2 second.." (double period, plural).
- Would-quit? No, but she sees the incident is about Play again.

## Entry 161: Unit 5, Level 1, Try it (Agent Platform Pipelines, right after my own mis-tap)

- My mistake (playtester, not the game): the first tap landed on option B (Airflow DAG) because I used the wrong option ref. The game showed "Your pick, missed" and "Here is what happens" (4 tasks run each Sunday, no record). I used "Change my pick", then the correct option A, then "Run it again". Logged as my error; the game's undo path worked.
- Problem (game): after the re-pick, the tags still read "Your first pick, missed" and "Your second pick" next to the correct pick. Confusing. Sam wondered if her second pick counted as wrong.
- The Try-it itself is clear: a lineage table (data, settings, test set) and "returns v2 traced to its orders" as the decider. The "That one works" and "Why not the other one" copy is strong. The Airflow line says it "is the right home when the ML step is one task in a wider data schedule", which is a useful nuance.
- Terms: "DAG on Managed Service for Apache Airflow" (airport departure board analogy), "Ray cluster" (crew analogy), "ML Metadata" (in the result card), "lineage" (in the table). Each explained in the Picture-it card, but "Agent Platform Pipelines" and "component" are explained only by one sentence in the level text. OK.
- Copy: "Your second pick" (wrong label), "The whole job is ML steps, and the ask is a record of what made each model. ... Airflow is" fine. "runs them serverlessly and re.." (cut), "spreads Python over many machines, but these steps are that already runs." (garbled), "The cluster bills all we.." (cut).
- Would-quit? No.

## Entry 162: Unit 5, Level 1, Find the clue 4 of 4, Done and true/false 3 of 3

- Clue: Sam marked "4 ML steps" and "each model traced back" as deciding. The game also counted "runs Airflow" as "could go either way" (it argues a team could host it there). Sam found the explanation useful, not confusing. Strong.
- Done: "Sunday, 2:41 am". Run log, "returns-weekly, 41 min". Lineage card (data, settings, 72 in 100). The "It works, with the best pick" label is nice, though it reads oddly after her mis-tap.
- Done reflection skipped.
- True/false: "Ray is a scheduler for weekly data jobs" (False), "Agent Platform Pipelines records what made each model" (True), "Airflow keeps a record of the data behind each model" (False). All 3 right; feedback clear.
- Copy: "is a scheduler for weekly data jobs." fine. Done text "Next level, Do not pull it twice: Every run pays for the same pull." ok.
- Would-quit? No.

## Entry 163: Unit 5, Level 2 "Do not pull it twice", opening and incident (Freight DAG, Airflow), Sure, right

- Opening: Oskar, "Each run pulls 2 years of orders again: 40 minutes, $18 of a $21 run. Mirae ran it 11 times yesterday. That is $231 for one edit." Good money hook (Sam can do that sum). "enable_caching=False: like boiling fresh stock for every dish" is a clear analogy.
- The opening's "Where this sits" map shows "Pull orders: dated snapshot" which is fine.
- Incident: Freight's nightly DAG; "Where does the retrain run?" Answer A (leave it in the existing DAG). Sam: right. The feedback ("Pipelines is the usual home for ML steps. Here the retrain is one task in a wider data schedule") is a good reversal of Level 1. Sam felt the game had taught her a rule and then tested her on its exception. Strong.
- Problem: the incident says "needs what you learned in Twice the same way" which is Level 1 (good). But the Level 1 Try-it result said "Airflow is the right home when the ML step is one task in a wider data schedule" so this is consistent. Logged as a good pair.
- Copy: "Freight's nightly schedule: 38 data tasks across and already on Airflow. Task 39 retrains the lat..." (cut off in the incident report text, "Cloud Storage, Spark and BigQuery" dropped).
- Would-quit? No.

## Entry 164: Unit 5, Level 2, Try it (execution caching, right)

- Try it: "Yesterday's runs" table (runs 1, 2, 11: pull 40 min, train 6, evaluate 2, $21), "Spent yesterday $231". Strong money framing again.
- Sort step: "Reuse the last output" vs "Run again" for 4 cards (pull from dated snapshot, morning pull from the live table, evaluate with new code, train on same rows). Sam put dated pull and train in reuse; morning pull and evaluate in run again. The game's "Run it" result: run 12 pulls and trains cached, evaluate 2 min, $2. "Your pick, right". 
- Problems: (1) the sort screen is hard to read: after each drop, the cards show "Reuse the last output" and "Run again" buttons inside every card, and the headers are reused as card labels. Sam could not tell at a glance which column each card was in; she needed a screenshot. (2) There is a fifth blank "Reuse / Run again" row in the page text that does not match any card. (3) The "4 to go" counter stayed at 4 while cards were moved, which is confusing.
- Feedback: "A cached step is skipped when its inputs, output definition and component spec match an earlier execution." The reason is clear, and the one-line difference from "Caching off is right only for a step whose same inputs can give a different answer" is good teaching.
- Copy: "Fresh, and the same 40 minutes on the same snapshot each time. Today's 10 edits cost $210 and most o" (cut), "The steps ." (space before the period), "pipelinei:" (stray i).
- Would-quit? No.

## Entry 165: Unit 5, Level 2, Done and exam check: right

- Done: "Thursday, 11 runs." Pull ran once, reused 10 times, $41 for the day, not $231. Clear money story; Oskar's line "Turn caching on. A step whose inputs did not change should not run twice." Good.
- Inconsistency: the Try-it said "Run 12" with pull and train cached; the Done says "Thursday, 11 runs" with run 2 and run 11 cached. Sam noticed the run numbers do not match. Logged.
- Done reflection: "Why was it safe to reuse the pull step's output?" skipped (optional).
- Exam: "A pipeline pulls the same dated snapshot on every run... How do you stop paying for the pull?" Answer "Turn on execution caching" right. The trap ("Keep the step names the same") is a good distractor.
- Exam choices show stray "i" ("pipelinei", "execution cachingi") and "Rebuild the from a template" (missing "pipeline", which Sam could only read from the stray "pipeline" button).
- Teaser: "Next level, Check the rows, then the model: A retrain shipped a broken model."
- Would-quit? No.

## Entry 166: Unit 5, Level 3 "Check the rows, then the model", opening and incident (Bank retrain, upload as v4), Sure, right

- Opening: a Monday-after-deploy incident report, "returns-weekly 02:41: deployed returns v7. 06:15: 3,400 orders scored, 3,390 flagged." Strong hook. Sam understood "flagged almost every order tells the warehouse nothing" right away.
- "Data validation" and "Drift alert" are in New on this page, with analogies. Good.
- Problem: the level title is "Check the rows, then the model" and the opening is about a broken deploy, but the incident for this level is Bank's fraud retrain (Model Registry). Sam: "Which is it, rows or versions?" Logged as the usual mismatch.
- Incident: A (upload as v4, champion stays on v2). Sure, right. "Resolved in 0:06". The feedback is clear.
- Copy: "I retrained fraud on April swipes. Same same 0.92 on May." ("Same same" is a typo or a joke; logged as unclear). Incident text cut off "Where does it go, and does it go live t...".
- Would-quit? No.

## Entry 167: Unit 5, Level 3, Try it (sort steps, then data validation), right

- Sort step: "Order the weekly run so a week like this stops as early as it can." Four blocks with up and down arrows. Sam's first order was wrong (Train first). Sam moved Pull to the top and Train down. The arrows are small and the result text says "Your order is set" after each move, which is easy to miss. It took 4 clicks to get Pull, Check, Train, Compare. Logged as a fiddly control (not a broken one).
- Pick: B data validation after the pull. "Your pick, right." Result "Run stopped at 2:04: anomaly in past_returns." The before/after panel (pull 280,000 orders; validate: past returns 38% empty; train not run; champion v6 still scoring) is clear and strong.
- Copy: "Sunday the pulled the week's orders" (missing "pipeline"), "Compare v7 with v6, the on the same orders" (missing "champion... test set"), "The step compares the new rows w." (cut), "the ." (missing word).
- The "Why not" text introduces new numbers: "v7 catches 52 in 100 against v6's 72". Not seen before on this screen (Serving used 72 as v2's catch rate, not v6). Sam: "Which number is v6?" Logged.
- Would-quit? No. This is a good level: the Sort and the Try-it both teach something real.

## Entry 168: Unit 5, Level 3, Find the clue: 5 of 5

- Sam marked "export changed a column" and "beats the champion" as deciding. The game agreed on all five. Clean.
- Feedback is clear. Copy: "It describes an before deploy." (garbled: "an evaluation gate before deploy"). Logged.
- Would-quit? No.

## Entry 169: Unit 5, Level 3, Done and exam check: right

- Done: "2 Sundays." Table: Dec 13 stopped at validate (past_returns 38% empty, v6 kept); Dec 20 none (v8 74 against v6 72, shipped). Clean, and the story ends well.
- Problem: the Done table says v8 on Dec 20, but the Try-it and the clue screens had v7 (52 in 100 in the "Why not" text). Sam: "Is it v7 or v8? And is the champion 72 or 52?" Logged as a numbers conflict.
- Done reflection skipped. Done copy is clean: "Data validation after the pull, and a gate against the champion before deploy."
- Exam: "A pipeline retrains every week on an export whose columns changed twice this year. What stops a bad model shipping?" Answer "Validate the rows, then compare models on the same test set" (right). The trap "Score the new model on its own training rows" is well explained.
- Exam options show stray "i" ("modeli", "trainingi", "drifti", "evaluation gatei") and the question text is cut ("What stops a bad shippin.."). The "Only an evaluation gate" option is a good distractor.
- Teaser: "Next level, 1 number, 2 paths: Test set and live disagree."
- Would-quit? No.

## Entry 170: Unit 5, Level 4 "1 number, 2 paths", opening and incident (Market rec-a vs rec-b, A/B test), Sure, right

- Opening: Mirae, "72 in 100 caught. Live at checkout, 49. Same same week. Where does the gap come from?" Strong hook, but "49" is a new live number (not explained); "Same same week" again. Sam: "49 of what?" Logged.
- "This level": "blocked 2 versions this month" (the earlier levels showed one block). Fine.
- Problem: the level is about why live is worse than test ("1 number, 2 paths", a train/serve gap or a data gap). The incident is about choosing a rollout method for two recommenders (A/B). Sam: "That is a different question." Logged as the usual mismatch.
- Incident: B 50/50 for 2 weeks, basket value. Sure, right. Table: rec-a 410,000 shoppers $48.20; rec-b 409,000 $51.30. "$3.10 bigger" checks out. A clear, numeric win.
- Copy: "...the gap holds a..." (cut), "Why not the other 2" fine.
- Would-quit? No, but she is noticing the lessons now feel loosely linked to each level.

## Entry 171: Unit 5, Level 4, Try it (one feature table, right)

- Try it: "Shopper 5521, one feature, 2 paths": training SQL 3 returns, score 0.41; checkout Java 1 return, score 0.12. Sam saw the score gap at once. Strong, concrete.
- Problem: the table says the checkout path reads "1" return, but the Try-it result after the pick says "checkout 3 ... 0.41". That is the fixed version, so it is fine, but the first table shows the Java bug and the post-fix view does not show the change in the number. Sam can follow it, just.
- Options: A "Move the count into TRANSFORM" is a distractor (the TRANSFORM note on screen explains why it fails). B "Write the count once in Python" is a close second. C "One feature table, served by Feature Store" right. Sam picked C; the "Why not" text explains B: "still has to fetch 90 days of history while the shopper waits". Good.
- Result: "Shopper 5521 reads 3 on both paths. The lookup takes 6 ms. Live caught climbs to 71 in 100." But Entry 170's live tile was "49 in 100, at least 72", and 71 is still under 72 (off target). The Try-it does not say so. Sam: "71 is still short of the target, yet it says 'It works'." Logged as a mismatch.
- Copy: "the same the count of their returns" (garbled), "Both rows are the same shopper, number 5521, and the same feature" fine.
- Would-quit? No.

## Entry 172: Unit 5, Level 4, Find the clue: 3 of 5 (my misses)

- Sam marked "300 ms", "in SQL over the orders table" and "written in Java" as deciding. The game: 300 ms decides; "returns in the last 90 days" decides (which Sam marked background); SQL is "could go either way"; Java is background. So Sam marked Java (wrong) and missed "returns in the last 90 days" (wrong). Both are her misreadings, logged as hers.
- The feedback is good and says why: the count is the thing to define once. "The language of the copy is not the problem, the copy is." Clear.
- Problem (game): the "You said it decides it" tag on Java is clear, but the "You said background" on the 90 days phrase reads as if it were a small thing. Fine.
- Copy: "Read as background, where the count is computed today does not matter. Read as a pointer, this is on..." (cut), "...this is one of 2 separate copies of the count" fine.
- Would-quit? No.

## Entry 173: Unit 5, Level 4, Done and true/false 3 of 3

- Done: "Friday at checkout." Shopper 5521 reads 3 on both paths, in 6 ms; test set 72, live 71, "within 2 of 72, on target". Good closure, and the "2 numbers that agree" line is the best phrasing of the arc so far.
- Problem: the "Built" card says "Returns in the last 90 days, defined once in a feature table" and the live number 71 is still under 72 by one point... it is "within 2", which is a generous target. Sam notes the target was "at least 72" in Try it and now "within 2 of 72". The target changed between screens. Logged as a moving target.
- Done reflection: "Why did one feature table close the gap when a shared function could not?" skipped (optional).
- True/false: "TRANSFORM can count a shopper's returns in the last 90 days" (False), "Feature Store can serve a value built from other rows" (True), "A feature built in 2 places can drift apart" (True). All 3 right. The "why it is false" line is clear.
- Copy: "A built in 2 places can apart between and serving." (T/F wording is missing words: "drift" and "training"). "At checkout, live, the now catches 71 in 100" (the "model" word is missing). Logged.
- Teaser: "Next level, Before the returns come in: ... Labels a month late, and nothing that starts a retrain." Clear.
- Would-quit? No.

## Entry 174: Unit 5, Level 5 "Before the returns come in", opening (not yet started)

- Level 4 Continue reached Level 5. Opening: Mirae/ticket "never again 3 weeks of a wrong returns model. Shoppers will change again in spring." Week 7 page: "Paged while you were at Play: Market's returns model (tap to read)". The "On call" card shows "Returns caught: 72 to 41 in 100; Unseen for: 3 weeks; Cost to Market: $38,000". Strong, concrete stakes.
- Copy: "returns kept scoring them like October ." (stray space before period), "Asked: never again 3 weeks of a wrong returns Shoppers will change again in spring." (missing "model" and a full stop). "Tycho Market's next busy season" fine.
- New terms: "Quality trigger", "Drift trigger", "Schedule trigger" (each with a teacher analogy). Sam: "trigger, what is that? The teacher analogies help, but I still do not know what triggers the retrain." Logged.
- "This level" says "One new idea to try, then a clue to find (you can skip it)" and no incident. This is the first level in Unit 5 that skips the incident (not a problem, but it breaks the pattern).
- Would-quit? No. Usage check at this point: 5-hour 48% (cap 50%), weekly 86% (cap 90%). Next step is Start.

## Entry 175: Unit 5, Level 5, Try it (retrain trigger), missed, then best pick shown

- Try it: a chart (basket size, week 4 vs training; caught in 100 by week, dropping 72 to 41 and "shoppers shift") plus one question, "What should start the retrain?" Sam read the chart fine. The question is a slider ("Retrain starts: The 1st / Day 2 / Day 31").
- Sam's first hiccup: the slider has three stops, labelled "The 1st", "Day 2", "Day 31", but the status below it says "Caught under 70 on newly labeled orders" at the end. The label and the description do not match. Sam: "What does Day 31 mean here?" Logged as a label mismatch.
- Then the options appeared as three buttons, A "A schedule: the 1st of each month", B "Start a retrain when caught falls under 70", C "Drift in the inputs crossing 0.3". The slider had not offered C. Sam picked B (the quality trigger, which she thought was the answer). Result: "Your pick, missed", yet the text says "The right signal, a month late." Contradiction: right signal, marked missed. Logged as a confusing verdict.
- "Show me the best pick": C (drift, as soon as it happens). "Caught: 66" with drift; "Caught: 43" for schedule; the text says quality trigger fires on day 31. Clear enough, with a good reason ("labels 30 days late, so a quality trigger fires a month after the harm"). Sam: "Now I get it: labels come late, inputs are there on day one." Good teaching.
- Problem: the terms "drift score", "CT", "pipeline", "threshold", "monitor" were used before being explained. "CT (continuous training)" was spelled out in the same paragraph. Logged.
- Copy: "...the gap crosses a line" fine; "the pipeline retrains with last December in the rows" fine; "A drift score runs from 0 ... to 1" fine.
- Would-quit? No, but the slider-then-buttons switch is confusing.

## Entry 176: Unit 5, Level 5, Find the clue: 5 of 5

- Sam marked "up to 30 days after the order" and "shows in basket size within days" as deciding. The game agreed on all five, with "$21" as "could go either way". Clean.
- Copy: "Retrain when input drift crosses the threshold; the labels come too late to start it." (fine). "Read as background, cheap runs make any trigger affordable..." fine.
- Note: the clue step has no visible "Step 3 of 3" issue; the step counter reads "Step 2 of 3" on the clue. OK.
- Would-quit? No.

## Entry 177: Unit 5, Level 5, Done and exam check: right

- Done: "Spring sale, day 2." Chart "spring sale, by day" (drift 0.42, retrain line at 0.3, retrain started day 2). The Done story is clean and visual. Copy: "The starts itself, the new version clears the .." (missing "pipeline", cut text). "Built" line says "A drift alert on basket size and category": category was never shown in Try it or the clue. Logged as an over-claim.
- Done reflection (optional) skipped.
- Exam: "Returns arrive up to 30 days late, and shoppers change mid month. What should start the retrain?" Sam picked "Input drift in what orders look like" (right). Trap "A drop in quality, measured on returns" explained: "Quality needs the returns, so it fires a month late." Good.
- Copy: option "Input drifti in what orders look like" (stray "i" again, and the word "drift" is a term link). Exam says "shoppers change mid month" while Try-it said "twice a year". Minor.
- Would-quit? No. Next: Launch 5 ("Pipelines" launch). Usage check first (see below).

## Entry 178: Unit 5, Level 6 "Test the code, train the model", opening (not yet started)

- Continue from Level 5 went straight to Level 6 (no Launch 5 screen yet). So Unit 5 has Levels 1-6 before its launch; the map needs to show Launch 5 after this.
- Opening: Tobi, product engineer: "Kepler ships pipeline code twice a week. Sunday's run died at 2:03 on a change nobody tested. I promised Market Monday." Strong, concrete, and it names the stakes (a broken run).
- "New on this page": "Continuous training: like a bakery that bakes when the shelves run low." The analogy is clear, but this is the 3rd analogy card in a row and they are starting to feel like a list. Sam: "Fine, but I'd like one that says what it does in the pipeline."
- Copy: "Tobi, the product engineer, has promised Tycho Market an answer by Monday" fine. "a shift in what they buy now brings a new version within a day" fine.
- Diagram: "CT" and "Drift trigger over 0.3 starts a run" labels now appear on the pipeline strip (drift trigger appears for the first time as a box). Good continuity.
- Would-quit? No.
- Usage: 5-hour 48%, weekly 86% (before this level).

## Entry 179: Unit 5, Level 6, incident (train only on closed windows), Sure, right

- Incident: a ticket with order 99120 (coats, $48, "returned? LABEL" blank, "return window closes in 24 days") and a 10,000-order test table (232 caught, 168 missed, 600 false positive, 9,000 rightly left). Sam: "The order row is useful, but 'LABEL' in the header is a term I have not met (it was used in earlier levels as 'returned?label'), and I still do not know it means the answer." Logged.
- Question: "Which orders should the retrain learn from?" A "Only orders whose 30 day window has closed" (right, Sure). The Mirae line "a label is the answer only once it can no longer change" explains it.
- Numbers check: before 232 of 400 caught = 58 (matches the text "Caught fell to 58"); after 288 of 400 = 72 (matches). The 10,000 table adds up (9,600 kept, 400 returns). Good.
- Copy: "Sunday's retrain read every order up to Saturday night, 31,000 of them from the last 30 days, and counted each with no return as kept." clean.
- The incident's "Terms: drift" appears, and the term was earlier explained. Fine.
- Would-quit? No. Clear, short, and it ties back to the earlier level.

## Entry 180: Unit 5, Level 6, Try it (order the steps, Cloud Build trigger), right

- Sort step: "What do you add?" Four blocks in order: Sunday retrain, commit, deploy, Cloud Build test (as the picture showed). Sam had to work out the order: commit, then test, then deploy, then retrain. It took 4 clicks (Move up and Move down). The "Your order is set" line appears after each move, and "Keep this order" is gone. Same cue as Level 3. Sam: "I used the arrows and it worked, but the arrows are tiny and the blocks change under me."
- Copy in the sort: the blocks show "The compiled and its step images are deployed" (missing "pipeline"), "Sunday at 2:00, the retrains the returns" (missing "pipeline" and "model"), "runs the tests on the code" (the "Cloud Build" word is a term button; the sentence lost its subject). Logged as broken block text.
- Options: A evaluation gate, B "A Cloud Build trigger that tests each commit" (right), C "continuous training catch it". Sam picked B. Result: "Build failed: test_price_bands, KeyError price_band." Before/after strip: commit Thursday 14:10 → Cloud Build test failed → no new image → production unchanged. Clear and good.
- "It works": "Thursday at 14:13 the commit fails its test in 3 minutes, naming price_band. Nothing broken reaches Sunday." Good payoff.
- Copy: "In ML, tests the code and how the steps fit together on each commit, and deploys the first to te..." (cut off).
- Would-quit? No. This is the level where Sam first sees a Kepler-side (software) idea. Clean.

## Entry 181: Unit 5, Level 6, Find the clue: 5 of 5

- Sam marked "changes pipeline code twice a week", "an untested change broke a Sunday run" and "in an online code store" as deciding. Game: first two right; code store "could go either way" (Sam's guess was fair). "has 6 people" and "retrains itself on drift" background. 5 of 5 by the game's standard. Clean.
- Copy broken: "Each change needs tests and a build, which is (checking every change automatically) on Cloud Build." (garbled), "Retraining on is CT ( and it tests models, not code." (missing word and missing bracket), "the code sits ." (missing word). The clue explanations are the best of the unit, but these three need a proof read.
- Would-quit? No.

## Entry 182: Unit 5, Level 6, Done and exam check: right

- Done: "Thursday, 14:13." Cloud Build log: 14:10 commit (rename price_band), 14:13 test (test_price_bands failed), deploy (not run; production unchanged). The log format is the clearest "what happened" card of the unit. Good.
- Done copy: "...Sunday's run never saw i..." (cut off), "12 commits this fortnight, all tested" fine. "Built: test, build into Artifact Registry, deploy the pipeline to test then production" fine.
- Reflection: "Why does the pipeline code need its own test on each commit, apart from the retrain?" skipped (optional).
- Exam: "A commit broke the train step, and nobody knew until Sunday's retrain failed. What would have caught it on the day?" Sam picked "CI: Cloud Build tests the feature code on each commit" (right). The trap "CT: the Sunday retrain itself" is explained ("It found the break days late").
- Exam copy: options show stray "i" ("evaluation gatei", "CDi:", "pipelinei", "featurei"). Also "The before deploy" is the wrong word order for option A (should read "before deploy"). Logged.
- Feedback line "Next:" is cut: "the launch. Build the whole system from blank." The next step is the Unit 5 launch.
- Would-quit? No.

## Entry 183: Unit 5 Launch 5 "Build the whole system, from blank", built and launched: 4 of 4 checks

- Launch brief: long, with 4 team tickets (Mirae 70 of 100 caught and gate; Tobi new version in 7 days; Oskar under $450 a month; Market's $38,000 cost). Sam: "This is the first brief with a real money limit and four people with four different numbers. It is clear what I am being judged on." Clean.
- Problem: the brief says "One fact in this brief changes an answer from the levels", but it never says which fact. Sam: "Which fact? I cannot tell." Logged.
- Problem: the left panel "New on this page" introduces Artifact and Pub/Sub, but Pub/Sub is not used in any level before this. Explained as "like a post office", which helped.
- Parts Sam chose: What runs the steps: Agent Platform Pipelines ($60). Rows: "6 months of orders whose 30 day window has closed" ($30). Checks: "Data validation and the evaluation gate" ($35). Trigger: "Input drift over 0.3, through Pub/Sub" ($110). Code path: "Cloud Build trigger: tests, images, test project, then production" ($25). Bill $260, budget $450.
- Good: each part shows its price, and the monthly bill updates as you pick. The "Choose" buttons stay visible. The part-chooser is clear.
- Glitch: "Throw a part sideways, or press Delete on it" is the hint text; the click target is only the option, not the part. Fine.
- Result: "Best: 4 of 4 checks". Caught of 100: 72 (at least 70, on target). New version after a shift: in time, within 7 days, on target. Bill $260 a month (at most $450, on target). Status: "4 of 4 checks passed. The returns model retrains itself and ships only when it beats the champion." "Models you can vouch for: 5 of 6" (up from 4).
- Launch copy: "Story week 12 of 13" shown after launch.
- Would-quit? No. Good payoff.
- The launch did not show a mid-month event this time (not seen so far).

## Entry 184: Unit 6 "Watching" opens; Level 1 "Before the labels come", opening (not yet started)

- Launch 5 result left the map. Watching opened with "On call is quiet", then "Your next level opens with one of your ideas, back as an incident." Strong framing (the On call idea is clear). Practice check opened too ("15 exam style questions ... It never blocks the path"), which I am not taking yet.
- Map: Watching has 6 levels (1 "Before the labels come", 2 "Same messages, new answer", 3 "Who gets the worse answer", 4 "Why this one", 5 "Both sides of the assistant", 6 "Good enough, and cheaper") and a Launch "Build it all from blank". Levels 2 and 3 are locked ("Opens after the level before"). Sam: "Six levels plus a launch. That is a lot to still have to do in one week."
- Level 1 opening: Oskar: "Watching costs $40 a month. Market had none, and its 3 wrong weeks cost it $38,000. Price Care's properly." (broken sentence: "Price Care's properly" is missing words). Logged.
- "New team: Tycho Care ... Its models reach patients." Good new context.
- "Previously at Tycho": the Market returns pipeline, a recap card with its own diagram. Sam: "Good; I see what I built. I think the diagram is a memory aid rather than a lesson."
- Problem: "Care refills and triage" and "Care patient assistant" are shown as "Not built yet" on the map while the "Refill and triage models: live" says it is live. Sam can't tell which is live. Logged as a map state confusion.
- New terms on the page: "Skew and drift", "Scheduled retrain". "Skew" is new in this level (training-serving skew was met earlier as a term).
- Usage at this point: 49% (5-hour), 86% (weekly). Level 1 next, then usage check.

## Entry 185: Unit 6, Level 1, incident (point in time lookup for training swipes), Sure, right

- Incident opening: "Before we look at the refill model: Mirae raised a case at Bank." Sam: "The opening says refill model, then the case is a Bank fraud model. Which one is it?" Logged as a mismatch.
- Test set 97 of 100 and live 71 of 100 (a problem). Table "a March swipe in training" with "avg spend, 30 days: $61.20, computed on today". Clear. Good: the "computed on today" cell is the bug in one line.
- Callback: "What the swipe does not carry" is an earlier unit (The data). Sam did not remember that level exactly. The incident says "From 'What the swipe does not carry', an earlier unit." It is named, but the link back is not explained. Logged.
- Answer B point in time lookup, Sure, right. Result: test set 85, live 84, "The 2 numbers agree." Good payoff.
- New terms in the incident: "point in time lookup" (explained in "New on this page" with newspaper analogy, good), "feature table" (ledger analogy, good).
- Copy: "...The 2 numbers agree. A row m.." (cut off in the result line, text "A row m..."). Logged.
- Would-quit? No.

## Entry 186: Unit 6, Level 1, Try it ("What do you set up?"), missed, then best pick shown

- Try it asked Sam to draw her recall guess on a chart (recall held near 0.78, then "tap or drag here", axis "week, 9 to 16"). Sam tried the chart first; there was no visible drag hint beyond "Drag or tap in the shaded part". She did not manage it, so she used "Other moves: Retrain every Sunday..." and ran it. Sam: "I never got my line on the chart. The other move looked like a fallback." Logged as a usability issue: the chart drag and the option list do not read as one choice.
- The three real options (A Model Monitoring, B Join 30 day labels and track recall, C Retrain every Sunday) only appear once a move is picked, and the chart's wording "What do you set up?" does not say that.
- Result: "Your pick, missed". The text is clear: "Each Sunday it learns from refills 30 or more days old... nobody hears that anything moved."
- Best pick: A Model Monitoring. Replay: live refill is a 90 day supply where training had 30; "Model Monitoring alert, day 3: skew 0.61, threshold 0.3; drift 0.48, threshold 0.3; email to kepler on call." "The email reaches Kepler 27 days before the first label." Strong, concrete. Sam: "Now I see why labels a month late matter. The alert fires on day 3."
- Why not B: "Recall has fallen from 0.78 to 0.41. For a month, 59 of every 100 missed refills got no call." Numbers are clear.
- New term: "skew" and "drift" explained with the class heights analogy (helped). "Model Monitoring" weather station analogy (helped).
- Copy: "Refills the model scores, a few rows. skew and drift: The live refill is..." (lowercase "skew and drift" in the chart caption, odd capitalisation). "the first label" fine.
- Would-quit? No, but the drag-chart + option picking is the weakest control so far in Unit 6.

## Entry 187: Unit 6, Level 1, Find the clue: 4 of 4

- Sam marked "30 days later" and "joins on day 10" as deciding; the game agreed, and the other two were background. Clean. Her reasoning for "joins on day 10" (new patients the model never saw) matched the game's "skew" explanation.
- Copy: "New patients who look unlike the show up within days as a gap from that data (called which is the .." (garbled: "unlike the training data", "skew"). "How fast the answers says nothing about what it reads." (grammar).
- Would-quit? No. The clue is the first one in Unit 6 that felt like a real choice.

## Entry 188: Unit 6, Level 1, Done and true/false 3 of 3

- Done: "Week 13, 2 new clinics." Chart patient_age last month vs this week (under 40, 40 to 64, 65 and over), requests +40%, drift 0.12 against an alert at 0.3. "Quiet is the right answer." A good ending for the level: it teaches that a monitor should stay quiet when the change is harmless.
- Copy: "Care opens 2 clinics and refill requests jump 40%. on patient_age reads 0.12" (missing "Drift"). "Run log" card fine.
- The Done question "Why did watching the inputs fit better than waiting for labels...?" skipped (optional).
- True/false: "Drift is measured against the training data" (False, right; drift is against earlier weeks), "Skew measures how far live inputs are from the training data" (True, right), "With labels 30 days late, recall shows a change within days" (False, right). 3 of 3. The "why it is false" lines are clear.
- Copy in the true/false: "Drift compares live inputs with earlier weeks of live inputs. The gap from the training data is skew." fine.
- Next teaser: "Same messages, new answer: Every monitor green, recall falling."
- Would-quit? No. This is the first Level in Unit 6 that felt clearly taught.

## Entry 189: Unit 6, Level 2 "Same messages, new answer", opening (not yet started)

- Opening: Mirae: "Recall 0.71 this week, 0.88 at launch. Every input monitor is green. Where did 17 points go?" Clear and a strong hook. Sam: "17 points, the monitors are green. Good, a puzzle."
- "This level": "Tycho Care's other model, which sorts 4,000 clinic messages a day into urgent and routine... catches 71% of urgent messages, down from 88% at launch, and none of the alarms went off." Good story. But the level says "One new idea to try, then a clue to find" and the incident is skipped. Level 2 has no incident (fine, but the pattern changed again).
- Map note: "Care refills and triage: Model Monitoring skew and drift" now shows as built, and the messages model is "Not built yet"... wait, the messages model is the one being discussed (live but failing). Sam: "Which one is live? The map says 'Refill and triage models live', but Mirae is talking about messages." Logged.
- New terms: "Data drift" (crowd analogy), "Retrain on new labels" (textbook analogy). Both helpful.
- Would-quit? No.
- Usage: 5-hour 49%, weekly 86%, before this level.

## Entry 190: Unit 6, Level 2, Try it (retrain on new-rule labels), right

- Try it: "What do you do?" A slider (Drift alert threshold 0.3 today, 0.2, 0.1; "Largest input drift this month 0.04, Alerts fired 0"). Sam's first instinct was the slider. Options are below it as "Or a different move" (3 moves). Sam picked "Retrain on 3 weeks of messages labeled under the new rule". Right.
- Result: "Your pick, right." Recall 0.87 on the newest week (at least 0.85, on target). Caught 142 to 174 (+32 a day). Clear.
- Why not "Make every drift alert fire at 0.1": "The messages look the same; the meaning of urgent changed... no input monitor can see it." This is the best explanation of concept drift so far in the game.
- Copy/wording: the "After your pick" table still shows "Rash that is spreading: routine" and "Dizzy on the new dose: routine" with the text saying they are "now urgent". The table does not show the change, so Sam cannot see it. Logged as a missing visual.
- Copy: "Week 12. Care's triage model sorts clinic messages: urgent ones are read within an hour, the rest within a day..." fine. "Chart: Clinic messages and the category a nurse set. concept drift: Labeled under the December 1 rule, the..." (lowercase "concept drift" in the caption).
- The slider and the "different move" list look like two ways to answer, and the slider does not say it is a move. Logged.
- Would-quit? No. Good level.

## Entry 191: Unit 6, Level 2, Find the clue: 5 of 5

- Sam marked "widened what counts as urgent" and "the same day" as deciding (both right). The game said "under 0.05" could go either way. Clean.
- Copy: "What to do when the model has gotten worse" fine; the clue's feedback line reads "...which is so retrain on messages labeled under the ne." (cut off) and "A calm score says nothing about whether the is still right. It also decides it, because messages th." (cut, and "the model" missing). Logged.
- Would-quit? No.

## Entry 192: Unit 6, Level 2, Done and exam check: right

- Done: "Week 13, a second guideline." Chart "urgent recall by day, from nurse labels" with a trigger line and a retrain marker. Mirae: "daily label check reads 0.81 on Tuesday, under the 0.82 trigger; the retrain runs that night; Thursday reads 0.87." Clean; a good story. Done copy cut: "...Thursday reads 0.87." fine; "Next: Who gets the worse answer: One number, 0.86, for everyone." Good tease.
- Done reflection skipped (optional).
- Exam: "A new clinic rule makes the same messages urgent. Input monitors stay green, and urgent recall falls. What do you do?" Sam picked "Concept drift: retrain on data labeled under the new rule" (right). Trap "Data drift: watch the inputs more closely" explained: "Their meaning did [change]."
- Usability: the first click on the right radio left "Check" disabled (second click was needed). Same as earlier levels; logged again.
- Exam options have stray "i" again ("drifti", "Concept drifti:"). Logged again.
- Would-quit? No.

## Entry 193: Unit 6, Level 3 "Who gets the worse answer", opening (not yet started)

- Opening: Yara, model risk: "0.86 overall. Which patients are in the 14% we miss, and would they know?" Sharp, a real question, and it names a person who will sign. Good.
- "This level": "Yara, who leads model risk, will not sign until she knows whether that number holds for every patient." Good stakes.
- Problem: the "Where this sits" map card says "Daily label check ... retrain under 0.82" and "Model Monitoring skew and drift" as built; the Level 2 result said the daily check is "continuous evaluation". Fine. But the Care map still says "Not built yet" for the patient assistant, and "Care patient assistant ... 30,000 a month". Sam can see what is left. Good.
- New term: "Dropping columns" (grading essays with names covered). Analogy is clear.
- Level says "An incident from an earlier idea, then one new idea to try, then a clue to find (you can skip it)." Standard pattern.
- Would-quit? No.

## Entry 194: Unit 6, Level 3, incident (Market December gifts, monitoring), Sure, right

- Opening: "On call paged about Market. It needs what you learned in 'Before the labels come'." Clear callback to Level 1 (this is the first explicit callback to the level title). Good.
- Incident report: "Tycho Market returns model: in December most orders are gifts. Return labels arrive 30 days after each order. Last December the slump went unseen for 3 weeks." Sam: "Good. I remember the 3 weeks." But the incident says "What do you set up?" which is the same wording as Level 1 Try it. Fine.
- Mismatch: the "Incident" header says "An idea you learned, in a new setting. Due today." Good.
- Chart: "gift_wrapped: training data against December", "Skew on gift_wrapped 0.36, at most 0.3, off target" (before), "Days until someone knows: on target" after. Sam: "The 'after' shows the skew at 0.36 'off target', which is the problem not the fix. The before/after labels look reversed here." Logged as a confusing chart (after the fix, the skew number is still the problem value).
- Pick: B "Skew and drift monitoring with an email alert" (right), Sure, right. Result: "gift_wrapped passes 0.3 on December 2. Kepler knows... 4 weeks before any label." Clear.
- Copy: "Resolved. gift_wrapped passes 0.3 on December 2. Kepler knows the inputs moved 4 weeks before any la..." (cut off in the status line but full text in the card). Fine.
- Would-quit? No.

## Entry 195: Unit 6, Level 3, Try it (tap the row, then split by slice), right

- Try it: "Tap the line Yara should worry about most." I tapped "Messages by phone: 15 in 100" and then the option C (split urgent recall by channel, language and age band, 0.85 floor each). Run it: "Your pick, right."
- Best of the unit so far: the numbers check out. Phone before 432 caught out of 720 urgent = 0.60; after 619 of 720 = 0.86; app 3,713 of 4,080 = 0.91. The overall 0.86 is an average that hides a 0.60. Sam: "Now I see why an average is not enough."
- Copy: the "Why not the other 2?" text for option A is cut off ("so phone st..."). Logged. The sentence "The no longer sees channel." is missing "model" ("The model no longer sees channel."). Logged.
- The row-tap step needs a second click on the option. Sam did not know which of the three lines was "the line". The control hint "Tap the line Yara should worry about most" is clear enough.
- Caption "The modeli reads channel, language and age band" shows the stray "i" glitch in the middle of a sentence. Logged.
- Would-quit? No. Good level.

## Entry 196: Unit 6, Level 3, Find the clue: 4 of 4

- Sam marked "86%", "5 in 100" and "3 times as often" as deciding. The game: "3 times as often" decides; "86%" and "5 in 100" could go either way; "a CPU endpoint" background. 4 of 4 sorted by the team.
- Mismatch: the Try-it was about phone (channel) and the clue is about Spanish (language). Sam: "I thought the same fix applied. The clue is about a new group I have not seen (Spanish)." Logged as a new group introduced at the clue step.
- Copy broken: "A good overall number is what hides the group, so it is why you It can also be read as background, ." (garbled). "so must be measured for each language, wit..." (cut). "Read as a pointer, a g..." (cut). "Where the runs does not change who it fails." (grammar).
- Would-quit? No.

## Entry 197: Unit 6, Level 3, Done and exam check: right

- Done: "Week 13, the board report." Table of slices (app 0.91, voicemail 0.86, Spanish 0.88, over 70 0.87, voicemail over 70 0.85), each with a floor of 0.85. Yara's line "A flag with no reason" is the tease for Level 4. The table is clear and the table of slices is the best visual in Unit 6 so far.
- Mismatch: the Done text says "After nurses labeled 1,800 voicemails ... phone recall rose from 60 to 86," but the Done table says voicemail "0.86" and "voicemail, over 70" 0.85. Consistent. Fine.
- Done copy cut: "Every slice sits at 0.85 or ab.." (cut in the table note).
- Exam: "A triage model scores well overall. You suspect voicemail patients get worse answers. What do you do before launch?" Sam picked "Slice recall by channel, with a floor for each slice" (right). Trap "Drop the channel column and retrain" explained: "That hides the groups from you, not from the model." Good.
- Usability again: the first click on the right answer left "Check" disabled; a second click enabled it. Logged for the 4th time.
- Exam option copy: "Add channel to Model Monitoringi's drifti watch", "Slicei recalli". Stray "i" again.
- Would-quit? No.

## STATUS (latest, 2026-12-10): STOPPED by the usage cap

- Stopped at: Unit 6 "Watching", Level 3 "Who gets the worse answer", Done and exam check finished (Entry 197). The page is still on the Level 3 Done screen. Level 4 "Why this one" is not started.
- Why: the 5-hour usage reached 50% (brief's stop line), after the last check showed 49%. Weekly all models was 86% (cap 90%).
- Not reached: Unit 6 Level 4 "Why this one", Level 5 "Both sides of the assistant", Level 6 "Good enough, and cheaper", Unit 6 Launch 6 "Build it all from blank", the ending, the Practice check (15 questions, Unit 6 map), and all optional Section checks (Units 1-5 and Unit 6).
- Optional checks not taken: Unit 2 and Unit 3 Section checks and Practice checks; Unit 4 Section check and Practice check; Unit 5 Section check ("Pipelines and MLOps"); Unit 6 Section check.
- One click was refused by the auto-mode classifier (a Continue click on the Level 3 Done screen). I did not retry it; Level 4 was left unopened.
- Server: bg951w4ka (port 5293) is stopped at the end of this run. Not touched: port 5191 (PID 42340) and 5193.

## STATUS (older, superseded by the block above)

- Reached: Unit 1 done (6 levels + Launch 1, Models live 1 of 6). Unit 2 done: Levels 1 to 6, Launch 2 (Models live 2 of 6). Unit 2 section check (5 questions, optional) and Practice check (15 questions) NOT taken.
- Unit 3 "Bigger models": Levels 1 and 2 done. Level 3 "40 trials" opened, Try it next.
- Remaining: Unit 3 Level 3, Unit 3 Launch 3, Units 4 to 6 with launches, the practice check and section checks if budget allows, the ending, then the four deliverables.
- Usage at last check (Unit 3 start): 5-hour 24%, weekly all models 82%. Caps 50% and 90%: not reached.

## STATUS (earlier, Unit 2 end; superseded)

- Reached: Unit 1 "First models" done (6 levels + Launch 1, Models live 1 of 6). Unit 2 "The data": Levels 1 to 6 done, all with exam/clue checks.
- Next: Unit 2 Launch 2 ("Build the whole system from blank"), then Units 3 to 6 (Bigger models, Serving, Pipelines, Watching), then the ending.
- Usage at this pause (Unit 2 end): 5-hour 21%, weekly all models 82%, weekly Fable 46%. Caps 50% and 90% not reached.
- Notes order: entries are not strictly in number order (78-85 were written partly out of sequence, and 86-92 were appended). Headings are unambiguous.

## Entry 90: Unit 2, Level 5 "1 login, 5 people", incident (Market returns, refund_issued leak), Sure, right

- Level 5 opens with the cost of a shared notebook machine: $5 an hour, 62 hours over a weekend. A "What this means" box explains machine, Workbench, and idle shutdown before the Start. Clear.
- Incident: this one is about Market's returns model, which reuses "99%" (Level 1 leakage). Mirae: 99 on test, 62 live. The table has refund_issued, set by finance after return check-in, which is a leak. Sam picked B (drop refund_issued and retrain), marked Sure. Result: "Your pick, right", test 74, live 72.
- Numbers mismatch: the incident says 99 test and 62 live, but the "Why not C" reason says "98, live 61". Small, but visible to a careful reader.
- Copy glitches: "Mirae noticed that Market's returns catches 99 of 100 returns on the which were kept out of but o..." (text cut off in the source). The incident text is hard to read.
- Concern: this is the third leak story in one unit. Sam now recognises the pattern at once. Clear teaching, slightly repetitive.
- Would-quit? No.
