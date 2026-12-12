import { usd } from '../engine/launch';
import type { ChangeOrder, LaunchEvent, Idea, LaunchSpec, Level, Mark, Picks, Sim, Unit, Verdict } from '../engine/types';
import { curve, e, n, only, sim, table, text, tile, tiles } from './kit';

// Unit 3 of the Professional Machine Learning Engineer course: bigger models. Weeks 5 to 7 at Tycho Play, the game studio.
// Play wants a model that picks the next level for each player. The best model yet, and the biggest bill yet.
// Every wrong option in an attempt is the right answer somewhere in this unit; every claim names a row in facts-train.ts.

/** Numbers only, no boxes. */
const T = (...t: ReturnType<typeof tile>[]) => only([tiles(...t)]);

// ---------- Level 1: the right kind of model ----------

const PLAYERS = ['player', 'sessions', 'minutes', 'levels', 'spend', 'back next week'];

const modelFamily: Idea = {
  id: 'model-family',
  idea: 'The shape of the data picks the model family. Boosted trees for rows and columns (a table of players), ARIMA_PLUS for one number over time (daily sign ups), a deep network for images, text or very wide data, Gemini for language tasks, and a linear model when every weight must be readable.',
  nearMiss: 'The shape of the data picks the model family. A deep network for rows and columns (a table of players), ARIMA_PLUS for one number over time (daily sign ups), boosted trees for images, text or very wide data, Gemini for language tasks, and a linear model when every weight must be readable.',
  nearMissWhy: 'On an ordinary table, boosted trees usually do best and train fast; a deep network earns its cost on images, text and very wide data. This version swaps them.',
  runnerUp: 'A deep network for everything',
  facts: ['C1', 'C2', 'C3', 'C4', 'C37', 'C47', 'C51'],
  part: 'Boosted trees in BigQuery ML, scoring every player each Monday',
  attempt: {
    setup: 'Play wants to find which players will leave. Each row is 1 player for 1 week, with a yes or no answer: back next week? The analysts write SQL and judge models by AUC: how well leavers rank above stayers.',
    ask: 'Which kind of model finds who will stop playing?',
    nudge: 'Look at the tiles: how many rows and columns, and where they already sit.',
    before: only([
      table('players, 1 row per week', PLAYERS, [['P-1042', 9, 212, 4, '$0', 'yes'], ['P-1043', 1, 8, 0, '$0', 'no'], ['P-1044', 14, 390, 7, '$4.99', 'yes']], { label: 5, note: 'The last column is the answer the model learns.', plain: 'Each row is one player for 1 week. The columns count how often they played (sessions), how long (minutes), how many levels they cleared and what they spent, and the last column says yes if the player came back the next week.' }),
      tiles(tile('Rows', '2.0 M, last 5 weeks'), tile('Columns', '40'), tile('Where', 'BigQuery')),
    ]),
    options: [
      { id: 'dnn', label: 'A deep network in Python, as a training job on Agent Platform (formerly Vertex AI)',
        consequence: '2 weeks of code later it scores AUC 0.85 on the test set, a little below the trees. The analysts cannot read or change it.',
        sim: sim([n('bq', 'BigQuery', '2 M rows'), n('export', 'Export to files', 'every week'), n('net', 'Deep network', '2 weeks of code', 'warn')],
          [e('bq', 'export', 2), e('export', 'net', 2, 'warn')], 'More parts, no better answer.',
          [tiles(tile('Test set AUC', '0.85', 'warn', '0.80'), tile('Build time', '2 weeks', 'bad'), tile('Analysts can change it', 'no', 'bad'))]) },
      { id: 'trees', label: 'Boosted trees in BigQuery ML, one CREATE MODEL statement',
        consequence: 'Trained in 18 minutes where the rows already sit. Test set rows score AUC 0.86, and the analysts read and rerun the SQL.',
        sim: sim([n('bq', 'BigQuery', '2 M rows to learn from'), n('week', 'This week\'s players', '410,000 to score'), n('trees', 'Boosted trees', '18 min', 'good'), n('list', 'Players at risk', '31,000', 'good')],
          [e('bq', 'trees', 3, 'good'), e('week', 'trees', 2, 'good'), e('trees', 'list', 2, 'good')], 'CREATE MODEL ... OPTIONS (model_type = \'BOOSTED_TREE_CLASSIFIER\')',
          [tiles(tile('Test set AUC', '0.86', 'good', '0.80'), tile('Build time', '1 day', 'good'), tile('Analysts can change it', 'yes', 'good'))]) },
      { id: 'arima', label: 'A linear model in BigQuery ML, so every weight can be read',
        consequence: 'Trained in 6 minutes and every weight is readable. Test set AUC is 0.77: it cannot combine columns, so players who play a lot but spend nothing are missed.',
        sim: sim([n('bq', 'BigQuery', '2 M rows to learn from'), n('week', 'This week\'s players', '410,000 to score'), n('lin', 'Linear model', '6 min', 'warn'), n('list', 'Players at risk', '24,000', 'warn')],
          [e('bq', 'lin', 3, 'good'), e('week', 'lin', 2, 'good'), e('lin', 'list', 2, 'warn')], undefined,
          [tiles(tile('Test set AUC', '0.77', 'bad', '0.80'), tile('Analysts can change it', 'yes', 'good'))]) },
    ],
    play: { kind: 'sort', prompt: 'Sort each question by the model that fits it.', buckets: ['Boosted trees', 'Deep network', 'ARIMA_PLUS'], wrong: 'dnn', items: [
      { id: 'back', text: 'Will a player be back next week, from 40 columns in a table?', bucket: 'Boosted trees' },
      { id: 'shots', text: 'Which screenshots show a crashed game?', bucket: 'Deep network' },
      { id: 'daily', text: 'How many players will log in each day next month?', bucket: 'ARIMA_PLUS' },
      { id: 'leavers', text: 'How many players will stop next week, from past weekly totals?', bucket: 'ARIMA_PLUS' },
    ] },
    correct: 'trees',
    runnerUp: 'dnn',
    why: 'Rows and columns with a yes or no answer, already in BigQuery, for a team that writes SQL: boosted trees in BigQuery ML are the strong first model for tables. A deep network earns its extra code on images, text or very wide data, and here its AUC is no better. A linear model cannot combine columns, so it scores AUC 0.77, under 0.80. ARIMA_PLUS forecasts one series, not one answer per player.',
  },
  incidents: [
    { id: 'model-family-forecast', from: 'job', report: 'Tycho Play rents its game servers by the day. It keeps 3 years of daily player counts, with weekend peaks and a yearly cycle. You need a forecast of daily players for the next 28 days to size the servers.', plain: 'The team asked for a forecast so Play can rent enough servers for the next 28 days. The data is one player count per day for 3 years, and the chart shows it rising every weekend and climbing slowly overall. A forecast that is too low leaves players waiting on a busy weekend, and one that is too high pays for servers nobody uses.',
      ask: 'Which model should you use?',
      nudge: 'Look at what the chart shows: one number per day, and what repeats in it.',
      before: only([curve('Daily players, last 2 weeks', 'day, Monday to Sunday, twice', 'players (k)', [{ name: 'daily players', pts: [410, 405, 412, 418, 425, 520, 535, 415, 410, 418, 422, 430, 545, 560] }], 'Daily players rise every Saturday and Sunday and climb slowly week to week.')]),
      options: [
        { id: 'trees', label: 'Train boosted trees with 1 row per day and a weekday column', consequence: 'Each day is scored alone. The weekday column catches the weekly rhythm, but the trend and the yearly cycle still have to be built by hand as columns.', sim: T(tile('28 day error', '9%', 'warn', '4%')) },
        { id: 'arima', label: 'Train ARIMA_PLUS on the daily counts', consequence: 'It fits the trend and the weekly and yearly cycles, and forecasts all 28 days in one statement.', sim: T(tile('28 day error', '3%', 'good', '4%')) },
        { id: 'dnn', label: 'Train a deep network on the 3 years of daily counts', consequence: '1,100 rows is little for a network. It learns noise and the code takes a week.', sim: T(tile('28 day error', '11%', 'bad', '4%')) },
      ],
      correct: 'arima', why: 'One number per day with cycles is a time series. ARIMA_PLUS is BigQuery ML\'s forecasting model: trend and seasons in, the next 28 days out.' },
    { id: 'model-family-explain', from: 'risk', report: 'Tycho Bank is choosing a model to approve or refuse loans, and a regulator has written about what the bank must show. You need a model that shows each number\'s effect on one refusal and that the bank\'s examiners can read as a whole.', plain: 'Yara, the model risk lead, says Tycho Bank must pick a model to approve or refuse loans, and a regulator has written to the bank about what it must be able to show. The letter asks for 2 things: the effect each number had on one refusal, and a model the bank\'s own examiners can read as a whole. A model the bank cannot explain could stop it from lending at all.',
      ask: 'Which model should you use?',
      nudge: 'Look at what the regulator can ask for, and whether a model can be read as a whole.',
      before: only([text('regulator\'s letter', [{ k: 'per decision', v: 'each number\'s effect on this refusal' }, { k: 'whole model', v: 'readable by our examiners' }])]),
      options: [
        { id: 'dnn', label: 'Train a deep network and explain each refusal by each number\'s effect', consequence: 'Each refusal can be explained, but the examiners cannot read 2 million weights.', sim: T(tile('Readable whole', 'no', 'bad')) },
        { id: 'trees', label: 'Train boosted trees and explain each refusal by each number\'s effect', consequence: 'Tree SHAP explains each decision. Nobody reads 400 trees end to end.', sim: T(tile('Readable whole', 'no', 'bad')) },
        { id: 'linear', label: 'Train logistic regression on the loan columns', consequence: 'Each column\'s effect on a refusal is its weight times its value. The whole model fits on one page.', sim: T(tile('Readable whole', 'yes', 'good'), tile('Test set AUC', '0.79')) },
      ],
      correct: 'linear', why: 'When the whole model must be read, a linear model is the answer: each feature\'s contribution is the weight times the value. It may score a little lower; here that is the price of being explainable.' },
    { id: 'model-family-images', from: 'quality', report: 'Tycho Freight has 120,000 photos of parcels, each labeled crushed or fine by the depot. The table beside them holds only file size and date. You need a model that flags crushed parcels before they ship.', plain: 'Mirae, the research scientist, says Freight has 120,000 photos of parcels, and the depot marked each one crushed or fine. The table next to them holds only a file size and a date, nothing about the parcel itself. A crushed parcel that ships turns into a damage claim and an unhappy customer.',
      ask: 'What should you train?',
      nudge: 'Look at where the signal about a crushed parcel lives: in the table or somewhere else.',
      before: only([table('parcel photos', ['photo', 'size', 'date', 'crushed'], [['p-88.jpg', '2.1 MB', 'Mar 3', 'yes'], ['p-89.jpg', '2.0 MB', 'Mar 3', 'no']], { label: 3 })]),
      options: [
        { id: 'api', label: 'Use the Vision API\'s label detection, trained on millions of photos', consequence: 'It returns "box", "cardboard" and "tape". Crushed is Freight\'s own label, not a general one: 0 photos sorted.', sim: T(tile('Photos sorted', '0', 'bad')) },
        { id: 'trees', label: 'Train boosted trees on the parcel table, a strong first model for labeled rows', consequence: 'Better at columns, but the columns hold no dent. AUC 0.55.', sim: T(tile('Test set AUC', '0.55', 'bad', '0.90')) },
        { id: 'dnn', label: 'Train a deep network on the parcel photos', consequence: 'It learns edges, then creases, then crushed corners. AUC 0.93.', sim: T(tile('Test set AUC', '0.93', 'good', '0.90')) },
      ],
      correct: 'dnn', why: 'The pattern is in the pixels. Deep networks learn from images, text and very wide data; trees and linear models need columns that already hold the signal.' },
    { id: 'model-family-llm', from: 'job', report: 'Tycho Play gets 40,000 player reviews a week, in 9 languages. You need 2 plain lines per level for the designers: what players love and what they hate.', plain: 'Play\'s designers asked for 2 plain lines for each level, what players love and what they hate, drawn from 40,000 reviews a week in 9 languages. The review shown is in Portuguese, with lang pt as its language code, and it says level 14 is beautiful but its boss is unfair. Nobody can read that many reviews by hand, so without a summary the designers cannot see what to fix.',
      ask: 'What should you use to write those lines?',
      nudge: 'Look at what comes in, in how many languages, and what form the designers want back.',
      before: only([text('review 22,190', [{ k: 'lang', v: 'pt' }, { k: 'text', v: 'o nível 14 é lindo mas o chefe é injusto' }])]),
      options: [
        { id: 'dnn', label: 'Train a deep network on the reviews, one model for all 9 languages', consequence: 'It needs labeled reviews in 9 languages first, and it outputs a label, not 2 lines.', sim: T(tile('Labels needed', '20,000+', 'bad')) },
        { id: 'llm', label: 'Use Gemini, a large language model, with one prompt per level', consequence: 'It reads all 9 languages and writes the 2 lines. No labels, no training run.', sim: T(tile('Labels needed', '0', 'good'), tile('Lines per level', '2', 'good')) },
        { id: 'nlapi', label: 'Use Natural Language API sentiment on each review, grouped by level', consequence: 'Each review gets a score from minus 1 to 1, with nothing trained. Designers see that level 14 scores low, not what players love or hate in it.', sim: T(tile('Lines written', '0', 'bad')) },
      ],
      correct: 'llm', why: 'Reading free text in many languages and writing a summary is a language task. A large language model does it from a prompt.' },
    { id: 'model-family-automl', from: 'speed', report: 'Tycho Care wants to know which customers will stop using its pharmacy app. It has 600,000 rows saved as CSV files in Cloud Storage, and nobody on its team writes SQL or code. You need a model that Care\'s own team can build and keep up without writing code.', plain: 'Tobi, the product engineer, wants to ask the same question for Tycho Care\'s pharmacy app: which customers will stop using it. Care has 600,000 rows saved as CSV files, plain text tables, in Cloud Storage, and nobody on its team writes SQL or code. A model nobody on the team can build or keep up will never reach the pharmacy app.',
      ask: 'What should you train?',
      nudge: 'Look at who will build and keep the model, and what that team can write.',
      before: only([tiles(tile('Rows', '600,000'), tile('Where', 'CSV in Cloud Storage'), tile('SQL or code', 'none on the team'))]),
      options: [
        { id: 'trees', label: 'Train boosted trees in BigQuery ML, a strong first model for tables', consequence: 'First the files are loaded into BigQuery, then someone writes and keeps the SQL. Nobody at Care can.', sim: T(tile('Who maintains it', 'nobody', 'bad')) },
        { id: 'dnn', label: 'Train a deep network in Python on the 600,000 rows', consequence: 'Weeks of code for a team that writes none.', sim: T(tile('Who maintains it', 'nobody', 'bad')) },
        { id: 'automl', label: 'Train AutoML on Agent Platform from the CSV files', consequence: 'Point at the data, pick the answer column, train. AutoML tries models and settings by itself.', sim: T(tile('Code written', '0', 'good'), tile('Test set AUC', '0.84', 'good')) },
      ],
      correct: 'automl', why: 'Same table shape, different team. AutoML trains tabular models with minimal effort and no code. BigQuery ML wins when the rows sit in BigQuery and the team writes SQL.' },
    { id: 'model-family-embed', from: 'quality', report: 'Play\'s deep network reads the last level each player finished: one of 400,000 player made levels. Fed as one number, level 399,812 reads as far bigger than level 12. You need the network to keep this strong clue without inventing an order between levels.', plain: 'Mirae noticed a problem with how the level picker reads the last level each player finished. Players made 400,000 levels, each with an ID number, and feeding that ID in as an ordinary number tells the network that level 399,812 is a bigger thing than level 12, which means nothing. What a player just played is a strong clue about whether they come back.',
      ask: 'How should the network read the level?',
      nudge: 'Look at what a plain number tells the network about level 399,812 compared with level 12, and how strong a clue the last level is.',
      before: only([table('one player', ['player', 'last level', 'levels in the game'], [['P-2231', '399,812', '400,000']])]),
      options: [
        { id: 'onehot', label: 'Use one hot: one yes or no column per level', consequence: '400,000 columns, almost all zero. The first layer of 128 units alone holds 51 million weights, and levels played a few times teach nothing. AUC 0.79.', sim: T(tile('Input columns', '400,000', 'bad'), tile('Test set AUC', '0.79', 'bad', '0.80')) },
        { id: 'embed', label: 'Use an embedding: 32 learned numbers per level', consequence: 'Each level becomes 32 numbers learned in training, and similar levels end up close. Rare levels share one unknown slot. AUC 0.86.', sim: T(tile('Input numbers', '32', 'good'), tile('Test set AUC', '0.86', 'good', '0.80')) },
        { id: 'drop', label: 'Drop the level column, as you would any ID column', consequence: 'What a player just played was the strongest signal. AUC 0.76.', sim: T(tile('Test set AUC', '0.76', 'bad', '0.80')) },
      ],
      correct: 'embed', why: 'An ID that repeats across many rows carries signal, but one hot makes it huge and a plain number gives it a false order. An embedding learns a short list of numbers per value. An ID unique to each row is still dropped.' },
    { id: 'model-family-exam-hubs', exam: true, from: 'job', report: 'Tycho Freight plans driver shifts at its 3 hubs from a forecast of parcels arriving each day. 3 years of daily counts per hub sit in BigQuery. Last year\'s plan, a 4 week average, was short of drivers in every holiday week. The forecast lands in a spreadsheet the shift leads already use. You need a 14 day forecast for each hub with an error under 5%, owned by planners who write SQL but no Python.', plain: 'Freight\'s planners need a 14 day forecast of parcels arriving at each of 3 hubs so they can schedule enough drivers, and last year\'s plan left every holiday week short. The chart shows hub 2: a small rise week to week, the same weekday shape each week, and one holiday week far above the rest.',
      ask: 'What should you do?',
      nudge: 'Look at what the planners write, what 1 row holds, and how many separate series there are.',
      before: only([curve('Parcels a day, hub 2, weekly average, last 10 weeks', 'week', 'parcels (k)', [{ name: 'parcels', pts: [31, 33, 32, 34, 35, 34, 36, 52, 37, 38] }], 'A small rise week to week, and one holiday week far above the rest.', { mark: { at: 7, label: 'holiday week' } }),
        table('hub 2, an ordinary week, by day', ['day', 'parcels'], [['Mon', '35,000'], ['Tue', '37,500'], ['Wed', '36,800'], ['Thu', '35,900'], ['Fri', '34,600'], ['Sat', '30,200'], ['Sun', '28,000']], { note: 'The same weekday shape repeats every week: busiest on Tuesday, quietest on Sunday.' }),
        table('parcels_daily', ['hub', 'day', 'parcels'], [['H2', '2026-11-30', '39,140'], ['H2', '2026-12-01', '42,020']], { note: '1 row per hub per day since 2023: about 1,100 days for each hub.' })]),
      options: [
        { id: 'trees', label: 'Train boosted trees in BigQuery ML, 1 row per hub per day', consequence: 'It stays in SQL, but each day is scored alone: weekday, holiday and trend columns must be built and kept by hand. 14 day error 8%, over the 5% the planners set.', sim: T(tile('14 day error', '8%', 'bad', 'under 5%')) },
        { id: 'arima', label: 'Train ARIMA_PLUS in BigQuery ML, one series per hub, with a holiday region', consequence: 'One statement fits a model per hub with trend, the weekly cycle and holidays, and forecasts all 14 days. Error 3%, in SQL the planners own.', sim: T(tile('14 day error', '3%', 'good', 'under 5%'), tile('Owned in', 'SQL', 'good')) },
        { id: 'total', label: 'Train ARIMA_PLUS in BigQuery ML on the 3 hubs\' daily total, with a holiday region', consequence: 'In SQL, with holidays: the total is off by 3%. But shifts are planned per hub, and splitting the total by last year\'s shares misses hub 2 by 7%, over the 5%.', sim: T(tile('14 day error, hub 2', '7%', 'bad', 'under 5%')) },
        { id: 'dnn', label: 'Train a deep network forecaster per hub as a custom training job', consequence: 'Error 4% after 3 weeks of code, but the planners who must own it write no Python. It fails the ownership the case set.', sim: T(tile('14 day error', '4%', 'good', 'under 5%'), tile('Owned by the planners', 'no', 'bad')) },
      ],
      correct: 'arima', why: 'One number per hub per day, with a trend, a weekly rhythm and holidays, is a set of time series. ARIMA_PLUS fits one model per series from one statement, infers trend and seasons, and models holidays for daily series longer than a year. Trees need the calendar built as columns; one series for all hubs forecasts a total nobody plans by; a Python network fails the team that must own it. The spreadsheet rules nothing out.' },
    { id: 'model-family-exam-refusals', exam: true, from: 'risk', report: 'Tycho Bank is replacing its loan scoring rules with a model. 12 million past applications, 1 row each with 60 columns, sit in BigQuery. Bank\'s risk analysts write SQL and will own the model and retrain it every quarter. Applications arrive in English and French. You need a model that beats the old rules\' test set AUC of 0.82 and lists each number\'s effect on every refusal, as the regulator asks.', plain: 'Yara needs a loan scoring model that beats the bank\'s old rules, which score AUC 0.82 on applications held back from training, or the bank has no reason to switch. The regulator\'s letter asks that each refusal come with the effect of each number on that decision, and sets no requirement for the whole model.',
      ask: 'What should you do?',
      nudge: 'Look at what the letter asks for each refusal, what it leaves out, and what score the old rules set to beat.',
      before: only([text('regulator\'s letter', [{ k: 'each refusal', v: 'list each number\'s effect on this decision' }, { k: 'the whole model', v: 'no requirement' }]),
        table('pilot, test set applications', ['model', 'test set AUC', 'written in'], [['old scoring rules, the bar', '0.82', 'rules'], ['logistic regression', '0.79', 'SQL'], ['boosted trees', '0.86', 'SQL'], ['deep network', '0.86', 'Python']])]),
      options: [
        { id: 'linear', label: 'Train logistic regression in BigQuery ML and read each weight as its effect', consequence: 'Every weight reads on one page, but test set AUC is 0.79, under the 0.82 the old rules already reach.', sim: T(tile('Test set AUC', '0.79', 'bad', 'over 0.82')) },
        { id: 'trees', label: 'Train boosted trees in BigQuery ML with ML.EXPLAIN_PREDICT on each refusal', consequence: 'AUC 0.86 in SQL the analysts own. Tree SHAP lists each number\'s effect on each refusal, which is what the letter asks.', sim: T(tile('Test set AUC', '0.86', 'good', 'over 0.82'), tile('Reason per refusal', 'yes', 'good')) },
        { id: 'global', label: 'Train boosted trees in BigQuery ML and send ML.GLOBAL_EXPLAIN to the regulator', consequence: 'AUC 0.86 in SQL. ML.GLOBAL_EXPLAIN gives each feature\'s average effect over the whole model, which the letter does not ask for, and no refusal gets its own list.', sim: T(tile('Test set AUC', '0.86', 'good', 'over 0.82'), tile('Reason per refusal', 'no', 'bad')) },
        { id: 'dnn', label: 'Train a deep network as a custom training job, with explanations per refusal', consequence: 'AUC 0.86 and an explanation per decision, but the analysts who must retrain it each quarter write no Python.', sim: T(tile('Test set AUC', '0.86', 'good', 'over 0.82'), tile('Analysts can retrain it', 'no', 'bad')) },
      ],
      correct: 'trees', why: 'A reason per decision does not need a linear model: Tree SHAP gives each feature\'s effect on one prediction, through ML.EXPLAIN_PREDICT. A global explanation answers for the whole model, not one refusal. A linear model wins only when the whole model must be read. Here the trees keep the AUC and stay in SQL. 2 languages rule nothing out, since every column is a number or a category.' },
    { id: 'model-family-exam-damage', exam: true, from: 'quality', report: 'Tycho Freight sorts parcel photos into 6 damage types: crushed, torn, wet, punctured, dented corner and no damage. Every photo shows exactly one type. Freight has 300,000 labeled photos, taken under 2 kinds of lighting, and trains on Agent Platform. A first version with 6 separate yes or no outputs puts 2 or more types above 50% on 1 photo in 8. You need one type per parcel, with a confidence the claims system can read as a probability.', plain: 'Freight sorts parcel photos into 6 damage types, and each photo shows exactly one, so the claims system needs one type per parcel with a confidence it can read as a chance. The first version scored photo 44,120 at 71% for crushed, 64% for dented corner and 8% for torn, and its 6 scores add up to 152% for one photo.',
      ask: 'How should you build the network\'s output?',
      nudge: 'Look at how the 6 scores for one photo add up, and how many types one photo can really have.',
      before: only([table('first version, photo 44,120', ['type', 'output, 0 to 1'], [['crushed', 0.71], ['dented corner', 0.64], ['torn', 0.08], ['punctured', 0.05], ['wet', 0.03], ['no damage', 0.01], ['all 6 added up', 1.52]], { note: '6 scores that add up to 1.52 for one photo with one type.' })]),
      options: [
        { id: 'yesno', label: 'Keep the 6 yes or no outputs and send the top score', consequence: 'Each output is judged alone, so the scores add up to more than 1. The top score is not a probability among 6, and the claims system reads 0.71 as surer than it is.', sim: T(tile('Scores add up to 1', 'no', 'bad')) },
        { id: 'softmax', label: 'Use one softmax output over the 6 types', consequence: 'The 6 scores now add up to 1: one type per photo, with a probability the claims system can read. 2 types above 50% can no longer happen.', sim: T(tile('Scores add up to 1', 'yes', 'good'), tile('Photos with 2 types', '0', 'good')) },
        { id: 'number', label: 'Use one output that predicts the type number, 1 to 6', consequence: 'A regression reads type 4 as between types 3 and 5. Wet is not between torn and punctured, and a 3.5 is no type at all.', sim: T(tile('Answers that are a type', 'some', 'bad')) },
        { id: 'models', label: 'Train 1 network per damage type and send the most confident', consequence: '6 trainings and 6 endpoints, and each still judges its type alone: the scores still do not add up to 1.', sim: T(tile('Networks to keep', '6', 'bad'), tile('Scores add up to 1', 'no', 'bad')) },
      ],
      correct: 'softmax', why: 'When every example belongs to exactly one class, a softmax output gives each class a probability and the probabilities add up to 1. Separate yes or no outputs, in one network or 6, judge each class alone, which suits examples that can carry several labels at once. A single number invents an order the types do not have. The lighting rules nothing out.' },
    { id: 'model-family-exam-tags', exam: true, from: 'job', report: 'Tycho Play wants its level editor to suggest tags for each new player made level: puzzle, timed, boss fight, 2 player, and 8 more. Most levels carry 2 to 4 tags at once, and designers accept or reject each tag on its own. A deep network reads the layout and ends in a softmax over the 12 tags. Most players build levels on phones. You need fewer missed tags while nightly training stays on 1 GPU within its 2 hour slot.', plain: 'Play\'s level editor suggests tags for each new level, such as puzzle or timed, and designers accept or reject each tag on its own. The table shows level 55, where 3 true tags score 27%, 24% and 22%, and today\'s 12 scores always add up to 100%.',
      ask: 'What should you change?',
      nudge: 'Look at how many tags a level can carry at once, and what the 12 scores in the table add up to.',
      before: only([table('level 55, today\'s softmax', ['tag', 'true tag', 'softmax output'], [['puzzle', 'yes', 0.27], ['timed', 'yes', 0.24], ['boss fight', 'yes', 0.22], ['2 player', 'no', 0.03], ['8 other tags, together', 'no', 0.24], ['all 12 added up', '', 1]], { note: 'The 12 scores add up to 1, so 3 true tags share it.' })]),
      options: [
        { id: 'softmax', label: 'Keep the softmax and suggest every tag above 20%', consequence: 'The 12 scores must share 1, so a level with 4 true tags gives each about a quarter, and one with 5 pushes some under 20%. Tags missed on 3 levels in 10.', sim: T(tile('Levels with a tag missed, per 100', '30', 'bad', '10 or fewer')) },
        { id: 'sigmoid', label: 'Use 12 yes or no outputs, each tag scored alone', consequence: 'Each tag gets its own probability, so a level can score high on 4 at once. Tags above 50% are suggested; tags missed on 1 level in 14.', sim: T(tile('Levels with a tag missed, per 100', '7', 'good', '10 or fewer'), tile('Nightly training', '1.8 h', 'good', '2 h')) },
        { id: 'twelve', label: 'Train 1 network per tag, each tuned to its own tag', consequence: 'Each network reads every layout again: 12 trainings a night need about 20 hours on the 1 GPU, far past the 2 hour slot.', sim: T(tile('Nightly training', '20 h', 'bad', '2 h')) },
        { id: 'combos', label: 'Use a softmax over every combination of tags', consequence: '4,096 combinations, most seen a handful of times or never. Rare combinations are never suggested.', sim: T(tile('Classes', '4,096', 'bad')) },
      ],
      correct: 'sigmoid', why: 'When an example can belong to several classes at once, softmax is the wrong output: it assumes exactly one class and makes the tags compete. One yes or no output per tag judges each on its own, in one network and one training. 12 networks do the same work 12 times; a class per combination starves most of them. Phones rule nothing out.' },
  ],
  clue: {
    question: 'What are we deciding? Which kind of model answers Play\'s question.',
    scenario: 'Tycho Play wants to know [[who]] will stop playing next week. [[rows]] sit in BigQuery, with 40 columns. The answer is [[yesno]]. Play\'s analysts [[sql]] and keep [[history]] of play.',
    phrases: [
      { id: 'who', text: 'which players (one answer for each player, not one total for the day)', owner: 'job', why: 'The question needs one answer per player, so the model cannot be a forecast. A time series gives one total per day, so ARIMA_PLUS is out.' },
      { id: 'yesno', text: 'yes or no (a label such as "back" or "not back" on every row)', owner: 'job', why: 'The answer is 1 label per row, which makes this classification on a table. That is the home ground of boosted trees, so it points to the kind of model.' },
      { id: 'sql', text: 'write SQL every day', owner: 'cost', alt: 'speed', either: true, why: 'A SQL team can keep and rerun a model that lives in BigQuery ML, and cannot easily run one built in Python. It also does not decide it, because the table of yes or no labels already picks boosted trees without it.' },
      { id: 'rows', text: '2 million rows', owner: null, why: 'BigQuery ML trains on tables this size, so the row count does not change which kind of model fits.' },
      { id: 'history', text: '3 years', owner: null, why: 'A long history does not turn this into a forecast. The question is still one answer per player, so it says nothing about the kind of model.' },
    ],
    verdict: 'Boosted trees in BigQuery ML, classifying each player.',
    one: { ask: 'Which ONE detail rules out a forecast like ARIMA_PLUS?', pick: 'yesno', offer: ['yesno', 'rows', 'history'] },
  },
  practice: {
    question: 'What are we deciding? Which kind of model answers Market\'s question.',
    scenario: 'Tycho Market, the online shop, wants to know [[which]] will order again within 30 days. The data is [[table]], and past rows carry [[label]]. There are [[size]], and a report [[weekly]].',
    phrases: [
      { id: 'which', text: 'which shoppers', owner: 'job', why: 'One answer per shopper, not one total for the week, so a forecast like ARIMA_PLUS is out.' },
      { id: 'table', text: 'a table of 45 columns (visits, basket size, days since last order)', owner: 'job', why: 'Rows and columns of numbers and categories are the home ground of boosted trees. Nothing here is images or free text, so a deep network is not needed.' },
      { id: 'label', text: 'a yes or no answer', owner: 'job', why: '1 label per row makes this classification on a table, which points to boosted trees.' },
      { id: 'size', text: '9 million shoppers', owner: null, why: 'BigQuery ML trains on tables this size, so the count does not change the kind of model.' },
      { id: 'weekly', text: 'shows repeat orders by week', owner: null, why: 'A weekly report tempts a forecast, but the question is still one answer per shopper.' },
    ],
    verdict: 'Boosted trees in BigQuery ML, classifying each shopper.',
  },
};

// ---------- Level 2: two curves that should agree ----------

const TRAIN_LOSS = [0.62, 0.48, 0.4, 0.34, 0.29, 0.25, 0.21, 0.18, 0.15, 0.13];
const VAL_LOSS = [0.64, 0.52, 0.47, 0.48, 0.5, 0.53, 0.56, 0.59, 0.62, 0.65];

const overfit: Idea = {
  id: 'overfit',
  idea: 'When training loss (the error on rows it learns from) keeps falling but validation loss (the error on rows held back to watch training) turns up, the model is memorizing: stop early, regularize (add a penalty for complexity), or add data. When both stay high, it is underfitting: train longer or give it more capacity.',
  nearMiss: 'When training loss (the error on rows it learns from) keeps falling but validation loss (the error on rows held back to watch training) turns up, the model is underfitting: train longer or give it more capacity. When both stay high, it is memorizing: stop early, regularize (add a penalty for complexity), or add data.',
  nearMissWhy: 'A falling training error with a rising validation error means memorizing, so training longer makes it worse. Underfitting is when both errors stay high.',
  runnerUp: 'Train for more epochs',
  facts: ['C5', 'C6', 'C36', 'C52', 'C53'],
  part: 'Early stopping on the level picker, keeping the best validation epoch',
  attempt: {
    setup: 'Play\'s deep network picks the next level for each player. Each row is one level offered and whether the player finished it. It ran 40 epochs, and its training loss fell every epoch. The validation set is held back to watch training.',
    ask: 'What should change in the level picker\'s run?',
    nudge: 'Compare the 2 AUC tiles: one is on the training rows, the other on rows the network never saw.',
    before: only([
      curve('Loss by epoch', 'epoch, 4 to 40', 'loss', [{ name: 'training', pts: TRAIN_LOSS, tone: 'good' }, { name: 'validation', pts: VAL_LOSS.slice(0, 3), tone: 'bad' }],
        'Training loss falls for all 40 epochs. Validation loss is drawn to epoch 12; the rest is yours to guess.', { mark: { at: 2, label: 'epoch 12' } }),
      tiles(tile('Training AUC', '0.97'), tile('Test set AUC', '0.79', 'bad', '0.82'), tile('Run time', '3.3 h')),
    ]),
    play: { kind: 'predict', prompt: 'Drag where validation loss went after epoch 12.', x: 'epoch, 4 to 40', y: 'validation loss', seen: VAL_LOSS.slice(0, 3), shapes: [
      { option: 'earlystop', points: VAL_LOSS.slice(3) },
      { option: 'moreepochs', points: [0.44, 0.41, 0.39, 0.37, 0.35, 0.34, 0.33] },
    ] },
    options: [
      { id: 'moreepochs', label: 'Train for 80 epochs, since the loss is still falling every epoch',
        consequence: 'Training loss falls further, and validation loss climbs further. Training AUC 0.99, test set 0.74.',
        sim: only([curve('Loss by epoch', 'epoch, 8 to 80', 'loss', [{ name: 'training', pts: [0.48, 0.34, 0.25, 0.18, 0.13, 0.1, 0.08, 0.06, 0.05, 0.04], tone: 'good' }, { name: 'validation', pts: [0.52, 0.48, 0.53, 0.59, 0.65, 0.7, 0.74, 0.78, 0.81, 0.84], tone: 'bad' }], 'The gap between the curves keeps widening for 80 epochs.'),
          tiles(tile('Training AUC', '0.99'), tile('Test set AUC', '0.74', 'bad', '0.82'))]) },
      { id: 'bigger', label: 'Add 2 more layers, since 0.79 on the test set looks too low for this network',
        consequence: 'A bigger network memorizes faster. Validation loss turns up at epoch 8 now, and test set AUC falls to 0.76.',
        sim: only([curve('Loss by epoch', 'epoch, 4 to 40', 'loss', [{ name: 'training', pts: [0.55, 0.38, 0.27, 0.19, 0.13, 0.09, 0.07, 0.05, 0.04, 0.03], tone: 'good' }, { name: 'validation', pts: [0.58, 0.5, 0.55, 0.61, 0.67, 0.72, 0.76, 0.8, 0.83, 0.86], tone: 'bad' }], 'Validation loss turns up even earlier.', { mark: { at: 1, label: 'epoch 8' } }),
          tiles(tile('Test set AUC', '0.76', 'bad', '0.82'))]) },
      { id: 'earlystop', label: 'Stop early and keep the epoch with the lowest validation loss',
        consequence: 'Training stops once validation loss stops improving, and keeps epoch 12. Test set AUC rises to 0.83, and the run stops at epoch 16 of 40: 1.3 hours instead of 3.3.',
        sim: only([curve('Loss by epoch, the full 40', 'epoch, 4 to 40', 'loss', [{ name: 'training', pts: TRAIN_LOSS, tone: 'good' }, { name: 'validation', pts: VAL_LOSS, tone: 'bad' }], 'After epoch 12 validation loss climbs while training loss keeps falling. Early stopping stops at epoch 16 and keeps epoch 12, where validation loss was lowest.', { mark: { at: 2, label: 'kept: epoch 12' } }),
          tiles(tile('Training AUC', '0.88'), tile('Test set AUC', '0.83', 'good', '0.82'), tile('Run time', '1.3 h', 'good'))]) },
    ],
    correct: 'earlystop',
    runnerUp: 'moreepochs',
    why: 'The 2 curves should agree. When validation turns up while training keeps falling, the model is memorizing the training rows, so keep the epoch where validation was best. More epochs and more layers both feed the memorizing; they help only for underfitting, when both curves sit high together.',
  },
  incidents: [
    { id: 'overfit-under', from: 'quality', report: 'Tycho Freight\'s network stops at its 10 epoch limit with test set AUC 0.71. You need a higher test set AUC from the same network and rows.', plain: 'Mirae reports that Freight\'s network stopped at its limit of 10 epochs, which are 10 full passes over the training rows, with AUC 0.71 on the test set. Loss is the error the network is trying to shrink, and the chart shows it still falling on both the training rows and the validation set, the rows held back to watch progress, when training stops. A model with AUC 0.71 is not good enough to use.',
      ask: 'What should you change?',
      nudge: 'Look at what both curves are still doing when training stops.',
      before: only([curve('Loss by epoch', 'epoch, 1 to 10', 'loss', [{ name: 'training', pts: [0.7, 0.66, 0.62, 0.59, 0.56, 0.53, 0.51, 0.49, 0.47, 0.45], tone: 'warn' }, { name: 'validation', pts: [0.71, 0.67, 0.63, 0.6, 0.57, 0.55, 0.52, 0.5, 0.48, 0.47], tone: 'warn' }], 'Both curves are still falling together when training stops.')]),
      options: [
        { id: 'earlystop', label: 'Turn on early stopping', consequence: 'Validation never stops improving, so nothing changes. It still stops at 10.', sim: T(tile('Test set AUC', '0.71', 'bad', '0.80')) },
        { id: 'regularize', label: 'Add dropout to every layer', consequence: 'It learns even more slowly. Test set AUC 0.69.', sim: T(tile('Test set AUC', '0.69', 'bad', '0.80')) },
        { id: 'moreepochs', label: 'Raise the limit to 40 epochs', consequence: 'Both curves keep falling to epoch 31, then validation flattens. Test set AUC 0.82.', sim: T(tile('Test set AUC', '0.82', 'good', '0.80')) },
      ],
      correct: 'moreepochs', why: 'Both curves still falling together means the model has not finished learning: underfitting. Give it more epochs. Early stopping only stops it sooner.' },
    { id: 'overfit-flat', from: 'quality', report: 'Tycho Market\'s network scores AUC 0.65 on the test set. You need the network\'s test set AUC raised to 0.78.', plain: 'Mirae says Market\'s network scores AUC 0.65 on the test set, and she wants 0.78. The chart shows loss, the error the network is trying to shrink, leveling off early at a high value on both the training rows and the validation set. A weak score here means worse return predictions in the shop.',
      ask: 'What should you change?',
      nudge: 'Look at where both curves sit, and whether the model has room to learn more.',
      before: only([curve('Loss by epoch', 'epoch, 1 to 10', 'loss', [{ name: 'training', pts: [0.7, 0.64, 0.62, 0.62, 0.62, 0.61, 0.61, 0.61, 0.61, 0.61] }, { name: 'validation', pts: [0.71, 0.65, 0.63, 0.63, 0.63, 0.62, 0.62, 0.62, 0.62, 0.62] }], 'Both curves level off early at a high loss.'), tiles(tile('Training AUC', '0.66'), tile('Test set AUC', '0.65', 'bad', '0.78'))]),
      options: [
        { id: 'bigger', label: 'Add more layers, and more columns to learn from', consequence: 'Room to learn the pattern. Training 0.84, test set 0.81.', sim: T(tile('Training AUC', '0.84'), tile('Test set AUC', '0.81', 'good', '0.78')) },
        { id: 'regularize', label: 'Add a stronger L2 penalty on the weights', consequence: 'It underfits further: training and test set AUC both drop.', sim: T(tile('Test set AUC', '0.62', 'bad', '0.78')) },
        { id: 'earlystop', label: 'Turn on early stopping at the best epoch', consequence: 'It already stopped learning there. Same 0.65.', sim: T(tile('Test set AUC', '0.65', 'bad', '0.78')) },
      ],
      correct: 'bigger', why: 'Curves that agree but both sit high: the model is too simple for the pattern. More capacity or better features help; regularization holds it back further.' },
    { id: 'overfit-dropout', from: 'quality', report: 'Tycho Bank\'s fraud network scores AUC 0.81 on the test set. You need the network\'s test set AUC raised to 0.85.', plain: 'Mirae wants Bank\'s fraud network to reach AUC 0.85 on the test set, but last night it scored 0.81 there against 0.96 on the training rows. The tiles show early stopping was on and kept epoch 4, the best pass over the data it found. Missed fraud costs the bank money, so the score matters.',
      ask: 'What should you change?',
      nudge: 'Look at the gap between the training and test set numbers, and what early stopping already did.',
      before: only([curve('Loss by epoch', 'epoch, 1 to 8', 'loss', [{ name: 'training', pts: [0.6, 0.45, 0.36, 0.3, 0.25, 0.21, 0.18, 0.15], tone: 'good' }, { name: 'validation', pts: [0.62, 0.5, 0.46, 0.45, 0.47, 0.5, 0.53, 0.56], tone: 'bad' }], 'Training loss keeps falling. Validation loss is lowest at epoch 4, which early stopping kept, and the gap between the curves stays wide.', { mark: { at: 3, label: 'kept: epoch 4' } }),
        tiles(tile('Training AUC', '0.96'), tile('Test set AUC', '0.81', 'bad', '0.85'), tile('Early stopping', 'on, kept epoch 4'))]),
      options: [
        { id: 'moreepochs', label: 'Train for 10 more epochs so it learns more', consequence: 'Validation loss rises from epoch 5. Test set AUC falls to 0.78.', sim: T(tile('Test set AUC', '0.78', 'bad', '0.85')) },
        { id: 'regularize', label: 'Add dropout of 0.3 and an L2 penalty', consequence: 'Memorizing gets harder. Training 0.91, test set 0.86. The curves agree.', sim: T(tile('Training AUC', '0.91'), tile('Test set AUC', '0.86', 'good', '0.85')) },
        { id: 'bigger', label: 'Double the layers and the units in each', consequence: 'More room to memorize. The gap widens to 0.19.', sim: T(tile('Test set AUC', '0.79', 'bad', '0.85')) },
      ],
      correct: 'regularize', why: 'If early stopping still leaves a wide gap, make memorizing harder. Dropout switches off random units each step; L2 pulls weights toward zero.' },
    { id: 'overfit-data', from: 'quality', report: 'Tycho Care\'s refill model learned from 900 labeled rows. It scores AUC 0.99 on training rows and 0.70 on the test set, and test set AUC swings 0.08 between runs. You need test set AUC that is higher and steady enough to trust.', plain: 'Mirae says Care\'s model for predicting missed refills learned from only 900 labeled rows, which are rows where the true answer is known. It scores AUC 0.99 on its training rows and 0.70 on the test set, and test set AUC jumps by 0.08 from one run to the next. A score that swings that much cannot be trusted to decide which patients get a reminder.',
      ask: 'What should you change?',
      nudge: 'Look at how many labeled rows the model learned from, and how much test set AUC swings between runs.',
      before: only([tiles(tile('Labeled rows', '900'), tile('Training AUC', '0.99'), tile('Test set AUC', '0.70', 'bad', '0.80'))]),
      options: [
        { id: 'regularize', label: 'Add dropout of 0.3 and an L2 penalty', consequence: 'Memorizing gets harder: training 0.90, test set 0.74, still swinging 0.06 between runs. 900 rows hold too little to learn from.', sim: T(tile('Test set AUC', '0.74', 'bad', '0.80')) },
        { id: 'moreepochs', label: 'Train twice as long with a lower learning rate', consequence: 'Training AUC was already 0.99. Nothing left to learn but noise.', sim: T(tile('Test set AUC', '0.68', 'bad', '0.80')) },
        { id: 'moredata', label: 'Label 20,000 more rows and retrain', consequence: 'Too many rows to memorize. Training 0.88, test set 0.84, and it stops swinging.', sim: T(tile('Labeled rows', '20,900', 'good'), tile('Test set AUC', '0.84', 'good', '0.80')) },
      ],
      correct: 'moredata', why: 'A model can memorize 900 rows outright. More examples is the surest cure for a gap this wide; more epochs or layers cannot invent rows it never saw.' },
    { id: 'overfit-bqml', from: 'ops', report: 'Tycho Market trains a DNN in BigQuery ML with EARLY_STOP = FALSE and MAX_ITERATIONS = 200. Evaluation loss was lowest at iteration 9, but the saved model is from iteration 200. You need the saved model to come from the best iteration.', plain: 'An alert from BigQuery ML shows Market\'s network trained long after it stopped getting better. EARLY_STOP is set to FALSE and MAX_ITERATIONS is 200, the most rounds of training it may run, and its evaluation loss, the error on the rows BigQuery ML holds back to watch training, was lowest at iteration 9. The model that was saved is from iteration 200.',
      ask: 'What should you change?',
      nudge: 'Look at which setting decides when the run ends, and how far past iteration 9 it went.',
      before: only([text('CREATE MODEL options', [{ k: 'EARLY_STOP', v: 'FALSE' }, { k: 'MAX_ITERATIONS', v: '200' }, { k: 'lowest eval loss', v: 'iteration 9' }])]),
      options: [
        { id: 'earlystop', label: 'Set EARLY_STOP back to TRUE', consequence: 'Training stops once loss improves by less than 1%. It ends near iteration 10.', sim: T(tile('Iterations run', '11', 'good'), tile('Test set AUC', '0.83', 'good', '0.80')) },
        { id: 'moreepochs', label: 'Set MAX_ITERATIONS to 400', consequence: 'Twice as many iterations of memorizing.', sim: T(tile('Test set AUC', '0.71', 'bad', '0.80')) },
        { id: 'bigger', label: 'Add more HIDDEN_UNITS', consequence: 'A bigger network, still trained 200 iterations.', sim: T(tile('Test set AUC', '0.72', 'bad', '0.80')) },
      ],
      correct: 'earlystop', why: 'EARLY_STOP is on by default in BigQuery ML: training stops when the relative loss improvement drops below MIN_REL_PROGRESS, 0.01 by default. Turning it off kept 191 iterations of memorizing.' },
    { id: 'overfit-augment', from: 'quality', report: 'Tycho Care\'s rash photo model learned from 800 photos. It has AUC 0.98 on them and 0.74 on the test set. You need the rash model to work on the quick photos patients really send.', plain: 'Mirae says Care\'s rash photo model learned from only 800 photos and has AUC 0.98 on them but 0.74 on the test set. The table shows the training photos are all upright and centered, while the photos patients send in are tilted and off center. A skin check that works only on neat photos fails the patients who take quick ones.',
      ask: 'What should you change?',
      nudge: 'Look at how the training photos are framed and how the photos from patients are framed.',
      before: only([tiles(tile('Training', '0.98'), tile('Test set', '0.74', 'bad', '0.80')), table('photos', ['set', 'count', 'framing'], [['training', 800, 'upright, centered'], ['from patients', 'live', 'tilted, off center']])]),
      options: [
        { id: 'moreepochs', label: 'Train more epochs on the 800 photos', consequence: 'More passes over the same upright photos. Training 0.99, test set 0.71.', sim: T(tile('Test set', '0.71', 'bad', '0.80')) },
        { id: 'dropout', label: 'Add dropout to the last layers', consequence: 'Memorizing gets harder, but the model still never sees a tilted rash. Test set 0.78.', sim: T(tile('Test set', '0.78', 'bad', '0.80')) },
        { id: 'augment', label: 'Add random flips, crops and turns', consequence: 'Each epoch shows every photo mirrored, cropped or turned a new way. Training 0.90, test set 0.85.', sim: T(tile('Training', '0.90'), tile('Test set', '0.85', 'good', '0.80')) },
      ],
      correct: 'augment', why: 'With few images, show each one many ways: flips, crops and turns make new examples that look like the live photos. That is data augmentation. Dropout makes memorizing harder but cannot show a tilted photo.' },
    { id: 'overfit-exam-baskets', exam: true, from: 'quality', report: 'Tycho Market\'s basket model suggests one more item at checkout. It is a TensorFlow network retrained every night on 4 million orders, in a 3 hour window before the stores open. Oskar has offered to buy 6 more months of order history from a partner. You need test set AUC of 0.82 or more before it ships, still inside the nightly window.', plain: 'Mirae wants Market\'s checkout suggestion model to reach AUC 0.82 on the test set before it ships, and last night it scored 0.78 there against 0.95 on its training rows. The chart shows loss, the error it is trying to shrink, falling on the training rows for all 40 epochs, which are full passes over the data, while the validation loss is lowest at epoch 12.',
      ask: 'What should you do?',
      nudge: 'Look at the epoch where validation loss is lowest, and at what each choice costs against the 3 hour window.',
      before: only([curve('Loss by epoch', 'epoch, 4 to 40', 'loss', [{ name: 'training', pts: [0.6, 0.47, 0.39, 0.33, 0.28, 0.24, 0.2, 0.17, 0.14, 0.12], tone: 'good' }, { name: 'validation', pts: [0.62, 0.5, 0.45, 0.47, 0.5, 0.54, 0.57, 0.6, 0.63, 0.66], tone: 'bad' }], 'Training loss falls for all 40 epochs. Validation loss is lowest at epoch 12, then rises.', { mark: { at: 2, label: 'epoch 12' } }),
        tiles(tile('Training AUC', '0.95'), tile('Test set AUC', '0.78', 'bad', '0.82'), tile('Run', '2 h 40 min', undefined, 'under 3 h'), tile('Epochs run', '40'))]),
      options: [
        { id: 'earlystop', label: 'Use early stopping on validation loss and restore the best epoch', consequence: 'Training stops at epoch 16 and keeps epoch 12. Test set AUC 0.83, and the run takes 1 hour 5 minutes.', sim: T(tile('Test set AUC', '0.83', 'good', '0.82'), tile('Run', '1 h 5 min', 'good', 'under 3 h')) },
        { id: 'moredata', label: 'Add the 6 months of history and train on 10 million orders', consequence: 'More rows make memorizing harder: test set 0.83. But 40 epochs over 10 million orders take 6 hours 40 minutes, past the 3 hour window.', sim: T(tile('Test set AUC', '0.83', 'good', '0.82'), tile('Run', '6 h 40 min', 'bad', 'under 3 h')) },
        { id: 'dropout', label: 'Add dropout 0.2 after each dense layer and keep 40 epochs', consequence: 'Memorizing slows, and validation loss turns up at epoch 18 instead of 12. But all 40 epochs still run past the best one: test set 0.80, under 0.82.', sim: T(tile('Test set AUC', '0.80', 'bad', '0.82'), tile('Run', '2 h 45 min', 'good', 'under 3 h')) },
        { id: 'sweep', label: 'Search layer sizes and dropout, 30 trials each night', consequence: 'It finds a smaller network that reaches 0.83. But 30 trials of up to 2 hours 40 minutes cannot fit in the 3 hour nightly window.', sim: T(tile('Test set AUC', '0.83', 'good', '0.82'), tile('Night\'s run', 'over 3 h', 'bad', 'under 3 h')) },
      ],
      correct: 'earlystop', why: 'Training loss falling while validation loss rises from epoch 12 is memorizing. Early stopping keeps the best epoch and shortens the run. More data and a nightly search both reach the target but break the window; dropout slows the memorizing but still trains past the best epoch. The 4 million orders rule nothing out.' },
    { id: 'overfit-exam-refills', exam: true, from: 'quality', report: 'Tycho Care predicts which patients will miss a refill, with a deep network classifier in BigQuery ML trained on 1.5 million rows. Care\'s analysts write SQL, and reminders go out by text message each morning. Oskar will fund labeling 50,000 more rows if that is what it takes. You need test set AUC of 0.80 before it goes live, in a model the analysts keep owning.', plain: 'Mirae wants Care\'s refill model to reach AUC 0.80 on the test set before it goes live, and last week\'s run scored only 0.67 on its training rows and 0.66 on the test set. The options show a small network of 8 units, an L2 penalty that pulls the weights toward 0, and just 3 columns used while 12 prescription columns sit unused.',
      ask: 'What should you do?',
      nudge: 'Look at where both curves level off and at how little the model is allowed to use, in units and columns.',
      before: only([text('CREATE MODEL options', [{ k: 'model_type', v: 'DNN_CLASSIFIER' }, { k: 'units per layer', v: '[8]' }, { k: 'L2 penalty', v: '0.5' }, { k: 'early stop', v: 'on' }, { k: 'columns used', v: '3: age, refills last year, days since last refill' }, { k: 'columns in the table, unused', v: '12 prescription columns' }]),
        curve('Loss by iteration', 'iteration, 1 to 10', 'loss', [{ name: 'training', pts: [0.7, 0.65, 0.63, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62] }, { name: 'validation', pts: [0.71, 0.66, 0.64, 0.63, 0.63, 0.63, 0.63, 0.63, 0.63, 0.63] }], 'Both curves level off together after 4 iterations.'),
        tiles(tile('Training AUC', '0.67'), tile('Test set AUC', '0.66', 'bad', '0.80'))]),
      options: [
        { id: 'bigger', label: 'Widen the layers, lower L2 and add the 12 prescription columns', consequence: 'Room to learn the pattern, and the columns that carry it. Training 0.85, test set 0.82, still in SQL.', sim: T(tile('Test set AUC', '0.82', 'good', '0.80'), tile('Owned in', 'SQL', 'good')) },
        { id: 'regularize', label: 'Add dropout 0.3, raise L2 to 1.0 and add the 12 columns', consequence: 'The signal arrives, and the penalties hold the model back: training 0.72, test set 0.71, under 0.80.', sim: T(tile('Test set AUC', '0.71', 'bad', '0.80'), tile('Owned in', 'SQL', 'good')) },
        { id: 'moredata', label: 'Label 50,000 more rows and retrain the same model', consequence: 'The model did not fit the rows it already had. More of the same 3 columns teach a model this small nothing new: test set 0.67, under 0.80.', sim: T(tile('Test set AUC', '0.67', 'bad', '0.80')) },
        { id: 'dnn', label: 'Train a larger network in PyTorch with the 12 columns', consequence: 'Test set 0.82, but in Python the analysts cannot read or rerun. It fails the rule that they keep owning the model.', sim: T(tile('Test set AUC', '0.82', 'good', '0.80'), tile('Analysts can rerun it', 'no', 'bad')) },
      ],
      correct: 'bigger', why: 'Training and test set AUC that sit low and together are underfitting: too little capacity or too little signal. Give the model room and the columns that carry the pattern, and ease the penalty. More rows of the same columns do not cure underfitting, and more penalty pushes the wrong way. The Python network reaches the AUC but fails the team that owns it.' },
    { id: 'overfit-exam-columns', exam: true, from: 'risk', report: 'Tycho Bank\'s BigQuery ML logistic regression for small business loans reads 900 columns, built up over years by different teams. Test set AUC is 0.81, and the analysts believe most columns add nothing. Retraining runs monthly in SQL. Loan files arrive in 3 currencies, converted to dollars before training. The credit committee must approve every column used and will review about 60 at most. You need a model the committee can approve, with each kept column\'s weight on one page.', plain: 'Yara says Tycho Bank\'s small business loan model reads 900 columns, and the credit committee must approve every column the model uses and will review about 60 at most. The model scores AUC 0.81 on the test set, and the committee also wants each kept column\'s weight, how hard it pushes the answer, shown on one page.',
      ask: 'What should you do?',
      nudge: 'Look at what the committee must approve, and whether each choice removes columns or only changes them.',
      before: only([tiles(tile('Columns used', '900', 'bad', 'about 60'), tile('Test set AUC', '0.81'))]),
      options: [
        { id: 'l2', label: 'Retrain with L2_REG to shrink the large weights', consequence: 'Every weight gets smaller, but none reaches zero: the model still uses all 900 columns, and the committee would review 900.', sim: T(tile('Columns used', '900', 'bad', 'about 60'), tile('Test set AUC', '0.82')) },
        { id: 'l1', label: 'Retrain with L1_REG, raised until about 60 weights stay', consequence: 'Weak columns get a weight of exactly 0 and drop out. 58 columns remain, AUC 0.80, and each kept weight fits on one page.', sim: T(tile('Columns used', '58', 'good', 'about 60'), tile('Test set AUC', '0.80', 'good')) },
        { id: 'pca', label: 'Use PCA, then logistic regression on 60 components', consequence: '60 inputs, but each component mixes all 900 columns. The committee would still be approving 900, and no weight belongs to 1 column.', sim: T(tile('Columns behind the inputs', '900', 'bad', 'about 60')) },
        { id: 'trees', label: 'Switch to boosted trees, which pass over weak columns', consequence: 'AUC 0.83, but the trees split on 610 different columns somewhere, and a tree has no single weight per column to put on a page.', sim: T(tile('Columns used', '610', 'bad', 'about 60'), tile('Weights on one page', 'no', 'bad')) },
      ],
      correct: 'l1', why: 'L1 regularization drives the weights of irrelevant or barely relevant columns to exactly zero, which removes them from the model: it selects features as it trains. L2 shrinks weights but keeps them all; PCA cuts the inputs, but every component is built from every column; trees give no one weight per column. The currencies rule nothing out.' },
  ],
  clue: {
    question: 'What are we deciding? What is going wrong in the training run, and what to change.',
    scenario: 'Play\'s level picker trains for 40 epochs on [[rows]], using [[gpus]]. [[train]] every epoch, but [[val]]. The run [[cost]].',
    phrases: [
      { id: 'train', text: 'Training loss falls (its error on the rows it learns from keeps shrinking)', owner: 'quality', why: 'On its own it says little, since a falling error looks healthy. It points to the problem because it shows the gap once you put it next to the validation curve.' },
      { id: 'val', text: 'validation loss turns up after epoch 12 (its error on rows held back to check it starts growing after the 12th full pass)', owner: 'quality', why: 'The 2 curves disagree from epoch 12, which means the model is memorizing the training rows. So the fix is to keep epoch 12 with early stopping.' },
      { id: 'rows', text: '12 million rows', owner: null, why: '12 million rows is plenty, and the trouble is training past the best epoch, not too little data. So the row count does not say what to change.' },
      { id: 'gpus', text: '8 GPUs', owner: null, why: 'Hardware changes how fast the model trains, not whether it memorizes. So it says nothing about what is going wrong.' },
      { id: 'cost', text: 'costs $140 a night', owner: null, either: true, why: 'The price does not show what is going wrong with the model. It can also decide it, since $140 a night spent on epochs past 12 is wasted, and early stopping would cut it.' },
    ],
    verdict: 'Overfitting: early stopping, keeping the best validation epoch.',
    one: {
      ask: 'Which ONE detail shows the level picker is memorizing its training rows?', pick: 'val', offer: ['val', 'rows', 'gpus'],
      flips: [{ ask: 'What if training loss and validation loss both stayed high and flat for all 40 epochs?', options: ['Stop early and keep the best epoch', 'Give the network more capacity: more layers or units', 'Move the same run to more GPUs'], right: 1, why: 'Both errors high together is underfitting: the network is too small to learn the pattern. Stopping early keeps a model that learned even less, and more GPUs only finish the same run sooner.' }],
    },
  },
  practice: {
    question: 'What are we deciding? What is going wrong in the photo model\'s training, and what to change.',
    scenario: 'Tycho Market, the online shop, trains a photo model for 40 epochs. [[trainloss]] the whole way, but [[valloss]]. It learns from [[photos]] [[tpu]].',
    phrases: [
      { id: 'trainloss', text: 'Its error on the training photos keeps dropping', owner: 'quality', why: 'A falling training error looks healthy on its own. Next to the validation curve, it shows the gap.' },
      { id: 'valloss', text: 'its error on held back photos climbs after epoch 8', owner: 'quality', why: 'The 2 curves part at epoch 8, so the model is memorizing the training photos. Stop early and keep epoch 8.' },
      { id: 'photos', text: '200,000 photos', owner: null, why: 'The trouble is training past the best epoch, and the photo count does not show that. So it does not say what to change.' },
      { id: 'tpu', text: 'on rented chips', owner: null, why: 'The chip sets how fast the model trains, not whether it memorizes.' },
    ],
    verdict: 'Overfitting: early stopping, keeping the model from epoch 8.',
  },
};

// ---------- Level 3: forty trials ----------

const tuning: Idea = {
  id: 'tuning',
  idea: 'A hyperparameter tuning job tries settings for you (learning rate, the size of each step, batch size) and keeps the ones that score best on the validation set, by the metric you name. With few trials, run a few at a time so each round learns from the last (Bayesian optimization); run them all at once only when finishing fast matters more.',
  nearMiss: 'A hyperparameter tuning job tries settings for you (learning rate, the size of each step, batch size) and keeps the ones that score best on the validation set, by the metric you name. With few trials, run them all at once so each gets the same fair start; run a few at a time only when finishing fast matters more.',
  nearMissWhy: 'Trials run all at once cannot learn from each other, so each one is a blind guess. With few trials, learning from earlier ones finds good settings sooner.',
  runnerUp: 'All trials at once',
  facts: ['C7', 'C8', 'C9', 'C10', 'C11', 'C48'],
  part: 'Tuned learning rate and batch size for the level picker',
  attempt: {
    key: 'tuning-a',
    setup: 'The level picker\'s settings were picked by hand, and test AUC is 0.83; Mirae wants 0.85.',
    ask: 'How do you search for better level picker settings?',
    nudge: 'Look at the 40 runs Oskar pays for, and how long 1 run takes.',
    before: only([
      table('settings picked by hand', ['setting', 'value', 'tried'], [['step size', 0.01, 'once'], ['rows per step', 256, 'once']], { plain: 'This shows the 2 settings the level picker uses today and how many times each was tried. The step size is how big a step each update takes, and the rows per step is how many rows each step reads.' }),
      tiles(tile('Test set AUC', '0.83', 'warn', '0.85'), tile('Runs paid for', '40'), tile('One run', '1 h')),
    ]),
    options: [
      { id: 'grid', label: 'A grid search: 5 values of one setting by 8 of another',
        consequence: '40 evenly spaced pairs. The best step size sits between 2 grid lines, and half the trials sit in corners that were never going to work. Best AUC 0.84.',
        sim: only([tiles(tile('Best test set AUC', '0.84', 'bad', '0.85'), tile('Trials', '40'), tile('Hopeless trials', '22', 'bad'))]) },
      { id: 'bayes', label: 'A tuning job: 40 trials, 4 at a time, each round learning from the last',
        consequence: 'Vizier is Agent Platform\'s tuning service. It picks each new set of trials from what the last ones scored, closing in on the good region. After 10 hours the best trial reaches AUC 0.86.',
        sim: only([curve('Best validation AUC so far', 'trials, 4 to 40', 'validation AUC', [{ name: 'best so far', pts: [0.83, 0.835, 0.84, 0.845, 0.85, 0.855, 0.858, 0.86, 0.86, 0.86], tone: 'good' }], 'The best AUC climbs as each set of trials learns from the last.', { target: { y: 0.85, label: 'target 0.85' } }),
          tiles(tile('Best test set AUC', '0.86', 'good', '0.85'), tile('Wall time', '10 h'))]) },
      { id: 'allparallel', label: 'A tuning job: 40 trials, all 40 at once, none learning from the others',
        consequence: 'Done in 1 hour, but every trial is picked blind, with no earlier result to learn from. Best AUC 0.845.',
        sim: only([tiles(tile('Best test set AUC', '0.845', 'bad', '0.85'), tile('Wall time', '1 h', 'good'), tile('Trials that learned', '0', 'bad'))]) },
    ],
    play: { kind: 'slider', prompt: 'Trials that run together cannot learn from each other\'s AUC. Oskar pays for 40 one hour trials. Drag how many run at once.', label: 'Trials at once', start: 2, stops: [
      { value: '1', readout: [{ label: 'Hours until all 40 finish', value: '40 h' }, { label: 'Trials that see earlier AUCs', value: '39 of 40' }] },
      { value: '4', option: 'bayes', readout: [{ label: 'Hours until all 40 finish', value: '10 h' }, { label: 'Trials that see earlier AUCs', value: '36 of 40' }] },
      { value: '10', readout: [{ label: 'Hours until all 40 finish', value: '4 h' }, { label: 'Trials that see earlier AUCs', value: '30 of 40' }] },
      { value: '40', option: 'allparallel', readout: [{ label: 'Hours until all 40 finish', value: '1 h' }, { label: 'Trials that see earlier AUCs', value: '0 of 40' }] },
    ] },
    correct: 'bayes',
    runnerUp: 'allparallel',
    why: 'With a fixed number of runs, the search that learns wins. The tuning job picks later trials from earlier results, by default with Bayesian optimization, so running trials in parallel can reduce its effectiveness. All 40 at once is fastest and learns nothing; a grid spends trials evenly, hopeless corners included.',
  },
  incidents: [
    { id: 'tuning-deadline', from: 'speed', report: 'Tycho Bank has a board demo at 11:00, and it is 9:00. The tuning job has 20 trials of 1 hour each, and 20 GPUs are free. You need the tuned settings before the demo starts.', plain: 'Tobi needs tuned settings for a board demo at 11:00, and it is already 9:00. The job has 20 trials, each one a full training run with one set of settings, and each takes 1 hour, though 20 GPUs, the chips that do the network\'s math, are free. If the settings are not ready, the board sees a weaker model.',
      ask: 'How should you run the trials?',
      nudge: 'Look at the time left, the length of 1 trial, and how many can run at the same moment.',
      before: only([tiles(tile('Time left', '2 h'), tile('Trials', '20'), tile('1 trial', '1 h'))]),
      options: [
        { id: 'grid', label: 'Run a grid over the 2 settings, each pair once', consequence: '20 fixed pairs can all run at once, ready at 10:00. But each setting gets only 4 or 5 values, and the best learning rate falls between grid lines.', sim: T(tile('Ready at', '10:00', 'good', '11:00'), tile('Learning rates tried', '4 or 5', 'bad')) },
        { id: 'bayes', label: 'Run 4 at a time, each learning from the last', consequence: '5 rounds of 1 hour each. Ready at 14:00, after the demo.', sim: T(tile('Ready at', '14:00', 'bad', '11:00')) },
        { id: 'allparallel', label: 'Run all 20 trials at once', consequence: 'Done at 10:00. A little less search quality, settings in time for the demo.', sim: T(tile('Ready at', '10:00', 'good', '11:00'), tile('Learning rates tried', '20', 'good')) },
      ],
      correct: 'allparallel', why: 'With 2 hours left and 1 hour trials, only trials run all at once finish in time. A grid can run all at once too, but it spends its 20 trials on 4 or 5 values of each setting. You give up some search quality for the deadline, which is exactly the trade the parallel setting offers.' },
    { id: 'tuning-grid', from: 'quality', report: 'Tycho Market wants to compare 3 optimizers and 2 batch sizes, with nothing else changing: 6 choices in all. You need to find the best pair within a budget of 10 runs.', plain: 'Mirae wants Market to compare 3 optimizers, the method a network uses to take each learning step, and 2 batch sizes, how many rows it reads per step. That makes 6 combinations in all, with budget for 10 training runs. Each run costs money, so the search has to fit inside those 10.',
      ask: 'Which search should you use?',
      nudge: 'Look at how many choices there are, how many runs you can pay for, and whether any pair gets tried twice.',
      before: only([table('the choices', ['optimizer', 'batch size'], [['adam, sgd, adagrad', '128 or 512']])]),
      options: [
        { id: 'grid', label: 'Use a grid search over all 6 pairs', consequence: 'Each pair tried exactly once. 6 runs, the best one known for sure.', sim: T(tile('Pairs tried', '6 of 6', 'good')) },
        { id: 'random', label: 'Use a random search of 6 trials', consequence: '2 trials land on the same pair, and one pair is never tried.', sim: T(tile('Pairs tried', '5 of 6', 'bad')) },
        { id: 'allparallel', label: 'Use all 10 runs with the default search', consequence: '10 trials for 6 pairs: some repeat, and 4 runs are paid for twice.', sim: T(tile('Runs wasted', '4', 'bad')) },
      ],
      correct: 'grid', why: '6 choices, all categories, room for all of them: a grid tries each exactly once. Grid search needs every parameter to be categorical, integer or discrete, which these are.' },
    { id: 'tuning-log', from: 'quality', report: 'Tycho Freight tunes the learning rate from 0.0001 to 0.1 on a linear scale. 36 of 40 trials land above 0.01, and all 36 diverge. You need the next 40 trials to stop wasting most of the budget.', plain: 'Mirae noticed that Freight\'s tuning job searched the learning rate, how big a step the network takes each update, from 0.0001 to 0.1, spread evenly along that range. Nearly all of the 40 trials landed between 0.01 and 0.1, and all 36 of those diverged, which means their error blew up instead of falling. Most of the run produced nothing useful.',
      ask: 'What should you change?',
      nudge: 'Look at how many powers of 10 the range covers and how many trials landed in each.',
      before: only([table('trials by learning rate', ['range', 'trials'], [['0.0001 to 0.001', 0], ['0.001 to 0.01', 4], ['0.01 to 0.1', 36]], { rowTones: [null, null, 'bad'] })]),
      options: [
        { id: 'logscale', label: 'Put the learning rate on a log scale', consequence: 'Trials now spread evenly across each power of 10. 13 land in each decade.', sim: T(tile('Trials below 0.01', '27', 'good')) },
        { id: 'grid', label: 'Use a grid of 40 values from 0.0001 to 0.1', consequence: 'Evenly spaced on a linear line: 36 still land above 0.01.', sim: T(tile('Trials below 0.01', '4', 'bad')) },
        { id: 'moretrials', label: 'Run 100 trials so more of the range is tried', consequence: '90 land above 0.01. More money, same lopsided search.', sim: T(tile('Trials below 0.01', '10', 'bad')) },
      ],
      correct: 'logscale', why: 'On a linear scale, 9 tenths of 0.0001 to 0.1 sits above 0.01. UNIT_LOG_SCALE spreads trials evenly across each power of 10.' },
    { id: 'tuning-metric', from: 'quality', report: 'Tycho Play\'s tuning job finished 40 trials. Its best trial has training accuracy 0.99 and test set AUC 0.77. You need the job to pick a trial that reaches AUC 0.83 on new rows.', plain: 'Mirae looked at Play\'s finished tuning job of 40 trials. The job was told to maximize training_accuracy, and its best trial has training accuracy 0.99 but test set AUC only 0.77, when she wants 0.83. Play would ship whichever trial the job calls best, so the pick matters.',
      ask: 'What should you change?',
      nudge: 'Look at which metric the job was told to maximize, and which rows that metric is measured on.',
      before: only([text('tuning job spec', [{ k: 'metric', v: 'training_accuracy, maximize' }, { k: 'algorithm', v: 'default' }]), tiles(tile('Best trial, training', '0.99'), tile('Best trial, test set', '0.77', 'bad', '0.83'))]),
      options: [
        { id: 'moretrials', label: 'Run 80 trials so the search finds a better setting', consequence: 'It finds a model that memorizes even better. Test set 0.75.', sim: T(tile('Test set', '0.75', 'bad', '0.83')) },
        { id: 'valmetric', label: 'Maximize AUC on the validation set instead', consequence: 'The job now rewards what holds up on unseen rows. Best trial: test set 0.84.', sim: T(tile('Test set', '0.84', 'good', '0.83')) },
        { id: 'allparallel', label: 'Run all trials at once so more settings finish', consequence: 'Same metric, so the same memorizing winner, faster.', sim: T(tile('Test set', '0.77', 'bad', '0.83')) },
      ],
      correct: 'valmetric', why: 'The job optimizes exactly the metric you name. Name training accuracy and it rewards memorizing; name a validation metric and it rewards models that generalize.' },
    { id: 'tuning-report', from: 'ops', report: 'Tycho Play\'s tuning job finished all 40 trials, but no trial reported a value for the metric auc, and the best trial is listed as none. You need the job to rank its trials by AUC.', plain: 'An alert says Play\'s tuning job finished all 40 trials, but none of them reported a value for the metric auc. AUC is the score used to rank the trials, and the job lists the best trial as none. After 40 training runs, Play has no settings to use, and the job learns a trial\'s score only from what that trial\'s training code sends back to it.',
      ask: 'What should you change?',
      nudge: 'Look at how the job finds out the AUC of each trial, and which row says it never did.',
      before: only([text('tuning job', [{ k: 'trials', v: '40 of 40 done' }, { k: 'metric auc', v: 'not reported', tone: 'bad' }, { k: 'best trial', v: 'none', tone: 'bad' }])]),
      options: [
        { id: 'moretrials', label: 'Rerun the job with 80 trials and a wider search', consequence: '80 trials, none reporting. Still no ranking.', sim: T(tile('Ranked trials', '0', 'bad')) },
        { id: 'logscale', label: 'Put the learning rate on a log scale', consequence: 'Better spread trials, still unscored.', sim: T(tile('Ranked trials', '0', 'bad')) },
        { id: 'hypertune', label: 'Report AUC with cloudml-hypertune', consequence: 'Each trial sends its AUC when it ends. The job ranks all 40.', sim: T(tile('Ranked trials', '40', 'good')) },
      ],
      correct: 'hypertune', why: 'The tuning job only knows what your code tells it. The cloudml-hypertune package reports the metric at the end of each trial.' },
    { id: 'tuning-two', from: 'quality', report: 'Tycho Freight\'s tuning job ran 40 trials over the learning rate, 0.0001 to 0.1. Its best trial has training accuracy 0.99 and test set AUC 0.76. You need the next run to waste fewer trials and pick a trial that reaches AUC 0.83 on the test set.', plain: 'Mirae says Freight\'s tuning job ran 40 trials over the learning rate, and its best trial has training accuracy 0.99 but test set AUC 0.76, when she wants 0.83. The spec shows random search, which picks settings by chance, chasing training_accuracy over a linear scale from 0.0001 to 0.1. The table shows 36 of the 40 trials landed between 0.01 and 0.1, and all 36 diverged, meaning their error blew up.',
      ask: 'Which 2 actions should you take?',
      nudge: 'Look at what the spec rewards and where the table shows the trials landing.',
      before: only([text('tuning job spec', [{ k: 'algorithm', v: 'random search' }, { k: 'metric', v: 'training_accuracy, maximize' }, { k: 'learning_rate', v: '0.0001 to 0.1, linear scale' }]),
        table('trials by learning rate', ['range', 'trials', 'diverged'], [['0.0001 to 0.001', 0, 0], ['0.001 to 0.01', 4, 0], ['0.01 to 0.1', 36, 36]])]),
      options: [
        { id: 'moretrials', label: 'Run 80 trials instead of 40', consequence: '72 trials land above 0.01, and the winner is still picked by training accuracy. Test set 0.75, at twice the bill.', sim: T(tile('Test set', '0.75', 'bad', '0.83')) },
        { id: 'valmetric', label: 'Maximize AUC on the validation set instead', consequence: 'The job now rewards what holds up on unseen rows. But 36 of 40 trials still land above 0.01 and diverge: best test set 0.79.', sim: T(tile('Test set', '0.79', 'bad', '0.83')) },
        { id: 'allparallel', label: 'Run all 40 trials at once', consequence: 'Done in an hour, with the same metric and the same lopsided range. Test set 0.76.', sim: T(tile('Test set', '0.76', 'bad', '0.83')) },
        { id: 'logscale', label: 'Spread the trials on a log scale', consequence: 'About 13 trials now land in each power of 10, and the job still crowns the trial that memorizes best. Test set 0.78.', sim: T(tile('Test set', '0.78', 'bad', '0.83')) },
      ],
      correct: 'valmetric', also: 'logscale', why: '2 faults in one spec. The job optimizes exactly the metric you name, so name a validation metric. On a linear scale most of 0.0001 to 0.1 sits above 0.01, so spread trials with a log scale. With both, the best trial reaches 0.85 held back.' },
    { id: 'tuning-exam-fraud', exam: true, from: 'cost', report: 'Tycho Bank\'s fraud network has 3 settings to tune before it goes live, and today it scores AUC 0.81 on the test set. 1 trial takes 30 minutes on 1 GPU. The training code already reports validation AUC with cloudml-hypertune. It is Monday morning. You need test set AUC of 0.85 by Friday, using no more than the 60 trials Oskar pays for.', plain: 'Oskar will pay for 60 trials, each a 30 minute training run, and Mirae wants Bank\'s fraud network to reach AUC 0.85 on the test set when it scores 0.81 today. The search space lists 3 settings, each with a range and a scale, where log means the values are spread evenly across powers of 10.',
      ask: 'What should you do?',
      nudge: 'Look at how many trials are paid for, how many days you have, and whether each trial can learn from the last.',
      before: only([table('search space', ['setting', 'range', 'scale'], [['learning rate', '0.0001 to 0.1', 'log'], ['dropout', '0.0 to 0.5', 'linear'], ['first layer units', '64 to 1,024', 'linear']]),
        tiles(tile('Trials paid for', '60'), tile('1 trial', '30 min'), tile('Time left', '4 days'), tile('Test set AUC now', '0.81', 'warn', '0.85'))]),
      options: [
        { id: 'grid', label: 'Run a grid search tuning job over 60 fixed points: 3 learning rates, 4 dropouts, 5 widths', consequence: 'Every point is fixed before any result is in, and the learning rate, which spans 3 powers of 10, gets only 3 values. Best 0.83, under 0.85.', sim: T(tile('Best test set AUC', '0.83', 'bad', '0.85'), tile('Trials', '60', 'good', '60')) },
        { id: 'bayes', label: 'Run a tuning job of 60 trials, 4 at a time, with the default search', consequence: 'Each set of 4 is picked from what earlier trials scored. 7.5 hours of wall time, best test set AUC 0.86.', sim: T(tile('Best test set AUC', '0.86', 'good', '0.85'), tile('Wall time', '7.5 h', 'good', '4 days')) },
        { id: 'random', label: 'Run a tuning job of 60 trials, 4 at a time, with random search', consequence: 'The learning rate is sampled on its log scale, but each trial ignores what earlier ones scored. Best 0.84 after 7.5 hours, under 0.85.', sim: T(tile('Best test set AUC', '0.84', 'bad', '0.85'), tile('Wall time', '7.5 h', 'good', '4 days')) },
        { id: 'allparallel', label: 'Run a tuning job of 60 trials, all 60 in parallel', consequence: 'Done in 30 minutes, but every trial is picked blind. Best 0.83, under 0.85, and 4 days of slack never used.', sim: T(tile('Best test set AUC', '0.83', 'bad', '0.85'), tile('Wall time', '30 min')) },
      ],
      correct: 'bayes', why: 'A fixed trial budget and a loose deadline favor the search that learns: the default Bayesian optimization, a few trials at a time. Random search spends the same 60 trials without learning from them, all at once trades quality for a speed nobody needs here, and a grid fixes its 60 points in advance, so a wide log range gets a coarse look. The hypertune line rules nothing out: every option needs it.' },
    { id: 'tuning-exam-sql', exam: true, from: 'speed', report: 'Tycho Market\'s analysts built a boosted tree classifier in BigQuery ML that flags orders likely to be returned. It scores test set ROC AUC 0.77, with 3 settings picked by hand. The analysts write SQL and no Python, and the table holds 9 million orders. You need ROC AUC of 0.80 before the holiday season, within the 20 or so training runs Oskar will pay for.', plain: 'Tobi says Market\'s analysts built a boosted tree model in BigQuery ML that flags orders likely to be returned, and it scores ROC AUC 0.77 on the test set when the merchandising lead wants 0.80 before the holiday season. The CREATE MODEL statement shows 3 settings picked by hand: the depth of each tree, how big a step each tree takes (learn_rate) and subsample, the share of rows each tree sees.',
      ask: 'What should you do?',
      nudge: 'Look at who has to write the tuning, and in what language the statement is written today.',
      before: only([text('CREATE MODEL today', [{ k: 'model_type', v: 'BOOSTED_TREE_CLASSIFIER' }, { k: 'max_tree_depth', v: '6, picked by hand' }, { k: 'learn_rate', v: '0.3, picked by hand' }, { k: 'subsample', v: '1.0, picked by hand' }]),
        tiles(tile('Test set ROC AUC', '0.77', 'warn', '0.80'), tile('Runs paid for', 'about 20'))]),
      options: [
        { id: 'moretrials', label: 'Tune in the same CREATE MODEL with NUM_TRIALS = 100', consequence: 'Test set 0.81, the same as a 20 trial search found, at 5 times the runs Oskar pays for.', sim: T(tile('Runs', '100', 'bad', 'about 20')) },
        { id: 'bayes', label: 'Export the rows and run an Agent Platform tuning job of 20 trials', consequence: 'It would find similar settings, but it needs Python training code in a container that reports its metric. Nobody on the team can write or keep it.', sim: T(tile('Python to write', 'a training app', 'bad')) },
        { id: 'byhand', label: 'Run 20 CREATE MODEL statements, changing one setting at a time', consequence: 'All in SQL and 20 runs. But depth and learning rate work together, and moving one at a time never tries them together: best test set 0.79, under 0.80.', sim: T(tile('Test set ROC AUC', '0.79', 'bad', '0.80'), tile('Runs', '20', 'good')) },
        { id: 'bqtune', label: 'Set NUM_TRIALS = 20 and search ranges in the same CREATE MODEL', consequence: 'BigQuery ML runs 20 trials, ranks them on ROC AUC, its default for classifiers, and keeps the best. Test set 0.81, all in SQL.', sim: T(tile('Test set ROC AUC', '0.81', 'good', '0.80'), tile('Runs', '20', 'good')) },
      ],
      correct: 'bqtune', why: 'BigQuery ML tunes inside CREATE MODEL: set NUM_TRIALS and ranges for the settings, and it searches, with VIZIER_DEFAULT as one algorithm choice, ranking classifiers on ROC AUC by default. A tuning job on Agent Platform needs Python the team does not write; 100 trials break the budget; one setting at a time by hand misses settings that work together. The 9 million rows rule nothing out.' },
  ],
  clue: {
    question: 'What are we deciding? How the tuning trials should be run.',
    scenario: 'Play\'s network needs tuning. Oskar pays for [[budget]], each [[hour]]. Mirae wants [[best]], and [[week]]. The model is [[torch]] and its data sits [[where]].',
    phrases: [
      { id: 'budget', text: 'only 40 runs (40 tries of different settings, then no more)', owner: 'cost', why: 'With so few trials, each one must count. So later trials should learn from the results of earlier ones.' },
      { id: 'best', text: 'the best AUC 40 runs can buy (AUC is a score for how well the model ranks, and higher is better)', owner: 'quality', why: 'The goal is the best AUC from a small number of runs, so search quality matters more than speed. That means a few trials at a time, each chosen using Bayesian optimization, which learns from past results.' },
      { id: 'week', text: 'results by next Monday', owner: 'speed', why: 'A week is enough to run 40 one hour trials in sets of 4, about 10 hours in all. So there is no reason to run them all at once and lose the chance to learn between sets.' },
      { id: 'hour', text: 'about an hour long', owner: null, either: true, why: 'Run length sets the total time but not the method once the deadline is loose. It can also decide it, since it is what shows that 40 one hour runs fit in a week in small sets.' },
      { id: 'torch', text: 'Python', owner: null, why: 'Tuning jobs run any framework your code uses, so the framework does not change how trials are run.' },
      { id: 'where', text: 'in Google Cloud\'s file storage', owner: null, why: 'Where the data sits does not change how trials are chosen, so it does not decide it.' },
    ],
    verdict: 'A tuning job with a few trials at a time, each picked from earlier results.',
    one: { ask: 'Which ONE detail makes it worth letting each trial learn from the ones before it?', pick: 'budget', offer: ['budget', 'torch', 'where'] },
  },
  practice: {
    question: 'What are we deciding? How the tuning trials for Freight\'s model should be run.',
    scenario: 'Tycho Freight, the delivery service, needs its delivery time model tuned. The budget allows [[budget]], each [[hours]]. The goal is [[goal]], needed [[due]]. The code is written [[tf]].',
    phrases: [
      { id: 'budget', text: '20 trials and no more', owner: 'cost', why: 'With so few trials each one must count, so later trials should learn from the results of earlier ones.' },
      { id: 'goal', text: 'the lowest error those trials can reach', owner: 'quality', why: 'The best AUC from a few trials matters more than speed. So run a few at a time and let Bayesian optimization pick each next set from past results.' },
      { id: 'due', text: 'in 2 weeks', owner: 'speed', why: 'At 2 hours each, 20 trials take 40 hours of work, which fits easily in 2 weeks in small sets. So there is no reason to run them all at once.' },
      { id: 'hours', text: 'about 2 hours long', owner: null, either: true, why: 'Run length sets the total time but not the method when the deadline is loose. It can also decide it, since it shows that 20 runs of 2 hours fit in 2 weeks in small sets.' },
      { id: 'tf', text: 'in a common Python library', owner: null, why: 'Tuning jobs run any framework the code uses, so it does not change how trials are run.' },
    ],
    verdict: 'A tuning job running a few trials at a time, each picked from earlier results.',
  },
};

// ---------- Level 4: 30% busy ----------

const trainFail: Idea = {
  id: 'train-fail',
  idea: 'Read the symptom before buying hardware. GPUs mostly idle means the input is slow (data cannot reach them fast enough); a loss that stops being a number means steps too big or bad inputs; out of memory means the batch is too big; restarting from zero means no checkpoints were saved.',
  nearMiss: 'Read the symptom before buying hardware. GPUs mostly idle means the model is too small for them (they finish too fast); a loss that stops being a number means steps too big or bad inputs; out of memory means the batch is too big; restarting from zero means no checkpoints were saved.',
  nearMissWhy: 'Idle GPUs are waiting for data. A bigger model or more GPUs would wait too; reading the input faster, in parallel and ahead of time, is the fix.',
  runnerUp: 'More GPUs',
  facts: ['C12', 'C13', 'C14', 'C15', 'C16', 'C20', 'C38', 'C39', 'C54', 'C55', 'C56'],
  part: 'The level picker\'s data as 1,000 TFRecord files, read in parallel and prefetched',
  attempt: {
    story: { title: 'Rows the level picker reads, a few of them',
      columns: ['player', 'level', 'minutes played', 'stored in', 'read'],
      rows: [['P-55120', 4, 38, 'play.csv', 'line 1'], ['P-55121', 7, 12, 'play.csv', 'line 2'], ['P-55122', 2, 55, 'play.csv', 'line 3'], ['P-55123', 9, 21, 'play.csv', 'line 4']] },
    setup: 'The level picker learns from 30 days of play, and a training run takes 11 hours. The rows sit in Cloud Storage, which is Google Cloud\'s file store.',
    ask: 'What makes the level picker\'s nightly run faster?',
    nudge: 'Look at how busy the chips are and what the reader is doing while they wait.',
    before: sim([n('gcs', 'One CSV file', '900 GB'), n('read', 'Reader', 'line by line'), n('gpu', '4 GPUs', '30% busy', 'bad')],
      [e('gcs', 'read', 1), e('read', 'gpu', 1)], 'GPU graph: 30% busy for the whole run.',
      [tiles(tile('GPU busy', '30%', 'bad', '80%'), tile('Run time', '11 h', 'bad', '6 h'))]),
    options: [
      { id: 'moregpus', label: 'Train on 8 GPUs instead of 4, so each step finishes sooner',
        consequence: '8 GPUs now wait on the same slow reader. Each is 15% busy, the run still takes 11 hours, and the bill doubles.',
        sim: sim([n('gcs', 'One CSV file', '900 GB', 'warn'), n('read', 'Reader', 'line by line', 'bad'), n('gpu', '8 GPUs', '15% busy', 'bad')],
          [e('gcs', 'read', 1, 'warn'), e('read', 'gpu', 1, 'bad')], 'Twice the GPUs, the same wait.',
          [tiles(tile('GPU busy', '15%', 'bad', '80%'), tile('Run time', '11 h', 'bad', '6 h'), tile('GPU bill', '2x', 'bad'))]) },
      { id: 'smallbatch', label: 'Halve the batch size so each step is lighter and quicker to read',
        motion: { kind: 'transform', columns: ['read'], to: [['line 1, step 1'], ['line 2, step 1'], ['line 3, step 2'], ['line 4, step 2']], still: ['stored in'], term: 'batch size', note: 'Each step takes half the rows, but they still come from 1 CSV file read line by line, so the GPUs still wait.' },
        consequence: 'Each step needs half the rows, but there are twice as many steps. The reader is still the limit: 11 hours.',
        sim: T(tile('GPU busy', '29%', 'bad', '80%'), tile('Run time', '11 h', 'bad', '6 h')) },
      { id: 'pipeline', label: 'Split the rows into 1,000 TFRecord files, read in parallel and ahead of time',
        motion: { kind: 'transform', columns: ['stored in', 'read'], to: [['part 0001.tfrecord', 'in parallel'], ['part 0412.tfrecord', 'in parallel'], ['part 0733.tfrecord', 'in parallel'], ['part 0958.tfrecord', 'prefetched']], term: 'input pipeline', note: 'The rows now sit in 1,000 TFRecord files read 16 at once, and the next batch loads while the GPUs train on this one.' },
        consequence: 'While the GPUs work on one batch, the next is already loaded. GPUs 88% busy; the run takes 3 hours 50 minutes.',
        sim: sim([n('gcs', '1,000 TFRecord files', '900 GB', 'good'), n('read', 'Reader', '16 files at once, prefetch', 'good'), n('gpu', '4 GPUs', '88% busy', 'good')],
          [e('gcs', 'read', 4, 'good'), e('read', 'gpu', 4, 'good')], 'The next batch is always waiting.',
          [tiles(tile('GPU busy', '88%', 'good', '80%'), tile('Run time', '3.8 h', 'good', '6 h'))]) },
    ],
    play: { kind: 'spot', prompt: 'Something in this run makes everything else wait. Tap the part that holds it up.', items: [
      { id: 'gpus', text: 'The chips: 4 GPUs, the chips that do the network\'s math, 30% busy all run', option: 'moregpus' },
      { id: 'batch', text: 'The batch: each step works through 512 rows at once', option: 'smallbatch' },
      { id: 'input', text: 'The input: 900 GB of play rows, held as 1 CSV file in Cloud Storage', option: 'pipeline' },
    ] },
    correct: 'pipeline',
    runnerUp: 'moregpus',
    why: '30% busy means the GPUs are waiting for data most of the time, not short of power. Fix the input: many files read in parallel, and the next batch prefetched while this one trains. More GPUs only add more waiting, at twice the price.',
  },
  incidents: [
    { id: 'train-fail-oom', from: 'ops', report: 'Tycho Care\'s x-ray network has never finished a step: step 1 stops with out of memory on a 16 GB GPU. Care\'s quota allows only two 16 GB GPUs and no larger GPU type in the region. You need the job running within that quota.', plain: 'An alert says Care\'s imaging network stopped at its first step with "ResourceExhausted: out of memory", which means the GPU did not have room for what it was asked to hold. The log shows 512 rows per GPU on a 16 GB GPU, and Care\'s quota, the limit Google Cloud sets on its project, allows only two 16 GB GPUs and no larger type in the region. Until it runs, Care has no model at all.',
      ask: 'What should you change?',
      nudge: 'Look at how much memory 1 GPU has and how many rows each one is asked to hold.',
      before: only([text('job log', [{ k: 'step 1', v: 'ResourceExhausted: out of memory', tone: 'bad' }, { k: 'batch size', v: '512 per GPU' }, { k: 'GPU memory', v: '16 GB' }, { k: 'quota', v: 'two 16 GB GPUs; no larger GPU type in the region' }])]),
      options: [
        { id: 'biggpu', label: 'Move to a machine with an 80 GB GPU', consequence: 'It would fit, but Care\'s quota holds no GPU type larger than 16 GB in its region. The job never starts.', sim: T(tile('Machines granted', '0', 'bad')) },
        { id: 'dataparallel', label: 'Run data parallel on both 16 GB GPUs, 512 images on each', consequence: 'Each GPU still holds a full batch of 512. Out of memory on both.', sim: T(tile('Steps run', '0', 'bad')) },
        { id: 'smallbatch', label: 'Lower the batch size to 128', consequence: 'A quarter of the images in memory at once. It fits and trains.', sim: T(tile('GPU memory used', '13 GB', 'good', '16 GB')) },
      ],
      correct: 'smallbatch', why: 'GPU memory holds the weights plus every row of the batch in flight. A batch too large for the accelerator\'s memory is the usual cause; a smaller batch, or a machine with more memory, fixes it. With no larger GPU in the quota, and the same 512 rows on each GPU, the batch is the lever.' },
    { id: 'train-fail-nan', from: 'quality', report: 'Tycho Play\'s run gets 300 steps in, then its loss turns NaN. Yesterday\'s run on the same rows finished cleanly, and only the config changed today. You need the run to finish cleanly again.', plain: 'Mirae reports that Play\'s run got 300 steps in, then its loss, the error the network is trying to shrink, turned into NaN, short for not a number, and nothing more could be learned. The config shows what changed since yesterday\'s clean run on the same rows. In the chart the loss grows faster at every step before it breaks.',
      ask: 'What should you change?',
      nudge: 'Look at what changed since yesterday and how loss moves in the steps before it breaks.',
      before: only([text('config, today against yesterday', [{ k: 'learning_rate', v: '0.5, was 0.001' }, { k: 'batch_size', v: '256, unchanged' }, { k: 'rows', v: 'unchanged' }]), curve('Loss by step', 'step, 0 to 250', 'loss', [{ name: 'training', pts: [0.7, 0.9, 1.6, 3.1, 7.8, 19], tone: 'bad' }], 'Loss grows faster every 50 steps until it becomes NaN at step 300.')]),
      options: [
        { id: 'checkpoint', label: 'Restart from the last checkpoint', consequence: 'Same settings, same blow up 300 steps later.', sim: T(tile('Loss at step 300', 'NaN', 'bad')) },
        { id: 'lowerlr', label: 'Set the learning rate back to 0.001 or near it', consequence: 'Small steps again. Loss falls smoothly past step 300.', sim: T(tile('Loss at step 300', '0.41', 'good')) },
        { id: 'smallbatch', label: 'Halve the batch size', consequence: 'Noisier steps of the same huge size. NaN at step 180.', sim: T(tile('Loss at step 180', 'NaN', 'bad')) },
      ],
      correct: 'lowerlr', why: 'Steps that big overshoot until the numbers overflow. A learning rate too big for the architecture is the usual cause of NaN errors in training.' },
    { id: 'train-fail-inputs', from: 'quality', report: 'Tycho Market\'s run shows loss NaN at step 1, at the default learning rate and a batch of 256. You need the run to get past step 1 and learn.', plain: 'Mirae reports that Market\'s run shows NaN, short for not a number, from the very first step, even at the default learning rate and batch size. The 2 training rows shown include order M-202, which shipped 0 items and has NaN as its return ratio. A run that breaks at step 1 means Market has no model at all.',
      ask: 'What should you change?',
      nudge: 'Look at the training rows themselves, and at when in the run the trouble first shows.',
      before: only([table('training rows', ['order', 'items shipped', 'return ratio'], [['M-201', 3, 0.33], ['M-202', 0, 'NaN']])]),
      options: [
        { id: 'lowerlr', label: 'Use a learning rate 10 times lower', consequence: 'Still NaN at step 1. The bad value is in the rows, not the steps.', sim: T(tile('Loss at step 1', 'NaN', 'bad')) },
        { id: 'cleaninputs', label: 'Fix the bad values in the input column', consequence: 'Zero shipped now gives a ratio of 0. Every row is a number and training runs.', sim: T(tile('Loss at step 1', '0.69', 'good')) },
        { id: 'smallbatch', label: 'Cut the batch size from 256 to 32', consequence: 'Smaller batches still meet the NaN row in the first epoch.', sim: T(tile('Loss at step 4', 'NaN', 'bad')) },
      ],
      correct: 'cleaninputs', why: 'NaN at the very first step, at a normal learning rate, comes from the inputs. One NaN in 1 row turns the whole loss into NaN.' },
    { id: 'train-fail-preempt', from: 'cost', report: 'Tycho Freight runs a 20 hour training job on Spot VMs to cut the bill. Twice this week it was preempted at hour 15 and started again from zero. You need to stop losing paid hours while keeping the Spot discount.', plain: 'Oskar noticed that Freight is paying for lost work. The 20 hour job runs on Spot VMs, spare Google machines sold at a discount that Google can take back at any time, and twice this week it was taken back at hour 15 and began again from zero. That is 30 hours of paid training lost, and the tiles show no checkpoints, which are saved copies of progress.',
      ask: 'What should you do?',
      nudge: 'Look at what happens to the paid hours when a machine is taken back, and what the tiles say was saved.',
      before: only([tiles(tile('Hours lost this week', '30', 'bad'), tile('Checkpoints', 'none'))]),
      options: [
        { id: 'standard', label: 'Run the job at night, when fewer Spot VMs are taken back', consequence: 'Spot VMs can be taken back at any hour. The night runs still lose every hour since the start.', sim: T(tile('Hours lost', 'up to 15 a preemption', 'bad'), tile('Bill', 'Spot price')) },
        { id: 'checkpoint', label: 'Save a checkpoint every 30 minutes and resume from it', consequence: 'After a preemption the job resumes from the last checkpoint. At most 30 minutes lost, discount kept.',
          sim: only([curve('Hours of training kept, one preemption at hour 15', 'hour, 0 to 20', 'hours of training kept', [{ name: 'no checkpoints', pts: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 12.5, 13, 13.5, 14, 14.5, 15, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5], tone: 'bad', dashed: true }, { name: 'a checkpoint every 30 min', pts: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 12.5, 13, 13.5, 14, 14.5, 15, 15, 15.5, 16, 16.5, 17, 17.5, 18, 18.5, 19, 19.5], tone: 'good' }], 'Without checkpoints the preemption at hour 15 throws away all 15 hours. With a checkpoint every 30 minutes it loses at most half an hour.', { mark: { at: 30, label: 'preempted' } }),
            tiles(tile('Hours lost', '0.5 max', 'good'), tile('Bill', 'Spot price', 'good'))]) },
        { id: 'moregpus', label: 'Use twice the GPUs, so it finishes before a preemption', consequence: 'A 10 hour run on Spot can still be reclaimed at any minute.', sim: T(tile('Hours lost', 'up to 10', 'bad')) },
      ],
      correct: 'checkpoint', why: 'Spot VMs can be reclaimed at any time. The job is retried, and with checkpoints it resumes from the last one instead of starting over. Standard VMs avoid preemption but give up the discount.' },
    { id: 'train-fail-busy', from: 'speed', report: 'Tycho Bank\'s fraud network trains on 4 GPUs, and a run takes 9 hours. You need the run down to 3 hours.', plain: 'Tobi says Bank\'s fraud network trains on 4 GPUs for 9 hours when it must take 3. Last night\'s numbers show the GPUs busy 97% of the time while the input is already split into TFRecord shards, a file format built for fast training reads, with 16 read at once. A slow nightly run leaves the bank\'s fraud model out of date for longer.',
      ask: 'What should you change?',
      nudge: 'Look at how busy the GPUs are and what that says they are waiting for.',
      before: only([tiles(tile('GPU busy', '97%'), tile('Input', 'TFRecord shards, 16 read at once'), tile('Run time', '9 h', 'bad', '3 h'))]),
      options: [
        { id: 'pipeline', label: 'Prefetch more batches and read more files at once', consequence: 'The GPUs were not waiting. Still 9 hours.', sim: T(tile('Run time', '9 h', 'bad', '3 h')) },
        { id: 'moregpus', label: 'Train on 16 GPUs, with the model copied on each', consequence: '4 times the hands on the same work, less the time spent sharing gradients: 2 hours 35 minutes.', sim: T(tile('Run time', '2.6 h', 'good', '3 h')) },
        { id: 'smallbatch', label: 'Raise the learning rate so it needs fewer steps', consequence: 'Steps grow and the loss jumps around, and the run still needs about as many epochs: 9 hours.', sim: T(tile('Run time', '9 h', 'bad', '3 h')) },
      ],
      correct: 'moregpus', why: 'This time the GPUs are busy, not waiting: they are the limit. More of them, each with a copy of the model and a slice of each batch, shorten the run.' },
    { id: 'train-fail-fuse', from: 'speed', report: 'Tycho Freight\'s training job copies 2 TB of photos to each worker\'s disk before step 1. 90 minutes of every run pass before training starts. You need training to start without that wait.', plain: 'Tobi says Freight\'s training job copies 2 TB of photos onto each worker\'s disk before its first step, so 90 minutes of every run pass before any learning starts. The photos are 4 million small files. That is 90 minutes of paid machines doing no training every night.',
      ask: 'What should you change?',
      nudge: 'Look at what happens for 90 minutes before step 1, and how many files are copied.',
      before: only([tiles(tile('Copy before step 1', '90 min', 'bad'), tile('Files', '4 million small'))]),
      options: [
        { id: 'bigdisk', label: 'Give each worker faster, bigger local disks for the copy', consequence: 'The copy drops to 70 minutes. Still a copy per worker, per run.', sim: T(tile('Before step 1', '70 min', 'bad')) },
        { id: 'fuse', label: 'Stream the bucket through Cloud Storage FUSE at /gcs', consequence: 'Data streams to the job as it trains. Step 1 starts in 2 minutes.', sim: T(tile('Before step 1', '2 min', 'good')) },
        { id: 'moregpus', label: 'Add more GPUs to each worker', consequence: 'Every worker still copies 2 TB first.', sim: T(tile('Before step 1', '90 min', 'bad')) },
      ],
      correct: 'fuse', why: 'With Cloud Storage FUSE, buckets appear under /gcs and training data streams to the job instead of downloading to every machine. Fewer, larger files cut the time spent opening objects.' },
    { id: 'train-fail-scale', from: 'quality', report: 'Tycho Play\'s network reads days played, 0 to 3,000, and lifetime coins, 0 to 40 million, as raw numbers. Its loss jumps for hours, while boosted trees on the same columns were fine. You need the network\'s loss to settle so it can learn.', plain: 'Mirae says Play\'s network reads 2 columns as raw numbers, days played from 0 to 3,000 and lifetime coins from 0 to 40 million, and its loss, the error it is trying to shrink, jumps around for hours. Boosted trees on the same columns were fine, so the data itself is not broken. The level picker cannot learn while its loss will not settle.',
      ask: 'What should you change?',
      nudge: 'Look at the largest value in each column and how one step size treats them both.',
      before: only([table('2 input columns, raw', ['column', 'smallest', 'largest'], [['days played', 0, '3,000'], ['lifetime coins', 0, '40,000,000']])]),
      options: [
        { id: 'lowerlr', label: 'Lower the learning rate tenfold', consequence: 'Smaller steps, and coins still swamp days. Loss settles after 3 times the steps, at AUC 0.79.', sim: T(tile('Steps to settle', '3 times', 'bad'), tile('Test set AUC', '0.79', 'bad', '0.80')) },
        { id: 'scale', label: 'Use z scores, with means from training rows', consequence: 'Coins logged first, then both columns z scored: they sit near 0, within a few units. Loss falls smoothly and test set AUC reaches 0.84 in a third of the steps.', sim: T(tile('Test set AUC', '0.84', 'good', '0.80'), tile('Live AUC', '0.84', 'good')) },
        { id: 'scaleall', label: 'Use z scores, with means from all rows, test too', consequence: 'Training is just as smooth. But the test set helped set the means: test set 0.85, live 0.84.', sim: T(tile('Test set AUC', '0.85', 'warn'), tile('Live AUC', '0.84', 'bad')) },
      ],
      correct: 'scale', why: 'One step size serves every input, so a column in the millions swamps one in the thousands. Scale each to a z score with means from training rows only, then apply those to the test set and serving. Trees split on order, so they do not care.' },
    { id: 'train-fail-two', from: 'cost', report: 'Tycho Freight trains its network on 4 GPUs on Spot VMs to cut the bill. The data is one 900 GB CSV in Cloud Storage, read line by line. Twice this week a preemption at hour 15 sent the run back to step 1. You need runs under 8 hours, down from 22, while keeping the Spot discount.', plain: 'Oskar says Freight trains its network on 4 GPUs using Spot VMs, spare machines sold at a discount that Google can take back at any time. The data is one 900 GB CSV file read line by line, so a run takes 22 hours when it must take under 8, and the GPUs sit 15% busy. Twice this week a take back at hour 15 sent the run back to step 1, and the tiles show no checkpoints, which are saved copies of progress.',
      ask: 'Which 2 actions should you take?',
      nudge: 'Look at the 2 symptoms in the tiles, one about busy GPUs and one about restarts, and what causes each.',
      before: only([tiles(tile('GPU busy', '15%', 'bad', '80%'), tile('Run time', '22 h', 'bad', 'under 8 h'), tile('Checkpoints', 'none'), tile('Preemptions this week', '2'))]),
      options: [
        { id: 'pipeline', label: 'Convert to 1,000 TFRecord files, read in parallel and prefetched', consequence: 'GPUs 90% busy, and a clean run takes 4 hours. A preemption still sends it back to step 1: this week\'s runs took 7 and 11 hours, one of them preempted twice.', sim: T(tile('GPU busy', '90%', 'good', '80%'), tile('Worst run this week', '11 h', 'bad', 'under 8 h')) },
        { id: 'standard', label: 'Switch to standard VMs, which are never preempted', consequence: 'No more restarts, at full price. The GPUs still sit 15% busy: 22 hours a run.', sim: T(tile('Run time', '22 h', 'bad', 'under 8 h')) },
        { id: 'checkpoint', label: 'Save a checkpoint every 30 minutes and resume from it', consequence: 'A preemption now costs 30 minutes at most, and the Spot price stays. The GPUs still wait on the reader: 22 hours a run.', sim: T(tile('Run time', '22 h', 'bad', 'under 8 h')) },
        { id: 'moregpus', label: 'Train on 8 GPUs instead of 4', consequence: '8 GPUs wait on the same reader at 8% busy. Still 22 hours, twice the bill, and a preemption still restarts it.', sim: T(tile('GPU busy', '8%', 'bad', '80%')) },
      ],
      correct: 'pipeline', also: 'checkpoint', why: '2 symptoms, 2 causes. GPUs mostly idle mean the input is slow: shard the file, read in parallel, prefetch. Restarts from step 1 mean no checkpoints: save them and Spot VMs resume. Together a run takes about 4 hours, preempted or not.' },
    { id: 'train-fail-exam-nan', exam: true, from: 'risk', report: 'Tycho Bank\'s new credit network fails on its first run: loss is NaN at step 1. It uses the default learning rate of 0.001 and a batch of 512, on 4 GPUs. The rows come from an export that runs in BigQuery each night. You need the network in model review by month end, and Bank\'s policy says no application may be removed from the training rows.', plain: 'Yara needs Bank\'s credit network in model review by month end, but its loss, the error it is trying to shrink, is NaN, short for not a number, at step 1. The table shows applicant A-5511 with $0 income and a debt to income of inf, meaning infinite, and the bank\'s policy says no application may be removed from the training rows.',
      ask: 'What should you do?',
      nudge: 'Look at the row with no income, what the debt to income column holds for it, and what the policy says about rows.',
      before: only([text('model policy, section 4', [{ k: 'training rows', v: 'every approved and refused application of the year; none may be removed' }]),
        table('training rows', ['application', 'income', 'debt', 'debt to income'], [['A-5510', '$4,200', '$1,300', 0.31], ['A-5511', '$0', '$900', 'inf']], { note: 'debt to income = IEEE_DIVIDE(debt, income), computed in the nightly export. 3% of applicants report no income.', cellTones: { '1,3': 'bad' } }),
        tiles(tile('Loss at step 1', 'NaN', 'bad'))]),
      options: [
        { id: 'lowerlr', label: 'Use a learning rate of 0.0001 for the first steps', consequence: 'Still NaN at step 1: one infinite input makes the loss NaN at any step size. The run never trains.', sim: T(tile('Loss at step 1', 'NaN', 'bad')) },
        { id: 'droprows', label: 'Filter out the rows where the ratio is infinite', consequence: 'Training runs, but 3% of applications are removed, which section 4 of the policy forbids.', sim: T(tile('Loss at step 1', '0.69', 'good'), tile('Applications removed', '3%', 'bad', 'none')) },
        { id: 'clip', label: 'Clip gradients at a norm of 1.0 in the optimizer', consequence: 'Clipping caps large gradients, but an infinite input makes the loss NaN before any gradient exists. Still NaN at step 1.', sim: T(tile('Loss at step 1', 'NaN', 'bad')) },
        { id: 'cleaninputs', label: 'Fix the export: a ratio of 0 plus a no income flag', consequence: 'Every row is a finite number again and every application stays in. Loss at step 1 is 0.69 and falls.', sim: T(tile('Loss at step 1', '0.69', 'good'), tile('Applications removed', '0', 'good')) },
      ],
      correct: 'cleaninputs', why: 'NaN at the very first step, at a normal learning rate, comes from the inputs: a division by zero in 1 column. Fix it where it is made, and keep the rows. A smaller step cannot repair a NaN; dropping the rows breaks the policy. 4 GPUs and month end rule nothing out.' },
    { id: 'train-fail-exam-photos', exam: true, from: 'speed', report: 'Tycho Care\'s skin photo network trains on 2 million small JPEG files, read through Cloud Storage FUSE at /gcs. It runs on the 4 GPUs Care\'s budget pays for, and a run takes 14 hours. Care\'s data policy says the photos stay in a bucket in Care\'s own region. You need each run to finish in 6 hours on the same 4 GPUs, ready for the morning clinic.', plain: 'Tobi says Care\'s skin photo network takes 14 hours a run on 4 GPUs but must finish in 6 so it is ready for the morning clinic. The profile shows each step spends 74% of its time waiting for input and only 26% computing, opening 256 files of about 180 KB one at a time through Cloud Storage FUSE, which makes a bucket look like a folder.',
      ask: 'What should you do?',
      nudge: 'Look at how the profile splits each step and how big each file is.',
      before: only([text('profile, one step', [{ k: 'waiting for input', v: '74%', tone: 'bad' }, { k: 'GPU compute', v: '26%' }, { k: 'average file', v: '180 KB' }, { k: 'files opened per step', v: '256, one at a time' }]),
        tiles(tile('GPUs', '4 of 4 paid for'), tile('Run', '14 h', 'bad', '6 h'))]),
      options: [
        { id: 'pipeline', label: 'Pack the photos into about 1,000 TFRecord files, read in parallel', consequence: 'Fewer, larger files cut the time spent opening objects, and the next batch waits while this one trains. GPUs 88% busy, 4 hours 20 minutes, in the same bucket.', sim: T(tile('GPU busy', '88%', 'good', '80%'), tile('Run', '4.3 h', 'good', '6 h')) },
        { id: 'amp', label: 'Use mixed precision training on the same 4 GPUs', consequence: 'Each step computes faster, but compute was a quarter of the step; the GPUs now wait even longer on the reader. 12 hours 30 minutes.', sim: T(tile('Run', '12.5 h', 'bad', '6 h')) },
        { id: 'workers', label: 'Use 16 DataLoader workers with prefetch on the same files', consequence: 'Files now open 16 at a time, and the GPUs wait less. But each of the 2 million files is still its own object read: 8 hours 30 minutes, past the 6.', sim: T(tile('GPU busy', '43%', 'warn', '80%'), tile('Run', '8.5 h', 'bad', '6 h')) },
        { id: 'bigdisk', label: 'Copy every photo to each worker\'s local SSD before step 1', consequence: 'Reads are quick once the copy is done, but copying 2 million small files takes 3 hours a run. 8 hours in all, past the 6 hour limit.', sim: T(tile('Run', '8 h', 'bad', '6 h')) },
      ],
      correct: 'pipeline', why: 'Three quarters of each step spent waiting for input means the reader is the limit. Many tiny files make every read an object lookup; fewer, larger files read in parallel with prefetch keep the GPUs fed. Faster math does not help a starved GPU, more readers over tiny files still pay a lookup per file, and a copy per run breaks the clock. The region rule rules nothing out.' },
    { id: 'train-fail-exam-vanish', exam: true, from: 'quality', report: 'Tycho Play\'s new 24 layer network predicts which shop offer each player will open. Every hidden layer uses a sigmoid activation, copied from an older design. Inputs are z scores with no blanks or infinite values, and the job runs on 2 GPUs, 90% busy. Offers change every Thursday. After 20 epochs the loss has barely moved, and the first layers\' gradients are 100,000 times smaller than the last layer\'s. You need the network to start learning.', plain: 'Mirae says Play\'s new 24 layer network is learning almost nothing: its loss went from 0.693 to 0.689 in 20 epochs. The table shows the gradients, the signals that tell each layer how to change, shrinking toward the first layers, from 0.02 at layer 24 down to 0.0000002 at layer 1.',
      ask: 'What should you do?',
      nudge: 'Look at how gradient size changes from layer 24 down to layer 1.',
      before: only([table('gradient size by layer, epoch 20', ['layer', 'gradient size'], [['1', '0.0000002'], ['12', '0.0004'], ['24', '0.02']], { rowTones: ['bad', 'warn', null] }), tiles(tile('Loss, epoch 1', '0.693'), tile('Loss, epoch 20', '0.689', 'bad'))]),
      options: [
        { id: 'raiselr', label: 'Raise the learning rate tenfold', consequence: 'The last layers now take steps 10 times bigger and the loss jumps around. The first layers still barely move.', sim: T(tile('Loss, epoch 20', '0.71', 'bad')) },
        { id: 'relu', label: 'Use ReLU activations in the hidden layers', consequence: 'Gradients now reach the first layers at a useful size. Loss falls from the first epoch and reaches 0.41 by epoch 20.', sim: T(tile('Loss, epoch 20', '0.41', 'good'), tile('Layer 1 gradient', '0.003', 'good')) },
        { id: 'clip', label: 'Clip gradients at a norm of 1.0 in the optimizer', consequence: 'Clipping caps gradients that are too big. These are far too small, so nothing changes.', sim: T(tile('Loss, epoch 20', '0.689', 'bad')) },
        { id: 'gpus', label: 'Train on 8 GPUs to fit more epochs before Thursday', consequence: 'Epochs run 4 times faster, and each one learns as little as before.', sim: T(tile('Loss, epoch 80', '0.684', 'bad')) },
      ],
      correct: 'relu', why: 'Gradients that shrink layer by layer until the first layers stop learning are vanishing gradients, and saturating activations such as sigmoid in a deep stack are the classic cause. The ReLU activation helps prevent it. A bigger step shakes the last layers without reaching the first; clipping is for gradients that explode; more GPUs only repeat the stall faster. Thursday rules nothing out.' },
    { id: 'train-fail-exam-spikes', exam: true, from: 'risk', report: 'Tycho Bank\'s network reads each customer\'s last 200 card payments in order, to flag accounts being taken over. Inputs are scaled and checked, and the learning rate is already 0.0001. Training runs smoothly for a few hundred steps, then gradient norms jump from about 1 to over a million and the loss turns NaN. Bank\'s security team reviews the model each quarter. You need clean runs that still retrain within 6 hours each night.', plain: 'Yara says Bank\'s network for flagging account takeovers trains smoothly for a few hundred steps, then its loss leaps a thousandfold and becomes NaN, short for not a number. The chart shows the gradient norm, the size of each update signal, steady near 1 and then leaping to over a million just before the break.',
      ask: 'What should you do?',
      nudge: 'Look at the chart just before the loss breaks, and at the window the nightly run must fit.',
      before: only([curve('Gradient norm by step', 'step, 100 to 700', 'norm', [{ name: 'gradient norm', pts: [1.1, 0.9, 1.3, 1.0, 40, 2000, 1400000], tone: 'bad' }], 'Steady near 1, then a leap of 6 powers of 10 just before the loss turns NaN.')]),
      options: [
        { id: 'lowerlr', label: 'Lower the learning rate to 0.00001', consequence: 'Every step is 10 times smaller, so the spikes come later and do less harm. But the run now takes about 30 hours, far past the 6 hour window.', sim: T(tile('Run', '30 h', 'bad', '6 h')) },
        { id: 'clip', label: 'Clip gradients at a norm of 1.0', consequence: 'No gradient can be larger than a norm of 1, so the rare spikes no longer throw the weights off. The loss falls past step 700, and a run takes 4 hours 10 minutes.', sim: T(tile('Loss at step 700', '0.22', 'good'), tile('Run', '4.2 h', 'good', '6 h')) },
        { id: 'relu', label: 'Swap the activations for ReLU', consequence: 'ReLU helps gradients that fade. These grow, and still blow up a few hundred steps in.', sim: T(tile('Loss at step 600', 'NaN', 'bad')) },
        { id: 'inputs', label: 'Clean the inputs again and drop the largest payments', consequence: 'The inputs were already finite and scaled. Large payments are often the takeovers themselves, and the spikes return.', sim: T(tile('Loss at step 650', 'NaN', 'bad')) },
      ],
      correct: 'clip', why: 'Gradients that leap until training breaks are exploding gradients, common in networks that read long sequences. Gradient clipping caps them and is the usual fix; a lower learning rate also helps, but here it breaks the nightly window. ReLU answers vanishing gradients, and the inputs were already clean. The quarterly review rules nothing out.' },
    { id: 'train-fail-exam-profile', exam: true, from: 'speed', report: 'Tycho Care\'s TensorFlow model for reading scans trains as a custom training job on Agent Platform, on the 4 GPUs that Care\'s budget caps. GPU use averages 45%, and nobody can say whether the input, a custom layer or the copying between GPUs holds each step back. Care already has an Agent Platform TensorBoard instance. Job changes go live only after a review each Tuesday. You need runs cut from 9 hours to 5 without losing a week to a wrong guess.', plain: 'Tobi says Care\'s model for reading scans takes 9 hours a run on 4 GPUs and must take 5, with the GPUs only 45% busy, but nobody knows whether the input, a custom layer or the copying between GPUs holds each step back. Changes to the job go live only after a review each Tuesday, so each wrong guess costs a week.',
      ask: 'What should you do first?',
      nudge: 'Look at what nobody can say yet, and what the budget and the Tuesday review allow you to try.',
      before: only([tiles(tile('GPUs', '4 of 4 the budget allows'), tile('GPU busy', '45%', 'warn'), tile('Run', '9 h', 'bad', '5 h'))]),
      options: [
        { id: 'profiler', label: 'Turn on Cloud Profiler for the job and read its Profile tab', consequence: 'The profile splits each step: 58% waiting for input, 30% compute, 12% copying. The Tuesday change goes to the input reader.', sim: T(tile('Cause found', 'input, 58% of each step', 'good')) },
        { id: 'moregpus', label: 'Run once on 8 GPUs to see whether time halves', consequence: 'The budget caps Care at 4 GPUs, and a faster run would not say which part of the step was slow.', sim: T(tile('Allowed', 'no', 'bad')) },
        { id: 'monitoring', label: 'Read the machines\' CPU and memory graphs', consequence: 'CPUs run at 70% and memory at half. Machine totals do not say which operation each step waits on.', sim: T(tile('Cause found', 'no', 'bad')) },
        { id: 'experiments', label: 'Log each run to Experiments and compare their times', consequence: 'Runs line up side by side, all about 9 hours. Comparing whole runs does not look inside a step.', sim: T(tile('Cause found', 'no', 'bad')) },
      ],
      correct: 'profiler', why: 'Before changing a slow job, measure where each step goes. Cloud Profiler shows the resource use of each training operation, from the job\'s Profile tab, for TensorFlow jobs with an Agent Platform TensorBoard instance, and it pinpoints the bottleneck. More GPUs break the budget, machine graphs show totals, and Experiments compare runs, not steps. The Tuesday review rules nothing out.' },
  ],
  clue: {
    question: 'What are we deciding? What to fix to make the nightly run faster.',
    scenario: 'Play\'s nightly run [[time]]. The [[gpu]] while the job reads [[csv]]. The model has [[layers]], and Oskar [[spend]].',
    phrases: [
      { id: 'gpu', text: '4 GPUs sit 30% busy (idle 70% of the time, waiting for something to work on)', owner: 'speed', why: 'The idle GPUs are waiting for data, so the fix is the input, not the chips. More GPUs would wait too.' },
      { id: 'csv', text: 'one 900 GB CSV, line by line (a single plain text file of rows, read 1 row at a time)', owner: 'speed', why: 'One file read row by row can never feed 4 GPUs fast enough. So split it into pieces and read the pieces in parallel.' },
      { id: 'time', text: 'takes 11 hours', owner: null, why: 'A long run could mean too few GPUs or too slow an input, and the busy share says which. So the 11 hours alone does not say what to fix.' },
      { id: 'layers', text: '12 layers', owner: null, why: 'Model size sets how much math each step has, not why the chips are idle, so it does not say what to fix.' },
      { id: 'spend', text: 'asks why the GPU bill doubled', owner: null, either: true, why: 'The bill follows from the idle GPUs and does not show where the time goes. It can also decide it, since a doubled bill for chips that sit mostly idle hints that something is starving them.' },
    ],
    verdict: 'Fix the input: TFRecord files read in parallel, the next batch prefetched.',
    one: {
      ask: 'Which ONE detail shows that more GPUs would not help?', pick: 'gpu', offer: ['gpu', 'time', 'layers'],
      flips: [{ ask: 'What if the 4 GPUs sat 97% busy and the run still took 11 hours?', options: ['Split the CSV into many files read in parallel', 'Add GPUs or faster chips, since the chips are now the limit', 'Halve the batch size'], right: 1, why: 'At 97% busy the chips almost never wait, so the input already keeps up. The math itself is the limit now, and only more or faster chips shorten it.' }],
    },
  },
  practice: {
    question: 'What are we deciding? What to fix to make Freight\'s weekly run faster.',
    scenario: 'Tycho Freight, the delivery service, has a weekly training run that [[time]]. Its [[busy]] while the job [[files]]. The model is [[size]], and the team [[budget]].',
    phrases: [
      { id: 'busy', text: '8 GPUs show 20% busy', owner: 'speed', why: 'The GPUs wait 80% of the time, so data is not reaching them fast enough. More GPUs would just wait too.' },
      { id: 'files', text: 'opens 3 million small photo files one at a time', owner: 'speed', why: 'Opening millions of small files one by one starves the chips. Packing them into larger files read in parallel feeds them.' },
      { id: 'time', text: 'takes 2 days', owner: null, why: 'A slow run could mean too few chips or too slow an input, and the busy share says which. So the time alone does not say what to fix.' },
      { id: 'size', text: 'a mid sized vision network', owner: null, why: 'Model size sets how much math each step has, not why the chips sit idle.' },
      { id: 'budget', text: 'has money to rent more GPUs', owner: null, either: true, why: 'Money for chips does not show where the time goes. It can also decide it, since spending it on chips that already sit idle would buy nothing.' },
    ],
    verdict: 'Fix the input: photos packed into TFRecord files, read in parallel, the next batch prefetched.',
  },
};

// ---------- Level 5: bring your own container ----------

const customTraining: Idea = {
  id: 'custom-training',
  idea: 'Run your own training code on Agent Platform in a container, a package of the code and everything it needs. Use a prebuilt container for common Python frameworks (such as PyTorch), and a custom container for private libraries, other languages or slow installs. Use Kubeflow on GKE only when a team already runs those clusters, and AutoML in its step by step form when you want every step visible.',
  nearMiss: 'Run your own training code on Agent Platform in a container, a package of the code and everything it needs. Use a prebuilt container for private libraries, other languages or slow installs, and a custom container for common Python frameworks (such as PyTorch). Use Kubeflow on GKE only when a team already runs those clusters, and AutoML in its step by step form when you want every step visible.',
  nearMissWhy: 'Prebuilt containers already hold the common frameworks but cannot hold your private libraries, which need a custom one. This version swaps them.',
  runnerUp: 'The prebuilt container, installing the library at start',
  facts: ['C17', 'C18', 'C19', 'C20', 'C21', 'C22'],
  part: 'The level picker as a custom container in Artifact Registry, run as a training job',
  attempt: {
    setup: 'The level picker needs Play\'s private C++ library, found in no public package. It trains on one engineer\'s workstation. You want the picker trained as a managed job on Agent Platform that starts the same way every night.',
    ask: 'How should you package the level picker\'s training code?',
    nudge: 'Look at what the code needs that no public package contains.',
    before: only([text('what the code needs', [{ k: 'framework', v: 'deep learning' }, { k: 'library', v: 'play-levelgraph (C++, private)' }, { k: 'Python packages', v: '14' }, { k: 'runs on', v: 'one workstation', tone: 'bad' }], 'This is what the level picker\'s code needs in order to run. It uses a deep learning framework, 14 Python packages and a private C++ library of Play\'s own for level graphs that no public package contains, and today it runs only on one workstation.')]),
    options: [
      { id: 'prebuilt', label: 'Use the prebuilt container and build the library when each job starts',
        consequence: 'The prebuilt images cover the common Python frameworks, such as TensorFlow and PyTorch, the 2 most used neural network libraries, but not Play\'s library. Every run spends 20 minutes compiling it, and the first night the build fails for a missing system package.',
        sim: only([text('job log', [{ k: '00:00', v: 'pulling prebuilt TensorFlow image' }, { k: '00:02', v: 'building play-levelgraph from source' }, { k: '00:21', v: 'error: missing libboost', tone: 'bad' }])]) },
      { id: 'gke', label: 'Run Kubeflow on a new cluster that the ML team builds and runs',
        consequence: 'It trains, after the ML team sets up a cluster, GPU node pools and Kubeflow, and keeps them patched. Nobody at Play runs clusters today, and Kubeflow on GKE, a managed Kubernetes service, is open source that Google support does not cover.',
        sim: only([tiles(tile('Clusters to run', '1', 'warn'), tile('Setup', '2 weeks', 'bad'), tile('Support', 'none standard', 'warn'))]) },
      { id: 'custom', label: 'Build a custom container with the library inside it',
        consequence: 'The image holds TensorFlow, the library and the code. A custom training job pulls it and starts in 2 minutes, the same way every night.',
        sim: sim([n('build', 'Image build', 'TensorFlow, play-levelgraph and the code, built once', 'good'), n('ar', 'Artifact Registry', 'levelpicker:v3', 'good'), n('job', 'Custom training job', 'starts in 2 min', 'good'), n('model', 'Trained model', 'every night', 'good')],
          [e('build', 'ar', 2, 'good'), e('ar', 'job', 2, 'good'), e('job', 'model', 2, 'good')], 'One image, built once, run anywhere.',
          [tiles(tile('Start up', '2 min', 'good'), tile('Runs on', 'any night, any machine', 'good'))]) },
    ],
    correct: 'custom',
    runnerUp: 'prebuilt',
    why: 'Prebuilt containers suit Python code on a framework version that has an image: low setup. Private or custom dependencies call for a custom container, built once so every run starts ready. Kubeflow on a cluster works, but pays only when a team already runs the clusters.',
  },
  incidents: [
    { id: 'custom-training-prebuilt', from: 'cost', report: 'Tycho Market\'s returns model is scikit-learn plus 2 common Python packages. Someone proposes building and patching a custom image for it every month. You need the model to train with the least upkeep for the team.', plain: 'Oskar heard a proposal to build and patch a custom image, a packaged copy of the software environment, every month for Market\'s returns model. The model uses scikit-learn, a common Python library, plus 2 other common packages, and requirements.txt is the file that lists what the code needs installed. Oskar is counting the team\'s hours.',
      ask: 'What should it run in?',
      nudge: 'Look at how common the packages are and what each choice would add for the team to look after.',
      before: only([text('requirements.txt', [{ v: 'scikit-learn' }, { v: 'pandas' }, { v: 'numpy' }])]),
      options: [
        { id: 'custom', label: 'Use a custom container with scikit-learn and its packages', consequence: 'Works, and adds an image to build, scan and patch for nothing it needs.', sim: T(tile('Images to maintain', '1', 'warn')) },
        { id: 'gke', label: 'Run it as a Kubeflow job on GKE', consequence: 'A cluster to run for a model that trains in 6 minutes.', sim: T(tile('Clusters to run', '1', 'bad')) },
        { id: 'prebuilt', label: 'Use the prebuilt scikit-learn container', consequence: 'Nothing to build. The image already holds scikit-learn and common packages like these, so the job starts and trains.', sim: T(tile('Images to maintain', '0', 'good')) },
      ],
      correct: 'prebuilt', why: 'Standard Python on a framework with a prebuilt image: nothing to build or keep up to date. A custom image here is setup effort for no gain.' },
    { id: 'custom-training-gke', from: 'risk', report: 'Tycho Bank\'s fraud model is ready to leave the notebook and train for real. Bank runs 12 staffed GKE clusters with Kubeflow and GPU node pools. You need the training to meet policy 7.2, which says all training must run on platform clusters.', plain: 'Yara says Bank\'s fraud model is ready to leave the notebook and train for real. The summary shows Bank already runs 12 staffed GKE clusters, Google\'s managed Kubernetes service, with Kubeflow installed and GPU node pools, and policy 7.2 says all training must run on platform clusters. Where the training runs decides who keeps it running and whether it meets that policy.',
      ask: 'Where should the fraud model train?',
      nudge: 'Look at what Bank already runs and what policy 7.2 says about where training happens.',
      before: only([tiles(tile('GKE clusters, staffed', '12'), tile('Kubeflow', 'installed'), tile('GPU node pools', 'yes'), tile('Policy 7.2', 'all training on platform clusters'))]),
      options: [
        { id: 'gke', label: 'Run a Kubeflow training job on Bank\'s GKE clusters', consequence: 'It runs on clusters that already exist, staffed and inside policy.', sim: T(tile('New clusters', '0', 'good'), tile('Policy', 'met', 'good')) },
        { id: 'custom', label: 'Run a custom training job on Agent Platform', consequence: 'Managed and simple, and outside the clusters the policy names.', sim: T(tile('Policy', 'broken', 'bad')) },
        { id: 'prebuilt', label: 'Run a prebuilt container job on Agent Platform', consequence: 'Same problem: it runs outside the Bank\'s clusters.', sim: T(tile('Policy', 'broken', 'bad')) },
      ],
      correct: 'gke', why: 'When the clusters exist, are staffed and are required, Kubeflow on a cluster is the fit. The managed job is the usual answer only when nobody wants to run clusters.' },
    { id: 'custom-training-tabwf', from: 'quality', report: 'Tycho Freight likes AutoML\'s AUC on its tabular data. You need to keep AutoML\'s AUC and also show each step: which features were built and which models were tried.', plain: 'Mirae says Freight likes AutoML, which tries models and settings by itself, because it scores AUC 0.86 on its table data. But Freight must be able to show each step taken, such as which features (the inputs the model learns from) were built and which models were tried, and today none of those steps are visible.',
      ask: 'What should you switch to?',
      nudge: 'Look at what Freight must be able to show and whether any step is open to view today.',
      before: only([tiles(tile('AutoML AUC', '0.86', 'good'), tile('Steps visible', 'none', 'bad'))]),
      options: [
        { id: 'automl', label: 'Keep AutoML and export its evaluation report', consequence: 'Same AUC, and still one closed box.', sim: T(tile('Steps visible', 'none', 'bad')) },
        { id: 'tabwf', label: 'Use Tabular Workflows, End to End AutoML', consequence: 'Each step is a pipeline component Mirae can open: transformed data, models tried, evaluations.', sim: T(tile('Steps visible', 'all', 'good')) },
        { id: 'custom', label: 'Rebuild the steps as a custom training job in Python', consequence: 'Every step visible, after months of rebuilding what AutoML already did.', sim: T(tile('Build time', '3 months', 'bad')) },
      ],
      correct: 'tabwf', why: 'Tabular Workflows run AutoML as a managed pipeline where you choose what to control and what to automate. Each component can be inspected in the pipeline graph.' },
    { id: 'custom-training-images', from: 'ops', report: 'Tycho Play has 2 million level screenshots, each labeled by the design team. Someone loaded them as bytes into a BigQuery column for training. You need the images stored where a training job can read them well.', plain: 'An alert flagged that Play\'s 2 million level screenshots were loaded as raw bytes into a BigQuery column, the 0x89504E47 and 0xFFD8FFE0 in the table being the first bytes of image files. Next to each is the design team\'s verdict, such as fun or unfair. The question is where those images should live so training can read them.',
      ask: 'Where should the images live?',
      nudge: 'Look at what the image column holds and how much of the table a scan has to read.',
      before: only([table('screenshots table', ['level', 'image', 'design verdict'], [['L-140', '0x89504E47...', 'fun'], ['L-141', '0xFFD8FFE0...', 'unfair']], { label: 2, cellTones: { '0,1': 'bad', '1,1': 'bad' } })]),
      options: [
        { id: 'bqbytes', label: 'Keep the bytes in BigQuery, in a column of their own', consequence: 'Every scan reads 3 TB of pictures nobody can query.', sim: T(tile('Scanned per epoch', '3 TB', 'bad')) },
        { id: 'disk', label: 'Copy them to a notebook\'s disk for faster reads', consequence: 'One person\'s copy, gone when the notebook is deleted.', sim: T(tile('Copies', 'one, on one disk', 'bad')) },
        { id: 'gcsfiles', label: 'Store them as files in Cloud Storage, with a path and label list', consequence: 'The job streams files by path; the list stays small and queryable.', sim: T(tile('Images', 'files in a bucket', 'good'), tile('Labels', 'a small table', 'good')) },
      ],
      correct: 'gcsfiles', why: 'Unstructured data lives as files in Cloud Storage; training reads them by path, streamed through /gcs. Tables are for rows and columns.' },
    { id: 'custom-training-startup', from: 'speed', report: 'The ML team\'s prebuilt container job spends 14 minutes installing 30 packages before every run, and it runs 6 times a day. You need training to start without that wait.', plain: 'Tobi says the ML team\'s prebuilt container job spends 14 minutes installing 30 packages before every run, and it runs 6 times a day. A prebuilt container is a ready made environment for common frameworks, and the extra packages are added on top each time. That is 84 minutes of waiting a day before any training starts.',
      ask: 'What should you change?',
      nudge: 'Look at what happens for 14 minutes before each run, and how often that repeats in a day.',
      before: only([tiles(tile('Install before training', '14 min', 'bad'), tile('Runs a day', '6'))]),
      options: [
        { id: 'prebuilt', label: 'Keep the prebuilt container, with the 30 packages listed in the training package\'s requirements', consequence: 'Tidier, but each job still installs the 30 packages before step 1: 14 minutes a run, 84 minutes a day.', sim: T(tile('Install a day', '84 min', 'bad')) },
        { id: 'custom', label: 'Build a custom container with the 30 packages already inside', consequence: 'Installed once, at build time. Each run starts training in a minute.', sim: T(tile('Install a day', '0', 'good')) },
        { id: 'colab', label: 'Run the code in a notebook that keeps its packages', consequence: 'No install wait, and no job either: one person runs it by hand 6 times a day, on a machine nobody can rebuild.', sim: T(tile('Runs by hand a day', '6', 'bad')) },
      ],
      correct: 'custom', why: 'A custom container with dependencies preinstalled saves the start up time every run would spend installing them.' },
    { id: 'custom-training-exam-noshow', exam: true, from: 'cost', report: 'Tycho Care\'s data team of 2 has a PyTorch model that predicts missed clinic visits. Its code adds a custom PyTorch layer that reads each patient\'s visit history as a sequence, and the team will not give that layer up. It trains once a week on 1 GPU from a BigQuery table and needs only 4 ordinary packages. Care runs no clusters. You need the approach that leaves the team the least to build and maintain.', plain: 'Oskar says Care\'s data team of 2 has a PyTorch model that predicts missed clinic visits, and Care\'s IT lead wants whatever leaves the team the least to build and maintain. The requirements file shows the code needs only 4 ordinary packages, but its custom layer, which reads each patient\'s visit history as a sequence, must stay, and Care runs no clusters and keeps no container images.',
      ask: 'What should you do?',
      nudge: 'Look at what the code needs, what Care does not run today, and what the IT lead wants least of.',
      before: only([text('requirements.txt', [{ v: 'torch' }, { v: 'pandas' }, { v: 'google-cloud-bigquery' }, { v: 'scikit-learn' }]),
        tiles(tile('People on the team', '2'), tile('Clusters Care runs', '0'), tile('Images Care maintains', '0'))]),
      options: [
        { id: 'custom', label: 'Build a custom container with PyTorch and the packages, in Artifact Registry', consequence: 'It runs the same code, but now Care builds, scans and patches an image, the upkeep the IT lead asked to avoid.', sim: T(tile('Images to maintain', '1', 'bad', '0')) },
        { id: 'gke', label: 'Run a PyTorch job on a GKE Autopilot cluster with 1 GPU node', consequence: 'The code runs unchanged, and Autopilot manages the nodes. But Care now runs a cluster and the image its job pulls, where it runs none today.', sim: T(tile('Clusters to run', '1', 'bad', '0')) },
        { id: 'automl', label: 'Train AutoML on Agent Platform, pointed at the table', consequence: 'Nothing to maintain, but AutoML builds its own models: the sequence layer the team keeps is gone.', sim: T(tile('Sequence layer', 'gone', 'bad')) },
        { id: 'prebuilt', label: 'Use the prebuilt PyTorch container, with the extra packages in requirements', consequence: 'Google keeps the image. Each weekly job installs the small packages at start and runs Care\'s own layer. Nothing for Care to patch.', sim: T(tile('Images to maintain', '0', 'good'), tile('Sequence layer', 'kept', 'good')) },
      ],
      correct: 'prebuilt', why: 'Python code on a framework with a prebuilt image, plus a few public packages: the prebuilt container has the least to build and keep. A custom image or a cluster adds upkeep, and AutoML drops the custom layer. The BigQuery table and the single GPU rule nothing out.' },
    { id: 'custom-training-exam-r', exam: true, from: 'ops', report: 'Tycho Freight\'s demand team trains its forecasting model in R, with 6 packages from CRAN and a statistics library the team wrote. The code has run on one analyst\'s laptop for 2 years, and the team will not rewrite it. Nobody at Freight runs Kubernetes clusters. The data is a 40 GB export in Cloud Storage. You need the R model to run as a managed training job each Sunday, starting the same way every time.', plain: 'An alert from Freight\'s demand team says its forecasting model is written in R, with 6 packages from CRAN, R\'s public package library, and one the team wrote itself. It has run on one analyst\'s laptop for 2 years, and Freight wants it to run each Sunday as a managed training job that starts the same way every time.',
      ask: 'What should you do?',
      nudge: 'Look at the language, where the code runs today, and what Freight asked for each Sunday.',
      before: only([text('what the code needs', [{ k: 'language', v: 'R' }, { k: 'packages', v: '6 from CRAN, 1 private' }, { k: 'runs on', v: 'one laptop', tone: 'bad' }]),
        tiles(tile('Clusters Freight runs', '0'), tile('Data', '40 GB, Cloud Storage'))]),
      options: [
        { id: 'arima', label: 'Rewrite the forecast as ARIMA_PLUS in BigQuery ML', consequence: 'One statement and nothing to run, but it is the rewrite the team ruled out, and the private library\'s method is lost.', sim: T(tile('Code rewritten', 'all of it', 'bad')) },
        { id: 'custom', label: 'Build a custom container with R and the packages, run as a custom training job', consequence: 'Built once and pushed to Artifact Registry. Every Sunday the job pulls the same image and runs the R code unchanged.', sim: T(tile('Code rewritten', 'none', 'good'), tile('Start up', 'the same every week', 'good')) },
        { id: 'cloudrun', label: 'Run a Cloud Run job with the same R image every Sunday', consequence: 'The image starts the same way each week, but it runs as a Cloud Run job, outside Agent Platform training: no training job, so Freight\'s ask for a managed training job is not met.', sim: T(tile('Start up', 'the same every week', 'good'), tile('Runs as a training job', 'no', 'bad')) },
        { id: 'prebuilt', label: 'Use a prebuilt training container that installs R and the packages at job start', consequence: 'Prebuilt training containers run a Python training application. R and 7 packages installed at every start, and the first build fails on a missing system library: no steady start.', sim: T(tile('Start up', 'fails', 'bad')) },
      ],
      correct: 'custom', why: 'Code that is not Python, with private dependencies, goes in a custom container: built once, the same at every start, run as a managed job. Prebuilt images run Python training apps, BigQuery ML is a rewrite, and a Cloud Run job runs the image outside managed training. Where the 40 GB sits, and the absence of clusters, rule nothing out.' },
  ],
  clue: {
    question: 'What are we deciding? How Play\'s training code is packaged and run.',
    scenario: 'Play\'s level picker is written in [[torch]] and needs [[lib]]. [[nobody]] runs clusters at Play. Its data is [[data]], and it trains [[gpus]].',
    phrases: [
      { id: 'lib', text: 'a private C++ library (code the team wrote and compiled itself, which no standard image contains)', owner: 'job', why: 'No ready made training image has the library, so the code must be packaged with it. Building it into a custom container once solves that.' },
      { id: 'nobody', text: 'Nobody', owner: 'cost', alt: 'speed', either: true, why: 'With no team to run GKE and Kubeflow, the job must run as a managed training job on Agent Platform. It also does not decide it, because the private library alone already forces a custom container whoever is on the team.' },
      { id: 'torch', text: 'TensorFlow', owner: null, why: 'TensorFlow has ready made images, so the framework alone does not change how the code is packaged. The library does.' },
      { id: 'data', text: 'in BigQuery', owner: null, why: 'Both kinds of container read BigQuery, so where the data sits does not change the packaging.' },
      { id: 'gpus', text: 'on 4 GPUs', owner: null, why: 'Ready made and custom containers both run on GPUs, so the chip count does not change the packaging.' },
    ],
    verdict: 'A custom container in Artifact Registry, run as a custom training job.',
    one: { ask: 'Which ONE detail made a custom container necessary?', pick: 'lib', offer: ['lib', 'torch', 'data', 'gpus'] },
  },
  practice: {
    question: 'What are we deciding? How Care\'s training code is packaged and run.',
    scenario: 'Tycho Care, the clinics, has a waiting time model [[lang]]. [[noteam]] at Care runs clusters. It trains [[weekly]] on [[data]], and [[cpu]].',
    phrases: [
      { id: 'lang', text: 'written in R (a statistics language that no ready made training image includes)', owner: 'job', why: 'The ready made images cover Python frameworks, not R. So the code must ship in a custom container that has R in it.' },
      { id: 'noteam', text: 'No team', owner: 'cost', alt: 'speed', either: true, why: 'With nobody to run GKE and Kubeflow, the job runs as a managed custom training job on Agent Platform. It also does not decide it, because R alone already forces a custom container.' },
      { id: 'weekly', text: 'once a week', owner: null, why: 'How often it trains does not change how the code is packaged.' },
      { id: 'data', text: 'a table in BigQuery', owner: null, why: 'Both kinds of container read BigQuery, so where the data sits does not change the packaging.' },
      { id: 'cpu', text: 'needs only CPUs', owner: null, why: 'Ready made and custom containers both run on CPUs, so the machine does not change the packaging.' },
    ],
    verdict: 'A custom container with R, stored in Artifact Registry, run as a custom training job.',
  },
};

// ---------- Level 6: CPU, GPU or TPU ----------

const accelerator: Idea = {
  id: 'accelerator',
  idea: 'Match the chip to the math. CPUs for small models and quick trials; GPUs when custom operations must partly run on the CPU; TPUs for large batches of matrix math and huge tables of learned numbers, one list per player.',
  nearMiss: 'Match the chip to the math. CPUs for small models and quick trials; TPUs when custom operations must partly run on the CPU; GPUs for large batches of matrix math and huge tables of learned numbers, one list per player.',
  nearMissWhy: 'TPUs are built for big batches of matrix math and handle custom CPU operations badly; GPUs cope with those better. This version swaps them.',
  runnerUp: 'GPUs for every deep network',
  facts: ['C23', 'C13', 'C15', 'C50'],
  part: 'A TPU slice for the level picker',
  attempt: {
    setup: 'The level picker learns 64 numbers for each of 3 million players and 12,000 levels. It is TensorFlow, a neural network library, with only standard operations, mostly big matrix multiplications. On CPUs, a run takes 30 hours.',
    ask: 'Which chips train the level picker fastest for the least money?',
    nudge: 'Look at what kind of math the model does, how big each batch is, and how many custom steps it has.',
    before: only([tiles(tile('Run on CPUs', '30 h', 'bad', '6 h'), tile('Batch', '16,384'), tile('Custom operations', '0'), tile('Lists of numbers', '3 M players'))]),
    options: [
      { id: 'cpu', label: 'A bigger CPU machine with 96 cores',
        consequence: 'Better than 30 hours, still 19, and 96 cores cost about $5 an hour: $95 a run. Matrix math this size wants an accelerator.',
        sim: T(tile('Run time', '19 h', 'bad', '6 h'), tile('Cost a run', '$95', 'bad')) },
      { id: 'tpu', label: 'A TPU slice, 8 chips',
        consequence: 'Large batches of matrix math are what TPUs are built for, and the huge player lists fit. The run takes 2 hours 10 minutes at $27.',
        sim: T(tile('Run time', '2.2 h', 'good', '6 h'), tile('Cost a run', '$27', 'good')) },
      { id: 'gpu', label: '4 GPUs on one machine',
        consequence: 'It works: 4 hours, at $44 a run. The TPU slice does it faster for less on this model.',
        sim: T(tile('Run time', '4 h', 'good', '6 h'), tile('Cost a run', '$44', 'warn')) },
    ],
    play: { kind: 'slider', prompt: 'Drag across the 3 chips and read what each is built for.', label: 'Chip', start: 0, stops: [
      { value: '96 CPU cores', option: 'cpu', readout: [{ label: 'Built for', value: 'any work, a few steps at a time' }, { label: 'Custom operations', value: 'runs them' }] },
      { value: '4 GPUs', option: 'gpu', readout: [{ label: 'Built for', value: 'many calculations at once' }, { label: 'Custom operations', value: 'runs them' }] },
      { value: '8 TPU chips', option: 'tpu', readout: [{ label: 'Built for', value: 'big matrix multiplications in large batches' }, { label: 'Custom operations', value: 'standard ones only' }] },
    ] },
    correct: 'tpu',
    runnerUp: 'gpu',
    why: 'Models dominated by matrix math, with large batches, no custom operations and very large lists of numbers per player are the TPU\'s case. GPUs win when custom operations must run partly on the CPU; CPUs suit small models and quick prototypes.',
  },
  incidents: [
    { id: 'accelerator-small', from: 'cost', report: 'Tycho Market\'s scikit-learn forest trains on 60,000 rows in 4 minutes on CPUs. Someone asks for a GPU machine to speed it up. You want the cheapest machine that keeps training this fast.', plain: 'Oskar says someone has asked for a GPU machine to speed up Market\'s model, a scikit-learn forest, a common Python model made of many decision trees. It trains on 60,000 rows in 4 minutes on CPUs, the general purpose chips in every machine. A GPU machine is priced higher per hour than a CPU one.',
      ask: 'What should it train on?',
      nudge: 'Look at how long the run takes now and what a faster machine would cost per hour.',
      before: only([tiles(tile('Rows', '60,000'), tile('Run on CPUs', '4 min', 'good'))]),
      options: [
        { id: 'tpu', label: 'Move training to a TPU slice, built for machine learning', consequence: 'Built for big matrix math this model does not do, and scikit-learn does not run on a TPU without a rewrite.', sim: T(tile('Runs as is', 'no, scikit-learn runs on CPUs', 'bad'), tile('Cost an hour', 'far higher', 'bad')) },
        { id: 'gpu', label: 'Move training to a GPU machine, the usual pick for training', consequence: 'The scikit-learn forest runs on the machine\'s CPUs, so the GPU sits unused, at a higher hourly price.', sim: T(tile('Run time', '4 min, GPU unused'), tile('Cost an hour', 'higher', 'bad')) },
        { id: 'cpu', label: 'Keep training on the CPU machine', consequence: '4 minutes is already fast. Nothing to buy.', sim: T(tile('Run time', '4 min', 'good'), tile('Cost an hour', 'lowest', 'good')) },
      ],
      correct: 'cpu', why: 'Simple models that train fast, with small batches, are CPU work. An accelerator adds cost and little speed.' },
    { id: 'accelerator-customop', from: 'job', report: 'Tycho Play\'s new level picker moves to PyTorch and adds 3 custom operations for level graphs, each with a step that must run on the CPU. The batch size and player lists stay the same. You need the fastest chip that can run all of it.', plain: 'The team asked for Play\'s next version of the level picker, which moves to PyTorch and adds 3 custom operations for level graphs, the maps of how levels connect. The model card shows each custom operation has a step that must run on the CPU, the general purpose chip. The batch size and player lists are unchanged.',
      ask: 'What should it train on now?',
      nudge: 'Look at what the model card says each custom operation has to do on the CPU.',
      before: only([text('model card', [{ k: 'framework', v: 'PyTorch' }, { k: 'custom operations', v: '3, each with a step that runs on the CPU' }, { k: 'batch', v: '16,384' }])]),
      options: [
        { id: 'tpu', label: 'Keep the TPU slice, as before', consequence: 'Each step stops to hand the custom work to the host CPU. 11 hours.', sim: T(tile('Run time', '11 h', 'bad', '6 h')) },
        { id: 'gpu', label: 'Move to 4 GPUs', consequence: 'The custom operations run beside the GPUs without stalling each step. 4.3 hours.', sim: T(tile('Run time', '4.3 h', 'good', '6 h')) },
        { id: 'cpu', label: 'Move to CPUs, since part of it runs there anyway', consequence: 'The matrix math is still 90% of the work. 30 hours.', sim: T(tile('Run time', '30 h', 'bad', '6 h')) },
      ],
      correct: 'gpu', why: 'Custom operations that must run partly on the CPU are where GPUs beat TPUs. Everything else about the model stayed the same, and that one fact flips the chip.' },
    { id: 'accelerator-weeks', from: 'quality', report: 'Tycho Play wants to pretrain a large model on player chat in JAX. You need the chip that makes this weeks long run fastest for the money.', plain: 'Mirae says Play wants to pretrain a large model on player chat in JAX, a Python library for fast number crunching, and the plan shows training time in weeks. The plan lists no custom operations and a giant batch size, which is the number of rows each step handles. A run that takes weeks makes the choice of chip decide both the schedule and the bill.',
      ask: 'What should it train on?',
      nudge: 'Look at how long the run lasts, how big each batch is, and how many custom operations the plan lists.',
      before: only([tiles(tile('Training time', 'weeks'), tile('Custom operations', '0'), tile('Batch', 'giant'))]),
      options: [
        { id: 'cpu', label: 'Use a large CPU cluster', consequence: 'Weeks become years.', sim: T(tile('Time', 'years', 'bad')) },
        { id: 'tpu', label: 'Use TPUs', consequence: 'Long runs of matrix math with big batches: the TPU\'s home ground.', sim: T(tile('Time', '3 weeks', 'good'), tile('Cost', 'lowest per step', 'good')) },
        { id: 'gpu', label: 'Use GPUs', consequence: 'It works, at more cost per step for this kind of math.', sim: T(tile('Time', '4 weeks', 'warn'), tile('Cost', 'higher per step', 'warn')) },
      ],
      correct: 'tpu', why: 'Training for weeks, large batches, matrix computations, no custom operations: every line of the TPU\'s case.' },
    { id: 'accelerator-spot', from: 'cost', report: 'Tycho Freight\'s image network trains for 3 days on 8 GPUs each month, at full price. You need a lower bill without a weaker model.', plain: 'Oskar wants Freight\'s monthly bill down without a weaker model. The image network trains for 3 days on 8 GPUs at full price, and it saves a checkpoint, a saved copy of its progress, every 30 minutes. That is 3 days of 8 paid GPUs every month.',
      ask: 'What should you change?',
      nudge: 'Look at what is saved every 30 minutes and what Oskar wants to change about the bill.',
      before: only([tiles(tile('Run', '3 days, 8 GPUs'), tile('Checkpoint', 'every 30 min'), tile('Bill', 'full price', 'warn'))]),
      options: [
        { id: 'fewer', label: 'Use 4 GPUs instead of 8, for twice as long', consequence: 'Half the GPUs for twice as long. About the same bill, 3 days late.', sim: T(tile('Bill', 'about the same', 'bad'), tile('Run', '6 days', 'bad')) },
        { id: 'spotckpt', label: 'Use Spot VMs, with a checkpoint every 30 minutes', consequence: 'Spare capacity at a lower price. Preemptions cost at most 30 minutes each, and no billing while preempted.', sim: T(tile('Bill', 'much lower', 'good'), tile('Run', 'about 3 days', 'good')) },
        { id: 'cpu', label: 'Move the run to CPUs, which cost far less per hour', consequence: 'Cheaper per hour, weeks per run.', sim: T(tile('Run', '5 weeks', 'bad')) },
      ],
      correct: 'spotckpt', why: 'Spot VMs are spare capacity at a lower price; you are not billed while preempted, and checkpoints let the job resume instead of restarting. A run that can pause is the ideal Spot workload.' },
    { id: 'accelerator-bigbatch', from: 'speed', report: 'Tycho Play\'s TPU run shows the chips 30% busy. Input is TFRecord files read in parallel and prefetched, and the batch size is 64. You need the chips you already pay for busy most of the time.', plain: 'Tobi says Play\'s TPU run shows the chips only 30% busy, even though the input is TFRecord files read in parallel and prefetched. The batch size is 64, the number of rows each step handles, and each chip is using only 6% of its memory. A costly TPU that sits mostly idle wastes money every night.',
      ask: 'What should you change?',
      nudge: 'Look at the batch size and how much memory each chip uses.',
      before: only([tiles(tile('TPU busy', '30%', 'bad', '80%'), tile('Batch', '64'), tile('Memory used per chip', '6%'))]),
      options: [
        { id: 'moretpu', label: 'Use a bigger TPU slice, with twice as many chips', consequence: 'More chips, each with even less to do. 18% busy.', sim: T(tile('TPU busy', '18%', 'bad', '80%')) },
        { id: 'gpu', label: 'Move the run to GPUs, which handle small batches well', consequence: 'Small batches waste GPUs too, at a higher price for this model.', sim: T(tile('GPU busy', '35%', 'bad', '80%')) },
        { id: 'bigbatch', label: 'Use the largest batch that fits, a multiple of 128', consequence: 'Batch 8,192. Each chip has a full tile of work every step. 85% busy.', sim: T(tile('TPU busy', '85%', 'good', '80%')) },
      ],
      correct: 'bigbatch', why: 'TPUs want big batches: the largest that fits in memory, divisible by 8 or 128. At 64 rows most of each chip has nothing to do.' },
    { id: 'accelerator-exam-accounts', exam: true, from: 'cost', report: 'Tycho Bank\'s fraud team trains a TensorFlow model that learns a list of 128 numbers for each of 40 million accounts and 2 million merchants. Fraud analysts read its scores each morning. The rows arrive as TFRecord files exported from BigQuery, and the team has used GPUs before but never TPUs. You need the cheapest choice that finishes the nightly retraining inside its 4 hour window.', plain: 'Oskar wants the cheapest hardware that finishes Bank\'s nightly retraining of its fraud model inside the 4 hour window, and the model learns a list of 128 numbers for each of 40 million accounts and 2 million merchants. The pilot table shows each choice\'s run time and its price an hour at the prices used in this game, and the strategy names, such as MirroredStrategy, are TensorFlow settings that spread the work over several GPUs.',
      ask: 'What should you do?',
      nudge: 'Look at the model card, then compare each pilot row on run time against the 4 hour window and on price.',
      before: only([text('model card', [{ k: 'framework', v: 'TensorFlow, Keras' }, { k: 'custom operations', v: '0' }, { k: 'batch', v: '32,768' }, { k: 'math', v: 'mostly large matrix multiplications' }]),
        table('1 night pilot, game prices', ['hardware', 'run', 'price an hour'], [['4 GPUs on Spot VMs, MirroredStrategy', '3.5 h if not stopped', '$4.40'], ['4 GPUs, MirroredStrategy', '3.5 h', '$11.00'], ['8 GPUs on 2 machines, MultiWorkerMirroredStrategy', '2 h', '$22.00'], ['TPU slice, 8 chips, TPUStrategy', '1.8 h', '$12.30']])]),
      options: [
        { id: 'mirrored', label: 'Use 4 GPUs on one machine with MirroredStrategy', consequence: 'Inside the window at 3.5 hours, but $39 a night against $22 on the TPU slice. It fails Oskar\'s cheapest choice.', sim: T(tile('Run', '3.5 h', 'good', '4 h'), tile('Cost a run', '$39', 'bad')) },
        { id: 'multi', label: 'Use 8 GPUs on 2 machines with MultiWorkerMirroredStrategy', consequence: 'The fastest GPU choice at 2 hours, well inside the window. At $22 an hour it is $44 a night, twice the TPU slice.', sim: T(tile('Run', '2 h', 'good', '4 h'), tile('Cost a run', '$44', 'bad')) },
        { id: 'tpu', label: 'Use a TPU slice of 8 chips with TPUStrategy', consequence: 'Large batches of matrix math and huge lists of numbers per account are the TPU\'s case. 1.8 hours at $22 a night.', sim: T(tile('Run', '1.8 h', 'good', '4 h'), tile('Cost a run', '$22', 'good')) },
        { id: 'spot', label: 'Use 4 GPUs on Spot VMs with MirroredStrategy', consequence: 'About $15 a night, the lowest bill, but Spot VMs can be stopped at any time. A night that is stopped starts again and runs past the 4 hour window.', sim: T(tile('Run', '3.5 h, or a restart', 'bad', '4 h'), tile('Cost a run', '$15', 'good')) },
      ],
      correct: 'tpu', why: 'No custom operations, big batches, matrix math and very large lists of numbers per account: every line of the TPU\'s case, and the pilot shows it cheapest in the window. 4 GPUs make the window at almost twice the bill, 8 GPUs on 2 machines at twice. Spot GPUs cost less but can be stopped mid run, so the window is not sure. A team new to TPUs rules nothing out: TPUStrategy, with the account and merchant lookups placed on the TPU\'s SparseCores, is the change.' },
    { id: 'accelerator-exam-weekend', exam: true, from: 'cost', report: 'Tycho Market retrains its product recommender once a week on 8 GPUs, on standard VMs at full price. The run takes 30 hours, starting Friday at 20:00. The training data is 2 TB of TFRecord files in Cloud Storage, and the GPUs stay over 90% busy. You need a lower bill without a weaker model, with the new model serving by Monday at 6:00.', plain: 'Oskar wants Market\'s weekly recommender retraining bill lower without a weaker model, and the new model must be serving by Monday at 6:00 after a run that starts Friday at 20:00. The config shows 8 GPUs on standard VMs at full price, a run of 30 hours inside a 58 hour window, and a checkpoint, a saved copy of progress, every 20 minutes.',
      ask: 'What should you do?',
      nudge: 'Look at the custom operations in the config, the checkpoint line, and how long the run is against the window.',
      before: only([text('job config', [{ k: 'machines', v: 'standard VMs, 8 GPUs' }, { k: 'custom operations', v: '2, run partly on the CPU' }, { k: 'checkpoint', v: 'every 20 min, to Cloud Storage' }]),
        tiles(tile('Training time', '30 h'), tile('Window', '58 h, Fri 20:00 to Mon 6:00'), tile('Bill', 'full price', 'warn'))]),
      options: [
        { id: 'tpu', label: 'Port the model to a TPU slice of 8 chips', consequence: 'Each step stops to hand the 2 custom operations to the host CPU. About 70 hours, past Monday 6:00.', sim: T(tile('Training time', '70 h', 'bad', 'under 58 h')) },
        { id: 'fewer', label: 'Use 4 GPUs instead of 8, for twice as long', consequence: 'The same GPU hours, so the bill barely moves, and 60 hours runs past Monday 6:00.', sim: T(tile('Training time', '60 h', 'bad', 'under 58 h')) },
        { id: 'spotfresh', label: 'Run the same 8 GPUs on Spot VMs, starting again from step 1 after a preemption', consequence: 'The price is lower, but each preemption throws away the hours already trained. 2 preemptions late on Saturday push the run to 64 hours, past Monday 6:00.', sim: T(tile('Bill', 'lower', 'good'), tile('Training time', '64 h', 'bad', 'under 58 h')) },
        { id: 'spotckpt', label: 'Run the same 8 GPUs on Spot VMs, resuming from the checkpoints', consequence: 'Spare capacity at a lower price, and no bill while preempted. A preemption costs at most 20 minutes, so even a bad weekend ends well inside 58 hours.', sim: T(tile('Bill', 'much lower', 'good'), tile('Training time', 'about 31 h', 'good', 'under 58 h')) },
      ],
      correct: 'spotckpt', why: 'A run that already checkpoints, with a window almost twice its length, is the ideal Spot workload: lower price, no charge while preempted, and the job resumes from its last checkpoint. The custom operations keep it off the TPU; fewer GPUs miss the window; Spot without resuming loses the work a preemption interrupts. Where the 2 TB sits rules nothing out.' },
  ],
  clue: {
    question: 'What are we deciding? Which kind of chip trains the level picker.',
    scenario: 'Play\'s level picker [[mm]], uses [[batch]], and has [[ops]]. It is [[fw]] and retrains [[night]] on [[days]].',
    phrases: [
      { id: 'mm', text: 'is mostly matrix math (multiplying big grids of numbers, over and over)', owner: 'speed', why: 'Multiplying big grids of numbers is the one job TPUs are built for, so a model made mostly of it favors a TPU.' },
      { id: 'batch', text: 'batches of 16,384 (16,384 rows handled together in each step)', owner: 'speed', why: 'Such large batches keep every TPU chip full, so a TPU would not sit idle.' },
      { id: 'ops', text: 'no custom operations (no hand written steps that the chip\'s standard parts cannot do)', owner: 'job', why: 'Nothing has to fall back to the host CPU, the ordinary processor beside the chips, so nothing pushes the model toward GPUs.' },
      { id: 'fw', text: 'built with TensorFlow', owner: null, either: true, why: 'TensorFlow runs on GPUs and TPUs alike, so it does not choose between them. It can also decide it, since it runs well on TPUs, so it does not rule the TPU out.' },
      { id: 'night', text: 'every night', owner: null, why: 'Retraining often raises the stakes of the bill, not the choice of chip, so it does not decide it.' },
      { id: 'days', text: '30 days of play', owner: null, why: 'How much history it reads sets how long a run takes on any chip, not which chip can run it.' },
    ],
    verdict: 'A TPU slice.',
    one: {
      ask: 'Which ONE detail means a TPU can run every step of the level picker?', pick: 'ops', offer: ['ops', 'night', 'days'],
      flips: [{ ask: 'What if the level picker added 3 custom operations that must run partly on the CPU?', options: ['Keep the TPU slice', '4 GPUs on one machine', 'A bigger CPU machine'], right: 1, why: 'On a TPU, the CPU steps stall the chips while they wait. GPUs run custom operations with CPU steps, and still do the matrix math far faster than CPUs.' }],
    },
  },
  practice: {
    question: 'What are we deciding? Which kind of chip trains the product recommender.',
    scenario: 'Tycho Market, the online shop, has a product recommender with [[emb]]. It trains on [[batch]] and has [[ops]]. It is [[tf]], and the team [[spot]].',
    phrases: [
      { id: 'emb', text: 'a huge table of learned numbers, one list for each of 50 million products', owner: 'speed', why: 'Huge tables of learned numbers are one of the jobs TPUs are built for, so this favors a TPU.' },
      { id: 'batch', text: 'batches of 65,536 rows', owner: 'speed', why: 'Batches this large keep every TPU chip full, so a TPU would not sit idle.' },
      { id: 'ops', text: 'no custom operations', owner: 'job', why: 'Nothing has to fall back to the host CPU, so nothing pushes the model toward GPUs.' },
      { id: 'tf', text: 'written in TensorFlow', owner: null, either: true, why: 'TensorFlow runs on GPUs and TPUs alike, so it does not choose between them. It can also decide it, since TensorFlow runs well on TPUs, so it does not rule the TPU out.' },
      { id: 'spot', text: 'wants cheap machines Google can take back, with saved progress', owner: null, why: 'Cheap machines that can be taken back cut the bill on any kind of chip, so they do not pick which chip.' },
    ],
    verdict: 'A TPU slice.',
  },
};

// ---------- Level 7: more workers is not free ----------

const distributed: Idea = {
  id: 'distributed',
  idea: 'If the model fits on one device, copy it onto every device and give each a different share of the rows: data parallel. Split the model itself across devices (model parallel) only when it does not fit on one. Each extra worker spends part of every step sharing its updates, so more workers is never free.',
  nearMiss: 'If the model fits on one device, split the model itself across every device: model parallel. Copy it onto every device and give each a different share of the rows (data parallel) only when it does not fit on one. Each extra worker spends part of every step sharing its updates, so more workers is never free.',
  nearMissWhy: 'A model too big for one device cannot be copied onto each one. Splitting a model that fits only makes devices wait on each other, so copy it and split the rows.',
  runnerUp: 'Model parallel across the GPUs',
  facts: ['C24', 'C25', 'C26', 'C16', 'C43', 'C44', 'C45', 'C49'],
  part: 'The season model trained data parallel on 4 GPUs',
  attempt: {
    story: { title: 'One batch of the season model, a few rows',
      columns: ['player', 'season level', 'minutes played', 'trained on'],
      rows: [['P-71304', 4, 38, 'GPU 1'], ['P-71305', 7, 12, 'GPU 1'], ['P-71306', 2, 55, 'GPU 1'], ['P-71307', 9, 21, 'GPU 1']] },
    setup: 'Play\'s season model picks each player\'s daily season challenge. It is PyTorch with custom operations, so it trains on GPUs. Its weights, the numbers it learned, take 2 GB. On 1 GPU a run takes 16 hours; it must take 5 hours.',
    ask: 'How should the season model use the 4 GPUs?',
    nudge: 'Look at how much of 1 GPU memory the weights take, and how many GPUs are free.',
    before: only([tiles(tile('Weights', '2 GB', undefined, 'fits in 16 GB'), tile('On 1 GPU', '16 h', 'bad', '5 h'), tile('GPUs free', '4'))]),
    options: [
      { id: 'smallbatch', label: 'Halve the batch size on 1 GPU',
        motion: { kind: 'transform', columns: ['trained on'], to: [['GPU 1, step 1'], ['GPU 1, step 1'], ['GPU 1, step 2'], ['GPU 1, step 2']], term: 'batch size', note: 'Half the rows per step means twice the steps, all still on GPU 1 while 3 sit idle.' },
        consequence: 'Each step is lighter, but there are twice as many. Still 16 hours, on 1 GPU while 3 sit idle.',
        sim: T(tile('Run time', '16 h', 'bad', '5 h'), tile('GPUs working', '1 of 4', 'bad')) },
      { id: 'modelparallel', label: 'Model parallel: split the network\'s layers across the 4 GPUs',
        motion: { kind: 'transform', columns: ['trained on'], to: [['GPU 1 to 4, in turn'], ['GPU 1 to 4, in turn'], ['GPU 1 to 4, in turn'], ['GPU 1 to 4, in turn']], term: 'model parallelism', note: 'Every row still passes through all 4 GPUs one after another, so 3 wait while 1 works.' },
        consequence: 'Each batch passes from GPU 1 to GPU 4 and back, 3 wait while 1 works, and every pass from one GPU to the next adds time. 17 hours, slower than 1 GPU.',
        sim: sim([n('rows', 'Each batch', '512 rows, all to GPU 1'), n('g1', 'GPU 1', 'layers 1 to 3', 'warn'), n('g2', 'GPU 2', 'layers 4 to 6, waiting', 'idle'), n('g3', 'GPU 3', 'layers 7 to 9, waiting', 'idle'), n('g4', 'GPU 4', 'layers 10 to 12, waiting', 'idle')],
          [e('rows', 'g1', 1, 'warn'), e('g1', 'g2', 1, 'warn'), e('g2', 'g3', 1, 'idle', 'out 1 to 4, then back 4 to 1'), e('g3', 'g4', 1, 'idle')], '1 GPU works at a time, out to GPU 4 and back the same way, so it is no faster than 1 GPU.',
          [tiles(tile('Run time', '17 h', 'bad', '5 h'))]) },
      { id: 'dataparallel', label: 'Data parallel: a full copy on each GPU, each taking a share of the rows',
        motion: { kind: 'transform', columns: ['trained on'], to: [['GPU 1'], ['GPU 2'], ['GPU 3'], ['GPU 4']], term: 'data parallelism', note: 'Each GPU holds a full copy of the model and takes a quarter of the batch, so all 4 rows train at once.' },
        consequence: 'Each GPU works on its own rows. In every step the GPUs pass their gradients, the updates each copy works out, round from GPU to GPU until each holds the average, and every copy applies the same update, so the 4 copies stay the same. 4.4 hours: a little short of 4 times faster, because GPUs pause to share gradients.',
        sim: sim([n('rows', 'Each batch', '512 rows, 128 to each GPU'), n('g1', 'GPU 1', 'full copy, averaged update', 'good'), n('g2', 'GPU 2', 'full copy, averaged update', 'good'), n('g3', 'GPU 3', 'full copy, averaged update', 'good'), n('g4', 'GPU 4', 'full copy, averaged update', 'good')],
          [e('rows', 'g1', 2, 'good'), e('rows', 'g2', 2, 'good'), e('rows', 'g3', 2, 'good'), e('rows', 'g4', 2, 'good'), e('g1', 'g2', 1, 'good'), e('g2', 'g3', 1, 'good'), e('g3', 'g4', 1, 'good'), e('g4', 'g1', 1, 'good', 'gradients, GPU to GPU')], 'All 4 work at once. Each step they pass gradients round to each other on the same machine, and every copy takes the same average.',
          [tiles(tile('Run time', '4.4 h', 'good', '5 h'), tile('Speedup', '3.6x of an ideal 4x'))]) },
    ],
    play: { kind: 'spot', prompt: '4 GPUs on one machine are free tonight. Tap what makes the run slow.', items: [
      { id: 'size', text: 'The model: 2 GB of weights, on GPUs with 16 GB of memory each', option: 'modelparallel' },
      { id: 'batch', text: 'Each step: a batch of 512 rows to work through', option: 'smallbatch' },
      { id: 'idle', text: 'The plan: every batch goes to GPU 1, and 3 more GPUs are on the machine', option: 'dataparallel' },
    ] },
    correct: 'dataparallel',
    runnerUp: 'modelparallel',
    why: 'When the model fits on one device, copy it: data parallelism splits the rows, so all 4 GPUs work at once. Model parallelism is for a model too big for one device\'s memory; here it only makes the GPUs take turns.',
  },
  incidents: [
    { id: 'distributed-toobig', from: 'job', report: 'Tycho Play fine tunes an open model whose weights alone take 70 GB. Each GPU has 40 GB of memory, and there are 8 of them. You need the model loaded and training on those 8 GPUs.', plain: 'The team asked Play to fine tune an open model, which means adjusting an existing model with its own data. The model\'s weights, the numbers it has learned, take 70 GB, and each of the 8 GPUs has only 40 GB of memory. If the model cannot be loaded, Play\'s tuning cannot begin.',
      ask: 'How should it train?',
      nudge: 'Look at how big the weights are against the memory on each GPU.',
      before: only([tiles(tile('Weights', '70 GB, 32 bit floats'), tile('Memory per GPU', '40 GB'), tile('GPUs', '8'))]),
      options: [
        { id: 'dataparallel', label: 'Put a full copy of the model on each GPU', consequence: 'Each copy needs 70 GB. Out of memory on all 8.', sim: T(tile('Fits', 'no', 'bad')) },
        { id: 'modelparallel', label: 'Split the model\'s layers across the GPUs', consequence: 'Each GPU holds an eighth of the layers, about 9 GB of weights. With their gradients and the optimizer\'s 2 numbers for every weight, 4 times the weights, that is about 35 GB of 40, leaving about 5 GB for the batch. It fits and trains.',
          sim: sim([n('model', 'Open model', '70 GB, 64 layers, cut in 8'), n('g1', 'GPU 1', 'layers 1 to 8, about 9 GB', 'good'), n('g2', 'GPU 2', 'layers 9 to 16, about 9 GB', 'good'), n('g3', 'GPUs 3 to 8', 'layers 17 to 64, about 9 GB each', 'good')],
            [e('model', 'g1', 2, 'good'), e('model', 'g2', 2, 'good'), e('model', 'g3', 2, 'good')], 'Each GPU holds only its own layers.',
            [tiles(tile('Weights per GPU', 'about 9 GB'), tile('With gradients and optimizer state', 'about 35 GB of 40', 'good'))]) },
        { id: 'smallbatch', label: 'Train with a batch of 1 so memory stays small', consequence: 'The weights alone still do not fit.', sim: T(tile('Fits', 'no', 'bad')) },
      ],
      correct: 'modelparallel', why: 'Data parallelism needs a full copy on every GPU, and 70 GB does not fit in 40. When the model is too big for one device, split the model itself.' },
    { id: 'distributed-reduction', from: 'speed', report: 'Tycho Play\'s job runs data parallel on 4 machines with 8 GPUs each. The trace shows 40% of every step spent exchanging updates between machines. You need more of the paid GPU time spent training.', plain: 'Tobi says Play\'s job runs on 4 machines with 8 GPUs each, with a full copy of the model on every GPU and the rows split between them. The step trace shows 40% of every step spent exchanging updates between machines and only 60% computing. In every step the 32 GPUs combine their gradients, the updates each copy works out, with all-reduce: pieces pass from GPU to GPU across the 4 machines, and the slow hops between machines leave 40% of the paid GPU time not training.',
      ask: 'What should you change?',
      nudge: 'Look at what 40% of each step is spent on, and who is doing that work.',
      before: only([text('step trace', [{ k: 'computing', v: '60%' }, { k: 'exchanging updates', v: '40%', tone: 'bad' }])]),
      options: [
        { id: 'moremachines', label: 'Scale out to 8 machines instead of 4', consequence: 'More machines, more exchanging. 48% of each step.', sim: T(tile('Exchanging', '48%', 'bad')) },
        { id: 'reduction', label: 'Add a Reduction Server worker pool', consequence: 'Each machine sends its gradients to a pool of reducers, CPU only machines that add them up and send the total back. The reducers hold no model and no rows. Exchange falls to 18% of each step.',
          sim: sim([n('m1', 'Machine 1', '8 GPUs, full copy on each', 'good'), n('m2', 'Machine 2', '8 GPUs, full copy on each', 'good'), n('m3', 'Machine 3', '8 GPUs, full copy on each', 'good'), n('m4', 'Machine 4', '8 GPUs, full copy on each', 'good'), n('red', 'Reducers', 'CPU only, no model, no rows', 'good')],
            [e('m1', 'red', 1, 'good'), e('m2', 'red', 1, 'good'), e('m3', 'red', 1, 'good'), e('m4', 'red', 1, 'good'), e('red', 'm1', 1, 'good'), e('red', 'm2', 1, 'good'), e('red', 'm3', 1, 'good'), e('red', 'm4', 1, 'good')], 'Reducers only add up gradients. The model and the rows stay on the GPU workers.',
            [tiles(tile('Exchanging', '18%', 'good'))]) },
        { id: 'modelparallel', label: 'Switch to model parallel', consequence: 'The model fits on 1 GPU; splitting it adds waiting.', sim: T(tile('Run time', '2x', 'bad')) },
      ],
      correct: 'reduction', why: 'Reduction Server is an all-reduce algorithm for multi host data parallel training on GPUs. It raises throughput and cuts the time spent sharing updates.' },
    { id: 'distributed-notfree', from: 'cost', report: 'Tycho Freight\'s run takes 2 hours on 8 GPUs for $90. Someone proposes 32 GPUs: 1.5 hours, at 3 times the bill. You need the run to finish within 4 hours at the lowest cost.', plain: 'Oskar says Freight\'s run takes 2 hours on 8 GPUs for $90 and must finish within 4 hours. Someone proposes 32 GPUs, which would take 1.5 hours and cost $270, 3 times the bill. Oskar is asking whether the faster option is worth it.',
      ask: 'What should you run?',
      nudge: 'Look at how much time and money 4 times the GPUs buys, against the 4 hour deadline.',
      before: only([tiles(tile('8 GPUs', '2 h, $90', undefined, '4 h'), tile('32 GPUs', '1.5 h, $270', undefined, '4 h'))]),
      options: [
        { id: 'more32', label: 'Run on 32 GPUs so it finishes sooner', consequence: '30 minutes saved that nobody asked for. $180 more a run.', sim: T(tile('Run time', '1.5 h'), tile('Cost a run', '$270', 'bad')) },
        { id: 'reduction', label: 'Run on 32 GPUs with Reduction Server', consequence: 'A little faster still, and pricier still.', sim: T(tile('Cost a run', '$300', 'bad')) },
        { id: 'stay', label: 'Stay at 8 GPUs', consequence: '2 hours, well inside 4. The bill stays at $90.', sim: T(tile('Run time', '2 h', 'good', '4 h'), tile('Cost a run', '$90', 'good')) },
      ],
      correct: 'stay', why: 'The run already beats its deadline. 4 times the GPUs gives less than half the time back, because each worker spends more of each step sharing updates.' },
    { id: 'distributed-eval', from: 'quality', report: 'Tycho Bank\'s training job stops for 12 minutes every hour so its workers can score the validation set. You need to end the pauses while keeping the hourly validation curve.', plain: 'Mirae says Bank\'s training job pauses for 12 minutes every hour so its workers can score the validation set, the rows held back to watch progress. Today every worker in the job does both the training and the scoring. That is a fifth of the paid time spent not training, though Mirae still wants the validation curve each hour.',
      ask: 'What should you change?',
      nudge: 'Look at who does the scoring today and what stops while they do it.',
      before: only([tiles(tile('Paused an hour', '12 min', 'bad'), tile('Validation curve', 'hourly'))]),
      options: [
        { id: 'endonly', label: 'Score the validation set every 4 hours instead of every hour', consequence: 'Fewer pauses, and a curve too coarse for early stopping to read.', sim: T(tile('Paused', '12 min every 4 h', 'warn'), tile('Validation curve', 'every 4 h', 'bad', 'hourly')) },
        { id: 'evaluator', label: 'Add an evaluator pool that scores beside training', consequence: 'Evaluation gets its own replicas. Training never pauses, and Mirae still sees the curve every hour.',
          sim: sim([n('train', 'Training workers', 'never pause', 'good'), n('ckpt', 'Checkpoints', 'saved to Cloud Storage', 'good'), n('eval', 'Evaluator pool', 'scores the validation set', 'good'), n('curve', 'Validation curve', 'every hour', 'good')],
            [e('train', 'ckpt', 2, 'good'), e('ckpt', 'eval', 2, 'good'), e('eval', 'curve', 2, 'good')], 'Training writes checkpoints, and the evaluators score each one beside it.',
            [tiles(tile('Paused an hour', '0', 'good'), tile('Validation curve', 'hourly', 'good'))]) },
        { id: 'dataparallel', label: 'Add 2 more workers to make up the lost time', consequence: 'Every worker still pauses to score.', sim: T(tile('Paused an hour', '12 min', 'bad')) },
      ],
      correct: 'evaluator', why: 'A distributed job has worker pools: a primary, workers, parameter servers and evaluators. Evaluators score the model beside training instead of interrupting it.' },
    { id: 'distributed-input', from: 'speed', report: 'Tycho Market\'s network went from 1 GPU to 8, data parallel, but the run fell only from 8 hours to 6. You need the run down to 2 hours.', plain: 'Tobi says Market\'s network went from 1 GPU to 8, with a full copy on each and the rows split between them, but the run only fell from 8 hours to 6. Each GPU is busy only 20% of the time, so most of their paid time is idle.',
      ask: 'What should you fix first?',
      nudge: 'Look at how busy each GPU is and what that says they are waiting for.',
      before: only([tiles(tile('GPUs', '8'), tile('GPU busy', '20%', 'bad', '80%'), tile('Run time', '6 h', 'bad', '2 h'))]),
      options: [
        { id: 'reduction', label: 'Add Reduction Server to share updates faster', consequence: 'Updates are shared faster, and the GPUs still wait for rows.', sim: T(tile('GPU busy', '21%', 'bad', '80%')) },
        { id: 'more32', label: 'Use 16 GPUs, data parallel, so each has fewer rows to wait for', consequence: 'Twice the copies waiting for the same reader.', sim: T(tile('GPU busy', '10%', 'bad', '80%')) },
        { id: 'pipeline', label: 'Fix the input with sharded files, parallel reads and prefetch', consequence: 'Rows arrive as fast as the GPUs can take them. 1.4 hours.', sim: T(tile('GPU busy', '88%', 'good', '80%'), tile('Run time', '1.4 h', 'good', '2 h')) },
      ],
      correct: 'pipeline', why: 'Busy at 20% means the GPUs wait for data. More copies of the model cannot read faster. Fix the input first, then count GPUs.' },
    { id: 'distributed-mirrored', from: 'cost', report: 'Tycho Play\'s TensorFlow model trains with Keras fit on one machine with 4 GPUs, paid for by the hour. A run takes 12 hours. You need the run down to 4 hours without paying for a second machine.', plain: 'Oskar says Play\'s TensorFlow model trains with Keras fit, TensorFlow\'s standard training call, on one machine with 4 GPUs billed by the hour, and a run takes 12 hours when it must take 4. The GPU use shows GPU 0 at 95% busy while GPUs 1, 2 and 3 sit at 0%, so 3 paid chips are idle.',
      ask: 'What should you change?',
      nudge: 'Look at which GPUs are working while the model trains.',
      before: only([text('GPU use during training', [{ k: 'GPU 0', v: '95% busy' }, { k: 'GPU 1', v: '0% busy', tone: 'bad' }, { k: 'GPU 2', v: '0% busy', tone: 'bad' }, { k: 'GPU 3', v: '0% busy', tone: 'bad' }])]),
      options: [
        { id: 'multiworker', label: 'Use MultiWorkerMirroredStrategy across 2 machines of 4 GPUs each', consequence: '8 GPUs, 2 hours, but a second machine is billed every hour, while 3 GPUs on the first machine were idle all along.', sim: T(tile('Run time', '2 h', 'good', 'under 4 h'), tile('Machines billed', '2', 'bad')) },
        { id: 'mirrored', label: 'Build and compile the model inside a MirroredStrategy scope', consequence: 'One copy of the model per GPU on the same machine, each on a quarter of every batch, gradients combined by all-reduce. 3.4 hours on the machine already paid for.', sim: T(tile('Run time', '3.4 h', 'good', 'under 4 h'), tile('GPUs working', '4 of 4', 'good'), tile('Machines billed', '1', 'good')) },
        { id: 'tpustrategy', label: 'Port the training to a TPU with TPUStrategy', consequence: 'A new quota, a port and a week of checks, for a model whose own GPUs sit idle today.', sim: T(tile('Days to first faster run', '7', 'bad')) },
      ],
      correct: 'mirrored', why: 'Keras uses 1 GPU unless told otherwise. MirroredStrategy copies the model to every GPU on one machine and splits each batch, the simplest start to distributed training. Go to more machines only when one machine is full.' },
    { id: 'distributed-multiworker', from: 'speed', report: 'Tycho Play\'s ranking model trains with MirroredStrategy on the largest GPU machine there is. A run takes 9 hours. You need the run under 3 hours by the season launch.', plain: 'Tobi says Play\'s ranking model trains on the largest GPU machine there is, using all 8 GPUs at 92% busy, yet a run still takes 9 hours and must take 3 by the season launch. The model\'s weights take only 3 GB of the 80 GB on each GPU, so memory is not the limit.',
      ask: 'What should you change?',
      nudge: 'Look at how busy the GPUs are, how much memory the weights fill, and what is still too slow.',
      before: only([tiles(tile('GPUs used', '8 of 8'), tile('GPU busy', '92%', 'good', '80% or more'), tile('Run time', '9 h', 'bad', 'under 3 h'), tile('Weights', '3 GB of 80'))]),
      options: [
        { id: 'mirrored', label: 'Keep MirroredStrategy and double the batch size', consequence: 'The GPUs were already over 90% busy. Bigger batches, fewer steps, the same work: 8.6 hours.', sim: T(tile('Run time', '8.6 h', 'bad', 'under 3 h')) },
        { id: 'multiworker', label: 'Use MultiWorkerMirroredStrategy over 4 such machines', consequence: 'Agent Platform sets TF_CONFIG on each machine, so each knows its role. 32 GPUs each hold a full copy and a share of the rows. 2.7 hours, with part of each step spent sharing gradients between machines.', sim: T(tile('Run time', '2.7 h', 'good', 'under 3 h'), tile('Speedup', '3.3x of an ideal 4x')) },
        { id: 'modelparallel', label: 'Split the model\'s layers across GPUs on more machines', consequence: '3 GB fits on 1 GPU. Splitting it makes GPUs take turns: 11 hours.', sim: T(tile('Run time', '11 h', 'bad', 'under 3 h')) },
      ],
      correct: 'multiworker', why: 'When one machine\'s GPUs are all busy and the model still fits on 1 GPU, add machines and keep data parallel: MultiWorkerMirroredStrategy, with Keras, is what Agent Platform recommends for a multi machine TensorFlow job.' },
    { id: 'distributed-tpu', from: 'ops', report: 'Tycho Play moved its Keras training from GPUs to a TPU to cut a 10 hour run, but the first TPU run took 31 hours. You need the TPU itself doing the training work.', plain: 'An alert says Play moved its Keras training from GPUs to a TPU to cut a 10 hour run, and the first TPU run took 31 hours. The job log shows the TPU 0% busy, every step placed on CPU:0, the machine\'s ordinary processor, and the strategy left at default, the plain setting for training on one device.',
      ask: 'What should you fix?',
      nudge: 'Look at which device each step runs on and how busy the TPU is.',
      before: only([text('TPU job log', [{ k: 'TPU busy', v: '0%', tone: 'bad' }, { k: 'device for every step', v: 'CPU:0', tone: 'bad' }, { k: 'strategy', v: 'default' }, { k: 'batch', v: '1,024' }])]),
      options: [
        { id: 'bigbatch', label: 'Raise the batch to 8,192 so each TPU core has more work per step', consequence: 'Bigger batches for a device that never ran a step. Every step still runs on CPU:0, and the TPU stays at 0%.', sim: T(tile('TPU busy', '0%', 'bad')) },
        { id: 'mirrored', label: 'Wrap the model in MirroredStrategy', consequence: 'MirroredStrategy copies the model to GPUs on one machine. There are none here, and the TPU stays at 0%.', sim: T(tile('TPU busy', '0%', 'bad')) },
        { id: 'tpustrategy', label: 'Connect to the TPU and build the model inside TPUStrategy', consequence: 'Every step now runs on the TPU cores. 2.5 hours.', sim: T(tile('TPU busy', '87%', 'good'), tile('Run time', '2.5 h', 'good')) },
      ],
      correct: 'tpustrategy', why: 'TensorFlow reaches a TPU through TPUStrategy. Under the default strategy the model runs on the CPU, not the TPU, so a TPU job with no strategy is slower than the GPUs it replaced.' },
    { id: 'distributed-exam-exchange', exam: true, from: 'speed', report: 'Tycho Bank trains its transaction model, which scores every card payment for fraud, in PyTorch with DistributedDataParallel on 6 machines with 4 GPUs each, sharing updates through NCCL all reduce. Bank\'s security team requires every training job to run inside Bank\'s own VPC network. You need a run cut from 10 hours to 7 before the quarter\'s model review, with no more GPUs this year.', plain: 'Tobi needs Bank\'s transaction model to train in 7 hours, not 10, before the quarter\'s model review, with no more GPUs to buy this year. The step trace shows 53% of each step spent exchanging updates between machines through NCCL, the library GPUs use to share updates, and only 45% computing.',
      ask: 'What should you do?',
      nudge: 'Look at where each step spends its time, and which parts are already small.',
      before: only([text('step trace, average step', [{ k: 'computing', v: '45%' }, { k: 'exchanging updates between machines', v: '53%', tone: 'bad' }, { k: 'waiting for input', v: '2%' }]),
        tiles(tile('GPUs', '6 machines, 4 each'), tile('Weights', '6 GB of 80 per GPU'), tile('Run', '10 h', 'bad', '7 h'))]),
      options: [
        { id: 'reduction', label: 'Add a Reduction Server pool of CPU reducers', consequence: 'Dedicated CPU reducers add up the gradients from all 6 machines and send the total back. They hold no model and no rows, and need no GPUs. Exchange falls from 53% to about 24% of each step: 6.2 hours on the same 24 GPUs.',
          sim: sim([n('m1', 'Machine 1', '4 GPUs, full copy on each', 'good'), n('m2', 'Machine 2', '4 GPUs, full copy on each', 'good'), n('m3', 'Machine 3', '4 GPUs, full copy on each', 'good'), n('m4', 'Machine 4', '4 GPUs, full copy on each', 'good'), n('m5', 'Machine 5', '4 GPUs, full copy on each', 'good'), n('m6', 'Machine 6', '4 GPUs, full copy on each', 'good'), n('red', 'Reducers', 'CPU only, no GPUs, no model, no rows', 'good')],
            [e('m1', 'red', 1, 'good'), e('m2', 'red', 1, 'good'), e('m3', 'red', 1, 'good'), e('m4', 'red', 1, 'good'), e('m5', 'red', 1, 'good'), e('m6', 'red', 1, 'good'), e('red', 'm1', 1, 'good'), e('red', 'm2', 1, 'good'), e('red', 'm3', 1, 'good'), e('red', 'm4', 1, 'good'), e('red', 'm5', 1, 'good'), e('red', 'm6', 1, 'good')], 'Reducers only add up gradients. The model and the rows stay on the GPU workers.',
            [tiles(tile('Exchanging', '24%', 'good'), tile('Run', '6.2 h', 'good', '7 h'), tile('New GPUs', '0', 'good'))]) },
        { id: 'fsdp', label: 'Switch to FSDP, sharding the weights across all 24 GPUs', consequence: 'The weights already fit, at 6 GB of 80. Sharding them adds a gather of the weights to every step, so machines exchange more, not less: 11 hours.', sim: T(tile('Exchanging', '57%', 'bad'), tile('Run', '11 h', 'bad', '7 h')) },
        { id: 'amp', label: 'Use mixed precision training on the same 24 GPUs', consequence: 'Computing takes less of each step, but the exchange is untouched: 7.8 hours, past the 7 hour target.', sim: T(tile('Run', '7.8 h', 'bad', '7 h')) },
        { id: 'pipeline', label: 'Read more files at once and prefetch more batches', consequence: 'Input waits were 2% of each step. Still 9.8 hours, past the 7 hour target.', sim: T(tile('Run', '9.8 h', 'bad', '7 h')) },
      ],
      correct: 'reduction', why: 'Over half of each step spent exchanging updates between machines is the cost of multi host data parallel training. Reduction Server, on CPU only reducers, cuts it for GPU workers that use NCCL. Sharding weights that already fit adds exchange; faster math leaves the exchange as it was; the input was never the wait. The VPC rule and the 6 GB of weights rule nothing out.' },
    { id: 'distributed-exam-idtable', exam: true, from: 'job', report: 'Tycho Play\'s new recommender keeps a table of 256 numbers for each of 120 million player and item IDs, plus a small network on top. It trains in PyTorch on one machine with 8 GPUs that Play reserves every night. The first run failed at step 1 with CUDA out of memory. The players\' data is 3 TB of TFRecord files. You need the simplest setup that fits on that machine and finishes in 5 hours.', plain: 'The team asked for a recommender for Play that keeps a table of 256 numbers for each of 120 million player and item IDs, which takes 123 GB in 32 bit floats, and each of the 8 GPUs has 80 GB of memory. The run log shows it failed at step 1 with CUDA out of memory on GPU 0, with a full copy of the model placed on each GPU.',
      ask: 'What should you do?',
      nudge: 'Look at how big the table is against the memory on 1 GPU.',
      before: only([text('run log', [{ k: 'strategy', v: 'full copy of the model on each GPU' }, { k: 'weights', v: '123 GB, almost all in the ID table' }, { k: 'memory per GPU', v: '80 GB' }, { k: 'step 1', v: 'CUDA out of memory on GPU 0', tone: 'bad' }])]),
      options: [
        { id: 'cpu', label: 'Train on a CPU machine with 1.5 TB of memory', consequence: 'It fits, but matrix math on CPUs takes about 40 hours a run, past the 5 hour window.', sim: T(tile('Run', '40 h', 'bad', '5 h')) },
        { id: 'bf16', label: 'Keep data parallel, in bfloat16 to halve the weights to 62 GB', consequence: 'The weights alone now fit in 80 GB, but with their gradients and the optimizer\'s 2 numbers for every weight each GPU needs 4 times that, about 250 GB, and more if the optimizer keeps its state in 32 bit floats: out of memory at step 1.', sim: T(tile('Fits', 'no', 'bad')) },
        { id: 'dataparallel', label: 'Keep data parallel, with a smaller batch on each GPU', consequence: 'Each GPU still holds a full 123 GB copy. Out of memory at step 1.', sim: T(tile('Fits', 'no', 'bad')) },
        { id: 'modelparallel', label: 'Shard the ID table across the 8 GPUs', consequence: 'Each GPU holds about 15 GB of the table, and the small network stays as a copy on every GPU. With the gradients and the optimizer\'s 2 numbers for every weight, 4 times the weights, that is about 62 GB of 80. It fits on the machine Play already reserves: 3.5 hours.', sim: T(tile('Table per GPU', 'about 15 GB'), tile('With gradients and optimizer state', 'about 62 GB of 80', 'good'), tile('Run', '3.5 h', 'good', '5 h')) },
      ],
      correct: 'modelparallel', why: 'Data parallel puts a whole copy on every GPU, and 123 GB does not fit in 80. When the model is too big for one device, split the model: here the huge table, sliced across the GPUs. Halving the precision still leaves a full copy, with its gradients, on each GPU. CPUs fit it but miss the window. The 3 TB of data rules nothing out.' },
  ],
  clue: {
    question: 'What are we deciding? How to spread the training across several GPUs.',
    scenario: 'Play\'s season model [[fits]]. On 1 GPU it [[hours]]; it must finish [[deadline]]. It is [[torch]], and the team [[spot]].',
    phrases: [
      { id: 'fits', text: 'takes 2 GB on a 16 GB GPU (the whole model fits in 1 GPU\'s memory with room to spare)', owner: 'job', why: 'The model fits on 1 GPU, so a full copy can go on each GPU. That is data parallel, where each copy trains on its own share of the rows, not model parallel.' },
      { id: 'deadline', text: 'in 5 hours', owner: 'speed', why: '1 GPU cannot make it, but several GPUs, each with its share of the rows, can. So the work must be spread out.' },
      { id: 'hours', text: 'takes 16 hours', owner: 'speed', why: '16 hours against a 5 hour deadline is what shows 1 GPU is not enough. If it took 4 hours, there would be nothing to spread.' },
      { id: 'torch', text: 'PyTorch', owner: null, why: 'PyTorch does data parallel and model parallel both, so it does not choose how to split the work.' },
      { id: 'spot', text: 'uses cheap machines Google can take back', owner: null, why: 'Cheap machines set the price and need saved progress, but they do not change how the work is split across GPUs.' },
    ],
    verdict: 'Data parallel across several GPUs, a full copy on each.',
    one: { ask: 'Which ONE detail made a full copy on each GPU right, rather than splitting the model\'s layers across GPUs?', pick: 'fits', offer: ['fits', 'torch', 'spot'] },
  },
  practice: {
    question: 'What are we deciding? How to spread Freight\'s training across several GPUs.',
    scenario: 'Tycho Freight, the delivery service, has a model that [[fits]]. 1 GPU [[slow]], but the run must end [[deadline]]. The code is [[tf]], and the data [[data]].',
    phrases: [
      { id: 'fits', text: 'needs 5 GB on a 40 GB GPU', owner: 'job', why: 'The whole model fits on 1 GPU, so each GPU can hold a full copy and train on its own share of the rows. That is data parallel, not model parallel.' },
      { id: 'deadline', text: 'within 6 hours', owner: 'speed', why: '20 hours of work in 6 hours needs at least 4 GPUs (20 divided by 6 is more than 3), and a few more since each one spends part of every step sharing updates. So the work must be spread out.' },
      { id: 'slow', text: 'needs 20 hours', owner: 'speed', why: '20 hours against a 6 hour limit is what shows 1 GPU is not enough. If it took 5 hours, there would be nothing to spread.' },
      { id: 'tf', text: 'TensorFlow', owner: null, why: 'TensorFlow does data parallel and model parallel both, so it does not choose how to split the work.' },
      { id: 'data', text: 'sits in Cloud Storage', owner: null, why: 'Where the rows sit does not change how the work is split across GPUs.' },
    ],
    verdict: 'Data parallel across 4 or more GPUs, a full copy of the model on each.',
  },
};

// ---------- Level 8: prompt, ground, then tune ----------

const fineTune: Idea = {
  id: 'fine-tune',
  idea: 'Start with a prompt. Ground it on your own pages when the facts change. Tune only when a style or task still fails and you have hundreds of rated examples (answers you have checked): supervised, parameter efficient tuning of Gemini on an open model from Model Garden.',
  nearMiss: 'Start with a prompt. Ground it on your own pages when the facts change. Tune only when a style or task still fails and you have a handful of rated examples (answers you have checked): supervised, parameter efficient tuning of Gemini on an open model from Model Garden.',
  nearMissWhy: 'A handful of examples is too few to change a model reliably; tuning needs hundreds. With fewer, put them in the prompt as examples instead.',
  runnerUp: 'Ground it on the help pages',
  facts: ['C27', 'C28', 'C29', 'C30', 'C31', 'C32', 'C33', 'C34', 'C35', 'C40', 'C41', 'C42', 'C46', 'C57'],
  part: 'A tuned adapter on the Play support helper',
  attempt: {
    setup: 'Play\'s support helper runs on Gemini. Its prompt holds Play\'s style rules and 12 sample replies, and staff have rated 3,000 past replies as good examples of Play\'s voice. You need every reply in 2 short lines of Play\'s own slang, with no refund promises.',
    ask: 'What should you try next to give the helper Play\'s voice?',
    nudge: 'Look at the 2 tiles: how often replies break the style, and how many rated replies staff already have.',
    before: only([
      text('reply 418', [{ k: 'player', v: 'my run reset, can I get my coins back?' }, { k: 'helper', v: 'We sincerely apologize for the inconvenience. A full refund will be processed.', tone: 'bad' }], 'This is one real reply from the helper. A player asked about getting coins back after a reset, and the helper answered with a formal apology and a promised refund, which is not Play\'s voice and not something support allows.'),
      tiles(tile('Off style', '1 in 5', 'bad', '1 in 50'), tile('Rated replies', '3,000')),
    ]),
    options: [
      { id: 'ground', label: 'Ground the helper on Play\'s help center pages',
        consequence: 'Facts get better, the voice does not: 1 reply in 5 still apologizes like a bank and promises refunds.',
        sim: only([text('reply 418, grounded', [{ k: 'helper', v: 'We sincerely apologize. Per article 12, coins reset after a crash. A refund will be processed.', tone: 'bad' }]), tiles(tile('Off style', '1 in 5', 'bad', '1 in 50'))]) },
      { id: 'tune', label: 'Run supervised tuning on the 3,000 rated replies',
        consequence: 'A parameter efficient tuning job learns Play\'s voice from 3,000 examples. Off style replies fall to 1 in 60.',
        sim: only([text('reply 418, tuned', [{ k: 'helper', v: 'Ouch, a reset. Your coins are safe: tap Restore in Settings.', tone: 'good' }]), tiles(tile('Off style', '1 in 60', 'good', '1 in 50'), tile('Weights tuned', 'a small set', 'good'))]) },
      { id: 'prompt', label: 'Add 40 more sample replies to the prompt',
        consequence: 'The prompt grows to 3 pages. 1 reply in 6 still breaks the style, and every call costs more.',
        sim: T(tile('Off style', '1 in 6', 'bad', '1 in 50'), tile('Prompt', '3 pages', 'warn')) },
    ],
    correct: 'tune',
    runnerUp: 'ground',
    why: 'Start with prompting, and tune when good prompting is not enough and you have labeled examples. A voice is a skill, and supervised tuning teaches it from examples. Grounding fixes facts that change, not the voice.',
  },
  incidents: [
    { id: 'fine-tune-facts', from: 'job', report: 'Tycho Market\'s shopping helper was tuned on last month\'s chats and now quotes old prices. About 2,000 prices change every day. You need every reply to quote today\'s catalog price.', plain: 'The team asked Play to fix Market\'s shopping helper, which quotes old prices because it was tuned on last month\'s chats. Reply 77 said $34 for the blue kettle while the catalog today says $29, and about 2,000 prices change every day. A wrong price quoted to a shopper costs trust.',
      ask: 'What should you do?',
      nudge: 'Look at how often prices change and how old the helper knowledge is.',
      before: only([text('reply 77', [{ k: 'shopper', v: 'how much is the blue kettle?' }, { k: 'helper', v: '$34', tone: 'bad' }, { k: 'catalog today', v: '$29' }]), tiles(tile('Price changes a day', 'about 2,000'))]),
      options: [
        { id: 'tune', label: 'Tune the model on chats that quote current prices', consequence: 'Prices from this month, wrong again tomorrow.', sim: T(tile('Wrong prices', 'from tomorrow', 'bad')) },
        { id: 'prompt', label: 'Paste the price list into the prompt each week', consequence: '6 days of 7, a price is stale.', sim: T(tile('Wrong prices', '6 days in 7', 'bad')) },
        { id: 'ground', label: 'Ground answers on the live catalog with RAG', consequence: 'Each answer first fetches today\'s price, then writes from it.', sim: T(tile('Wrong prices', '0', 'good')) },
      ],
      correct: 'ground', why: 'Facts that change daily belong in grounding: retrieve the current record, then answer from it. A tuned model learns last month\'s facts and keeps them.' },
    { id: 'fine-tune-first', from: 'cost', report: 'Tycho Freight wants a helper for its drivers. Nobody has written a prompt yet, and there are no example answers. You want to start where the least money is spent.', plain: 'Oskar says Freight wants a helper for its drivers, and so far nobody has written a prompt, the written instructions given to the model, or collected any example answers. He wants to know where to begin before any money is spent.',
      ask: 'Where should you start?',
      nudge: 'Look at how many prompts and examples exist today.',
      before: only([tiles(tile('Prompts tried', '0'), tile('Example answers', '0'))]),
      options: [
        { id: 'tune', label: 'Collect examples and tune a model', consequence: 'Weeks of collecting before anyone knows a prompt would have done.', sim: T(tile('Weeks to first answer', '6', 'bad')) },
        { id: 'prompt', label: 'Write and test a prompt first', consequence: 'A day later drivers have answers, and you learn what still fails.', sim: T(tile('Days to first answer', '1', 'good')) },
        { id: 'ground', label: 'Build a RAG index over every Freight document', consequence: 'Weeks of indexing before the first question is asked.', sim: T(tile('Weeks to first answer', '3', 'bad')) },
      ],
      correct: 'prompt', why: 'Start with prompting. Tuning needs hundreds of labeled examples and a reason the prompt failed; there is neither yet.' },
    { id: 'fine-tune-open', from: 'risk', report: 'Tycho Bank wants a tuned model it can download and run on its own GPUs, so Mirae picks an open model from Model Garden. You need weights the bank can download, at the lowest tuning cost.', plain: 'Yara says Bank wants a tuned model it can download and run on its own GPUs. Mirae has picked an open model from Model Garden, Google\'s catalog of models, because its weights, the numbers it has learned, can be downloaded, which the bank requires.',
      ask: 'How should you tune it?',
      nudge: 'Look at what the bank requires about the weights.',
      before: only([tiles(tile('Model', 'open, from Model Garden'), tile('Weights', 'must be downloadable'))]),
      options: [
        { id: 'lora', label: 'Use LoRA on the open model from Model Garden', consequence: 'Small adapter weights train while the base stays frozen. Bank downloads both.', sim: T(tile('Trainable weights', 'about 1%', 'good'), tile('Downloadable', 'yes', 'good')) },
        { id: 'gemini', label: 'Use supervised tuning of Gemini on the same examples', consequence: 'Tuned well, served by Google. Gemini\'s weights are not handed out.', sim: T(tile('Downloadable', 'no', 'bad')) },
        { id: 'full', label: 'Run full fine tuning of every weight', consequence: 'Works, at far more compute and memory to tune, and a full copy of every weight to store for each version.', sim: T(tile('Trainable weights', '100%', 'bad')) },
      ],
      correct: 'lora', why: 'Open models in Model Garden can be tuned in a notebook or a tuning pipeline. LoRA trains small adapters while the base stays frozen; full tuning updates every weight, at more compute to tune and a full copy to store.' },
    { id: 'fine-tune-memory', from: 'ops', report: 'A LoRA tuning job on a 7 billion parameter open model stops at step 1 with CUDA out of memory on one 24 GB GPU. You need the job to fit on that GPU and keep the open model.', plain: 'An alert says a LoRA tuning job on an open model with 7 billion parameters, meaning 7 billion learned numbers, stopped at step 1 with CUDA out of memory on one 24 GB GPU. LoRA is a method that trains a small set of added weights instead of the whole model, and CUDA is the software that runs the job on the GPU.',
      ask: 'What should you change?',
      nudge: 'Look at the memory size of the GPU and how many learned numbers the model has.',
      before: only([text('job log', [{ k: 'method', v: 'LoRA' }, { k: 'step 1', v: 'CUDA out of memory', tone: 'bad' }]), tiles(tile('Peak memory, LoRA', 'about 32 GB', 'bad', '24 GB'))]),
      options: [
        { id: 'full', label: 'Switch to full fine tuning on the same GPU', consequence: 'Gradients and optimizer state for every weight, about 16 bytes each. Even further over.', sim: T(tile('Peak memory', 'about 120 GB', 'bad', '24 GB')) },
        { id: 'qlora', label: 'Use QLoRA: the same adapters on a compressed base', consequence: 'The frozen base is stored in 4 bits: about 4 GB instead of 28 in 32 bit floats. About 75% less peak memory, so it fits, and tunes a little slower.', sim: T(tile('Peak memory', 'about 8 GB', 'good', '24 GB')) },
        { id: 'gemini', label: 'Tune Gemini on the same examples', consequence: 'A different model the Bank cannot download.', sim: T(tile('Downloadable', 'no', 'bad')) },
      ],
      correct: 'qlora', why: 'QLoRA uses about 75% less peak GPU memory than LoRA, at slower and somewhat costlier tuning. When memory is the wall, it is the switch.' },
    { id: 'fine-tune-examples', from: 'quality', report: 'Tycho Care wants a helper that answers in its pharmacists\' style. It has 40 example answers, and a good prompt still leaves 1 reply in 6 off style. You need off style replies down to 1 in 50.', plain: 'Mirae says Care wants a helper tuned to its pharmacists\' way of answering, and a good prompt still leaves 1 reply in 6 off style. Care has only 40 example answers, and the target is 1 off style reply in 50. A reply that breaks the pharmacists\' style reaches a patient.',
      ask: 'What should you do?',
      nudge: 'Look at how many example answers there are and what that number is enough for.',
      before: only([tiles(tile('Example answers', '40'), tile('Off style, prompted', '1 in 6', 'bad', '1 in 50'))]),
      options: [
        { id: 'tune', label: 'Tune on the 40 example answers', consequence: '40 examples teach little and overfit fast.', sim: T(tile('Off style', '1 in 4', 'bad')) },
        { id: 'collect', label: 'Gather a few hundred rated answers first', consequence: 'Meanwhile the 40 go in the prompt as samples. Tuning starts at 600.', sim: T(tile('Rated answers', '600', 'good')) },
        { id: 'pro', label: 'Use Gemini Pro, with the 40 in the prompt as samples', consequence: 'Closer: 1 reply in 8 off style, at a higher price per token, and no path to 1 in 50.', sim: T(tile('Off style', '1 in 8', 'bad', '1 in 50')) },
      ],
      correct: 'collect', why: 'Google suggests 100 examples or more for tuning, and hundreds to thousands for supervised tuning. 40 is a prompt\'s worth of samples, not a tuning set.' },
    { id: 'fine-tune-fewshot', from: 'job', report: 'Tycho Play\'s helper must reply in JSON with 2 fields, topic and refund, for the support desk\'s software to read. 1 reply in 5 comes back as plain prose. You need 99 in 100 replies in that format.', plain: 'The team asked for Play\'s helper to reply in JSON, a strict text format, with 2 fields, topic and refund, so the support desk\'s software can read it. 1 reply in 5 comes back as ordinary prose, and the desk can read only 80 in 100 replies when it needs 99.',
      ask: 'What should you change?',
      nudge: 'Look at what reads the reply, and how many replies are readable today against the goal.',
      before: only([text('a reply today', [{ v: 'Sure! This sounds like a billing issue, and a refund may apply.', tone: 'bad' }, { k: 'the desk expects', v: '{"topic": "billing", "refund": "yes"}' }]), tiles(tile('Replies the desk can read', '80 in 100', 'bad', '99 in 100'))]),
      options: [
        { id: 'tune', label: 'Run supervised tuning on 2,000 formatted replies', consequence: '2 weeks to gather and tune for what the prompt can do: 99 in 100 readable, 14 days later.', sim: T(tile('Days to fix', '14', 'bad'), tile('Readable', '99 in 100')) },
        { id: 'schema', label: 'Set a response schema with reply type JSON', consequence: 'The request carries the 2 fields and their types. Every reply comes back as that JSON object. 100 in 100 readable, today.', sim: T(tile('Days to fix', '0', 'good'), tile('Readable', '100 in 100', 'good')) },
        { id: 'pro', label: 'Switch to Gemini Pro instead of Flash', consequence: 'Better prose, still prose. 84 in 100 readable, at a higher price per token.', sim: T(tile('Readable', '84 in 100', 'bad')) },
      ],
      correct: 'schema', why: 'When code reads the reply, give Gemini a response schema and the JSON reply type: the output follows the schema. Examples in a prompt teach tone and shape, not a guarantee. Tune only when that still fails.' },
    { id: 'fine-tune-temp', from: 'quality', report: 'Tycho Play tags 5,000 support messages a day into 6 topics with Gemma, an open model it runs from Model Garden, at temperature 1.0. Asked twice, the same message gets a different topic 1 time in 8. You need the same message to get the same topic every time.', plain: 'Mirae says Play tags 5,000 support messages a day into 6 topics with Gemma, Google\'s open model that Play runs itself, at temperature 1.0, a setting that controls how much the model\'s answers vary. Asked twice, the same message gets a different topic 1 time in 8, as the table shows, billing first and then account. A tag that changes between asks can send a message to the wrong team.',
      ask: 'What should you change?',
      nudge: 'Look at the table for the same message asked twice, and at the setting that controls how much answers vary.',
      before: only([table('one message, asked twice', ['try', 'topic'], [[1, 'billing'], [2, 'account']], { rowTones: [null, 'bad'] })]),
      options: [
        { id: 'pro', label: 'Switch to Gemini Pro, which reasons more carefully', consequence: 'Fewer real mistakes, the same sampling at 1.0: the same message still differs 1 time in 10, at a higher price per token.', sim: T(tile('Same message, new topic', '1 in 10', 'bad')) },
        { id: 'tune', label: 'Tune on 600 tagged messages', consequence: 'Better tags, still sampled at 1.0. The same message differs 1 time in 12.', sim: T(tile('Same message, new topic', '1 in 12', 'bad')) },
        { id: 'temp0', label: 'Set temperature to 0', consequence: 'The likeliest token wins every time. The same message gets the same topic 199 times in 200.', sim: T(tile('Same message, new topic', '1 in 200', 'good')) },
      ],
      correct: 'temp0', why: 'Temperature sets how random each token pick is. A sorting task wants the likeliest answer every time, so on a model like Gemma set it to 0; keep higher values for creative writing. Gemini 3 models are the exception: Google advises keeping them at the default 1.0, since lower values can cause looping, and Gemini 3.6 Flash and later ignore the setting.' },
    { id: 'fine-tune-vectors', from: 'quality', report: 'Tycho Play\'s helper finds help pages by matching words. Players write "my game will not start", but the page is called "launch failure". You need the right page found 90 times in 100, up from 58.', plain: 'Mirae says Play\'s helper finds help pages by matching words, and it finds the right page 58 times in 100 when she wants 90. A player writes "my game will not start" while the page is called "launch failure", and the table shows the 2 share 0 words even though they mean the same thing.',
      ask: 'What should you change?',
      nudge: 'Look at how many words the question and the page share, and what they still have in common.',
      before: only([table('question and page', ['text', 'shared words'], [['my game will not start', 0], ['launch failure', 0]]), tiles(tile('Right page found', '58 in 100', 'bad', '90 in 100'))]),
      options: [
        { id: 'keywords', label: 'Add more keywords to each of the 300 pages', consequence: 'Writers add synonyms page by page. 66 in 100, and the list never ends.', sim: T(tile('Right page found', '66 in 100', 'bad', '90 in 100')) },
        { id: 'vectors', label: 'Use embeddings of questions and pages, in Vector Search', consequence: 'Meaning sets the match, not shared words: "will not start" lands next to "launch failure". 91 in 100, in milliseconds.', sim: T(tile('Right page found', '91 in 100', 'good', '90 in 100')) },
        { id: 'tune', label: 'Tune Gemini on the 300 pages instead', consequence: 'The facts sit in the weights, unchecked. 70 in 100 answers right, and stale after the next patch.', sim: T(tile('Answers right', '70 in 100', 'bad')) },
      ],
      correct: 'vectors', why: 'Embeddings put texts with similar meaning close together, so a question finds the page that says the same thing in other words. Vector Search finds the nearest ones in milliseconds.' },
    { id: 'fine-tune-varied', from: 'quality', report: 'Tycho Play\'s tagger sorts support messages into 6 topics. Its prompt holds the instructions and 8 example messages, added to show the reply format, and the format is right every time. Since the examples went in, 1 login message in 3 comes back tagged billing. You need login messages tagged right while keeping the format.', plain: 'Mirae says Play\'s tagger sorts support messages into 6 topics, and its prompt holds the instructions plus 8 example messages added to show the reply format. The table shows all 8 examples are tagged billing, and since they went in, 1 login message in 3 comes back tagged billing.',
      ask: 'What should you change?',
      nudge: 'Look at the topics of all 8 examples in the table.',
      before: only([table('examples in the prompt', ['example', 'topic'], [['1 to 4', 'billing'], ['5 to 8', 'billing']]), tiles(tile('Login messages tagged billing', '1 in 3', 'bad', 'under 1 in 20'))]),
      options: [
        { id: 'more', label: 'Add 20 more billing examples so the format sticks', consequence: 'The format was already right. With 28 billing examples the tagger leans harder: 1 login message in 2 tagged billing.', sim: T(tile('Login tagged billing', '1 in 2', 'bad')) },
        { id: 'varied', label: 'Swap in 6 examples, 1 per topic, in the same format', consequence: 'The examples still show the format, and no longer lean to one topic. 1 login message in 50 is tagged billing.', sim: T(tile('Login tagged billing', '1 in 50', 'good')) },
        { id: 'tune', label: 'Tune on 600 tagged messages', consequence: '2 weeks for what the prompt can fix today: 1 in 40, 14 days later.', sim: T(tile('Days to fix', '14', 'bad')) },
      ],
      correct: 'varied', why: 'A model copies the patterns in its examples, including ones you did not mean. Few shot examples should be specific, varied and consistently formatted; too many of one kind make replies overfit to them. Tune only when a good prompt still fails.' },
    { id: 'fine-tune-two', from: 'job', report: 'Tycho Play\'s support helper runs on Gemini Flash, with a careful prompt and 12 sample replies. 1 reply in 5 still breaks Play\'s voice, and 1 in 7 quotes a patch note that has since changed. Play\'s support articles change every week, and staff have marked 3,000 past replies as good. You need replies in Play\'s voice that quote current facts.', plain: 'The team asked for Play\'s support helper to fix 2 complaints: 1 reply in 5 breaks Play\'s voice, and 1 in 7 quotes a patch note that has since changed. Reply 902 says the double coin weekend ended on 3 March, while the help center today says it was extended to 17 March. Staff have marked 3,000 past replies as good, and Play\'s support articles change every week.',
      ask: 'Which 2 actions should you take?',
      nudge: 'Look at the 2 complaints separately, and ask what each one needs.',
      before: only([text('reply 902', [{ k: 'player', v: 'is the double coin weekend still on?' }, { k: 'helper', v: 'We regret to inform you that the event ended on 3 March.', tone: 'bad' }, { k: 'help center today', v: 'extended to 17 March' }]),
        tiles(tile('Off style', '1 in 5', 'bad', '1 in 50'), tile('Out of date facts', '1 in 7', 'bad', '0'))]),
      options: [
        { id: 'prompt', label: 'Add 20 more rules and this week\'s notes to the prompt', consequence: 'A 3 page prompt that someone rebuilds by hand each week. 1 reply in 6 still off style, and each call costs more.', sim: T(tile('Off style', '1 in 6', 'bad', '1 in 50'), tile('Out of date facts', '1 in 20', 'warn', '0')) },
        { id: 'tune', label: 'Run supervised tuning on the 3,000 rated replies', consequence: 'The voice lands: 1 reply in 60 off style. The facts are those the rated replies held, so 1 in 7 is still out of date.', sim: T(tile('Off style', '1 in 60', 'good', '1 in 50'), tile('Out of date facts', '1 in 7', 'bad', '0')) },
        { id: 'ground', label: 'Ground each reply on the live help center pages', consequence: 'Each reply now reads this week\'s page: no out of date facts. The voice stays stiff, 1 reply in 5.', sim: T(tile('Off style', '1 in 5', 'bad', '1 in 50'), tile('Out of date facts', '0', 'good', '0')) },
        { id: 'pro', label: 'Switch to Gemini Pro instead of Flash', consequence: 'More careful prose in the same stiff voice, from the same old facts, at a higher price per token.', sim: T(tile('Off style', '1 in 6', 'bad', '1 in 50'), tile('Out of date facts', '1 in 7', 'bad', '0')) },
      ],
      correct: 'tune', also: 'ground', why: '2 different gaps. A voice is a skill, taught by supervised tuning on rated examples. Facts that change weekly are read at question time through grounding. Tuning cannot keep facts fresh, and grounding cannot teach a voice.' },
    { id: 'fine-tune-exam-depots', exam: true, from: 'job', report: 'Tycho Freight\'s drivers ask a Gemini Flash helper about depot rules: opening hours, dock numbers, which gate takes oversized parcels. Staff have marked 5,000 past answers as good, and drivers like the helper\'s tone. The depot pages change about 40 times a week, and this week the helper named a gate that changed on Tuesday. You need correct answers within 3 seconds, with each call capped at 2,000 input tokens.', plain: 'The team asked for Freight\'s driver helper to give correct depot rules, such as which gate takes oversized parcels, even though the depot pages change about 40 times a week. Answer 3,301 said Gate 2 for Leeds, while the Leeds page, edited Tuesday, says Gate 5.',
      ask: 'What should you do?',
      nudge: 'Look at how often the pages change, how big the pages are, and the cap on each call and the time allowed.',
      before: only([text('answer 3,301', [{ k: 'driver', v: 'which gate for oversized at Leeds?' }, { k: 'helper', v: 'Gate 2', tone: 'bad' }, { k: 'Leeds page, edited Tuesday', v: 'Gate 5' }]),
        tiles(tile('Depot pages', '140, about 300,000 tokens'), tile('Page edits a week', 'about 40'), tile('Input cap', '2,000 tokens a call'))]),
      options: [
        { id: 'prompt', label: 'Put all 140 depot pages in the system instructions, refreshed each morning', consequence: 'Fresh most days, but about 300,000 input tokens a call, far over Oskar\'s 2,000 token cap.', sim: T(tile('Input a call', '300,000 tokens', 'bad', '2,000')) },
        { id: 'agent', label: 'Build an agent that searches the depot pages and checks its answer over several calls', consequence: 'It reads this week\'s Leeds page and answers Gate 5. Each answer takes 3 or 4 model calls, about 8 seconds, past the 3 the drivers\' phones allow.', sim: T(tile('Answer time', '8 s', 'bad', '3 s')) },
        { id: 'tune', label: 'Run supervised tuning on the 5,000 good answers', consequence: 'The tone was already right. The tuned model learns the rules as they stood in those answers, and is stale after the next weekly edit.', sim: T(tile('Stale answers', 'after every edit', 'bad')) },
        { id: 'ground', label: 'Ground each answer with RAG on the depot pages it needs', consequence: 'Each call reads the part of this week\'s page for that depot that answers the question, about 1,200 input tokens. Stale answers fall to almost none.', sim: T(tile('Input a call', '1,200 tokens', 'good', '2,000'), tile('Stale answers', 'almost none', 'good')) },
      ],
      correct: 'ground', why: 'Facts that change weekly are read at question time: retrieve the right page, then answer from it. Grounding keeps each call small. The whole set of pages in every prompt breaks the token cap; tuning freezes the rules as they stood; an agent that searches and checks over several calls misses the 3 seconds.' },
    { id: 'fine-tune-exam-pharmacists', exam: true, from: 'quality', report: 'Tycho Care\'s patient helper runs on Gemini Flash and gets its facts from Care\'s own grounded formulary pages. Pharmacists say its replies still do not sound like Care: short, warm, with the dose repeated back. Care has 4,000 replies that pharmacists rated as good, and the helper answers about 9,000 questions a day. You need replies in Care\'s style without changing where the facts come from.', plain: 'Mirae says Care\'s patient helper gets its facts from Care\'s formulary pages, the list of medicines Care stocks, but pharmacists say its replies still do not sound like Care: short, warm, with the dose repeated back. Reply 77, about taking tablets with food, reads like stiff product information, and 1 reply in 6 is off style.',
      ask: 'What should you do?',
      nudge: 'Look at where the facts come from already, and what is wrong in reply 77.',
      before: only([text('reply 77', [{ k: 'patient', v: 'can I take the new tablets with food?' }, { k: 'helper', v: 'Per the product information, administration with or without food is acceptable.', tone: 'bad' }]),
        tiles(tile('Off style', '1 in 6', 'bad', '1 in 50'), tile('Prompt', 'rules and 10 varied samples'), tile('Rated replies', '4,000'), tile('GPUs or models Care hosts', 'none'))]),
      options: [
        { id: 'lora', label: 'Use LoRA on an open model from Model Garden, served on Care\'s own GPUs', consequence: 'It learns the voice too, but Care must run GPUs and serve a model, and its IT team hosts none.', sim: T(tile('Off style', '1 in 60', 'good', '1 in 50'), tile('Models Care must host', '1', 'bad')) },
        { id: 'tune', label: 'Run supervised tuning of Gemini Flash on the 4,000 rated replies', consequence: 'A parameter efficient tuning job learns the voice, and Google serves the tuned model. Off style falls to 1 in 70, with nothing for Care to host.', sim: T(tile('Off style', '1 in 70', 'good', '1 in 50'), tile('Models Care must host', '0', 'good')) },
        { id: 'fewshot', label: 'Put 200 of the rated replies in the prompt as examples', consequence: 'Nothing to host, and replies move closer to the voice. But in Care\'s own test on 1,000 chats, 1 in 25 replies is still off style, short of 1 in 50.', sim: T(tile('Off style', '1 in 25', 'bad', '1 in 50')) },
        { id: 'temp', label: 'Set temperature 0 and add a style rule to the system instructions', consequence: 'Replies become steadier, not warmer: the same formal wording each time. 1 in 8 off style.', sim: T(tile('Off style', '1 in 8', 'bad', '1 in 50')) },
      ],
      correct: 'tune', why: 'A good prompt has been tried and thousands of rated examples exist: tune. Supervised tuning of Gemini teaches the voice and leaves serving to Google. LoRA on an open model works but needs GPUs Care does not run; hundreds of examples in a prompt get copied rather than learned, and a lower temperature only makes the same voice steadier. The 9,000 questions a day rule nothing out.' },
    { id: 'fine-tune-exam-notes', exam: true, from: 'quality', report: 'Tycho Care wants to sort incoming nurse notes into 4 queues: urgent, routine, billing and other. Nurses have labeled 800 notes, and a network trained from scratch on them has accuracy 0.95 on training notes and 0.62 on the test set. About 2 million notes arrive a day, written in English, and queues reset every midnight. You need better test set accuracy from a sorter on a small endpoint in Care\'s project, without a large language model call per note.', plain: 'Mirae says Care wants to sort about 2 million nurse notes a day into 4 queues: urgent, routine, billing and other. Nurses have labeled 800 notes, and a network trained from scratch on them has accuracy 0.95 on its training notes but only 0.62 on the test set.',
      ask: 'Which approach should you use?',
      nudge: 'Look at the gap between training accuracy and test set accuracy, and how many notes arrive each day.',
      before: only([tiles(tile('Labeled notes', '800'), tile('Training accuracy', '0.95'), tile('Test set accuracy', '0.62', 'bad', '0.80'), tile('Notes a day', '2 M'))]),
      options: [
        { id: 'scratch', label: 'Train a bigger network from scratch on the 800 labeled notes', consequence: 'More room to memorize 800 notes: training 0.99, test set 0.58.', sim: T(tile('Test set accuracy', '0.58', 'bad', '0.80')) },
        { id: 'gemini', label: 'Call Gemini with a prompt naming the 4 queues for each note', consequence: 'It sorts well, test set 0.88, but 2 million calls a day is the bill Care\'s budget rules out.', sim: T(tile('Test set accuracy', '0.88', 'good', '0.80'), tile('Within budget', 'no', 'bad')) },
        { id: 'pretrained', label: 'Use a pretrained embedding model plus a small classifier', consequence: 'An open embedding model from Model Garden already carries what words mean, learned from far more text. Only the small classifier learns from the 800 notes: test set 0.86, on a small endpoint in Care\'s project.', sim: T(tile('Test set accuracy', '0.86', 'good', '0.80'), tile('Within budget', 'yes', 'good')) },
        { id: 'label', label: 'Have nurses label 50,000 more notes first', consequence: 'At the nurses\' current pace that takes about 4 months before the first model ships.', sim: T(tile('First model ships', 'in 4 months', 'bad')) },
      ],
      correct: 'pretrained', why: 'With few labels, start from what a model already learned on a bigger task: transfer learning. A pretrained embedding model turns each note into numbers that carry meaning, and only a small classifier learns from the 800 labels. Training from scratch memorizes; a call per note breaks the budget; months of labeling miss the need. English and midnight resets rule nothing out.' },
  ],
  clue: {
    question: 'What are we deciding? How to fix the way the helper writes its replies.',
    scenario: 'Play\'s helper [[style]]. The prompt [[tried]], and staff [[rated]]. Answers cite the help pages, [[weekly]], and the helper [[calls]].',
    phrases: [
      { id: 'style', text: 'sounds like a bank in 1 reply in 5', owner: 'job', why: 'The complaint is about the voice, not the facts, and tuning is what teaches a model a style.' },
      { id: 'tried', text: 'already has the rules and 12 samples (the instructions already include the style rules and 12 example replies)', owner: 'quality', why: 'Prompting has already been tried properly and the voice is still off, so the next step up is tuning.' },
      { id: 'rated', text: 'have rated 3,000 replies (marked each as good or bad)', owner: 'quality', why: 'Thousands of rated examples are enough to tune the model on, so tuning is possible here.' },
      { id: 'weekly', text: 'which change weekly', owner: null, either: true, why: 'Changing facts call for grounding, and the facts are not the complaint. It can also decide it, since facts that change weekly should stay out of the tuning and in the help pages, which leaves tuning only for the voice.' },
      { id: 'calls', text: 'answers 40,000 questions a day', owner: null, why: 'Volume matters for cost, not for how to fix the voice, so it does not decide it.' },
    ],
    verdict: 'Supervised, parameter efficient tuning on the rated replies.',
  },
  practice: {
    question: 'What are we deciding? How to fix the way the letter helper writes.',
    scenario: 'Tycho Bank, the cards business, has a letter helper that [[layout]]. The prompt [[prompt]], and staff [[checked]]. Its facts come from [[rates]], and Bank [[count]].',
    phrases: [
      { id: 'layout', text: 'drops the required letter layout in 1 letter in 4', owner: 'job', why: 'The complaint is about form and style, not facts, and tuning is what teaches a model a style.' },
      { id: 'prompt', text: 'already spells out the layout and shows 10 sample letters', owner: 'quality', why: 'Prompting has been tried properly and still fails, so the next step up is tuning.' },
      { id: 'checked', text: 'have checked 1,500 letters (each marked good or bad)', owner: 'quality', why: '1,500 checked examples are enough to tune on, so tuning is possible here.' },
      { id: 'rates', text: 'a rate sheet that changes daily', owner: null, either: true, why: 'The facts are not the complaint. It can also decide it, since facts that change daily should stay in grounding, which leaves tuning only for the layout.' },
      { id: 'count', text: 'sends 3,000 letters a day', owner: null, why: 'Volume matters for cost, not for how to fix the layout, so it does not decide it.' },
    ],
    verdict: 'Supervised, parameter efficient tuning of Gemini on the checked letters.',
  },
};

// ---------- Launch: Play's level picker, from blank ----------

type Run = { auc: number; hours: number; crash: boolean };
const LIMIT = 6;
const AUC_BAR = 0.82;

const BASE_HOURS: Record<string, number> = { cpu: 30, gpu4dp: 4, gpu4mp: 13, tpu: 2.2 };
const TUNED_AUC: Record<string, number> = { defaults: 0.8, bayes: 0.84, parallel: 0.81, grid: 0.84 };

/** What a design does on the worst night of the month. customOp: the TPU stalls on a host operation each step. */
function runOf(p: Picks, customOp = false): Run {
  if (p.method === 'linear') return { auc: 0.71, hours: 0.4, crash: false };
  if (p.method === 'trees') return { auc: 0.78, hours: 1.1, crash: false };
  // AutoML tabular takes at most 100 million rows (B15); Play's table has 900 million, so training never starts.
  if (p.method === 'automl') return { auc: 0, hours: 0, crash: true };
  if (p.data === 'pandas') return { auc: 0, hours: 0, crash: true };
  let base = p.hardware === 'tpu' && customOp ? 11 : BASE_HOURS[p.hardware ?? 'cpu'];
  if (p.data === 'csv') base *= 2.75;
  const hours = p.machines === 'spot' ? base * 3 : p.machines === 'spotckpt' ? base + 0.5 : base;
  return { auc: TUNED_AUC[p.tuning ?? 'defaults'], hours: Math.round(hours * 10) / 10, crash: false };
}

const hrs = (h: number) => (h < 1 ? `${Math.round(h * 60)} min` : `${h} h`);

function verdictOf(p: Picks, bill: number, r: Run, limit: number, limitText: string): Verdict {
  const job: Mark = r.crash
    ? { ok: false, why: p.method === 'automl' ? 'Training never starts, so no model exists and no level is picked.' : 'The table does not fit in one machine\'s memory. pandas crashes loading it, and no level is picked.' }
    : { ok: true, why: 'A next level for each of 3 million players, written before the refresh.' };
  const why: Record<string, string> = {
    linear: 'A linear model cannot learn a pattern per player and per level.',
    trees: 'Trees on 4,000 sparse columns cannot learn a list of numbers per player and level.',
    defaults: 'Settings picked by hand stop short.',
    parallel: '40 trials at once learned nothing from each other.',
  };
  const quality: Mark = r.crash
    ? { ok: false, why: p.method === 'automl' ? 'AutoML tabular takes at most 100 million rows. This table has 900 million, so training never starts.' : 'No model, no score.' }
    : r.auc >= AUC_BAR
      ? { ok: true, why: `AUC ${r.auc.toFixed(2)} on the test week, rows the model never saw.` }
      : { ok: false, why: `AUC ${r.auc.toFixed(2)} on the test week, under 0.82. ${why[p.method === 'dnn' ? p.tuning ?? '' : p.method ?? ''] ?? ''}`.trim() };
  const slow: string[] = [];
  if (p.method === 'dnn' && !r.crash) {
    if (p.data === 'csv') slow.push('One CSV read line by line leaves the chips waiting three quarters of each step.');
    if (p.hardware === 'cpu') slow.push('CPUs grind through matrix math this size for 30 hours.');
    if (p.hardware === 'gpu4mp') slow.push('The model fits on 1 GPU, so splitting it makes the 4 take turns.');
    if (p.machines === 'spot') slow.push('Spot without checkpoints: on the worst night a preempted run starts over twice.');
    if (p.machines === 'spotckpt' && r.hours > limit) slow.push('A preemption costs up to 30 minutes, and there is no slack for it.');
  }
  const speed: Mark = r.crash
    ? { ok: false, why: 'The run never starts training.' }
    : r.hours <= limit
      ? { ok: true, why: `Worst night of the month: ${hrs(r.hours)}, done before ${limitText}.` }
      : { ok: false, why: `Worst night: ${hrs(r.hours)}, past ${limitText}. ${slow.join(' ')}`.trim() };
  const lane = !job.ok ? 'crash' : !speed.ok ? 'late' : !quality.ok ? 'weak' : 'ready';
  return { bill, marks: { job, quality, speed }, lane };
}

const optCost = (spec: LaunchSpec, p: Picks) => {
  const off = new Set(spec.unused(p));
  return spec.columns.reduce((s, c) => s + (off.has(c.key) ? 0 : c.options.find(o => o.id === p[c.key])?.cost ?? 0), 0);
};

// Money hints: every figure comes from the option prices, so a hint cannot drift from the bill.
const price = (k: string, id: string) => launch.columns.find(c => c.key === k)!.options.find(o => o.id === id)!.cost;
const GPU_TIP = () => `4 GPUs cost ${usd(price('hardware', 'gpu4dp') - price('hardware', 'tpu'))} a month more than a TPU slice, and this model is the TPU's case: matrix math, big batches, no custom operations.`;
const STANDARD_TIP = () => `Spot VMs with checkpoints cost ${usd(price('machines', 'standard') - price('machines', 'spotckpt'))} a month less. A preempted run resumes from its last checkpoint and still finishes in time.`;

function pickerSim(spec: LaunchSpec, p: Picks, v: Verdict | null): Sim {
  const off = new Set(spec.unused(p));
  const opt = (k: string) => spec.columns.find(c => c.key === k)!.options.find(o => o.id === p[k]);
  const part = (id: string, key: string, blank: string, builtIn: string) => {
    if (off.has(key)) return n(id, builtIn, 'not needed', 'idle');
    const o = opt(key);
    return n(id, o?.short ?? blank, o ? `$${o.cost.toLocaleString('en-US')} a month` : 'not picked', undefined, !o);
  };
  const ok = (o: 'job' | 'quality' | 'speed') => (v ? v.marks[o]?.ok : undefined);
  const tone = (b: boolean | undefined) => (b === undefined ? undefined : b ? 'good' as const : 'bad' as const);
  const flow = v ? 2 : 0;
  const r = v ? runOf(p) : null;
  const method = opt('method');
  const hw = off.has('hardware') ? null : opt('hardware');
  return {
    nodes: [
      n('events', 'Play events', '900 M rows, BigQuery'),
      part('data', 'data', 'Data in', 'Read in BigQuery'),
      n('train', method ? (hw ? `${method.short} on ${hw.short}` : method.short) : 'Model', method ? `$${(method.cost + (hw?.cost ?? 0)).toLocaleString('en-US')} a month` : 'not picked', tone(ok('job') && ok('speed')), !method),
      part('tune', 'tuning', 'Settings', 'Tunes itself'),
      part('vm', 'machines', 'Machines', 'Managed'),
      n('picks', 'Next level', v ? (ok('job') ? (ok('quality') && ok('speed') ? 'fresh at refresh' : 'stale or weak') : 'none') : '3 M players', tone(ok('job') && ok('quality') && ok('speed'))),
    ],
    edges: [
      e('events', 'data', flow, v ? 'good' : 'idle'),
      e('data', 'train', flow, v ? (p.data === 'pandas' && !off.has('data') ? 'bad' : p.data === 'csv' && !off.has('data') ? 'warn' : 'good') : 'idle'),
      e('tune', 'train', v ? 1 : 0, v ? (ok('quality') ? 'good' : 'warn') : 'idle', 'settings'),
      e('vm', 'train', v ? 1 : 0, v ? (ok('speed') ? 'good' : 'warn') : 'idle'),
      e('train', 'picks', v && ok('job') ? 2 : 0, tone(ok('job') && ok('quality') && ok('speed')) ?? 'idle'),
    ],
    art: v && r ? [tiles(
      tile('Test set AUC', r.crash ? 'none' : r.auc.toFixed(2), tone(ok('quality')), '0.82'),
      tile('Worst night', r.crash ? 'crash' : hrs(r.hours), tone(ok('speed')), '6 h'),
      tile('Bill', `$${v.bill.toLocaleString('en-US')}`, r.crash ? 'idle' : v.bill <= spec.budget ? 'good' : 'bad', `$${spec.budget.toLocaleString('en-US')}`),
    )] : undefined,
  };
}

const launch: LaunchSpec = {
  brief: 'Tycho Play shows each of 3 million players a next level every morning. The model learns from 30 days of play: 900 million rows and 4,000 sparse columns in BigQuery, plus a learned list of numbers for every player and every level. It is TensorFlow with no custom operations. Training runs nightly between 0:00 and the 6:00 refresh. Mirae wants AUC 0.82 on a test week.',
  checks: {
    job: 'Asked: a next level for each of 3 million players, every morning, from a run that finishes.',
    quality: 'AUC 0.82 or better on a test week the model never saw. Which week did you score?',
    speed: 'Done by 6:00 on the worst night of the month, preemptions included. 3 million players open the game at 6:00.',
    cost: 'Under $2,000 a month at game prices. A player who stays earns Play about $3 a month.',
  },
  budget: 2000,
  // Option order is fixed so the canvas does not jump, and set so neither the first nor the last option is a winning habit.
  // Three designs pass: the custom network on TFRecord shards, tuned 4 at a time, on a TPU slice or four GPUs, on Spot with checkpoints or standard VMs.
  columns: [
    { key: 'method', node: 'train', title: 'Model and product', options: [
      { id: 'trees', name: 'Boosted trees in BigQuery ML', short: 'BigQuery ML trees', desc: 'One CREATE MODEL statement on the 4,000 columns. Trains where the rows sit, in about an hour.', cost: 120, managed: 3, care: 2 },
      { id: 'dnn', name: 'A deep network with a list of numbers per player and level, as a custom training job', short: 'Custom network', desc: 'Play\'s own training code in a custom container on Agent Platform. You pick its data, hardware, tuning and machines.', cost: 60, managed: 1, care: 2 },
      { id: 'automl', name: 'AutoML on Agent Platform', short: 'AutoML', desc: 'Point it at the table and the answer column. It builds features, tries models and tunes itself.', cost: 1900, managed: 4, care: 2 },
      { id: 'linear', name: 'Logistic regression in BigQuery ML', short: 'BigQuery ML linear', desc: 'One weight per column, readable on a page. Trains in under an hour.', cost: 40, managed: 3, care: 1 },
    ] },
    { key: 'data', title: 'Data into training', options: [
      { id: 'csv', name: 'One CSV export in Cloud Storage', short: 'One CSV, 900 GB', desc: 'One file, read line by line.', cost: 0, managed: 1, care: 1 },
      { id: 'shards', name: '1,000 TFRecord files, read in parallel, next batch prefetched', short: 'TFRecord shards', desc: 'A nightly export writes 1,000 files. The job reads 16 at a time and loads the next batch while this one trains.', cost: 40, managed: 2, care: 2 },
      { id: 'pandas', name: 'A pandas DataFrame in memory', short: 'pandas in memory', desc: 'Read the whole table into one DataFrame, then train from it. Simple code.', cost: 0, managed: 1, care: 0 },
    ] },
    { key: 'hardware', node: 'train', title: 'Training hardware', options: [
      { id: 'cpu', name: 'A 96 core CPU machine', short: 'CPUs', desc: 'General purpose chips. No accelerator.', cost: 300, managed: 2, care: 1 },
      { id: 'gpu4dp', name: '4 GPUs, data parallel', short: '4 GPUs, data parallel', desc: 'A full copy of the model on each GPU, a quarter of each batch, updates averaged each step.', cost: 1300, managed: 2, care: 1 },
      { id: 'gpu4mp', name: '4 GPUs, model parallel', short: '4 GPUs, model parallel', desc: 'The model\'s layers split across the 4 GPUs; each batch passes through them in turn.', cost: 1300, managed: 2, care: 1 },
      { id: 'tpu', name: 'A TPU slice, 8 chips', short: 'TPU slice', desc: 'Chips built for large batches of matrix math.', cost: 800, managed: 2, care: 1 },
    ] },
    { key: 'tuning', node: 'tune', title: 'Settings', options: [
      { id: 'defaults', name: 'Defaults picked by hand', short: 'Defaults', desc: 'Learning rate 0.01, batch size 256. No search.', cost: 0, managed: 1, care: 0 },
      { id: 'bayes', name: 'Tuning job once a month: 40 trials, 4 at a time', short: 'Tuned, 4 at a time', desc: 'Each set of trials is picked from what the earlier ones scored. The best settings run every night.', cost: 150, managed: 3, care: 2 },
      { id: 'parallel', name: 'Tuning job once a month: 40 trials, all at once', short: 'Tuned, all at once', desc: 'All 40 trials start together and finish in an hour.', cost: 150, managed: 3, care: 2 },
      { id: 'grid', name: 'Grid search once a month: 600 trials', short: 'Grid, 600 trials', desc: 'Every combination of 6 settings, each tried once.', cost: 2200, managed: 2, care: 3 },
    ] },
    { key: 'machines', node: 'vm', title: 'Machines', options: [
      { id: 'spot', name: 'Spot VMs, no checkpoints', short: 'Spot', desc: 'Spare capacity at a deep discount. Can be preempted at any time.', cost: 0, managed: 1, care: 0 },
      { id: 'spotckpt', name: 'Spot VMs, checkpoint every 30 minutes', short: 'Spot, checkpoints', desc: 'The same discount. A preempted run resumes from its last checkpoint in Cloud Storage.', cost: 30, managed: 2, care: 2 },
      { id: 'standard', name: 'Standard VMs', short: 'Standard VMs', desc: 'Never preempted. About $600 a month more at this size.', cost: 600, managed: 2, care: 3 },
    ] },
  ],
  unused(p: Picks) {
    return p.method === 'dnn' ? [] : ['data', 'hardware', 'tuning', 'machines'];
  },
  judge(p: Picks): Verdict {
    return verdictOf(p, optCost(launch, p), runOf(p), LIMIT, '6:00');
  },
  kicker: 'Model 3 of 6 · Tycho Play',
  twist: 'a list of numbers for each of 3 million players, and 6 hours a night',
  diagramLabel: 'Tycho Play\'s level picker. Dashed parts are not picked yet.',
  sim: (p, v) => pickerSim(launch, p, v),
  laneAxis: 'whether the picks are ready in time and right enough',
  lanes: [
    { id: 'ready', label: 'Ready in time, AUC 0.82 or better', test: v => v.lane === 'ready' },
    { id: 'weak', label: 'Ready in time, AUC too low', test: v => v.lane === 'weak' },
    { id: 'late', label: 'Not done in time', test: v => v.lane === 'late' },
    { id: 'crash', label: 'Crashes before training', test: v => v.lane === 'crash' },
  ],
  outcome: v => (v.lane === 'ready' ? '3 million players open the game to a fresh pick.' : '3 million players open the game to yesterday\'s pick, or none.'),
  share: {
    headline: ['I trained a level picker', 'for 3 million players'],
    sub: ['900 million rows every night,', 'done before the morning refresh.'],
    parts: ['Agent Platform', 'TFRecord', 'TPU', 'Spot VMs'],
    post: 'I trained a model that picks the next level for 3 million players in a study game about machine learning on Google Cloud: 900 million rows, every night, done before the morning refresh.',
  },
  cheapHint(p) {
    if (p.method !== 'dnn') return null;
    const tips = [p.hardware === 'gpu4dp' ? GPU_TIP() : '', p.machines === 'standard' ? STANDARD_TIP() : ''].filter(Boolean);
    return tips.length ? tips.join(' ') : null;
  },
};

// ---------- Change orders: one fact changes after the launch passes ----------

// ---------- Mid-month event: after the launch, the world breaks one part of the player's build ----------

// On the worst night Spot runs are preempted 5 times. Each costs up to 30 minutes of redone work (the checkpoint gap)
// and, with spare chips short, about 30 more waiting for a free one. The base run already counts 1 preemption of 30 minutes.
const STORM_PREEMPTS = 5, STORM_HOURS_EACH = 1;

const event: LaunchEvent = {
  id: 'spotstorm', by: 'speed', when: 'Week 3, Thursday night',
  text: 'Another customer books most of the region\'s spare chips for a week. On the worst night, Spot runs are preempted 5 times, not once, and each restart waits for a free chip.',
  fee: 150, feeWhy: 'a rebuilt training job and one night run twice',
  brief: [['Training runs nightly between 0:00 and the 6:00 refresh.', 'Training runs nightly between 0:00 and the 6:00 refresh. This week Spot capacity is short.']],
  judge(p, v) {
    if (!v.marks.job?.ok || p.method !== 'dnn' || p.machines !== 'spotckpt') return v;
    const r = runOf(p);
    const hours = Math.round((r.hours - 0.5 + STORM_PREEMPTS * STORM_HOURS_EACH) * 10) / 10;
    const nv = verdictOf(p, v.bill, { ...r, hours }, LIMIT, '6:00');
    return nv.marks.speed?.ok ? nv : { ...nv, marks: { ...nv.marks, speed: { ok: false, why: `Worst night: ${hours} h, past 6:00. 5 preemptions cost 30 minutes of redone work each and about 30 more waiting for a free chip. Standard VMs are never preempted.` } } };
  },
};

const changes: ChangeOrder[] = [
  { id: 'customop', by: 'quality', text: 'Mirae\'s next version adds a custom PyTorch operation for level graphs. It must run partly on the CPU.',
    dropTips: [GPU_TIP()],
    brief: [['It is TensorFlow with no custom operations.', 'It is now PyTorch, with a custom operation that must run partly on the CPU.']],
    judge(p, v) {
      if (p.method !== 'dnn' || p.hardware !== 'tpu' || !v.marks.job?.ok) return v;
      return verdictOf(p, v.bill, runOf(p, true), LIMIT, '6:00');
    } },
  { id: 'cutoff', by: 'speed', text: 'Play moves the refresh to 2:30 so players in Asia get their pick at breakfast. Training now gets 2 and a half hours.',
    dropTips: [STANDARD_TIP()],
    brief: [['between 0:00 and the 6:00 refresh', 'between 0:00 and a new 2:30 refresh']],
    checks: { speed: 'Done by 2:30 on the worst night of the month, preemptions included. Asia opens the game at 2:30.' },
    judge(p, v) {
      if (!v.marks.job?.ok) return v;
      return verdictOf(p, v.bill, runOf(p), 2.5, '2:30');
    } },
];

// ---------- Peaks: each level ends with the part it built, under load ----------

const peaks: Record<string, Level['peak']> = {
  'train-1': {
    by: 'quality', title: 'Monday, a week it never saw',
    text: 'The answers for the week before last are now in: on those 410,000 players, rows they never trained on, the trees scored AUC 0.86, the same as on test day. Today they score this week\'s players: 31,000 flagged, and Play sends each a free level.',
    sim: sim([n('bq', 'BigQuery', 'this week\'s players'), n('trees', 'Boosted trees', 'scored in 40 s', 'good'), n('list', 'Players at risk', '31,000', 'good')],
      [e('bq', 'trees', 3, 'good'), e('trees', 'list', 2, 'good')], undefined,
      [tiles(tile('Test day AUC', '0.86'), tile('AUC, the week before last', '0.86', 'good'))]),
  },
  'train-2': {
    by: 'quality', title: 'The test week',
    text: 'Epoch 12 kept, epochs 17 to 40 never run. On a week of play the model never saw: AUC 0.83, against 0.88 in training. 2 numbers that agree.',
    sim: only([curve('Loss by epoch', 'epoch, 4 to 16', 'loss', [{ name: 'training', pts: TRAIN_LOSS.slice(0, 4), tone: 'good' }, { name: 'validation', pts: VAL_LOSS.slice(0, 4), tone: 'good' }], 'Training stopped at epoch 16, keeping epoch 12.', { mark: { at: 2, label: 'kept' } }),
      tiles(tile('Training AUC', '0.88'), tile('Test set AUC', '0.83', 'good', '0.82'))]),
  },
  'train-3': {
    by: 'cost', title: '40 trials, paid once',
    text: '40 trials, 4 at a time, $160 of GPU hours. Best: step size (learning rate) 0.003, rows per step (batch size) 1,024, test set AUC 0.86. Those settings now ship with every nightly run at no extra cost.',
    sim: only([table('best trial', ['setting', 'value'], [['step size (learning rate)', 0.003], ['rows per step (batch size)', '1,024']], { rowTones: ['good', 'good'] }), tiles(tile('Test set AUC', '0.86', 'good', '0.85'), tile('Tuning bill', '$160', 'good'))]),
  },
  'train-4': {
    by: 'speed', title: 'Midnight to 3:50',
    text: '900 GB in 1,000 files, read 16 at a time, the next batch always waiting. GPUs 88% busy. Done at 3:50, before the 6:00 refresh.',
    sim: sim([n('gcs', '1,000 TFRecord files', '900 GB'), n('read', 'Reader', 'prefetching', 'good'), n('gpu', '4 GPUs', '88% busy', 'good')],
      [e('gcs', 'read', 4, 'good'), e('read', 'gpu', 4, 'good')], undefined, [tiles(tile('GPU busy', '88%', 'good', '80%'), tile('Done at', '3:50', 'good', '6:00'))]),
  },
  'train-5': {
    by: 'ops', title: 'Night 1 on the image',
    text: 'Night 1 on the custom container: image pulled, training at 0:02, levelgraph loaded. Night 30, the same image, the same steps.',
    sim: only([text('job log', [{ k: '00:00', v: 'pulling levelpicker:v3 from Artifact Registry' }, { k: '00:02', v: 'play-levelgraph loaded, training', tone: 'good' }, { k: '03:50', v: 'model saved', tone: 'good' }])]),
  },
  'train-6': {
    by: 'cost', title: 'The first TPU bill',
    text: '30 nights on a TPU slice: $27 a run, $810 for the month. The CPU quote was $2,700. The model is the same, and it is cheaper.',
    sim: only([tiles(tile('A run', '2.2 h, $27', 'good'), tile('The month', '$810', 'good'), tile('CPU quote, a month', '$2,700', 'bad'))]),
  },
  'train-7': {
    by: 'speed', title: 'Season eve',
    text: '4 GPUs, a full copy each, a quarter of every batch, and their gradients passed round and averaged every step. 16 hours becomes 4.4. Done in 4 hours 24 minutes, and the season opens Friday on time.',
    sim: sim([n('rows', 'Each batch', 'split in 4'), n('g1', 'GPU 1', 'full copy, averaged update', 'good'), n('g2', 'GPU 2', 'full copy, averaged update', 'good'), n('g3', 'GPU 3', 'full copy, averaged update', 'good'), n('g4', 'GPU 4', 'full copy, averaged update', 'good')],
      [e('rows', 'g1', 3, 'good'), e('rows', 'g2', 3, 'good'), e('rows', 'g3', 3, 'good'), e('rows', 'g4', 3, 'good'), e('g1', 'g2', 1, 'good'), e('g2', 'g3', 1, 'good'), e('g3', 'g4', 1, 'good'), e('g4', 'g1', 1, 'good', 'gradients, GPU to GPU')], undefined, [tiles(tile('Run time', '4.4 h', 'good', '5 h'))]),
  },
  'train-8': {
    by: 'job', title: 'Launch weekend',
    text: 'Asked: a weekend of 41,000 player questions. 1 reply in 60 off style, down from 1 in 5. No refund promised that staff did not approve.',
    sim: only([text('reply 40,112', [{ k: 'player', v: 'boss on 22 is broken lol' }, { k: 'helper', v: 'Not broken, just mean. Try the left ledge at half health.', tone: 'good' }]), tiles(tile('Off style', '1 in 60', 'good', '1 in 50'))]),
  },
};

const L = (by: Level['hookBy'], text: string) => ({ by, text });

const levels: Level[] = [
  { id: 'train-1', title: 'The right kind of model', hook: 'Asked: which players will stop playing next week? Play wants names, not a chart.', hookBy: 'job', example: { goal: 'Find which players will stop playing next week, so Play can give them a reason to stay.', table: table('players, 1 row per week', ['player', 'sessions this week', 'back next week?'], [['P-2001', 9, 'yes'], ['P-2002', 1, 'no'], ['P-2003', 14, 'yes']], { label: 2, plain: 'Each row is one player for one week. In past weeks the last column is known, so a model can learn from it and then guess it for this week.' }) }, brief: 'Last time you finished the Tycho Freight delivery model: 78 late parcels in 100 caught, on rows from after the training data ended. Now it is week 5, and Kepler moves to Tycho Play, the games studio. Play has years of player history in BigQuery and wants to know which players are about to stop playing. Today you decide what kind of model to train first.', symptom: 'Players leave and nobody sees it coming', idea: modelFamily, peak: peaks['train-1'],
    reflect: 'Why did boosted trees in BigQuery ML fit this table better than a deep network or a forecast? One line, in your own words.',
    proof: 'On the week before last, 410,000 players it never trained on whose answers are now known, the trees scored AUC 0.86, the same as on test day.',
    after: L('job', 'Asked: Play now gets a list each Monday of players likely to stop. Next they want a level picked for each one.') },
  { id: 'train-2', title: '2 curves', hook: 'Training AUC 0.97, test set 0.79. Where does a gap of 0.18 come from?', hookBy: 'quality', example: { goal: 'Pick the next level to offer each player, one they will play to the end.', table: table('levels offered, 1 row each', ['player', 'level offered', 'finished it?'], [['P-3310', 'Lava Run 12', 'yes'], ['P-3311', 'Ice Maze 4', 'no'], ['P-3312', 'Boss 22', 'yes']], { label: 2, plain: 'Each row is one level offered to one player, and whether they played it to the end. The level picker learns which levels each kind of player finishes.' }) }, brief: 'Last time you trained a first model for Tycho Play on its player table, and it flagged 31,000 players likely to stop playing. Play liked the list, so Kepler is now building a harder model, one that picks the next level for each player. Its first run looks great on the rows it learned from and much worse on rows it never saw. Today you work out why.', symptom: '0.97 in training, 0.79 on the test set', idea: overfit, peak: peaks['train-2'],
    reflect: 'Why did keeping the best epoch close the gap between the 2 curves? One line, in your own words.',
    proof: 'On a week of play it never saw, AUC was 0.83 against 0.88 in training, so the 2 numbers agree.',
    after: L('quality', 'The level picker has AUC 0.83 on rows it never saw, and its 2 curves agree. I would still like one more experiment.') },
  { id: 'train-3', skip: ['incident'], title: '40 trials', hook: '40 training runs at $4 each. I will pay for 40. Not for 400.', hookBy: 'cost', example: { goal: 'Find the 2 settings that give the level picker its best score on the validation set.', table: table('training runs, 1 row each', ['run', 'step size', 'rows per step', 'validation AUC'], [['1', '0.01', '256', '0.83'], ['2', '0.05', '512', '0.79'], ['3', '0.002', '128', '0.81']], { plain: 'Each row is one training run. Step size is how big a change each update makes, and rows per step is how many rows each update reads. Run 1 is today\'s hand picked settings.' }) }, brief: 'Last time you fixed the level picker so its AUC on training rows and on the test set finally agree. Mirae, the research scientist, still wants a better AUC, and the settings the model runs on were picked by hand. Oskar, the finance partner, will pay for 40 training runs this week. Today is about spending them well.', symptom: 'Settings picked by hand, AUC stuck at 0.83', idea: tuning, peak: peaks['train-3'],
    reflect: 'Why did a tuning job that learns from earlier trials beat a grid or all 40 trials at once? One line, in your own words.',
    proof: 'The best of 40 trials scored AUC 0.86 on the test set, above the 0.85 Mirae asked for, for $160.',
    after: L('cost', 'Tuning cost $160, once. The level picker runs those settings every night for nothing extra.') },
  { id: 'train-4', title: '30% busy', hook: 'Training starts at midnight and ends at 11:00. Play refreshes at 6:00. 3 million players see yesterday\'s pick.', hookBy: 'speed', example: { goal: 'Finish the level picker\'s nightly training before the game refreshes every pick at 6:00.', table: table('last night', ['time', 'what happened'], [['00:00', 'training starts'], ['06:00', 'the game refreshes every pick, with yesterday\'s model'], ['11:00', 'training ends']], { plain: 'Each row is one moment of last night. Training ended 5 hours after the refresh, so 3 million players got picks from the day before.' }) }, brief: 'Last time the level picker\'s settings were searched for, once, at a cost of $160, and it now scores AUC 0.86 on rows it never saw. The nightly run on Tycho Play\'s 30 days of player history has become the problem. It starts at midnight and is still going at 11:00, while the game refreshes everyone\'s pick at 6:00. Today you find out what is wasting the night.', symptom: 'GPUs 30% busy, runs of 11 hours', idea: trainFail, peak: peaks['train-4'],
    reflect: 'Why did fixing the input help when more GPUs would not? One line, in your own words.',
    proof: 'After the change the 4 GPUs sat 88% busy, and the run finished at 3:50, before the 6:00 refresh.',
    after: L('speed', 'The level picker trains in under 4 hours now. I told Play the 6:00 refresh is safe.') },
  { id: 'train-5', title: 'Bring your own container', hook: 'The model trains on one workstation and nowhere else. If one machine made that AUC, can anyone make it again?', hookBy: 'quality', example: { goal: 'Train the level picker the same way on any machine, every night.', table: table('where the level picker can train today', ['machine', 'has the private library?', 'trains?'], [['an engineer\'s workstation', 'yes', 'yes'], ['a fresh cloud machine', 'no', 'no: the code cannot start without the library']], { plain: 'Each row is one machine. Only the workstation has the private library the code needs, so only it can train the model.' }) }, brief: 'Last time the level picker\'s nightly run got down to under 4 hours, safely ahead of the 6:00 refresh. Now Mirae has a different worry. The model trains on one engineer\'s workstation, and if only one machine can make it, nobody can check or repeat the result. Today you make it run the same way anywhere, every night.', symptom: 'Trains on one workstation only', idea: customTraining, peak: peaks['train-5'],
    reflect: 'Why did a custom container fit this model better than a prebuilt one? One line, in your own words.',
    proof: 'On night 1 the job began training at 0:02, and night 30 ran the same image and the same steps.',
    after: L('quality', 'The level picker trains from one image in Artifact Registry. Any night can be rerun and checked.') },
  { id: 'train-6', title: 'CPU, GPU or TPU', hook: 'The CPU quote is 30 hours a night at $3 an hour. That is $2,700 a month for a model nobody has seen work.', hookBy: 'cost', example: { goal: 'Pick the chips that train the level picker every night for the least money.', table: table('what the level picker learns, a few players', ['player', 'its 64 learned numbers'], [['P-1042', '0.12, 0.87, 0.33 and 61 more'], ['P-1043', '0.54, 0.09, 0.71 and 61 more'], ['P-1044', '0.26, 0.48, 0.95 and 61 more']], { plain: 'Training learns a list of 64 numbers for each player, and another for each level. With 3 million players, most of the work is multiplying these lists together.' }) }, brief: 'Last time you made the level picker trainable from one saved package, so any night can be rerun and checked. It has been running on 4 GPUs borrowed for the week, about 4 hours a night, but Oskar has now seen the quote for permanent machines, and on CPUs one run would take 30 hours. Today is about picking the chips that do the math, so that both the clock and the bill make sense.', symptom: '30 hours a run on CPUs', idea: accelerator, peak: peaks['train-6'],
    reflect: 'Why did a TPU suit this model better than CPUs or GPUs? One line, in your own words.',
    proof: '30 nights on a TPU slice cost $27 a run and $810 for the month, against a $2,700 quote for CPUs.',
    after: L('cost', 'The level picker costs $27 a night on a TPU slice. Play earns that back from 9 players who stay.') },
  { id: 'train-7', title: 'More workers is not free', hook: '16 hours on 1 GPU. Play\'s season starts Friday and the model retrains every night. I promised them Friday.', hookBy: 'speed', example: { goal: 'Pick which season challenge to show each player, with the model retrained every night.', table: table('season rows, 1 per player per day', ['player', 'season level', 'challenge shown', 'finished it?'], [['P-71304', 4, 'Sky Race', 'yes'], ['P-71305', 7, 'Lava Hunt', 'no'], ['P-71306', 2, 'Coin Rush', 'yes']], { label: 3, plain: 'Each row is one player on one day: where they are in the season, the challenge they were shown, and whether they finished it.' }) }, brief: 'Last time you picked a chip for the level picker, and each nightly run now costs $27. Now Tycho Play wants a second model, one for its season launch on Friday. It must retrain every night, and on 1 GPU a run takes 16 hours. Tobi, the product engineer, promised Play Friday, and 4 GPUs sit free tonight.', symptom: '16 hours on 1 GPU, 3 idle', idea: distributed, peak: peaks['train-7'],
    reflect: 'Why was data parallel the right split when the model fit on 1 GPU? One line, in your own words.',
    proof: 'With a full copy on each of 4 GPUs, a run took 4.4 hours instead of 16, inside the 5 hour limit.',
    after: L('speed', 'The season model trains on 4 GPUs in under 5 hours. The season opens Friday.') },
  { id: 'train-8', skip: ['clue'], title: 'Prompt, ground, then tune', hook: 'Asked: the support helper must sound like Play. Today it sounds like a bank.', hookBy: 'job', example: { goal: 'Make the support helper answer players in Play\'s own voice, with no refund promises.', table: table('past replies staff rated', ['player asked', 'helper replied', 'staff rating'], [['where are my coins?', 'We sincerely apologize for the inconvenience.', 'bad, sounds like a bank'], ['level 9 is too hard', 'Try the left door first. It is a shortcut.', 'good, sounds like Play']], { plain: 'Each row is one past reply and how staff rated it. Staff rated 3,000 good ones, like the second row.' }) }, brief: 'Last time you got the season model training in under 5 hours, and the season opens on Friday. Tycho Play has one more request, this time for its support team. The helper that answers player questions runs on Gemini, a large language model, but its replies sound like a bank instead of like Play. Today you work out how to give it Play\'s voice.', symptom: '1 reply in 5 sounds like a bank', idea: fineTune, peak: peaks['train-8'],
    reflect: 'Why did tuning fit this voice problem when grounding and a longer prompt did not? One line, in your own words.',
    proof: 'Over a launch weekend of 41,000 player questions, 1 reply in 60 was off style, down from 1 in 5.',
    after: L('job', 'Asked: Play\'s helper answers in Play\'s voice from a tuned adapter. Its facts still come from the help pages.') },
];

// ---------- Tycho's map: Play's models, parts dashed until their level is done ----------

function trainCloud(done: string[], launched: boolean): { title: string; sim: Sim }[] {
  const has = (id: string) => done.includes(id);
  // A part's exam name shows once its level is done; before that, plain words.
  const part = (id: string, level: string, label: string, built: string, before = label) =>
    n(id, has(level) ? label : before, has(level) ? built : 'not built', has(level) ? 'good' : undefined, !has(level));
  const on = (...ls: string[]) => ls.every(has);
  const edge = (from: string, to: string, ...ls: string[]) => e(from, to, on(...ls) ? 2 : 0, on(...ls) ? 'good' : 'idle');
  return [
    {
      title: 'Play level picker',
      sim: {
        nodes: [
          n('events', 'Play events', '900 M rows, BigQuery'),
          part('shards', 'train-4', 'TFRecord shards', 'read in parallel', 'Fast file reads'),
          part('job', 'train-5', 'Custom training job', 'own container'),
          part('tpu', 'train-6', 'TPU slice', '2.2 h a night', 'Faster chips'),
          part('tuned', 'train-3', 'Tuned settings', '40 trials'),
          part('model', 'train-2', 'Level picker', 'early stopping'),
        ],
        edges: [
          edge('events', 'shards', 'train-4'),
          edge('shards', 'job', 'train-4', 'train-5'),
          edge('tpu', 'job', 'train-5', 'train-6'),
          edge('tuned', 'job', 'train-3', 'train-5'),
          edge('job', 'model', 'train-2', 'train-5'),
        ],
        log: launched ? '3 million players get a fresh pick every morning.' : undefined,
      },
    },
    {
      title: 'Play churn, season and support',
      sim: {
        nodes: [
          n('players', 'Players', '3 M'),
          part('churn', 'train-1', 'Churn trees', 'BigQuery ML, weekly'),
          part('season', 'train-7', 'Season model', '4 GPUs, data parallel'),
          part('helper', 'train-8', 'Support helper', 'tuned adapter'),
        ],
        edges: [edge('players', 'churn', 'train-1'), edge('players', 'season', 'train-7'), edge('players', 'helper', 'train-8')],
      },
    },
  ];
}

export const train: Unit = {
  id: 'train',
  number: 3,
  title: 'Bigger models',
  subtitle: 'scaling prototypes',
  section: 'Section 3',
  course: 'Professional Machine Learning Engineer',
  levels,
  launch,
  changes,
  event,
  launchLine: 'A player who stays earns Play $3 a month. Build me a level picker that costs less than the players it keeps.',
  launchBy: 'cost',
  cloud: trainCloud,
};
