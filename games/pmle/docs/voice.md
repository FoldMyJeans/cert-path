# How the game talks to a player

Taken from the owner's first full playtest. He learns fast, so anything that was even slightly unclear to him leaves an average player lost.

## Who the player is

The player is comfortable with everyday numbers: percentages, averages, reading a table. They have heard of machine learning but have no background in it. They want a real working understanding of it, and many want to pass the Google Cloud Professional Machine Learning Engineer exam.

They are not children. Don't explain what a percentage is, and don't use cute language. Do explain every machine learning idea, every Google product, and every person and team, the first time each one appears.

## The seven rules

1. **Context before the ask.** Every screen opens with who wants what, and why, in one or two full sentences. Only then come the task and the controls. Never open with a bare label ("The job", "Asked", "The ticket") followed by sentence fragments.
2. **Screen order is reading order.** The top of the screen is what the player reads first, so order it: the person and their problem, the ask, your task, then the system picture, then new words. Each screen has one bold point of focus, and the rest is quieter. Show only the parts of a diagram this screen uses.
3. **Use a word before you define it.** A new term first appears inside the scene, marked as tappable, with a one-line meaning tied to what is on screen. The glossary is for looking things up later, not for first teaching. No option, result or recap uses a term the game has not yet taught in a scene.
4. **Name the subject.** Write "The intern's rule got 3 of 8 new parcels right", not "3 of 8 on rows it never saw". Write "decides the cutoff", not "decides it". Write "the model missed it: it said no return and the customer returned it", not "missed".
5. **Show proof, not claims.** "It works" comes with evidence from data the model never saw. A trap gets demonstrated: show the do-nothing model that also scores 96%, rather than just stating it. A number the player is meant to reason with, like a break-even point, shows its math where it first appears ("each message to a real return saves about $3.67, so more than 27 in 100 must reach one").
6. **Misses teach, they don't punish.** A guess is expected and costs nothing, and the screen says so up front. A miss is marked plainly with a red cross (the owner's call, to be reviewed with real players), but the words stay kind: show what happens next ("Let's see what an 80% cutoff does"), then offer "Want to change your call?". No minus points. Early levels should be winnable by thinking, without prior knowledge.
7. **Plain, short, human.** Use full short sentences, not clipped fragments ("Answer new rows. Fast enough."). Keep the plain version short: replacing a jargon fragment with a paragraph is a new problem.

## House style

- **Numbers:** use digits (20 years, 13 weeks, 6 models). Write 40,000, not 40K. Always use the % sign, never the word "percent". Write chances and cutoffs as percentages (a 41% chance, a 50% cutoff), not decimals like 0.41. A code view may show the raw value in small type next to it.
- **Spelling:** US English everywhere: color, center, labeled, normalize, gray, analyze.
- **Units and keys:** a number always carries its unit, and every color on a chart or table has a key.
- **Axes:** every chart names both axes in plain words, for example "tries" across and "% of parcels it gets wrong" up.
- **People:** in the first unit, give the role first and the name in brackets, for example "the research scientist (Mirae)". After that, the name alone is fine. Never mention a team or person before a one-line introduction, and use at most one named person per screen early on.
- **Google names:** keep exact product and function names (BigQuery ML, ARIMA_PLUS, ML.EVALUATE), because the exam asks for them by name. Put them after the plain task word (Classify, logistic regression) and explain each one where it appears.
- **Believable business:** every action in a scene is something a real company would do. Don't have the shop phone a customer to ask "will you return this?".
- **Plain verbs:** "returned by the customer", not "come back". Say "parcels" or "orders" in the tour and early levels, and introduce "row" with the table view.
- **No selling:** no screen argues for the game or explains its teaching method. The game shows instead.

## The teaching index

`docs/teaching-index.md` lists, for each level, which terms it is the first to teach and which terms its asks and options rely on. `node games/pmle/scripts/teaching-index.mjs` regenerates it. `src/engine/voice.test.ts` checks the house style rules that a program can check.
