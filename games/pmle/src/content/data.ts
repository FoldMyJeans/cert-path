import type { ChangeOrder, Idea, LaunchSpec, Level, Mark, Picks, Sim, Tone, Unit, Verdict } from '../engine/types';
import { e, grid, n, only, sim, table, text, tile, tiles } from './kit';

// Unit 2 of the Machine Learning Engineer course: The data. Weeks 3 to 4 at Tycho Freight.
// The late parcel model from the tour, at scale. A notebook scores 99 percent; the model had read the delivery time.
// Every wrong option in an attempt is the right answer somewhere in this unit; every claim names a row in facts-data.ts.

// ---------- Shared numbers ----------
// Held back rows: 2,500 parcels from weeks after training, 8 in 100 late, so 200 late parcels.
// "Caught 78 of 100" means 156 of the 200 late parcels.

const HELD = '2,500 held back parcels, 200 of them late';
/** Caught against false alarms on the held back parcels. caught is out of 200. */
const lateGrid = (caught: number, alarms: number, title = HELD) =>
  grid(title, 'late', 'on time', [caught, 200 - caught, alarms, 2300 - alarms], [caught >= 150 ? 'good' : 'bad', caught >= 150 ? undefined : 'bad', alarms > 400 ? 'bad' : undefined, undefined]);
/** The pair this unit is about: the held back score against the live score, in late parcels caught of 100. */
const pair = (held: number, live: number, tone?: Tone, heldLabel = 'Held back rows') =>
  tiles(tile(heldLabel, `${held} of 100`), tile('Live, first week', `${live} of 100`, tone ?? (Math.abs(held - live) <= 3 ? 'good' : 'bad'), 'close to held back'));
const bill = (label: string, value: string, tone?: Tone, target?: string) => tiles(tile(label, value, tone, target));
const PARCEL = ['parcel', 'km', 'depot', 'pickup hour', 'hours in transit', 'late?'];

// ---------- Level 1: data leakage ----------

const leakage: Idea = {
  id: 'leakage',
  idea: 'Train only on what is known at the moment of prediction. A column filled in later hands the model the answer: the held back score soars and the live score does not.',
  runnerUp: 'Split by date, so the test rows come after the training rows',
  facts: ['B1', 'B2', 'B9'],
  part: 'A training table with only the columns known at the 8 am pickup',
  attempt: {
    key: 'leakage-a',
    setup: 'Freight\'s analysts built a late parcel model in a notebook. At the 8 am pickup it should say late or on time for each parcel, so dispatch can reroute. Every column came from the delivered parcels table. On held back rows it caught 99 of 100 late parcels. Its first live week: 58.',
    ask: 'What do you change?',
    before: only([
      table('delivered parcels table, used for training', PARCEL, [['P-1031', 42, 'North', 8, 31, 'yes'], ['P-1032', 12, 'River', 8, 9, 'no'], ['P-1033', 88, 'East', 9, 40, 'yes']], { label: 5 }),
      table('one parcel at the 8 am pickup', PARCEL, [['P-2210', 35, 'North', 8, 'not yet', '?']], { label: 5, cellTones: { '0,4': 'idle' } }),
      pair(99, 58)]),
    options: [
      { id: 'time-split', label: 'Split by date instead of at random, so the test rows come after the training rows',
        consequence: 'The test rows are later now, but hours in transit is still in every one of them. Held back: 98. Live: 58.',
        sim: only([pair(98, 58), table('what the model leans on', ['column', 'share of the decision'], [['hours in transit', '91%'], ['km', '4%'], ['depot', '3%']], { rowTones: ['bad', null, null] })]) },
      { id: 'drop-leak', label: 'Use only columns known at 8 am: drop hours in transit and delivery scan time',
        consequence: 'The held back score falls to 81. Live, the first week: 79. The model now leans on distance, depot and weather, which dispatch has at 8 am.',
        sim: sim([n('tbl', 'Parcels table', 'columns known at 8 am', 'good'), n('nb', 'Notebook model', 'retrained'), n('live', 'Dispatch, 8 am', 'warnings', 'good')],
          [e('tbl', 'nb', 2, 'good'), e('nb', 'live', 2, 'good')], 'Two numbers that agree.',
          [pair(81, 79), table('what the model leans on', ['column', 'share of the decision'], [['km', '34%'], ['weather at pickup', '29%'], ['depot', '22%']], { rowTones: ['good', null, null] })]) },
      { id: 'weights', label: 'Weight late parcels more, since only 8 in 100 are late',
        consequence: 'The model leans even harder on hours in transit. Held back: 99. Live: 57.',
        sim: only([pair(99, 57)]) },
    ],
    correct: 'drop-leak',
    runnerUp: 'time-split',
    why: 'Hours in transit exists only after delivery, so the model read the answer off it: data leakage. A time split makes the test fairer but keeps the column, so the held back score still lies. Use only what is known when the prediction is made, and the held back and live numbers agree.',
  },
  incidents: [
    { id: 'leakage-refund', from: 'quality', report: 'Market\'s returns model catches 99 of 100 returns on held back orders, 62 live. Its top column is refund_issued.',
      ask: 'What do you change?',
      before: only([table('returns training table', ['order', 'basket $', 'refund_issued', 'returned?'], [['O-77', 84, 'yes', 'yes'], ['O-78', 19, 'no', 'no']], { label: 3 }), text('column notes', [{ k: 'basket $', v: 'set at checkout' }, { k: 'refund_issued', v: 'set by finance at return check in' }]), pair(99, 62)]),
      options: [
        { id: 'drop-leak', label: 'Drop refund_issued and retrain', consequence: 'Held back 74, live 72. The model now learns from the basket, not from the refund.', sim: only([pair(74, 72)]) },
        { id: 'keep', label: 'Split by date, so test orders come after training orders', consequence: 'The test orders are later, but each still carries refund_issued. Held back 98, live 61: at checkout that column is always empty.', sim: only([pair(98, 61)]) },
        { id: 'weights', label: 'Weight returned orders more', consequence: 'Same leak, louder. Live: 60.', sim: only([pair(99, 60)]) },
      ],
      correct: 'drop-leak', why: 'A column filled in after the outcome is a leak: excellent held back scores, poor live ones. Drop what is not known at prediction time.' },
    { id: 'leakage-patient', from: 'risk', report: 'Care\'s no show model catches 95 of 100 held back. Each patient has ten visits, split at random across training and test. Live it catches 79.',
      ask: 'What do you change?',
      before: only([table('random split', ['patient', 'visit', 'set'], [['C-14', 3, 'training'], ['C-14', 4, 'test'], ['C-14', 5, 'training']])]),
      options: [
        { id: 'group-split', label: 'Split by patient, so no patient is in both sets', consequence: 'The test holds only patients the model never met. 81 of 100 caught, and it holds live.', sim: only([table('split by patient', ['patient', 'visits', 'set'], [['C-14', 10, 'training'], ['C-90', 8, 'test']], { rowTones: [null, 'good'] })]) },
        { id: 'drop-leak', label: 'Drop the patient id column from the training table', consequence: 'Age, address and clinic still single out each patient. Held back 93, live 80.', sim: only([pair(93, 80)]) },
        { id: 'weights', label: 'Weight the no shows more', consequence: 'The same patients sit on both sides. The test still flatters the model.', sim: only([pair(95, 79)]) },
      ],
      correct: 'group-split', why: 'The same patient on both sides of the split is the same data in two sets, which leaks. Put every row of one patient in one set only.' },
    { id: 'leakage-future', from: 'ops', report: 'feature avg_spend_year built from all of 2025, then used to train on March 2025 sessions. Play: held back 92, live 70.',
      ask: 'What do you change?',
      before: only([text('feature log', [{ k: 'avg_spend_year', v: 'mean of Jan to Dec 2025' }, { k: 'training rows', v: 'sessions from March 2025' }])]),
      options: [
        { id: 'past-only', label: 'Compute it from spend before each session', consequence: 'March rows see only January and February spend, as they would live. Held back 78, live 77.', sim: only([pair(78, 77)]) },
        { id: 'keep', label: 'Nothing: the 2025 spend is known for every player', consequence: 'It is known now. In March, April to December had not happened. Live stays at 70.', sim: only([pair(92, 70)]) },
        { id: 'time-split', label: 'Split by date', consequence: 'The test is later, but every row still carries a year average that saw the future.', sim: only([pair(90, 70)]) },
      ],
      correct: 'past-only', why: 'An average over the whole year hands March rows money spent in December. A feature must use only what was known at the row\'s own moment.' },
    { id: 'leakage-skew', from: 'quality', report: 'Freight\'s depot delay feature: a 10 day average in training, a one month average at serving. Held back 84, live 71. Both paths call it depot_delay.',
      ask: 'What do you change?',
      before: only([table('depot North, 3 March', ['path', 'avg delay, hours'], [['training', 6.1], ['serving', 3.4]])]),
      options: [
        { id: 'same-def', label: 'Serve the 10 day average used in training', consequence: 'Both paths now say 6.1 for depot North. Live 83.', sim: only([table('depot North, 3 March', ['path', 'avg delay, hours'], [['training', 6.1], ['serving', 6.1]], { rowTones: [null, 'good'] })]) },
        { id: 'drop-leak', label: 'Drop the depot delay feature from the model', consequence: 'The gap closes because the signal is gone. Live 74.', sim: only([pair(76, 74, 'warn')]) },
        { id: 'retrain', label: 'Retrain on the last four weeks of parcels', consequence: 'A fresh model meets the same one month average at serving. Live 72.', sim: only([pair(85, 72)]) },
      ],
      correct: 'same-def', why: 'Training-serving skew: the feature is made one way in training and another at serving, so the model meets numbers it never learned from. One definition for both paths.' },
    { id: 'leakage-promise', from: 'job', report: 'Asked: keep or drop promised_date in the late model? Freight sets it at checkout, two days before pickup. It looks like an answer column.',
      ask: 'What happens to promised_date?',
      before: only([table('one parcel at the 8 am pickup', ['parcel', 'promised_date', 'hours in transit', 'late?'], [['P-2210', 'Thu', 'not yet', '?']], { label: 3, cellTones: { '0,2': 'idle' } })]),
      options: [
        { id: 'drop-leak', label: 'Drop it as a likely leak', consequence: 'The model loses the strongest honest column. Held back 74, live 73.', sim: only([pair(74, 73, 'warn')]) },
        { id: 'keep', label: 'Keep it as a feature', consequence: 'Held back 81, live 80. The column is filled in before the prediction, every time.', sim: only([pair(81, 80)]) },
        { id: 'time-split', label: 'Keep it and add a time split', consequence: 'Fine, and the split was not the question. The column itself is honest.', sim: only([pair(81, 80)]) },
      ],
      correct: 'keep', why: 'The test is timing, not the name. promised_date exists before the 8 am prediction, so it is a fair feature. Hours in transit does not, so it leaks.' },
    { id: 'leakage-two', from: 'quality', report: 'Care\'s no show model predicts at booking time, so the clinic can call patients likely to miss. It catches 96 of 100 no shows on held back visits and 64 live. Each patient has about ten visits, and the visits were split at random. The column notes and a few split rows are below.',
      ask: 'Which two changes do you make?',
      before: only([text('column notes', [{ k: 'clinic, hour, distance', v: 'set at booking' }, { k: 'checkin_minutes', v: 'set by reception when the patient arrives' }]),
        table('random split', ['patient', 'visit', 'set'], [['C-14', 3, 'training'], ['C-14', 4, 'test'], ['C-14', 5, 'training']]), pair(96, 64)]),
      options: [
        { id: 'time-split', label: 'Split by date: older visits train, the latest month tests', consequence: 'The test is later, but the same patients sit on both sides and every row still carries checkin_minutes. Held back 95, live 64.', sim: only([pair(95, 64)]) },
        { id: 'drop-leak', label: 'Drop checkin_minutes and retrain', consequence: 'The model stops reading the arrival. Live rises to 79, but held back says 88: the test still holds visits of patients it trained on, so it still flatters.', sim: only([pair(88, 79)]) },
        { id: 'weights', label: 'Weight the no shows more in training', consequence: 'The same leak and the same patients on both sides, louder. Held back 97, live 63.', sim: only([pair(97, 63)]) },
        { id: 'group-split', label: 'Split by patient, so no patient is in both sets', consequence: 'The test now meets only strangers, yet each row still carries checkin_minutes. Held back 94, live 65.', sim: only([pair(94, 65)]) },
      ],
      correct: 'drop-leak', also: 'group-split', why: 'Two leaks. A column filled in after the booking hands the model the answer: drop it. The same patient on both sides of a split lets the test recognize people: split by patient. Fix both and held back says 80, live 79.' },
  ],
  clue: {
    scenario: 'Freight wants a late warning [[when]]. The table holds [[transit]], [[km]] and [[years]]. The notebook scores [[ninety]].',
    phrases: [
      { id: 'when', text: 'at the 8 am pickup', owner: 'job', why: 'Only columns known at 8 am may go in.' },
      { id: 'transit', text: 'hours in transit', owner: 'quality', why: 'Known only after delivery: a leak.' },
      { id: 'ninety', text: '99 of 100 caught', owner: 'quality', why: 'Nothing honest scores 99. Look for a column that knew the answer.' },
      { id: 'km', text: 'distance in km', owner: null, why: 'Known at pickup: a fair feature.' },
      { id: 'years', text: 'three years of parcels', owner: null, why: 'More rows do not fix a column from the future.' },
    ],
    verdict: 'Train only on columns known at the 8 am pickup. Hours in transit goes.',
  },
};

// ---------- Level 2: split by time ----------

const timeSplit: Idea = {
  id: 'time-split',
  idea: 'When the pattern moves over time, split by time: train on the past, pick settings on the next weeks, test on the weeks after. Rare outcomes get class weights or upsampling, in training only.',
  runnerUp: 'Weight late parcels more',
  facts: ['B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B2', 'B29'],
  part: 'A time split: January to August trains, September picks settings, October tests',
  attempt: {
    key: 'time-split-a',
    setup: 'The leak is gone. Mirae\'s notebook picks held back rows at random from January to October: 84 of 100 late parcels caught. Live in November: 71. Freight opened two depots in July, and its storms last for days.',
    ask: 'How should the rows be split?',
    before: only([
      table('random split, a few rows', ['parcel', 'date', 'depot', 'weather', 'set'], [['P-4410', 'Tue 14 Mar', 'North', 'storm', 'training'], ['P-4411', 'Tue 14 Mar', 'North', 'storm', 'held back'], ['P-9020', 'Mon 3 Jul', 'Harbor (new)', 'clear', 'training'], ['P-9021', 'Mon 3 Jul', 'Harbor (new)', 'clear', 'held back']]),
      pair(84, 71)]),
    options: [
      { id: 'time-split', label: 'Split by date: January to August trains, September tunes, October tests',
        consequence: 'September is the validation rows, used to choose settings. October is the test, opened once. October says 79. Live in November: 78.',
        sim: only([table('split by date', ['months', 'set', 'used for'], [['Jan to Aug', 'training', 'learning'], ['Sep', 'validation rows', 'choosing settings'], ['Oct', 'test', 'one final score']], { rowTones: [null, null, 'good'] }), pair(79, 78, undefined, 'October, held back')]) },
      { id: 'weights', label: 'Weight late parcels more: only 8 in 100 are late',
        consequence: 'Caught rises to 88 on the random rows and 73 live. The gap between the two numbers stays.',
        sim: only([pair(88, 73)]) },
      { id: 'drop-leak', label: 'Drop the weather column too: storms make the held back score look too good',
        consequence: 'A real signal is gone and the random split still mixes the weeks. Held back 76, live 64.',
        sim: only([pair(76, 64)]) },
    ],
    correct: 'time-split',
    runnerUp: 'weights',
    why: 'The gap is between held back and live, so the test was not like the future. A time split trains on the past and tests on later weeks, the way the model will be used. Class weights help catch a rare outcome but cannot close a gap the split created.',
  },
  incidents: [
    { id: 'time-split-fraud', from: 'cost', report: 'Bank\'s fraud model is right 99.9 percent of the time. 1 swipe in 1,000 is fraud. Held back, it caught 0 of 100 frauds. $400 each.',
      ask: 'What do you change?',
      before: only([grid('100,000 held back swipes', 'fraud', 'genuine', [0, 100, 0, 99900], ['bad', 'bad', undefined, undefined])]),
      options: [
        { id: 'weights', label: 'Weight the rare class up, or upsample it in training', consequence: 'Each fraud now counts like a thousand genuine swipes. Caught 81 of 100, at 1 false alarm in 200.', sim: only([grid('100,000 held back swipes', 'fraud', 'genuine', [81, 19, 500, 99400], ['good', undefined, undefined, undefined])]) },
        { id: 'more-rows', label: 'Add a second year of swipes to the training rows', consequence: 'Twice the rows, the same 1 in 1,000. Caught 2 of 100.', sim: only([bill('Frauds caught', '2 of 100', 'bad')]) },
        { id: 'time-split', label: 'Split by date: older swipes train, the newest month tests', consequence: 'An honest test of a model that still says genuine every time.', sim: only([bill('Frauds caught', '0 of 100', 'bad')]) },
      ],
      correct: 'weights', why: 'With 1 in 1,000, saying never is 99.9 percent right. Class weights make each rare row count more; upsampling repeats rare rows in training. The held back rows stay as they are.' },
    { id: 'time-split-player', from: 'quality', report: 'Play\'s churn model catches 90 of 100 quitters held back, 74 live. Each player has 200 sessions, split at random by session.',
      ask: 'What do you change?',
      before: only([table('random split by session', ['player', 'session', 'set'], [['PL-7', 12, 'training'], ['PL-7', 13, 'held back']])]),
      options: [
        { id: 'group-split', label: 'Group by player: no player in both sets', consequence: 'The test meets only strangers, as live does. Held back 77, live 76.', sim: only([pair(77, 76)]) },
        { id: 'time-split', label: 'Split by date: older weeks train, later weeks test', consequence: 'Better, but the same players still sit on both sides of the date. Held back 85.', sim: only([pair(85, 74)]) },
        { id: 'weights', label: 'Weight churned players more', consequence: 'The test still knows the players. Live 74.', sim: only([pair(90, 74)]) },
      ],
      correct: 'group-split', why: 'Rows from one player belong in one split only. Here the shift is between players, not between weeks, so the group decides the split.' },
    { id: 'time-split-seq', from: 'ops', report: 'market.returns model, DATA_SPLIT_METHOD AUTO_SPLIT. Rows span two years; returns doubled after a policy change in month 18.',
      ask: 'What split does the CREATE MODEL need?',
      before: only([text('CREATE MODEL options', [{ k: 'DATA_SPLIT_METHOD', v: 'AUTO_SPLIT (default)' }, { k: 'rows', v: 'two years, order_date' }])]),
      options: [
        { id: 'random', label: 'DATA_SPLIT_METHOD = \'RANDOM\', DATA_SPLIT_EVAL_FRACTION = 0.2', consequence: 'Shuffled rows. Months after the policy change land in training and test alike.', sim: only([pair(83, 70)]) },
        { id: 'time-split', label: 'DATA_SPLIT_METHOD = \'SEQ\', DATA_SPLIT_COL = \'order_date\'', consequence: 'Earlier orders train, the latest evaluate. The score says how the model does on the months to come.', sim: only([text('CREATE MODEL options', [{ k: 'DATA_SPLIT_METHOD', v: 'SEQ', tone: 'good' }, { k: 'DATA_SPLIT_COL', v: 'order_date, not a feature', tone: 'good' }]), pair(76, 75)]) },
        { id: 'weights', label: 'AUTO_CLASS_WEIGHTS = TRUE, DATA_SPLIT_METHOD = \'AUTO_SPLIT\'', consequence: 'Returns count more. The split still decides nothing about time.', sim: only([pair(85, 71)]) },
      ],
      correct: 'time-split', why: 'SEQ sorts by the split column and puts the earlier rows in training. The split column is kept out of the features.' },
    { id: 'time-split-peek', from: 'quality', report: 'I picked the best of 30 settings by their test score: 83. Next month live: 76. Freight has two million rows. Each run costs $40, and the tuning budget is $1,500.',
      ask: 'What do you change?',
      before: only([table('30 runs', ['setting', 'test score'], [['depth 4', 79], ['depth 9', 83], ['depth 12', 81]], { rowTones: [null, 'warn', null] })]),
      options: [
        { id: 'three-sets', label: 'Validation rows; the test is opened once, at the end', consequence: 'Validation picks depth 6. The untouched test says 77. Live: 76.', sim: only([pair(77, 76, undefined, 'Test, opened once')]) },
        { id: 'more-rows', label: 'A bigger test set, so one lucky score matters less', consequence: 'Thirty looks at a bigger test still fit the settings to it. 82, then 75 live.', sim: only([pair(82, 75)]) },
        { id: 'kfold', label: '5 fold cross validation, picking by the mean fold score', consequence: 'A fair pick, at five times the training: 150 runs instead of 30. On two million rows one validation set picks the same depth, and the test still has to stay unopened.', sim: only([bill('Tuning bill', '$6,000', 'bad', '$1,500')]) },
      ],
      correct: 'three-sets', why: 'Choosing among 30 runs by their test score fits the settings to the test rows. Validation rows do the choosing; the test gives one final, honest number.' },
    { id: 'time-split-photos', from: 'job', report: 'Asked: split 4,000 skin photos for Care. One photo per patient, same camera, taken over two years, from three clinics.',
      ask: 'How are the photos split?',
      before: only([tiles(tile('Photos', '4,000'), tile('Per patient', '1'), tile('Change over time', 'none'))]),
      options: [
        { id: 'time-split', label: 'Split by date, as for parcels', consequence: 'It works, but the newest season holds all the test photos for no reason. Rare cases in winter never reach training.', sim: only([bill('Rare cases in training', '6', 'warn', '100 or more')]) },
        { id: 'random', label: 'A random split, 80, 10 and 10', consequence: 'Each patient appears once, so no patient sits on two sides. Every set gets its share of rare cases.', sim: only([table('random split', ['set', 'photos'], [['training', '3,200'], ['validation', '400'], ['test', '400']], { rowTones: [null, null, 'good'] })]) },
        { id: 'group-split', label: 'Split by clinic', consequence: 'Three clinics, three sets: the test is one clinic\'s patients only, and its rare cases never reach training.', sim: only([bill('Rare cases in training', '40', 'warn', '100 or more')]) },
      ],
      correct: 'random', why: 'A time split is for patterns that move over time. With one photo per patient and nothing shifting, a random split is honest, and it is AutoML\'s default: 80, 10 and 10.' },
    { id: 'time-split-folds', from: 'quality', report: 'Care has 400 labeled patients from one study, all seen in the same month. Three random splits scored their 40 test patients 0.71, 0.88 and 0.79.',
      ask: 'How should the model be judged?',
      before: only([table('one random split, three seeds', ['seed', 'test patients', 'score'], [[1, 40, 0.71], [2, 40, 0.88], [3, 40, 0.79]], { rowTones: ['warn', 'warn', 'warn'] })]),
      options: [
        { id: 'random', label: 'Keep one random split and pick the best seed', consequence: 'Seed 2 says 0.88. That is the luck of 40 patients. On the next 400 the model scores 0.79.', sim: only([tiles(tile('Reported', '0.88', 'warn'), tile('Next 400 patients', '0.79', 'bad'))]) },
        { id: 'kfold', label: '5 fold cross validation over all 400 rows', consequence: 'Five folds of 80. Each trains on four and is tested on the fifth, so every patient is tested once. Folds score 0.77 to 0.82; the mean is 0.80.', sim: only([table('5 folds', ['fold', 'score'], [[1, 0.81], [2, 0.77], [3, 0.80], [4, 0.82], [5, 0.79]]), bill('Mean of the folds', '0.80', 'good')]) },
        { id: 'time-split', label: 'Split by date, as for the parcels', consequence: 'All 400 were seen in one month. The last week holds 90 patients and 4 positives.', sim: only([bill('Positives in the test', '4', 'bad')]) },
      ],
      correct: 'kfold', why: 'With few rows, one test set of 40 is mostly luck. Cross validation trains k times and tests each fold once, so every row is used and the score steadies. Rows that change over time still need a time split.' },
  ],
  clue: {
    scenario: 'Freight\'s parcels [[depots]], and [[storms]]. The model [[use]]. Mirae has [[rows]], and [[rare]].',
    phrases: [
      { id: 'depots', text: 'changed when two depots opened in July', owner: 'quality', why: 'The pattern moves over time, so a random split hides it.' },
      { id: 'use', text: 'will score next month\'s parcels', owner: 'job', why: 'The test should look like next month: the latest weeks.' },
      { id: 'storms', text: 'storms last for days', owner: 'quality', why: 'Neighboring days look alike, so a random split puts one storm on both sides.' },
      { id: 'rows', text: 'two million rows', owner: null, why: 'How many rows does not pick how to split them.' },
      { id: 'rare', text: '8 in 100 are late', owner: null, why: 'A reason for class weights, not for the split.' },
    ],
    verdict: 'Split by date: train on the past, choose settings on September, test once on October.',
  },
};

// ---------- Level 3: the right tool for the scale ----------

const prepTool: Idea = {
  id: 'prep-tool',
  idea: 'Prepare data where it lives and with the tool its shape asks for: SQL for tables in BigQuery, Dataflow for streams or work SQL cannot say, Spark for Spark code you already have, pandas for a sample that fits in memory.',
  runnerUp: 'A Dataflow pipeline that reads the scan log',
  facts: ['B10', 'B11', 'B12', 'B13', 'B14', 'B15', 'B16', 'B30', 'B31'],
  part: 'Parcel features built in BigQuery SQL, every night',
  attempt: {
    setup: 'The model needs features from the scan log: scans per depot, hours between scans, missed scans. The log is 6 TB in BigQuery and grows 200 GB a month. Mirae\'s notebook reads it into memory and dies at row 41 million.',
    ask: 'Where do the features get computed?',
    before: only([
      text('notebook log', [{ v: 'df = client.query(scan_log).to_dataframe()' }, { v: 'rows read: 41,000,000 of 9,800,000,000' }, { v: 'MemoryError: kernel restarted', tone: 'bad' }]),
      tiles(tile('Scan log', '6 TB'), tile('Notebook memory', '52 GB', 'bad'), tile('Features needed', 'every night'))]),
    options: [
      { id: 'dataflow', label: 'A Dataflow pipeline that reads the log and writes a features table',
        consequence: 'It works, after a week of writing an Apache Beam pipeline for what is a GROUP BY. Its workers read the table out of BigQuery and write it back in.',
        sim: only([tiles(tile('Days to build', '6', 'warn'), tile('Code to maintain', '420 lines', 'warn'), tile('Nightly bill', '$31', 'warn'))]) },
      { id: 'bq-sql', label: 'SQL in BigQuery: group scans by parcel into a nightly features table',
        consequence: 'The 6 TB is read where it sits in 4 minutes. The notebook then reads a 2 million row features table: 300 MB, which fits.',
        sim: sim([n('log', 'Scan log', '6 TB, BigQuery'), n('sql', 'Scheduled SQL', 'GROUP BY parcel', 'good'), n('feat', 'Features table', '2M rows, 300 MB', 'good'), n('nb', 'Notebook', 'reads features', 'good')],
          [e('log', 'sql', 3, 'good'), e('sql', 'feat', 2, 'good'), e('feat', 'nb', 1, 'good')], 'The heavy work runs where the data lives.',
          [tiles(tile('Days to build', '1', 'good'), tile('Run time', '4 min', 'good'), tile('Nightly bill', '$13', 'good'))]) },
      { id: 'pandas', label: 'A bigger notebook machine with 1 TB of memory, then pandas as before',
        consequence: '6 TB still does not fit in 1 TB. The machine bills $40 an hour while it tries, and the log grows every month.',
        sim: only([text('notebook log', [{ v: 'rows read: 790,000,000' }, { v: 'MemoryError: kernel restarted', tone: 'bad' }]), bill('Machine', '$40 an hour', 'bad')]) },
    ],
    correct: 'bq-sql',
    runnerUp: 'dataflow',
    why: 'The scan log is a table already in BigQuery, and the features are grouping and counting: SQL does that where the data sits, with nothing to move. Dataflow is the tool for streams or for work SQL cannot express. Pandas is for a sample that fits in memory.',
  },
  incidents: [
    { id: 'prep-tool-stream', from: 'job', report: 'Asked: each van sends its position every 10 seconds. Dispatch wants minutes behind plan per parcel, as a feature, fresh within one minute.',
      ask: 'What computes minutes behind plan?',
      before: only([tiles(tile('Vans', '3,000'), tile('Pings', 'every 10 s'), tile('Fresh within', '1 minute'))]),
      options: [
        { id: 'bq-sql', label: 'A scheduled SQL query in BigQuery every night', consequence: 'Tonight\'s number for a van that is late now. Dispatch sees it tomorrow.', sim: only([bill('Feature age', 'up to 24 hours', 'bad', 'under 1 minute')]) },
        { id: 'dataflow', label: 'Streaming Dataflow: compute per parcel as pings arrive', consequence: 'Every ping updates its parcels within seconds. Workers scale with the morning rush.', sim: sim([n('van', 'Vans', 'a ping every 10 s'), n('df', 'Dataflow, streaming', 'per parcel', 'good'), n('out', 'Features', '40 s old', 'good')], [e('van', 'df', 4, 'good'), e('df', 'out', 3, 'good')]) },
        { id: 'pandas', label: 'A notebook on a schedule that polls the pings every minute', consequence: 'One kernel, 18,000 pings a minute, no restart when it dies at 3 am.', sim: only([bill('Restarts', 'by hand', 'bad')]) },
      ],
      correct: 'dataflow', why: 'A stream that must turn into features within a minute is Dataflow\'s job: unified stream and batch processing that autoscales its workers.' },
    { id: 'prep-tool-spark', from: 'speed', report: 'Play builds features in 300 PySpark jobs on an old Hadoop cluster. The cluster goes dark in March. I promised no rewrite.',
      ask: 'Where do the 300 jobs run?',
      before: only([tiles(tile('PySpark jobs', '300'), tile('Cluster off', 'March'), tile('Rewrites allowed', '0'))]),
      options: [
        { id: 'dataflow', label: 'Rewrite them as Apache Beam pipelines on Dataflow', consequence: '300 rewrites. March is gone by job 40.', sim: only([bill('Jobs rewritten by March', '40 of 300', 'bad')]) },
        { id: 'spark', label: 'Managed Service for Apache Spark (formerly Dataproc)', consequence: 'The jobs run as written. The old cluster is switched off in February.', sim: only([bill('Jobs moved unchanged', '300 of 300', 'good')]) },
        { id: 'bq-sql', label: 'Translate them to BigQuery SQL and schedule the queries', consequence: 'Some fit SQL, most need a person for a week each.', sim: only([bill('Jobs translated by March', '25 of 300', 'bad')]) },
      ],
      correct: 'spark', why: 'Existing Spark code moves to Managed Service for Apache Spark, which runs Spark on clusters or as serverless batch. Keeping the code is the deciding fact.' },
    { id: 'prep-tool-sample', from: 'quality', report: 'I want to plot distance against lateness on a sample of 50,000 parcels from BigQuery this afternoon. 40 MB.',
      ask: 'How does Mirae look at the sample?',
      before: only([tiles(tile('Rows', '50,000'), tile('Size', '40 MB'), tile('Needed', 'this afternoon'))]),
      options: [
        { id: 'pandas', label: 'A %%bigquery cell into a pandas DataFrame', consequence: 'One cell, 40 MB in memory, a plot in two minutes.', sim: only([text('notebook', [{ v: '%%bigquery parcels' }, { v: 'SELECT km, late FROM freight.parcels TABLESAMPLE ...' }, { v: '50,000 rows, 40 MB', tone: 'good' }])]) },
        { id: 'dataflow', label: 'A Dataflow job that writes the sample to a CSV', consequence: 'A pipeline to look at a sample that fits in a laptop.', sim: only([bill('Time to first plot', '2 days', 'bad')]) },
        { id: 'spark', label: 'A Spark cluster', consequence: 'A cluster starts to read 40 MB.', sim: only([bill('Time to first plot', '3 hours', 'warn')]) },
      ],
      correct: 'pandas', why: 'A sample that fits in memory is pandas work. The %%bigquery cell magic runs a query and returns a pandas DataFrame.' },
    { id: 'prep-tool-df', from: 'cost', report: 'Bank has a pandas script of 40 transforms. It must now run on 3 TB in BigQuery. The team writes Python, not SQL. A rewrite costs $18,000.',
      ask: 'How does the script reach 3 TB?',
      before: only([tiles(tile('Transforms', '40, pandas'), tile('Data', '3 TB, BigQuery'), tile('Rewrite quote', '$18,000'))]),
      options: [
        { id: 'pandas', label: 'pandas as before, on the biggest notebook machine', consequence: '3 TB does not fit. The job dies at 9 percent.', sim: only([bill('Finished', '9%', 'bad')]) },
        { id: 'bq-df', label: 'BigQuery DataFrames: the same pandas style code', consequence: 'Small import changes. The 3 TB never leaves BigQuery.', sim: only([text('script', [{ v: 'import bigframes.pandas as bpd', tone: 'good' }, { v: '40 transforms run in BigQuery', tone: 'good' }])]) },
        { id: 'bq-sql', label: 'Rewrite the 40 transforms in SQL', consequence: 'It works, for $18,000 and a language the team does not write.', sim: only([bill('Rewrite', '$18,000', 'bad')]) },
      ],
      correct: 'bq-df', why: 'The usual answer for data in BigQuery is SQL. Here the code is pandas and the team writes Python, so BigQuery DataFrames runs pandas style code as SQL in BigQuery, at terabyte scale.' },
    { id: 'prep-tool-photos', from: 'ops', report: 'market-returns-photos: 200,000 JPEGs on a shared drive, labels in a spreadsheet. AutoML image training wants an import file.',
      ask: 'Where do the photos and labels go?',
      before: only([tiles(tile('Photos', '200,000'), tile('Labels', 'a spreadsheet'), tile('Label kinds', '6'))]),
      options: [
        { id: 'gcs-csv', label: 'Cloud Storage, with a CSV of paths and labels', consequence: 'AutoML reads each gs:// path and its label. About 33,000 photos per label, far over the 1,000 suggested.', sim: only([table('import.csv', ['path', 'label'], [['gs://tycho-market-returns/p1.jpg', 'torn seam'], ['gs://tycho-market-returns/p2.jpg', 'wrong size']], { label: 1 })]) },
        { id: 'bq-sql', label: 'Load the JPEGs into a BigQuery table with the labels', consequence: 'Images are not rows. AutoML image training does not read them from there.', sim: only([bill('Training started', 'no', 'bad')]) },
        { id: 'pandas', label: 'Read all 200,000 into a notebook first', consequence: 'Memory fills at photo 30,000, and nothing needed it.', sim: only([bill('Kernel', 'restarted', 'bad')]) },
      ],
      correct: 'gcs-csv', why: 'Unstructured data lives in Cloud Storage. Image training reads a CSV or JSON Lines import file listing each file\'s path and label.' },
    { id: 'prep-tool-tft', from: 'quality', report: 'Freight\'s TensorFlow model needs each feature scaled with means and spreads over 9.8 billion scan rows, 6 TB, and a vocabulary of 400,000 depot codes. Serving must match.',
      ask: 'What computes the transform?',
      before: only([tiles(tile('Scan rows', '9.8 billion'), tile('Depot codes', '400,000'), tile('Used by', 'training and serving'))]),
      options: [
        { id: 'pandas', label: 'pandas on a 1 percent sample, in the notebook', consequence: 'It fits in memory. 38,000 rare depot codes never appear in the sample, and at serving they all read as unknown.', sim: only([bill('Depot codes unknown at serving', '38,000', 'bad')]) },
        { id: 'tft', label: 'tf.Transform on Dataflow, through MLTransform', consequence: 'Dataflow passes over all 6 TB, computes the means and the depot vocabulary, and saves them as artifacts. Serving reads the same artifacts.', sim: only([text('MLTransform', [{ k: 'write mode, training', v: 'means and vocabulary saved to Cloud Storage', tone: 'good' }, { k: 'read mode, serving', v: 'the same files applied', tone: 'good' }])]) },
        { id: 'spark', label: 'A Spark job for the statistics, serving coded by hand', consequence: 'The numbers are right. The serving team codes the same steps again in Java: two versions of each step, drifting apart.', sim: only([bill('Copies of each step', '2', 'bad')]) },
      ],
      correct: 'tft', why: 'Statistics over a whole dataset need a full pass. tf.Transform runs it on Dataflow at any size and saves the results, so serving applies exactly what training computed. A sample misses rare values; hand copies drift.' },
  ],
  clue: {
    scenario: 'Freight\'s [[scans]] sit [[inbq]] and [[grows]]. Features are needed [[nightly]]. The team [[python]].',
    phrases: [
      { id: 'scans', text: '6 TB of scans', owner: 'job', alt: 'cost', why: 'Far more than any notebook\'s memory: no pandas.' },
      { id: 'inbq', text: 'in BigQuery', owner: 'cost', alt: 'job', why: 'Compute where it lives: SQL, no data moved.' },
      { id: 'nightly', text: 'once a night', owner: 'speed', alt: 'job', why: 'No stream, so no streaming pipeline.' },
      { id: 'grows', text: 'grows 200 GB a month', owner: null, why: 'BigQuery handles the growth; it does not change the tool.' },
      { id: 'python', text: 'likes Python', owner: null, why: 'A taste, not a constraint. The grouping is plain SQL.' },
    ],
    verdict: 'SQL in BigQuery, scheduled nightly: features made where the scans live.',
  },
};

// ---------- Level 4: people in the data ----------

const DRIVERS = ['parcel', 'driver name', 'driver phone', 'driver id', 'km', 'late?'];
const pii: Idea = {
  id: 'pii',
  idea: 'Find the personal data, drop what the model does not need, and de-identify what it does: a token that still joins, a band instead of an exact value. Access rules protect a table; they do not take people out of it.',
  runnerUp: 'Policy tags, so only Freight HR reads names and phones',
  facts: ['B17', 'B18', 'B19'],
  part: 'De-identified training data: no names, no phones, driver id as a token',
  attempt: {
    setup: 'The training table has driver name, driver phone, and driver id, which links each parcel to shift records. Recipient names too. Six analysts and an agency contractor will work in it. The model needs driver id to join shifts. It never needs a name.',
    ask: 'What do you change?',
    before: only([table('training table, today', DRIVERS, [['P-1031', 'Dana Ruiz', '+1 555 0141', 'D-2207', 42, 'yes'], ['P-1032', 'Sam Okafor', '+1 555 0177', 'D-1180', 12, 'no']], { label: 5 }),
      tiles(tile('People who can read it', '7'), tile('Agency contractors', '1'))]),
    options: [
      { id: 'col-access', label: 'Policy tags on name and phone, so only Freight HR can read those columns',
        consequence: 'The contractor\'s SELECT * now fails, naming the two columns. The names and phones still sit in the training table, one export away from a notebook.',
        sim: only([text('contractor query', [{ v: 'SELECT * FROM freight.training' }, { v: 'Access denied: driver_name, driver_phone need Fine-Grained Reader', tone: 'warn' }]), bill('Names in the training table', '41,000', 'bad')]) },
      { id: 'sdp-deid', label: 'Sensitive Data Protection: drop names and phones, tokenize driver id',
        consequence: 'The model keeps every column it used: 81 of 100 caught, as before. No name or phone is left, and shifts still join on the token.',
        sim: sim([n('raw', 'Raw parcels', 'names, phones'), n('sdp', 'Sensitive Data Protection', 'drop, tokenize', 'good'), n('tr', 'Training table', 'no names', 'good'), n('sh', 'Shift records', 'joined on token', 'good')],
          [e('raw', 'sdp', 2), e('sdp', 'tr', 2, 'good'), e('sh', 'tr', 1, 'good', 'token')], undefined,
          [table('training table, de-identified', ['parcel', 'driver token', 'km', 'late?'], [['P-1031', 'TK-9f2a', 42, 'yes'], ['P-1032', 'TK-41c7', 12, 'no']], { label: 3, cellTones: { '0,1': 'good', '1,1': 'good' } }), pair(81, 80, undefined, 'Held back, de-identified')]) },
      { id: 'cmek', label: 'Encrypt the table with keys Freight controls (CMEK)',
        consequence: 'The disk is encrypted with Freight\'s key. Everyone who may read the table still reads every driver\'s phone number.',
        sim: only([bill('Names readable by the team', '41,000', 'bad')]) },
    ],
    correct: 'sdp-deid',
    runnerUp: 'col-access',
    why: 'The model needs a driver to join on, not a driver\'s name. De-identify the table and the people go while the signal stays, so a later copy or export carries nobody. Policy tags only decide who reads a column that is still there.',
  },
  incidents: [
    { id: 'pii-discover', from: 'risk', report: 'Kepler wants to train on 400 BigQuery tables across Tycho. Nobody has a list of which ones hold phone numbers or card numbers, and Yara wants one before anything is copied.',
      ask: 'What do you use?',
      before: only([tiles(tile('Tables', '400'), tile('Known to hold personal data', '?'))]),
      options: [
        { id: 'sdp-discover', label: 'Sensitive Data Protection discovery', consequence: 'Profiles come back by table and column: 37 tables hold phone numbers, 4 hold card numbers.', sim: only([table('discovery profiles', ['table', 'found'], [['care.visits', 'phone, birth date'], ['bank.swipes', 'card number']], { rowTones: ['warn', 'bad'] })]) },
        { id: 'col-access', label: 'Policy tags on the columns we think are personal', consequence: 'Tags protect the columns someone guessed. The 33 they did not guess stay open.', sim: only([bill('Tables checked', 'the ones we guessed', 'bad')]) },
        { id: 'cmek', label: 'Encrypt all 400 tables with Tycho\'s keys', consequence: 'Encrypted, and still nobody knows what is in them.', sim: only([bill('Tables understood', '0 of 400', 'bad')]) },
      ],
      correct: 'sdp-discover', why: 'Discovery profiles data across a project, folder or organization and reports where sensitive data sits. You cannot protect what you have not found.' },
    { id: 'pii-tags', from: 'job', report: 'Asked: one loan table for two teams. Analysts may read income bands. Only the credit team may read exact salary. Both models need the same rows.',
      ask: 'How does one table serve both teams?',
      before: only([table('loans', ['applicant', 'income band', 'salary'], [['A-1', '60 to 80k', '$71,400']])]),
      options: [
        { id: 'sdp-deid', label: 'Mask salary for everyone with Sensitive Data Protection', consequence: 'The credit team\'s model loses the exact salary it is allowed to use.', sim: only([bill('Credit model', 'loses salary', 'bad')]) },
        { id: 'col-access', label: 'A policy tag on salary for the credit team', consequence: 'Analysts query bands; the credit team reads salary. One table, two views of it.', sim: only([text('analyst query', [{ v: 'SELECT * EXCEPT (salary) FROM bank.loans', tone: 'good' }])]) },
        { id: 'copy', label: 'Two copies of the table, one without salary', consequence: 'Two tables drift apart in a month.', sim: only([bill('Copies to keep in step', '2', 'warn')]) },
      ],
      correct: 'col-access', why: 'Here someone may see the value, so it stays. Column-level access with a policy tag lets the credit team read salary and nobody else.' },
    { id: 'pii-reverse', from: 'risk', report: 'Care\'s model flags patients for a nurse callback. The training table must hide patient ids. The nurse then calls the real patient behind each flag.',
      ask: 'How is the patient id de-identified?',
      before: only([table('flagged', ['patient token', 'risk'], [['TK-77ab', 'high']])]),
      options: [
        { id: 'hash', label: 'A keyed cryptographic hash, as for joins', consequence: 'The token joins, and it cannot be reversed. The nurse has a flag and no patient.', sim: only([bill('Patients reachable', '0', 'bad')]) },
        { id: 'det-encrypt', label: 'Deterministic encryption with Care\'s key', consequence: 'Training sees tokens. The callback service, holding the key, turns a flagged token into the patient.', sim: only([text('callback', [{ k: 'TK-77ab', v: 'decrypted with care-key', tone: 'good' }, { k: 'call', v: 'booked 10:30', tone: 'good' }])]) },
        { id: 'sdp-deid', label: 'Drop the patient id', consequence: 'Nothing left to call back.', sim: only([bill('Patients reachable', '0', 'bad')]) },
      ],
      correct: 'det-encrypt', why: 'Hashing keeps joins and cannot be reversed. When someone must find the real person later, deterministic encryption gives the same token and reverses with the key.' },
    { id: 'pii-join', from: 'quality', report: 'Market and Bank must join customers for a returns model. Neither may see the other\'s raw customer id. Nobody will ever need it back.',
      ask: 'What do both sides join on?',
      before: only([tiles(tile('Rows to join', '1.2 million'), tile('Raw ids shared', 'none allowed'))]),
      options: [
        { id: 'hash', label: 'A keyed cryptographic hash of customer id', consequence: 'Same id, same hash: 1.2 million rows join. No raw id crosses, and none can be rebuilt.', sim: only([bill('Rows joined', '1.2 million', 'good')]) },
        { id: 'det-encrypt', label: 'Deterministic encryption of customer id with a shared key', consequence: 'Same id, same token: 1.2 million rows join. Both sides hold the key, so either can turn the other\'s tokens back into raw ids.', sim: only([bill('Raw ids recoverable', '1.2 million', 'bad')]) },
        { id: 'col-access', label: 'Share raw ids under a policy tag on both sides', consequence: 'The raw ids cross. The rule said none.', sim: only([bill('Raw ids shared', '1.2 million', 'bad')]) },
      ],
      correct: 'hash', why: 'Hashing gives the same token for the same value, so joins still work, and it cannot be reversed, which is what is asked.' },
    { id: 'pii-age', from: 'risk', report: 'Freight\'s driver model uses exact birth dates. It needs age only to the decade, and the analysts who train it should not see a driver\'s birthday.',
      ask: 'What happens to birth date?',
      before: only([table('drivers', ['driver token', 'birth date'], [['TK-9f2a', '1991-04-17']], { cellTones: { '0,1': 'bad' } })]),
      options: [
        { id: 'bucket', label: 'Bucket it into age bands: 30 to 39, 40 to 49', consequence: 'The model reads the band. Nobody can pick a driver out by birthday.', sim: only([table('drivers', ['driver token', 'age band'], [['TK-9f2a', '30 to 39']], { cellTones: { '0,1': 'good' } })]) },
        { id: 'det-encrypt', label: 'Encrypt it with Freight\'s key', consequence: 'The model gets a token it cannot read as an age.', sim: only([bill('Age signal', 'lost', 'bad')]) },
        { id: 'col-access', label: 'A policy tag on birth date, for HR only', consequence: 'Still the exact day, in the table the model trains on.', sim: only([bill('Exact birth dates', '2,400', 'bad')]) },
      ],
      correct: 'bucket', why: 'Bucketing keeps the signal at the grain the model needs and drops the rest. It cannot be reversed.' },
    { id: 'pii-two', from: 'risk', report: 'Freight sends its driver table to an agency that will train a fatigue model. The model needs to know if a driver is in their 20s, 30s or 40s, and a driver key that joins shift records. The agency must not be able to pick out any driver. The table as it stands is below.',
      ask: 'Which two do you apply before it goes?',
      before: only([table('drivers, today', ['driver name', 'driver phone', 'birth date', 'driver id', 'depot'], [['Dana Ruiz', '+1 555 0141', '1991-04-17', 'D-2207', 'North'], ['Sam Okafor', '+1 555 0177', '1979-11-02', 'D-1180', 'River']])]),
      options: [
        { id: 'sdp-deid', label: 'Sensitive Data Protection: drop names and phones, tokenize driver id', consequence: 'Names and phones go, and shifts still join on the token. Exact birth dates stay: with the depot, 1 driver in 3 can still be picked out.', sim: only([bill('Drivers who can be picked out', '1 in 3', 'warn')]) },
        { id: 'col-access', label: 'Policy tags on name, phone and birth date', consequence: 'Readers without the role get an error on those columns, so the model loses age. Anyone who holds the role can still export all three.', sim: only([bill('Names in the table sent', '2,400', 'bad')]) },
        { id: 'bucket', label: 'Bucket birth dates into ten year age bands', consequence: 'The model reads the band, and no birthday is left. Names and phones still sit in the table the agency gets.', sim: only([bill('Names in the table sent', '2,400', 'bad')]) },
        { id: 'cmek', label: 'Encrypt the table with keys Freight controls (CMEK)', consequence: 'Encrypted on disk. Everyone allowed to read it, the agency included, reads every name and birth date.', sim: only([bill('Names readable by the agency', '2,400', 'bad')]) },
      ],
      correct: 'sdp-deid', also: 'bucket', why: 'Two kinds of personal data, two transformations. Names and phones the model never uses are dropped, and the id becomes a token that still joins. A birth date the model needs only coarsely becomes a band. Access rules and encryption leave the people in the table.' },
  ],
  clue: {
    scenario: 'The table holds [[names]]. The model must [[join]]. [[contractor]] works in it. It is [[region]] and [[size]].',
    phrases: [
      { id: 'names', text: 'driver names and phones', owner: 'risk', why: 'The model never uses them: drop them.' },
      { id: 'join', text: 'join shifts on driver id', owner: 'risk', alt: 'quality', why: 'Who it could harm: keep a token that joins, not the raw id.' },
      { id: 'contractor', text: 'An agency contractor', owner: 'risk', why: 'People outside Tycho read the table, so nobody should be in it.' },
      { id: 'region', text: 'stored in one region', owner: null, why: 'Where it is stored does not take people out of it.' },
      { id: 'size', text: '41,000 rows', owner: null, why: 'Size does not change what must be removed.' },
    ],
    verdict: 'Sensitive Data Protection: names and phones dropped, driver id tokenized so shifts still join.',
  },
};

// ---------- Level 5: where the team works ----------

const notebook: Idea = {
  id: 'notebook',
  idea: 'Colab Enterprise when a team must share notebooks without running machines; Workbench when it needs control: its own container image, GPUs, a service account, no public IP. Either way, idle machines stop.',
  runnerUp: 'One Workbench instance per person',
  facts: ['B20', 'B21', 'B22', 'B23', 'B24', 'B32', 'B33', 'B34', 'B27'],
  part: 'Colab Enterprise for the late parcel notebooks, from one runtime template',
  attempt: {
    setup: 'Five people now prototype the late model. They share one notebook machine with one login and a public IP. It ran all weekend: $310. Notebooks travel by email as files, and two copies disagree. Yara asks who ran the cell that exported the parcels table.',
    ask: 'Where does the team work from Monday?',
    before: only([
      tiles(tile('People on one login', '5', 'bad'), tile('Public IP', 'yes', 'bad'), tile('Weekend bill', '$310', 'bad')),
      text('who ran it?', [{ k: 'Fri 17:42', v: 'export freight.parcels to CSV' }, { k: 'user', v: 'jupyter (shared)', tone: 'bad' }])]),
    options: [
      { id: 'workbench', label: 'One Workbench instance each on Agent Platform (formerly Vertex AI): no public IP, idle shutdown after 60 minutes',
        consequence: 'Safe and cheap: weekend bill $0. But five machines to keep in step, and the notebooks still travel by email.',
        sim: only([tiles(tile('Weekend bill', '$0', 'good'), tile('Machines to keep in step', '5', 'warn'), tile('Notebook copies', 'by email', 'bad'))]) },
      { id: 'cmek', label: 'Keep the shared machine and encrypt its disk with Freight\'s own keys (CMEK)',
        consequence: 'The disk is encrypted. The machine is still public, still one login, still billing all weekend.',
        sim: only([tiles(tile('Public IP', 'yes', 'bad'), tile('Weekend bill', '$310', 'bad'), tile('Who ran it', 'unknown', 'bad'))]) },
      { id: 'colab', label: 'Colab Enterprise: notebooks shared through IAM, runtimes from one runtime template, idle runtimes shut down',
        consequence: 'All five open the same notebook. Each person\'s code runs with their own access, so the log names who ran what. Idle runtimes stop; nobody manages a machine.',
        sim: sim([n('tpl', 'Runtime template', 'one for the team', 'good'), n('nb', 'Shared notebook', 'IAM, 5 people', 'good'), n('rt', 'Runtimes', 'start on use, stop idle', 'good')],
          [e('tpl', 'rt', 1, 'good'), e('nb', 'rt', 2, 'good')], undefined,
          [text('who ran it?', [{ k: 'Mon 10:12', v: 'export freight.parcels to CSV' }, { k: 'user', v: 'mirae.song', tone: 'good' }]), tiles(tile('Weekend bill', '$0', 'good'), tile('Machines to manage', '0', 'good'))]) },
    ],
    correct: 'colab',
    runnerUp: 'workbench',
    why: 'The team needs to share notebooks and know who ran what, and nobody wants to run machines. Colab Enterprise shares through IAM and runs code with each user\'s own access. Workbench is safe too, but it is the pick when control matters more than sharing.',
  },
  incidents: [
    { id: 'notebook-gpu', from: 'speed', report: 'Play\'s prototype needs JAX on a GPU and an image with their own geometry library baked in. Same setup every morning, for four people. Demo Thursday.',
      ask: 'Where do they prototype?',
      before: only([tiles(tile('Framework', 'JAX'), tile('Needs', 'GPU, own image'))]),
      options: [
        { id: 'colab', label: 'Colab Enterprise, installing the library in the first cell each day', consequence: 'Twenty minutes of installs every morning, and one person\'s version differs.', sim: only([bill('Setup each morning', '20 min', 'warn')]) },
        { id: 'workbench', label: 'Workbench instances built from Play\'s own container image, with a GPU', consequence: 'Every instance starts with JAX, the library and the GPU ready. Demo on Thursday.', sim: only([bill('Setup each morning', '0 min', 'good')]) },
        { id: 'vm', label: 'One Compute Engine VM with a GPU, set up by hand', consequence: 'It runs after a day of driver and library installs. Four people share one login, and it bills all night: $70 a day.', sim: only([tiles(tile('Days to set up', '1', 'warn'), tile('Logins', '1 shared', 'bad'))]) },
      ],
      correct: 'workbench', why: 'When control and customization come first, Workbench fits: instances can be built from a custom container and run with GPUs. PyTorch, JAX and scikit-learn all run there.' },
    { id: 'notebook-cmek', from: 'risk', report: 'Care\'s rule: any disk that holds patient rows is encrypted with a key Care controls and can revoke. A data scientist needs a notebook on patient rows this week.',
      ask: 'What does the notebook need?',
      before: only([text('Care policy 4.2', [{ v: 'patient data at rest: customer managed keys only' }])]),
      options: [
        { id: 'cmek', label: 'A Workbench instance with Care\'s own key (CMEK)', consequence: 'The disk is encrypted with Care\'s key. Revoke it and the disk cannot be read.', sim: only([text('instance', [{ k: 'encryption', v: 'CMEK, care-keyring/notebooks', tone: 'good' }])]) },
        { id: 'colab', label: 'Colab Enterprise with notebooks shared through IAM', consequence: 'Sharing was not the rule. The rule is the key.', sim: only([bill('Policy 4.2', 'not shown', 'warn')]) },
        { id: 'sdp-deid', label: 'De-identify the patient rows with Sensitive Data Protection', consequence: 'Good practice, and the rule still asks for Care\'s key on the disk.', sim: only([bill('Policy 4.2', 'not met', 'bad')]) },
      ],
      correct: 'cmek', why: 'A rule about who holds the key is met by CMEK, which Workbench instances support. De-identifying is a separate protection.' },
    { id: 'notebook-idle', from: 'cost', report: 'workbench-freight-2 billed 62 hours over the weekend at $5 an hour. Last cell ran Friday 18:04. $310 for a machine nobody touched.',
      ask: 'What stops this?',
      before: only([bill('Weekend bill', '$310', 'bad')]),
      options: [
        { id: 'idle', label: 'Idle shutdown: stop it after 60 idle minutes', consequence: 'Friday 19:04 it stops. Monday it starts in a minute, files intact. Weekend bill $5.', sim: only([bill('Weekend bill', '$5', 'good')]) },
        { id: 'smaller', label: 'A smaller machine type, at $2 an hour', consequence: 'A cheaper machine still billing all weekend: $120.', sim: only([bill('Weekend bill', '$120', 'warn')]) },
        { id: 'rule', label: 'A team rule to stop the instance each evening', consequence: 'Most days it works. Last month it was forgotten on 4 evenings and one weekend: $190.', sim: only([bill('Bill from forgotten stops', '$190 a month', 'bad')]) },
      ],
      correct: 'idle', why: 'Workbench instances shut down when idle, from 10 to 1,440 minutes. A machine that stops costs nothing in idle hours.' },
    { id: 'notebook-garden', from: 'job', report: 'Asked: try an open model on 200 return reasons from Market this afternoon, to see if it sorts them. Nothing deployed for good, nothing bought.',
      ask: 'How does Market try it?',
      before: only([tiles(tile('Return reasons', '200'), tile('Deadline', 'this afternoon'))]),
      options: [
        { id: 'garden', label: 'Open its notebook in Model Garden', consequence: 'A sample notebook loads the open model. By 4 pm, 200 reasons are sorted into 6 groups.', sim: only([table('first rows', ['reason', 'group'], [['zip broke on day 2', 'quality'], ['ordered two sizes', 'fit']])]) },
        { id: 'tune', label: 'Tune the model on the 200 reasons first', consequence: 'A tuning run before anyone knows if the base model works.', sim: only([bill('Time to an answer', '3 days', 'bad')]) },
        { id: 'gemini', label: 'Gemini Flash with the same prompt, in the console', consequence: 'The 200 are sorted in minutes, by Gemini. Whether the open model can do it is still unknown.', sim: only([bill('Open model tested', 'no', 'bad')]) },
      ],
      correct: 'garden', why: 'Model Garden is for discovering and testing models from Google, partners and open sources. A notebook is the fastest place to try one before tuning or deploying.' },
    { id: 'notebook-sa', from: 'risk', report: 'A notebook that builds features must read the raw scan table every night at 2 am, with nobody at the keyboard. No analyst may read that table.',
      ask: 'Where does the nightly notebook run?',
      before: only([tiles(tile('Raw scan table', 'no analyst access'), tile('Runs', 'nightly, unattended'))]),
      options: [
        { id: 'colab', label: 'Colab Enterprise, run each night by the analyst on duty', consequence: 'Its code runs with that analyst\'s own access, and no analyst can read the raw table. The run fails at 2 am.', sim: only([text('run log', [{ v: 'Access Denied: freight.raw_scans', tone: 'bad' }])]) },
        { id: 'workbench', label: 'A Workbench instance as a service account', consequence: 'The service account reads the table at 2 am. No analyst gains access.', sim: only([text('run log', [{ v: 'as nightly-features@ service account', tone: 'good' }, { v: 'raw_scans read', tone: 'good' }])]) },
        { id: 'col-access', label: 'Give every analyst access, just at night', consequence: 'Access at night is access.', sim: only([bill('Analysts with raw access', '6', 'bad')]) },
      ],
      correct: 'workbench', why: 'Colab Enterprise is the usual pick for a team, but it runs code with each user\'s own access. A Workbench instance can run as a service account, which here is the point.' },
    { id: 'notebook-schedule', from: 'ops', report: 'Every Monday at 7 Yara opens the dispatch notebook and runs all its cells by hand to refresh the late parcel chart. Last Monday she was ill, and dispatch planned from a week old chart until noon. Kepler will not look after one more machine.',
      ask: 'What do you set up?',
      before: only([text('dispatch notebook', [{ k: 'last refreshed', v: 'Mon 07:12, by hand', tone: 'warn' }, { k: 'run takes', v: '12 minutes' }, { k: 'code changes', v: 'twice a year' }])]),
      options: [
        { id: 'pipeline', label: 'Rewrite it as a pipeline in Agent Platform Pipelines, one component per step', consequence: 'Two weeks of rewriting for a 12 minute chart whose code changes twice a year. Mondays stay manual until then.', sim: only([bill('Weeks to the first automatic run', '2', 'bad')]) },
        { id: 'schedule', label: 'A Colab Enterprise schedule: Mondays 06:30, from the team\'s runtime template', consequence: 'At 06:30 a runtime starts as a service account, runs every cell, saves the finished notebook to a bucket and goes away. The chart is fresh by 06:45 each week.', sim: only([tiles(tile('Chart fresh by', '06:45', 'good'), tile('Machines to look after', '0', 'good'))]) },
        { id: 'cron', label: 'A Workbench instance left on all week, with a cron job', consequence: 'It runs on time, and bills 168 hours a week at $5 an hour for 12 minutes of work: $840 a week.', sim: only([bill('Bill a week', '$840', 'bad')]) },
      ],
      correct: 'schedule', why: 'A notebook that should run as it is, on a clock, with nobody watching, is a scheduled notebook run: Colab Enterprise starts a runtime from a template, runs it and saves the output to Cloud Storage. A pipeline earns its rewrite when steps, reruns and lineage matter.' },
    { id: 'notebook-git', from: 'risk', report: 'Mirae\'s feature code lives in one notebook on her Workbench instance, and nowhere else. She leaves on Friday, and the instance goes with her account. Yara also wants to know, from now on, who changes the distance rule and when.',
      ask: 'What do you do first?',
      before: only([tiles(tile('Copies of the feature code', '1', 'bad'), tile('Days until Friday', '3', 'warn'), tile('Change history', 'none', 'bad'))]),
      options: [
        { id: 'download', label: 'Download the notebook file to the team drive', consequence: 'A copy survives Friday. The next two edits make three copies, and nobody can say who changed the distance rule.', sim: only([bill('Changes with a name and date', '0', 'bad')]) },
        { id: 'git', label: 'Push it to a GitHub repository from the Git panel', consequence: 'In 20 minutes the notebook sits in a repository the team owns. Every later change is a commit with a name and a date.', sim: only([tiles(tile('Copies the team owns', '1, in the repository', 'good'), tile('Changes with a name and date', 'all', 'good'))]) },
        { id: 'component', label: 'Turn the notebook into a pipeline component first', consequence: 'The right home later. It is two weeks of work, and Mirae leaves in three days.', sim: only([bill('Code saved by Friday', 'no', 'bad')]) },
      ],
      correct: 'git', why: 'Code that lives in one notebook dies with one disk. Workbench saves notebooks to a Git repository through jupyterlab-git: a backup others can open and a record of who changed what. A pipeline is the next step, not the rescue.' },
    { id: 'notebook-component', from: 'quality', report: 'The late model now retrains each week in a pipeline. Its features still come from cells 4 to 9 of Yara\'s notebook, which someone runs by hand first. Twice this month training read rows from a stale run, and nobody can say which feature code made model v12.',
      ask: 'What do you change?',
      before: only([table('weekly run 12', ['step', 'runs as', 'record kept'], [['features', 'notebook cells, by hand', 'none'], ['train', 'pipeline component', 'yes'], ['evaluate', 'pipeline component', 'yes']])]),
      options: [
        { id: 'schedule', label: 'Schedule the notebook an hour before the pipeline starts', consequence: 'Most weeks it finishes first. On a slow night it does not, and training reads last week\'s rows. The run record still shows no feature code.', sim: only([bill('Stale runs', '1 in 10', 'bad', '0')]) },
        { id: 'git', label: 'Save the notebook to a Git repository', consequence: 'The code has a history now. Training still reads whatever the last manual run wrote.', sim: only([bill('Stale runs', '2 this month', 'bad', '0')]) },
        { id: 'component', label: 'Cells 4 to 9 as a Python function, packaged as a component', consequence: 'The features step now runs inside every pipeline run, before training, with its inputs and outputs recorded. Model v12 points to the exact code.', sim: only([tiles(tile('Stale runs', '0', 'good', '0'), tile('v12 feature code', 'recorded', 'good'))]) },
      ],
      correct: 'component', why: 'When notebook code feeds a pipeline, move it into the pipeline: the KFP SDK packages a Python function as a component, and each run records its inputs and outputs. A schedule beside the pipeline keeps two clocks that can drift apart.' },
    { id: 'notebook-two', from: 'cost', report: 'Mirae leaves on Friday. Her feature code lives only in one notebook on her Workbench instance, which goes with her account. The same instance billed 62 hours last weekend at $5 an hour, with the last cell run on Friday at 18:04. Yara wants to know, from now on, who changes the distance rule and when.',
      ask: 'Which two changes do you make?',
      before: only([tiles(tile('Copies of the feature code', '1'), tile('Change history', 'none'), tile('Last weekend', '$310', 'bad'))]),
      options: [
        { id: 'download', label: 'Download the notebook file to the team drive', consequence: 'A copy survives Friday, with no record of who changes the distance rule next. The weekend bill stays $310.', sim: only([bill('Weekend bill', '$310', 'bad')]) },
        { id: 'idle', label: 'Idle shutdown after 60 minutes on the team\'s machines', consequence: 'The instance stops at 19:04 on Friday: a weekend costs $5. The code still lives on one disk that goes on Friday.', sim: only([tiles(tile('Weekend bill', '$5', 'good'), tile('Copies of the code', '1', 'bad'))]) },
        { id: 'smaller', label: 'A smaller machine type, at $2 an hour', consequence: 'A cheaper machine billing all weekend: $120. The code still dies with the account.', sim: only([bill('Weekend bill', '$120', 'bad')]) },
        { id: 'git', label: 'Push the notebook to a GitHub repository from the Git panel', consequence: 'The code survives Friday, and each later change is a commit with a name and a date. The instance still bills every idle weekend: $310.', sim: only([tiles(tile('Changes with a name', 'all', 'good'), tile('Weekend bill', '$310', 'bad'))]) },
      ],
      correct: 'git', also: 'idle', why: 'Two separate risks. Code on one disk needs a repository the team owns: Workbench saves notebooks to Git. A machine nobody uses needs idle shutdown, from 10 to 1,440 minutes. Neither fix touches the other risk.' },
  ],
  clue: {
    scenario: '[[five]] share notebooks and [[nomachines]]. Yara wants [[who]]. The model [[sklearn]]. Data is [[small]].',
    phrases: [
      { id: 'five', text: 'Five people', owner: 'risk', alt: 'cost', why: 'A team that shares notebooks: sharing through IAM, not email.' },
      { id: 'nomachines', text: 'nobody wants to manage a machine', owner: 'cost', why: 'Runtimes that start on use and stop idle, with no instance to run.' },
      { id: 'who', text: 'to know who ran each cell', owner: 'risk', why: 'Code runs with each user\'s own access, so each run has a name.' },
      { id: 'sklearn', text: 'uses scikit-learn', owner: null, why: 'Both notebooks run it.' },
      { id: 'small', text: 'a 300 MB features table', owner: null, why: 'Fits either.' },
    ],
    verdict: 'Colab Enterprise: shared through IAM, each user\'s own access, idle runtimes stopped.',
  },
};

// ---------- Level 6: tracking experiments ----------

const RUNS = ['run', 'weeks of data', 'depth', 'weights', 'caught of 100'];
const experiments: Idea = {
  id: 'experiments',
  idea: 'Log every run\'s data, settings and scores to Experiments on Agent Platform so runs can be compared. ML Metadata keeps the lineage: which data and code made a model. Pipelines make a run repeatable once you know what to repeat.',
  runnerUp: 'Turn the notebook into an Agent Platform Pipelines run',
  facts: ['B25', 'B26', 'B27', 'B28'],
  part: 'Experiments on Agent Platform: every late model run, compared',
  attempt: {
    setup: 'Mirae ran the late model 40 times in two weeks: different weeks of data, different settings. The best one caught 83 of 100 on October. Nobody can say which weeks, which settings or which notebook version made it. The notebook has been edited 60 times since.',
    ask: 'How should runs be kept from now on?',
    before: only([table('what is known about the best run', ['question', 'answer'], [['caught of 100', '83'], ['weeks of data', '?'], ['settings', '?'], ['notebook version', '?']], { cellTones: { '1,1': 'bad', '2,1': 'bad', '3,1': 'bad' } })]),
    options: [
      { id: 'pipeline', label: 'Turn the notebook into an Agent Platform Pipelines run, one pipeline per idea',
        consequence: 'Every run is repeatable and its artifacts stored. But Mirae changes settings six times a day, and each change is now a pipeline edit. Two weeks of trying becomes six.',
        sim: only([tiles(tile('Runs a day', '1', 'warn', '6'), tile('Repeatable', 'yes', 'good'))]) },
      { id: 'metadata', label: 'Read the best model\'s lineage in ML Metadata',
        consequence: 'ML Metadata records what was logged to it. The notebook logged nothing, so the graph is empty.',
        sim: only([text('lineage', [{ v: 'model late-best: no recorded inputs', tone: 'bad' }])]) },
      { id: 'experiments', label: 'Log each run\'s data range, settings and scores to Experiments on Agent Platform',
        consequence: 'Each run is a row. Sorted by caught, run 23 is on top with its weeks and settings beside it, and Mirae reruns it on purpose.',
        sim: sim([n('nb', 'Notebook', 'logs each run'), n('exp', 'Experiments', 'late-parcels', 'good'), n('cmp', 'Run comparison', '40 runs', 'good')],
          [e('nb', 'exp', 2, 'good'), e('exp', 'cmp', 2, 'good')], undefined,
          [table('experiment late-parcels', RUNS, [['run-23', 'Jan to Aug', 6, 'yes', 83], ['run-31', 'Mar to Aug', 6, 'yes', 81], ['run-07', 'Jan to Aug', 12, 'no', 64]], { rowTones: ['good', null, null], cellTones: { '0,4': 'good' } })]) },
    ],
    correct: 'experiments',
    runnerUp: 'pipeline',
    why: 'While trying ideas, each run needs its data, settings and scores written down beside the others. Experiments does that with a line or two of logging. A pipeline is for repeating a run you already chose, and lineage is only there if something recorded it.',
  },
  incidents: [
    { id: 'experiments-audit', from: 'risk', report: 'The late model rerouted a driver\'s parcels for a month. Yara must show which table snapshot and which code built that model. It was trained by the weekly pipeline run.',
      ask: 'Where do you look?',
      before: only([tiles(tile('Model', 'late-v3'), tile('Built from', '?'))]),
      options: [
        { id: 'metadata', label: 'The model\'s lineage in ML Metadata', consequence: 'The graph shows the dataset snapshot, the code version and every parameter that made late-v3.', sim: only([text('lineage, late-v3', [{ k: 'data', v: 'freight.training@2026-10-31', tone: 'good' }, { k: 'code', v: 'commit 4e1b9c', tone: 'good' }, { k: 'run', v: 'pipeline run 118', tone: 'good' }])]) },
        { id: 'experiments', label: 'Scroll the run table in Experiments on Agent Platform', consequence: 'Scores and settings are there. The table snapshot and code commit were never logged as runs.', sim: only([bill('Snapshot named', 'no', 'warn')]) },
        { id: 'git', label: 'The commit history of the training code in Git', consequence: 'Every code change is there, with a name and a date. Which commit and which table snapshot built late-v3 is not.', sim: only([bill('Snapshot named', 'no', 'bad')]) },
      ],
      correct: 'metadata', why: 'ML Metadata records artifacts, executions and their links as a graph. A pipeline run writes all of it, so a model\'s lineage can be traced and audited.' },
    { id: 'experiments-monthly', from: 'quality', report: 'The late model is retrained each month by hand: nine steps. Twice someone skipped the split step. The steps have not changed since spring. Audit also wants each retrain\'s parameters and outputs on record.',
      ask: 'What do you change?',
      before: only([table('last three retrains', ['month', 'steps run'], [['Aug', 9], ['Sep', 8], ['Oct', 8]], { rowTones: [null, 'bad', 'bad'] })]),
      options: [
        { id: 'pipeline', label: 'Agent Platform Pipelines, run each month', consequence: 'All nine steps run in order every time, and every parameter and artifact is stored.', sim: only([table('pipeline runs', ['month', 'steps run'], [['Nov', 9], ['Dec', 9]], { rowTones: ['good', 'good'] })]) },
        { id: 'experiments', label: 'Log each retrain to Experiments on Agent Platform', consequence: 'Now the skipped step is recorded. It is still skipped.', sim: only([bill('Steps skipped', 'logged', 'warn')]) },
        { id: 'schedule', label: 'A monthly Colab Enterprise schedule for the retrain notebook', consequence: 'Every cell runs on time, in order. Each run keeps only the saved notebook: no step\'s parameters or artifacts are recorded, so nobody can say which rows made a model.', sim: only([bill('Artifacts recorded', 'none', 'warn')]) },
      ],
      correct: 'pipeline', why: 'Once the steps are known, a pipeline repeats them exactly, and Agent Platform Pipelines stores every parameter and artifact in ML Metadata.' },
    { id: 'experiments-judge', from: 'job', report: 'Asked: two prompts write Freight\'s delay emails, and Freight must keep one. There is no single right wording. The test set is 500 delayed parcels, and the prompts change every few days.',
      ask: 'How do you compare them?',
      before: only([text('two emails, one parcel', [{ k: 'A', v: 'Your parcel is late. Sorry.' }, { k: 'B', v: 'Your parcel is a day behind; it reaches you Friday.' }])]),
      options: [
        { id: 'judge', label: 'An LLM judge, pairwise, over all 500', consequence: 'B wins 412 of 500 on clarity and accuracy of the new date.', sim: only([tiles(tile('B preferred', '412 of 500', 'good'), tile('A preferred', '88'))]) },
        { id: 'computed', label: 'Exact match against a reference email', consequence: 'No email matches a reference word for word. Both score 0.', sim: only([bill('Exact match', '0 and 0', 'bad')]) },
        { id: 'human', label: 'Three support agents rate all 1,000 emails', consequence: 'Fair scores, after two weeks of agents\' time. The prompts change three times before they finish.', sim: only([bill('Weeks to a verdict', '2', 'bad')]) },
      ],
      correct: 'judge', why: 'With no single right wording, a formula has nothing to match. The Gen AI evaluation service scores with an LLM as a judge, and can compare two versions pairwise.' },
    { id: 'experiments-computed', from: 'ops', report: 'gemini-extract: tracking numbers from 2,000 customer emails. Each email has exactly one right tracking number on file. Eval method: not set.',
      ask: 'How is the extraction scored?',
      before: only([table('three emails', ['email', 'on file', 'extracted'], [['E-1', 'TY4410', 'TY4410'], ['E-2', 'TY9021', 'TY9012']], { rowTones: [null, 'bad'] })]),
      options: [
        { id: 'judge', label: 'An LLM judge rates each answer from 1 to 5', consequence: 'TY9012 for TY9021 gets a 4: close. A wrong number is a wrong parcel.', sim: only([bill('Wrong numbers rated 4 or 5', '61', 'bad')]) },
        { id: 'computed', label: 'Exact match against the number on file', consequence: '1,932 of 2,000 exact. Every miss is a miss.', sim: only([tiles(tile('Exact match', '96.6%', 'good'), tile('Misses', '68'))]) },
        { id: 'experiments', label: 'Log it to Experiments without a metric', consequence: 'Logged, and not scored.', sim: only([bill('Score', 'none', 'warn')]) },
      ],
      correct: 'computed', why: 'The usual gen AI answer is an LLM judge. Here every email has one right answer on file, so a computed metric against that ground truth is exact, cheap and strict.' },
    { id: 'experiments-curves', from: 'quality', report: 'Play ran six training runs and each logged its error after every pass over the data. Mirae wants all six curves on one chart, kept with the runs.',
      ask: 'Where do the curves go?',
      before: only([tiles(tile('Runs', '6'), tile('Points per run', '200'))]),
      options: [
        { id: 'experiments', label: 'Experiments, with its managed TensorBoard', consequence: 'Six curves on one chart. Run 4 is the one whose held back error turns up after pass 60.', sim: only([table('runs, held back error at pass 60 and 200', ['run', 'pass 60', 'pass 200'], [['run-2', 0.31, 0.29], ['run-4', 0.30, 0.38]], { rowTones: [null, 'warn'] })]) },
        { id: 'metadata', label: 'ML Metadata, read from each run\'s artifacts', consequence: 'It holds each run\'s inputs and outputs as a graph: lineage, with no chart of error by pass.', sim: only([bill('Curves', 'none', 'warn')]) },
        { id: 'pandas', label: 'A matplotlib cell in the team notebook', consequence: 'One chart today, from six files copied by hand. Run seven means redrawing it, and the chart lives with no run.', sim: only([bill('Curves kept with runs', '0 of 6', 'warn')]) },
      ],
      correct: 'experiments', why: 'Experiments compares runs, and its managed TensorBoard stores time series metrics such as an error curve over training.' },
  ],
  clue: {
    scenario: 'Mirae runs [[six]], changing [[what]]. She needs to [[compare]]. The model is [[trees]], trained on [[size]].',
    phrases: [
      { id: 'six', text: 'six runs a day', owner: 'speed', why: 'Fast trying: logging, not a pipeline per idea.' },
      { id: 'compare', text: 'compare every run\'s settings and score', owner: 'quality', alt: 'job', why: 'Runs side by side: Experiments.' },
      { id: 'what', text: 'weeks of data and settings', owner: null, why: 'What changes does not pick the tool; that it changes often does.' },
      { id: 'trees', text: 'boosted trees', owner: null, why: 'Any framework logs to Experiments.' },
      { id: 'size', text: '2 million rows', owner: null, why: 'Size does not decide how runs are kept.' },
    ],
    verdict: 'Experiments on Agent Platform: every run logged and compared.',
  },
};

// ---------- Launch: Freight's late parcel model, from blank ----------

// Game prices: monthly, scaled for Tycho Freight. Real prices depend on volume and region.
const caughtOf = (p: Picks) => (p.data === 'pickupwx' ? 82 : 78) + (p.split === 'timeup' ? 1 : 0);

const launch: LaunchSpec = {
  brief: 'Tycho Freight wants a late or on time warning for every parcel at the 8 am pickup, 2 million parcels a day, so dispatch can reroute. Three years of parcels and a 6 TB scan log sit in BigQuery. About 8 parcels in 100 arrive late. The delivered parcels table holds hours in transit, driver names and phones, and the driver id that joins shift records. Mirae wants 75 of every 100 late parcels caught on weeks the model never saw.',
  checks: {
    job: 'Asked: a warning for every parcel at the 8 am pickup, 2 million a day.',
    quality: 'At least 75 of every 100 late parcels caught, on weeks after the training data ends. Where did that number come from?',
    cost: 'Under $1,200 a month. A late parcel costs Freight $6 in refunds; a reroute costs $1.',
    risk: 'Is any driver\'s name or phone in a table the model trains on? Who could read it there?',
  },
  budget: 1200,
  // Option order is fixed so the canvas does not jump, and set so no position is a winning habit.
  columns: [
    { key: 'data', title: 'What the model reads', options: [
      { id: 'all', name: 'Every column of the delivered parcels table', short: 'Every column', desc: 'Distance, depot, weather, promised date, hours in transit, delivery scan.', cost: 0, managed: 1, care: 0 },
      { id: 'pickupwx', name: 'Columns known at pickup, plus a weather outlook feed', short: 'Pickup + weather', desc: 'What dispatch knows at 8 am, and the day\'s weather outlook per depot.', cost: 300, managed: 2, care: 2 },
      { id: 'pickup', name: 'Columns known at the 8 am pickup', short: 'Known at pickup', desc: 'Distance, depot, weather now, promised date. Nothing filled in later.', cost: 0, managed: 1, care: 3 } ] },
    { key: 'split', title: 'Split and late parcels', options: [
      { id: 'timeup', name: 'Split by date, late parcels upsampled in training', short: 'By date, upsampled', desc: 'Late rows repeated in training only. 40 percent more training rows.', cost: 150, managed: 1, care: 3 },
      { id: 'random', name: 'Random split, 80, 10 and 10', short: 'Random split', desc: 'The default: rows shuffled, then cut.', cost: 0, managed: 3, care: 0 },
      { id: 'timew', name: 'Split by date, class weights on', short: 'By date, weighted', desc: 'Train on Jan to Aug, choose settings on Sep, test on Oct. Late parcels weighted up.', cost: 0, managed: 2, care: 2 },
      { id: 'time', name: 'Split by date', short: 'By date', desc: 'Train on Jan to Aug, choose settings on Sep, test on Oct.', cost: 0, managed: 2, care: 1 } ] },
    { key: 'prep', title: 'Where the scan features are built', options: [
      { id: 'dataflow', name: 'Dataflow pipeline, nightly', short: 'Dataflow', desc: 'Apache Beam workers read the scan log out of BigQuery and write features back.', cost: 900, managed: 2, care: 3 },
      { id: 'pandas', name: 'pandas in a notebook, nightly', short: 'pandas', desc: 'The biggest notebook machine reads the log into memory.', cost: 100, managed: 1, care: 0 },
      { id: 'bq', name: 'Scheduled SQL in BigQuery', short: 'BigQuery SQL', desc: 'GROUP BY parcel where the log sits; a features table each night.', cost: 400, managed: 3, care: 2 },
      { id: 'spark', name: 'Managed Service for Apache Spark cluster', short: 'Spark cluster', desc: 'A Spark job on a cluster, reading from BigQuery.', cost: 1200, managed: 1, care: 2 } ] },
    { key: 'pii', title: 'Driver data in training', options: [
      { id: 'hash', name: 'Sensitive Data Protection: drop names and phones, hash driver id', short: 'Drop + hash', desc: 'Same id, same token: shifts still join. Cannot be reversed.', cost: 250, managed: 2, care: 2 },
      { id: 'tags', name: 'Policy tags on name and phone', short: 'Policy tags', desc: 'Only Freight HR reads the two columns. They stay in the table.', cost: 80, managed: 2, care: 1 },
      { id: 'detenc', name: 'Sensitive Data Protection: drop names and phones, encrypt driver id', short: 'Drop + encrypt', desc: 'Same id, same token: shifts still join. Freight\'s key turns a token back into the id.', cost: 320, managed: 2, care: 3 },
      { id: 'raw', name: 'As it is', short: 'Raw', desc: 'Names, phones and ids, readable by the team.', cost: 0, managed: 1, care: 0 } ] },
  ],
  unused: () => [],
  judge(p: Picks): Verdict {
    const bill = launch.columns.reduce((s, c) => s + (c.options.find(o => o.id === p[c.key])?.cost ?? 0), 0);
    const crash = p.prep === 'pandas';
    const job: Mark = crash
      ? { ok: false, why: 'The 6 TB scan log does not fit in a notebook\'s memory. The 2 am feature run dies, and no warnings go out.' }
      : { ok: true, why: 'Features are built each night, and every parcel gets a warning at 8 am.' };
    let quality: Mark;
    let lane = 'real';
    if (p.data === 'all') { quality = { ok: false, why: 'Held back 99, live 58. Hours in transit is filled in after delivery; the model read the answer.' }; lane = 'flattered'; }
    else if (p.split === 'random') { quality = { ok: false, why: 'Held back 86 on rows picked at random; on the weeks after training, 71.' }; lane = 'flattered'; }
    else if (p.split === 'time') { quality = { ok: false, why: 'Caught 62 of 100 on October. With 8 late in 100, the model learned to say on time.' }; lane = 'rare'; }
    else quality = { ok: true, why: `Caught ${caughtOf(p)} of 100 late parcels on October, weeks the model never saw.` };
    if (crash) lane = 'crash';
    const riskWhy: Record<string, string> = {
      raw: 'Driver names and phones sit in the training table, readable by six analysts and a contractor.',
      tags: 'Policy tags hide two columns from the contractor. The names and phones still sit in the training table.',
      hash: 'No names or phones in training. Driver id is a hashed token that still joins shifts.',
      detenc: 'No names or phones in training. Driver id is an encrypted token that joins shifts and reverses only with Freight\'s key.',
    };
    const risk: Mark = { ok: p.pii === 'hash' || p.pii === 'detenc', why: riskWhy[p.pii!] };
    return { bill, marks: { job, quality, risk }, lane };
  },
  kicker: 'Model 2 of 6 · Tycho Freight',
  twist: 'only 8 parcels in 100 are late',
  diagramLabel: "Tycho Freight's late parcel model. Dashed parts are not built yet.",
  sim(p: Picks, v: Verdict | null): Sim {
    const opt = (k: string) => launch.columns.find(c => c.key === k)!.options.find(o => o.id === p[k]);
    const tone = (o: 'job' | 'quality' | 'risk'): Tone | undefined => (v ? (v.marks[o]?.ok ? 'good' : 'bad') : undefined);
    const d = opt('data'), s = opt('split'), pr = opt('prep'), pi = opt('pii');
    const meter = (o?: { cost: number }) => (o ? `$${o.cost.toLocaleString('en-US')} a month` : 'not built');
    const nodes = [
      n('log', 'Scan log', '6 TB in BigQuery'),
      n('prep', pr?.short ?? 'Feature build', meter(pr), tone('job'), !pr),
      n('pii', pi?.short ?? 'Driver data', meter(pi), tone('risk'), !pi),
      n('data', d?.short ?? 'Columns', meter(d), d && v ? (d.id === 'all' ? 'bad' : 'good') : undefined, !d),
      n('split', s?.short ?? 'Split', meter(s), tone('quality'), !s),
      n('model', 'Late model', '8 am warnings'),
    ];
    const flow = v ? 2 : 0;
    const art = v ? [
      p.prep === 'pandas' ? text('2 am feature run', [{ v: 'MemoryError: kernel restarted', tone: 'bad' }])
        : p.data === 'all' ? pair(99, 58) : p.split === 'random' ? pair(86, 71)
          : lateGrid(p.split === 'time' ? 124 : caughtOf(p) * 2, p.split === 'time' ? 140 : 230, '2,500 October parcels, 200 of them late'),
      tiles(tile('Caught of 100', v.marks.quality?.ok ? String(caughtOf(p)) : 'under 75', tone('quality'), '75 or more'),
        tile('Bill', `$${v.bill.toLocaleString('en-US')} a month`, v.bill <= launch.budget ? 'good' : 'bad', '$1,200 or less')),
    ] : undefined;
    return {
      nodes,
      edges: [
        e('log', 'prep', flow, tone('job') ?? 'idle'),
        e('prep', 'pii', flow, tone('job') ?? 'idle'),
        e('pii', 'data', flow, tone('risk') ?? 'idle'),
        e('data', 'split', flow, tone('quality') ?? 'idle'),
        e('split', 'model', flow, tone('quality') ?? 'idle'),
      ],
      log: v ? (v.marks.job?.ok && v.marks.quality?.ok ? 'Every parcel warned at 8 am, scored on weeks the model never saw.' : 'The morning list is wrong, or missing.') : undefined,
      art,
    };
  },
  laneAxis: 'how honest the late parcel score is',
  lanes: [
    { id: 'real', label: 'Honest score, enough caught', test: v => v.lane === 'real' },
    { id: 'rare', label: 'Honest score, too few caught', test: v => v.lane === 'rare' },
    { id: 'flattered', label: 'Flattered by a leak or a random split', test: v => v.lane === 'flattered' },
    { id: 'crash', label: 'No warnings at all', test: v => v.lane === 'crash' },
  ],
  outcome: v => (v.marks.job?.ok && v.marks.quality?.ok ? 'Dispatch reroutes late parcels at 8 am, on a score that holds live.' : 'Dispatch gets a list it cannot trust, or none.'),
  share: {
    headline: ['I built a late parcel model', 'whose score held up live'],
    sub: ['2 million parcels a day,', 'no driver\'s name in the training data.'],
    parts: ['BigQuery SQL', 'Time split', 'Sensitive Data Protection'],
    post: 'I built a late parcel model in a study game about machine learning: only columns known at pickup, split by date, no driver\'s name in the training data, and a held back score that matched the live one.',
  },
  cheapHint(p) {
    const tips: string[] = [];
    if (p.data === 'pickupwx') tips.push('The weather feed costs $300 to catch 4 more in 100. The brief asks for 75.');
    if (p.split === 'timeup') tips.push('Upsampling adds $150 of training rows to catch 1 more in 100. Class weights do nearly as well for nothing.');
    if (p.prep === 'dataflow') tips.push('The scan log is a table in BigQuery and the work is a GROUP BY. SQL does it for $500 less.');
    if (p.pii === 'detenc') tips.push('Encryption you never reverse is a hash that costs $70 more.');
    return tips.length ? tips.join(' ') : null;
  },
};

// ---------- Peaks: each level ends with the part it built under load ----------

const peaks: Record<string, Level['peak']> = {
  'data-1': {
    by: 'quality', title: 'November, week one',
    text: 'The model reads only what dispatch knows at 8 am. Held back 81, live 79. Two numbers that agree.',
    sim: only([pair(81, 79), table('one parcel at the 8 am pickup', ['parcel', 'km', 'depot', 'weather', 'late?'], [['P-2210', 35, 'North', 'rain', 'late, 0.71']], { label: 4, cellTones: { '0,4': 'good' } })]),
  },
  'data-2': {
    by: 'quality', title: 'November, all of it',
    text: 'Trained on January to August, settings chosen on September, tested once on October: 79. November live: 78. The test looked like the future because it was the future.',
    sim: only([pair(79, 78, undefined, 'October, held back'), lateGrid(156, 230, '2,500 November parcels, 200 of them late')]),
  },
  'data-3': {
    by: 'ops', title: '2:04 am',
    text: 'The nightly SQL reads 6 TB of scans in 4 minutes and writes 2 million rows of features. The notebook reads 300 MB and never restarts.',
    sim: only([text('scheduled query log', [{ v: '02:00 start: freight.scan_log, 6.1 TB' }, { v: '02:04 done: freight.parcel_features, 2,000,000 rows', tone: 'good' }]), bill('Nightly bill', '$13', 'good')]),
  },
  'data-4': {
    by: 'risk', title: 'The contractor\'s first day',
    text: 'The agency contractor opens the training table. Tokens, distances, depots, late or not. No driver has a name in it, and shifts still join.',
    sim: only([table('training table, de-identified', ['parcel', 'driver token', 'km', 'late?'], [['P-1031', 'TK-9f2a', 42, 'yes'], ['P-1032', 'TK-41c7', 12, 'no']], { label: 3, rowTones: ['good', 'good'] }), bill('Names in training', '0', 'good')]),
  },
  'data-5': {
    by: 'cost', title: 'Monday morning',
    text: 'Five people open one shared notebook. Each run carries a name. The weekend bill for notebooks: $0.',
    sim: only([tiles(tile('People sharing', '5', 'good'), tile('Weekend bill', '$0', 'good'), tile('Runs with a name', '100%', 'good'))]),
  },
  'data-6': {
    by: 'quality', title: 'Run 23, again',
    text: 'Mirae reruns run 23 from its logged weeks and settings. 83 of 100, the same as before. Forty runs sit side by side, the losers too.',
    sim: only([table('experiment late-parcels', RUNS, [['run-23', 'Jan to Aug', 6, 'yes', 83], ['run-23 rerun', 'Jan to Aug', 6, 'yes', 83]], { rowTones: ['good', 'good'] })]),
  },
};

const levels: Level[] = [
  { id: 'data-1', title: 'Ninety nine percent', hook: '99 of 100 late parcels caught on held back rows. Live, 58. Which of those two numbers did the notebook earn?', hookBy: 'quality', symptom: 'A notebook that scores 99 and fails live', idea: leakage, peak: peaks['data-1'],
    after: { by: 'quality', text: 'The late model reads only what dispatch knows at 8 am. Held back 81, live 79. I would still like a test on weeks it never saw.' } },
  { id: 'data-2', title: 'Next month is not a random month', hook: 'Asked: warn dispatch about late parcels next month. The notebook was tested on days picked at random from January to October.', hookBy: 'job', symptom: 'Held back 84, live 71', idea: timeSplit, peak: peaks['data-2'],
    after: { by: 'quality', text: 'October said 79 and November said 78. I would like December before I sign, and I will sign.' } },
  { id: 'data-3', title: 'Six terabytes', hook: 'MemoryError at row 41,000,000 of 9,800,000,000. Kernel restarted. Source: freight.scan_log, 6 TB.', hookBy: 'ops', symptom: 'A notebook that dies at row 41 million', idea: prepTool, peak: peaks['data-3'],
    after: { by: 'speed', text: 'Features are ready at 2:04 every night. I told dispatch the 8 am warnings start Monday.' } },
  { id: 'data-4', title: 'Names in the table', hook: 'The training table has every driver\'s name and phone. Who will open it, and does the model need to know who drove?', hookBy: 'risk', symptom: 'Driver names in the training data', idea: pii, peak: peaks['data-4'],
    after: { by: 'risk', text: 'The training table holds tokens, not drivers. Who can find a driver from it now? Nobody, not even us.' } },
  { id: 'data-5', title: 'One login, five people', hook: 'One notebook machine, $5 an hour, ran 62 hours over the weekend. Nobody touched it after Friday at six.', hookBy: 'cost', symptom: 'A shared login and a weekend bill', idea: notebook, peak: peaks['data-5'],
    after: { by: 'cost', text: 'Notebooks cost $0 at the weekend now. Five people, one line on the bill, $140 a month.' } },
  { id: 'data-6', title: 'Run 23', hook: 'The best run caught 83 of 100. Which weeks, which settings, which version of the notebook? Nobody can say.', hookBy: 'quality', symptom: 'A best model nobody can rebuild', idea: experiments, peak: peaks['data-6'],
    after: { by: 'quality', text: 'Forty runs, each with its weeks and settings. Run 23 rebuilt twice, 83 both times. One more experiment and I can say why.' } },
];

// ---------- Change orders: one fact changes after the launch passes ----------

const changes: ChangeOrder[] = [
  { id: 'penalty', by: 'quality', text: 'Freight\'s biggest customer now charges a penalty for every late parcel nobody warned it about. Mirae\'s bar rises to 80 caught in 100.',
    dropTips: ['The weather feed costs $300 to catch 4 more in 100. The brief asks for 75.'],
    brief: [['Mirae wants 75 of every 100 late parcels caught', 'Mirae wants 80 of every 100 late parcels caught']],
    checks: { quality: 'At least 80 of every 100 late parcels caught, on weeks after the training data ends. On which weeks?' },
    judge(p, v) {
      if (!v.marks.quality?.ok) return v;
      if (p.data !== 'pickupwx') return { ...v, marks: { ...v.marks, quality: { ok: false, why: `Caught ${caughtOf(p)} of 100 on October. Without the weather feed, storm days surprise the model.` } } };
      return { ...v, marks: { ...v.marks, quality: { ok: true, why: `Caught ${caughtOf(p)} of 100 on October. The weather feed sees the storm days coming.` } } };
    } },
  { id: 'recontact', by: 'risk', text: 'Freight now offers route training to drivers whose parcels run late. Someone must find the real driver behind a flagged token.',
    dropTips: ['Encryption you never reverse is a hash that costs $70 more.'],
    brief: [['the driver id that joins shift records.', 'the driver id that joins shift records. Freight must reach the real driver behind a flagged route.']],
    checks: { risk: 'Is any driver\'s name or phone in a table the model trains on? Can Freight, and only Freight, find the driver behind a flag?' },
    judge(p, v) {
      if (!v.marks.risk?.ok) return v;
      if (p.pii === 'hash') return { ...v, marks: { ...v.marks, risk: { ok: false, why: 'A hash cannot be reversed. Freight has a flagged token and no driver to offer training to.' } } };
      return { ...v, marks: { ...v.marks, risk: { ok: true, why: 'No names in training. Freight\'s key turns a flagged token back into one driver id, and nobody else holds it.' } } };
    } },
];

// ---------- Tycho Freight's systems, one diagram per lane ----------

function cloud(done: string[], _launched: boolean): { title: string; sim: Sim }[] {
  const has = (id: string) => done.includes(id);
  const [l1, l2, l3, l4, l5, l6] = [1, 2, 3, 4, 5, 6].map(i => has(`data-${i}`));
  const at = (ok: boolean): Tone | undefined => (ok ? 'good' : undefined);
  const live = (a: boolean, b: boolean) => (a && b ? 2 : 0);
  const model: Sim = {
    nodes: [
      n('log', 'Scan log', '6 TB in BigQuery'),
      n('sql', 'Nightly SQL', l3 ? 'features by parcel' : 'not built', at(l3), !l3),
      n('sdp', 'Sensitive Data Protection', l4 ? 'no names, tokens' : 'not built', at(l4), !l4),
      n('cols', 'Columns known at 8 am', l1 ? 'no hours in transit' : 'not built', at(l1), !l1),
      n('split', 'Split by date', l2 ? 'Jan to Aug, Sep, Oct' : 'not built', at(l2), !l2),
      n('model', 'Late model', '8 am warnings'),
    ],
    edges: [
      e('log', 'sql', l3 ? 2 : 0, l3 ? 'good' : 'idle'),
      e('sql', 'sdp', live(l3, l4), l3 && l4 ? 'good' : 'idle'),
      e('sdp', 'cols', live(l4, l1), l4 && l1 ? 'good' : 'idle'),
      e('cols', 'split', live(l1, l2), l1 && l2 ? 'good' : 'idle'),
      e('split', 'model', l2 ? 2 : 0, l2 ? 'good' : 'idle'),
    ],
  };
  const lab: Sim = {
    nodes: [
      n('nb', 'Colab Enterprise', l5 ? 'shared, idle stops' : 'not built', at(l5), !l5),
      n('exp', 'Experiments', l6 ? '40 runs compared' : 'not built', at(l6), !l6),
      n('md', 'ML Metadata', l6 ? 'lineage' : 'not built', at(l6), !l6),
    ],
    edges: [
      e('nb', 'exp', live(l5, l6), l5 && l6 ? 'good' : 'idle', 'each run'),
      e('exp', 'md', l6 ? 1 : 0, l6 ? 'good' : 'idle'),
    ],
  };
  return [{ title: 'Freight late parcel model', sim: model }, { title: 'Kepler\'s notebooks and runs', sim: lab }];
}

export const data: Unit = {
  id: 'data',
  number: 2,
  title: 'The data',
  subtitle: 'data and experiments',
  section: 'Section 2',
  course: 'Professional Machine Learning Engineer',
  levels,
  launch,
  changes,
  launchLine: 'A late parcel costs Freight $6 in refunds. A reroute costs $1. The whole model may cost $1,200 a month. Build it.',
  launchBy: 'cost',
  cloud,
};
