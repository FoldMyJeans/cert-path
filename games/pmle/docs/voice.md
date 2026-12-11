# How the game talks to a player

Taken from the owner's first full playtest. He learns fast, so anything that was even slightly unclear to him leaves an average player lost.

## Who the player is

The player is comfortable with everyday numbers: percentages, averages, reading a table. They have heard of machine learning but have no background in it. They want a real working understanding of it, and many want to pass the Google Cloud Professional Machine Learning Engineer exam.

They are not children. Don't explain what a percentage is, and don't use cute language. Do explain every machine learning idea, every Google product, and every person and team, the first time each one appears.

## The thirteen rules

1. **Context before the ask.** Every screen opens with who wants what, and why, in one or two full sentences. Only then come the task and the controls. Never open with a bare label ("The job", "Asked", "The ticket") followed by sentence fragments.
2. **Screen order is reading order.** The top of the screen is what the player reads first, so order it: the person and their problem, the ask, your task, then the system picture, then new words. Each screen has one bold point of focus, and the rest is quieter. Show only the parts of a diagram this screen uses.
3. **Use a word before you define it.** A new term first appears inside the scene, marked as tappable, with a one-line meaning tied to what is on screen. The glossary is for looking things up later, not for first teaching. No option, result or recap uses a term the game has not yet taught in a scene.
4. **Name the subject.** Write "The intern's rule got 3 of 8 new parcels right", not "3 of 8 on rows it never saw". Write "decides the threshold", not "decides it". Write "the model missed it: it said no return and the customer returned it", not "missed".
5. **Show proof, not claims.** "It works" comes with evidence from data the model never saw. A trap gets demonstrated: show the do-nothing model that also scores 96%, rather than just stating it. A number the player is meant to reason with, like a break-even point, shows its math where it first appears ("each message to a real return saves about $3.67, so more than 27 in 100 must reach one").
6. **Misses teach, they don't punish.** A guess is expected and costs nothing, and the screen says so up front. A miss is marked plainly with a red cross (the owner's call, to be reviewed with real players), but the words stay kind: show what happens next ("Let's see what an 80% threshold does"), then offer "Want to change your call?". No minus points. Early levels should be winnable by thinking, without prior knowledge.
7. **Plain, short, human.** Use full short sentences, not clipped fragments ("Answer new rows. Fast enough."). Keep the plain version short: replacing a jargon fragment with a paragraph is a new problem.

8. **Warm, not terse: assume the player is coming back after days away.** Each level opens with a short story recap: what happened last time, where we are now, and what today is about, in 2 to 4 friendly sentences and at most 100 words. It's a game, not a spec sheet. Short does not mean clipped. The recap sits on the Brief page, which has its own Start tap, so it does not count against the 80 words a Try it may show before the first tap (`teachorder.test.ts`); `voice.test.ts` checks both.
9. **Logs and reports are explained, not just shown.** A raw log line (`Column price_band is not found... 3,400 orders unscored`) can stay as the thing on screen, but a person says beside it, in plain words, what happened and why it matters: "The model gave no return chance to 3,400 of this morning's orders, so the warehouse packed them unchecked. It looked for a column called price_band, a field that sorts each order into a price range, and the table it was given didn't have one." Every field name, error and status word is explained the first time it appears.

10. **Give the ingredients, never the recipe.** Every question is answerable by reasoning from what is on screen. The scene holds every fact needed to work out the answer, but not the answer or its product name. The test: could a smart beginner who doesn't know the product names reason their way to it? If not, an ingredient is missing. Each question also has one optional "Give me a nudge" hint that points at the key ingredient, never at the answer, and costs nothing. A miss after reasoning teaches; a miss after a blind guess makes people feel dumb.

11. **Say what is being decided.** A judgment task names its question in plain words first ("What are we deciding? Where the price bands get worked out."). Sorting labels fit that question ("points to the answer" or "just background"); never use a generic label like "decides the model" when the decision is a design, a setting or a fix. A phrase a thoughtful player could fairly read either way, like "the team writes SQL all day", counts as right both ways, and the explanation says why.
12. **Jargon in a phrase comes with an example.** "Cuts distance into bands by where training parcels fell" needs its picture: "(for example under 8 km, 8 to 20 km, over 20 km, set so each band holds a quarter of the training parcels)".

13. **Show the working before you test it.** If a question or idea depends on a calculation (band edges set from the training data, scaling by the training average, recall from the four boxes), the scene first shows it once with real numbers: a small table or a two-line worked example. Then the question can lean on it.

## House style

- **Numbers:** use digits (20 years, 13 weeks, 6 models). Write 40,000, not 40K. Always use the % sign, never the word "percent". Write chances and cutoffs as percentages (a 41% chance, a 50% threshold), not decimals like 0.41. A code view may show the raw value in small type next to it.
- **Spelling:** US English everywhere: color, center, labeled, normalize, gray, analyze.
- **Units and keys:** a number always carries its unit, and every color on a chart or table has a key.
- **Axes:** every chart names both axes in plain words, for example "tries" across and "% of parcels it gets wrong" up.
- **People:** in the first unit, give the role first and the name in brackets, for example "the research scientist (Mirae)". After that, the name alone is fine. Never mention a team or person before a one-line introduction, and use at most one named person per screen early on.
- **Google names:** keep exact product and function names (BigQuery ML, ARIMA_PLUS, ML.EVALUATE), because the exam asks for them by name. Put them after the plain task word (Classify, logistic regression) and explain each one where it appears.
- **Exam words:** plain words first, with the exam term attached on first use: "false alarms (false positives)", "the cutoff (the threshold)", "10,000 past orders held back from training (the holdout)". This serves a player with no ML background, the project's core rule, and still teaches the word the exam asks for. A plain stand in may come back later, but only where its exam term sits in the same text or a level the player has finished already taught it (`voice.test.ts` checks "false alarm", "cutoff" and "held back"). Options and asks lead with the exam word once it is taught.
- **A little humor:** a dry aside in brackets is welcome where a scene invites it, such as a customer note or a team moment, for example "a $1 fit check before packing (a polite one, of course)". It is a passing comment, never a lesson in manners. Keep it kind and adult, at most 1 per screen, and never in a question, an option or a number the player has to use.
- **Options name what they change:** an option is often read after the report has scrolled away, so it stands on its own. "Lower the threshold, so fewer who skip are missed", never "Lower, so few are missed" or "Keep it". voice.test.ts checks the common shapes.
- **Never narrate the schedule:** no "this comes back sooner" or "your first pick counts". The game plans the review; the world shows it (an incident raised by the cast, a shift on the rota). voice.test.ts checks the screens.
- **Options state their trade off:** a part or option says in words what it gains and what it costs ("catches almost every return, but very few flags are real"), so the choice needs the concept. Simple shown math is fine, and often helps: "caught divided by flagged" with both numbers on screen, a break even worked out in the scene (rule 5), or a value read off a table. Hidden arithmetic is not: a choice never turns on a sum the screen does not show or work through. The exam tests the trade off and reading the table, not mental sums.
- **Believable business:** every action in a scene is something a real company would do. Don't have the shop phone a customer to ask "will you return this?".
- **Plain verbs:** "returned by the customer", not "come back". Say "parcels" or "orders" in the tour and early levels, and introduce "row" with the table view.
- **No selling:** no screen argues for the game or explains its teaching method. The game shows instead.

## The teaching index

`docs/teaching-index.md` lists, for each level, which terms it is the first to teach and which terms its asks and options rely on. `node games/pmle/scripts/teaching-index.mjs` regenerates it. `src/engine/voice.test.ts` checks the house style rules that a program can check.
