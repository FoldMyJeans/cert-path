import { usd, works } from '../engine/launch';
import type { ChangeOrder, LaunchEvent, Idea, LaunchSpec, Level, Mark, Picks, Sim, Tone, Unit, Verdict } from '../engine/types';
import { e, grid, n, only, sim, table, text, tile, tiles } from './kit';

// Unit 2 of the Machine Learning Engineer course: The data. Weeks 3 to 4 at Tycho Freight.
// The late parcel model from the tour, at scale. A notebook scores 99%; the model had read the delivery time.
// Every wrong option in an attempt is the right answer somewhere in this unit; every claim names a row in facts-data.ts.

// ---------- Shared numbers ----------
// Test set rows: 2,500 parcels from weeks after training, 8 in 100 late, so 200 late parcels.
// "Caught 78 of 100" means 156 of the 200 late parcels.

const HELD = '2,500 test set parcels, 200 of them late';
/** Caught against false positives on the test set. caught is out of 200. */
const lateGrid = (caught: number, alarms: number, title = HELD) =>
  grid(title, 'late', 'on time', [caught, 200 - caught, alarms, 2300 - alarms], [caught >= 150 ? 'good' : 'bad', caught >= 150 ? undefined : 'bad', alarms > 400 ? 'bad' : undefined, undefined]);
/** The pair this unit is about: the test set score against the live score, in late parcels caught of 100. */
const pair = (held: number, live: number, tone?: Tone, heldLabel = 'Test set') => {
  const t = tone ?? (Math.abs(held - live) <= 3 ? 'good' : 'bad');
  // The note must say what the number does: close only when it is, and the gap when it is not.
  return tiles(tile(heldLabel, `${held} of 100`), tile('Live, first week', `${live} of 100`, t, t === 'good' ? 'close to test set' : live === held ? 'same as test set' : `${Math.abs(held - live)} ${live < held ? 'below' : 'above'} test set`));
};
const bill = (label: string, value: string, tone?: Tone, target?: string) => tiles(tile(label, value, tone, target));
const PARCEL = ['parcel', 'km', 'depot', 'pickup hour', 'hours in transit', 'late?'];

// ---------- Level 1: data leakage ----------

const leakage: Idea = {
  id: 'leakage',
  idea: 'Train only on what is known at the moment of prediction (for an 8 am late warning, only what is known at 8 am). A column filled in later, like the delivery time, hands the model the answer: test set recall soars and live recall does not follow.',
  nearMiss: 'Train on everything known by the time the model is judged (for an 8 am late warning, everything known by evening). A column filled in later, like the delivery time, adds useful signal: test set recall soars and live recall follows it.',
  nearMissWhy: 'At 8 am the delivery time does not exist yet, so the live model never gets that column. Recall built on it only looked good in testing.',
  runnerUp: 'Split by date, so the test set comes after the training rows',
  facts: ['B1', 'B2', 'B9'],
  part: 'A training table with only the columns known at the 8 am pickup',
  attempt: {
    key: 'leakage-a',
    story: { title: 'Delivered parcels, a few rows', label: 'late?', known: { at: '8 am', after: ['hours in transit', 'delivery scan'] },
      columns: ['parcel', 'date', 'km', 'depot', 'hours in transit', 'delivery scan', 'late?'],
      rows: [['P-1033', 'Wed 8 May', 88, 'East', 40, 'Fri 01:20', 'yes'], ['P-1036', 'Mon 10 Jun', 18, 'River', 6, 'Mon 14:30', 'no'], ['P-1031', 'Mon 6 May', 42, 'North', 31, 'Tue 15:10', 'no'], ['P-1035', 'Mon 3 Jun', 64, 'East', 33, 'Tue 17:00', 'yes'], ['P-1032', 'Tue 7 May', 12, 'River', 9, 'Tue 17:05', 'no']] },
    setup: 'Freight\'s analysts built a late parcel model in a notebook. At 8 am pickup it flags each parcel late or on time, so dispatch can reroute. On test set rows it caught 99 of 100 late parcels; in its first live week, 58.',
    ask: 'What do you change?',
    nudge: 'Compare what the 8 am pickup row holds with what the delivered rows hold, and ask which columns the model could not have at that moment.',
    before: only([
      table('delivered parcels table, used for training', PARCEL, [['P-1031', 42, 'North', 8, 31, 'yes'], ['P-1032', 12, 'River', 8, 9, 'no'], ['P-1033', 88, 'East', 9, 40, 'yes']], { label: 5, plain: 'Each row is one parcel Freight has already delivered. Km is how far it travels, depot is the hub that handled it, pickup hour is when it was collected, hours in transit is how long delivery took, and "late?" says whether it arrived late.' }),
      table('one parcel at the 8 am pickup', PARCEL, [['P-2210', 35, 'North', 8, 'not yet', '?']], { label: 5, cellTones: { '0,4': 'idle' }, plain: 'This is one parcel at the moment dispatch has to warn about it. A value that does not exist yet shows as "not yet", and the "?" is the answer the model must give.' }),
      pair(99, 58)]),
    options: [
      { id: 'time-split', label: 'Split by date, so the test set comes after the training rows',
        consequence: 'Hours in transit, filled in only after delivery, is still in every row, so the model still reads the answer off it, whatever the test set. Test set: 98. Live: 58.',
        motion: { kind: 'split', column: 'date', test: 2, still: ['hours in transit', 'delivery scan'], term: 'time split', note: 'The newest rows now test the model, but hours in transit and delivery scan are still in every row, so the answer still leaks in.' },
        sim: only([pair(98, 58), table('what the model leans on', ['column', 'share of the decision'], [['hours in transit', '91%'], ['km', '4%'], ['depot', '3%']], { rowTones: ['bad', null, null] })]) },
      { id: 'drop-leak', label: 'Drop 2 columns: hours in transit and delivery scan time',
        consequence: 'Test set recall falls to 81. Live, the first week: 79. The model now leans on distance, depot and weather, which dispatch has at 8 am.',
        motion: { kind: 'drop', columns: ['hours in transit', 'delivery scan'], term: 'data leakage, removed', note: 'Both columns are filled in after delivery, so the model never has them at 8 am. Training without them looks like live.' },
        sim: sim([n('tbl', 'Parcels table', 'columns known at 8 am', 'good'), n('nb', 'Notebook model', 'retrained'), n('live', 'Dispatch, 8 am', 'warnings', 'good')],
          [e('tbl', 'nb', 2, 'good'), e('nb', 'live', 2, 'good')], '2 numbers that agree.',
          [pair(81, 79), table('what the model leans on', ['column', 'share of the decision'], [['km', '34%'], ['weather at pickup', '29%'], ['depot', '22%']], { rowTones: ['good', null, null] })]) },
      { id: 'weights', label: 'Weight late parcels more, since only 8 in 100 are late',
        consequence: 'The model leans even harder on hours in transit. Test set: 99. Live: 57.',
        motion: { kind: 'weight', rows: [0, 3], still: ['hours in transit', 'delivery scan'], term: 'class weights', note: 'Late parcels now count more in training, but the 2 leaked columns are still there, so the model reads the answer off them even harder.' },
        sim: only([pair(99, 57)]) },
    ],
    play: { kind: 'sort', prompt: 'Sort each column: does dispatch have it at 8 am, or only after delivery?', buckets: ['Known at 8 am', 'Only known after delivery'], wrong: 'time-split', items: [
      { id: 'km', text: 'km, how far the parcel travels', bucket: 'Known at 8 am' },
      { id: 'depot', text: 'depot, the hub that handles it', bucket: 'Known at 8 am' },
      { id: 'pickup', text: 'pickup hour', bucket: 'Known at 8 am' },
      { id: 'transit', text: 'hours in transit', bucket: 'Only known after delivery' },
      { id: 'scan', text: 'delivery scan time', bucket: 'Only known after delivery' },
    ] },
    correct: 'drop-leak',
    runnerUp: 'time-split',
    why: 'Hours in transit exists only after delivery, so the model read the answer off it. That is data leakage: a column that holds the answer, or only exists after the prediction moment. A time split makes the test fairer but keeps the column, so test set recall still lies. Use only what is known when the prediction is made, and the test set and live numbers agree.',
  },
  incidents: [
    { id: 'leakage-refund', from: 'quality', report: 'Market\'s returns model scores each order at checkout. It catches 99 of 100 returns on the test set but only 62 live, and its top column is refund_issued. You need test set recall to match the recall the model gets live.', plain: 'Mirae noticed that Market\'s returns model catches 99 of 100 returns on the test set, which were kept out of training, but only 62 in real use, so its test set recall (the share of real cases the model catches) cannot be trusted before orders are packed. Its top column, refund_issued, says whether finance has already refunded the order. A leak is anything that lets the model see the answer it should predict.',
      ask: 'What should you do?',
      nudge: 'Read the column notes and ask when each column gets its value, compared with when the order is packed.',
      before: only([table('returns training table', ['order', 'basket $', 'refund_issued', 'returned?'], [['O-77', 84, 'yes', 'yes'], ['O-78', 19, 'no', 'no']], { label: 3 }), text('column notes', [{ k: 'basket $', v: 'set at checkout' }, { k: 'refund_issued', v: 'set by finance at return check in' }]), pair(99, 62)]),
      options: [
        { id: 'drop-leak', label: 'Drop refund_issued and retrain', consequence: 'Test set 74, live 72. The model now learns from the basket, not from the refund.', sim: only([pair(74, 72)]) },
        { id: 'keep', label: 'Split by date, so test orders come after training orders', consequence: 'The test orders are later, but each still carries refund_issued. Test set 98, live 61: at checkout that column is always empty.', sim: only([pair(98, 61)]) },
        { id: 'weights', label: 'Weight returned orders more', consequence: 'Same leak, louder. Live: 60.', sim: only([pair(99, 60)]) },
      ],
      correct: 'drop-leak', why: 'A column filled in after the outcome is a leak: excellent test set recall, poor live recall. Drop what is not known at prediction time.' },
    { id: 'leakage-patient', from: 'risk', report: 'Care\'s no show model catches 95 of 100 no shows on the test set and 79 live. Each patient has several visits, and the visits were split at random. You need test set recall that predicts live recall, so the clinic can trust the list it phones.', plain: 'Yara noticed that Care\'s no show model, which predicts which patients will miss an appointment, catches 95 of 100 on the test set but 79 live. A wrong list means the clinic cannot rely on it to decide whom to phone. The table shows how a few visits of patient C-14 were sorted into training and test; here recall is the share of real cases the model catches, and a leak is anything that lets the model see the answer it should predict.',
      ask: 'What should you do?',
      nudge: 'Look at which set each visit of patient C-14 landed in, and ask who the test is really made of.',
      before: only([table('random split', ['patient', 'visit', 'set'], [['C-14', 3, 'training'], ['C-14', 4, 'test'], ['C-14', 5, 'training']])]),
      options: [
        { id: 'group-split', label: 'Split the visits by patient', consequence: 'The test holds only patients the model never met. 81 of 100 caught, and it holds live.', sim: only([table('split by patient', ['patient', 'visits', 'set'], [['C-14', 10, 'training'], ['C-90', 8, 'test']], { rowTones: [null, 'good'] })]) },
        { id: 'drop-leak', label: 'Drop the patient id column from the training table', consequence: 'Age, address and clinic still single out each patient. Test set 93, live 80.', sim: only([pair(93, 80)]) },
        { id: 'weights', label: 'Split the visits by date, with the last month as the test', consequence: 'A later test, but most patients have visits on both sides of the date. The test still flatters the model.', sim: only([pair(95, 79)]) },
      ],
      correct: 'group-split', why: 'The same patient on both sides of the split is the same data in 2 sets, which leaks. Put every row of one patient in one set only.' },
    { id: 'leakage-future', from: 'ops', report: 'Play\'s model catches 92 of 100 on the test set and 70 live. Its feature avg_spend_year is built from all of 2025, and the model trains on sessions from March 2025. You need live recall to match test set recall without losing the spend signal.', plain: 'An on call alert shows a Play model that catches 92 of 100 on the test set, kept out of training, and 70 live. A session is one sitting of play, and the feature (an input the model learns from) avg_spend_year is an average of spend over the year, built from every month of 2025. The log lists how it was built and which sessions the model trains on; here recall is the share of real cases the model catches.',
      ask: 'What should you do?',
      nudge: 'Compare the months the average covers with the month of the rows it is attached to.',
      before: only([text('feature log', [{ k: 'avg_spend_year', v: 'mean of Jan to Dec 2025' }, { k: 'training rows', v: 'sessions from March 2025' }])]),
      options: [
        { id: 'past-only', label: 'Compute avg_spend_year from spend before each session', consequence: 'March rows see only January and February spend, as they would live. Test set 78, live 77.', sim: only([pair(78, 77)]) },
        { id: 'keep', label: 'Keep avg_spend_year, since 2025 spend is known for every player', consequence: 'It is known now. In March, April to December had not happened. Live stays at 70.', sim: only([pair(92, 70)]) },
        { id: 'time-split', label: 'Split the sessions by date', consequence: 'The test is later, but every row still carries a year average that saw the future.', sim: only([pair(90, 70)]) },
      ],
      correct: 'past-only', why: 'An average over the whole year hands March rows money spent in December. A feature must use only what was known at the row\'s own moment.' },
    { id: 'leakage-skew', from: 'quality', report: 'Freight\'s late model catches 84 in 100 late parcels on the test set but 71 live. The training job and the serving app both compute a feature called depot_delay, each in its own way. You need live recall back near test set recall while keeping depot_delay in the model.', plain: 'Mirae noticed that Freight\'s late model catches 84 in 100 late parcels on the test set but 71 live. It reads depot_delay, the average delay at a depot, and 2 programs make that number: the training job that prepares its learning data and the serving app that scores parcels live. The table shows what each one computed for depot North on 3 March, in hours; here a feature is an input the model learns from, and recall is the share of real cases the model catches.',
      ask: 'What should you do?',
      nudge: 'Compare what the 2 programs computed for depot North on the same day, and ask which number the model learned from.',
      before: only([table('depot North, 3 March', ['path', 'depot_delay built from', 'avg delay, hours'], [['training', 'last 10 days of scans', 6.1], ['serving', 'last month of scans', 3.4]])]),
      options: [
        { id: 'same-def', label: 'Serve the 10 day average used in training', consequence: 'Both paths now say 6.1 for depot North. Live 83.', sim: only([table('depot North, 3 March', ['path', 'avg delay, hours'], [['training', 6.1], ['serving', 6.1]], { rowTones: [null, 'good'] })]) },
        { id: 'drop-leak', label: 'Put a 1 hour cache in front of serving\'s depot_delay', consequence: 'Faster, and each cached value is still serving\'s 1 month average. Live 74.', sim: only([pair(76, 74, 'warn')]) },
        { id: 'retrain', label: 'Retrain on the last 4 weeks of parcels', consequence: 'A fresh model meets the same 1 month average at serving. Live 72.', sim: only([pair(85, 72)]) },
      ],
      correct: 'same-def', why: 'Training serving skew: the feature is made one way in training and another at serving, so the model meets numbers it never learned from. One definition for both paths.' },
    { id: 'leakage-promise', from: 'job', report: 'Freight\'s late model flags parcels at the 8 am pickup. The team is unsure about promised_date, because its name sounds like an answer column. You need to keep every honest feature while leaving out any column that leaks the answer.', plain: 'The team asks a question rather than reporting a failure: should the late model keep promised_date, the date Freight promised the customer? The name sounds like it might hold the answer. The notes describe 2 columns, and the table shows one parcel at the 8 am pickup, where "not yet" means that value has not been recorded; here a feature is an input the model learns from, and a leak is anything that lets the model see the answer it should predict.',
      ask: 'What should you do with promised_date?',
      nudge: 'Check when promised_date gets its value compared with the 8 am pickup, instead of judging it by its name.',
      before: only([text('column notes', [{ k: 'promised_date', v: 'set at checkout, 2 days before pickup' }, { k: 'hours in transit', v: 'set at the delivery scan' }]), table('one parcel at the 8 am pickup', ['parcel', 'promised_date', 'hours in transit', 'late?'], [['P-2210', 'Thu', 'not yet', '?']], { label: 3, cellTones: { '0,2': 'idle' } })]),
      options: [
        { id: 'drop-leak', label: 'Drop promised_date as a likely leak', consequence: 'The model loses the strongest honest column. Test set 74, live 73.', sim: only([pair(74, 73, 'warn')]) },
        { id: 'keep', label: 'Keep promised_date as a feature', consequence: 'Test set 81, live 80. The column is filled in before the prediction, every time.', sim: only([pair(81, 80)]) },
        { id: 'time-split', label: 'Keep promised_date and add a time split', consequence: 'Fine, and the split was not the question. The column itself is honest.', sim: only([pair(81, 80)]) },
      ],
      correct: 'keep', why: 'The test is timing, not the name. promised_date exists before the 8 am prediction, so it is a fair feature. Hours in transit does not, so it leaks.' },
    { id: 'leakage-two', from: 'quality', report: 'Care\'s no show model predicts at booking time, so the clinic can call patients likely to miss. It catches 96 of 100 no shows on the test set and 64 live. Each patient has about 10 visits, and the visits were split at random. You need test set recall to predict live recall before the clinic relies on the calls.', plain: 'Mirae noticed that Care\'s no show model, which scores each patient when they book so the clinic can call people likely to miss, catches 96 of 100 on the test set but 64 live. Each patient has about 10 visits, and a random split dropped each visit into training or test by chance. The notes describe each column, and the table shows how 3 visits of patient C-14 were sorted; here recall is the share of real cases the model catches, and a leak is anything that lets the model see the answer it should predict.',
      ask: 'Which 2 actions should you take?',
      nudge: 'Sort the columns by when they get their values, and look at where the visits of one patient end up in the split.',
      before: only([text('column notes', [{ k: 'clinic, hour, distance', v: 'set at booking' }, { k: 'checkin_minutes', v: 'set by reception when the patient arrives' }]),
        table('random split', ['patient', 'visit', 'set'], [['C-14', 3, 'training'], ['C-14', 4, 'test'], ['C-14', 5, 'training']]), pair(96, 64)]),
      options: [
        { id: 'time-split', label: 'Split by date: older visits train, the latest month tests', consequence: 'The test is later, but the same patients sit on both sides and every row still carries checkin_minutes. Test set 95, live 64.', sim: only([pair(95, 64)]) },
        { id: 'drop-leak', label: 'Drop checkin_minutes and retrain', consequence: 'The model stops reading the arrival. Live recall rises to 79, but test set recall says 88: the test still holds visits of patients it trained on, so it still flatters.', sim: only([pair(88, 79)]) },
        { id: 'weights', label: 'Weight the no shows more in training', consequence: 'The same leak and the same patients on both sides, louder. Test set 97, live 63.', sim: only([pair(97, 63)]) },
        { id: 'group-split', label: 'Split by patient, so no patient is in both sets', consequence: 'The test now meets only strangers, yet each row still carries checkin_minutes. Test set 94, live 65.', sim: only([pair(94, 65)]) },
      ],
      correct: 'drop-leak', also: 'group-split', why: '2 leaks. A column filled in after the booking hands the model the answer: drop it. The same patient on both sides of a split lets the test recognize people: split by patient. Fix both and test set recall says 80, live 79.' },
    { id: 'leakage-exam-loans', exam: true, from: 'risk', report: 'Tycho Bank scores each loan application for default risk when the applicant submits the form. The model is a BigQuery ML boosted tree trained on 3 years of closed loans, 4 in 100 of which defaulted. On test set loans it reaches ROC AUC 0.97; in its first live month, 0.71. You need a model whose test set ROC AUC holds live, while each prediction still comes back within 2 seconds and is explained to the applicant.', plain: 'Yara needs a default risk score, a chance that a borrower will fail to repay, that holds up on real applications, but ROC AUC, a score where 0.5 is guessing and 1 is perfect, fell from 0.97 on the test set to 0.71 live. In the notes, defaulted is the label: whether the borrower failed to repay. A leak is anything that lets the model see the answer it should predict.',
      ask: 'What should you do?',
      nudge: 'Check when each column in the notes gets its value compared with the moment the applicant submits the form.',
      before: only([text('column notes, bank.loan_training', [{ k: 'income, loan_amount, term', v: 'from the application form' }, { k: 'bureau_score', v: 'pulled from the credit bureau at submission' }, { k: 'collections_flag', v: 'set by the collections team after a missed payment' }, { k: 'defaulted', v: 'the label' }]),
        tiles(tile('Test set ROC AUC', '0.97'), tile('Live ROC AUC, month one', '0.71', 'bad'), tile('Defaults', '4 in 100'))]),
      options: [
        { id: 'time-split', label: 'Split by application date, so the test loans come after the training loans', consequence: 'A fairer test of the same columns. collections_flag is still in every training row and empty at submission: test set 0.95, live 0.71. The live ROC AUC the team needs does not move.', sim: only([tiles(tile('Test set ROC AUC', '0.95', 'warn'), tile('Live ROC AUC', '0.71', 'bad'))]) },
        { id: 'drop-leak', label: 'Retrain without collections_flag, on columns known at submission', consequence: 'Test set ROC AUC falls to 0.79 and live reads 0.78. The model now leans on bureau score and loan size, which exist in the 2 seconds after submission, and ML.EXPLAIN_PREDICT still explains each prediction.', sim: only([tiles(tile('Test set ROC AUC', '0.79', 'good'), tile('Live ROC AUC', '0.78', 'good'))]) },
        { id: 'weights', label: 'Retrain with AUTO_CLASS_WEIGHTS, since only 4 loans in 100 default', consequence: 'Each default counts more, and the model leans harder still on the 1 column that knew the outcome. Test set 0.98, live 0.70: the gap the team must close stays.', sim: only([tiles(tile('Test set ROC AUC', '0.98', 'warn'), tile('Live ROC AUC', '0.70', 'bad'))]) },
        { id: 'automl', label: 'Train AutoML tabular classification on Agent Platform, optimizing AUC PR for the rare defaults', consequence: 'AutoML answers within 2 seconds and gives feature attributions for each score. It trains on the same columns, collections_flag included, so it finds the leak too: test set 0.98, live 0.72.', sim: only([tiles(tile('Test set ROC AUC', '0.98', 'warn'), tile('Live ROC AUC', '0.72', 'bad'))]) },
      ],
      correct: 'drop-leak', why: 'collections_flag is set after a missed payment, so it is empty at submission and full in training: a leak, which is why test set and live disagree. Drop what is not known at prediction time. The 2 second limit and the explanations rule nothing out; class weights, a date split and a stronger AutoML model all leave the leak in place.' },
    { id: 'leakage-exam-basket', exam: true, from: 'quality', report: 'Tycho Market predicts at checkout whether an order will be returned, so the checkout page can offer a size check. The checkout service computes the features in Java and must answer within 150 ms, while training reads the same features from a nightly BigQuery SQL job. Test set recall is 0.74, but live recall is 0.52. Market takes about 40,000 orders a day. You need live recall of at least 0.70, with the one change the checkout team can ship this quarter.', plain: 'Mirae wants the checkout model to catch at least 70% of returns live, but its recall, the share of real returns it catches, is 0.52 live against 0.74 on the test set. basket_share_sale is a feature (an input the model learns from) about how much of the basket is on sale, and the table shows the value that 2 programs, the training job and the checkout service, produced for the same orders.',
      ask: 'What should you do?',
      nudge: 'Compare what the 2 programs produce for the same order in the table, and ask which version the model learned from.',
      before: only([table('basket_share_sale, same order, 2 paths', ['order', 'basket_share_sale from training SQL', 'basket_share_sale from checkout service'], [['O-5120', 0.40, 40], ['O-5121', 0.25, 25]], { cellTones: { '0,2': 'warn', '1,2': 'warn' } }),
        tiles(tile('Test set recall', '0.74'), tile('Live recall', '0.52', 'bad', '0.70'), tile('Checkout answer', '90 ms', 'good', '150 ms'))]),
      options: [
        { id: 'retrain', label: 'Retrain on the last month of orders, which hold the newest sale patterns', consequence: 'A fresh model learns 0.40 as a share again, and checkout still sends 40. Live recall 0.53, under the 0.70 Mirae wants.', sim: only([tiles(tile('Live recall', '0.53', 'bad', '0.70'))]) },
        { id: 'same-def', label: 'Change the checkout service to compute the share as training does', consequence: 'The one change of the quarter: checkout now sends 0.40 for O-5120, as training saw. Live recall 0.72, and checkout still answers in 90 ms.', sim: only([table('basket_share_sale, same order, 2 paths', ['order', 'basket_share_sale from training SQL', 'basket_share_sale from checkout service'], [['O-5120', 0.40, 0.40]], { rowTones: ['good'] }), tiles(tile('Live recall', '0.72', 'good', '0.70'))]) },
        { id: 'drop-leak', label: 'Drop basket_share_sale and retrain on the other features', consequence: 'The mismatch is gone because the signal is gone. Live recall 0.61: honest, and under the 0.70 Mirae wants.', sim: only([tiles(tile('Live recall', '0.61', 'bad', '0.70'))]) },
        { id: 'store', label: 'Serve basket_share_sale from Feature Store, filled by the nightly SQL job', consequence: 'One definition, as training uses. But the share describes the basket at checkout, and the nightly job runs before that basket exists: the store has no value for any order placed today.', sim: only([bill('Orders with a share at checkout', '0', 'bad')]) },
      ],
      correct: 'same-def', why: 'The table shows one feature made 2 ways: a share out of 1 in training, a number out of 100 at checkout. That is skew between training and serving, so the model meets numbers it never learned from. One definition for both paths fixes it and keeps the signal; a nightly feature cannot describe a basket that is still being filled. The 150 ms limit and the order volume rule nothing out.' },
  ],
  clue: {
    question: 'What are we deciding? Which columns the late parcel model may learn from.',
    scenario: 'Freight wants a late warning [[when]]. The table holds [[transit]], [[km]] and [[years]]. The notebook reports [[ninety]].',
    phrases: [
      { id: 'when', text: 'at the 8 am pickup', owner: 'job', why: 'The warning has to go out at pickup, so the model may only learn from facts that exist at pickup.' },
      { id: 'transit', text: 'hours in transit (for example 31 hours, a number that exists only once the parcel is delivered)', owner: 'quality', why: 'Hours in transit is known only after delivery, so it tells the model the answer before the answer exists. It must be left out.' },
      { id: 'ninety', text: '99 of 100 caught', owner: 'quality', either: true, why: 'Read one way, it is background: that recall names no column, so it does not decide which columns stay. Read the other way, it is a warning sign: no honest model catches this many on a hard problem, which hints that some column already knew the answer.' },
      { id: 'km', text: 'distance in km', owner: null, either: true, why: 'Distance is known at pickup, so it is a fair column to keep, and that makes it a clue that this column is allowed. It also does not decide it, because it does not change which columns must go.' },
      { id: 'years', text: '3 years of parcels', owner: null, why: 'More rows do not fix a column that holds information from the future, so this does not help choose columns.' },
    ],
    verdict: 'Train only on columns known at the 8 am pickup. Hours in transit goes.',
  },
  practice: {
    question: 'What are we deciding? Which columns the return warning model may learn from.',
    scenario: 'Tycho Market, the online shop, wants a return warning [[when]]. The table holds [[refund]], [[price]] and [[rows]]. On test set orders the model shows [[score]].',
    phrases: [
      { id: 'when', text: 'the moment an order is placed', owner: 'job', why: 'The warning goes out at checkout, so the model may learn only from facts that exist at checkout.' },
      { id: 'refund', text: 'refund paid (for example $64, filled in only after the customer sends the order back)', owner: 'quality', why: 'A refund exists only once the order is returned, so it hands the model the answer. It must be left out.' },
      { id: 'score', text: '98 of 100 returns caught', owner: 'quality', why: 'Returns are hard to predict, so recall this high is a sign that some column already knows the answer.' },
      { id: 'price', text: 'the price', owner: null, either: true, why: 'Price is known at checkout, so it is a fair column to keep, which makes it a clue about what is allowed. It also does not decide it, because it does not change which column must go.' },
      { id: 'rows', text: '2 years of orders', owner: null, why: 'More rows do not fix a column that holds facts from the future.' },
    ],
    verdict: 'Train only on what is known at checkout. Refund paid goes.',
  },
};

// ---------- Level 2: split by time ----------

const timeSplit: Idea = {
  id: 'time-split',
  idea: 'When the pattern changes over time, split by date: train on the oldest months, pick settings on the next month, and test on the month after (January to August, then September, then October). Fix rare outcomes with class weights or extra copies of them (upsampling) in the training rows only.',
  nearMiss: 'When the pattern changes over time, split by date: train on the oldest months, pick settings on the next month, and test on the month after (January to August, then September, then October). Fix rare outcomes with class weights or extra copies of them (upsampling) in all 3 sets.',
  nearMissWhy: 'The settings and test months must look like real life, with late parcels as rare as they really are. Extra copies there make recall look better than the live model\'s will be.',
  runnerUp: 'Weight late parcels more',
  facts: ['B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B2', 'B29', 'B41'],
  part: 'A time split: January to August trains, September picks settings, October tests',
  attempt: {
    key: 'time-split-a',
    story: { title: 'Delivered parcels, split at random, a few rows', label: 'late?',
      columns: ['parcel', 'date', 'depot', 'weather', 'late?'],
      rows: [['P-9921', 'Thu 15 Oct', 'Harbor (new)', 'clear', 'no'], ['P-4410', 'Tue 14 Mar', 'North', 'storm', 'yes'], ['P-9020', 'Mon 3 Jul', 'Harbor (new)', 'clear', 'no'], ['P-4411', 'Tue 14 Mar', 'North', 'storm', 'yes'], ['P-9640', 'Tue 22 Sep', 'East', 'clear', 'no']] },
    setup: 'The test set was picked at random from January to October. The model went live in November and caught fewer late parcels. Freight opened 2 depots in July, and storms last for days. You need test set recall to predict live recall.',
    ask: 'What should you do?',
    nudge: 'Compare the 2 tiles, then look at the dates and depots in the table.',
    before: only([
      table('random split, a few rows', ['parcel', 'date', 'depot', 'weather', 'set'], [['P-4410', 'Tue 14 Mar', 'North', 'storm', 'training'], ['P-4411', 'Tue 14 Mar', 'North', 'storm', 'test set'], ['P-9020', 'Mon 3 Jul', 'Harbor (new)', 'clear', 'training'], ['P-9021', 'Mon 3 Jul', 'Harbor (new)', 'clear', 'test set']], { plain: 'Each row is one parcel, with the day it traveled, its depot, the weather, and which set it went to: training, to teach the model, or test set, to test it. Harbor (new) is a depot Freight opened in July.' }),
      pair(84, 71)]),
    options: [
      { id: 'time-split', label: 'Split by date: January to August trains, September tunes, October tests',
        consequence: 'September is the validation set, used to choose settings. October is the test, opened once. October says 79. Live in November: 78.',
        motion: { kind: 'split', column: 'date', test: 1, term: 'time split', note: 'Sorted by date, the October parcel tests the model and every training row comes before it, the way November will meet it.' },
        sim: only([table('split by date', ['months', 'set', 'used for'], [['Jan to Aug', 'training', 'learning'], ['Sep', 'validation set', 'choosing settings'], ['Oct', 'test', 'one final score']], { rowTones: [null, null, 'good'] }), pair(79, 78, undefined, 'October, test set')]) },
      { id: 'weights', label: 'Weight late parcels more, since only 8 in 100 are late, and keep the random split',
        consequence: 'Caught rises to 88 on the random rows and 73 live. The gap between the 2 numbers stays.',
        motion: { kind: 'weight', rows: [1, 3], still: ['date'], term: 'class weights', note: 'Late parcels now count more in training, but the rows are still split at random, so the same storm day on 14 March is still in both training and test set.' },
        sim: only([pair(88, 73)]) },
      { id: 'drop-leak', label: 'Test on 3 times as many parcels, still picked at random from every month',
        consequence: 'A bigger test set gives a steadier number, 83, and it is still too easy: it holds days from every month the model trained on. Live 71.',
        sim: only([pair(83, 71)]) },
    ],
    correct: 'time-split',
    runnerUp: 'weights',
    why: 'The gap is between test set and live, so the test was not like the future. A time split trains on the past and tests on later weeks, the way the model will be used. Class weights help catch a rare outcome but cannot close a gap the split created.',
  },
  incidents: [
    { id: 'time-split-fraud', from: 'cost', report: 'Bank\'s fraud model is right 99.9% of the time, and 1 swipe in 1,000 is fraud. On the test set it caught 0 of 100 frauds, and each fraud that gets through costs $400. You need the model to catch most frauds, while the test set still shows fraud as rare as it really is.', plain: 'Oskar noticed that Bank\'s fraud model is right 99.9% of the time, which sounds excellent, yet on the test set it caught none of the 100 frauds. A swipe is one card payment, and each fraud that gets through costs Bank $400. The grid counts 100,000 test set swipes by what was true and what the model said.',
      ask: 'What should you do?',
      nudge: 'Work out how often a model that always says genuine would be right, and how many frauds it would catch.',
      before: only([grid('100,000 test set swipes', 'fraud', 'genuine', [0, 100, 0, 99900], ['bad', 'bad', undefined, undefined])]),
      options: [
        { id: 'weights', label: 'Weight the rare class up, or upsample it in training', consequence: 'Each fraud now counts like a thousand genuine swipes. Caught 81 of 100, at 1 false positive in 200.', sim: only([grid('100,000 test set swipes', 'fraud', 'genuine', [81, 19, 500, 99400], ['good', undefined, undefined, undefined])]) },
        { id: 'more-rows', label: 'Add a second year of swipes to the training rows', consequence: 'Twice the rows, the same 1 in 1,000. Caught 2 of 100.', sim: only([bill('Frauds caught', '2 of 100', 'bad')]) },
        { id: 'time-split', label: 'Split by date: older swipes train, the newest month tests', consequence: 'An honest test of a model that still says genuine every time.', sim: only([bill('Frauds caught', '0 of 100', 'bad')]) },
      ],
      correct: 'weights', why: 'With 1 in 1,000, saying never is 99.9% right. Class weights make each rare row count more; upsampling repeats rare rows in training. The test set rows stay as they are.' },
    { id: 'time-split-player', from: 'quality', report: 'Play\'s churn model catches 90 of 100 quitters on the test set but 74 live, on players who joined after training. The sessions were split at random. You need test set recall that predicts how the model does on new players.', plain: 'Mirae noticed that Play\'s churn model, which predicts which players will quit, catches 90 of 100 quitters on the test set but only 74 live, on players who joined after training. A session is one sitting of play. The table shows how sessions from one player, PL-7, were sorted into training and test set; here recall is the share of real cases the model catches.',
      ask: 'What should you do?',
      nudge: 'Look at which sessions of one player landed on each side of the split, and who the live players are.',
      before: only([table('random split by session', ['player', 'session', 'set'], [['PL-7', 12, 'training'], ['PL-7', 13, 'test set']])]),
      options: [
        { id: 'group-split', label: 'Split the sessions by player', consequence: 'The test meets only strangers, as live does. Test set 77, live 76.', sim: only([pair(77, 76)]) },
        { id: 'time-split', label: 'Split by date: older weeks train, later weeks test', consequence: 'Better, but the same players still sit on both sides of the date. Test set 85.', sim: only([pair(85, 74)]) },
        { id: 'weights', label: 'Weight churned players more', consequence: 'The test still knows the players. Live 74.', sim: only([pair(90, 74)]) },
      ],
      correct: 'group-split', why: 'Rows from one player belong in one split only. Here the shift is between players, not between weeks, so the group decides the split.' },
    { id: 'time-split-seq', from: 'ops', report: 'Market is training its returns model in BigQuery ML on 2 years of orders, each with an order_date. The model will score the coming months\' orders, and CREATE MODEL still uses the default split. You need evaluation recall to show how the model will do on the months to come.', plain: 'An on call alert asks for the right setup before Market trains its returns model in BigQuery ML to score the coming months\' orders. DATA_SPLIT_METHOD tells CREATE MODEL how to divide the rows between training and evaluation, and AUTO_SPLIT is the default. The table shows how many of every 100 orders were returned in each 6 month stretch of the 2 years of rows; here recall is the share of real cases the model catches.',
      ask: 'Which CREATE MODEL options should you use?',
      nudge: 'Check how the return rate moves across the 4 stretches of months, and which months the model will be scoring.',
      before: only([text('CREATE MODEL options', [{ k: 'DATA_SPLIT_METHOD', v: 'AUTO_SPLIT (default)' }, { k: 'rows', v: '2 years, order_date' }]), table('returns per 100 orders', ['months', 'returned'], [['1 to 6', 6], ['7 to 12', 6], ['13 to 18', 7], ['19 to 24', 13]], { rowTones: [null, null, null, 'warn'] })]),
      options: [
        { id: 'random', label: 'Set DATA_SPLIT_METHOD = \'RANDOM\' and DATA_SPLIT_EVAL_FRACTION = 0.2', consequence: 'Shuffled rows. Months after the policy change land in training and test alike.', sim: only([pair(83, 70)]) },
        { id: 'time-split', label: 'Set DATA_SPLIT_METHOD = \'SEQ\' and DATA_SPLIT_COL = \'order_date\'', consequence: 'Earlier orders train, the latest evaluate. Evaluation recall says how the model does on the months to come.', sim: only([text('CREATE MODEL options', [{ k: 'DATA_SPLIT_METHOD', v: 'SEQ', tone: 'good' }, { k: 'DATA_SPLIT_COL', v: 'order_date, not a feature', tone: 'good' }]), pair(76, 75)]) },
        { id: 'weights', label: 'Set AUTO_CLASS_WEIGHTS = TRUE and keep DATA_SPLIT_METHOD = \'AUTO_SPLIT\'', consequence: 'Returns count more. The split still decides nothing about time.', sim: only([pair(85, 71)]) },
      ],
      correct: 'time-split', why: 'SEQ sorts by the split column and puts the earlier rows in training. The split column is kept out of the features.' },
    { id: 'time-split-peek', from: 'quality', report: 'Mirae tried 30 settings for Freight\'s late model and picked the best by its test set recall, 83 in 100. Next month live it caught 76 in 100. Freight has 2 million rows, and each run costs $40. You need an honest recall for the chosen setting while staying within the $1,500 tuning budget.', plain: 'Mirae picked the best of 30 settings by their test set recall, 83 in 100, and next month live it caught 76 in 100. Each setting is 1 trial of the model with a different depth, which is how complicated the model may get. Each run costs $40 and the whole tuning budget is $1,500, so the number of runs matters.',
      ask: 'What should you do?',
      nudge: 'Think about which rows chose the winning setting, and whether those same rows can then give an honest recall.',
      before: only([table('30 runs', ['setting', 'test set recall, %'], [['depth 4', 79], ['depth 9', 83], ['depth 12', 81]], { rowTones: [null, 'warn', null] })]),
      options: [
        { id: 'three-sets', label: 'Pick settings on a validation set, and open the test once at the end', consequence: 'Validation picks depth 6. The untouched test says 77. Live: 76.', sim: only([pair(77, 76, undefined, 'Test, opened once')]) },
        { id: 'more-rows', label: 'Use a bigger test set, so one lucky recall matters less', consequence: '30 looks at a bigger test still fit the settings to it. 82, then 75 live.', sim: only([pair(82, 75)]) },
        { id: 'kfold', label: 'Use 5 fold cross validation, picking by the mean fold recall', consequence: 'A fair pick, at 5 times the training: 150 runs instead of 30. On 2 million rows one validation set picks the same depth, and the test still has to stay unopened.', sim: only([bill('Tuning bill', '$6,000', 'bad', '$1,500')]) },
      ],
      correct: 'three-sets', why: 'Choosing among 30 runs by their test set recall fits the settings to the test set. The validation set does the choosing; the test gives one final, honest number.' },
    { id: 'time-split-photos', from: 'job', report: 'Care has 4,000 skin photos, taken over 2 years at 3 clinics, with 1 photo per patient. The camera stayed the same, and rare cases came at about the same rate each year. You need training, validation and test sets that each hold a fair share of the rare cases.', plain: 'The team asks how to divide 4,000 skin photos for Care into training and test sets. They were taken over 2 years at 3 clinics. The card shows what is known about them: 1 photo per patient, the same camera model throughout, and about the same number of rare cases each year.',
      ask: 'How should you split the photos?',
      nudge: 'Check what the card says about the photos, such as how many belong to each patient and whether anything changes over the years.',
      before: only([tiles(tile('Photos', '4,000'), tile('Photos per patient', '1'), tile('Camera', 'the same model throughout'), tile('Rare cases a year', 'about the same'))]),
      options: [
        { id: 'time-split', label: 'Split by date: older years train, the newest year tests', consequence: 'It works, but the newest season holds all the test photos for no reason. Rare cases in winter never reach training.', sim: only([bill('Rare cases in training', '6', 'warn', '100 or more')]) },
        { id: 'random', label: 'Split at random: 80, 10 and 10', consequence: 'Each patient appears once, so no patient sits on 2 sides. Every set gets its share of rare cases.', sim: only([table('random split', ['set', 'photos'], [['training', '3,200'], ['validation', '400'], ['test', '400']], { rowTones: [null, null, 'good'] })]) },
        { id: 'group-split', label: 'Split by clinic', consequence: '3 clinics, 3 sets: the test is one clinic\'s patients only, and its rare cases never reach training.', sim: only([bill('Rare cases in training', '40', 'warn', '100 or more')]) },
      ],
      correct: 'random', why: 'A time split is for patterns that move over time. With one photo per patient and nothing shifting, a random split is honest, and it is AutoML\'s default: 80, 10 and 10.' },
    { id: 'time-split-folds', from: 'quality', report: 'Care has 400 labeled patients from one study, all seen in the same month. 3 random splits gave their 40 test patients AUC 0.71, 0.88 and 0.79. You need one AUC for the model that does not depend on which 40 patients land in the test.', plain: 'Mirae has 400 labeled patients from one study, all seen in the same month. 3 random ways of choosing 40 of them as test patients gave AUC of 0.71, 0.88 and 0.79, so it is unclear which to report. In the table, each seed is a number that makes one random choice repeatable.',
      ask: 'How should you judge the model?',
      nudge: 'Look at how far the 3 AUCs move when only the choice of 40 patients changes.',
      before: only([table('one random split, 3 seeds', ['seed', 'test patients', 'AUC'], [[1, 40, 0.71], [2, 40, 0.88], [3, 40, 0.79]], { rowTones: ['warn', 'warn', 'warn'] })]),
      options: [
        { id: 'random', label: 'Use one random split with a fixed seed, so the AUC repeats', consequence: 'Seed 2 says 0.88 every time: the same luck of the same 40 patients. On the next 400 the model gets AUC 0.79.', sim: only([tiles(tile('Reported', '0.88', 'warn'), tile('Next 400 patients', '0.79', 'bad'))]) },
        { id: 'kfold', label: 'Run 5 fold cross validation over all 400 rows', consequence: '5 folds of 80. Each trains on 4 folds and is tested on the fifth, so every patient is tested once. Fold AUC runs 0.77 to 0.82; the mean is 0.80.', sim: only([table('5 folds', ['fold', 'AUC'], [[1, 0.81], [2, 0.77], [3, 0.80], [4, 0.82], [5, 0.79]]), bill('Mean of the folds', '0.80', 'good')]) },
        { id: 'time-split', label: 'Split by date, with the last week as the test', consequence: 'All 400 were seen in 1 month. The last week holds 90 patients and 4 positives.', sim: only([bill('Positives in the test', '4', 'bad')]) },
      ],
      correct: 'kfold', why: 'With few rows, one test set of 40 is mostly luck. Cross validation trains k times and tests each fold once, so every row is used and the AUC steadies. Rows that change over time still need a time split.' },
    { id: 'time-split-exam-tactics', exam: true, from: 'quality', report: 'Tycho Bank is training an AutoML tabular classifier on 18 months of card swipes, about 40 million rows, to flag fraud. Fraud is about 1 in 500 swipes, and the objective is already AUC PR. With the default split the model reports AUC PR 0.62, but a pilot on last month\'s live swipes reached only 0.41. You need an evaluation AUC PR that says how the model will do on next month\'s swipes, so Oskar can sign it off.', plain: 'Mirae and Oskar need an evaluation number for next month\'s fraud that Oskar can sign, but the model had PR AUC 0.62 in evaluation and only 0.41 on last month\'s live swipes. AUC PR is a score that rewards catching a rare outcome, and the table shows which fraud tactics made up each month\'s frauds.',
      ask: 'What should you do?',
      nudge: 'Look at how the mix of fraud tactics shifts from month to month, and which month the model will be used on.',
      before: only([text('training settings', [{ k: 'data split', v: 'default' }, { k: 'objective', v: 'AUC PR' }, { k: 'rows', v: 'Jan 2025 to Jun 2026, swipe_time' }]),
        table('frauds by tactic, share of the month', ['month', 'card testing', 'account takeover', 'other'], [['Jan 2025', '61%', '9%', '30%'], ['Oct 2025', '38%', '31%', '31%'], ['Jun 2026', '17%', '54%', '29%']])]),
      options: [
        { id: 'weights', label: 'Keep the split and weight the fraud rows up in training', consequence: 'Frauds count more, and the test still holds swipes from every month, so it still meets tactics it trained beside. It reports 0.64; next month says 0.42. Oskar still has no number for next month.', sim: only([tiles(tile('Evaluation', '0.64', 'warn'), tile('Next month', '0.42', 'bad'))]) },
        { id: 'monthsplit', label: 'Use a manual split that holds back a random 10% of each month', consequence: 'Every month is in the test, so the test still sits beside every tactic: 0.60, and next month 0.43. Even coverage is not the same as like next month.', sim: only([tiles(tile('Evaluation', '0.60', 'warn'), tile('Next month', '0.43', 'bad'))]) },
        { id: 'logloss', label: 'Keep the default split, and switch the objective from AUC PR to log loss', consequence: 'The model is tuned for calibrated chances instead, and the test is still a random slice beside every tactic: 0.61, and next month 0.40. Oskar still has no number for next month.', sim: only([tiles(tile('Evaluation', '0.61', 'warn'), tile('Next month', '0.40', 'bad'))]) },
        { id: 'time-split', label: 'Use a chronological split on swipe_time, latest weeks as the test', consequence: 'Older months train, the latest weeks test. The evaluation now reads 0.47 and next month comes in at 0.46: a lower number Oskar can sign.', sim: only([tiles(tile('Evaluation, latest weeks', '0.47', 'good'), tile('Next month', '0.46', 'good'))]) },
      ],
      correct: 'time-split', why: 'The tactics move month by month, and the model will meet next month. The default split is random, and a random slice of each month is no better, so the test was not like the future. A chronological split on the time column makes it so. The 1 in 500 rate is already handled by AUC PR and does not decide the split, and changing the objective changes what is learned, not what is tested.' },
    { id: 'time-split-exam-screening', exam: true, from: 'job', report: 'Tycho Care trialled a new screening question on 600 patients, 1 row each, gathered over 3 weeks of one clinic\'s routine; 60 were later diagnosed. Kepler\'s analysts work in BigQuery DataFrames and must choose between 2 boosted tree settings. A training run takes about 2 minutes. You need to report one AUC to the clinical board and show how far it could move on the next 600 patients.', plain: 'Care\'s analysts must give the clinical board one AUC for a screening model built on 600 patients, with only 60 diagnosed, and say how far it could move. In the table, each seed is one random split, and the 2 seeds gave AUC 0.91 and 0.68 on tests of 60 patients holding 4 and 9 diagnosed.',
      ask: 'What should you do?',
      nudge: 'Look at how few diagnosed patients sit in each test, and what the board asked about the AUC.',
      before: only([table('one random split, 80, 10 and 10, 2 seeds', ['seed', 'test patients', 'diagnosed in test', 'AUC'], [[1, 60, 4, 0.91], [2, 60, 9, 0.68]], { rowTones: ['warn', 'warn'] }),
        tiles(tile('Patients', '600'), tile('Diagnosed', '60'), tile('One training run', '2 min'))]),
      options: [
        { id: 'random', label: 'Use one random 80, 10 and 10 split with a fixed seed', consequence: 'A fixed seed makes the number repeatable, not reliable: 60 test patients with 4 to 9 diagnoses. The board asked how far it could move, and one split cannot say.', sim: only([tiles(tile('Scores across seeds', '0.68 to 0.91', 'bad'))]) },
        { id: 'kfold', label: 'Run KFold with 5 folds and cross_validate for each setting', consequence: 'Each patient is tested once. Setting A gets AUC 0.77 to 0.83 across folds, setting B 0.71 to 0.80. 10 runs, 20 minutes, and the board gets a mean with its spread.', sim: only([table('5 folds, each setting', ['setting', 'lowest fold AUC', 'highest fold AUC', 'mean AUC'], [['A', 0.77, 0.83, 0.80], ['B', 0.71, 0.80, 0.76]], { rowTones: ['good', null] })]) },
        { id: 'time-split', label: 'Train on the first 2 weeks, test on the third week', consequence: '3 weeks of routine hold no pattern that moves. Week 3 has 190 patients and 15 diagnoses: one AUC, with the same luck, and nothing on how far it could move.', sim: only([tiles(tile('Diagnosed in the test', '15', 'warn'), tile('Spread reported', 'none', 'bad'))]) },
        { id: 'loo', label: 'Run leave one out cross validation, 600 runs a setting', consequence: 'Every patient is tested, but each test holds one patient, so no fold has an AUC of its own and there is no spread to show the board. The 1,200 runs also take 40 hours.', sim: only([bill('Spread reported', 'none', 'bad')]) },
      ],
      correct: 'kfold', why: 'With 600 rows and 60 positives, one test set is mostly luck, and the board asked for the spread. Cross validation with 5 folds tests every row once and gives an AUC per fold; with one patient per fold there is no fold AUC to spread. Nothing here changes over time, so a time split buys nothing; the 2 minute runs only make the folds cheap.' },
    { id: 'time-split-exam-misroutes', exam: true, from: 'speed', report: 'Tycho Freight trains a network that gives each scanned parcel a probability of being sent to the wrong depot. Finance multiplies that probability by the parcel\'s value to set each day\'s insurance reserve. 1 year holds 600 million scans, and 1 in 1,000 is misrouted. Training takes 30 hours on 4 GPUs, most batches of 512 hold no misroute, and the depots use 2 scanner brands. You need the run to finish overnight, in 10 hours, while the probabilities still match real rates.', plain: 'Tobi needs a network that gives each parcel its chance of being sent to the wrong depot, because finance multiplies that chance by the parcel\'s value to set each day\'s insurance reserve. Only 1 scan in 1,000 is a misroute, so most batches, groups of 512 scans fed to the network at a time, hold none, and the run takes 30 hours against the 10 available. Downsampling means training on only some of the common rows, and upweighting means making each kept row count more in training.',
      ask: 'What should you do?',
      nudge: 'Weigh the 10 hour limit against the need for probabilities that match real rates, and see what each choice does to both.',
      before: only([tiles(tile('Scans', '600 M'), tile('Misrouted', '1 in 1,000'), tile('Run', '30 h', 'bad', '10 h'), tile('Batches with a misroute', '4 in 10', 'bad'))]),
      options: [
        { id: 'upsample', label: 'Repeat each misroute 100 times in the training rows', consequence: '60 million rows more, so the run grows to 33 hours. The model now meets misroutes far more often than they happen, and every probability, and the reserve, runs high.', sim: only([tiles(tile('Run', '33 h', 'bad', '10 h'), tile('Probabilities match real rates', 'no', 'bad'))]) },
        { id: 'weights', label: 'Use class weights, each misroute counting 1,000 times', consequence: 'Each misroute now moves the loss far more, but all 600 million scans still pass through each epoch: 30 hours.', sim: only([tiles(tile('Run', '30 h', 'bad', '10 h'))]) },
        { id: 'downonly', label: 'Keep 1 in 50 ordinary scans and train on those', consequence: '9 hours, and most batches now hold misroutes. But the model learns a world with 50 times the misroutes: it gives a typical parcel 4.8% where the real rate is 0.1%, and the reserve swells.', sim: only([tiles(tile('Run', '9 h', 'good', '10 h'), tile('Probabilities match real rates', 'no', 'bad'))]) },
        { id: 'downup', label: 'Keep 1 in 50 ordinary scans, each weighted by 50', consequence: '9 hours, misroutes in most batches, and the weight of 50 on each kept scan puts back the true rate. Predicted probabilities match the real 1 in 1,000.', sim: only([tiles(tile('Run', '9 h', 'good', '10 h'), tile('Probabilities match real rates', 'yes', 'good'))]) },
      ],
      correct: 'downup', why: 'Downsampling the common class cuts the rows to read and puts rare examples in most batches, so training converges faster. It also biases the model toward the rare class; upweighting each kept common row by the same factor removes that bias, so probabilities stay true. Upsampling and class weights keep every row, so the run stays long, and downsampling alone inflates every probability. 2 scanner brands rule nothing out.' },
  ],
  clue: {
    question: 'What are we deciding? How the rows are split into training, settings and test sets.',
    scenario: 'Freight\'s parcels [[depots]], and [[storms]]. The model [[use]]. Mirae has [[rows]], and [[rare]].',
    phrases: [
      { id: 'depots', text: 'changed when 2 depots opened in July', owner: 'quality', why: 'The pattern moves over time, so a random split would hide the change by mixing old and new weeks together.' },
      { id: 'use', text: 'will score next month\'s parcels', owner: 'job', why: 'The test should look like what the model will face, which is the newest weeks, so the split should follow the calendar.' },
      { id: 'storms', text: 'storms last for days (a storm on Monday and Tuesday puts almost identical parcels on both days)', owner: 'quality', why: 'Neighboring days look alike, so with a random split one storm would land on both sides and make the test too easy.' },
      { id: 'rows', text: '2 million rows', owner: null, why: 'The number of rows does not change how the rows should be split.' },
      { id: 'rare', text: '8 in 100 are late', owner: null, either: true, why: 'Late parcels are rare, which is a reason for class weights, so it does not choose how the rows are split. It can still matter for the split, because each set needs enough late parcels to score the model fairly.' },
    ],
    verdict: 'Split by date: train on the past, choose settings on September, test once on October.',
  },
  practice: {
    question: 'What are we deciding? How the payments are split into training, settings and test sets.',
    scenario: 'Tycho Bank, the cards business, trains a fraud model. Fraud [[tricks]], and [[bursts]]. The model [[use]]. The team has [[rows]], and [[rare]].',
    phrases: [
      { id: 'tricks', text: 'changed when tap to pay arrived in May', owner: 'quality', why: 'The pattern moves over time, so a random split would mix old and new months and hide the change.' },
      { id: 'bursts', text: 'a stolen card is often used 20 times in 1 hour', owner: 'quality', why: 'Payments close in time look alike, so a random split puts one burst on both sides and makes the test too easy.' },
      { id: 'use', text: 'will check next month\'s payments', owner: 'job', why: 'The test should look like what the model will face, the newest weeks, so the split should follow the calendar.' },
      { id: 'rows', text: '30 million payments', owner: null, why: 'The number of rows does not change how they should be split.' },
      { id: 'rare', text: '1 in 500 payments is fraud', owner: null, either: true, why: 'Rare fraud is a reason for class weights in the training rows, so it does not choose how the rows are split. It can still matter for the split, because each set needs enough frauds to score the model fairly.' },
    ],
    verdict: 'Split by date: train on the oldest months, choose settings on the next month, test once on the newest.',
  },
};

// ---------- Level 3: the right tool for the scale ----------

const prepTool: Idea = {
  id: 'prep-tool',
  idea: 'Prepare data where it already lives, with the tool that fits its shape (the 6 TB scan log stays in BigQuery). Use SQL for tables in BigQuery, Dataflow for streams or steps SQL cannot express, Spark for Spark code you already have, and pandas for a sample small enough for one machine\'s memory.',
  nearMiss: 'Prepare data where it already lives, with the tool that fits its shape (the 6 TB scan log stays in BigQuery). Use pandas for tables in BigQuery, Dataflow for streams or steps SQL cannot express, Spark for Spark code you already have, and SQL for a sample small enough for one machine\'s memory.',
  nearMissWhy: 'pandas loads everything into one machine\'s memory, and a 6 TB table does not fit. SQL runs inside BigQuery, next to the data.',
  runnerUp: 'A Dataflow job that reads the scan log',
  facts: ['B10', 'B11', 'B12', 'B13', 'B14', 'B15', 'B16', 'B30', 'B31', 'B38', 'B44'],
  part: 'Parcel features built in BigQuery SQL, every night',
  attempt: {
    setup: 'The model needs nightly features from the scan log, such as scans per parcel. The log is 6 TB in BigQuery and crashes Mirae\'s notebook at row 41 million.',
    ask: 'Where do the features get computed?',
    nudge: 'Compare the size of the scan log with the memory of the notebook, and notice where the log already lives.',
    before: only([
      text('notebook log', [{ v: 'df = client.query(scan_log).to_dataframe()' }, { v: 'rows read: 41,000,000 of 9,800,000,000' }, { v: 'MemoryError: kernel restarted', tone: 'bad' }], 'The first line of code loads the whole scan log into the notebook\'s memory as a table called df. The next lines say it read 41 million of 9.8 billion rows before a MemoryError, meaning the machine ran out of working memory, and the notebook restarted.'),
      tiles(tile('Scan log', '6 TB'), tile('Notebook memory', '52 GB', 'bad'), tile('Features needed', 'every night'))]),
    options: [
      { id: 'dataflow', label: 'A Dataflow job that reads the log and writes a features table',
        consequence: 'It works, after a week of writing Apache Beam code for what is a GROUP BY. Its workers read the table out of BigQuery and write it back in.',
        sim: only([tiles(tile('Days to build', '6', 'warn'), tile('Code to maintain', '420 lines', 'warn'), tile('Nightly bill', '$31', 'warn'))]) },
      { id: 'bq-sql', label: 'SQL in BigQuery, grouping scans by parcel into a nightly table',
        consequence: 'The 6 TB is read where it sits in 4 minutes. The notebook then reads a 2 million row features table: 300 MB, which fits.',
        sim: sim([n('log', 'Scan log', '6 TB, BigQuery'), n('sql', 'Scheduled SQL', 'GROUP BY parcel', 'good'), n('feat', 'Features table', '2M rows, 300 MB', 'good'), n('nb', 'Notebook', 'reads features', 'good')],
          [e('log', 'sql', 3, 'good'), e('sql', 'feat', 2, 'good'), e('feat', 'nb', 1, 'good')], 'The heavy work runs where the data lives.',
          [tiles(tile('Days to build', '1', 'good'), tile('Run time', '4 min', 'good'), tile('Nightly bill', '$13', 'good'))]) },
      { id: 'pandas', label: 'pandas in the notebook, reading 40 million rows at a time, then joining the pieces',
        consequence: 'Each piece fits in memory. All 6 TB still travels out of BigQuery, the run takes 14 hours, and a crash on piece 200 loses the lot.',
        sim: only([bill('Run time', '14 hours', 'bad')]) },
    ],
    play: { kind: 'sort', prompt: 'Where should each job run? One of them is Freight\'s scan log job.', buckets: ['SQL in BigQuery', 'A Dataflow job', 'pandas in a notebook'], wrong: 'dataflow', items: [
      { id: 'scanlog', text: 'Count scans per parcel every night in the 6 TB scan log', bucket: 'SQL in BigQuery' },
      { id: 'stream', text: 'Flag a missed scan within a minute, as scans stream in from 400 depots', bucket: 'A Dataflow job' },
      { id: 'sample', text: 'Plot km against lateness for a 20,000 row sample, once, to try an idea', bucket: 'pandas in a notebook' },
      { id: 'join', text: 'Join the depot table to the parcels table each morning; both are in BigQuery', bucket: 'SQL in BigQuery' },
    ] },
    correct: 'bq-sql',
    runnerUp: 'dataflow',
    why: 'The scan log is a table already in BigQuery, and the features are grouping and counting: SQL does that where the data sits, with nothing to move. Dataflow is the tool for streams or for work SQL cannot express. Pandas is for a sample that fits in memory.',
  },
  incidents: [
    { id: 'prep-tool-stream', from: 'job', report: 'Freight\'s 3,000 vans each send their position every 10 seconds, and the pings also land in BigQuery, thickest in the morning rush. Dispatch wants minutes behind plan for each parcel as a feature. You need every value to be fresh within 1 minute, even in the morning rush.', plain: 'The team asks for a feature, minutes behind plan for each parcel, built from van positions. Each of 3,000 vans sends a ping, a short position message, every 10 seconds, and the pings also land in BigQuery. The card says the feature must be fresh within 1 minute, meaning no value may be older than that.',
      ask: 'Which approach should you use?',
      nudge: 'Compare how old a value may be on the card with how often each choice refreshes it.',
      before: only([tiles(tile('Vans', '3,000'), tile('Pings', 'every 10 s'), tile('Fresh within', '1 minute'))]),
      options: [
        { id: 'bq-sql', label: 'Build a BigQuery materialized view over the landed pings', consequence: 'Simple SQL, but the view refreshes on its own schedule, here every 15 minutes. A van that fell behind at 9:02 shows at 9:15, against a 1 minute card.', sim: only([bill('Feature age', 'up to 15 minutes', 'bad', 'under 1 minute')]) },
        { id: 'dataflow', label: 'Use streaming Dataflow over the van pings', consequence: 'Every ping updates its parcels within seconds. Workers scale with the morning rush.', sim: sim([n('van', 'Vans', 'a ping every 10 s'), n('df', 'Dataflow, streaming', 'per parcel', 'good'), n('out', 'Features', '40 s old', 'good')], [e('van', 'df', 4, 'good'), e('df', 'out', 3, 'good')]) },
        { id: 'spark', label: 'Run a Managed Service for Apache Spark batch job each minute over the pings', consequence: 'Each run has to start, read the new pings and write before the next is due. In the morning rush the runs queue, and features run 3 to 5 minutes old.', sim: only([bill('Feature age', '3 to 5 minutes', 'bad', 'under 1 minute')]) },
      ],
      correct: 'dataflow', why: 'A stream that must turn into features within a minute is Dataflow\'s job: unified stream and batch processing that autoscales its workers.' },
    { id: 'prep-tool-spark', from: 'speed', report: 'Play builds its features in 300 PySpark jobs on an old Hadoop cluster that is switched off in March. You need the jobs running somewhere else before March, without rewriting any of them.', plain: 'Tobi says Play builds its features (the inputs the model learns from) in 300 PySpark jobs, programs for Apache Spark, a tool for processing large data across many machines. They run on an old Hadoop cluster, a group of machines, that is switched off in March. The card says no rewrites are allowed.',
      ask: 'Where should you run the 300 jobs?',
      nudge: 'Notice that the card allows no rewrites, and that the jobs are already written for one particular engine.',
      before: only([tiles(tile('PySpark jobs', '300'), tile('Cluster off', 'March'), tile('Rewrites allowed', '0'))]),
      options: [
        { id: 'dataflow', label: 'Run the jobs on Dataflow, the managed processing service', consequence: 'Dataflow runs Apache Beam pipelines, not Spark jobs, so each of the 300 is rewritten. March is gone by job 40.', sim: only([bill('Jobs rewritten by March', '40 of 300', 'bad')]) },
        { id: 'spark', label: 'Move the jobs to Managed Service for Apache Spark (formerly Dataproc)', consequence: 'The jobs run as written. The old cluster is switched off in February.', sim: only([bill('Jobs moved unchanged', '300 of 300', 'good')]) },
        { id: 'bq-sql', label: 'Load the data into BigQuery and run the jobs there', consequence: 'BigQuery runs SQL, not Spark jobs. Some fit SQL, most need a person for a week each.', sim: only([bill('Jobs translated by March', '25 of 300', 'bad')]) },
      ],
      correct: 'spark', why: 'Existing Spark code moves to Managed Service for Apache Spark, which runs Spark on clusters or as serverless batch. Keeping the code is the deciding fact.' },
    { id: 'prep-tool-sample', from: 'quality', report: 'Mirae wants to plot distance against lateness for a sample of 50,000 parcels from BigQuery, 40 MB in all. You need the plot this afternoon, with the least setup.', plain: 'Mirae wants to plot distance against lateness, how far a parcel travels against whether it arrives late, for a sample of 50,000 parcels from BigQuery, and needs it this afternoon. A sample is a small slice of the table, and MB means megabytes, a measure of size.',
      ask: 'What should you do?',
      nudge: 'Compare how big the sample is with how much one machine can hold in memory, and how soon Mirae needs the plot.',
      before: only([tiles(tile('Rows', '50,000'), tile('Size', '40 MB'), tile('Needed', 'this afternoon'))]),
      options: [
        { id: 'pandas', label: 'Load the sample with a %%bigquery cell into a pandas DataFrame', consequence: 'One cell, 40 MB in memory, a plot in 2 minutes.', sim: only([text('notebook', [{ v: '%%bigquery parcels' }, { v: 'SELECT km, late FROM freight.parcels TABLESAMPLE ...' }, { v: '50,000 rows, 40 MB', tone: 'good' }])]) },
        { id: 'dataflow', label: 'Run a Dataflow job that writes the sample to a CSV', consequence: 'A pipeline to look at a sample that fits in a laptop.', sim: only([bill('Time to first plot', '2 days', 'bad')]) },
        { id: 'spark', label: 'Start a Spark cluster to read the sample', consequence: 'A cluster starts to read 40 MB.', sim: only([bill('Time to first plot', '3 hours', 'warn')]) },
      ],
      correct: 'pandas', why: 'A sample that fits in memory is pandas work. The %%bigquery cell magic runs a query and returns a pandas DataFrame.' },
    { id: 'prep-tool-df', from: 'cost', report: 'Bank has a pandas script of 40 transforms, written on a sample, and it must now run on the full 3 TB table in BigQuery. The team writes Python, and a quote to rewrite the work in SQL came to $18,000. You need the script to run at 3 TB with the least rewriting.', plain: 'Oskar noticed that Bank has a pandas script of 40 transforms, steps that reshape a table, written on a small sample, and it must now run on the full 3 TB table in BigQuery. Pandas is a Python tool for working with tables. The card shows a $18,000 quote to rewrite the work in SQL, and that the team writes Python.',
      ask: 'What should you do?',
      nudge: 'Notice what language the script and the team use, and where the 3 TB sits.',
      before: only([tiles(tile('Transforms', '40, pandas'), tile('Data', '3 TB, BigQuery'), tile('Team writes', 'Python'), tile('SQL rewrite quote', '$18,000'))]),
      options: [
        { id: 'pandas', label: 'Run pandas as before, on the biggest notebook machine', consequence: '3 TB does not fit. The job dies at 9%.', sim: only([bill('Finished', '9%', 'bad')]) },
        { id: 'bq-df', label: 'Switch to BigQuery DataFrames, keeping the pandas style code', consequence: 'Small import changes. The 3 TB never leaves BigQuery.', sim: only([text('script', [{ v: 'import bigframes.pandas as bpd', tone: 'good' }, { v: '40 transforms run in BigQuery', tone: 'good' }])]) },
        { id: 'bq-sql', label: 'Translate all 40 transforms into SQL with Gemini in BigQuery', consequence: 'Gemini drafts the SQL, and each of the 40 still needs someone who reads SQL to check and fix it: weeks, in a language the team does not write.', sim: only([bill('Rewrite', '$18,000', 'bad')]) },
      ],
      correct: 'bq-df', why: 'The usual answer for data in BigQuery is SQL. Here the code is pandas and the team writes Python, so BigQuery DataFrames runs pandas style code as SQL in BigQuery, at terabyte scale.' },
    { id: 'prep-tool-photos', from: 'ops', report: 'Market has 200,000 return photos as JPEGs on a shared drive, with their labels in a spreadsheet. You want to train an AutoML image model on them, and AutoML image training reads an import file.', plain: 'An on call alert logs a request about Market\'s return photos: 200,000 JPEG photos sit on a shared drive with their labels in a spreadsheet. AutoML image training needs an import file, the list it reads to find each photo and its label, and there are 6 kinds of label.',
      ask: 'Where should the photos and labels go?',
      nudge: 'Think about what kind of thing a photo is, and what the import file has to list for each one.',
      before: only([tiles(tile('Photos', '200,000'), tile('Labels', 'a spreadsheet'), tile('Label kinds', '6'))]),
      options: [
        { id: 'gcs-csv', label: 'Put the photos in Cloud Storage, with a CSV of paths and labels', consequence: 'AutoML reads each gs:// path and its label. About 33,000 photos per label, far over the 1,000 suggested.', sim: only([table('import.csv', ['path', 'damage'], [['gs://tycho-market-returns/p1.jpg', 'torn seam'], ['gs://tycho-market-returns/p2.jpg', 'wrong size']], { label: 1 })]) },
        { id: 'bq-sql', label: 'Load the JPEGs into a BigQuery table with the labels', consequence: 'Images are not rows. AutoML image training does not read them from there.', sim: only([bill('Training started', 'no', 'bad')]) },
        { id: 'pandas', label: 'Keep the photos on the team drive, with the spreadsheet as the import file', consequence: 'AutoML reads its import file and the images from Cloud Storage. A team drive path is not one it can open.', sim: only([bill('Kernel', 'restarted', 'bad')]) },
      ],
      correct: 'gcs-csv', why: 'Unstructured data lives in Cloud Storage. Image training reads a CSV or JSON Lines import file listing each file\'s path and label.' },
    { id: 'prep-tool-tft', from: 'quality', report: 'Freight\'s TensorFlow model needs each feature scaled with means and spreads over 9.8 billion scan rows, 6 TB, and a vocabulary of 400,000 depot codes. You need serving to apply exactly the same numbers as training.', plain: 'Mirae says Freight\'s model, built with TensorFlow, a library for building models, needs each feature (an input the model learns from) scaled using the average and spread of all 9.8 billion scan rows, plus a vocabulary: the list of 400,000 depot codes it knows. Scaling shifts and stretches a column so values sit on a common range, and serving, the live scoring, must apply exactly the same numbers as training.',
      ask: 'What should compute the transform?',
      nudge: 'Think about which numbers must be worked out from every row, and what serving has to reuse later.',
      before: only([tiles(tile('Scan rows', '9.8 billion'), tile('Depot codes', '400,000'), tile('Used by', 'training and serving'))]),
      options: [
        { id: 'pandas', label: 'Use pandas on a 1% sample, in the notebook', consequence: 'It fits in memory. 38,000 rare depot codes never appear in the sample, and at serving they all read as unknown.', sim: only([bill('Depot codes unknown at serving', '38,000', 'bad')]) },
        { id: 'tft', label: 'Run tf.Transform on Dataflow, through MLTransform', consequence: 'Dataflow passes over all 6 TB, computes the means and the depot vocabulary, and saves them as artifacts. Serving reads the same artifacts.', sim: only([text('MLTransform', [{ k: 'write mode, training', v: 'means and vocabulary saved to Cloud Storage', tone: 'good' }, { k: 'read mode, serving', v: 'the same files applied', tone: 'good' }])]) },
        { id: 'spark', label: 'Compute the statistics with Spark, and have serving apply them in Java', consequence: 'The numbers are right. The serving team codes the same steps again in Java: 2 versions of each step, drifting apart.', sim: only([bill('Copies of each step', '2', 'bad')]) },
      ],
      correct: 'tft', why: 'Statistics over a whole dataset need a full pass. tf.Transform runs it on Dataflow at any size and saves the results, so serving applies exactly what training computed. A sample misses rare values; hand copies drift.' },
    { id: 'prep-tool-exam-views', exam: true, from: 'speed', report: 'Tycho Market\'s recommendation model needs, for each shopper, the number of items viewed in the last 10 minutes. Click events arrive on a Pub/Sub topic, about 6,000 a second at the lunch peak and 300 a second at night, and they also land in a BigQuery table for reporting. Market\'s platform team is 3 people, and they write Python and SQL. You need each count to be at most 30 seconds old, using managed services only, with no clusters to run.', plain: 'Tobi needs a feature, how many items each shopper viewed in the last 10 minutes, that is never more than 30 seconds old while click events arrive at 300 a second at night and 6,000 at lunch. Pub/Sub is the Google Cloud service that carries those events as they happen, and the 3 person platform team may run only managed services, which Google operates for them. A window is the stretch of events one count covers: a fixed window counts each 10 minute block on its own and reports when the block closes, while a sliding window recounts the last 10 minutes as each event arrives.',
      ask: 'Which approach should you use?',
      nudge: 'Compare how fresh the card needs the value to be with how quickly each choice updates it, and who must run the machines.',
      before: only([text('feature card: views_10m', [{ k: 'value', v: 'items viewed per shopper, last 10 minutes' }, { k: 'freshness', v: '30 seconds or better' }, { k: 'load', v: '300 to 6,000 events a second' }]),
        text('platform rules', [{ v: 'managed services only; the team runs no clusters' }])]),
      options: [
        { id: 'bq-sql', label: 'Run a BigQuery scheduled query every 15 minutes over the reporting table', consequence: 'No cluster and plain SQL, but each value is up to 15 minutes old against a 30 second card. Shoppers see picks for what they viewed a quarter hour ago.', sim: only([bill('Feature age', 'up to 15 min', 'bad', '30 s')]) },
        { id: 'dataflow', label: 'Use streaming Dataflow with a 10 minute sliding window over the topic', consequence: 'Each event updates its shopper within seconds, and workers scale from the night load to the lunch peak with nobody resizing anything.', sim: sim([n('ps', 'Pub/Sub', 'click events'), n('df', 'Dataflow, streaming', 'sliding window', 'good'), n('fs', 'views_10m', '12 s old', 'good')], [e('ps', 'df', 4, 'good'), e('df', 'fs', 3, 'good')]) },
        { id: 'fixedwindow', label: 'Use streaming Dataflow with a 10 minute fixed window over the topic', consequence: 'Managed and autoscaling, but a fixed window emits each shopper\'s count once, when its 10 minutes close. Values run up to 10 minutes old against a 30 second card.', sim: only([bill('Feature age', 'up to 10 min', 'bad', '30 s')]) },
        { id: 'spark', label: 'Run Spark Structured Streaming on a Managed Service for Apache Spark cluster', consequence: 'Fresh within seconds, and the window logic is easy in PySpark. But it is a cluster the 3 people must size for the lunch peak and look after, which the platform rules forbid.', sim: only([bill('Clusters to run', '1', 'bad', '0')]) },
      ],
      correct: 'dataflow', why: 'A stream that must become a feature within 30 seconds, at a load that swings 20 times, is Dataflow\'s job: managed stream processing that autoscales its workers. A scheduled query is too slow for the card, and so is a fixed window that reports once per 10 minutes, where a sliding window updates as events arrive; a Spark cluster meets the freshness and breaks the no clusters rule. Python against SQL decides nothing here.' },
    { id: 'prep-tool-exam-admissions', exam: true, from: 'risk', report: 'Tycho Care\'s data scientists wrote 25 feature steps in pandas on a 1% sample of hospital admissions. The steps will change often during the study, and nobody on the team writes more SQL than a simple SELECT. The notebook runs in Colab Enterprise, and the study can pay for any service Care already uses. You need the same steps over the full 2.4 TB admissions table in BigQuery by Friday, and Care\'s rule 7 says patient rows are processed only in BigQuery, with no copies elsewhere.', plain: 'Yara needs 25 pandas steps, written on a 1% sample, to run over the full 2.4 TB table of hospital admissions by Friday, and the steps will keep changing during the study. Care\'s data rule 7 says patient rows are processed in BigQuery, with no copies elsewhere. Spark and Dataflow do their work on their own machines, outside BigQuery, so they read the rows out of it first; here a feature is an input the model learns from.',
      ask: 'What should you do?',
      nudge: 'Notice where rule 7 says the rows must stay, and which choices do their work on machines outside it.',
      before: only([text('Care data rule 7', [{ v: 'patient rows are processed in BigQuery; no copies to other services or disks' }]),
        tiles(tile('Feature steps', '25, pandas'), tile('Steps that need a custom Python function', '0 of 25'), tile('Admissions table', '2.4 TB'), tile('Due', 'Friday'))]),
      options: [
        { id: 'spark', label: 'Run the pandas API on Spark as a serverless Spark batch over the table', consequence: 'The pandas style code runs at scale, but the BigQuery connector reads 2.4 TB of patient rows into Spark workers: a copy outside BigQuery, which rule 7 forbids.', sim: only([text('Care data rule 7', [{ v: 'patient rows copied to Spark workers', tone: 'bad' }])]) },
        { id: 'bq-df', label: 'Use BigQuery DataFrames, with the same pandas style steps', consequence: 'Import changes and a few renamed calls. The 25 steps are built in pandas calls only, so they run as SQL inside BigQuery over all 2.4 TB and nothing runs outside it. Each later change is a Python edit. Done Wednesday.', sim: only([text('notebook', [{ v: 'import bigframes.pandas as bpd', tone: 'good' }, { v: '25 steps run in BigQuery, 2.4 TB', tone: 'good' }])]) },
        { id: 'bq-sql', label: 'Rewrite the 25 steps as BigQuery SQL and schedule each one', consequence: 'Rule 7 is met, but nobody on the team writes this SQL. By Friday 6 of 25 steps are rewritten, and each change in the study waits for the one person who can.', sim: only([bill('Steps ready by Friday', '6 of 25', 'bad')]) },
        { id: 'beam', label: 'Build an Apache Beam pipeline on Dataflow with the Beam DataFrame API', consequence: 'Pandas style code scales out on Dataflow workers. But those workers read the 2.4 TB of patient rows out of BigQuery to process them, a copy rule 7 forbids.', sim: only([text('Care data rule 7', [{ v: 'patient rows copied to Dataflow workers', tone: 'bad' }])]) },
      ],
      correct: 'bq-df', why: 'The data sits in BigQuery, the rule keeps it there, and the code and the team speak pandas. BigQuery DataFrames runs pandas style code as SQL in BigQuery at terabyte scale; only a custom Python function would deploy outside it, as a remote function, and no step needs one. Spark and Dataflow meet the scale and break the copy rule; a SQL rewrite meets the rule and misses Friday. The budget rules nothing out.' },
    { id: 'prep-tool-exam-suppliers', exam: true, from: 'job', report: 'Tycho Market\'s operations team loads supplier stock levels into BigQuery every night, from an Oracle database in Market\'s own data center and from CSV files that 3 suppliers upload to Cloud Storage. Columns differ by supplier and change a few times a year. Nobody on the team of 4 writes Python, Java or Spark code, and the data engineers are booked until March. The stock tables feed a forecast that runs at 6 am. You need flows that the team itself can build and change.', plain: 'The team asks Market\'s operations to load supplier stock levels into BigQuery every night, from an Oracle database in Market\'s own data center and from CSV files, plain text tables, that 3 suppliers upload. The team of 4 does not write code, and the stock tables feed a forecast that runs at 6 am.',
      ask: 'Which approach should you use?',
      nudge: 'Look at who builds and changes these flows, and what skills that team has.',
      before: only([tiles(tile('Sources', 'Oracle in Market\'s data center, 3 supplier buckets'), tile('Code written by the team', 'none'), tile('Engineers free', 'March'))]),
      options: [
        { id: 'beam', label: 'Write Dataflow jobs with Apache Beam', consequence: 'Dataflow scales well, but every flow is Python or Java code. Each supplier\'s column change waits for an engineer until March.', sim: only([tiles(tile('Team can change it', 'no', 'bad'))]) },
        { id: 'spark', label: 'Run Spark jobs on Managed Service for Apache Spark', consequence: 'Spark reads both sources, but the jobs are code nobody on the team writes or changes.', sim: only([tiles(tile('Team can change it', 'no', 'bad'))]) },
        { id: 'colab', label: 'Schedule a Colab Enterprise notebook that uses pandas', consequence: 'It runs each night, but the notebook is Python. The first supplier column change breaks it, and nobody on the team can fix it.', sim: only([tiles(tile('Team can change it', 'no', 'bad'))]) },
        { id: 'fusion', label: 'Draw Cloud Data Fusion pipelines in its visual editor', consequence: 'Connectors read the Oracle database and the buckets, and each transform step is drawn, not coded. The team changes a supplier\'s columns in minutes, with no machines to run.', sim: only([tiles(tile('Team can change it', 'yes', 'good'), tile('Loaded by', '4 am', 'good', '6 am'))]) },
      ],
      correct: 'fusion', why: 'A team that builds and changes its own flows without code needs a visual tool: Cloud Data Fusion is fully managed, and its pipelines are designed visually to extract, transform and load from on premises and cloud sources. Dataflow, Spark and a pandas notebook all suit people who write code, which this team does not. The 6 am forecast rules nothing out.' },
  ],
  clue: {
    question: 'What are we deciding? Which tool builds the features from the scan log.',
    scenario: 'Freight\'s [[scans]] sit [[inbq]] and [[grows]]. Features are needed [[nightly]]. The team [[python]].',
    phrases: [
      { id: 'scans', text: '6 TB of scans (far more than the 52 GB of memory in Mirae\'s notebook)', owner: 'cost', alt: 'speed', why: 'This is far more than any notebook can hold, so the tool has to work on the data without loading it all.' },
      { id: 'inbq', text: 'in BigQuery (Google\'s data warehouse, where the tables are stored)', owner: 'cost', alt: 'job', why: 'The data already lives in BigQuery, so SQL there can build the features without moving anything.' },
      { id: 'nightly', text: 'once a night (a batch at a set hour, not a live feed)', owner: 'speed', alt: 'job', why: 'Features are built once a night, so no tool for live streams is needed.' },
      { id: 'grows', text: 'grow 200 GB a month', owner: null, either: true, why: 'Growth could point to a tool that scales, but BigQuery already scales, so it does not separate the options. A player who reads it as a reason to avoid the notebook is also right.' },
      { id: 'python', text: 'likes Python (a general programming language, unlike SQL)', owner: null, either: true, why: 'A taste for Python could point to a Python tool, but the work is a plain grouping that SQL says in a few lines, so it does not decide the tool. A player who counts the team\'s skills as a real limit is also right.' },
    ],
    verdict: 'SQL in BigQuery, scheduled nightly: features made where the scans live.',
  },
  practice: {
    question: 'What are we deciding? Which tool builds the shopper counts from the click log.',
    scenario: 'Tycho Market, the online shop, keeps [[clicks]] [[inbq]]. The model needs counts per shopper [[daily]]. The analysts [[pandas]], and the clicks [[source]].',
    phrases: [
      { id: 'clicks', text: '4 TB of page clicks (far more than one notebook machine can hold in memory)', owner: 'cost', alt: 'speed', why: 'No single machine can load this, so the tool has to work on the data where it sits. pandas on a notebook is out.' },
      { id: 'inbq', text: 'in BigQuery', owner: 'cost', alt: 'job', why: 'The data already lives in BigQuery, so SQL there can build the counts without moving anything.' },
      { id: 'daily', text: 'once a day (a batch, not a live feed)', owner: 'speed', alt: 'job', why: 'The counts are needed once a day, not as each click lands, so no tool for live streams is needed.' },
      { id: 'pandas', text: 'know pandas well (a Python library for tables)', owner: null, either: true, why: 'A taste for pandas could point to a notebook, but pandas works in one machine\'s memory and 4 TB will not fit, so it does not decide the tool. A player who counts the team\'s skills as a real limit is also right.' },
      { id: 'source', text: 'come from the website', owner: null, why: 'Where the clicks came from does not change where they sit now, and that is what picks the tool.' },
    ],
    verdict: 'SQL in BigQuery, scheduled once a day: the counts made where the clicks live.',
  },
};

// ---------- Level 4: people in the data ----------

const DRIVERS = ['parcel', 'driver name', 'driver phone', 'driver id', 'km', 'late?'];
const pii: Idea = {
  id: 'pii',
  idea: 'Find the personal data, drop what the model does not need (names, phone numbers), and disguise what it does need: a token in place of the driver id, so rows still join, and a band in place of an exact value (age 30 to 39, not 34). Access rules only control who can open a table; the people are still in it.',
  nearMiss: 'Find the personal data, drop what the model does not need (names, phone numbers), and disguise what it does need: a token in place of the driver id, so rows still join, and a band in place of an exact value (age 30 to 39, not 34). Access rules control who can open a table, and that takes the people out of it.',
  nearMissWhy: 'An access rule hides a table from some users, but every name is still stored in it, and anyone let in sees them.',
  runnerUp: 'Policy tags, so only Freight HR reads names and phones',
  facts: ['B17', 'B18', 'B19', 'B42', 'B43'],
  part: 'De-identified training data: no names, no phones, driver id as a token',
  attempt: {
    story: { title: 'Training table, a few rows', label: 'late?', columns: DRIVERS,
      rows: [['P-1031', 'Dana Ruiz', '+1 555 0141', 'D-2207', 42, 'yes'], ['P-1032', 'Sam Okafor', '+1 555 0177', 'D-1180', 12, 'no'], ['P-1033', 'Dana Ruiz', '+1 555 0141', 'D-2207', 88, 'yes'], ['P-1034', 'Ines Moreau', '+1 555 0163', 'D-3051', 27, 'no']] },
    setup: 'The training table holds driver and recipient names and phones, plus driver id, which joins parcels to shifts. The tiles show who works in the table. Sensitive Data Protection can swap a value for a token.',
    ask: 'What do you change?',
    nudge: 'Look at the tiles: how many people can read the table, and who 1 of them is.',
    before: only([table('training table, today', DRIVERS, [['P-1031', 'Dana Ruiz', '+1 555 0141', 'D-2207', 42, 'yes'], ['P-1032', 'Sam Okafor', '+1 555 0177', 'D-1180', 12, 'no']], { label: 5, plain: 'Each row is one parcel with its driver\'s name, phone number and driver id. The driver id is a code that links the parcel to that driver\'s shift records.' }),
      tiles(tile('People who can read it', '7'), tile('Agency contractors', '1'))]),
    options: [
      { id: 'col-access', label: 'Policy tags on name and phone, so only Freight HR can read those columns',
        consequence: 'The contractor\'s SELECT * now fails, naming the 2 columns. The names and phones still sit in the training table, one export away from a notebook.',
        sim: only([text('contractor query', [{ v: 'SELECT * FROM freight.training' }, { v: 'Access denied: driver_name, driver_phone need Fine-Grained Reader', tone: 'warn' }]), bill('Names in the training table', '41,000', 'bad')]) },
      { id: 'sdp-deid', label: 'Sensitive Data Protection: drop names and phones, tokenize driver id',
        consequence: 'The model keeps every column it used: 81 of 100 caught, as before. No name or phone is left, and shifts still join on the token.',
        motion: { kind: 'transform', columns: ['driver name', 'driver phone', 'driver id'], to: [['removed', 'removed', 'TK-9f2a'], ['removed', 'removed', 'TK-41c7'], ['removed', 'removed', 'TK-9f2a'], ['removed', 'removed', 'TK-c03e']], term: 'tokenization', note: 'Names and phones are gone and each driver id is now a token, so both of D-2207\'s parcels still join to the same shifts as TK-9f2a.' },
        sim: sim([n('raw', 'Raw parcels', 'names, phones'), n('sdp', 'Sensitive Data Protection', 'drop, tokenize', 'good'), n('tr', 'Training table', 'no names', 'good'), n('sh', 'Shift records', 'joined on token', 'good')],
          [e('raw', 'sdp', 2), e('sdp', 'tr', 2, 'good'), e('sh', 'tr', 1, 'good', 'token')], undefined,
          [table('training table, de-identified', ['parcel', 'driver token', 'km', 'late?'], [['P-1031', 'TK-9f2a', 42, 'yes'], ['P-1032', 'TK-41c7', 12, 'no']], { label: 3, cellTones: { '0,1': 'good', '1,1': 'good' } }), pair(81, 80, undefined, 'Test set, de-identified')]) },
      { id: 'cmek', label: 'Remove the agency contractor from the table, so 6 employees read it',
        consequence: 'The contractor is out. The 6 employees still read every driver\'s phone number, and a copy in a notebook carries all 41,000 names along.',
        sim: only([bill('Names in the training table', '41,000', 'bad')]) },
    ],
    play: { kind: 'spot', prompt: 'Tap the root of the problem: the one thing to change.', items: [
      { id: 'readers', text: 'Phone numbers are open to all 7 readers, 1 of them an agency contractor', option: 'col-access' },
      { id: 'keys', text: 'An agency contractor is 1 of the 7 people who can open the table', option: 'cmek' },
      { id: 'names', text: 'Names and phones sit in a training table whose model never uses them', option: 'sdp-deid' },
    ] },
    correct: 'sdp-deid',
    runnerUp: 'col-access',
    why: 'The model needs a driver to join on, not a driver\'s name. Remove and replace the personal data, and the people go while the signal stays, so a later copy or export carries nobody. Policy tags only decide who reads a column that is still there.',
  },
  incidents: [
    { id: 'pii-discover', from: 'risk', report: 'Kepler wants to train on 400 BigQuery tables across Tycho, and nobody has a list of which ones hold phone numbers or card numbers. You need to know which tables hold personal data before anything is copied.', plain: 'Yara needs to know which of 400 BigQuery tables hold personal data, such as phone or card numbers, before Kepler copies any of them for training. Nobody has a list, and the card shows 400 tables with a "?" for how many are known to hold personal data.',
      ask: 'What should you use?',
      nudge: 'Notice the real problem is that nobody knows yet which tables hold personal data.',
      before: only([tiles(tile('Tables', '400'), tile('Known to hold personal data', '?'))]),
      options: [
        { id: 'sdp-discover', label: 'Run Sensitive Data Protection discovery', consequence: 'Profiles come back by table and column: 37 tables hold phone numbers, 4 hold card numbers.', sim: only([table('discovery profiles', ['table', 'found'], [['care.visits', 'phone, birth date'], ['bank.swipes', 'card number']], { rowTones: ['warn', 'bad'] })]) },
        { id: 'col-access', label: 'Put policy tags on every column named like phone or card', consequence: 'Tags protect the columns whose names gave them away. The 33 with names like notes or f1 stay open.', sim: only([bill('Tables checked', 'the ones we guessed', 'bad')]) },
        { id: 'cmek', label: 'Encrypt all 400 tables with Tycho\'s keys', consequence: 'Encrypted, and still nobody knows what is in them.', sim: only([bill('Tables understood', '0 of 400', 'bad')]) },
      ],
      correct: 'sdp-discover', why: 'Discovery profiles data across a project, folder or organization and reports where sensitive data sits. You cannot protect what you have not found.' },
    { id: 'pii-tags', from: 'job', report: 'Bank wants one loan table for 2 teams whose models train on the same rows. Analysts may see only the income band, while the credit team may see the band and the exact salary. You need both teams to work from one table, with each seeing only what the policy allows.', plain: 'The team asks for one loan table to serve 2 teams whose models train on the same rows. Bank\'s policy lets analysts see an income band, a range of income, and lets the credit team see the band and the exact salary. The table shows one applicant with both columns.',
      ask: 'What should you do?',
      nudge: 'Look at who may see the exact salary and who may not, in the access policy.',
      before: only([text('access policy, bank.loans', [{ k: 'analysts', v: 'income band' }, { k: 'credit team', v: 'income band and exact salary' }]), table('loans', ['applicant', 'income band', 'salary'], [['A-1', '60 to 80k', '$71,400']])]),
      options: [
        { id: 'sdp-deid', label: 'Mask salary for everyone with Sensitive Data Protection', consequence: 'The credit team\'s model loses the exact salary it is allowed to use.', sim: only([bill('Credit model', 'loses salary', 'bad')]) },
        { id: 'col-access', label: 'Put a policy tag on salary that only the credit team can read', consequence: 'Analysts query bands; the credit team reads salary. One table, 2 views of it.', sim: only([text('analyst query', [{ v: 'SELECT * EXCEPT (salary) FROM bank.loans', tone: 'good' }])]) },
        { id: 'copy', label: 'Keep 2 copies of the table, one without salary', consequence: '2 tables drift apart in a month.', sim: only([bill('Copies to keep in step', '2', 'warn')]) },
      ],
      correct: 'col-access', why: 'Here someone may see the value, so it stays. Column level access with a policy tag lets the credit team read salary and nobody else.' },
    { id: 'pii-reverse', from: 'risk', report: 'Care\'s model flags patients for a nurse callback, and the training table must hide patient ids. A nurse phones the patient behind each flagged token within a day. You need tokens that hide the ids in training while still letting the callback reach the patient.', plain: 'Yara says Care\'s model flags patients for a nurse callback, a phone call to check on them, and the training table must hide patient ids. To de-identify an id means to replace it with a token, a stand in code: a keyed hash is a one way scramble that only the key holder can match, while encryption can be undone by whoever holds the key. The workflow shown says a nurse phones the patient behind a flagged token within a day.',
      ask: 'How should you de-identify the patient id?',
      nudge: 'Follow what the nurse must do with a flagged token, and what each choice allows afterward.',
      before: only([text('callback workflow', [{ k: '1', v: 'model flags a token as high risk' }, { k: '2', v: 'a nurse phones that patient within a day' }]), table('flagged', ['patient token', 'risk'], [['TK-77ab', 'high']])]),
      options: [
        { id: 'hash', label: 'Replace the id with a keyed hash, Care holding the key', consequence: 'The token joins, and it cannot be reversed. The nurse has a flag and no patient.', sim: only([bill('Patients reachable', '0', 'bad')]) },
        { id: 'det-encrypt', label: 'Encrypt the id deterministically with Care\'s key', consequence: 'Training sees tokens. The callback service, holding the key, turns a flagged token into the patient.', sim: only([text('callback', [{ k: 'TK-77ab', v: 'decrypted with care-key', tone: 'good' }, { k: 'call', v: 'booked 10:30', tone: 'good' }])]) },
        { id: 'sdp-deid', label: 'Replace the id with a random token', consequence: 'Each id gets a random token that nothing maps back. The nurse has a flag and no patient.', sim: only([bill('Patients reachable', '0', 'bad')]) },
      ],
      correct: 'det-encrypt', why: 'Hashing keeps joins and cannot be reversed. When someone must find the real person later, deterministic encryption gives the same token and reverses with the key.' },
    { id: 'pii-join', from: 'quality', report: 'Market and Bank must join customers, 1.2 million rows, to train a returns model. Their data sharing agreement says no raw customer id crosses between them. You need the rows to join while neither side can recover the other\'s customer ids.', plain: 'Mirae wants to train a returns model by joining customers across Market and Bank, 1.2 million rows. A join matches rows from 2 tables that describe the same customer, here through a stand in code for the id: a keyed hash is a one way scramble that only the key holder can match, while encryption can be undone by anyone who holds the key. The data sharing agreement shown says no raw customer id crosses between them and neither side can recover the other\'s ids.',
      ask: 'What should both sides join on?',
      nudge: 'Read the 2 clauses of the agreement closely, and ask what each side could do afterward with what crosses between them.',
      before: only([text('data sharing agreement', [{ k: '2.1', v: 'no raw customer id crosses between the 2' }, { k: '2.2', v: 'no party can recover the other\'s customer ids' }]), tiles(tile('Rows to join', '1.2 million'))]),
      options: [
        { id: 'hash', label: 'Join on a keyed cryptographic hash of customer id', consequence: 'Same id, same hash: 1.2 million rows join. No raw id crosses, and none can be rebuilt.', sim: only([bill('Rows joined', '1.2 million', 'good')]) },
        { id: 'det-encrypt', label: 'Join on customer id encrypted deterministically with a shared key', consequence: 'Same id, same token: 1.2 million rows join. Both sides hold the key, so either can turn the other\'s tokens back into raw ids.', sim: only([bill('Raw ids recoverable', '1.2 million', 'bad')]) },
        { id: 'col-access', label: 'Join on customer id, under a policy tag that hides it from analysts', consequence: 'Analysts cannot read the column, but the raw ids still cross between the 2 sides. The rule said none.', sim: only([bill('Raw ids shared', '1.2 million', 'bad')]) },
      ],
      correct: 'hash', why: 'Hashing gives the same token for the same value, so joins still work, and it cannot be reversed, which is what is asked.' },
    { id: 'pii-age', from: 'risk', report: 'Freight\'s driver model reads each driver\'s exact birth date. The feature review says age matters only to the decade. You need to keep the age signal while the analysts who train the model never see birthdays.', plain: 'Yara noticed that Freight\'s driver model reads each driver\'s exact birth date. The review says age matters only to the decade, and that the analysts who train the model must not see birthdays. The table shows one driver, named by a token, a stand in code, with a birth date in year, month, day order; here a feature is an input the model learns from.',
      ask: 'What should you do with birth date?',
      nudge: 'Compare how fine the birth date is with how fine the signal needs to be, and who can read the table.',
      before: only([text('feature review', [{ k: 'signal', v: 'age matters to the decade; finer adds nothing' }, { k: 'privacy', v: 'analysts who train it must not see birthdays' }]), table('drivers', ['driver token', 'birth date'], [['TK-9f2a', '1991-04-17']])]),
      options: [
        { id: 'bucket', label: 'Bucket birth date into age bands: 30 to 39, 40 to 49', consequence: 'The model reads the band. Nobody can pick a driver out by birthday.', sim: only([table('drivers', ['driver token', 'age band'], [['TK-9f2a', '30 to 39']], { cellTones: { '0,1': 'good' } })]) },
        { id: 'det-encrypt', label: 'Encrypt birth date with Freight\'s key', consequence: 'The model gets a token it cannot read as an age.', sim: only([bill('Age signal', 'lost', 'bad')]) },
        { id: 'col-access', label: 'Put a policy tag on birth date, for HR only', consequence: 'Still the exact day, in the table the model trains on.', sim: only([bill('Exact birth dates', '2,400', 'bad')]) },
      ],
      correct: 'bucket', why: 'Bucketing keeps the signal at the grain the model needs and drops the rest. It cannot be reversed.' },
    { id: 'pii-two', from: 'risk', report: 'Freight sends its driver table to an agency that will train a fatigue model. The model needs to know if a driver is in their 20s, 30s or 40s, and a driver key that joins shift records. You need to send the table so that the agency cannot pick out any driver.', plain: 'Yara says Freight is sending its driver table to an agency that will train a model of driver tiredness, and the agency must not be able to pick out any driver. The model only needs to know whether a driver is in their 20s, 30s or 40s, plus a key that joins shift records, and the table shown is as it stands today.',
      ask: 'Which 2 actions should you take before it goes?',
      nudge: 'Sort the columns of the table into those the model never uses and those it needs only roughly.',
      before: only([table('drivers, today', ['driver name', 'driver phone', 'birth date', 'driver id', 'depot'], [['Dana Ruiz', '+1 555 0141', '1991-04-17', 'D-2207', 'North'], ['Sam Okafor', '+1 555 0177', '1979-11-02', 'D-1180', 'River']])]),
      options: [
        { id: 'sdp-deid', label: 'Sensitive Data Protection: drop names and phones, tokenize driver id', consequence: 'Names and phones go, and shifts still join on the token. Exact birth dates stay: with the depot, 1 driver in 3 can still be picked out.', sim: only([bill('Drivers who can be picked out', '1 in 3', 'warn')]) },
        { id: 'col-access', label: 'Put policy tags on name, phone and birth date', consequence: 'Readers without the role get an error on those columns, so the model loses age. Anyone who holds the role can still export all 3.', sim: only([bill('Names in the table sent', '2,400', 'bad')]) },
        { id: 'bucket', label: 'Bucket birth dates into 10 year age bands', consequence: 'The model reads the band, and no birthday is left. Names and phones still sit in the table the agency gets.', sim: only([bill('Names in the table sent', '2,400', 'bad')]) },
        { id: 'cmek', label: 'Encrypt the table with keys Freight controls (CMEK)', consequence: 'Encrypted on disk. Everyone allowed to read it, the agency included, reads every name and birth date.', sim: only([bill('Names readable by the agency', '2,400', 'bad')]) },
      ],
      correct: 'sdp-deid', also: 'bucket', why: '2 kinds of personal data, 2 transformations. Names and phones the model never uses are dropped, and the id becomes a token that still joins. A birth date the model needs only coarsely becomes a band. Access rules and encryption leave the people in the table.' },
    { id: 'pii-exam-pool', exam: true, from: 'risk', report: 'Tycho Market is pooling data for a new demand model: 300 BigQuery tables from 6 teams, and more arrive each month as teams join. Some were built by contractors years ago, and their column names say little. The model team wants to start in 2 weeks, in one training project. You need to know, before any table reaches the training project, whether it holds emails, phones or card numbers, and to check new tables the same way.', plain: 'Yara\'s privacy rule 3 says Market must know, before a table reaches the training project, whether it holds emails, phones or card numbers. 300 tables from 6 teams are being pooled, and the sample shows 3 tables with column names like f1, val and memo that say little.',
      ask: 'What should you do?',
      nudge: 'Notice that rule 3 asks to know what is inside the tables, while the column names say very little.',
      before: only([text('privacy rule 3', [{ v: 'before a table reaches the training project, we know whether it holds emails, phones or card numbers' }, { v: 'tables added later are checked the same way' }]),
        table('columns in 3 of the 300 tables', ['table', 'columns'], [['mkt_ops.t_0193', 'f1, f2, notes'], ['mkt_crm.contacts_old', 'c_id, val, ts'], ['mkt_fin.adj', 'ref, amt, memo']])]),
      options: [
        { id: 'col-access', label: 'Put policy tags on the columns each team lists as personal', consequence: 'Each team tags what it knows. notes, val and memo were never listed, and 41 tables hold phones in columns nobody named. The rule asked to know, not to guess.', sim: only([bill('Tables with unlisted personal data', '41', 'bad')]) },
        { id: 'sdp-discover', label: 'Run Sensitive Data Protection discovery over the source projects', consequence: 'Profiles come back per table and column, and new tables are profiled as they appear: 41 tables hold phones, 6 hold card numbers, in columns like notes and memo.', sim: only([table('discovery profiles', ['table', 'found'], [['mkt_ops.t_0193', 'phone in notes'], ['mkt_fin.adj', 'card number in memo']], { rowTones: ['warn', 'bad'] })]) },
        { id: 'namecheck', label: 'Schedule a SQL check that flags columns named like email, phone or card', consequence: 'It runs over INFORMATION_SCHEMA every night, new tables included. But f1, val and memo are named for nothing, so the phones and card numbers inside them are never flagged.', sim: only([bill('Tables with unflagged personal data', '41', 'bad')]) },
        { id: 'sdp-deid', label: 'Run a Sensitive Data Protection job that masks email and phone columns', consequence: 'It masks columns found by name, so email and phone go. A phone inside notes and a card number inside memo stay, and nobody can say which tables they sit in.', sim: only([bill('Tables understood', 'the ones named', 'bad')]) },
      ],
      correct: 'sdp-discover', why: 'The rule is to know where personal data sits, in tables whose names say little and that keep arriving. Discovery profiles data across projects and keeps profiling new tables. Tags and masking protect columns someone already found, and a check on column names trusts names that say little. The 2 week start rules nothing out.' },
    { id: 'pii-exam-scorecard', exam: true, from: 'risk', report: 'Tycho Bank is sending a loan default training table to an outside agency that builds its scorecards. The scorecard needs income and location as inputs, and Bank\'s model risk team wants its weights readable as amounts and areas. The table holds 900,000 rows with exact salary, full postcode and applicant id, which the agency never uses. It must reach the agency by month end. You need to send income and location, while the contract forbids any value that could single out an applicant.', plain: 'Yara must clear Bank\'s loan table before it goes to an outside agency, whose clause 9 forbids sending any value that could single out an applicant. A scorecard is a simple model that gives each input a weight, so its weights can be read, and this one needs income and location as inputs.',
      ask: 'What should you do?',
      nudge: 'Compare what the scorecard needs from income and location with what clause 9 lets Bank send.',
      before: only([text('agency contract, clause 9', [{ v: 'Bank sends no value that could single out an applicant' }]),
        table('loan_training, today', ['applicant id', 'salary', 'postcode', 'defaulted'], [['A-10442', '$71,400', 'M5V 2T6', 'no'], ['A-10443', '$38,900', 'K1A 0B1', 'yes']], { label: 3 })]),
      options: [
        { id: 'bucket', label: 'Drop applicant id, band salary and keep the first 3 postcode characters', consequence: 'The agency gets $60k to $80k and M5V: income and area as readable inputs, every band and area holds at least 50 applicants, and no row points to one applicant.', sim: only([table('loan_training, sent', ['salary band', 'area', 'defaulted'], [['$60k to $80k', 'M5V', 'no']], { label: 2, rowTones: ['good'], note: 'every band and area holds at least 50 applicants' })]) },
        { id: 'det-encrypt', label: 'Drop applicant id, then encrypt salary and postcode deterministically with Bank\'s key', consequence: 'No raw value leaves Bank, but the scorecard gets tokens it cannot read as amounts or areas, so its weights mean nothing to the model risk team.', sim: only([bill('Scorecard weights readable', 'no', 'bad')]) },
        { id: 'col-access', label: 'Drop applicant id, then put policy tags on the salary and postcode columns', consequence: 'Tags decide who reads a column inside Bank. The agency still receives exact salaries and full postcodes, which clause 9 forbids.', sim: only([bill('Exact postcodes sent', '900,000', 'bad')]) },
        { id: 'dropall', label: 'Drop applicant id, salary and postcode, and send the other columns', consequence: 'Nobody can be singled out, and the table reaches the agency in a day. But the scorecard has no income or location input, which it needs.', sim: only([bill('Income and location inputs', 'none', 'bad')]) },
      ],
      correct: 'bucket', why: 'The scorecard needs income and place, but not to the dollar or the door. Bucketing and generalizing keep the signal at a grain nobody can be picked out by, and the weights stay readable. Dropping the columns hides the signal entirely, encryption hides it too, and policy tags do not change what is sent. The month end date decides nothing.' },
    { id: 'pii-exam-doses', exam: true, from: 'risk', report: 'Tycho Care\'s phone app suggests a time for each patient\'s daily medicine reminder, from a timed log of doses kept on each phone. About 400,000 patients use the app, each with a few weeks of logs, and the app downloads an update each week. The app runs on 2 phone systems. You need a model that learns from every patient\'s dose times, while Care\'s privacy notice promises the logs never leave the phone in any form.', plain: 'Yara needs Care\'s phone app, which suggests a time for each patient\'s daily medicine reminder, to learn from when patients actually take their doses. Section 2 of the privacy notice says dose logs never leave the phone in any form, and the app already downloads an update each week.',
      ask: 'What should you do?',
      nudge: 'Look at what section 2 forbids leaving the phone, and what each choice has to send away first.',
      before: only([text('privacy notice, section 2', [{ k: 'dose logs', v: 'stay on your phone; never uploaded, in any form' }]), tiles(tile('Patients', '400,000'), tile('Logs per phone', 'a few weeks'))]),
      options: [
        { id: 'sdp', label: 'De-identify the logs with Sensitive Data Protection, then train', consequence: 'Names are gone, but the logs themselves must leave the phones to be de-identified and trained on, which section 2 forbids in any form.', sim: only([tiles(tile('Logs leave the phone', 'yes', 'bad'))]) },
        { id: 'dp', label: 'Train on the logs with differential privacy, so no patient stands out', consequence: 'Noise protects each patient in the model, but the raw logs had to be uploaded first to train on, which section 2 forbids.', sim: only([tiles(tile('Logs leave the phone', 'yes', 'bad'))]) },
        { id: 'local', label: 'Train a small model on each phone from its own logs', consequence: 'Nothing leaves the phones, but each model learns from a few weeks of one patient. Reminders land within the hour of the dose 41 times in 100.', sim: only([tiles(tile('Logs leave the phone', 'no', 'good'), tile('Reminders on time', '41 in 100', 'bad', '60 in 100'))]) },
        { id: 'federated', label: 'Use federated learning across the phones', consequence: 'Each phone improves the shared model on its own logs and uploads only the change to the model. The logs stay put, and the shared model learns from all 400,000 patients: on time 63 in 100.', sim: only([tiles(tile('Logs leave the phone', 'no', 'good'), tile('Reminders on time', '63 in 100', 'good', '60 in 100'))]) },
      ],
      correct: 'federated', why: 'When the examples may not leave the devices, train where they are: federated learning sends the model to the phones and brings back only model improvements, not the examples, then combines them. De identifying or adding noise both start with an upload the notice forbids. A model per phone keeps the logs home but learns from too little. 2 phone systems rule nothing out.' },
    { id: 'pii-exam-postcodes', exam: true, from: 'risk', report: 'Tycho Bank will send a partner grocery chain a weekly table of average card spending per postcode and day, which the chain\'s own model uses to plan stock. Some postcodes hold only a few Bank customers, and one large purchase by a known customer can be read straight off a small group\'s average. The table is built in BigQuery, and the chain wants it every Monday by 9 am. You need the table to reveal no one customer\'s spending, as Bank\'s rule requires.', plain: 'Yara must stop Bank\'s weekly table of average card spending per postcode and day, which a grocery chain uses to plan stock, from revealing any one customer\'s spending. In the table, a postcode with only 3 Bank customers has an average of $611, so one large purchase moves it a lot.',
      ask: 'What should you do?',
      nudge: 'Look at the postcode with only 3 customers, and what its average of $611 shows to anyone who reads it.',
      before: only([table('average spend, 1 day', ['postcode', 'Bank customers', 'average spend'], [['T2N', '4,210', '$38'], ['T9X', '3', '$611']], { cellTones: { '1,2': 'bad' } })]),
      options: [
        { id: 'tokens', label: 'Replace customer IDs with tokens before averaging', consequence: 'No ID ever reached the chain anyway. The averages are unchanged, and the $611 still shows one customer\'s purchase.', sim: only([tiles(tile('One customer readable', 'yes', 'bad'))]) },
        { id: 'suppress', label: 'Leave out postcodes with fewer than 20 customers', consequence: 'Small groups vanish, but comparing a large group\'s average week to week still shows when one known customer makes a large purchase.', sim: only([tiles(tile('One customer readable', 'by comparison', 'bad'))]) },
        { id: 'tags', label: 'Put policy tags on the spending column, for Bank analysts only', consequence: 'The source table is locked down inside Bank. The averages sent to the chain are exactly the same.', sim: only([tiles(tile('One customer readable', 'yes', 'bad'))]) },
        { id: 'dpquery', label: 'Apply differential privacy, the customer as the privacy unit', consequence: 'Each customer\'s spending is clamped and noise is added to each average, so no output reveals one purchase. Large postcodes stay within 2% of the true average.', sim: only([tiles(tile('One customer readable', 'no', 'good'), tile('Large postcode error', 'within 2%', 'good'))]) },
      ],
      correct: 'dpquery', why: 'The leak is in the output, so protect the output: BigQuery\'s differential privacy clamps each person\'s contribution and adds noise to each group\'s result, so statistics about groups do not expose one person. Tokens protect an identifier nobody receives, a size floor still leaks by comparison, and policy tags guard the source table, not the averages. The Monday deadline rules nothing out.' },
  ],
  clue: {
    question: 'What are we deciding? How to handle the personal data in the training table.',
    scenario: 'The table holds [[names]]. The model must [[join]]. [[contractor]] works in it. It is [[region]], and it holds [[size]].',
    phrases: [
      { id: 'names', text: 'driver names and phones', owner: 'risk', why: 'The model never uses names and phones, so there is no reason to keep them in the table at all.' },
      { id: 'join', text: 'join shifts on driver id (a code like D-2207 that links each parcel to its driver\'s shift records)', owner: 'risk', alt: 'quality', either: true, why: 'The model needs this link, so the driver id has to stay in some form, which is a reason to keep it. The raw id could still point to one driver, so it is also a reason to swap it for a token that joins the same way.' },
      { id: 'contractor', text: 'An agency contractor (someone from outside Tycho)', owner: 'risk', why: 'People outside Tycho can read the table, so access rules alone are not enough and the personal data should be out of it.' },
      { id: 'region', text: 'stored in 1 region (one Google Cloud location, for example us-central1)', owner: null, why: 'Where the table is stored does not take any person out of it, so it does not change how to handle the data.' },
      { id: 'size', text: '41,000 rows', owner: null, why: 'The number of rows does not change what personal data the table holds.' },
    ],
    verdict: 'Sensitive Data Protection: names and phones dropped, driver id tokenized so shifts still join.',
  },
  practice: {
    question: 'What are we deciding? How to handle the personal data in the missed visit table.',
    scenario: 'Tycho Care, the clinics, is building a missed visit model. The table holds [[contact]] and [[birth]]. The model must [[link]]. [[firm]] will train it, and the table [[encrypted]].',
    phrases: [
      { id: 'contact', text: 'patient names and email addresses', owner: 'risk', why: 'The model never uses names or emails, so they should be dropped from the table.' },
      { id: 'birth', text: 'exact birth dates', owner: 'risk', alt: 'quality', why: 'The model only needs a rough age, so a band such as 30 to 39 keeps what it learns from and hides the exact date.' },
      { id: 'link', text: 'join past visits on patient number', owner: 'risk', alt: 'quality', either: true, why: 'The model needs this link, so the number has to stay in some form, which is a reason to keep it. The raw number still points to one patient, so it is also a reason to swap it for a token that joins the same way.' },
      { id: 'firm', text: 'An outside analytics firm', owner: 'risk', why: 'People outside Tycho will read the rows, so access rules alone are not enough. The personal data should be out of the table.' },
      { id: 'encrypted', text: 'is encrypted at rest', owner: null, why: 'Encryption stops someone who steals the disks, but anyone allowed to read the table still sees every patient. It does not change how to handle the data.' },
    ],
    verdict: 'Sensitive Data Protection: names and emails dropped, birth dates banded, patient number tokenized so visits still join.',
  },
};

// ---------- Level 5: where the team works ----------

const notebook: Idea = {
  id: 'notebook',
  idea: 'Use Colab Enterprise when a team must share notebooks without looking after machines, since Google runs them. Use Workbench when the team needs control, such as its own software setup or a service account (the identity the notebook runs as). Both can use GPUs and a customer managed key, and both stop idle machines.',
  nearMiss: 'Use Workbench when a team must share notebooks without looking after machines, since Google runs them. Use Colab Enterprise when the team needs control, such as its own software setup or a service account (the identity the notebook runs as). Both can use GPUs and a customer managed key, and both stop idle machines.',
  nearMissWhy: 'Workbench is the one you set up yourself, with your own software setup and service account; Colab Enterprise is the one Google runs for you. This version swaps them.',
  runnerUp: 'One Workbench instance per person',
  facts: ['B20', 'B21', 'B22', 'B23', 'B24', 'B32', 'B33', 'B34', 'B27', 'B35', 'B36', 'B37', 'B39', 'B40', 'B45'],
  part: 'Colab Enterprise for the late parcel notebooks, from one runtime template',
  attempt: {
    setup: '5 people share one notebook machine, one login, a public IP. It ran all weekend: $310. Notebooks go by email, so 2 copies disagree. Nobody knows who exported the table.',
    ask: 'Where does the team work from Monday?',
    nudge: 'Look at what the shared login hides in the log, and what the machine did all weekend.',
    before: only([
      tiles(tile('People on one login', '5', 'bad'), tile('Public IP', 'yes', 'bad'), tile('Weekend bill', '$310', 'bad')),
      text('who ran it?', [{ k: 'Fri 17:42', v: 'export freight.parcels to a file' }, { k: 'user', v: 'jupyter (shared)', tone: 'bad' }], 'This log entry shows that a copy of the parcels table was saved as a plain text file on Friday at 17:42. The user is "jupyter (shared)", the one login all 5 people use, so the log cannot say which of them did it.')]),
    options: [
      { id: 'workbench', label: 'One Workbench instance each on Agent Platform, private, idle shutdown after 60 minutes',
        consequence: 'Safe and cheap: weekend bill $0. But 5 machines to keep in step (each can add a GPU, a chip for fast training), and the notebooks still travel by email.',
        sim: only([tiles(tile('Weekend bill', '$0', 'good'), tile('Machines to keep in step', '5', 'warn'), tile('Notebook copies', 'by email', 'bad'))]) },
      { id: 'cmek', label: 'Keep the shared machine, with no public IP, shut down at 6 pm',
        consequence: 'The machine is private and the weekend bill is $0. It is still one login, so the log cannot say who exported the table, and notebooks still go by email.',
        sim: only([tiles(tile('Public IP', 'no', 'good'), tile('Weekend bill', '$0', 'good'), tile('Who ran it', 'unknown', 'bad'))]) },
      { id: 'colab', label: 'Colab Enterprise, notebooks shared through IAM, idle runtimes shut down',
        consequence: 'All 5 open the same notebook. Each person\'s code runs with their own access, so the log names who ran what. Idle runtimes stop; nobody manages a machine.',
        sim: sim([n('tpl', 'Runtime template', 'one for the team', 'good'), n('nb', 'Shared notebook', 'IAM, 5 people', 'good'), n('rt', 'Runtimes', 'start on use, stop idle', 'good')],
          [e('tpl', 'rt', 1, 'good'), e('nb', 'rt', 2, 'good')], undefined,
          [text('who ran it?', [{ k: 'Mon 10:12', v: 'export freight.parcels to a file' }, { k: 'user', v: 'mirae.song', tone: 'good' }]), tiles(tile('Weekend bill', '$0', 'good'), tile('Machines to manage', '0', 'good'))]) },
    ],
    play: { kind: 'slider', prompt: 'Drag from your machine to one Google runs, and watch what changes.', label: 'Who runs the machines', start: 0, stops: [
      { value: 'You, 1 shared', option: 'cmek', readout: [{ label: 'Machines the team looks after', value: '1, shared by 5 on 1 login' }, { label: 'The log names who ran a cell', value: 'No' }, { label: 'Notebooks shared', value: 'By email' }, { label: 'Own container image', value: 'Yes' }] },
      { value: 'You, 1 each', option: 'workbench', readout: [{ label: 'Machines the team looks after', value: '5, kept in step by hand' }, { label: 'The log names who ran a cell', value: 'Yes' }, { label: 'Notebooks shared', value: 'By email' }, { label: 'Own container image', value: 'Yes' }] },
      { value: 'Google', option: 'colab', readout: [{ label: 'Machines the team looks after', value: '0' }, { label: 'The log names who ran a cell', value: 'Yes' }, { label: 'Notebooks shared', value: 'Through IAM' }, { label: 'Own container image', value: 'No: 1 runtime template for the team' }] },
    ] },
    correct: 'colab',
    runnerUp: 'workbench',
    why: 'The team needs to share notebooks and know who ran what, and nobody wants to run machines. Colab Enterprise shares through IAM and runs code with each user\'s own access. Workbench is safe too, but it is the pick when control matters more than sharing.',
  },
  incidents: [
    { id: 'notebook-gpu', from: 'speed', report: 'Play\'s 4 person prototype needs JAX on a GPU and an image with their own geometry library baked in. The demo is on Thursday. You need the same setup ready every morning for all 4 people, with no installs.', plain: 'Tobi says Play\'s 4 person prototype needs JAX, a library for fast numeric work on a GPU, a chip that speeds up training. They also need an image, a ready made setup with Play\'s own geometry library already installed, and the same setup every morning for the demo on Thursday.',
      ask: 'Where should they prototype?',
      nudge: 'Compare what the prototype needs, a GPU and its own image, with what each choice lets you set.',
      before: only([tiles(tile('Framework', 'JAX'), tile('Needs', 'GPU, own image'))]),
      options: [
        { id: 'colab', label: 'Use Colab Enterprise with a GPU runtime template', consequence: 'Runtimes start from Google\'s images, so the library goes in from the first cell each day: 20 minutes every morning, and one person\'s version differs.', sim: only([bill('Setup each morning', '20 min', 'warn')]) },
        { id: 'workbench', label: 'Use Workbench instances built from Play\'s own container image, with a GPU', consequence: 'Every instance starts with JAX, the library and the GPU ready. Demo on Thursday.', sim: only([bill('Setup each morning', '0 min', 'good')]) },
        { id: 'vm', label: 'Share one Compute Engine VM with a GPU and the library', consequence: 'It runs after a day of driver and library installs. 4 people share one login, and it bills all night: $70 a day.', sim: only([tiles(tile('Days to set up', '1', 'warn'), tile('Logins', '1 shared', 'bad'))]) },
      ],
      correct: 'workbench', why: 'When control and customization come first, Workbench fits: instances can be built from a custom container and run with GPUs. PyTorch, JAX and scikit-learn all run there.' },
    { id: 'notebook-cmek', from: 'risk', report: 'Care\'s data scientist needs a notebook on patient rows this week. Care policy 4.2 says patient data on disk must use keys Care controls (CMEK). You need a notebook that meets policy 4.2 and runs the dosing work only inside the team\'s validated image, care/stats:4.1.', plain: 'Yara says Care\'s data scientist needs a notebook on patient rows this week, and 2 rules apply. Policy 4.2 says patient data on disk must use keys Care controls (CMEK), and the dosing team\'s rule says dosing analyses may run only inside its validated image, care/stats:4.1, a saved setup of tools.',
      ask: 'Where should she work?',
      nudge: 'Check which of the 2 rules each choice can meet, including the saved setup the dosing work must run in.',
      before: only([text('Care policy 4.2', [{ v: 'patient data at rest: customer managed keys only' }]), text('dosing team tooling', [{ k: 'image', v: 'care/stats:4.1, validated' }, { k: 'rule', v: 'dosing analyses run only inside this image' }])]),
      options: [
        { id: 'cmek', label: 'Use a Workbench instance from care/stats:4.1, encrypted with Care\'s key (CMEK)', consequence: 'The instance starts from the validated image, and its disk uses Care\'s key. Revoke the key and the disk cannot be read.', sim: only([text('instance', [{ k: 'image', v: 'care/stats:4.1', tone: 'good' }, { k: 'encryption', v: 'CMEK, care-keyring/notebooks', tone: 'good' }])]) },
        { id: 'colab', label: 'Use Colab Enterprise, with Care\'s key on its runtimes and notebooks (CMEK)', consequence: 'The key policy is met: Colab Enterprise encrypts runtimes and notebooks with Care\'s key. But its runtimes start from Google\'s images, not care/stats:4.1, so the dosing work breaks the tooling rule.', sim: only([bill('Validated image', 'not used', 'bad')]) },
        { id: 'sdp-deid', label: 'De-identify the patient rows with Sensitive Data Protection', consequence: 'Good practice, and the rule still asks for Care\'s key on the disk.', sim: only([bill('Policy 4.2', 'not met', 'bad')]) },
      ],
      correct: 'cmek', why: 'Both notebooks can hold Care\'s key: Workbench instances and Colab Enterprise runtimes and notebooks support CMEK. What only Workbench meets here is the validated image, since an instance can be built from a custom container. De-identifying is a separate protection.' },
    { id: 'notebook-idle', from: 'cost', report: 'The notebook machine workbench-freight-2 billed 62 hours over the weekend at $5 an hour, $310 in all. Its last cell ran on Friday at 18:04. You need to stop paying for idle hours without relying on anyone to remember.', plain: 'Oskar noticed that a notebook machine called workbench-freight-2 billed 62 hours over the weekend at $5 an hour. Its last cell, one block of code, ran Friday at 18:04 and nobody touched it after, so it sat on and billed while doing nothing.',
      ask: 'What should you do?',
      nudge: 'Compare the hours the machine was used with the hours it billed, and think about what could stop it without anyone remembering.',
      before: only([bill('Weekend bill', '$310', 'bad')]),
      options: [
        { id: 'idle', label: 'Set idle shutdown to stop the instance after 60 idle minutes', consequence: 'Friday 19:04 it stops. Monday it starts in a minute, files intact. Weekend bill $5.', sim: only([bill('Weekend bill', '$5', 'good')]) },
        { id: 'smaller', label: 'Move to a smaller machine type, at $2 an hour', consequence: 'A cheaper machine still billing all weekend: 62 hours × $2 = $124.', sim: only([bill('Weekend bill', '$124', 'warn')]) },
        { id: 'rule', label: 'Make a team rule to stop the instance each evening', consequence: 'Most days it works. Last month it was forgotten on 4 evenings and one weekend: $190.', sim: only([bill('Bill from forgotten stops', '$190 a month', 'bad')]) },
      ],
      correct: 'idle', why: 'Workbench instances shut down when idle, from 10 to 1,440 minutes. A machine that stops costs nothing in idle hours.' },
    { id: 'notebook-garden', from: 'job', report: 'Market wants to try an open model on 200 return reasons this afternoon, to see if it sorts them into groups. You need a quick try, with nothing deployed for good and nothing bought.', plain: 'The team asks Market to try an open model, one whose weights anyone can download, on 200 return reasons this afternoon, to see whether it can sort them into groups. Nothing is to be deployed for good and nothing bought, so it is a quick try.',
      ask: 'How should Market try the model?',
      nudge: 'Look at what the team needs: a quick try this afternoon, with nothing deployed for good and nothing bought.',
      before: only([tiles(tile('Return reasons', '200'), tile('Deadline', 'this afternoon'))]),
      options: [
        { id: 'garden', label: 'Open the model\'s notebook in Model Garden', consequence: 'A sample notebook loads the open model. By 4 pm, 200 reasons are sorted into 6 groups.', sim: only([table('first rows', ['reason', 'group'], [['zip broke on day 2', 'quality'], ['ordered 2 sizes', 'fit']])]) },
        { id: 'tune', label: 'Tune the model on the 200 reasons first', consequence: 'A tuning run before anyone knows if the base model works.', sim: only([bill('Time to an answer', '3 days', 'bad')]) },
        { id: 'gemini', label: 'Run Gemini Flash with the same prompt, in the console', consequence: 'The 200 are sorted in minutes, by Gemini. Whether the open model can do it is still unknown.', sim: only([bill('Open model tested', 'no', 'bad')]) },
      ],
      correct: 'garden', why: 'Model Garden is for discovering and testing models from Google, partners and open sources. A notebook is the fastest place to try one before tuning or deploying.' },
    { id: 'notebook-garden-bill', from: 'cost', report: 'On Thursday an analyst opened a Model Garden notebook, deployed an open model on 1 L4 GPU with OpenModel, sorted 300 complaints and shut the notebook runtime. By Monday the project had billed 88 GPU hours. You need to stop the charge now and after every future test.', plain: 'Oskar noticed a charge for a model test that was supposed to be over. An analyst deployed an open model on 1 L4 GPU, a chip, to sort 300 complaints, then shut the notebook, and the table shows 2 resources in the Freight project on Monday, with 88 GPU hours billed since Thursday.',
      ask: 'What should you do?',
      nudge: 'Look at which of the 2 resources is still running on Monday, and which one stopped on Thursday.',
      before: only([table('Freight project, Monday', ['resource', 'state', 'since'], [['Colab Enterprise runtime', 'stopped', 'Thursday 17:10'], ['endpoint complaints-test, 1 L4 GPU', 'deployed', 'Thursday 15:02']], { rowTones: [null, 'bad'] }),
        tiles(tile('GPU hours since Thursday', '88', 'bad'))]),
      options: [
        { id: 'undeploy', label: 'Undeploy the model from its endpoint', consequence: 'The endpoint stops using the GPU at once, and the weekend charge ends. Next time the notebook\'s last cell undeploys it.', sim: only([bill('GPU hours after undeploy', '0', 'good')]) },
        { id: 'idle', label: 'Set idle shutdown on the notebook runtime template', consequence: 'The runtime already stopped on Thursday. The model runs on its own endpoint, which idle shutdown does not touch.', sim: only([bill('GPU hours a weekend', '64', 'bad')]) },
        { id: 'cheaper', label: 'Redeploy on a smaller machine from list_deploy_options', consequence: 'A smaller verified machine bills less an hour, and still bills every hour it stays deployed.', sim: only([bill('Hours billed a week', '168', 'warn')]) },
      ],
      correct: 'undeploy', why: 'A model deployed from a notebook lives on an endpoint, apart from the notebook, and uses project resources until it is undeployed. Stopping the runtime or picking a smaller machine leaves it running.' },
    { id: 'notebook-garden-eula', from: 'job', report: 'Kepler wants to try a gated open model from Model Garden on 100 support tickets this afternoon. The notebook from its model card stops at the deploy cell, and the project has quota for the GPU it asks for. You need the deploy to run so the test can finish today.', plain: 'The team asks Kepler to try a gated open model, one whose owner sets conditions for using it, from Model Garden, Google\'s catalog of models, on 100 support tickets this afternoon. The notebook stopped at its deploy cell, the step that starts the model running, with the message shown, and the project has quota, its allowed amount of GPU, for what it asks for.',
      ask: 'What should Kepler change?',
      nudge: 'Read the message in the output for what it says is needed, and compare it with what each choice changes.',
      before: only([text('deploy cell output', [{ k: 'call', v: 'OpenModel(...).deploy(machine_type, accelerator_type)' }, { k: 'status', v: 'stopped; the model card says use needs its license accepted', tone: 'bad' }])]),
      options: [
        { id: 'eula', label: 'Read the license, then pass accept_eula=True to deploy', consequence: 'The deploy runs on the verified machine, and by 3 pm the model sorts the 100 tickets.', sim: only([bill('Tickets sorted', '100', 'good')]) },
        { id: 'role', label: 'Give the notebook\'s account the Agent Platform admin role', consequence: 'More permissions, same message: the license was never accepted.', sim: only([bill('Deploy', 'refused', 'bad')]) },
        { id: 'bigger', label: 'Pick a larger machine from list_deploy_options', consequence: 'A larger GPU, same message, and the quota was never the problem.', sim: only([bill('Deploy', 'refused', 'bad')]) },
      ],
      correct: 'eula', why: 'A model whose card asks you to accept its license is deployed with accept_eula=True in the SDK, and a gated Hugging Face model needs a Hugging Face token as well. Roles and machine size answer other errors.' },
    { id: 'notebook-sa', from: 'risk', report: 'A notebook that builds features must read the raw scan table every night at 2 am, with nobody watching. The table\'s access rule says no analyst may read it. You need the nightly run to read the table without giving any analyst access.', plain: 'Yara says a notebook that builds features (the inputs the model learns from) must read the raw scan table, the unprocessed scans, every night at 2 am with nobody watching. The table\'s access rule says no analyst may read it. A service account is an identity for a program, not a person, with only the access it is granted.',
      ask: 'Where should the nightly notebook run?',
      nudge: 'Compare whose access each choice runs the code with, and who is allowed to read the raw table.',
      before: only([tiles(tile('Raw scan table', 'no analyst access'), tile('Runs', 'nightly, unattended'))]),
      options: [
        { id: 'colab', label: 'Schedule the notebook nightly in Colab Enterprise, owned by the lead analyst', consequence: 'A schedule runs with its owner\'s access, and no analyst can read the raw table. The run fails at 2 am.', sim: only([text('run log', [{ v: 'Access Denied: freight.raw_scans', tone: 'bad' }])]) },
        { id: 'workbench', label: 'Use a Workbench instance that runs as a service account', consequence: 'The service account reads the table at 2 am. No analyst gains access.', sim: only([text('run log', [{ v: 'as nightly-features@ service account', tone: 'good' }, { v: 'raw_scans read', tone: 'good' }])]) },
        { id: 'col-access', label: 'Grant the analysts\' group read access to the raw table, with audit logs on', consequence: 'The 2 am run works, and the audit log names each analyst who reads the table. 6 analysts now hold access the rule forbids.', sim: only([bill('Analysts with raw access', '6', 'bad', '0')]) },
      ],
      correct: 'workbench', why: 'Colab Enterprise is the usual pick for a team, but it runs code with each user\'s own access. A Workbench instance can run as a service account, which here is the point.' },
    { id: 'notebook-schedule', from: 'ops', report: 'Every Monday at 7 Yara opens the dispatch notebook and runs all its cells by hand to refresh the late parcel chart. Last Monday she was ill, and dispatch planned from a week old chart until noon. You need the chart refreshed every Monday with nobody at the keyboard and no machine for Kepler to look after.', plain: 'An on call alert shows that every Monday at 7 Yara opens the dispatch notebook and runs its cells by hand to refresh the late parcel chart. Last Monday she was ill, and dispatch planned from a week old chart until noon. The card says the run takes 12 minutes and the code changes twice a year.',
      ask: 'What should you set up?',
      nudge: 'Weigh how often the code changes and how long a run takes against what each choice costs to set up and keep on.',
      before: only([text('dispatch notebook', [{ k: 'last refreshed', v: 'Mon 07:12, by hand', tone: 'warn' }, { k: 'run takes', v: '12 minutes' }, { k: 'code changes', v: 'twice a year' }])]),
      options: [
        { id: 'pipeline', label: 'Rewrite the notebook as a pipeline in Agent Platform Pipelines, one component per step', consequence: '2 weeks of rewriting for a 12 minute chart whose code changes twice a year. Mondays stay manual until then.', sim: only([bill('Weeks to the first automatic run', '2', 'bad')]) },
        { id: 'schedule', label: 'Schedule the notebook in Colab Enterprise for Mondays 06:30, from the team\'s runtime template', consequence: 'At 06:30 a runtime starts as a service account, runs every cell, saves the finished notebook to a bucket and goes away. The chart is fresh by 06:45 each week.', sim: only([tiles(tile('Chart fresh by', '06:45', 'good'), tile('Machines to look after', '0', 'good'))]) },
        { id: 'cron', label: 'Leave a Workbench instance on all week, with a cron job', consequence: 'It runs on time, and bills 168 hours a week at $5 an hour for 12 minutes of work: $840 a week.', sim: only([bill('Bill a week', '$840', 'bad')]) },
      ],
      correct: 'schedule', why: 'A notebook that should run as it is, on a clock, with nobody watching, is a scheduled notebook run: Colab Enterprise starts a runtime from a template, runs it and saves the output to Cloud Storage. A pipeline earns its rewrite when steps, reruns and lineage matter.' },
    { id: 'notebook-git', from: 'risk', report: 'Mirae\'s feature code lives in one notebook on her Workbench instance, and nowhere else. She leaves on Friday, and the instance goes with her account. You need the code to survive Friday, with a record from now on of who changes the distance rule and when.', plain: 'Yara says Mirae\'s feature code exists in one notebook on her machine, called an instance, and nowhere else, and the instance goes with her account when she leaves on Friday, 3 days away. Yara also wants a record, from now on, of who changes the distance rule and when. A feature is an input the model learns from.',
      ask: 'What should you do first?',
      nudge: 'Count how many copies of the feature code exist today, and what Yara wants to know from now on.',
      before: only([tiles(tile('Copies of the feature code', '1', 'bad'), tile('Days until Friday', '3', 'warn'), tile('Change history', 'none', 'bad'))]),
      options: [
        { id: 'download', label: 'Download the notebook file to the team drive', consequence: 'A copy survives Friday. The next 2 edits make 3 copies, and nobody can say who changed the distance rule.', sim: only([bill('Changes with a name and date', '0', 'bad')]) },
        { id: 'git', label: 'Push the notebook to a GitHub repository from the Git panel', consequence: 'In 20 minutes the notebook sits in a repository the team owns. Every later change is a commit with a name and a date.', sim: only([tiles(tile('Copies the team owns', '1, in the repository', 'good'), tile('Changes with a name and date', 'all', 'good'))]) },
        { id: 'component', label: 'Turn the notebook into a pipeline component first', consequence: 'The right home later. It is 2 weeks of work, and Mirae leaves in 3 days.', sim: only([bill('Code saved by Friday', 'no', 'bad')]) },
      ],
      correct: 'git', why: 'Code that lives in one notebook dies with one disk. Workbench saves notebooks to a Git repository through jupyterlab-git: a backup others can open and a record of who changed what. A pipeline is the next step, not the rescue.' },
    { id: 'notebook-component', from: 'quality', report: 'The late model now retrains each week in a pipeline. Its features still come from cells 4 to 9 of Yara\'s notebook, which someone runs by hand first. Twice this month training read rows from a stale run. You need every run to use fresh features and to record which feature code made each model.', plain: 'Mirae noticed that the late model now retrains each week in a pipeline, a chain of automatic steps, but its features (the inputs the model learns from) come from cells 4 to 9 of Yara\'s notebook, which someone runs by hand first. Twice this month training read rows from a stale run, meaning an out of date one, and nobody can say which feature code made model v12. The table shows how each step of weekly run 12 runs and whether a record is kept.',
      ask: 'What should you do?',
      nudge: 'Follow the table row by row, and ask which step depends on a person remembering to run it.',
      before: only([table('weekly run 12', ['step', 'runs as', 'record kept'], [['features', 'notebook cells, by hand', 'none'], ['train', 'pipeline component', 'yes'], ['evaluate', 'pipeline component', 'yes']])]),
      options: [
        { id: 'schedule', label: 'Schedule the notebook an hour before the pipeline starts', consequence: 'Most weeks it finishes first. On a slow night it does not, and training reads last week\'s rows. The run record still shows no feature code.', sim: only([bill('Stale runs', '1 in 10', 'bad', '0')]) },
        { id: 'git', label: 'Save the notebook to a Git repository', consequence: 'The code has a history now. Training still reads whatever the last manual run wrote.', sim: only([bill('Stale runs', '2 this month', 'bad', '0')]) },
        { id: 'component', label: 'Package cells 4 to 9 as a Python function in a pipeline component', consequence: 'The features step now runs inside every pipeline run, before training, with its inputs and outputs recorded. Model v12 points to the exact code.', sim: only([tiles(tile('Stale runs', '0', 'good', '0'), tile('v12 feature code', 'recorded', 'good'))]) },
      ],
      correct: 'component', why: 'When notebook code feeds a pipeline, move it into the pipeline: the KFP SDK packages a Python function as a component, and each run records its inputs and outputs. A schedule beside the pipeline keeps 2 clocks that can drift apart.' },
    { id: 'notebook-two', from: 'cost', report: 'Mirae leaves on Friday. Her feature code lives only in one notebook on her Workbench instance, which goes with her account. The same instance billed 62 hours last weekend at $5 an hour, with the last cell run on Friday at 18:04. You need the code to survive Friday with a record of who changes the distance rule, and a lower weekend bill.', plain: 'Oskar noticed 2 problems on one notebook machine. Mirae\'s feature code lives only on it and goes with her account on Friday, and it billed 62 hours last weekend at $5 an hour although its last cell ran on Friday at 18:04. Yara also wants a record of who changes the distance rule and when; here a feature is an input the model learns from.',
      ask: 'Which 2 actions should you take?',
      nudge: 'Separate the 2 problems in the report, and ask which choices touch which one.',
      before: only([tiles(tile('Copies of the feature code', '1'), tile('Change history', 'none'), tile('Last weekend', '$310', 'bad'))]),
      options: [
        { id: 'download', label: 'Download the notebook file to the team drive', consequence: 'A copy survives Friday, with no record of who changes the distance rule next. The weekend bill stays $310.', sim: only([bill('Weekend bill', '$310', 'bad')]) },
        { id: 'idle', label: 'Set idle shutdown after 60 minutes on the team\'s machines', consequence: 'The instance stops at 19:04 on Friday: a weekend costs $5. The code still lives on one disk that goes on Friday.', sim: only([tiles(tile('Weekend bill', '$5', 'good'), tile('Copies of the code', '1', 'bad'))]) },
        { id: 'smaller', label: 'Move to a smaller machine type, at $2 an hour', consequence: 'A cheaper machine billing all weekend: 62 hours × $2 = $124. The code still dies with the account.', sim: only([bill('Weekend bill', '$124', 'bad')]) },
        { id: 'git', label: 'Push the notebook to a GitHub repository from the Git panel', consequence: 'The code survives Friday, and each later change is a commit with a name and a date. The instance still bills every idle weekend: $310.', sim: only([tiles(tile('Changes with a name', 'all', 'good'), tile('Weekend bill', '$310', 'bad'))]) },
      ],
      correct: 'git', also: 'idle', why: '2 separate risks. Code on one disk needs a repository the team owns: Workbench saves notebooks to Git. A machine nobody uses needs idle shutdown, from 10 to 1,440 minutes. Neither fix touches the other risk.' },
    { id: 'notebook-exam-pricing', exam: true, from: 'risk', report: 'Tycho Market\'s pricing team, 8 analysts new to machine learning, will prototype a markdown model over the next quarter. They must open and run each other\'s notebooks, and no platform staff look after notebooks. A few experiments need a GPU for an hour or 2. You need every query against the sales tables to run under the analyst\'s own identity, with notebook data on disk under a customer managed key in us-central1.', plain: 'Yara needs 8 analysts new to machine learning to share and run each other\'s notebooks for a quarter, with every query on the sales tables running under the analyst\'s own identity. The key policy says notebook data on disk must use a customer managed key (CMEK) in us-central1, a Google Cloud region.',
      ask: 'What should you do?',
      nudge: 'Match each requirement against what each choice gives and what it needs someone to look after.',
      before: only([text('Market key policy', [{ v: 'notebook data at rest: customer managed key, us-central1' }]),
        tiles(tile('Analysts', '8'), tile('Platform staff for notebooks', '0'), tile('GPU hours a month', 'about 20'))]),
      options: [
        { id: 'colab', label: 'Use Colab Enterprise, with a runtime template that sets the key and a GPU', consequence: 'Notebooks are shared through IAM and each analyst\'s code runs with their own access. Runtimes start from the template with the key and, when asked, a GPU, and stop when idle. Nobody looks after a machine.', sim: only([tiles(tile('Runs under own identity', 'yes', 'good'), tile('Machines to look after', '0', 'good'))]) },
        { id: 'workbench', label: 'Give each analyst their own Workbench instance with CMEK, a GPU and idle shutdown', consequence: 'Keys, GPUs and identities are all right. But 8 instances need someone to keep them in step, and the team has nobody for that, while notebooks move between people as files.', sim: only([tiles(tile('Instances to keep in step', '8', 'bad'), tile('Platform staff', '0'))]) },
        { id: 'sa', label: 'Run one shared Workbench instance as a service account, with CMEK and a GPU', consequence: 'One machine, one key, one GPU. Every query runs as the service account, so the sales tables never see which analyst asked, which the security team forbids.', sim: only([text('sales table audit log', [{ k: 'principal', v: 'pricing-nb@ service account', tone: 'bad' }])]) },
        { id: 'defaultkey', label: 'Use Colab Enterprise on default runtimes, with Google managed encryption', consequence: 'Sharing, own identity and idle stops are all right, with nothing to look after. But the runtimes encrypt with Google\'s own keys, and the policy asks for Market\'s customer managed key.', sim: only([bill('Customer managed key', 'not set', 'bad')]) },
      ],
      correct: 'colab', why: 'Sharing, each user\'s own identity and no machines to run point to Colab Enterprise. The key and the GPU are distractors: Colab Enterprise runtimes support CMEK and GPUs, as Workbench does. A service account breaks the identity rule; 8 instances break the staffing; default runtimes skip the key the policy asks for.' },
    { id: 'notebook-exam-solver', exam: true, from: 'cost', report: 'Tycho Freight\'s routing team runs 6 Workbench instances, each built from the team\'s own container image with a solver library that takes 40 minutes to build, and each with 1 GPU the solver needs. The team works across 3 time zones. Each instance is in use about 150 hours of a 720 hour month but billed for all 720. You need to cut the notebook bill by more than half this month.', plain: 'Oskar wants the bill for 6 Workbench instances, notebook machines, cut by more than half this month. The table shows 2 of them, each in use for about 135 to 150 hours of a 720 hour month but billed for all 720, and each is built from the team\'s own container image, a saved setup with a solver library that takes 40 minutes to build.',
      ask: 'What should you do?',
      nudge: 'Compare the hours in use with the hours billed, and what the custom image and the 3 time zones allow.',
      before: only([table('last month, per instance', ['instance', 'hours in use', 'hours billed', 'bill'], [['route-nb-1', 150, 720, '$1,080'], ['route-nb-4', 135, 720, '$1,080']], { cellTones: { '0,2': 'bad', '1,2': 'bad' } }),
        tiles(tile('Image', 'freight/solver:7, custom'), tile('Team hours', '06:00 to 22:00 across 3 zones'))]),
      options: [
        { id: 'rule', label: 'Create a Cloud Scheduler job that stops every instance at 19:00 each evening', consequence: 'Evenings in the first zone are saved, and colleagues 2 zones west lose their machines mid afternoon. The rule is switched off within a week.', sim: only([bill('Sessions cut off', '23 in a week', 'bad')]) },
        { id: 'colab', label: 'Move the team to Colab Enterprise runtimes, which stop when idle', consequence: 'Idle runtimes stop, but runtimes start from Google\'s images, not freight/solver:7. Each session rebuilds the solver for 40 minutes on a GPU, and a post startup script in the runtime template would still run that 40 minute build on every runtime. The bill barely falls.', sim: only([bill('Solver build each session', '40 min', 'bad')]) },
        { id: 'smaller', label: 'Move each instance to a smaller machine type, keeping its GPU', consequence: 'Each still bills all 720 hours, and the GPU is most of the hourly price. The bill falls by about 15%, short of the half finance wants.', sim: only([bill('Bill cut', 'about 15%', 'bad', 'more than half')]) },
        { id: 'idle', label: 'Set idle shutdown at 60 minutes on each of the 6 instances', consequence: 'An instance stops an hour after its last kernel activity, in whatever zone its owner sits, and starts again with the image and GPU intact. About 200 billed hours each instead of 720.', sim: only([table('next month, per instance', ['instance', 'hours billed', 'bill'], [['route-nb-1', 205, '$308']], { rowTones: ['good'] })]) },
      ],
      correct: 'idle', why: 'The instances bill 720 hours for about 150 of use. Idle shutdown stops each one after a set time with no kernel activity, whoever is working when. Colab Enterprise also stops idle runtimes, but the custom image keeps this team on Workbench; a fixed stop hour fails 3 time zones; a smaller machine still bills every hour.' },
    { id: 'notebook-exam-audit', exam: true, from: 'risk', report: 'Tycho Freight\'s audit team must rerun a 2023 model notebook that needs TensorFlow 2.12 by Thursday, to show the regulator how last year\'s numbers were made. The team shares one Workbench instance, whose default kernel runs the current TensorFlow for 6 other notebooks in daily use. The instance runs under its own service account and stops when idle. You need the audit notebook to run without changing the default kernel or rebuilding the shared instance, which IT forbids during the working week.', plain: 'Yara needs Freight\'s audit team to rerun a 2023 notebook that needs TensorFlow 2.12 by Thursday, to show the regulator how last year\'s numbers were made. A kernel is the program that runs a notebook\'s code with a set of library versions, and the shared instance\'s default kernel runs the current TensorFlow for 6 other notebooks in daily use.',
      ask: 'What should you do?',
      nudge: 'Look at what must stay unchanged on the shared instance, and what the audit notebook alone needs.',
      before: only([text('versions', [{ k: 'audit notebook', v: 'TensorFlow 2.12' }, { k: 'default kernel', v: 'current TensorFlow, 6 notebooks in daily use' }])]),
      options: [
        { id: 'downgrade', label: 'Install TensorFlow 2.12 into the default kernel with pip', consequence: 'The audit notebook runs. On Wednesday morning the 6 daily notebooks fail on the older version.', sim: only([tiles(tile('Daily notebooks working', '0 of 6', 'bad'))]) },
        { id: 'image', label: 'Build a container image with 2.12 and recreate the instance', consequence: 'It would work for good, but it replaces the shared instance midweek, which IT\'s rule forbids.', sim: only([tiles(tile('Allowed this week', 'no', 'bad'))]) },
        { id: 'colab', label: 'Open the notebook in a Colab Enterprise default runtime', consequence: 'The default runtime ships a current TensorFlow too. The 2023 notebook stops on the same version error.', sim: only([tiles(tile('Audit notebook runs', 'no', 'bad'))]) },
        { id: 'conda', label: 'Create a conda environment with 2.12, as its own kernel', consequence: 'From the JupyterLab terminal, an environment with TensorFlow 2.12 and ipykernel appears as a new kernel beside the default. The audit notebook uses it; the 6 others keep theirs.', sim: only([tiles(tile('Audit notebook runs', 'yes', 'good'), tile('Daily notebooks working', '6 of 6', 'good'))]) },
      ],
      correct: 'conda', why: 'An older framework version for one notebook belongs in its own conda environment, which Workbench shows as its own kernel; the shared default stays as it is. Installing over the default breaks everyone else, rebuilding the instance breaks IT\'s rule this week, and a default runtime elsewhere has the same new version. The service account and idle shutdown rule nothing out.' },
  ],
  clue: {
    question: 'What are we deciding? Which notebook tool the team works in.',
    scenario: '[[five]] share notebooks and [[nomachines]]. Yara wants [[who]]. The model [[sklearn]]. Data is [[small]].',
    phrases: [
      { id: 'five', text: '5 people (each opening the others\' notebooks)', owner: 'risk', alt: 'cost', either: true, why: 'Sharing among 5 people points to a tool that shares through IAM, Google Cloud\'s access control, instead of by email. Both tools can share, so it can also be read as background.' },
      { id: 'nomachines', text: 'nobody wants to manage a machine (no setting up, updating or stopping servers)', owner: 'cost', why: 'A tool whose runtimes start when used and stop when idle leaves no machine for anyone to look after.' },
      { id: 'who', text: 'to know who ran each cell (a cell is one block of notebook code)', owner: 'risk', why: 'Each person must run code under their own access, so every run has a name next to it.' },
      { id: 'sklearn', text: 'uses a common Python library for training models', owner: null, why: 'Both Colab Enterprise and Workbench run that library, so it does not separate the tools.' },
      { id: 'small', text: 'a 300 MB features table', owner: null, why: '300 MB fits in either tool, so the size does not separate them.' },
    ],
    verdict: 'Colab Enterprise: shared through IAM, each user\'s own access, idle runtimes stopped.',
  },
  practice: {
    question: 'What are we deciding? Which notebook tool Bank\'s analysts work in.',
    scenario: 'At Tycho Bank, the cards business, [[four]] open each other\'s notebooks daily, and [[noserver]]. Bank\'s auditors want [[audit]]. Some runs [[gpu]], and the data needs [[key]].',
    phrases: [
      { id: 'four', text: '4 analysts', owner: 'risk', alt: 'cost', either: true, why: 'Sharing among 4 people points to a tool that shares through IAM, Google Cloud\'s access control. Both tools can share, so it can also be read as background.' },
      { id: 'noserver', text: 'nobody wants to patch or stop a machine', owner: 'cost', why: 'A tool whose runtimes Google runs, and stops when idle, leaves no machine for anyone to look after.' },
      { id: 'audit', text: 'each run tied to the person who ran it', owner: 'risk', why: 'Each analyst must run code under their own access, so every run carries a name.' },
      { id: 'gpu', text: 'need a GPU', owner: null, why: 'Both Colab Enterprise and Workbench can use GPUs, so it does not separate the tools.' },
      { id: 'key', text: 'a customer managed key (an encryption key Bank controls)', owner: null, why: 'Both tools support a customer managed key, so it does not separate them.' },
    ],
    verdict: 'Colab Enterprise: shared through IAM, each analyst under their own access, idle runtimes stopped.',
  },
};

// ---------- Level 6: tracking experiments ----------

const RUNS = ['run', 'weeks of data', 'depth', 'weights', 'caught of 100'];
const experiments: Idea = {
  id: 'experiments',
  idea: 'Log every training run\'s data, settings and scores to Experiments on Agent Platform, so runs can be compared side by side (run 4 used 3 months of parcels and caught 71% of late ones). ML Metadata keeps the lineage: which data and code made which model. Pipelines make a run repeatable once you know what to repeat.',
  nearMiss: 'Log every training run\'s data, settings and scores to ML Metadata on Agent Platform, so runs can be compared side by side (run 4 used 3 months of parcels and caught 71% of late ones). Experiments keeps the lineage: which data and code made which model. Pipelines make a run repeatable once you know what to repeat.',
  nearMissWhy: 'Experiments is where runs are compared; ML Metadata records where each model came from. This version swaps the 2.',
  runnerUp: 'Turn the notebook into an Agent Platform Pipelines run',
  facts: ['B25', 'B26', 'B27', 'B28'],
  part: 'Experiments on Agent Platform: every late model run, compared',
  attempt: {
    setup: 'Mirae ran the late model 40 times in 2 weeks, changing data and settings. The best run caught 83 of 100, but nobody can say which data, settings or notebook made it. ',
    ask: 'How should runs be kept from now on?',
    nudge: 'Look at what the best run is missing today, and how often Mirae changes things while she tries ideas.',
    before: only([table('what is known about the best run', ['question', 'answer'], [['caught of 100', '83'], ['weeks of data', '?'], ['settings', '?'], ['notebook version', '?']], { cellTones: { '1,1': 'bad', '2,1': 'bad', '3,1': 'bad' } })]),
    options: [
      { id: 'pipeline', label: 'Turn the notebook into an Agent Platform Pipelines run, one pipeline per idea',
        consequence: 'Every run is repeatable and its artifacts stored. But Mirae changes settings 6 times a day, and each change is now a pipeline edit. 2 weeks of trying becomes 6.',
        sim: only([tiles(tile('Runs a day', '1', 'warn', '6'), tile('Repeatable', 'yes', 'good'))]) },
      { id: 'metadata', label: 'Record each run\'s data, settings and metrics in ML Metadata lineage',
        consequence: 'ML Metadata keeps where each model came from, as one graph per model. It gives no table of 40 runs to sort by caught, so the best run is still hard to find.',
        sim: only([text('lineage', [{ v: '40 graphs, no side by side view', tone: 'bad' }])]) },
      { id: 'experiments', label: 'Log each run\'s data range, settings and metrics to Experiments',
        consequence: 'Each run is a row. Sorted by caught, run 23 is on top with its weeks and settings beside it, and Mirae reruns it on purpose.',
        sim: sim([n('nb', 'Notebook', 'logs each run'), n('exp', 'Experiments', 'late-parcels', 'good'), n('cmp', 'Run comparison', '40 runs', 'good')],
          [e('nb', 'exp', 2, 'good'), e('exp', 'cmp', 2, 'good')], undefined,
          [table('experiment late-parcels', RUNS, [['run-23', 'Jan to Aug', 6, 'yes', 83], ['run-31', 'Mar to Aug', 6, 'yes', 81], ['run-07', 'Jan to Aug', 12, 'no', 64]], { rowTones: ['good', null, null], cellTones: { '0,4': 'good' } })]) },
    ],
    play: { kind: 'sort', prompt: 'Put each job with the tool that keeps its record. Mirae\'s 40 tries is one.', buckets: ['Experiments on Agent Platform', 'ML Metadata', 'Agent Platform Pipelines'], wrong: 'pipeline', items: [
      { id: 'tries', text: 'Compare Mirae\'s 40 tries side by side while she changes settings several times a day', bucket: 'Experiments on Agent Platform' },
      { id: 'audit', text: 'Show an auditor which table and which run made the model that is live now', bucket: 'ML Metadata' },
      { id: 'sunday', text: 'Retrain the chosen model the same way every Sunday', bucket: 'Agent Platform Pipelines' },
    ] },
    correct: 'experiments',
    runnerUp: 'pipeline',
    why: 'While trying ideas, each run needs its data, settings and metrics written down beside the others. Experiments does that with a line or 2 of logging. A pipeline is for repeating a run you already chose, and lineage is only there if something recorded it.',
  },
  incidents: [
    { id: 'experiments-audit', from: 'risk', report: 'The late model rerouted a driver\'s parcels for a month. The model, late-v3, was trained by the weekly pipeline run. You need to show which table snapshot and which code built late-v3.', plain: 'Yara noticed that the late model rerouted a driver\'s parcels for a month, and she must show which table snapshot, the data as it stood on 1 day, and which code built that model. The card shows the model name, late-v3, and "Built from ?", meaning that is not yet known.',
      ask: 'Where should you look?',
      nudge: 'Look at the question Yara must answer, which table snapshot and which code, and ask what the weekly run wrote down about them.',
      before: only([tiles(tile('Model', 'late-v3'), tile('Built from', '?'))]),
      options: [
        { id: 'metadata', label: 'Trace the model\'s lineage in ML Metadata', consequence: 'The graph shows the dataset snapshot, the code version and every parameter that made late-v3.', sim: only([text('lineage, late-v3', [{ k: 'data', v: 'freight.training@2026-10-31', tone: 'good' }, { k: 'code', v: 'commit 4e1b9c', tone: 'good' }, { k: 'run', v: 'pipeline run 118', tone: 'good' }])]) },
        { id: 'experiments', label: 'Scroll the run table in Experiments on Agent Platform', consequence: 'Metrics and settings are there. The table snapshot and code commit were never logged as runs.', sim: only([bill('Snapshot named', 'no', 'warn')]) },
        { id: 'git', label: 'Read the commit history of the training code in Git', consequence: 'Every code change is there, with a name and a date. Which commit and which table snapshot built late-v3 is not.', sim: only([bill('Snapshot named', 'no', 'bad')]) },
      ],
      correct: 'metadata', why: 'ML Metadata records artifacts, executions and their links as a graph. A pipeline run writes all of it, so a model\'s lineage can be traced and audited.' },
    { id: 'experiments-monthly', from: 'quality', report: 'The late model is retrained each month by hand in 9 steps, and twice someone skipped the split step. The steps have not changed since spring. You need every step to run every time, with each retrain\'s parameters and outputs on record for audit.', plain: 'Mirae noticed that the late model is retrained each month by hand in 9 steps, and twice someone skipped the split step, the one that sets aside test set rows. The table shows how many steps ran in each of the last 3 months, and audit also wants each retrain\'s parameters and outputs on record.',
      ask: 'What should you do?',
      nudge: 'Look at the steps run each month, and ask what makes every step happen every time.',
      before: only([table('last 3 retrains', ['month', 'steps run'], [['Aug', 9], ['Sep', 8], ['Oct', 8]], { rowTones: [null, 'bad', 'bad'] })]),
      options: [
        { id: 'pipeline', label: 'Run the retrain in Agent Platform Pipelines each month', consequence: 'All 9 steps run in order every time, and every parameter and artifact is stored.', sim: only([table('pipeline runs', ['month', 'steps run'], [['Nov', 9], ['Dec', 9]], { rowTones: ['good', 'good'] })]) },
        { id: 'experiments', label: 'Log each retrain\'s parameters and outputs to Experiments', consequence: 'Now the skipped step is recorded. It is still skipped.', sim: only([bill('Steps skipped', 'logged', 'warn')]) },
        { id: 'schedule', label: 'Schedule the 9 step notebook monthly in Colab Enterprise', consequence: 'Every cell runs on time, in order. Each run keeps only the saved notebook: no step\'s parameters or artifacts are recorded, so nobody can say which rows made a model.', sim: only([bill('Artifacts recorded', 'none', 'warn')]) },
      ],
      correct: 'pipeline', why: 'Once the steps are known, a pipeline repeats them exactly, and Agent Platform Pipelines stores every parameter and artifact in ML Metadata.' },
    { id: 'experiments-judge', from: 'job', report: 'Freight has 2 prompts that write its delay emails and must keep one. The test set is 500 delayed parcels, and the prompts change every few days. You need a fair comparison of the 2 prompts before they change again.', plain: 'The team asks Freight to keep one of 2 prompts, the instructions that tell a model what to write, for its delay emails. A test set of 500 delayed parcels exists, and the card shows the 2 emails the prompts wrote for the same parcel. An LLM judge is a model that grades other answers against written tests, like a reviewer.',
      ask: 'How should you compare the prompts?',
      nudge: 'Look at the 2 emails and ask whether there is one right wording to compare them with.',
      before: only([text('2 emails, one parcel', [{ k: 'A', v: 'Your parcel is late. Sorry.' }, { k: 'B', v: 'Your parcel is a day behind; it reaches you Friday.' }])]),
      options: [
        { id: 'judge', label: 'Run an LLM judge over the replies of A and B', consequence: 'B passes the clarity and new date tests on 412 of 500 replies, A on 190.', sim: only([tiles(tile('B passes', '412 of 500', 'good'), tile('A passes', '190 of 500'))]) },
        { id: 'computed', label: 'Score exact match against a reference email', consequence: 'No email matches a reference word for word. Both score 0.', sim: only([bill('Exact match', '0 and 0', 'bad')]) },
        { id: 'human', label: 'Have 3 support agents rate 100 emails from each prompt', consequence: 'Fair ratings on 200 emails, after 4 days of agents\' time. The prompts change before they finish, and 100 a prompt is a thin sample.', sim: only([bill('Weeks to a verdict', '2', 'bad')]) },
      ],
      correct: 'judge', why: 'With no single right wording, a formula has nothing to match. The Gen AI evaluation service scores with an LLM as a judge, and running the same tests on both versions compares them.' },
    { id: 'experiments-computed', from: 'ops', report: 'gemini-extract pulls tracking numbers from 2,000 customer emails, and nobody has chosen how to score its answers. Each email\'s tracking number is on file. You need a strict metric, because one wrong digit means the wrong parcel.', plain: 'An on call alert shows that gemini-extract, a Gemini job that pulls tracking numbers out of 2,000 customer emails, has no way of being scored yet: "Eval method: not set" means nobody has chosen how its answers are judged. The table shows the tracking number on file and the number extracted, and E-2 differs by 2 swapped digits. A computed metric is a formula that compares an answer with a right answer kept on file, and an LLM judge is a model that grades answers against written tests.',
      ask: 'How should you score the extraction?',
      nudge: 'Look at the table and ask whether each email has exactly one right answer on file.',
      before: only([table('3 emails', ['email', 'tracking number on file', 'tracking number extracted'], [['E-1', 'TY4410', 'TY4410'], ['E-2', 'TY9021', 'TY9012']], { rowTones: [null, 'bad'] })]),
      options: [
        { id: 'judge', label: 'Have an LLM judge rate each answer from 1 to 5', consequence: 'TY9012 for TY9021 gets a 4: close. A wrong number is a wrong parcel.', sim: only([bill('Wrong numbers rated 4 or 5', '61', 'bad')]) },
        { id: 'computed', label: 'Score exact match against the number on file', consequence: '1,932 of 2,000 exact. Every miss is a miss.', sim: only([tiles(tile('Exact match', '96.6%', 'good'), tile('Misses', '68'))]) },
        { id: 'rouge', label: 'Score ROUGE against the number on file, as a computed metric', consequence: 'TY9012 shares most characters with TY9021, so it earns most of the credit. A wrong number is a wrong parcel, and ROUGE pays it anyway.', sim: only([bill('Wrong numbers with partial credit', '61', 'bad')]) },
      ],
      correct: 'computed', why: 'The usual gen AI answer is an LLM judge. Here every email has one right answer on file, so a computed metric against that ground truth is exact, cheap and strict.' },
    { id: 'experiments-curves', from: 'quality', report: 'Play ran 6 training runs, and each logged its error after every pass over the data. You want all 6 curves on one chart, kept with the runs.', plain: 'Mirae wants the error curves of Play\'s 6 training runs on one chart, kept with the runs. A training run is one go at teaching the model, and each run logged its error after every pass over the data, 200 points per run.',
      ask: 'Where should you keep the curves?',
      nudge: 'Ask what kind of record holds an error value after every pass, run by run.',
      before: only([tiles(tile('Runs', '6'), tile('Points per run', '200'))]),
      options: [
        { id: 'experiments', label: 'Log the curves to Experiments', consequence: '6 curves on one chart. Run 4 is the one whose test set error turns up after pass 60.', sim: only([table('runs, test set error at pass 60 and 200', ['run', 'test set error at pass 60', 'test set error at pass 200'], [['run-2', 0.31, 0.29], ['run-4', 0.30, 0.38]], { rowTones: [null, 'warn'] })]) },
        { id: 'metadata', label: 'Record the curves in ML Metadata with each run', consequence: 'It holds each run\'s inputs and outputs as a graph: lineage, with no chart of error by pass.', sim: only([bill('Curves', 'none', 'warn')]) },
        { id: 'pandas', label: 'Draw the curves in a matplotlib cell in the team notebook', consequence: 'One chart today, from 6 files copied by hand. Run 7 means redrawing it, and the chart lives with no run.', sim: only([bill('Curves kept with runs', '0 of 6', 'warn')]) },
      ],
      correct: 'experiments', why: 'Experiments compares runs, and its managed TensorBoard stores time series metrics such as an error curve over training.' },
    { id: 'experiments-exam-churn', exam: true, from: 'quality', report: 'Tycho Bank\'s 4 data scientists are trying ideas for a churn network in Colab Enterprise notebooks, about 15 runs a day between them, changing features, layer sizes and learning rates. Each run logs a loss curve, and each person keeps each run\'s AUC in a different place. Every notebook is already saved to Git, and a pipeline will later retrain the chosen setup each month. You need to compare all runs side by side by Friday and show why the chosen setup beat the others.', plain: 'Mirae needs Bank\'s 4 data scientists, who run about 15 trials a day on a churn model, one that predicts which customers will leave, to choose one setup by Friday and show why it beat the others. The table shows 3 people keeping their AUC (the number each run is ranked by, where 1 is perfect) and curves in 3 different places. A feature is an input the model learns from.',
      ask: 'What should you do?',
      nudge: 'Look at where AUC and curves are kept today, and what the Friday choice needs to compare.',
      before: only([table('how runs are kept today', ['person', 'where AUC goes', 'where curves go'], [['Ana', 'a sheet', 'screenshots'], ['Tomas', 'commit messages', 'none'], ['Lee', 'printed in cells', 'in the notebook']], { rowTones: ['warn', 'warn', 'warn'] }),
        tiles(tile('Runs a day', 'about 15'), tile('Decision', 'Friday'))]),
      options: [
        { id: 'git', label: 'Commit each run\'s notebook to Git, with its settings and AUC in the message', consequence: 'Every run has a commit, and the 4 histories hold 70 messages by Friday. Nobody can sort them by AUC or lay the curves side by side.', sim: only([bill('Runs compared side by side', '0', 'bad')]) },
        { id: 'experiments', label: 'Log each run\'s settings, scores and loss curve to one experiment', consequence: 'All runs from 4 people sit in one table, sortable by score, with each loss curve in the experiment\'s TensorBoard. Friday\'s choice is run 52, with its settings beside it.', sim: only([table('experiment churn-net', ['run', 'layers', 'learn rate', 'AUC'], [['run-52', '256, 64', 0.001, 0.84], ['run-37', '512, 128', 0.003, 0.82]], { rowTones: ['good', null] })]) },
        { id: 'tb', label: 'Write each run\'s loss curve to a TensorBoard log folder in Cloud Storage', consequence: 'The curves are kept, in 4 people\'s folders. Settings and AUC are not beside them, so on Friday nobody can sort the 70 runs by AUC.', sim: only([bill('Runs sortable by score', '0', 'bad')]) },
        { id: 'pipeline', label: 'Build the training as an Agent Platform Pipelines run now, one run per idea', consequence: 'Every run is recorded, and each idea is now a pipeline edit and a compile. 15 runs a day becomes 4, and Friday arrives with a third of the ideas tried.', sim: only([tiles(tile('Runs a day', '4', 'bad', '15'))]) },
      ],
      correct: 'experiments', why: 'Many quick runs from several people, compared by settings, AUC and curve: that is Experiments, with its managed TensorBoard for the curves. Git keeps code, and log folders keep curves, but neither is a sortable table of runs. A pipeline is for repeating the setup once chosen; the monthly retrain later decides nothing today.' },
    { id: 'experiments-exam-leaflets', exam: true, from: 'job', report: 'Tycho Care uses Gemini to rewrite discharge letters as plain language leaflets for patients, and a new prompt is ready. There are no reference leaflets to compare against. The test set is 300 letters, prompts change every week, and 2 nurses can give 4 hours a week to review. You need to show the clinical board whether the new prompt beats the current one on clarity and on keeping every medicine and dose.', plain: 'The clinical board will switch Care to a new Gemini prompt only if it beats the current one on clarity and on keeping every medicine and dose, and there are no reference leaflets to compare against. The card shows one discharge letter, given to a patient leaving care, and its 2 leaflets. A computed metric is a formula that compares text with a reference text, and an LLM judge is a model that grades text against written tests.',
      ask: 'How should you compare the 2 prompts?',
      nudge: 'Notice there are no reference leaflets, and that the board wants the new prompt compared with the current one.',
      before: only([text('letter 118, 2 leaflets', [{ k: 'letter', v: 'Metformin 500 mg twice daily with meals; review HbA1c in 3 months.' }, { k: 'current', v: 'Take metformin with food. See us later.' }, { k: 'new', v: 'Take one 500 mg metformin tablet with breakfast and one with dinner. We will check your blood sugar in 3 months.' }]),
        tiles(tile('Test letters', '300'), tile('Reference leaflets', 'none'), tile('Nurse review', '4 h a week'))]),
      options: [
        { id: 'computed', label: 'Score ROUGE between each leaflet and its source letter', consequence: 'ROUGE rewards copying the letter\'s words, so the leaflet that keeps the jargon scores best. Without a reference leaflet there is no right text to measure against.', sim: only([bill('Higher ROUGE', 'the jargon leaflet', 'bad')]) },
        { id: 'human', label: 'Have the 2 nurses rate all 600 leaflets on clarity and doses', consequence: 'Careful ratings at about 3 minutes a leaflet: 30 hours, more than 7 weeks of their 4 hours. The prompts change 7 times before the board hears in week 8.', sim: only([bill('Weeks to a verdict', '8', 'bad')]) },
        { id: 'pointwise', label: 'Use the Gen AI evaluation service with an LLM judge on the new leaflets only', consequence: 'Each new leaflet gets a clarity and dose score from the judge, 4.1 of 5 on average. The current prompt is never scored, so the board cannot see that the new one beats it.', sim: only([bill('Current prompt scored', 'no', 'bad')]) },
        { id: 'judge', label: 'Use the Gen AI evaluation service with one LLM judge and the same tests on both prompts', consequence: 'The judge runs the same clarity and dose tests on both leaflets for each letter: the new prompt passes on 251 of 300, the current one on 140. The nurses spend their 4 hours on the 49 it failed.', sim: only([tiles(tile('New prompt passes', '251 of 300', 'good'), tile('Nurse hours used', '4', 'good'))]) },
      ],
      correct: 'judge', why: '2 versions, no single right wording and no reference: the same rubric tests, run by an LLM judge on both prompts, fit, and the nurses check where it matters. Scoring only the new prompt shows nothing to beat. A computed metric needs ground truth; a full human review misses the weekly pace. Gemini as the writer rules nothing out.' },
  ],
  clue: {
    question: 'What are we deciding? Where the training runs get tracked.',
    scenario: 'Mirae runs [[six]], changing [[what]]. She needs to [[compare]]. The model is [[trees]], trained on [[size]].',
    phrases: [
      { id: 'six', text: '6 runs a day (6 separate tries, each with its own settings)', owner: 'speed', either: true, why: 'Many quick tries a day point to logging each run as it happens, instead of building a pipeline for every idea. It can also be read as background, because how often she runs does not say where the runs should be kept.' },
      { id: 'compare', text: 'compare every run\'s settings and metrics (side by side in one table)', owner: 'quality', alt: 'job', why: 'Seeing runs side by side with their settings and metrics is what Experiments is for.' },
      { id: 'what', text: 'weeks of data and settings (for example 8 or 12 weeks of history, or 100 or 300 small models)', owner: 'quality', alt: 'job', either: true, why: 'The weeks and settings change on every run, and those are what each run must log next to its metrics. If nothing changed between runs, there would be nothing to compare. It can also be read as background, since any change could be logged the same way.' },
      { id: 'trees', text: 'many small models added together, each one fixing the mistakes of the one before', owner: null, why: 'Runs from any kind of model can be logged the same way, so the model type does not pick the tool.' },
      { id: 'size', text: '2 million rows', owner: null, why: 'Any number of rows can be logged the same way, so size does not pick where runs are tracked.' },
    ],
    verdict: 'Experiments on Agent Platform: every run logged and compared.',
  },
  practice: {
    question: 'What are we deciding? Where the quit model\'s training runs get tracked.',
    scenario: 'At Tycho Play, the games studio, an analyst [[tries]] on a model of which players quit. She must [[best]]. She [[git]]. The model is [[net]] and trains [[gpu]].',
    phrases: [
      { id: 'tries', text: 'tries 10 settings a day', owner: 'speed', either: true, why: 'Many quick tries point to logging each run as it happens, not building a pipeline for every idea. It can also be read as background, because how often she runs does not say where runs are kept.' },
      { id: 'best', text: 'find which run had the best metric last week, and with which settings', owner: 'quality', alt: 'job', why: 'Finding the best of many runs needs each run\'s settings and metrics kept side by side, which is what Experiments is for.' },
      { id: 'git', text: 'saves her notebook\'s code each night', owner: null, why: 'Saving the code keeps the code, not each run\'s settings and metrics, so it does not track the runs.' },
      { id: 'net', text: 'a new kind of model', owner: null, why: 'Runs from any kind of model are logged the same way, so the model type does not pick the tool.' },
      { id: 'gpu', text: 'on 1 GPU', owner: null, why: 'The hardware does not pick where runs are tracked.' },
    ],
    verdict: 'Experiments on Agent Platform: every run\'s settings and metrics logged and compared.',
  },
};

// ---------- Launch: Freight's late parcel model, from blank ----------

// Game prices: monthly, scaled for Tycho Freight. Real prices depend on volume and region.
const caughtOf = (p: Picks) => (p.data === 'pickupwx' ? 82 : 78) + (p.split === 'timeup' ? 1 : 0);
const price = (k: string, id: string) => launch.columns.find(c => c.key === k)!.options.find(o => o.id === id)!.cost;
// Money hints: every figure comes from the option prices and caughtOf, so a hint cannot drift from the bill.
// The brief prices no late parcel, so par is the lowest bill that passes; a hint names what the extra money buys.
const weatherTip = () => `The weather feed costs ${usd(price('data', 'pickupwx') - price('data', 'pickup'))} to catch ${caughtOf({ data: 'pickupwx' }) - caughtOf({ data: 'pickup' })} more in 100. The brief asks for 75.`;
const upTip = () => `Upsampling adds ${usd(price('split', 'timeup') - price('split', 'timew'))} of training rows to catch ${caughtOf({ split: 'timeup' }) - caughtOf({ split: 'timew' })} more in 100. Class weights do nearly as well for nothing.`;
const flowTip = () => `The scan log is a table in BigQuery and the work is a GROUP BY. SQL does it for ${usd(price('prep', 'dataflow') - price('prep', 'bq'))} less.`;
const encTip = () => `Encryption you never reverse is a hash that costs ${usd(price('pii', 'detenc') - price('pii', 'hash'))} more.`;

const launch: LaunchSpec = {
  brief: 'Tycho Freight wants a late or on time warning for every parcel at the 8 am pickup, 2 million parcels a day, so dispatch can reroute. 3 years of parcels and a 6 TB scan log sit in BigQuery. About 8 parcels in 100 arrive late. The delivered parcels table holds hours in transit, driver names and phones, and the driver id that joins shift records. Mirae wants 75 of every 100 late parcels caught on weeks the model never saw.',
  checks: {
    job: 'Asked: a warning for every parcel at the 8 am pickup, 2 million a day.',
    quality: 'At least 75 of every 100 late parcels caught, on weeks after the training data ends. Where did that number come from?',
    cost: 'Under $1,200 a month.',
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
      { id: 'timeup', name: 'Split by date, late parcels upsampled in training', short: 'By date, upsampled', desc: 'Late rows repeated in training only. 40% more training rows.', cost: 150, managed: 1, care: 3 },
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
      { id: 'tags', name: 'Policy tags on name and phone', short: 'Policy tags', desc: 'Only Freight HR reads the 2 columns. They stay in the table.', cost: 80, managed: 2, care: 1 },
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
    if (p.data === 'all') { quality = { ok: false, why: 'Test set 99, live 58. Hours in transit is filled in after delivery; the model read the answer.' }; lane = 'flattered'; }
    else if (p.split === 'random') { quality = { ok: false, why: 'Test set 86 on rows picked at random; on the weeks after training, 71.' }; lane = 'flattered'; }
    else if (p.split === 'time') { quality = { ok: false, why: 'Caught 62 of 100 on October. With 8 late in 100, the model learned to say on time.' }; lane = 'rare'; }
    else quality = { ok: true, why: `Caught ${caughtOf(p)} of 100 late parcels on October, weeks the model never saw.` };
    if (crash) lane = 'crash';
    const riskWhy: Record<string, string> = {
      raw: 'Driver names and phones sit in the training table, readable by 6 analysts and a contractor.',
      tags: 'Policy tags hide 2 columns from the contractor. The names and phones still sit in the training table.',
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
      p.prep === 'pandas' ? text('2 am feature run', [{ v: 'MemoryError: kernel restarted', tone: 'bad' }], 'The 2 am job that builds each parcel\'s features ran out of working memory and stopped, so dispatch gets no warnings.')
        : p.data === 'all' ? pair(99, 58) : p.split === 'random' ? pair(86, 71)
          : lateGrid(p.split === 'time' ? 124 : caughtOf(p) * 2, p.split === 'time' ? 140 : 230, '2,500 October parcels, 200 of them late'),
      tiles(tile('Caught of 100', v.marks.quality?.ok ? String(caughtOf(p)) : 'under 75', tone('quality'), '75 or more'),
        tile('Bill', `$${v.bill.toLocaleString('en-US')} a month`, !works(v) ? 'idle' : v.bill <= launch.budget ? 'good' : 'bad', '$1,200 or less')),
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
  laneAxis: 'how honest the late parcel recall is',
  lanes: [
    { id: 'real', label: 'Honest recall, enough caught', test: v => v.lane === 'real' },
    { id: 'rare', label: 'Honest recall, too few caught', test: v => v.lane === 'rare' },
    { id: 'flattered', label: 'Flattered by a leak or a random split', test: v => v.lane === 'flattered' },
    { id: 'crash', label: 'No warnings at all', test: v => v.lane === 'crash' },
  ],
  outcome: v => (v.marks.job?.ok && v.marks.quality?.ok ? 'Dispatch reroutes late parcels at 8 am, on a score that holds live.' : 'Dispatch gets a list it cannot trust, or none.'),
  share: {
    headline: ['I built a late parcel model', 'whose score held up live'],
    sub: ['2 million parcels a day,', 'no driver\'s name in the training data.'],
    parts: ['BigQuery SQL', 'Time split', 'Sensitive Data Protection'],
    post: 'I built a late parcel model in a study game about machine learning: only columns known at pickup, split by date, no driver\'s name in the training data, and test set recall that matched live recall.',
  },
  cheapHint(p) {
    const tips: string[] = [];
    if (p.data === 'pickupwx') tips.push(weatherTip());
    if (p.split === 'timeup') tips.push(upTip());
    if (p.prep === 'dataflow') tips.push(flowTip());
    if (p.pii === 'detenc') tips.push(encTip());
    return tips.length ? tips.join(' ') : null;
  },
};

// ---------- Peaks: each level ends with the part it built under load ----------

const peaks: Record<string, Level['peak']> = {
  'data-1': {
    by: 'quality', title: 'November, week 1',
    text: 'The model reads only what dispatch knows at 8 am. Test set 81, live 79. 2 numbers that agree.',
    sim: only([pair(81, 79), table('one parcel at the 8 am pickup', ['parcel', 'km', 'depot', 'weather', 'late?'], [['P-2210', 35, 'North', 'rain', 'late, 0.71']], { label: 4, cellTones: { '0,4': 'good' } })]),
  },
  'data-2': {
    by: 'quality', title: 'November, all of it',
    text: 'Trained on January to August, settings chosen on September, tested once on October: 79. November live: 78. The test looked like the future because it was the future.',
    sim: only([pair(79, 78, undefined, 'October, test set'), lateGrid(156, 230, '2,500 November parcels, 200 of them late')]),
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
    text: '5 people open one shared notebook. Each run carries a name. The weekend bill for notebooks: $0.',
    sim: only([tiles(tile('People sharing', '5', 'good'), tile('Weekend bill', '$0', 'good'), tile('Runs with a name', '100%', 'good'))]),
  },
  'data-6': {
    by: 'quality', title: 'Run 23, again',
    text: 'Mirae reruns run 23 from its logged weeks and settings. 83 of 100, the same as before. 40 runs sit side by side, the losers too.',
    sim: only([table('experiment late-parcels', RUNS, [['run-23', 'Jan to Aug', 6, 'yes', 83], ['run-23 rerun', 'Jan to Aug', 6, 'yes', 83]], { rowTones: ['good', 'good'] })]),
  },
};

const levels: Level[] = [
  { id: 'data-1', title: '99%', hook: '99 of 100 late parcels caught on the test set. Live, 58. Which of those 2 numbers did the notebook earn?', hookBy: 'quality', brief: 'Last time the returns model went live at Tycho Market; now it is week 3 at Tycho Freight, the delivery service, whose analysts built a model that caught 99 of every 100 late parcels in its test. Today you find out whether that number can be believed.', symptom: 'A notebook that catches 99 in 100 and fails live', idea: leakage, peak: peaks['data-1'], reflect: 'Why did using only what dispatch knows at 8 am make test set and live recall agree? One line, in your own words.', proof: 'With only what dispatch knows at 8 am, the model caught 81 in 100 late parcels on the test set, and 79 in 100 in its first live week.',
    after: { by: 'quality', text: 'The late model reads only what dispatch knows at 8 am. Test set 81, live 79. I would still like a test on weeks it never saw.' } },
  { id: 'data-2', title: 'Next month is not a random month', hook: 'Asked: warn dispatch about late parcels next month. The notebook was tested on days picked at random from January to October.', hookBy: 'job', brief: 'Last time you took the column that gave the answer away out of the late parcel model, and its test set and live recall finally agreed: 81 and 79. Today Mirae, the research scientist, asks whether a test picked at random from January to October is fair to next month\'s parcels.', symptom: 'Test set 84, live 71', idea: timeSplit, peak: peaks['data-2'], skip: ['incident'], reflect: 'Why was a split by date the honest test here? One line, in your own words.', proof: 'Tested once on October, it caught 79 in 100 late parcels. In live November, on parcels it never saw, it caught 78.',
    after: { by: 'quality', text: 'October said 79 and November said 78. I would like December before I sign, and I will sign.' } },
  { id: 'data-3', title: '6 terabytes', hook: 'MemoryError at row 41,000,000 of 9,800,000,000. Kernel restarted. Source: freight.scan_log, 6 TB.', hookBy: 'ops', brief: 'Last time the late parcel test came out honest: 79 on October, and 78 live in November. Today the model needs fresh inputs every night from Tycho Freight\'s 6 TB scan log, the record of every parcel scan, which crashes the analysts\' notebook, and you decide where those inputs get built.', hookPlain: 'The analysts\' notebook tried to load Freight\'s scan log, the record of every parcel scan, and stopped after 41 million of its 9.8 billion rows. MemoryError means the machine ran out of working memory, and a kernel is the program that runs the notebook, so "kernel restarted" means it shut down and started over. Without that log the model has no fresh inputs for tomorrow\'s warnings, and freight.scan_log is the name of the table, 6 TB in size. The notebook holds tables in memory with pandas, a Python tool that is quick on a sample but stuck when the data outgrows the machine.', symptom: 'A notebook that dies at row 41 million', idea: prepTool, peak: peaks['data-3'], reflect: 'Why was SQL in BigQuery the right place to build these features? One line, in your own words.', proof: 'The nightly SQL read 6.1 TB of scans in 4 minutes and wrote 2,000,000 rows, and the notebook that died at row 41 million now reads 300 MB without restarting.',
    after: { by: 'speed', text: 'Features are ready at 2:04 every night. I told dispatch the 8 am warnings start Monday.' } },
  { id: 'data-4', title: 'Names in the table', hook: 'The training table has every driver\'s name and phone. Who will open it, and does the model need to know who drove?', hookBy: 'risk', brief: 'Last time the nightly features were set to be ready by 2:04 each morning, so the 8 am warnings start Monday. Today Yara, the model risk lead, looks at the people inside the training table: Tycho Freight\'s drivers are in it, and people from inside and outside Tycho are about to work in it.', symptom: 'Driver names in the training data', idea: pii, peak: peaks['data-4'], reflect: 'Why did removing names and tokenizing driver id fit better than hiding the columns from some readers? One line, in your own words.', proof: 'With names and phones gone and driver id tokenized, the model still caught 81 in 100 late parcels on the test set, and 80 live.',
    after: { by: 'risk', text: 'The training table holds tokens, not drivers. Who can find a driver from it now? Nobody, not even us.' } },
  { id: 'data-5', title: '1 login, 5 people', hook: 'One notebook machine, $5 an hour, ran 62 hours over the weekend. Nobody touched it after Friday at 6.', hookBy: 'cost', hookPlain: 'A notebook machine is a rented computer that runs the team\'s notebooks and bills for every hour it is on. Workbench is the kind you control yourself: its software, hardware, network and the account it runs as. Idle shutdown is a setting that stops a machine on its own after a set time with nothing running.', brief: 'Last time the drivers\' names and phones came out of the training table. Today it is the team\'s own setup: 5 people share one notebook machine with one login, it ran all weekend while nobody used it, and you decide where they work from Monday.', symptom: 'A shared login and a weekend bill', idea: notebook, peak: peaks['data-5'], skip: ['clue'], reflect: 'Why did Colab Enterprise fit this team better than one Workbench instance each? One line, in your own words.', proof: 'The first weekend after the move, the notebook bill was $0 and every run carried a name.',
    after: { by: 'cost', text: 'Notebooks cost $0 at the weekend now. 5 people, one line on the bill, $140 a month.' } },
  { id: 'data-6', title: 'Run 23', hook: 'The best run caught 83 of 100. Which weeks, which settings, which version of the notebook? Nobody can say.', hookBy: 'quality', hookPlain: 'Mirae\'s best try had the highest recall, but nobody wrote down what made it. The chain from data and code to a model, meaning which weeks, which settings and which notebook version, is called its lineage.', brief: 'Last time the team moved to shared notebooks, and the weekend bill dropped to $0. Since then Mirae has tried the late model 40 times, her best try caught 83 of 100 late parcels, and nobody can say how it was made, so today is about keeping track of the tries.', symptom: 'A best model nobody can rebuild', idea: experiments, peak: peaks['data-6'], reflect: 'Why did logging every run to Experiments help more than a pipeline while Mirae was still trying ideas? One line, in your own words.', proof: 'Rerun from its logged weeks and settings, run 23 caught 83 in 100 again, the same as before.',
    after: { by: 'quality', text: '40 runs, each with its weeks and settings. Run 23 rebuilt twice, 83 both times. One more experiment and I can say why.' } },
];

// ---------- Change orders: one fact changes after the launch passes ----------

// ---------- Mid-month event: after the launch, the world breaks one part of the player's build ----------

const event: LaunchEvent = {
  id: 'sensors', by: 'quality', when: 'Week 2, Tuesday',
  text: 'Lightning takes out the weather sensors at 3 depots for the rest of the month. Weather now reads blank there, and storm days come without warning.',
  fee: 200, feeWhy: 'Mirae\'s day to change the part and retrain off schedule',
  brief: [['About 8 parcels in 100 arrive late.', 'About 8 parcels in 100 arrive late. From week 2, 3 depots send no weather reading.']],
  judge(p, v) {
    if (!v.marks.quality?.ok) return v;
    if (p.data === 'pickupwx') return { ...v, marks: { ...v.marks, quality: { ok: true, why: `Caught ${caughtOf(p)} of 100. The outlook feed still covers the 3 blank depots.` } } };
    const c = caughtOf(p) - 4;
    return { ...v, marks: { ...v.marks, quality: c >= 75
      ? { ok: true, why: `Caught ${c} of 100 with 3 depots blank. Upsampled late parcels keep it at the bar, just.` }
      : { ok: false, why: `Caught ${c} of 100 with 3 depots blank. Storm days at those depots surprise the model.` } } };
  },
};

const changes: ChangeOrder[] = [
  { id: 'penalty', by: 'quality', text: 'Freight\'s biggest customer now charges a penalty for every late parcel nobody warned it about. Mirae\'s bar rises to 80 caught in 100.',
    dropTips: [weatherTip()],
    targets: [['75 or more', '80 or more']],
    brief: [['Mirae wants 75 of every 100 late parcels caught', 'Mirae wants 80 of every 100 late parcels caught']],
    checks: { quality: 'At least 80 of every 100 late parcels caught, on weeks after the training data ends. On which weeks?' },
    judge(p, v) {
      if (!v.marks.quality?.ok) return v;
      if (p.data !== 'pickupwx') return { ...v, marks: { ...v.marks, quality: { ok: false, why: `Caught ${caughtOf(p)} of 100 on October. Without the weather feed, storm days surprise the model.` } } };
      return { ...v, marks: { ...v.marks, quality: { ok: true, why: `Caught ${caughtOf(p)} of 100 on October. The weather feed sees the storm days coming.` } } };
    } },
  { id: 'recontact', by: 'risk', text: 'Freight now offers route training to drivers whose parcels run late. Someone must find the real driver behind a flagged token.',
    dropTips: [encTip()],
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
      n('sdp', l4 ? 'Sensitive Data Protection' : 'Name remover', l4 ? 'no names, tokens' : 'not built', at(l4), !l4),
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
      n('nb', l5 ? 'Colab Enterprise' : 'Shared notebooks', l5 ? 'shared, idle stops' : 'not built', at(l5), !l5),
      n('exp', 'Experiments', l6 ? '40 runs compared' : 'not built', at(l6), !l6),
      n('md', l6 ? 'ML Metadata' : 'Run history', l6 ? 'lineage' : 'not built', at(l6), !l6),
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
  event,
  launchLine: 'Dispatch wants a warning on every parcel by the 8 am pickup. The whole model may cost $1,200 a month. Build it.',
  launchBy: 'cost',
  cloud,
};
