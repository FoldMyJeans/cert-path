import { usd, works } from '../engine/launch';
import type { ChangeOrder, LaunchEvent, Idea, LaunchSpec, Level, Mark, Picks, Sim, Tone, Unit, Verdict } from '../engine/types';
import { e, grid, curve, n, only, sim, table, text, tile, tiles } from './kit';

// Unit 4 of the Machine Learning Engineer course: Serving. Weeks 8 to 9 at Tycho Bank.
// Card fraud at checkout in 100 milliseconds. Rollout, not release.
// Every wrong option in an attempt is the right answer somewhere in this unit; every claim names a row in facts-serve.ts.

// ---------- Shared numbers ----------
// Test set rows: 100,000 swipes, 1 in 1,000 fraud, so 100 frauds. False positives 480 means about 1 in 208 genuine swipes.

const HELD = '100,000 test set swipes, 100 of them fraud';
/** Caught against false positives on the test set. */
const fraud = (caught: number, alarms = 480, title = HELD) =>
  grid(title, 'fraud', 'genuine', [caught, 100 - caught, alarms, 99900 - alarms], [caught >= 80 ? 'good' : 'bad', caught >= 80 ? undefined : 'bad', alarms > 600 ? 'bad' : undefined, undefined]);
/** Latency before p50 and p95 are named (levels 1 to 5): typical and slowest 1 in 20. */
const wait = (typical: number, slow: number, tone?: Tone, target = 'under 100 ms') =>
  tiles(tile('Typical answer', `${typical.toLocaleString('en-US')} ms`), tile('Slowest 1 in 20', `${slow.toLocaleString('en-US')} ms`, tone, target));
/** Latency once named (level 6 on). */
const lat = (p50: number, p95: number, tone?: Tone, target = 'under 100 ms') =>
  tiles(tile('p50', `${p50.toLocaleString('en-US')} ms`), tile('p95', `${p95.toLocaleString('en-US')} ms`, tone, target));
const bill = (label: string, value: string, tone?: Tone, target?: string) => tiles(tile(label, value, tone, target));

// ---------- Level 1: batch or online ----------

const batchOnline: Idea = {
  id: 'batch-online',
  idea: 'When someone waits for the answer (a card swipe at checkout), deploy the model to an online endpoint, which answers each request as it comes. When nobody waits, score the whole pile in a batch job, or with ML.PREDICT where the rows already live in BigQuery.',
  nearMiss: 'When someone waits for the answer (a card swipe at checkout), score the whole pile in a batch job, or with ML.PREDICT where the rows already live in BigQuery. When nobody waits, deploy the model to an online endpoint, which answers each request as it comes.',
  nearMissWhy: 'A batch job scores a pile and finishes later, so the shopper at checkout would be left waiting. An endpoint is for the wait; a batch is for the pile.',
  runnerUp: 'Score every card each night in a batch job',
  facts: ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D27'],
  part: 'An online endpoint for the fraud model',
  attempt: {
    setup: 'The fraud model, trained in BigQuery ML, predicts whether a swipe is fraud. Checkout waits at most 100 milliseconds for each answer. Oskar wants the cheapest setup that meets that limit.',
    ask: 'How does checkout get the fraud model\'s answer for each swipe?',
    nudge: 'Look at what checkout knows only at the moment of the swipe, and how long it can wait.',
    before: sim(
      [n('pos', 'Checkout', '400 swipes a second'), n('model', 'Fraud model', 'in BigQuery ML'), n('ans', 'Answer', 'nothing calls it', 'idle', true)],
      [e('pos', 'ans', 0)], 'A trained model, and nothing that asks it anything.',
      [table('one swipe, 3:14 pm', ['card', 'amount', 'merchant', 'km from home', 'fraud?'], [['4410', '$2,400', 'electronics', 6_100, '?']], { label: 4, plain: 'This is one card swipe, with the card number, the amount, the merchant type and how far the swipe is from the cardholder\'s home. The question mark is the answer nobody has asked the model for yet.' })]),
    options: [
      { id: 'batch', label: 'Score every card each night in a batch job, and let checkout read the stored score',
        consequence: 'At 2 am every card gets a score from yesterday\'s swipes. The $2,400 swipe 6,100 km from home at 3:14 pm reads its card\'s 2 am score: low risk. 31 of 100 frauds are caught.',
        sim: sim([n('bq', 'Cards table', 'yesterday'), n('job', 'Batch job', '2 am'), n('sc', 'Scores table', 'last night', 'warn'), n('pos', 'Checkout', 'reads old score', 'bad')],
          [e('bq', 'job', 2), e('job', 'sc', 2), e('sc', 'pos', 2, 'bad')], 'The score was made before the swipe existed.',
          [table('what the 2 am score knew', ['card', 'amount', 'merchant', 'km from home', 'fraud risk'], [['4410', 'not yet', 'not yet', 'not yet', 'low risk']], { pred: 4, cellTones: { '0,1': 'idle', '0,2': 'idle', '0,3': 'idle', '0,4': 'bad' } }), fraud(31)]) },
      { id: 'online', label: 'Deploy to an online endpoint on Agent Platform (formerly Vertex AI), called per swipe',
        consequence: 'Each swipe goes to the endpoint with its own amount, merchant and place. The typical answer takes 38 ms and the slowest 1 in 20 take 61 ms. 84 of 100 frauds are caught.',
        sim: sim([n('pos', 'Checkout', '400 swipes a second'), n('ep', 'Online endpoint', 'fraud model', 'good'), n('ans', 'Answer', 'fraud or not', 'good')],
          [e('pos', 'ep', 3, 'good', 'this swipe'), e('ep', 'ans', 3, 'good')], 'Every swipe, scored as it happens.',
          [wait(38, 61, 'good'), fraud(84)]) },
      { id: 'bqml', label: 'Run ML.PREDICT in BigQuery on each swipe, where the model already lives',
        consequence: 'The answers are right, but each one waits for a query: 1.9 seconds typical. Checkout gives up at 100 ms and lets the swipe through unscored.',
        sim: sim([n('pos', 'Checkout', 'waiting'), n('bq', 'BigQuery', 'one query a swipe', 'warn'), n('ans', 'Answer', 'too late', 'bad')],
          [e('pos', 'bq', 3, 'warn'), e('bq', 'ans', 1, 'bad')], 'A query per swipe: built for piles of rows, not 1 row in a hurry.',
          [wait(1_900, 2_400, 'bad')]) },
    ],
    play: { kind: 'slider', prompt: 'Drag to choose where and when a swipe is scored.', label: 'Scored', start: 0, stops: [
      { value: 'last night', option: 'batch', readout: [{ label: 'Sees this swipe\'s amount and place', value: 'no' }, { label: 'Checkout waits for', value: 'a stored score' }, { label: 'Runs', value: 'a job each night' }] },
      { value: 'in BigQuery', option: 'bqml', readout: [{ label: 'Sees this swipe\'s amount and place', value: 'yes' }, { label: 'Checkout waits for', value: 'a query, about 2 seconds' }, { label: 'Runs', value: 'a query per swipe' }] },
      { value: 'on an endpoint', option: 'online', readout: [{ label: 'Sees this swipe\'s amount and place', value: 'yes' }, { label: 'Checkout waits for', value: 'a call, about 40 ms' }, { label: 'Runs', value: 'a server, all day' }] },
    ] },
    correct: 'online',
    runnerUp: 'batch',
    why: 'Fraud lives in the swipe, so the model must see this swipe\'s amount and place, and answer inside 100 ms. A nightly batch job is cheaper, but it scores the card before the swipe exists. Batch inference is for answers nobody is waiting for.',
  },
  incidents: [
    { id: 'online-loans', from: 'job', report: 'Tycho Bank\'s loan team scores 48,000 loan applicants with a model, and loan officers read the list when the branch opens at 8 am. Nobody asks for a score during the day. You need a fresh score for every applicant each night, ready by 8 am, at the lowest cost.', plain: 'The team asked for a fresh score on each of 48,000 loan applicants every night, ready for the loan officers when the branch opens at 8 am. "Asked during the day: 0" means nobody requests a score while the branch is open.',
      ask: 'How should you produce the scores?',
      nudge: 'Look at when the scores are needed and whether anyone asks for one during the day.',
      before: only([tiles(tile('Applicants', '48,000'), tile('Needed by', '8:00 am'), tile('Asked during the day', '0'))]),
      options: [
        { id: 'online', label: 'Deploy an online endpoint and score each applicant through it', consequence: 'The endpoint answers 48,000 calls in an hour, then sits idle for 23. Its replicas are billed all day.', sim: only([bill('Endpoint busy', '1 hour in 24', 'bad')]) },
        { id: 'batch', label: 'Run a nightly batch job that reads BigQuery and writes scores back', consequence: 'At 1 am the job reads 48,000 rows, writes a score column and shuts down. Done by 1:40.', sim: sim([n('bq', 'Applicants', '48,000 rows'), n('job', 'Batch job', '1:00 to 1:40', 'good'), n('out', 'Scores table', 'ready at 8', 'good')], [e('bq', 'job', 2, 'good'), e('job', 'out', 2, 'good')]) },
        { id: 'cloudrun', label: 'Run the model on Cloud Run and call it for each applicant', consequence: 'It works, after you write the server and the script that calls it 48,000 times.', sim: only([bill('Code to maintain', '2 programs', 'warn')]) },
      ],
      correct: 'batch', why: 'All 48,000 rows are known at night and nobody waits. A batch job needs no endpoint, reads from BigQuery or Cloud Storage, writes back, and is billed only while it runs.' },
    { id: 'online-bq', from: 'cost', report: 'Tycho Market\'s returns model is in BigQuery ML, and its 2 million orders sit in BigQuery. Market wants a returns score on every order once a week, in a new column. You need the weekly scores at no more than one fifth of a cent an order.', plain: 'Oskar noticed that Market\'s returns model lives in BigQuery ML, Google\'s tool for building models with SQL, right beside 2 million orders. Market wants a score for every order each week in a new column, and Oskar caps the cost at one fifth of a cent an order.',
      ask: 'How should you score the orders?',
      nudge: 'Look at where the model and the orders already sit, and whether anyone is waiting.',
      before: only([tiles(tile('Orders', '2,000,000'), tile('Where', 'BigQuery'), tile('Model', 'BigQuery ML'))]),
      options: [
        { id: 'bqml', label: 'Run ML.PREDICT in a weekly scheduled query', consequence: 'One query scores every order where it sits and writes the column. No data leaves BigQuery.', sim: only([text('weekly query', [{ v: 'SELECT * FROM ML.PREDICT(MODEL market.returns, TABLE market.orders)', tone: 'good' }, { k: 'rows out', v: '2,000,000, 1 per order', tone: 'good' }])]) },
        { id: 'batch', label: 'Run a weekly batch job on the orders and load the scores into BigQuery', consequence: '3 steps to move rows out and back for a model that already lives next to them.', sim: only([bill('Steps', '3', 'warn')]) },
        { id: 'online', label: 'Deploy the model to an endpoint and score each order through it', consequence: '2 million calls a week to an endpoint billed every hour of the week.', sim: only([bill('Endpoint busy', '2 hours a week', 'bad')]) },
      ],
      correct: 'bqml', why: 'The rows and the model are both in BigQuery and nobody waits. ML.PREDICT scores a table where it sits, one output row per input row.' },
    { id: 'online-tf', from: 'ops', report: 'Tycho Freight trained a late parcel model with TensorFlow in a notebook. The 30 million parcels it should score sit in BigQuery, and the analysts who want the scores write only SQL. You need a risk column the analysts can produce themselves in SQL, without moving the parcels.', plain: 'An alert from operations says Freight trained a late parcel model with TensorFlow, a library for building models, while the 30 million parcels it should score sit in BigQuery. The analysts want a risk column, a score for each parcel, and they write only SQL, the language for asking questions of tables.',
      ask: 'What should you do?',
      nudge: 'Look at who needs the column and what language they work in, then at where the parcels already sit.',
      before: only([tiles(tile('Parcels', '30 million'), tile('Model', 'TensorFlow'), tile('Analysts write', 'SQL'))]),
      options: [
        { id: 'batch', label: 'Run a weekly batch job that reads BigQuery and writes scores back', consequence: 'It works, and one engineer now owns a weekly job that the analysts cannot rerun from SQL.', sim: only([bill('Who can rerun it', '1 engineer', 'warn')]) },
        { id: 'bqml', label: 'Import the saved model into BigQuery ML and call ML.PREDICT', consequence: 'CREATE MODEL imports the saved model. Analysts score parcels in SQL whenever they like.', sim: only([text('analyst query', [{ v: 'SELECT parcel_id, predicted_late FROM ML.PREDICT(MODEL freight.late_tf, TABLE freight.parcels)', tone: 'good' }])]) },
        { id: 'online', label: 'Deploy an online endpoint the analysts call for each parcel', consequence: 'Analysts who write SQL now need a script and an endpoint billed all week.', sim: only([bill('Endpoint', 'always on', 'bad')]) },
      ],
      correct: 'bqml', why: 'BigQuery ML can import a TensorFlow model and run ML.PREDICT on rows already in BigQuery. The analysts keep SQL and no data moves.' },
    { id: 'online-near', from: 'speed', report: 'Tycho Market\'s returns model scores orders in BigQuery with ML.PREDICT, which takes about 2 seconds an answer. Market now wants a returns warning on the checkout page while the shopper is still deciding. You need each warning back within 300 ms, based on the basket the shopper is building now.', plain: 'Tobi wants Market\'s checkout page to show a returns warning while the shopper is still deciding, and the page waits at most 300 ms for it. The tiles show how long the answer takes now: the typical answer, and the slowest 1 in 20, against that 300 ms limit.',
      ask: 'What should you change?',
      nudge: 'Look at how long the page can wait compared with how long each answer takes now.',
      before: only([wait(2_000, 2_600, 'bad', 'under 300 ms')]),
      options: [
        { id: 'bqml', label: 'Run ML.PREDICT on just the shopper\'s own rows', consequence: 'Still a query per shopper. 1.7 seconds. The warning appears after the order is placed.', sim: only([wait(1_700, 2_200, 'bad', 'under 300 ms')]) },
        { id: 'online', label: 'Register the model and deploy it to an online endpoint', consequence: 'The checkout page sends the basket and gets an answer in 45 ms. The warning shows while the shopper still decides.', sim: only([wait(45, 80, 'good', 'under 300 ms')]) },
        { id: 'batch', label: 'Score every shopper ahead of time in an hourly batch job', consequence: 'An hourly score cannot know the basket the shopper is building now.', sim: only([bill('Basket in the score', 'none', 'bad')]) },
      ],
      correct: 'online', why: 'Market was a ML.PREDICT case because nobody waited. Now a shopper waits 300 ms on a basket that exists only now. A BigQuery ML model can be registered and deployed to an endpoint.' },
    { id: 'online-run', from: 'cost', report: 'Tycho Play\'s level tagging model runs in its own Python server on a VM. It gets about 3 requests a minute by day and none at night, yet the VM is billed 24 hours a day. A short wait on the first request of the day is fine. You need to stop paying for the empty night hours.', plain: 'Oskar noticed that Play\'s level tagging model, which labels game levels, runs in its own Python server on a virtual machine, a rented computer in the cloud. "Billed: 24 hours" means the machine is charged every hour of the day, whether or not anyone calls it.',
      ask: 'Where should you run the server?',
      nudge: 'Look at how many hours a day anyone calls the server compared with how many hours it is billed.',
      before: only([tiles(tile('Day', '3 a minute'), tile('Night', '0'), tile('Billed', '24 hours'))]),
      options: [
        { id: 'cloudrun', label: 'Run the container on Cloud Run with no minimum instances', consequence: 'By day an instance starts in seconds and answers. At night nothing runs and nothing bills.', sim: only([tiles(tile('Instances at night', '0', 'good'), tile('Billed at night', '$0', 'good'))]) },
        { id: 'online', label: 'Deploy it to an Agent Platform endpoint with 1 replica', consequence: 'Fast all day, and 1 replica billed through every empty night.', sim: only([bill('Billed at night', 'every hour', 'bad')]) },
        { id: 'warm', label: 'Run it on Cloud Run with one minimum instance, so mornings start fast', consequence: 'No start up wait by day, and the minimum instance is billed through every empty night.', sim: only([bill('Billed at night', 'every hour', 'bad')]) },
      ],
      correct: 'cloudrun', why: 'A custom server with long idle gaps fits Cloud Run: it runs containers on request and can scale to zero. A short start on the first request is fine for a level tag.' },
    { id: 'online-gke', from: 'ops', report: 'Tycho Care runs 40 services on GKE, with its own GPU node pool, dashboards and on call. Kepler must now serve a model that needs a GPU. You want the model server on the same deploy pipeline and the same pager as everything else Care runs.', plain: 'An alert from Care\'s operations team. Care already runs 40 services on GKE, Google\'s service for running a company\'s own software on a cluster of machines, including a pool of machines with GPUs, the chips that speed up big models. "On call" is the rota of engineers who answer alerts, and Care wants one deploy pipeline and one pager for all of it.',
      ask: 'Where should you run the model server?',
      nudge: 'Look at what the team already runs and what it wants to keep to one of.',
      before: only([tiles(tile('Services on GKE', '40'), tile('GPU node pool', 'yes'), tile('On call', 'GKE team'))]),
      options: [
        { id: 'cloudrun', label: 'Deploy it as a new Cloud Run service with an NVIDIA GPU',consequence: 'A second platform for one service, with its own deploys and alerts outside the team\'s tools.', sim: only([bill('Platforms on call', '2', 'warn')]) },
        { id: 'online', label: 'Deploy it to an Agent Platform endpoint with GPU replicas',consequence: 'Managed and fine, but outside the cluster, the node pool and the runbooks the team already has.', sim: only([bill('Platforms on call', '2', 'warn')]) },
        { id: 'gke', label: 'Add one more deployment on the existing cluster\'s GPU nodes', consequence: 'The server ships like the other 40: same pipeline, same dashboards, same pager.', sim: only([tiles(tile('Services on GKE', '41', 'good'), tile('Platforms on call', '1', 'good'))]) },
      ],
      correct: 'gke', why: 'When a team already runs GKE with GPUs and on call, a model server is one more deployment there. Managed endpoints save work for teams without that.' },
    { id: 'online-stream', from: 'job', report: 'Tycho Freight\'s scanners publish 5,000 scan events a second to Pub/Sub. Dispatchers reroute parcels from a dispatch table, and no program waits on any single score. You need a late risk score for every scan in the dispatch table within a minute of the scan.', plain: 'The team asked for a late risk score on every scan Freight\'s scanners send, 5,000 a second, through Pub/Sub, Google\'s message service that holds events until something reads them. Each score must reach the dispatch table within a minute so dispatchers can reroute parcels, and "Caller waiting" means whether any program is stuck waiting on a single answer.',
      ask: 'How should you score the scans?',
      nudge: 'Look at how often scans arrive, how soon the score is needed, and whether any program waits on one answer.',
      before: only([tiles(tile('Scan events', '5,000 a second'), tile('Score needed within', '1 minute'), tile('Caller waiting', 'none'))]),
      options: [
        { id: 'batch', label: 'Run a batch inference job every hour over the new scans', consequence: 'Scores land up to an hour after the scan. Dispatch reroutes too late.', sim: only([bill('Score after the scan', 'up to 27 hours', 'bad', '1 minute')]) },
        { id: 'stream', label: 'Run a Dataflow streaming job that runs the model itself', consequence: 'Each scan is read from Pub/Sub as it arrives, scored by RunInference inside the pipeline, and written to the dispatch table. 9 seconds from scan to score.', sim: sim([n('ps', 'Pub/Sub', '5,000 scans a second'), n('df', 'Dataflow streaming', 'RunInference', 'good'), n('bq', 'Dispatch table', '9 s after the scan', 'good')], [e('ps', 'df', 3, 'good'), e('df', 'bq', 3, 'good')]) },
        { id: 'bqml', label: 'Run ML.PREDICT in a query scheduled every hour', consequence: 'Scores arrive up to an hour late, and each run scans the growing table again.', sim: only([bill('Score after the scan', 'up to 60 minutes', 'bad', '1 minute')]) },
      ],
      correct: 'stream', why: 'Events that stream in, with no caller waiting on each one, fit a streaming pipeline: Dataflow reads Pub/Sub, runs the model inside the pipeline with RunInference, and writes each score out within seconds.' },
    { id: 'online-x-care', exam: true, from: 'cost', report: 'Tycho Care\'s refill reminder model is a PyTorch network trained on 4 GPUs, saved in Cloud Storage. Every Sunday night about 2 million refill records land as files in Cloud Storage, and reminder texts go out when clinics open at 8:00 on Monday. Care\'s engineers already use Agent Platform for training. You need every record scored by Monday at 8:00 on managed Google serving, with no serving code of your own, for at most $300 a month.', plain: 'Oskar is watching the cost: Care\'s refill reminder model must score about 2 million refill records every Sunday night so reminder texts go out Monday morning, inside a $300 a month serving bill. Serving means running the model to answer requests, and Care\'s operations rule says it will write no serving code of its own.',
      ask: 'What should you do?',
      nudge: 'Look at when the records arrive, when the answers are needed, and how many hours of the week the work actually runs.',
      before: only([tiles(tile('Records a week', '2,000,000'), tile('Input', 'files in Cloud Storage'), tile('Texts sent', 'Monday, 8:00'), tile('Serving budget', '$300 a month')), text('Care operations rule 3', [{ v: 'No serving code or images of our own: models run on managed Google serving.' }])]),
      options: [
        { id: 'batch', label: 'Run a weekly batch inference job that reads the files and writes scores back', consequence: 'Sunday at 11 pm the job starts its replicas, scores 2 million records in about 40 minutes, writes them to Cloud Storage and stops. Billed only while it runs.', sim: only([tiles(tile('Scores ready', 'Sunday, 23:40', 'good', 'Monday 8:00'), tile('Serving bill', '$40 a month', 'good', '$300 or less'))]) },
        { id: 'online', label: 'Deploy it to an online endpoint and have a script call it per record', consequence: 'The scores arrive in time, and the endpoint\'s replicas bill every hour of the week for one busy night. The budget fails.', sim: only([tiles(tile('Endpoint busy', '1 night a week', 'warn'), tile('Serving bill', '$620 a month', 'bad', '$300 or less'))]) },
        { id: 'cloudrun', label: 'Run a Cloud Run job each Sunday from Cloud Scheduler that loads the model and scores the files', consequence: 'Done by 1:30 for a few dollars, and Care now writes, ships and patches the scoring code and its image. Rule 3 fails.', sim: only([bill('Serving code Care maintains', '1 job and its image', 'bad', 'none')]) },
        { id: 'stream', label: 'Run a Dataflow streaming job that runs the model with RunInference', consequence: 'It scores each record as it lands, and the streaming job runs all week waiting for files that come once. The budget fails.', sim: only([tiles(tile('Job running', '168 hours a week', 'bad'), tile('Serving bill', '$900 a month', 'bad', '$300 or less'))]) },
      ],
      correct: 'batch', why: 'A pile of records known ahead of time, with nobody waiting on any one, is batch inference: the job reads Cloud Storage, writes back, and bills only while it runs. An endpoint and a streaming job both bill all week for 1 night of work, and a Cloud Run job is cheap but is Care\'s own code to patch. The GPUs it trained on decide nothing about how it serves.' },
    { id: 'online-x-bank', exam: true, from: 'speed', report: 'Tycho Bank\'s mobile app is adding a loan pre check. The applicant types income, debts and the amount, and the screen shows a spinner while it waits. The model is a boosted tree model in BigQuery ML, trained on 5 years of loans, and about 3,000 people apply a day. You need an answer within 500 ms of each form, with nothing new for the platform team to build or patch.', plain: 'Tobi needs a loan pre check in Tycho Bank\'s mobile app: the applicant types income, debts and an amount, and a spinner waits at most 500 ms for the answer. About 3,000 people apply a day, and the platform team does not want any new code to build or patch.',
      ask: 'Which approach should you use?',
      nudge: 'Look at whether the numbers the model needs exist before the applicant types them, and how long the spinner waits.',
      before: only([table('one pre check, 10:42', ['income', 'debts', 'amount', 'answer'], [['$64,000', '$9,100', '$15,000', '?']], { label: 3 }), tiles(tile('Spinner allowed', '500 ms'))]),
      options: [
        { id: 'online', label: 'Register the model and deploy it to an online endpoint the app calls', consequence: 'The app sends the 3 values and gets an answer in 45 ms. Google runs the serving; there is no server to write.', sim: only([wait(45, 80, 'good', 'under 500 ms')]) },
        { id: 'bqml', label: 'Use a Cloud Run function that writes the form to a table and runs ML.PREDICT', consequence: 'Right answers, in about 2 seconds a form. The spinner gives up at 500 ms.', sim: only([wait(1_900, 2_500, 'bad', 'under 500 ms')]) },
        { id: 'cloudrun', label: 'Export the model and serve it from your own server on Cloud Run', consequence: 'Fast enough, and the team now writes, ships and patches a server. The nothing to build rule fails.', sim: only([bill('Server code to maintain', '1 service', 'bad', 'none')]) },
        { id: 'batch', label: 'Run a nightly batch inference job that scores every customer ahead of time', consequence: 'Answers are ready at once, from last night\'s records. The amount and debts the applicant types now were never scored.', sim: only([bill('Pre checks scored on what was typed', '0', 'bad', 'every one')]) },
      ],
      correct: 'online', why: 'Someone waits on an input that exists only now, so the model answers online. A BigQuery ML model can be registered and deployed to a managed endpoint. A nightly batch job scores numbers the applicant has not typed yet. A function that queries per form is too slow, and a hand written server adds work the team ruled out. The 5 years of training data decide nothing.' },
  ],
  clue: {
    question: 'What are we deciding? How the fraud model answers at checkout.',
    scenario: 'Tycho Bank wants [[swipe]]. Checkout waits [[ms]]. The model was [[bqml]] on [[years]] of swipes.',
    phrases: [
      { id: 'swipe', text: 'every swipe checked before the payment goes through', owner: 'job', why: 'The input exists only at the swipe, so a nightly score cannot know it.' },
      { id: 'ms', text: 'at most 100 milliseconds', owner: 'speed', why: '100 milliseconds rules out a query per swipe, and an endpoint answers in tens of milliseconds.' },
      { id: 'bqml', text: 'trained in BigQuery ML', owner: null, why: 'Where a model was trained does not pick where it serves. A BigQuery ML model can be registered and deployed.' },
      { id: 'years', text: '3 years', owner: null, why: 'How much data trained the model does not change how it answers.' },
    ],
    verdict: 'An online endpoint: each swipe sent with its own amount and place, answered inside 100 ms.',
    one: { ask: 'Which ONE detail rules out scoring every card in a nightly batch job?', pick: 'swipe', offer: ['swipe', 'bqml', 'years'] },
  },
  practice: {
    question: 'What are we deciding? How the address check answers while the shopper waits.',
    scenario: 'Tycho Market, the online shop, wants to warn a shopper when [[typed]] looks undeliverable. The page waits [[wait]] before the order goes through. The model is [[xgb]], and Market also [[night]].',
    phrases: [
      { id: 'typed', text: 'the address just typed at checkout', owner: 'job', why: 'The address exists only once the shopper types it, so a score made the night before cannot know it.' },
      { id: 'wait', text: 'at most 200 ms', owner: 'speed', why: '200 ms rules out a query per address, and an online endpoint answers in tens of milliseconds.' },
      { id: 'xgb', text: 'a boosted tree model saved in Cloud Storage', owner: null, why: 'Where the model file sits does not pick how it answers. It can be deployed to an endpoint either way.' },
      { id: 'night', text: 'scores its product stock in a nightly batch job', owner: null, why: 'The stock job is a different pile with nobody waiting, so it says nothing about the address check.' },
    ],
    verdict: 'An online endpoint: each typed address sent at checkout, answered inside 200 ms.',
  },
};

// ---------- Level 2: the container ----------

const containers: Idea = {
  id: 'containers',
  idea: 'A model is served from a container, a package of the model and the code that runs it. Use the prebuilt one when your framework has one (XGBoost does); build a custom container for a framework without one, or when the model needs extra code around it.',
  nearMiss: 'A model is served from a container, a package of the model and the code that runs it. Build a custom container even when your framework has a prebuilt one (XGBoost does); use the prebuilt one for a framework without one, or when the model needs extra code around it.',
  nearMissWhy: 'Prebuilt containers exist only for frameworks Google supports, so a framework without one, or extra code, needs a custom container. For XGBoost the prebuilt one saves that work.',
  runnerUp: 'Write your own server in a custom container',
  facts: ['D8', 'D9', 'D10', 'D11', 'D35'],
  part: 'The prebuilt XGBoost container for the fraud model',
  attempt: {
    setup: 'The fraud model is model.bst, an XGBoost 2.1 file. XGBoost is a library for boosted trees. An endpoint runs it in a container, a packaged server. Checkout sends the model\'s inputs and uses each score as is. You need fraud-v1 live by Friday, with the least code.',
    ask: 'Which container should serve the fraud model?',
    nudge: 'Look at what the model needs around it, and how many days are left until Friday.',
    before: only([text('fraud model files', [{ k: 'file', v: 'gs://tycho-bank-models/fraud/v1/model.bst' }, { k: 'framework', v: 'XGBoost 2.1' }, { k: 'container', v: 'not chosen', tone: 'warn' }], 'These are the details of the saved model: where its file sits in Google Cloud Storage, which library built it, and the fact that nothing has been picked yet to run it.')]),
    options: [
      { id: 'custom', label: 'Build a custom container with your own server code',
        consequence: 'It works after 9 days. You wrote a server, its health check (the "ready?" answer) and its predict route (where requests arrive), and now patch its base image every month. Nothing it does differs from Google\'s own.',
        sim: only([tiles(tile('Days to live', '9', 'bad', 'by Friday'), tile('Server code you own', '640 lines', 'warn'))]) },
      { id: 'prebuilt', label: 'Use the prebuilt XGBoost container, pointed at model.bst',
        consequence: 'You point it at model.bst in Cloud Storage. Google\'s server loads it and answers on the routes the endpoint expects. Live on Tuesday.',
        sim: sim([n('gcs', 'model.bst', 'XGBoost 2.1'), n('box', 'Prebuilt XGBoost container', 'Google\'s server', 'good'), n('ep', 'Endpoint', 'answering', 'good')],
          [e('gcs', 'box', 2, 'good'), e('box', 'ep', 2, 'good')], undefined,
          [tiles(tile('Days to live', '2', 'good', 'by Friday'), tile('Server code you own', '0 lines', 'good'))]) },
      { id: 'cpr', label: 'Write a custom inference routine with preprocess and postprocess steps',
        consequence: 'The routine builds a container for you, but there is nothing to preprocess or postprocess. You now own code that passes rows straight through.',
        sim: only([tiles(tile('Days to live', '4', 'warn', 'by Friday'), tile('Code that does nothing', '2 steps', 'warn'))]) },
    ],
    correct: 'prebuilt',
    runnerUp: 'custom',
    why: 'Prebuilt containers exist for XGBoost, scikit-learn (a library of classic models), TensorFlow and PyTorch, and they already answer the health and predict routes. A custom container is for a framework with none, or for code the model needs around it. Here there is neither.',
  },
  incidents: [
    { id: 'box-lgbm', from: 'ops', report: 'Tycho Play\'s level ranker is a LightGBM 4.3 model, saved as model.txt, that ranks levels while a player waits on the menu. Google offers ready made serving containers only for TensorFlow, PyTorch, scikit-learn and XGBoost. You need the ranker answering on an endpoint this week.', plain: 'An alert from Play: its level ranker, which puts levels in order while a player waits on the menu, is a LightGBM model, a kind of boosted tree model. Kepler has to put it on an endpoint this week, and the file is saved as model.txt. Google offers ready made serving containers only for TensorFlow, PyTorch, scikit-learn and XGBoost.',
      ask: 'What should you use to serve it?',
      nudge: 'Look at which frameworks Google offers ready made containers for, and which one this model file comes from.',
      before: only([text('model file', [{ k: 'framework', v: 'LightGBM 4.3' }, { k: 'saved as', v: 'model.txt' }])]),
      options: [
        { id: 'prebuilt', label: 'Use the prebuilt scikit-learn container, since LightGBM follows the scikit-learn API', consequence: 'Prebuilt containers cover TensorFlow, PyTorch, scikit-learn and XGBoost. This one cannot load a LightGBM file. The health check passes; every prediction fails.', sim: only([bill('Predictions failing', '100%', 'bad')]) },
        { id: 'custom', label: 'Build a custom container with the framework installed', consequence: 'The server answers health checks and predictions on the routes Agent Platform sends. The model serves.', sim: only([text('deploy log', [{ v: 'health check 200 OK', tone: 'good' }, { v: 'deployed play-rank-v1', tone: 'good' }])]) },
        { id: 'bqml', label: 'Convert it to ONNX, import it into BigQuery ML, and call ML.PREDICT', consequence: 'BigQuery ML imports TensorFlow, TensorFlow Lite, ONNX and XGBoost models, so the import works. But each query takes about 2 seconds while the player waits on the menu.', sim: only([bill('Menu wait per query', '2 seconds', 'bad')]) },
      ],
      correct: 'custom', why: 'No prebuilt container exists for LightGBM, so a custom container brings the framework and a server that answers the health and predict routes.' },
    { id: 'box-torch', from: 'speed', report: 'Tycho Freight\'s parcel photo model is a PyTorch 2.4 model. The drivers\' app sends one photo as the model reads it and takes back one damage score as the model writes it. Tobi promised the drivers a live check by Friday. You need the photo model serving by Friday with as little code to write and look after as possible.', plain: 'Tobi promised Freight\'s drivers a live check on parcel photos by Friday. The model reads one photo and returns one damage score, and PyTorch 2.4 is the library it was built with. "Container: not chosen" means nothing has been picked yet to run the model.',
      ask: 'What should you use to serve the model?',
      nudge: 'Look at whether anything must happen to the photo before or after the model, and how many days are left.',
      before: only([text('model', [{ k: 'framework', v: 'PyTorch 2.4' }, { k: 'request', v: 'one photo, as the model reads it' }, { k: 'reply', v: 'one damage score, as the model writes it' }, { k: 'container', v: 'not chosen', tone: 'warn' }])]),
      options: [
        { id: 'custom', label: 'Build a custom container running TorchServe', consequence: 'Ready the Friday after. Every image update is now Freight\'s job.', sim: only([bill('Days to live', '8', 'bad', 'by Friday')]) },
        { id: 'cpr', label: 'Write a custom inference routine around the model', consequence: 'There is no preprocessing to add, so it is extra code for the same result.', sim: only([bill('Days to live', '4', 'warn', 'by Friday')]) },
        { id: 'prebuilt', label: 'Use the prebuilt PyTorch container', consequence: 'Point it at the saved model. Serving on Wednesday.', sim: only([bill('Days to live', '2', 'good', 'by Friday')]) },
      ],
      correct: 'prebuilt', why: 'PyTorch has a prebuilt inference container on Agent Platform, CPU and GPU. Nothing to write.' },
    { id: 'box-health', from: 'ops', report: 'Kepler deployed the custom fraud server, and the deploy failed because the container never passed its health checks. The log shows the server listening on port 5000, while the health checks go to port 8080 and get no answer. You need the endpoint to route traffic to the server.', plain: 'An alert says the custom fraud server was deployed but never passed its health checks, so no traffic reached it. A health check is a small request the platform sends again and again to ask whether the server is ready, and 404 is the web\'s code for "not found". The log shows the server listening on port 5000 while the checks went to port 8080, and a port is a numbered door on a machine.',
      ask: 'What should you fix?',
      nudge: 'Look at which numbered door the server listens on, and which door the checks knock on.',
      before: only([text('deploy log', [{ v: 'listening on 0.0.0.0:5000' }, { v: 'health check on :8080: no answer', tone: 'bad' }, { v: '4 failed checks: no traffic routed', tone: 'bad' }])]),
      options: [
        { id: 'health', label: 'Listen on AIP_HTTP_PORT and answer the health route with 200', consequence: 'The server listens on 8080 and answers health checks. The endpoint routes traffic to it.', sim: only([text('deploy log', [{ v: 'listening on 0.0.0.0:8080', tone: 'good' }, { v: 'health check 200 OK in 40 ms', tone: 'good' }])]) },
        { id: 'bigger-machine', label: 'Deploy on an n1-highmem-8 machine with more memory', consequence: 'Same server, same port, same failed checks, bigger bill.', sim: only([text('deploy log', [{ v: 'health check on :8080: no answer', tone: 'bad' }])]) },
        { id: 'retry', label: 'Forward port 8080 to 5000 with a firewall rule on the project', consequence: 'Firewall rules govern the network, not which port the server inside the container listens on. Every check on 8080 fails again.', sim: only([text('deploy log', [{ v: 'health check on :8080: no answer', tone: 'bad' }])]) },
      ],
      correct: 'health', why: 'Agent Platform sends health checks and requests to the port it sets in AIP_HTTP_PORT, 8080 by default, and needs 200 OK on the health route before it routes traffic.' },
    { id: 'box-cpr', from: 'risk', report: 'Tycho Bank\'s loan model is a scikit-learn model that returns a score such as 0.73. The branch, web and phone apps all call it. Loan officers need approve, refer or decline, with a reason. You need every app to get the same decision and reason, without writing a server by hand.', plain: 'Yara noticed that the loan model returns only a number, but loan officers need a decision of approve, refer or decline, with a reason. "Refer" means a person reviews the loan, and the branch, web and phone apps all call this model.',
      ask: 'How should you serve the loan model?',
      nudge: 'Look at what the apps get back today and what the officers need to see.',
      before: only([text('endpoint reply today', [{ k: 'prediction', v: '0.73' }, { k: 'decision', v: 'none' }])]),
      options: [
        { id: 'prebuilt', label: 'Use the prebuilt scikit-learn container, as for any scikit-learn model', consequence: 'It returns 0.73. Each of 3 apps maps it to a decision its own way, and 2 disagree.', sim: only([table('one applicant, 3 apps', ['app', 'model output', 'decision'], [['branch', 0.73, 'approve'], ['web', 0.73, 'refer'], ['phone', 0.73, 'approve']], { rowTones: [null, 'bad', null] })]) },
        { id: 'cpr', label: 'Write a custom inference routine with a postprocess step', consequence: 'Every app gets the same answer: refer, debt to income above 45%. No server written by hand.', sim: only([text('endpoint reply', [{ k: 'prediction', v: '0.73' }, { k: 'decision', v: 'refer', tone: 'good' }, { k: 'reason', v: 'debt to income above 45%', tone: 'good' }])]) },
        { id: 'custom', label: 'Build a custom container that returns the decision and reason', consequence: 'It works, after you write and maintain the server the routine would have given you.', sim: only([bill('Server code you own', '700 lines', 'warn')]) },
      ],
      correct: 'cpr', why: 'scikit-learn alone would mean the prebuilt container. The postprocess step changes it: a custom inference routine adds pre and postprocessing around the model without writing a server or a Dockerfile.' },
    { id: 'box-deps', from: 'ops', report: 'Tycho Care\'s care-forms model reads scanned prescriptions. It is a scikit-learn model on the prebuilt image, and every prediction fails with an ImportError: libtesseract not found. The model needs that system library on the machine to read the scans. You need the form reader serving with that library in place.', plain: 'An alert from Care: the care-forms model, which reads scanned prescriptions, fails every prediction. "libtesseract not found" means a system program the model uses to read text from images is missing on the machine, and an ImportError is Python saying it could not load a piece it needs.',
      ask: 'What should you use to serve the form reader?',
      nudge: 'Look at whether the missing piece is Python code or a program that lives on the machine itself.',
      before: only([text('prediction log', [{ v: 'ImportError: libtesseract.so.5', tone: 'bad' }])]),
      options: [
        { id: 'custom', label: 'Build a custom container whose Dockerfile installs Tesseract', consequence: 'The image carries the system library. Scans are read and scored.', sim: only([text('prediction log', [{ v: 'scan read, 212 fields', tone: 'good' }])]) },
        { id: 'prebuilt', label: 'Point the prebuilt image at libtesseract with an environment variable', consequence: 'The prebuilt image ships no libtesseract to point at: 100% of scans still fail on import.', sim: only([text('prediction log', [{ v: 'ImportError: libtesseract.so.5', tone: 'bad' }])]) },
        { id: 'cpr', label: 'Write a custom inference routine listing the Tesseract Python package', consequence: 'The routine installs Python packages, not the system library they call. The same ImportError fails 100% of scans.', sim: only([text('prediction log', [{ v: 'ImportError: libtesseract.so.5', tone: 'bad' }])]) },
      ],
      correct: 'custom', why: 'A dependency the prebuilt image lacks is a reason for a custom container: you install what the model needs.' },
    { id: 'box-tf', from: 'cost', report: 'Tycho Market\'s TensorFlow model takes rows and returns a score, and it needs an endpoint. An engineer quoted 2 weeks, at $900 a day, to build a serving server for it. You want the model served with the least build cost.', plain: 'Oskar got a quote for 2 weeks of an engineer\'s time, at $900 a day, to build a serving server for Market\'s TensorFlow model. The model takes rows in and returns a score, and the tile shows the quote in dollars.',
      ask: 'What should you use to serve it?',
      nudge: 'Look at what the model takes in and returns, and what the quote is paying for.',
      before: only([bill('Quote', '$9,000', 'warn')]),
      options: [
        { id: 'prebuilt', label: 'Use the prebuilt TensorFlow container', consequence: 'No server to build. The optimized TensorFlow runtime is there too, at no extra charge.', sim: only([bill('Build cost', '$0', 'good')]) },
        { id: 'custom', label: 'Build a custom container running open source TensorFlow Serving', consequence: 'The quoted 2 weeks, and it serves slower than the optimized runtime the prebuilt container already has.', sim: only([bill('Build cost', '$9,000', 'bad')]) },
        { id: 'cpr', label: 'Write a custom inference routine around the TensorFlow model', consequence: 'Less than 2 weeks, but still code with nothing to do.', sim: only([bill('Build cost', '$2,700', 'warn')]) },
      ],
      correct: 'prebuilt', why: 'TensorFlow has prebuilt containers, including an optimized runtime that serves faster and cheaper than open source TensorFlow Serving.' },
    { id: 'box-x-care', exam: true, from: 'ops', report: 'Tycho Care\'s triage scorer is a scikit-learn model saved as model.joblib. The triage app already sends the numbers the model reads and turns its probability into a queue itself. Both engineers on the 2 person team know Docker well. You need the scorer answering on an Agent Platform endpoint by Friday while minimizing the images the team must build and keep up to date.', plain: 'An alert from Care: its triage scorer, saved as model.joblib, must be answering on an Agent Platform endpoint by Friday. An image is the packaged copy of a server, and Care\'s security team wants as few of those as possible that its own 2 engineers must build and keep patched.',
      ask: 'What should you do?',
      nudge: 'Look at who builds the image, who must keep it patched, and whether anything runs around the model.',
      before: only([text('triage model files', [{ k: 'file', v: 'gs://tycho-care-models/triage/v1/model.joblib' }, { k: 'framework', v: 'scikit-learn' }, { k: 'request', v: '14 numbers' }, { k: 'reply', v: 'one probability' }])]),
      options: [
        { id: 'prebuilt', label: 'Use the prebuilt scikit-learn container, pointed at model.joblib', consequence: 'Point it at model.joblib and deploy. Live on Wednesday, and Google builds the image the server runs in.', sim: only([tiles(tile('Days to live', '2', 'good', 'by Friday'), tile('Images the team builds', '0', 'good', '0'))]) },
        { id: 'custom', label: 'Build a custom container with your own web server and Dockerfile', consequence: 'Docker skills get it live the Tuesday after, and from then on the team builds and looks after its own image.', sim: only([tiles(tile('Days to live', '8', 'bad', 'by Friday'), tile('Images the team builds', '1', 'bad', '0'))]) },
        { id: 'cpr', label: 'Write a custom inference routine wrapped around the model', consequence: 'The SDK builds an image from the routine, which has nothing to pre or postprocess. The image is still the team\'s to rebuild and look after.', sim: only([tiles(tile('Days to live', '4', 'warn', 'by Friday'), tile('Images the team builds', '1', 'bad', '0'))]) },
        { id: 'tf', label: 'Retrain it in TensorFlow and use the prebuilt TensorFlow container', consequence: 'Google builds that image too, but rewriting and checking the model takes 2 weeks. Friday passes with nothing live.', sim: only([tiles(tile('Days to live', '14', 'bad', 'by Friday'), tile('Images the team builds', '0', 'good', '0'))]) },
      ],
      correct: 'prebuilt', why: 'scikit-learn has a prebuilt container that already answers the health and predict routes, and nothing runs around this model. A custom container or a routine gives the team an image of its own to look after, and a rewrite in another framework misses Friday. Knowing Docker is not a reason to build one.' },
    { id: 'box-x-bank', exam: true, from: 'job', report: 'Tycho Bank\'s credit limit model is an XGBoost model. The branch, web and phone apps send raw income and a merchant category code, which the model cannot read until the code is mapped through a lookup file and income is scaled as in training. The team writes Python every day but has never written a web server. You need each app to get the same limit band back, live within 2 weeks.', plain: 'The team needs a credit limit band for each customer from 3 apps whose raw inputs the model cannot read yet. In the table, "app sends" is what arrives and "model reads" is what the model was trained on, like income scaled to a small number and a merchant code turned into a name.',
      ask: 'Which approach should you use?',
      nudge: 'Look at the gap between what the apps send and what the model reads, and what this team can build in 2 weeks.',
      before: only([table('what the model needs, against what arrives', ['field', 'app sends', 'model reads'], [['income', '$58,000', 0.41], ['merchant code', '5732', 'electronics'], ['reply', 'limit band', '0.62']], { rowTones: ['warn', 'warn', 'warn'] })]),
      options: [
        { id: 'cpr', label: 'Write a custom inference routine with preprocess and postprocess steps', consequence: 'Python in a Predictor class maps the code, scales income and turns 0.62 into band C. The routine builds the server and image. Live in 8 days.', sim: only([text('endpoint reply', [{ k: 'score', v: '0.62' }, { k: 'limit band', v: 'C', tone: 'good' }]), bill('Days to live', '8', 'good', '14 or fewer')]) },
        { id: 'prebuilt', label: 'Use the prebuilt XGBoost container and give the 3 apps one mapping guide', consequence: 'Live in 2 days. 3 apps code the guide 3 ways, and 2 disagree on the same customer.', sim: only([table('one customer, 3 apps', ['app', 'band'], [['branch', 'C'], ['web', 'B'], ['phone', 'C']], { rowTones: [null, 'bad', null] })]) },
        { id: 'custom', label: 'Build a custom container that scales income and picks the band', consequence: 'It can do everything, once a team that has never written a web server builds one, its health route and its Dockerfile. 5 weeks.', sim: only([bill('Days to live', '35', 'bad', '14 or fewer')]) },
        { id: 'retrain', label: 'Retrain on raw income and codes, then serve from the prebuilt container', consequence: 'The apps\' fields now fit, in 10 days, and the endpoint still replies 0.62. Each app turns that into a band its own way.', sim: only([table('one customer, 3 apps', ['app', 'model reply', 'band'], [['branch', 0.62, 'C'], ['web', 0.62, 'C'], ['phone', 0.62, 'B']], { rowTones: [null, null, 'bad'] })]) },
      ],
      correct: 'cpr', why: 'XGBoost alone would mean the prebuilt container. Code before and after the model changes it: a custom inference routine adds preprocess and postprocess steps in Python and builds the server for you. Mapping in each app splits one answer 3 ways, retraining on raw fields still leaves each app to make its own band, and a hand written server is what this team cannot build in time.' },
    { id: 'box-x-local', exam: true, from: 'ops', report: 'Tycho Freight\'s damage photo model needs its photos scaled and cropped, so Kepler wrote a custom inference routine for it. Each try means pushing the image, uploading the model and deploying to an endpoint, about 25 minutes. All 6 tries yesterday ended with the replica failing its health checks, and the deploy shows no reason. You need the fault found and fixed today while keeping the routine and what it does.', plain: 'An alert from Freight: the damage photo model keeps failing its health checks, which are small requests asking whether the server is ready. Each try takes about 25 minutes, the deploy gives no reason, and Freight needs it fixed today.',
      ask: 'What should you do next?',
      nudge: 'Look at how long each try takes and how little the deploy log tells you.',
      before: only([text('deploy log, damage photo model', [{ k: '09:10', v: 'try 4: health check failed', tone: 'bad' }, { k: '09:37', v: 'try 5: health check failed', tone: 'bad' }, { k: '10:04', v: 'try 6: health check failed', tone: 'bad' }])]),
      options: [
        { id: 'local', label: 'Run the routine on a local endpoint with the SDK and read its logs', consequence: 'On Kepler\'s laptop the container starts in a minute, fails its health check, and the logs name a wrong model path. Fixed and checked locally, it deploys on the next try.', sim: only([tiles(tile('Minutes per try', 'about 2', 'good'), tile('Cloud deploys to fix it', '1', 'good'))]) },
        { id: 'timeout', label: 'Give the deploy a longer timeout so the replica has more time to start up', consequence: 'Each try now waits 45 minutes before failing the same way.', sim: only([tiles(tile('Minutes per try', '45', 'bad'))]) },
        { id: 'prebuilt', label: 'Switch to the prebuilt PyTorch container and deploy the model again', consequence: 'It starts and answers, with no scaling or cropping: photos arrive raw and the damage scores are wrong. The routine is gone.', sim: only([tiles(tile('Photos scaled before scoring', 'none', 'bad', 'all'))]) },
        { id: 'replicas', label: 'Redeploy it with 3 replicas on a larger machine type with more memory', consequence: '3 larger replicas fail the same check at once.', sim: only([tiles(tile('Replicas passing health checks', '0 of 3', 'bad'))]) },
      ],
      correct: 'local', why: 'A custom inference routine can run on a local endpoint from the Agent Platform SDK: run the health check, send a test request and print the container logs in a minute or 2. A cloud deploy takes far longer and hides the reason. A longer timeout or more replicas repeat the same fault, and the prebuilt container drops the preprocessing the model needs.' },
  ],
  clue: {
    question: 'What are we deciding? What serves the PyTorch model.',
    scenario: 'Freight\'s new model is [[torch]]. It needs [[nothing]]: rows in, a score out. Tobi has [[days]]. The team [[docker]]. Mirae trained it [[gpus]].',
    phrases: [
      { id: 'torch', text: 'a PyTorch 2.4 file (a model saved by PyTorch, a common library for neural networks)', owner: 'job', why: 'Google already offers a prebuilt container for PyTorch, so nothing has to be built to serve this file.' },
      { id: 'nothing', text: 'no code around it (no steps that reshape the request or the score)', owner: 'job', alt: 'cost', why: 'With nothing to reshape, there is no reason to build a custom container or routine.' },
      { id: 'days', text: '3 days', owner: 'speed', why: 'With only 3 days, the prebuilt container is the quickest way to a live endpoint.' },
      { id: 'docker', text: 'knows Docker well (the tool that packs a server into a container)', owner: null, either: true, why: 'The team could build a custom container, which counts toward that option. But being able to build one is not a reason to when a prebuilt one already fits and Friday is close.' },
      { id: 'gpus', text: 'on 4 GPUs', owner: null, why: 'Training hardware says nothing about which container serves the model afterward.' },
    ],
    verdict: 'The prebuilt PyTorch container: no server code to write.',
  },
  practice: {
    question: 'What are we deciding? What serves the clinic wait time model.',
    scenario: 'Tycho Care, the clinics, trained [[xgb]] to predict waiting room times. Each request [[plain]]. The clinics want it live [[soon]]. Care\'s engineers [[python]], and the model file [[file]].',
    phrases: [
      { id: 'xgb', text: 'an XGBoost model (a popular library for tree models)', owner: 'job', why: 'Google already offers a prebuilt container for XGBoost, so nothing has to be built to serve it.' },
      { id: 'plain', text: 'sends the same columns the model was trained on', owner: 'job', alt: 'cost', why: 'With nothing to reshape before or after the model, there is no code to wrap around it, so a custom container adds nothing.' },
      { id: 'soon', text: 'by Monday', owner: 'speed', why: 'With only days to go, the prebuilt container is the quickest way to a live endpoint.' },
      { id: 'python', text: 'write Python every day', owner: null, either: true, why: 'Read as a pointer, Python skills could build a custom server, which counts toward that option. Read as background, being able to build one is no reason to when a prebuilt container already fits.' },
      { id: 'file', text: 'is 15 MB', owner: null, why: 'A 15 MB file fits any container, so size does not choose between prebuilt and custom.' },
    ],
    verdict: 'The prebuilt XGBoost container: no server code to write.',
  },
};

// ---------- Level 3: Model Registry ----------

const VERS = ['version', 'aliases', 'AUC, test set', 'false positives per 100k'];
const registry: Idea = {
  id: 'registry',
  idea: 'Every model lives in Model Registry as numbered versions, each with its evaluation metrics. An alias, a name like default or champion, points at 1 version, so a rollback is just moving the pointer back to the old version.',
  nearMiss: 'Every model lives in Model Registry as numbered versions, each with its evaluation metrics. An alias, a name like default or champion, holds a copy of 1 version, so a rollback is copying the old model files back again.',
  nearMissWhy: 'An alias stores no files; it only points at a version. Moving it is instant and nothing is copied.',
  runnerUp: 'Upload the old file again as a new version',
  facts: ['D12', 'D13', 'D32', 'D36'],
  part: 'Model Registry: fraud model versions, with champion and default aliases',
  attempt: {
    setup: 'Fraud v3 went live on Monday, and by Tuesday its false positives have doubled. v2 is still in Model Registry. Tycho\'s deploy step always deploys the version carrying the alias champion, the version in production.',
    ask: 'How do you put fraud v2 back in front of checkout?',
    nudge: 'Look at how the deploy step picks its version, and what is still stored for v2.',
    before: only([
      table('fraud model in Model Registry', VERS, [['v1', '', 0.89, 510], ['v2', '', 0.91, 480], ['v3', 'default, champion', 0.93, 960]], { rowTones: [null, null, 'bad'], cellTones: { '2,3': 'bad' }, note: 'v3\'s 960 is live; its 0.93 was on the test set.', plain: 'Each row is 1 version of the fraud model. Aliases are labels pinned to a version, AUC is a score from 0 to 1 for how well it ranks fraud above genuine swipes, and the last column counts genuine swipes wrongly flagged out of every 100,000.' }),
      bill('Declined customers since Monday', '1,140', 'bad')]),
    options: [
      { id: 'version', label: 'Upload v2\'s file again as a new version, v4, and rerun the deploy step',
        consequence: 'Finding the file takes the afternoon. Now v2 and v4 are one model under 2 numbers, and v4 has no evaluation attached. False positives run high until 7 pm.',
        sim: only([table('fraud model in Model Registry', VERS, [['v2', '', 0.91, 480], ['v3', 'default', 0.93, 960], ['v4', 'champion', 'none', 'none']], { rowTones: [null, null, 'warn'] }), bill('Back to normal', '7:00 pm', 'warn')]) },
      { id: 'newmodel', label: 'Register v2\'s file as a separate model, fraud-rollback, and rerun the deploy step',
        consequence: 'The endpoint now serves a model with no history: no versions, no evaluation, no link to the data it learned from. Next month nobody knows which fraud model is real.',
        sim: only([table('Model Registry', ['model', 'versions', 'evaluation'], [['fraud', 'v1, v2, v3', 'yes'], ['fraud-rollback', 'v1', 'none']], { rowTones: [null, 'bad'] })]) },
      { id: 'alias', label: 'Move the champion alias from v3 back to v2 and rerun the deploy step',
        consequence: 'In 6 minutes the endpoint serves v2 again. v3 stays in the registry with its numbers, for Mirae to study.',
        sim: sim([n('reg', 'Model Registry', 'champion: v2', 'good'), n('dep', 'Deploy step', 'deploys champion'), n('ep', 'Endpoint', 'serving v2', 'good')],
          [e('reg', 'dep', 2, 'good', 'v2'), e('dep', 'ep', 2, 'good')], undefined,
          [table('fraud model in Model Registry', VERS, [['v2', 'default, champion', 0.91, 480], ['v3', '', 0.93, 960]], { rowTones: ['good', null] }), bill('Back to normal', '6 minutes', 'good')]) },
    ],
    play: { kind: 'spot', prompt: 'Tap what is wrong right now: the one thing to change.', items: [
      { id: 'history', text: 'The fraud model holds v3 beside v1 and v2, so its history is mixed', option: 'newmodel' },
      { id: 'gone', text: 'v2 has to be uploaded again before anything can deploy it', option: 'version' },
      { id: 'alias', text: 'The champion alias sits on v3, so the deploy step ships v3', option: 'alias' },
    ] },
    correct: 'alias',
    runnerUp: 'version',
    why: 'An alias sits on 1 version at a time and can be moved, so a rollback, which puts the older version back, moves a pointer instead of rebuilding a model. Uploading the file again also works, slower, and leaves one model under 2 numbers with no evaluation.',
  },
  incidents: [
    { id: 'reg-retrain', from: 'quality', report: 'Mirae retrained the fraud model on April swipes, with the same features and label, and it scored an AUC of 0.92 on May. The registry holds v1, v2 and v3, and v2 is champion. Nobody has compared the new model with v2 on the same rows yet. You need the new model filed in the fraud model\'s history before anyone compares it with v2.', plain: 'Mirae retrained the fraud model on April swipes, with the same features (the inputs the model learns from) and the same label (the answer the model learns to predict), the thing it predicts, and it scored an AUC of 0.92 on May. The registry already holds v1, v2 and v3, and v2 is champion after the rollback. AUC is a score from 0 to 1 for how well a model ranks fraud above genuine swipes, and Mirae asks where the new model is filed and whether it goes live today.',
      ask: 'What should you do?',
      nudge: 'Look at what stayed the same in the retrain, and whether anyone has checked it live yet.',
      before: only([table('fraud model', VERS, [['v2', 'default, champion', 0.91, 480], ['v3', 'rolled back', 0.93, 960], ['new', '?', 0.92, 470]], { rowTones: [null, null, 'warn'] })]),
      options: [
        { id: 'alias', label: 'Upload it and move the champion alias to it, the newest version', consequence: 'The deploy step ships it tonight, before anyone compares it with v2 on the same rows or watches it live.', sim: only([bill('Checked before live', 'no', 'bad')]) },
        { id: 'newmodel', label: 'Register it as a new model, fraud-april', consequence: 'Now 2 fraud models exist side by side, and v2 and this one never appear in one history.', sim: only([bill('Fraud models', '2', 'bad')]) },
        { id: 'version', label: 'Upload it as v4 of the fraud model and leave champion on v2', consequence: 'v4 sits beside v2 with its evaluation. Champion moves only after it is compared and rolled out.', sim: only([table('fraud model', VERS, [['v2', 'default, champion', 0.91, 480], ['v3', 'rolled back', 0.93, 960], ['v4', '', 0.92, 470]], { rowTones: [null, null, 'good'] })]) },
      ],
      correct: 'version', why: 'Same problem, same label: a new version of the same model, so its history and evaluation sit together. The champion alias moves when it has earned it.' },
    { id: 'reg-loan', from: 'job', report: 'Tycho Bank wants a new model that predicts whether a loan is repaid, from income, debts and history. The fraud model, at version 6, predicts fraud from swipes. Mirae suggests filing the loan model as fraud version 7 to keep things tidy. You need the loan model filed so that no alias move can ever serve it in place of the fraud model.', plain: 'The team asked for a new model that predicts whether a loan is repaid, from income, debts and history. Mirae suggests filing it as version 7 of the fraud model to keep things tidy, and the table shows the 2 models predict different labels (the answers the model learns to predict) from different inputs.',
      ask: 'Where should you file the loan model?',
      nudge: 'Look at whether the 2 models predict the same label from the same inputs.',
      before: only([table('2 models', ['model', 'label', 'inputs'], [['fraud', 'fraud or not', 'swipes'], ['loan', 'repaid or not', 'income, debts, history']], { label: 1 })]),
      options: [
        { id: 'version', label: 'File it as version 7 of the fraud model', consequence: 'The fraud model\'s default alias could now point at a loan model. One mistaken alias move, and checkout asks a loan model about swipes.', sim: only([bill('Risk of serving the wrong problem', 'one alias move', 'bad')]) },
        { id: 'newmodel', label: 'Register it as a new model in the registry, loan-default', consequence: 'Its own versions, its own aliases, its own evaluations. Fraud stays fraud.', sim: only([table('Model Registry', ['model', 'versions'], [['fraud', 'v1 to v6'], ['loan-default', 'v1']], { rowTones: [null, 'good'] })]) },
        { id: 'alias', label: 'File it as fraud version 7 with an alias, loan', consequence: '2 problems still share one model\'s versions and its default.', sim: only([bill('Problems in one model', '2', 'bad')]) },
      ],
      correct: 'newmodel', why: 'A version is the same model retrained. A different label is a different model, so it gets its own registry entry.' },
    { id: 'reg-eval', from: 'quality', report: 'Version 5 of the fraud model shows an AUC of 0.94 and version 4 shows 0.92, each from the evaluation saved with it in Model Registry. Version 4 was scored on March swipes and version 5 on April swipes. Mirae wants the better one as champion today. You need a fair comparison of the 2 versions before the champion alias moves.', plain: 'Mirae sees version 5 at an AUC of 0.94 and version 4 at 0.92, each from the evaluation saved with it, and wants the better one made champion, the version that is live. The table shows the 2 scores were measured on different months, March and April.',
      ask: 'What should you do?',
      nudge: 'Look at which swipes each AUC was measured on.',
      before: only([table('fraud versions', ['version', 'AUC', 'scored on'], [['v4', 0.92, 'March'], ['v5', 0.94, 'April']])]),
      options: [
        { id: 'eval', label: 'Evaluate both versions on the same test set swipes', consequence: 'On the same May rows: v4 0.92, v5 0.92. April was an easy month. Both results sit on their versions.', sim: only([table('same May rows', ['version', 'AUC'], [['v4', 0.92], ['v5', 0.92]], { rowTones: ['good', 'good'] })]) },
        { id: 'alias', label: 'Give v5 the champion alias, since 0.94 beats 0.92', consequence: 'Champion moves on numbers from different months. Nobody can say v5 is better.', sim: only([bill('Compared on the same rows', 'no', 'bad')]) },
        { id: 'version', label: 'Retrain v4 on April swipes so the months match', consequence: 'A third model to compare, still not scored on shared rows.', sim: only([bill('Versions to compare', '3', 'warn')]) },
      ],
      correct: 'eval', why: '2 AUCs compare only on the same rows. Model Registry lets you run an evaluation from each version and keeps it attached.' },
    { id: 'reg-default', from: 'ops', report: 'The loan app\'s nightly batch job names the fraud model with no version. Last night it got v1, which is 2 years old, though v3 shipped as champion last month. In Model Registry, v1 carries the default alias. You need tonight\'s job to get v3 while keeping v1 and its history.', plain: 'An alert from the loan app: its nightly batch job asks for the fraud model without naming a version and received v1, 2 years old, though v3 shipped as champion last month. In the table, aliases are labels pinned to a version, and default is the version used when nobody names one.',
      ask: 'What should you change?',
      nudge: 'Look at how the nightly job names the model, and which label it follows when no version is named.',
      before: only([table('fraud model', ['version', 'aliases'], [['v1', 'default'], ['v3', 'champion']])]),
      options: [
        { id: 'default', label: 'Move the default alias to v3', consequence: 'Tonight\'s job names no version and gets v3. v1 stays for the record.', sim: only([table('fraud model', ['version', 'aliases'], [['v1', ''], ['v3', 'default, champion']], { rowTones: [null, 'good'] })]) },
        { id: 'delete', label: 'Delete v1 from the fraud model', consequence: 'The default moves to the newest version left, v3, and v1 with its evaluation is gone for good.', sim: only([table('fraud model', ['version', 'aliases'], [['v3', 'default, champion']], { note: 'v1 and its history deleted.' })]) },
        { id: 'version', label: 'Upload v3 again so it is the newest', consequence: 'A duplicate version, and the default still sits on v1.', sim: only([bill('Default on', 'v1', 'bad')]) },
      ],
      correct: 'default', why: 'A command or batch job that names no version uses whatever carries the default alias. Move the alias; never delete history to move it.' },
    { id: 'reg-bqml', from: 'cost', report: 'Tycho Market\'s returns model lives in BigQuery ML and works well there. The platform team wants it in Model Registry beside the other models. An engineer quoted a week, at $900 a day, to export it and rebuild it for the registry. You need the returns model in Model Registry at the lowest cost.', plain: 'Oskar got a quote of a week of an engineer\'s time, at $900 a day, to take Market\'s returns model out of BigQuery ML and rebuild it so Model Registry can hold it. The model already works where it is, and the tile shows the quote in dollars.',
      ask: 'What should you do?',
      nudge: 'Look at where the model already lives and what the quote pays for.',
      before: only([bill('Quote', '$4,500', 'warn')]),
      options: [
        { id: 'export', label: 'Export it from BigQuery ML to Cloud Storage and upload it', consequence: 'A week of work and a copy that drifts from the one in BigQuery.', sim: only([bill('Cost', '$4,500', 'bad')]) },
        { id: 'register', label: 'Register the BigQuery ML model in Model Registry directly', consequence: 'One option on CREATE MODEL. It appears as a version, ready to evaluate or deploy.', sim: only([bill('Cost', 'one line of SQL', 'good')]) },
        { id: 'custom', label: 'Rebuild it as a custom training job that uploads to Model Registry', consequence: 'Weeks, for a model that already works where it is.', sim: only([bill('Cost', '$9,000', 'bad')]) },
      ],
      correct: 'register', why: 'BigQuery ML models can be registered in Model Registry without exporting them, so they are versioned beside every other model.' },
    { id: 'reg-x-freight', exam: true, from: 'ops', report: 'Tycho Freight\'s delivery time model has 8 versions in Model Registry. Every hour, dispatch\'s planner runs a batch inference job that names the model without a version. The analysts\' nightly batch jobs read whichever version carries the alias champion, and the auditors have frozen those jobs on the current champion until month end. Version 8 beat version 7 on the same test set parcels. You need dispatch on version 8 today without changing what the analysts\' jobs run.', plain: 'An alert from Freight about which version runs where: dispatch\'s hourly job names no version, the analysts\' nightly jobs follow the champion, and the auditors froze those jobs on the current champion until month end. Version 8 beat version 7 on the same test set parcels, and "error" is how many minutes its delivery time guesses are off.',
      ask: 'What should you do?',
      nudge: 'Look at which label each job follows, and which job must not move until the audit ends.',
      before: only([table('delivery time model in Model Registry', ['version', 'aliases', 'typical miss, test set', 'used by'], [['v7', 'default, champion', '41 min', 'dispatch planner, analysts\' jobs'], ['v8', '', '33 min', 'nobody yet']], { rowTones: [null, 'warn'] })]),
      options: [
        { id: 'default', label: 'Move the default alias to v8 and leave champion on v7', consequence: 'The planner\'s next hourly job names no version and gets v8. The analysts\' jobs still read champion, v7, until the audit ends.', sim: only([table('delivery time model in Model Registry', ['version', 'aliases'], [['v7', 'champion'], ['v8', 'default']], { rowTones: [null, 'good'] })]) },
        { id: 'alias', label: 'Move both the default and champion aliases to v8, as a normal release does', consequence: 'Dispatch gets v8 within the hour, and so do tonight\'s analyst jobs, which the auditors froze on v7. The audit fails.', sim: only([bill('Batch jobs on the frozen version', 'no', 'bad', 'yes')]) },
        { id: 'newmodel', label: 'Register v8\'s file as a new model and point the planner\'s job at it', consequence: 'Dispatch moves, and v8 now has no history beside v1 to v7. Next month nobody can trace which delivery model dispatch runs.', sim: only([table('Model Registry', ['model', 'versions'], [['delivery time', 'v1 to v7'], ['delivery time v8', 'v1']], { rowTones: [null, 'bad'] })]) },
        { id: 'wait', label: 'Wait for the audit to end, then move both aliases to v8 together', consequence: 'The audit is safe, and dispatch plans on v7 until month end, one weaker hourly run after another. Today fails.', sim: only([bill('Dispatch on v8', 'at month end', 'bad', 'today')]) },
      ],
      correct: 'default', why: 'A batch job that names the model with no version runs whatever carries the default alias, and each alias moves between versions on its own. Moving default moves dispatch\'s next job and leaves champion, and the frozen analyst jobs, where they are. Moving both breaks the audit, waiting for the audit misses today, and a separate model breaks the history.' },
    { id: 'reg-x-bank', exam: true, from: 'risk', report: 'Tycho Bank\'s money laundering model is a BigQuery ML model that analysts retrain each month with CREATE MODEL, and they write only SQL. The platform team wants every model in Model Registry, with versions and evaluations side by side, so model risk can approve releases in one place. The bank\'s data policy forbids exporting models trained on transfer data out of BigQuery or copying them to Cloud Storage. You need each monthly version in Model Registry without breaking that policy or taking the model away from the analysts.', plain: 'Yara wants every model in Model Registry so releases can be approved in one place, but the bank\'s data policy forbids copying models trained on transfer data out of BigQuery. The money laundering model flags transfers that look like an attempt to hide where money came from, and the analysts retrain it every month in SQL.',
      ask: 'Which approach should you use?',
      nudge: 'Look at what the data policy forbids, and who retrains the model.',
      before: only([text('Data policy 7.1', [{ v: 'Models trained on transfer data may not be exported out of BigQuery or copied to Cloud Storage.' }]), tiles(tile('Model', 'BigQuery ML'), tile('Retrained', 'monthly, in SQL'))]),
      options: [
        { id: 'register', label: 'Register the BigQuery ML model in Model Registry as part of CREATE MODEL', consequence: 'One option on CREATE MODEL. Each monthly retrain appears as a new version with its evaluation, and nothing leaves BigQuery.', sim: only([table('Model Registry', ['model', 'versions', 'source'], [['aml-transfers', 'v1 to v6', 'BigQuery ML']], { rowTones: ['good'] })]) },
        { id: 'export', label: 'Export each month\'s model to Cloud Storage and upload it to Model Registry', consequence: 'Versions appear in the registry, from a Cloud Storage copy, which the data policy forbids.', sim: only([bill('Copies outside BigQuery', '1 a month', 'bad', '0')]) },
        { id: 'table', label: 'Keep CREATE MODEL as it is, and write each month\'s ML.EVALUATE output to a release table the risk team reads', consequence: 'Nothing leaves BigQuery and the analysts stay in SQL. But this model is approved from a table and every other model from Model Registry: 2 places, not one.', sim: only([bill('Places the risk team approves from', '2', 'bad', '1')]) },
        { id: 'custom', label: 'Rebuild the model as a Python training job that uploads each version', consequence: 'A registry entry every month, and analysts who write only SQL can no longer retrain their own model.', sim: only([bill('Who can retrain it', 'Python engineers', 'bad', 'the analysts')]) },
      ],
      correct: 'register', why: 'BigQuery ML models can be registered in Model Registry without exporting them, so they are versioned beside every other model. Exporting breaks the policy, a Python rebuild takes the model away from its SQL owners, and a release table leaves this model outside the registry. The transfer volume decides nothing.' },
    { id: 'reg-x-copy', exam: true, from: 'risk', report: 'Tycho Bank is opening card accounts in the EU. Its fraud model, a PyTorch network on a prebuilt container, has 7 versions in Model Registry in us-central1, and version 7 is the champion after a year of tuning on 40 million swipes. The EU launch has 3 weeks of swipes so far, 31 of them fraud. You need EU swipes sent to and scored only in europe-west4, catching fraud as well as today, on serving Google runs with no server to patch.', plain: 'Yara flags a new rule for the EU launch: EU customers\' swipes may be sent to and scored only in europe-west4, a Google Cloud region in Europe. The champion was tuned on 40 million swipes served from us-central1, while the EU has only 3 weeks of swipes with 31 frauds among them.',
      ask: 'What should you do?',
      nudge: 'Look at where swipes may be scored, and how much EU data there is to learn from.',
      before: only([tiles(tile('Champion', 'version 7, us-central1'), tile('EU swipes so far', '3 weeks, 31 fraud'), tile('EU swipes scored in', 'europe-west4 only'))]),
      options: [
        { id: 'copy', label: 'Copy version 7 to europe-west4 with Model Registry and deploy it there', consequence: 'The copy arrives with the same files and container, ready to deploy, though without its aliases, so Mirae marks it champion again. EU swipes go to the europe-west4 endpoint and are scored there.', sim: only([tiles(tile('EU swipes scored in', 'europe-west4', 'good', 'europe-west4 only'), tile('Frauds caught, test set', '84 in 100', 'good'))]) },
        { id: 'retrain', label: 'Train a new EU model in europe-west4 on the EU swipes', consequence: 'It stays in the region, and it learns from 31 frauds. It catches 52 in 100 where the champion catches 84.', sim: only([tiles(tile('Frauds caught, test set', '52 in 100', 'bad', '84, like the champion'))]) },
        { id: 'private', label: 'Keep the us-central1 endpoint and call it from the EU app over a private connection', consequence: 'The traffic never crosses the internet, and every EU swipe is still scored in Iowa. The rule fails.', sim: only([tiles(tile('EU swipes scored in', 'us-central1', 'bad', 'europe-west4 only'))]) },
        { id: 'gke', label: 'Export version 7 and serve it from a model server on GKE in europe-west4', consequence: 'Residency holds, and the team now ships and patches its own server and cluster. The managed serving rule fails.', sim: only([tiles(tile('Servers the team patches', '1 cluster', 'bad', 'none'))]) },
      ],
      correct: 'copy', why: 'A model that works in 1 region can be copied to another with Model Registry, with no retraining, and served there on a managed endpoint, so EU swipes are processed only in the EU region. A copy keeps no aliases, so they are set again. Retraining on 3 weeks of EU swipes throws away the champion, a private connection still scores in Iowa, and a server of your own breaks the managed rule.' },
  ],
  clue: {
    question: 'What are we deciding? How to put the old model back.',
    scenario: 'Fraud v3 went live [[time]] and [[alarms]], though it scored [[auc]]. v2 is [[kept]]. The deploy step [[follows]]. The team keeps [[files]].',
    phrases: [
      { id: 'time', text: 'at 9:05 on Monday', owner: null, why: 'The time it went live says nothing about how to get back.' },
      { id: 'alarms', text: 'false positives doubled', owner: 'risk', why: 'Customers are being declined now, so the way back has to be fast.' },
      { id: 'kept', text: 'still in Model Registry with its evaluation', owner: 'cost', alt: 'speed', why: 'Version 2 is still stored with its evaluation, so putting it back needs no rebuilding.' },
      { id: 'follows', text: 'deploys whatever carries the champion alias (a label pinned to 1 version, so moving the label changes what goes live)', owner: 'speed', why: 'Moving 1 label and rerunning the deploy takes minutes.' },
      { id: 'auc', text: 'the best AUC on the test set, 0.93', owner: null, why: 'A good test set score is why v3 shipped. It says nothing about how to get v2 back.' },
      { id: 'files', text: 'every model file in Cloud Storage', owner: null, either: true, why: 'The files being kept means v2 could be uploaded again as a new version, so it counts toward that option. But moving the alias is much quicker than uploading again.' },
    ],
    verdict: 'Move the champion alias back to v2; the deploy step does the rest.',
    one: {
      ask: 'Which ONE detail makes moving a label enough to put v2 back?', pick: 'follows', offer: ['follows', 'time', 'auc'],
      flips: [{ ask: 'What if v2 had been deleted from Model Registry, and only its file in Cloud Storage was left?', options: ['Move the champion alias back to v2', 'Upload the file as a new version of the fraud model, then give it the champion alias', 'Register the file as a separate model, fraud-rollback'], right: 1, why: 'With v2 gone from the registry, the alias has nothing to point at. Uploading the file as a new version keeps one fraud model with one history, and the alias can then move to it.' }],
    },
  },
  practice: {
    question: 'What are we deciding? How to put the old matchmaking model back.',
    scenario: 'Tycho Play, the games studio, shipped matchmaking v7 [[when]], and [[quits]]. v6 [[stored]]. Play\'s deploy job [[alias]]. The v7 file [[size]].',
    phrases: [
      { id: 'when', text: 'last night', owner: null, why: 'When v7 went live does not change how to undo it.' },
      { id: 'quits', text: 'players now quit 3 times as many matches', owner: 'risk', why: 'Players are leaving right now, so the way back has to take minutes, not a rebuild.' },
      { id: 'stored', text: 'still sits in Model Registry with its evaluation metrics', owner: 'cost', alt: 'speed', why: 'v6 is still stored as a version, so nothing has to be trained or uploaded again.' },
      { id: 'alias', text: 'serves whichever version carries the default alias', owner: 'speed', why: 'Moving that alias back to v6 and rerunning the deploy puts it live in minutes.' },
      { id: 'size', text: 'is twice the size of v6', owner: null, why: 'Size does not change the way back, because the alias moves the same either way.' },
    ],
    verdict: 'Move the default alias back to v6 and let the deploy job serve it.',
  },
};

// ---------- Level 4: rollout ----------

const split = (oldName: string, oldPct: number, newName: string, newPct: number, tone: Tone = 'good') =>
  tiles(tile(oldName, `${oldPct}% of swipes`), tile(newName, `${newPct}% of swipes`, tone));

const rollout: Idea = {
  id: 'rollout',
  idea: 'A new version meets live traffic in steps: a canary sends 5% of swipes to it on the same endpoint, then 100%. An A/B test compares an outcome between versions (fraud caught); a shadow gets a copy of the traffic, but its answers decide nothing.',
  nearMiss: 'A new version meets live traffic in steps: a canary sends 5% of swipes to it on the same endpoint, then 100%. A shadow compares an outcome between versions (fraud caught); an A/B test gets a copy of the traffic, but its answers decide nothing.',
  nearMissWhy: 'A shadow\'s answers are never used, so it changes no outcome to compare. An A/B test lets each version make real decisions. This version swaps them.',
  runnerUp: 'A 50/50 A/B test for 2 weeks',
  facts: ['D14', 'D15', 'D13'],
  part: 'A traffic split on the fraud endpoint',
  attempt: {
    setup: 'Fraud v4 beat v2 on the same test set, but those swipes are last month\'s. Both versions can sit on the one fraud endpoint.',
    ask: 'How should fraud v4 start deciding live swipes?',
    nudge: 'Look at what v4 has already proven and what it has not yet met.',
    before: only([table('same test set swipes', ['version', 'caught of 100', 'false positives per 100k'], [['v2', 84, 480], ['v4', 85, 480]], { rowTones: [null, 'good'], plain: 'Both versions were tested on the same test set swipes. "Caught of 100" is how many of 100 real frauds each one flagged, and the last column counts genuine swipes wrongly flagged out of every 100,000.' }), split('v2', 100, 'v4', 0, 'idle')]),
    options: [
      { id: 'ab', label: 'Split 50/50 between v2 and v4 for 2 weeks, then compare',
        consequence: 'Half of all customers meet a version no live swipe has tested yet. The comparison is solid. Had v4 misbehaved, 600,000 swipes a day would have met it.',
        sim: only([split('v2', 50, 'v4', 50, 'warn'), bill('Swipes exposed on day one', '600,000', 'bad', 'a few')]) },
      { id: 'shadow', label: 'Send v4 a copy of every swipe for 2 weeks; only v2\'s answers are used',
        consequence: 'No customer meets v4, and its answers are logged beside v2\'s. 2 weeks later it still decides nothing. Tobi moves his date twice.',
        sim: only([split('v2', 100, 'v4 copy, unused', 100, 'warn'), bill('Days until v4 decides', '14 or more', 'warn', 'this week')]) },
      { id: 'canary', label: 'Deploy v4 to the same endpoint with 5% of traffic, watch a day, then 100',
        consequence: '60,000 swipes reach v4 on day one. Its false positives and speed match v2, so Wednesday it takes 100%. Had it misbehaved, 5% would have seen it for a day.',
        sim: sim([n('pos', 'Checkout', '1.2 million a day'), n('ep', 'Fraud endpoint', 'split 95 / 5'), n('v2', 'v2', '95%'), n('v4', 'v4', '5%', 'good')],
          [e('pos', 'ep', 3), e('ep', 'v2', 3), e('ep', 'v4', 1, 'good')], undefined,
          [table('day one, live', ['version', 'swipes', 'false positives per 100k', 'slowest 1 in 20'], [['v2', '1,140,000', 478, '61 ms'], ['v4', '60,000', 483, '63 ms']], { rowTones: [null, 'good'] })]) },
    ],
    play: { kind: 'slider', prompt: 'Tycho Bank sees 1.2 million swipes a day. Drag how many of them v4 decides at first.', label: 'Share v4 decides', start: 0, stops: [
      { value: '0%, a copy', option: 'shadow', readout: [{ label: 'Swipes v4 decides a day', value: '0' }, { label: 'What you learn', value: 'how v4 would answer, with no customer affected' }] },
      { value: '5%', option: 'canary', readout: [{ label: 'Swipes v4 decides a day', value: '60,000' }, { label: 'What you learn', value: 'how v4 does on real customers, in a day' }] },
      { value: '50%', option: 'ab', readout: [{ label: 'Swipes v4 decides a day', value: '600,000' }, { label: 'What you learn', value: 'a solid comparison, in 2 weeks' }] },
      { value: '100%', readout: [{ label: 'Swipes v4 decides a day', value: '1.2 million' }, { label: 'What you learn', value: 'nothing before every customer meets it' }] },
    ] },
    correct: 'canary',
    runnerUp: 'ab',
    why: 'v4 already won on the test set, so what is left is the risk of the live world. A canary shows that risk to 5% of swipes and moves forward in a day. A 50/50 A/B test is for comparing an outcome, and it shows half the customers.',
  },
  incidents: [
    { id: 'roll-ab', from: 'job', report: 'Tycho Market has a new recommendation version, rec-b, and it and the current version both passed offline checks. Market wants to know which one sells more. You need a sales number from real shoppers within 2 weeks, not a guess.', plain: 'The team asked which of 2 recommendation versions sells more, measured on real shoppers within 2 weeks. Both scored about the same on the test set, and basket value is how much a shopper spends in one order.',
      ask: 'How should you release the 2 versions?',
      nudge: 'Look at what number Market wants and who has to produce it.',
      before: only([table('offline', ['version', 'test set precision, top 10'], [['rec-a', 0.31], ['rec-b', 0.32]]), bill('Basket value, live', 'unknown')]),
      options: [
        { id: 'canary', label: 'Send rec-b 5% of traffic, then 100%', consequence: 'After 2 weeks rec-b has 5% of the baskets: too few to say which sells more.', sim: only([split('rec-a', 95, 'rec-b', 5, 'warn')]) },
        { id: 'ab', label: 'Split traffic 50/50 for 2 weeks and compare basket value', consequence: 'Each version sees half the shoppers. rec-b\'s baskets are $3.10 bigger, and the gap holds across both weeks.', sim: only([table('2 weeks, live', ['version', 'shoppers', 'basket value'], [['rec-a', '410,000', '$48.20'], ['rec-b', '409,000', '$51.30']], { rowTones: [null, 'good'] })]) },
        { id: 'shadow', label: 'Shadow rec-b for 2 weeks and log what it would show', consequence: 'Nobody sees rec-b\'s picks, so nobody buys from them. There is no sales number.', sim: only([bill('Sales measured for rec-b', '0', 'bad')]) },
      ],
      correct: 'ab', why: 'The question is which version wins on an outcome only real shoppers produce. An A/B test splits traffic evenly enough to measure it.' },
    { id: 'roll-shadow', from: 'risk', report: 'Tycho Bank\'s new loan model has never decided for a real person. The regulator wants 2 weeks of its live answers reviewed first. You need the model answering real applications for 2 weeks while no applicant gets a decision from it.', plain: 'Yara explains that this loan model has never decided anything for a real person, and the regulator wants 2 weeks of its live answers reviewed before any applicant gets one. Live answers means what the model says on real applications as they arrive.',
      ask: 'How should you deploy the loan model?',
      nudge: 'Look at whether any applicant may get an answer from this model yet.',
      before: only([bill('Live answers reviewed', '0')]),
      options: [
        { id: 'shadow', label: 'Deploy it in shadow beside the current model', consequence: '2 weeks of its answers sit beside the real decisions. Reviewers find it refuses self employed applicants twice as often.', sim: only([table('shadow, 2 weeks', ['group', 'current refuses', 'new model would refuse'], [['employed', '12%', '11%'], ['self-employed', '13%', '26%']], { rowTones: [null, 'bad'] })]) },
        { id: 'canary', label: 'Send it 5% of applications, then 100%',consequence: '5% of applicants get a decision from an unreviewed model. The regulator said none.', sim: only([bill('Applicants decided by it', '5%', 'bad', '0')]) },
        { id: 'ab', label: 'Run a 50/50 A/B test for 2 weeks',consequence: 'Half of all applicants are decided by it.', sim: only([bill('Applicants decided by it', '50%', 'bad', '0')]) },
      ],
      correct: 'shadow', why: 'When no person may get an answer from the new model yet, a shadow sees live traffic and decides nothing. Its answers are reviewed first.' },
    { id: 'roll-back', from: 'ops', report: 'Fraud v5 has run as a canary on 5% of swipes for 3 hours. Its slowest 1 in 20 answers take 240 ms where v4\'s take 61, and checkout allows 100 ms. Its false positives are twice v4\'s. You need customers off v5 right away while you find the cause.', plain: 'An alert from a trial of fraud version 5 on 5% of swipes: 3 hours in, its slowest 1 in 20 answers take 240 ms where v4\'s take 61, and its false positives, genuine swipes flagged as fraud, are twice v4\'s. In the table, "share" is the part of all swipes each version answers, and checkout allows 100 ms.',
      ask: 'What should you do now?',
      nudge: 'Look at how v5 compares with v4 on speed and false positives, and how many swipes it has reached so far.',
      before: only([table('canary, 3 hours', ['version', 'share', 'false positives per 100k', 'slowest 1 in 20'], [['v4', '95%', 480, '61 ms'], ['v5', '5%', 990, '240 ms']], { rowTones: [null, 'bad'] })]),
      options: [
        { id: 'ramp', label: 'Send v5 100% of traffic, since it beat v4 offline', consequence: 'Every customer now waits 240 ms and twice the false positives.', sim: only([bill('Customers on v5', '100%', 'bad')]) },
        { id: 'rollback', label: 'Set v5\'s share to 0 and v4\'s to 100, then find out why', consequence: 'In a minute every swipe is back on v4. 5% of swipes met v5 for 3 hours.', sim: only([split('v4', 100, 'v5', 0), bill('Swipes that met v5', '17,000', 'warn')]) },
        { id: 'hold', label: 'Hold v5 at 5% for another day to gather more data', consequence: 'Another 60,000 swipes meet a version that is already slow and twice as wrong.', sim: only([bill('More swipes on v5', '60,000', 'bad')]) },
      ],
      correct: 'rollback', why: 'This is what the canary is for. The split moves back to the old version, and the failure stays at 5%.' },
    { id: 'roll-lb', from: 'speed', report: 'Fraud v5 is ready to meet real swipes. The plan is a second endpoint behind a load balancer to send it 5% of swipes, which takes 2 days of network work. You need v5 deciding 5% of real swipes by tomorrow, with the least new work.', plain: 'Tobi wants version 5 live tomorrow, and the plan on screen is a second endpoint behind a load balancer, a device that splits traffic between destinations, to send it 5% of swipes. The dashed boxes are parts not built yet, and building them takes 2 days.',
      ask: 'How should you send v5 its 5%?',
      nudge: 'Look at what already holds both versions and what the plan would add on top.',
      before: sim([n('pos', 'Checkout'), n('lb', 'Load balancer', 'to build', 'warn', true), n('ep1', 'Endpoint 1', 'v4'), n('ep2', 'Endpoint 2', 'v5', 'warn', true)], [e('pos', 'lb', 0), e('lb', 'ep1', 0), e('lb', 'ep2', 0)]),
      options: [
        { id: 'second', label: 'Build the second endpoint and load balancer as planned', consequence: '2 days, and 2 endpoints to keep in step from now on.', sim: only([bill('Days', '2', 'warn')]) },
        { id: 'shadow', label: 'Shadow v5 instead of giving it a share', consequence: 'Live tomorrow, and v5 decides 0 swipes, so its effect on real decisions stays unmeasured.', sim: only([bill('Swipes decided by v5', '0', 'warn')]) },
        { id: 'canary', label: 'Split traffic 95 / 5 on the same endpoint', consequence: 'One setting on the endpoint. Checkout\'s address does not change.', sim: sim([n('pos', 'Checkout'), n('ep', 'Fraud endpoint', 'split 95 / 5', 'good'), n('v4', 'v4', '95%'), n('v5', 'v5', '5%', 'good')], [e('pos', 'ep', 3), e('ep', 'v4', 3), e('ep', 'v5', 1, 'good')]) },
      ],
      correct: 'canary', why: 'One endpoint can hold several deployed models with a traffic split that adds up to 100. No second endpoint, no load balancer.' },
    { id: 'roll-small', from: 'quality', report: 'Tycho Play\'s level picker sees 200 players a day, and success is minutes played per player. A 5% canary of picker-2 started today, which reaches about 70 players a week. You need to know within 2 weeks whether picker-2 keeps players longer, by a margin you can tell from chance.', plain: 'Mirae started a 5% trial of a new level picker, which chooses the next level for each player, at Play. Play has only 200 players a day and measures success in minutes played per player, so 5% reaches about 70 players in a week.',
      ask: 'How should you release the new level picker?',
      nudge: 'Look at how many players a small share reaches in a week, and what is being measured.',
      before: only([split('picker-1', 95, 'picker-2', 5, 'idle'), bill('Players on picker-2 in a week', '70')]),
      options: [
        { id: 'canary', label: 'Keep the 5% canary running for a week, then compare', consequence: '70 players, and a difference you cannot tell from chance.', sim: only([bill('Difference', 'within noise', 'bad')]) },
        { id: 'ab', label: 'Split traffic 50/50 for 2 weeks', consequence: '1,400 players each. picker-2 keeps players 9 minutes longer, clear of the noise.', sim: only([table('2 weeks', ['version', 'players', 'minutes played'], [['picker-1', '1,400', 31], ['picker-2', '1,400', 40]], { rowTones: [null, 'good'] })]) },
        { id: 'shadow', label: 'Shadow picker-2 and log its picks', consequence: 'No player plays its levels, so minutes played cannot be measured.', sim: only([bill('Minutes measured', '0', 'bad')]) },
      ],
      correct: 'ab', why: 'A canary limits harm on big traffic. With 200 players a day, 5% measures nothing. A level picker hurts nobody, so an even split gets an answer.' },
    { id: 'roll-x-freight', exam: true, from: 'risk', report: 'Tycho Freight\'s delivery time model v9 beat v8 on the same test set parcels. Dispatch sends about 2 million requests a day to one endpoint, and both versions read the same features. The release rule says a new version reaches at most 2 in 100 requests until it has run a full day, and a bad one must be off again within minutes. You need v9 deciding real deliveries this week while following that rule.', plain: 'Yara reminds the team of Freight\'s release rule: a new version reaches at most 2 in 100 requests until it has run a full day, and a bad one must be off again within minutes. Version 9 already guesses delivery times better than version 8 on the test set, and Tobi wants it live this week. A feature is an input the model learns from.',
      ask: 'What should you do?',
      nudge: 'Look at the release rule and the day the version is wanted.',
      before: only([text('Release rule, operations', [{ v: 'A new version reaches at most 2 in 100 requests until it has run a full day, and a bad one is back off within minutes.' }]), table('same test set parcels', ['version', 'typical miss'], [['v8', '41 min'], ['v9', '33 min']], { rowTones: [null, 'good'] })]),
      options: [
        { id: 'canary', label: 'Send v9 2% of traffic on the same endpoint for a day, then 100%', consequence: '40,000 requests reach v9 on day one, with error and speed matching the test set. Thursday it takes 100%. A bad day would have been one setting to undo.', sim: only([split('v8', 98, 'v9', 2)]) },
        { id: 'ab', label: 'Split traffic 50/50 between v8 and v9 for 2 weeks', consequence: 'A strong comparison, and a million requests a day reach a version no live request has tested. The 2 in 100 rule fails.', sim: only([split('v8', 50, 'v9', 50, 'bad')]) },
        { id: 'shadow', label: 'Send v9 a copy of every request for 2 weeks and use only v8\'s answers', consequence: 'Nobody meets v9, and 2 weeks on it still decides nothing. This week fails.', sim: only([bill('Deliveries decided by v9 this week', '0', 'bad')]) },
        { id: 'second', label: 'Deploy v9 to a second endpoint behind a load balancer sending it 2%', consequence: 'The share is right, after a week of network work to put 2 endpoints behind one load balancer: v9 decides nothing this week.', sim: only([bill('Deliveries decided by v9 this week', '0', 'bad')]) },
      ],
      correct: 'canary', why: 'v9 already won offline; what is left is live risk. A canary on the same endpoint shows it to 2% and rolls back with one setting. A 50/50 split shows half the traffic, a shadow never decides this week, and a load balancer takes a week to rebuild what the endpoint already does.' },
    { id: 'roll-x-market', exam: true, from: 'job', report: 'Tycho Market has 2 search ranking versions, and both passed offline checks by the same small margin. Search gets 8,000 sessions a day, and a worse ranking only shows weaker results for a while. Market\'s analysts need about 30,000 sessions on each version to tell the 2 apart. You need to tell finance which version earns more per session from real shoppers, at the review in 3 weeks.', plain: 'The team\'s request is a number from real shoppers: which of 2 search ranking versions earns more per session, a session being one shopper\'s visit. Search gets 8,000 sessions a day and the analysts need about 30,000 on each version, so the number of sessions needed sets how long any test must run.',
      ask: 'Which approach should you use?',
      nudge: 'Look at how many sessions each version needs and how many arrive a day.',
      before: only([tiles(tile('Search sessions a day', '8,000'), tile('Needed per version', '30,000'), tile('Review', 'in 3 weeks'))]),
      options: [
        { id: 'ab', label: 'Split traffic 50/50 for 3 weeks, then compare revenue per session', consequence: '84,000 sessions each. The new ranking earns $0.41 more per session, and the gap holds across all 3 weeks.', sim: only([table('3 weeks, live', ['version', 'sessions', 'revenue per session'], [['rank-1', '84,000', '$2.10'], ['rank-2', '84,000', '$2.51']], { rowTones: [null, 'good'] })]) },
        { id: 'canary', label: 'Canary the new version at 5% for 3 weeks, then decide', consequence: '8,400 sessions on the new version, under a third of what the analysts need. The difference cannot be told from chance.', sim: only([bill('Difference', 'within noise', 'bad')]) },
        { id: 'shadow', label: 'Shadow the new version and log the results it would have shown', consequence: 'No shopper sees its results, so nobody buys from them. There is no revenue number.', sim: only([bill('Revenue measured', '$0', 'bad')]) },
        { id: 'week', label: 'Split traffic 50/50 for 1 week, then ship the one that earns more', consequence: '28,000 sessions each, just short of the 30,000 the analysts need. The gap they see cannot yet be told from chance.', sim: only([bill('Sessions per version', '28,000', 'bad', '30,000')]) },
      ],
      correct: 'ab', why: 'The question is an outcome only real shoppers produce, and low traffic with low harm calls for an even split, long enough to reach the sessions needed. 1 week gives 28,000 each, short of 30,000. A canary limits harm on big traffic but here measures too few sessions, and a shadow measures no revenue at all.' },
  ],
  clue: {
    question: 'What are we deciding? How the new version first meets live customers.',
    scenario: 'Fraud v4 beat v2 [[offline]]. Tycho Bank sees [[volume]]. Yara wants a bad version to reach [[few]]. Tobi wants it live [[soon]]. Both versions [[same]], and v4 is [[size]].',
    phrases: [
      { id: 'offline', text: 'on the same test set swipes (swipes set aside from training and used only for testing)', owner: 'quality', why: 'That comparison is already done, so what is left is the risk with live swipes, which an A/B test would not answer.' },
      { id: 'volume', text: '1.2 million swipes a day', owner: null, either: true, why: 'A 5% share is 60,000 swipes a day, enough for a canary to show trouble fast. But the same volume would also let a 50/50 test finish quickly, so it does not choose the method alone.' },
      { id: 'few', text: 'no more than 5% of customers', owner: 'risk', why: 'A bad version may reach only a few customers, which rules out swapping all at once and a 50/50 split.' },
      { id: 'soon', text: 'this week', owner: 'speed', why: 'Going live this week rules out 2 weeks of shadow.' },
      { id: 'same', text: 'read the same features', owner: null, why: 'Both versions take the same inputs under every method, so this does not help choose.' },
      { id: 'size', text: 'the same size as v2', owner: null, why: 'Model size does not change how many customers should meet a new version first.' },
    ],
    verdict: 'A canary: 5% on the same endpoint for a day, then 100.',
    one: {
      ask: 'Which ONE detail rules out a 50/50 split between v2 and v4?', pick: 'few', offer: ['few', 'same', 'size'],
      flips: [{ ask: 'What if both versions had already run safely on live swipes, and the bank wanted to know which one stops more fraud over a month?', options: ['A 5% canary for a day, then 100%', 'A 50/50 A/B test, compared over weeks', 'A shadow copy for 2 weeks that decides nothing'], right: 1, why: 'With both already safe live, the risk is small and the question is which is better. An even split gives the most solid comparison.' }],
    },
  },
  practice: {
    question: 'What are we deciding? How the new delivery time model first meets live parcels.',
    scenario: 'Tycho Freight, the delivery service, has a new delivery time model that [[won]]. A wrong time may reach [[limit]]. Freight wants it fully live [[days]]. It runs [[region]] and serves [[volume]].',
    phrases: [
      { id: 'won', text: 'already beat the old one on the test set', owner: 'quality', why: 'The offline comparison is done, so a 50/50 A/B test would only repeat it on live customers.' },
      { id: 'limit', text: 'only a small share of customers', owner: 'risk', why: 'A bad version may reach only a few customers, which rules out switching everyone at once and a 50/50 split.' },
      { id: 'days', text: 'within 3 days', owner: 'speed', why: '3 days rules out weeks of shadow, where the new answers decide nothing.' },
      { id: 'region', text: 'in 1 region', owner: null, why: 'Where the endpoint runs is the same under every rollout, so it does not choose one.' },
      { id: 'volume', text: '200,000 parcels a day', owner: null, why: 'A 5% share is 10,000 parcels a day, enough to show trouble, but the volume fits every method and does not choose one.' },
    ],
    verdict: 'A canary: a small share on the same endpoint for a day, then 100%.',
  },
};

// ---------- Level 5: features at serving ----------

const HIST = ['path', 'swipes, last 10 min', 'avg spend, 30 days'];
const serveFeatures: Idea = {
  id: 'serve-features',
  idea: 'Features the request does not carry (the card\'s last 30 days of spending) are looked up at prediction time in Feature Store, which serves the same BigQuery feature tables training used. Code before and after the model turns the request into inputs, and the score into a decision (block or allow).',
  nearMiss: 'Features the request does not carry (the card\'s last 30 days of spending) are rebuilt at prediction time by the calling app, from the same BigQuery tables training used. Code before and after the model turns the request into inputs, and the score into a decision (block or allow).',
  nearMissWhy: 'Rebuilding them in the app is a second copy of the feature code that can fall out of step with training, and a slow query on every swipe. Feature Store serves the values already built.',
  runnerUp: 'Let the checkout app compute the history itself',
  facts: ['D16', 'D17', 'D18', 'D11', 'D28', 'D31'],
  part: 'Feature Store online serving for card history',
  attempt: {
    story: { title: 'Swipes the fraud model learned from, a few rows', label: 'fraud?',
      columns: ['card', 'time', 'amount', 'swipes, last 10 min', 'avg spend, 30 days', 'fraud?'],
      rows: [['5127', '11:52', '$9.80', 0, '$22.40', 'no'], ['3308', '11:56', '$310.00', 4, '$95.10', 'yes'], ['6062', '11:58', '$27.50', 1, '$48.70', 'no'], ['4410', '12:01', '$44.10', 2, '$61.20', 'no']] },
    setup: 'The fraud model learned from the swipe\'s amount plus 2 card numbers computed in BigQuery: swipes in the last 10 minutes and average spend over 30 days. Checkout needs an answer within 100 ms. Features computed differently live cause training serving skew.',
    ask: 'Where does the fraud model get card 4410\'s history?',
    nudge: 'Look at the checkout request row of the table, and at how long checkout can wait.',
    before: only([table('card 4410 at 12:01', HIST, [['training tables', 2, '$61.20'], ['checkout request', 'not sent', 'not sent']], { rowTones: [null, 'warn'], cellTones: { '1,1': 'idle', '1,2': 'idle' }, plain: 'The top row is what the model learned from for card 4410: 2 swipes in the last 10 minutes and an average spend of $61.20 over 30 days. The bottom row is what checkout sends now, which holds neither number.' })]),
    options: [
      { id: 'client-sends', label: 'Have the checkout app count the card\'s history itself and send it with the swipe',
        motion: { kind: 'skew', live: ['4410', '12:01', '$44.10', 5, '$58.00', '?'], diff: ['swipes, last 10 min', 'avg spend, 30 days'], term: 'training serving skew', note: 'Checkout counts the history its own way, so card 4410 arrives with 5 swipes and $58.00 where training had 2 and $61.20.' },
        consequence: 'Checkout counts its own way: by its own clock, failed swipes included. Card 4410 is 2 in training and 5 at checkout. The model sees numbers it never learned and flags 3 times the usual false positives.',
        sim: only([table('card 4410 at 12:01', HIST, [['training tables', 2, '$61.20'], ['checkout count', 5, '$58.00']], { rowTones: [null, 'bad'] }), fraud(83, 1_450, 'live week, per 100,000 swipes')]) },
      { id: 'featurestore', label: 'Agent Platform Feature Store, which the endpoint asks for the card\'s history',
        motion: { kind: 'skew', live: ['4410', '12:01', '$44.10', 2, '$61.20', '?'], diff: [], term: 'online feature serving', note: 'Feature Store serves card 4410 the same 2 values training saw, from the same tables, in 6 ms.' },
        consequence: 'The endpoint fetches card 4410\'s 2 values by its ID in 6 ms. They are the numbers training saw, from the same tables.',
        sim: sim([n('pos', 'Checkout', 'card, amount, merchant'), n('ep', 'Fraud endpoint'), n('fs', 'Feature Store', 'online, by card', 'good'), n('bq', 'BigQuery feature tables', 'also train the model')],
          [e('pos', 'ep', 3), e('ep', 'fs', 2, 'good', 'card 4410'), e('bq', 'fs', 1, undefined, 'sync')], undefined,
          [table('card 4410 at 12:01', HIST, [['training tables', 2, '$61.20'], ['served online', 2, '$61.20']], { rowTones: [null, 'good'] }), wait(41, 67, 'good')]) },
      { id: 'bqlookup', label: 'Query the BigQuery feature tables for the card as each swipe arrives',
        motion: { kind: 'skew', live: ['4410', '12:01', '$44.10', 2, '$61.20', '?'], diff: [], term: 'serving latency', note: 'The 2 values match training, but the query takes 1.4 seconds, so checkout still gives up at 100 ms and lets the swipe through unscored.' },
        consequence: 'Right numbers, wrong speed: each query takes 1.4 seconds. Checkout gives up at 100 ms.',
        sim: only([table('card 4410 at 12:01', HIST, [['training tables', 2, '$61.20'], ['query per swipe', 2, '$61.20']]), wait(1_400, 2_100, 'bad')]) },
    ],
    play: { kind: 'sort', prompt: 'Sort what the model needs for card 4410: does checkout send it, or not?', buckets: ['Checkout sends it', 'It must come from elsewhere'], wrong: 'client-sends', items: [
      { id: 'amount', text: 'The swipe\'s amount, $44.10', bucket: 'Checkout sends it' },
      { id: 'card', text: 'The card number, 4410', bucket: 'Checkout sends it' },
      { id: 'swipes', text: 'Swipes on the card in the last 10 minutes', bucket: 'It must come from elsewhere' },
      { id: 'spend', text: 'Average spend on the card over 30 days', bucket: 'It must come from elsewhere' },
    ] },
    correct: 'featurestore',
    runnerUp: 'client-sends',
    why: 'The history must be the same numbers training saw, and arrive in milliseconds. Feature Store serves the BigQuery feature tables online by card ID, so one definition feeds both. A second count in the checkout app is fast and drifts from training.',
  },
  incidents: [
    { id: 'feat-pit', from: 'quality', report: 'The fraud model catches 97 frauds in 100 on the test set but only 71 live. Its training rows are March swipes, each joined to the card\'s 30 day average from the feature table, as computed today. You need test set recall to predict live recall again.', plain: 'Mirae noticed the fraud model catches 97 frauds in 100 on the test set but only 71 live. The table shows one March swipe from training, and "computed on: today" means its 30 day average was calculated now, not on March 3. A feature is an input the model learns from, and recall is the share of real cases the model catches.',
      ask: 'What should you do?',
      nudge: 'Look at the date on the swipe and the date the average was computed.',
      before: only([tiles(tile('Test set', '97 of 100', 'warn'), tile('Live', '71 of 100', 'bad')), table('a March swipe in training', ['swipe date', 'avg spend, 30 days', 'computed on'], [['March 3', '$61.20', 'today']])]),
      options: [
        { id: 'retrain', label: 'Retrain on more months of training swipes', consequence: 'More rows, the same future values. Test set still 97, live still 71.', sim: only([tiles(tile('Test set', '97', 'warn'), tile('Live', '71', 'bad'))]) },
        { id: 'pit', label: 'Use a point in time lookup for each training swipe', consequence: 'March 3 gets March 3\'s average. Test set recall falls to 85 and live is 84. The 2 numbers agree.', sim: only([tiles(tile('Test set', '85 of 100', 'good'), tile('Live', '84 of 100', 'good'))]) },
        { id: 'featurestore', label: 'Serve the features online from Feature Store', consequence: 'Serving was never the problem. Training still reads today\'s values.', sim: only([tiles(tile('Test set', '97', 'warn'), tile('Live', '71', 'bad'))]) },
      ],
      correct: 'pit', why: 'A training row may only use what was known at its moment. Point in time lookups on the feature tables keep later values out, so test set and live agree.' },
    { id: 'feat-post', from: 'job', report: 'The fraud endpoint returns a score such as 0.73. Checkout must approve, ask for a code, or decline, and 3 checkout apps each turn the score into a decision with their own thresholds. You need one decision for each swipe, whatever app it comes from, with thresholds you can change in one place.', plain: 'The team asked for a 3 way decision on each swipe: approve, ask for a code, or decline. The endpoint returns only a score, and the shop till, web and phone checkout apps each turn it into a decision using their own thresholds.',
      ask: 'What should you do?',
      nudge: 'Look at how many places the score is turned into a decision today.',
      before: only([table('score 0.73, 3 apps', ['app', 'decision'], [['shop till', 'decline'], ['web', 'ask for a code'], ['phone', 'approve']], { rowTones: ['bad', null, 'bad'] })]),
      options: [
        { id: 'postprocess', label: 'Make the decision once, in a postprocess step at the endpoint', consequence: 'Every app gets ask for a code. The thresholds change in one place.', sim: only([text('endpoint reply', [{ k: 'score', v: '0.73' }, { k: 'decision', v: 'ask for a code', tone: 'good' }])]) },
        { id: 'client-sends', label: 'Publish the thresholds and have each app apply them', consequence: '3 apps apply them 3 ways, and the same swipe gets 3 answers depending on where it happens.', sim: only([bill('Answers for one swipe', '3', 'bad')]) },
        { id: 'retrain', label: 'Retrain the model to output the decision directly', consequence: 'Weeks of work, and every threshold change becomes a retrain.', sim: only([bill('Weeks', '3', 'warn')]) },
      ],
      correct: 'postprocess', why: 'Mapping a score to a decision is postprocessing at inference. Done once beside the model, every caller gets the same decision.' },
    { id: 'feat-scale', from: 'ops', report: 'Tycho Freight\'s parcel model catches 83 late parcels in 100 on the test set but only 41 live. Training inputs were scaled 0 to 1, and serving sends raw km, from 0 to 380. You need live results back near the test set\'s without retraining a model that works.', plain: 'An alert on the parcel model: live, it catches 41 late parcels in 100, though on the test set it caught 83. The table shows one parcel on 2 paths, where training saw distances scaled to a range of 0 to 1 and serving sends raw kilometers, up to 380. Recall is the share of real cases the model catches.',
      ask: 'What should you do?',
      nudge: 'Look at the range of the distance numbers in training and the range sent at serving.',
      before: only([table('one parcel, 2 paths', ['path', 'distance'], [['training', '0.12, scaled 0 to 1'], ['serving', '46 km, raw']], { rowTones: [null, 'bad'] })]),
      options: [
        { id: 'preprocess', label: 'Scale km at the endpoint, as in training', consequence: '46 km becomes 0.12, as in training. Live recall climbs to 82.', sim: only([table('one parcel, 2 paths', ['path', 'distance'], [['training', '0.12, scaled 0 to 1'], ['serving', '0.12, scaled from 46 km']], { rowTones: [null, 'good'] })]) },
        { id: 'retrain', label: 'Retrain the model on raw km, 0 to 380',consequence: 'It could work, after weeks of training and a new evaluation, for a model that was fine.', sim: only([bill('Weeks', '3', 'warn')]) },
        { id: 'featurestore', label: 'Put km in Feature Store for serving',consequence: 'km arrives with the request. Storing it changes nothing about its scale.', sim: only([bill('km at serving', '46', 'bad')]) },
      ],
      correct: 'preprocess', why: 'The model expects inputs shaped as in training. Preprocessing at inference applies the same scaling before the model sees the row.' },
    { id: 'feat-near', from: 'cost', report: 'Tycho Market scores every order once a night in a batch job, and nobody waits on any single score. The features the job needs already sit in BigQuery. Someone proposes Feature Store online serving at $380 a month. You need the nightly job to read the same feature values at the lowest cost.', plain: 'Oskar is watching the cost: Market scores every order once a night in a batch job, and someone proposed Feature Store online serving at $380 a month. Feature Store keeps feature values ready to fetch in milliseconds, and "Waiting shopper: none" means nobody is waiting on any single score. A feature is an input the model learns from.',
      ask: 'Where should the nightly job read features?',
      nudge: 'Look at when the job runs and whether anyone is waiting on a single score.',
      before: only([tiles(tile('Scored', 'nightly'), tile('Waiting shopper', 'none'), tile('Proposed', '$380 a month', 'warn'))]),
      options: [
        { id: 'featurestore', label: 'Read them from Feature Store online serving, synced from BigQuery',consequence: 'Millisecond lookups for a job that runs at 2 am with no one waiting.', sim: only([bill('Online store', '$380 a month', 'bad')]) },
        { id: 'bqlookup', label: 'Read the BigQuery tables directly', consequence: 'The job joins the tables it needs. Same values, no online store.', sim: only([bill('Online store', '$0', 'good')]) },
        { id: 'client-sends', label: 'Have the shop send the feature values with each order', consequence: 'A second definition of every feature, for no gain.', sim: only([bill('Definitions per feature', '2', 'bad')]) },
      ],
      correct: 'bqlookup', why: 'Online serving pays for millisecond lookups. A nightly batch job has hours, so it reads the BigQuery tables directly, which is Feature Store\'s offline store anyway.' },
    { id: 'feat-request', from: 'speed', report: 'Kepler wants every fraud input read from Feature Store, including this swipe\'s amount and merchant, so all inputs come from one place. Each lookup adds 6 ms, and checkout allows 100 ms. The card\'s history sits in feature tables. You need each swipe\'s amount and merchant to reach the model at the moment of the swipe.', plain: 'Tobi notes that Kepler wants every fraud input read from Feature Store so there is one source, but each lookup adds 6 ms of the 100 ms checkout allows. The table shows when each input is known: the amount and merchant exist at checkout as the swipe happens, and the card\'s history sits in feature tables. A feature is an input the model learns from.',
      ask: 'Where should the amount and merchant come from?',
      nudge: 'Look at when the amount and merchant come into existence.',
      before: only([table('fraud inputs', ['input', 'known by'], [['amount', 'checkout, now'], ['merchant', 'checkout, now'], ['swipes, last 10 min', 'feature tables']])]),
      options: [
        { id: 'featurestore', label: 'Read every input from Feature Store', consequence: 'The amount has to be written to a table before it can be read back. It arrives late or not at all.', sim: only([bill('This swipe\'s amount', 'not stored yet', 'bad')]) },
        { id: 'client-sends', label: 'Send them in the request from checkout', consequence: 'Amount and merchant ride in the request. Feature Store serves only the card\'s history.', sim: only([wait(41, 67, 'good')]) },
        { id: 'bqlookup', label: 'Query BigQuery for them', consequence: 'They are not in BigQuery yet. They happen now.', sim: only([bill('This swipe\'s amount', 'not in BigQuery', 'bad')]) },
      ],
      correct: 'client-sends', why: 'Values that exist only at the moment of the request come with the request. A feature store holds what was computed before, like a card\'s history.' },
    { id: 'feat-stream', from: 'speed', report: 'Tycho Freight\'s streaming job scores 5,000 scans a second. The model also needs each parcel\'s last 10 scans, which the scan event does not carry, and a BigQuery query for them takes 1.2 seconds. You need each parcel\'s history in the pipeline while it keeps pace with the scans.', plain: 'Tobi flags Freight\'s streaming job, which scores 5,000 scans a second, and the model also needs each parcel\'s last 10 scans, which the scan event does not carry. An event is one scan message with the parcel, depot and time, and a BigQuery query for the history takes 1.2 seconds.',
      ask: 'Where should the history come from?',
      nudge: 'Look at what the scan event leaves out, and how long each lookup takes at 5,000 scans a second.',
      before: only([table('one scan event', ['parcel', 'depot', 'time', 'last 10 scans'], [['FR-55120', 'LYS', '14:02', 'not in the event']])]),
      options: [
        { id: 'bqlookup', label: 'Run a BigQuery query for each event', consequence: 'Right history, 1.2 seconds each, 5,000 a second. By 6 pm the pipeline is 40 minutes behind.', sim: only([bill('Pipeline behind at 6 pm', '40 minutes', 'bad', 'under 1 minute')]) },
        { id: 'enrich', label: 'Use the enrichment transform, keyed to Bigtable', consequence: 'Each event fetches its parcel\'s last 10 scans by key in 4 ms, and the model sees them. The pipeline keeps pace at 6 pm.', sim: only([table('one scan event, enriched', ['parcel', 'last 10 scans'], [['FR-55120', 'LYS, LYS, PAR, ...']], { rowTones: ['good'] }), bill('Pipeline behind at 6 pm', '6 seconds', 'good', 'under 1 minute')]) },
        { id: 'client-sends', label: 'Score on the scan event\'s own fields, which arrive with it', consequence: 'Fast, and blind to history: late parcels caught fall from 79 to 61 in 100.', sim: only([bill('Late parcels caught', '61 in 100', 'bad')]) },
      ],
      correct: 'enrich', why: 'History the event does not carry is looked up by key, as Feature Store does for an endpoint. In a Dataflow pipeline the enrichment transform does it per event, from Bigtable, BigQuery or Feature Store.' },
    { id: 'feat-two', from: 'quality', report: 'Fraud v6 catches 91 frauds in 100 on the test set and 62 live. Mirae pulled one feature, swipes in the last 10 minutes, for one card 3 ways: from a training row, from a live request, and from the record of what was true then. You need training rows and live requests to see the value as it was at each swipe, within checkout\'s 100 ms wait.', plain: 'Mirae found that fraud v6 catches 91 frauds in 100 on the test set but only 62 live. The table shows one feature (an input the model learns from) for card 4410, swipes in the last 10 minutes, as training saw it, as a live request gets it, and as it was really true at 12:01.',
      ask: 'Which 2 actions should you take?',
      nudge: 'Look at how each of the 3 sources of the same number is computed, and where each one is used.',
      before: only([table('card 4410, swipes in the last 10 minutes', ['source', 'swipes counted', 'computed'], [['training row, March 3', 4, 'today, from the feature table'], ['live request, 12:01', 5, 'by the checkout app, its own clock'], ['true at 12:01', 2, 'from the swipes log']])]),
      options: [
        { id: 'pit', label: 'Use point in time lookups when building the training rows', consequence: 'Training sees 2 for March 3, as it stood then. Checkout still sends its own count of 5: live 70 of 100.', sim: only([tiles(tile('Test set', '85 of 100'), tile('Live', '70 of 100', 'bad', '80 or more'))]) },
        { id: 'featurestore', label: 'Use Feature Store online serving for the live history', consequence: 'Live requests get the table\'s values in 6 ms. Training rows still hold today\'s values: test set 91, live 74.', sim: only([tiles(tile('Test set', '91 of 100'), tile('Live', '74 of 100', 'bad', '80 or more'))]) },
        { id: 'retrain', label: 'Retrain on 6 more months of swipes', consequence: 'More rows built the same way, with the same 2 gaps: test set 92, live 63.', sim: only([tiles(tile('Test set', '92 of 100'), tile('Live', '63 of 100', 'bad', '80 or more'))]) },
        { id: 'bqlookup', label: 'Query the BigQuery feature table on every swipe', consequence: 'Live values now match the table, and each query takes 1.2 seconds. Checkout gives up at 100 ms.', sim: only([wait(1_200, 1_900, 'bad')]) },
      ],
      correct: 'pit', also: 'featurestore', why: 'Each path has its own fault. A point in time lookup gives each training row the value known at its moment. Feature Store serves the same table\'s values to checkout in milliseconds. Fix one and the other still splits held back from live.' },
    { id: 'feat-x-bank', exam: true, from: 'quality', report: 'Tycho Bank\'s credit limit endpoint now needs each customer\'s 90 day average balance and last payment status. For training, both were computed nightly in BigQuery feature tables. Requests from the app carry only the customer ID and the limit asked for, and there are 20 million customers. Model risk will sign only if serving uses the same definitions training did. You need both values at serving within the app\'s 150 ms wait, with as little as possible for the small team to run.', plain: 'Mirae needs the credit limit endpoint to know each customer\'s 90 day average balance and last payment status, which training took from nightly BigQuery tables, while the app\'s request carries only an ID and the limit asked for. Model risk, which approves models before use, will sign only if serving uses the same definitions. A feature is an input the model learns from.',
      ask: 'What should you do?',
      nudge: 'Look at what the request carries, how long the app can wait, and who must be able to say the definitions match.',
      before: only([table('customer 77120 at 09:15', ['path', 'avg balance, 90 days', 'last payment'], [['training tables', '$3,410', 'on time'], ['app request', 'not sent', 'not sent']], { rowTones: [null, 'warn'], cellTones: { '1,1': 'idle', '1,2': 'idle' } })]),
      options: [
        { id: 'featurestore', label: 'Use Feature Store, serving from the same BigQuery tables', consequence: 'The endpoint fetches both values by customer ID in 6 ms, from the tables training used. Google runs the online store.', sim: only([table('customer 77120 at 09:15', ['path', 'avg balance, 90 days', 'last payment'], [['training tables', '$3,410', 'on time'], ['served online', '$3,410', 'on time']], { rowTones: [null, 'good'] })]) },
        { id: 'bqlookup', label: 'Query the BigQuery feature tables on every request', consequence: 'The same numbers, at 1.3 seconds a query. The app gives up at 150 ms.', sim: only([wait(1_300, 1_900, 'bad', 'under 150 ms')]) },
        { id: 'client-sends', label: 'Have the app compute both values from its own records and send them', consequence: 'Fast, and a second definition: the app averages 30 days of statements, not 90 days of balances. Model risk will not sign.', sim: only([table('customer 77120 at 09:15', ['path', 'average balance', 'averaged over'], [['training tables', '$3,410', '90 days of balances'], ['app count', '$2,980', '30 days of statements']], { rowTones: [null, 'bad'] })]) },
        { id: 'cache', label: 'Load the nightly tables into a Memorystore for Redis cache the endpoint reads', consequence: 'The same values in about a millisecond, and the team now runs a Redis instance and a nightly job to fill it. Little to run fails.', sim: only([bill('Services the team runs', '2', 'bad', 'as few as possible')]) },
      ],
      correct: 'featurestore', why: 'History the request does not carry is looked up at prediction time, and Feature Store online serving reads the same BigQuery tables training used, in milliseconds. A query per request is too slow, a count in the app is a second definition, and a Redis cache is fast but is the team\'s to run and fill. 20 million customers rules nothing out.' },
    { id: 'feat-x-freight', exam: true, from: 'speed', report: 'Tycho Freight\'s delivery time model is a PyTorch network on the prebuilt container. The driver, depot and customer apps each send weight in pounds and the full address, but training used kilograms and a postcode region code, so live answers are off by hours. Retraining on pounds and addresses would take 3 weeks. You need the conversion in one place, live by Friday, with no web server for the team to write.', plain: 'Tobi reports that Freight\'s apps send weight in pounds and a full address, while the model trained on kilograms and a postcode region code, so live delivery time answers are off by hours. The table shows one parcel on both paths: 12.0 kg in training against 26.5 lb at serving, and region 75 against a street address in Paris.',
      ask: 'Which approach should you use?',
      nudge: 'Look at where the units differ, and who should change them so that only one place does the work.',
      before: only([table('one parcel, 2 paths', ['path', 'weight', 'place'], [['training', '12.0 (kg)', 'region 75'], ['serving', '26.5 (lb)', '14 Rue de Rivoli, Paris']], { rowTones: [null, 'bad'] })]),
      options: [
        { id: 'preprocess', label: 'Add a preprocess step in a custom inference routine beside the model', consequence: 'One Predictor class converts pounds to kilograms and the address to its region before the model reads them. Live on Thursday; the apps change nothing.', sim: only([table('one parcel, 2 paths', ['path', 'weight', 'place'], [['training', '12.0', 'region 75'], ['serving', '12.0', 'region 75']], { rowTones: [null, 'good'] })]) },
        { id: 'client-sends', label: 'Have each of the 3 apps convert before it calls', consequence: '3 teams write 3 conversions. The depot app rounds weights, so its answers stay off.', sim: only([bill('Conversions to keep in step', '3', 'bad', '1')]) },
        { id: 'retrain', label: 'Retrain the model on pounds and full addresses', consequence: 'The model would learn the apps\' inputs, in 3 weeks. Friday fails.', sim: only([bill('Weeks', '3', 'bad', 'by Friday')]) },
        { id: 'custom', label: 'Build a custom container whose own server converts inputs, then runs the model', consequence: 'One conversion beside the model, and a web server, health route and Dockerfile for the team to write. The no server rule fails.', sim: only([bill('Web servers the team writes', '1', 'bad', '0')]) },
      ],
      correct: 'preprocess', why: 'The model expects inputs shaped as in training, so preprocessing at inference converts them once, beside the model, and a custom inference routine needs no hand written server. A custom container converts in one place too, with a server the team must write. Converting in each app makes 3 definitions, and retraining misses Friday.' },
  ],
  clue: {
    question: 'What are we deciding? Where the card\'s history comes from at checkout.',
    scenario: 'The fraud model needs [[hist]], computed in BigQuery for training. Checkout waits [[ms]]. Mirae wants the numbers [[same]]. There are [[rows]], [[region]]. The model is [[trees]].',
    phrases: [
      { id: 'hist', text: 'each card\'s last 10 minutes and 30 days (for example 2 swipes in 10 minutes, $61.20 average spend)', owner: 'job', why: 'The swipe does not carry this history, so something must look it up for each card.' },
      { id: 'ms', text: 'at most 100 ms', owner: 'speed', why: 'A 100 ms wait rules out running a BigQuery query for every swipe.' },
      { id: 'same', text: 'exactly as in training (counted the same way, from the same BigQuery tables)', owner: 'quality', why: 'Counting the same way as in training rules out a second, different count inside checkout.' },
      { id: 'rows', text: '80 million cards', owner: null, either: true, why: 'So many cards could argue for a lookup service built for large tables, which points toward Feature Store. But the size alone does not rule out the other options, so it is mostly background.' },
      { id: 'region', text: 'all in 1 region', owner: null, why: 'Where the data sits does not choose how history is looked up.' },
      { id: 'trees', text: 'a set of boosted trees', owner: null, why: 'The kind of model does not change where its card history comes from.' },
    ],
    verdict: 'Feature Store, serving from the same BigQuery tables, looked up by card.',
    one: { ask: 'Which ONE detail rules out the checkout app counting the card\'s history itself?', pick: 'same', offer: ['same', 'region', 'trees'] },
  },
  practice: {
    question: 'What are we deciding? Where the player\'s recent history comes from when an offer is picked.',
    scenario: 'Tycho Play, the games studio, picks an offer when a player opens the game\'s shop. The model needs [[history]], which training built in BigQuery. The shop screen waits [[wait]], and the numbers must [[match]]. Play has [[players]].',
    phrases: [
      { id: 'history', text: 'each player\'s spend over the last 7 days', owner: 'job', why: 'The request carries only the player ID, so this history must be looked up for each player.' },
      { id: 'wait', text: 'at most 150 ms', owner: 'speed', why: '150 ms rules out running a BigQuery query each time a player opens the shop.' },
      { id: 'match', text: 'match training exactly', owner: 'quality', why: 'Matching training rules out a second count written inside the game server, which drifts from the BigQuery one.' },
      { id: 'players', text: '12 million players', owner: null, why: 'The number of players does not pick where the history comes from.' },
    ],
    verdict: 'Feature Store, serving from the same BigQuery tables, looked up by player ID.',
  },
};

// ---------- Level 6: scaling the endpoint ----------

const endpointScale: Idea = {
  id: 'endpoint-scale',
  idea: 'Throughput, the requests answered each second, comes from replicas: copies of the model running side by side. Autoscale between a minimum that keeps the first request fast (3) and a maximum that covers the peak (20); put the endpoint behind Private Service Connect when traffic must not cross the internet.',
  nearMiss: 'Throughput, the requests answered each second, comes from machine size: one bigger machine for the peak. Keep a single replica so the first request stays fast; put the endpoint behind Private Service Connect when traffic must not cross the internet.',
  nearMissWhy: 'One machine, however big, has a ceiling and no spare if it fails. More replicas add throughput, and autoscaling adds them only when the peak comes.',
  runnerUp: 'One much bigger machine per replica',
  facts: ['D19', 'D20', 'D21', 'D22', 'D29', 'D30', 'D32', 'D33', 'D34', 'D36'],
  part: 'Autoscaling, min 3 max 20, on a private endpoint',
  attempt: {
    setup: 'The fraud endpoint runs 1 replica, at most 2. Traffic is 40 swipes a second at night and 900 at payday noon. Checkout reaches it through Private Service Connect, a private address inside Tycho\'s network. p95 is the time 95 of 100 answers beat.',
    ask: 'What do you change on the fraud endpoint?',
    nudge: 'Look at how p50 and p95 move at noon, and what that says about a queue.',
    before: only([curve('latency at payday noon, replicas 1 to 2', 'time', 'ms', [{ name: 'p50', pts: [29, 30, 30, 31, 31, 30, 29] }, { name: 'p95', pts: [55, 60, 240, 820, 790, 300, 58], tone: 'bad' }], 'p50 stays near 30 ms while p95 climbs to 820 ms at noon.', { target: { y: 100, label: '100 ms' }, mark: { at: 3, label: '900 a second' } })]),
    options: [
      { id: 'bigger-machine', label: 'One much bigger machine per replica, still at most 2',
        consequence: 'Each replica handles more, so p95 at noon drops to 210 ms. Still over 100, and the bigger machines bill all night at 40 swipes a second.',
        sim: only([lat(28, 210, 'bad'), bill('Machines at 3 am', '2 large', 'warn')]) },
      { id: 'gpu', label: 'Add a GPU to each replica',
        consequence: 'The boosted trees barely use it: GPU 4% busy. p95 stays near 800 ms; the bill triples.',
        sim: only([lat(30, 790, 'bad'), bill('GPU busy', '4%', 'bad')]) },
      { id: 'maxreplicas', label: 'Autoscaling: min 3, max 20, at 60% CPU',
        consequence: 'From 11:50 replicas go 3, 6, 11. p95 holds at 58 ms through noon. By 3 pm it is back to 3.',
        sim: only([curve('latency at payday noon, autoscaling 3 to 20', 'time', 'ms', [{ name: 'p50', pts: [29, 30, 30, 31, 30, 30, 29] }, { name: 'p95', pts: [55, 57, 58, 58, 57, 56, 55], tone: 'good' }], 'p95 stays under 60 ms all through noon as replicas grow to 11.', { target: { y: 100, label: '100 ms' }, mark: { at: 3, label: '11 replicas' } })]) },
    ],
    play: { kind: 'spot', prompt: 'At noon the slowest answers crawl while the typical one holds. Tap the part that holds them up.', items: [
      { id: 'math', text: 'The model: each answer takes heavy math to compute', option: 'gpu' },
      { id: 'machine', text: 'Each replica\'s machine: too small for its share of swipes', option: 'bigger-machine' },
      { id: 'count', text: 'The replica count: at most 2, for 900 swipes a second', option: 'maxreplicas' },
    ] },
    correct: 'maxreplicas',
    runnerUp: 'bigger-machine',
    why: 'The slow tail is a queue: too few copies for 900 swipes a second. Autoscaling adds replicas as load climbs and removes them after, and a minimum above zero keeps the morning\'s first swipe fast. A bigger machine still caps out and bills the same at 3 am.',
  },
  incidents: [
    { id: 'scale-cold', from: 'speed', report: 'Someone set the fraud endpoint\'s min replicas to 0 to save money. At 6:02 the first swipes got "not ready" errors for 40 seconds while a replica started, and 312 swipes went unscored. You need the first swipe of the morning answered as fast as any other.', plain: 'Tobi saw that someone set the minimum number of replicas, the copies of the model server kept running, to 0 to save money. At 6:02 the first swipes were refused with "429 Model is not yet ready for inference" for 40 seconds, and 312 swipes went unscored, meaning they got no fraud check.',
      ask: 'What should you set?',
      nudge: 'Look at what happens at 6:02 when no replica is awake.',
      before: only([text('endpoint log, 6:02', [{ v: '429 Model is not yet ready for inference', tone: 'bad' }, { v: '312 swipes unscored in 40 s', tone: 'bad' }])]),
      options: [
        { id: 'zero', label: 'Keep min replicas at 0 (Preview) and have checkout retry', consequence: 'Each morning the first customers wait or are waved through unchecked.', sim: only([bill('Unscored at 6:02', '312', 'bad')]) },
        { id: 'minreplicas', label: 'Set min replicas to 2', consequence: 'At 6:02 2 replicas are already up. The first swipe answers in 40 ms.', sim: only([lat(31, 56, 'good')]) },
        { id: 'maxreplicas', label: 'Raise max replicas to 40 for the morning rush', consequence: 'More room at noon. At 6:02 there are still none awake.', sim: only([bill('Unscored at 6:02', '312', 'bad')]) },
      ],
      correct: 'minreplicas', why: 'With zero replicas, requests get 429 while one starts. A minimum above zero is the price of a fast first answer.' },
    { id: 'scale-dev', from: 'cost', report: 'Tycho Care\'s research endpoint takes about 30 test calls on Tuesdays, from a notebook that retries each call for up to 5 minutes. 2 replicas run all week, at $410 a month for those 30 calls. You need the bill as low as possible, and a slow first call is fine.', plain: 'Oskar noticed that Care\'s research endpoint takes about 30 test calls on Tuesdays, from a notebook, while 2 replicas run all week for $410 a month. In the notebook line, "give_up_after 5 minutes" means each call keeps retrying for up to 5 minutes before it stops.',
      ask: 'What should you set?',
      nudge: 'Look at how often anyone calls the endpoint and whether anyone needs the first answer fast.',
      before: only([tiles(tile('Calls a week', '30'), tile('Replicas, always', '2'), tile('Bill', '$410 a month', 'bad')), text('research notebook', [{ v: 'for row in tuesday_rows: call_with_retry(endpoint, row, give_up_after="5 minutes")' }])]),
      options: [
        { id: 'minreplicas', label: 'Keep min replicas at 2, as in production', consequence: 'Fast for 30 calls, idle for 167 hours a week.', sim: only([bill('Bill', '$410 a month', 'bad')]) },
        { id: 'maxreplicas', label: 'Set min 1, max 4: one warm replica, more on demand', consequence: 'Half the idle bill: 1 replica still runs 167 hours a week for 30 calls.', sim: only([bill('Bill', '$205 a month', 'bad')]) },
        { id: 'zero', label: 'Set min 0 so it scales to zero when idle (Preview)', consequence: 'The first Tuesday call waits about a minute for a replica. The rest of the week nothing runs or bills.', sim: only([bill('Bill', '$18 a month', 'good')]) },
      ],
      correct: 'zero', why: 'A minimum above zero buys a fast first answer. Nobody here needs one, so the endpoint can scale to zero, a Preview setting, and bill only while it serves.' },
    { id: 'scale-psc', from: 'risk', report: 'Tycho Bank\'s card systems sit on Tycho\'s own network, linked to Google Cloud by Interconnect. Today they call the fraud endpoint at its public address, with the card number in each request. You need card numbers to never cross the public internet on the way to the endpoint.', plain: 'Yara points out that the card systems sit on Tycho\'s own network, linked to Google Cloud by Interconnect, a private connection between the 2. Today they call the fraud endpoint at its public address, and the diagram shows card numbers passing across the public internet on the way.',
      ask: 'Which endpoint should checkout call?',
      nudge: 'Look at where the card systems sit and what route their calls take today.',
      before: sim([n('pos', 'Card systems', 'Tycho network'), n('net', 'Public internet', 'card numbers'), n('ep', 'Fraud endpoint', 'public')], [e('pos', 'net', 2), e('net', 'ep', 2)]),
      options: [
        { id: 'public', label: 'Keep the dedicated public endpoint, with IAM sign in on every call', consequence: 'Encrypted and checked, and still across the internet.', sim: only([bill('Card numbers on the internet', 'yes', 'bad', 'never')]) },
        { id: 'psc', label: 'Use a Private Service Connect endpoint on an internal IP address', consequence: 'Card systems reach the endpoint on an internal IP over Tycho\'s link to Google. Nothing crosses the internet.', sim: sim([n('pos', 'Card systems', 'Tycho network'), n('link', 'Private link', 'Interconnect', 'good'), n('ep', 'Fraud endpoint', 'internal IP', 'good')], [e('pos', 'link', 2, 'good'), e('link', 'ep', 2, 'good')]) },
        { id: 'shared', label: 'Use a shared public endpoint over HTTPS', consequence: 'Encrypted, and all of payday noon\'s 900 swipes a second still cross the internet.', sim: only([bill('Card numbers on the internet', 'yes', 'bad', 'never')]) },
      ],
      correct: 'psc', why: 'A Private Service Connect endpoint has an internal IP only your network can reach, so traffic never crosses the public internet.' },
    { id: 'scale-public', from: 'speed', report: 'Tycho Market\'s app asks for a returns warning from shoppers\' phones, anywhere on the internet. About 2 million phones use it. You need every phone to reach the endpoint and get an answer within 300 ms.', plain: 'Tobi explains that Market\'s app asks for a returns warning from shoppers\' phones, which can be anywhere on the internet. The app waits at most 300 ms, and about 2 million phones use it.',
      ask: 'Which endpoint should the app call?',
      nudge: 'Look at where the callers are and which addresses they can reach.',
      before: only([tiles(tile('Callers', '2 million phones'), tile('Network', 'the internet'))]),
      options: [
        { id: 'psc', label: 'Use a Private Service Connect endpoint', consequence: 'Reachable only inside Tycho\'s network. No phone can call it.', sim: only([bill('Phones that can reach it', '0', 'bad')]) },
        { id: 'public', label: 'Use a dedicated public endpoint', consequence: 'Phones reach it over the internet on its own networking plane, isolated from other users\' traffic. 70 ms.', sim: only([lat(42, 70, 'good', 'under 300 ms')]) },
        { id: 'shared', label: 'Use a shared public endpoint', consequence: 'Reachable, but on shared infrastructure that is slower than a dedicated one.', sim: only([lat(90, 260, 'warn', 'under 300 ms')]) },
      ],
      correct: 'public', why: 'Callers on the open internet need a public endpoint, and a dedicated one is the recommended default: faster and isolated. Private is for callers inside your network.' },
    { id: 'scale-oom', from: 'ops', report: 'A fraud-dnn replica keeps restarting because it runs out of memory, 6 times an hour since v3 went out. v3 loads 14 GB into machines with 7.5 GB of memory, and it catches 87 frauds in 100 where v2 caught 84. You need the restarts to stop without losing v3\'s gains.', plain: 'An alert from the fraud deep network: a replica restarted because it ran "out of memory", meaning it needed more working memory than its machine has, and this has happened 6 times an hour since v3 went out. The tiles show v3 loads 14 GB into machines with 7.5 GB, and v3 catches 87 frauds in 100 where v2 caught 84.',
      ask: 'What should you change?',
      nudge: 'Look at the size of the model compared with the memory of each machine.',
      before: only([tiles(tile('Model in memory', '14 GB'), tile('Machine memory', '7.5 GB'), tile('Restarts', '6 an hour', 'bad'))]),
      options: [
        { id: 'alias', label: 'Move the champion alias back to v2 and rerun the deploy step', consequence: 'The endpoint serves v2, which loads 5 GB. The restarts stop, and so do v3\'s gains: frauds caught fall from 87 to 84 in 100.', sim: only([tiles(tile('Restarts', '0', 'good'), tile('Caught of 100', '84', 'bad', '87 or more'))]) },
        { id: 'bigger-machine', label: 'Move to a machine type with 32 GB of memory', consequence: 'The model fits with room to spare. No restarts.', sim: only([tiles(tile('Machine memory', '32 GB', 'good'), tile('Restarts', '0', 'good'))]) },
        { id: 'gpu', label: 'Add a GPU with 16 GB to each replica', consequence: 'The GPU\'s memory is separate. The server still loads 14 GB into 7.5 GB of machine memory first, and restarts 6 times an hour.', sim: only([bill('Restarts', '6 an hour', 'bad')]) },
      ],
      correct: 'bigger-machine', why: 'Replicas add copies; each copy still needs the whole model in memory. Out of memory on 1 replica is a machine type problem.' },
    { id: 'scale-vpcsc', from: 'risk', report: 'An audit found that with one stolen developer key, someone outside Tycho could export the fraud model and copy last year\'s swipes from the Agent Platform project to a project of their own. Card systems already reach the endpoint over Private Service Connect. You need to stop data leaving the project, even with a valid key, while the card systems\' private path keeps working.', plain: 'Yara reports an audit finding: with one stolen developer key, someone outside Tycho could export the fraud model and copy last year\'s swipes into a project of their own. In the test log both attempts from a laptop outside Tycho returned "200 OK", the web\'s code for success, and the card systems\' private path to the endpoint must keep working.',
      ask: 'What should you add?',
      nudge: 'Look at where the export and the copy went, and what the stolen key still allowed.',
      before: only([text('audit test, Tue 14:10', [{ k: 'caller', v: 'laptop outside Tycho, valid key' }, { k: 'export fraud-v4', v: '200 OK', tone: 'bad' }, { k: 'copy swipes to another project', v: '200 OK', tone: 'bad' }])]),
      options: [
        { id: 'iam', label: 'Take the export role away from every developer', consequence: 'Fewer people can export. The pipeline\'s service account still can, and its key works from any laptop.', sim: only([bill('Audit tests that get data out', '1 of 2', 'bad', '0')]) },
        { id: 'vpcsc', label: 'Add a VPC Service Controls perimeter around the project', consequence: 'Calls from outside the perimeter are refused even with a valid key, and data cannot be copied out of it. The endpoint is recreated inside the perimeter; card systems keep their private path.', sim: only([bill('Audit tests that get data out', '0 of 2', 'good', '0')]) },
        { id: 'psc', label: 'Add a second Private Service Connect endpoint for developers', consequence: 'Another private address for predictions. The export and the copy go to Agent Platform\'s own APIs, not to the endpoint.', sim: only([bill('Audit tests that get data out', '2 of 2', 'bad', '0')]) },
      ],
      correct: 'vpcsc', why: 'A private endpoint decides how requests reach the model. A VPC Service Controls perimeter decides what can leave the project: calls from outside are refused even with a valid key. Least privilege helps, but one key that still holds the role is enough.' },
    { id: 'scale-two', from: 'risk', report: 'Tycho Bank\'s loan model goes live next month, and the regulator sets 2 rules. Applications travel from branch systems to the model without crossing the public internet. Nobody outside the bank\'s perimeter can pull predictions or training data out of the project, even with a valid key. You need both rules in place before launch.', plain: 'Yara lists the regulator\'s 2 rules for the loan model going live next month: applications must not cross the public internet on the way to the model, and nobody outside the bank\'s perimeter may pull out predictions or training data, even with a valid key. The perimeter is the boundary the bank draws around its Google Cloud project, and "rules met today: 0 of 2" means neither is in place yet.',
      ask: 'Which 2 actions should you take?',
      nudge: 'Look at what each rule is about: the route a request takes, or what may leave.',
      before: only([tiles(tile('Rule 1', 'off the internet', 'warn'), tile('Rule 2', 'nothing leaves', 'warn'), tile('Rules met today', '0 of 2', 'bad'))]),
      options: [
        { id: 'psc', label: 'Create a Private Service Connect endpoint for the loan model', consequence: 'Branch systems reach it on an internal IP over the bank\'s own link. Rule 1 is met. It does nothing about a valid key used from outside.', sim: only([bill('Rules met', '1 of 2', 'warn')]) },
        { id: 'public', label: 'Create a dedicated public endpoint with IAM sign in on every call', consequence: 'Fast and isolated, and on the internet. It cannot sit inside a VPC Service Controls perimeter either.', sim: only([bill('Rules met', '0 of 2', 'bad')]) },
        { id: 'vpcsc', label: 'Add a VPC Service Controls perimeter around the project', consequence: 'Calls and copies from outside the perimeter are refused. Rule 2 is met. It does not choose the path the applications take.', sim: only([bill('Rules met', '1 of 2', 'warn')]) },
        { id: 'shared', label: 'Create a shared public endpoint, which works inside a perimeter', consequence: 'It can sit inside the perimeter, and every application still crosses the internet to reach it.', sim: only([bill('Rules met', '1 of 2 at most', 'warn')]) },
      ],
      correct: 'psc', also: 'vpcsc', why: '2 rules, 2 controls. Private Service Connect keeps traffic on an internal address, off the internet. A VPC Service Controls perimeter stops data leaving the project, even for a valid key. A dedicated public endpoint cannot sit inside a perimeter at all.' },
    { id: 'scale-peering', from: 'ops', report: 'Tycho Care\'s triage endpoint is a private endpoint over VPC Network Peering, set up 2 years ago. Care now wants a canary that sends 10% of requests to version 2, with every request logged. You need the canary and the logs while triage requests stay off the public internet.', plain: 'An alert from Care: its triage endpoint is private over VPC Network Peering, a way of joining 2 private networks, set up 2 years ago. Care wants a canary, a trial where 10% of requests go to version 2, with every request logged, and the console says traffic splits and request logging are not available on this type of endpoint.',
      ask: 'What should you change?',
      nudge: 'Look at what the console says this endpoint type cannot do, and what Care must keep.',
      before: only([text('console, deploy version 2', [{ v: 'Traffic split: not supported on this endpoint', tone: 'bad' }, { k: 'endpoint type', v: 'private, VPC Network Peering' }, { k: 'request logging', v: 'not available', tone: 'warn' }])]),
      options: [
        { id: 'public', label: 'Move to a dedicated public endpoint with the 10% split', consequence: 'The split and the logs work. Triage requests now cross the public internet.', sim: only([bill('Requests on the internet', 'all', 'bad')]) },
        { id: 'psc', label: 'Move to a Private Service Connect endpoint, then split', consequence: 'Still an internal address, and it takes a traffic split and logs requests. 10% go to version 2 by noon, every request logged.', sim: only([tiles(tile('Version 2 share', '10%', 'good'), tile('Requests logged', 'all', 'good'), tile('Requests on the internet', '0', 'good'))]) },
        { id: 'two', label: 'Run 2 peered endpoints, 1 per version, split by Care\'s app', consequence: 'Care writes and runs its own router, and neither endpoint logs a request. The canary\'s errors go unseen.', sim: only([bill('Requests logged', '0', 'bad')]) },
      ],
      correct: 'psc', why: 'Private Service Connect is the recommended private endpoint. A private endpoint over VPC Network Peering stays private but has no traffic split and no request or access logging, so a canary needs the move first.' },
    { id: 'scale-both', from: 'speed', report: 'Tycho Care\'s triage endpoint serves a boosted tree model and was set up to cost as little as possible. At 7:00 the first nurses get errors for 50 seconds. At the 10:00 rush, 600 requests a second, p95 reaches 900 ms. You need both fixed within the 200 ms nurses can wait.', plain: 'Tobi reports 2 problems on Care\'s triage endpoint, which was set up to cost as little as possible. At 7:00 the first nurses were refused for 50 seconds, and at the 10:00 rush of 600 requests a second the slowest 1 in 20 answers take 900 ms against the 200 ms nurses can wait. In the log, "min 0, max 1" is the fewest and most replicas autoscaling may run, and "1 worker process on 4 CPUs" means the server uses one of 4 processors.',
      ask: 'Which 2 settings should you change?',
      nudge: 'Look at what happens at 7:00 and what happens at 10:00, since they are 2 different problems.',
      before: only([text('triage endpoint log', [{ k: '7:00', v: '429 Model is not yet ready for inference' }, { k: '7:00 to 7:01', v: '188 requests refused' }, { k: '10:00', v: 'replicas 1 of 1, CPU 100%' }, { k: 'autoscaling', v: 'min 0, max 1' }, { k: 'server', v: '1 worker process on 4 CPUs' }]), lat(40, 900, 'bad', 'under 200 ms')]),
      options: [
        { id: 'minreplicas', label: 'Set min replicas to 2, so 2 are warm before 7:00', consequence: 'The first request at 7:00 answers in 45 ms. At 10:00 2 replicas are all there is for 600 a second: p95 610 ms.', sim: only([lat(40, 610, 'bad', 'under 200 ms')]) },
        { id: 'maxreplicas', label: 'Set max replicas to 12, scaling out at 60% CPU', consequence: 'At 10:00 replicas grow to 9 and p95 holds at 120 ms. At 7:00 none is awake yet: 188 requests refused.', sim: only([bill('Refused at 7:00', '188', 'bad', '0 or fewer')]) },
        { id: 'bigger-machine', label: 'Move to a machine type with 4 times the CPUs', consequence: 'The server runs one worker process, so 3 of 4 CPUs sit idle: p95 870 ms at 10:00, and at 7:00 none is awake: 188 refused.', sim: only([lat(40, 870, 'bad', 'under 200 ms')]) },
        { id: 'gpu', label: 'Add a GPU to the replica', consequence: 'The trees barely use it: GPU 5% busy, p95 still 880 ms, and none awake at 7:00.', sim: only([lat(40, 880, 'bad', 'under 200 ms')]) },
      ],
      correct: 'minreplicas', also: 'maxreplicas', why: '2 symptoms, 2 settings. A minimum above zero keeps replicas warm for the first request. A maximum above the peak lets autoscaling add copies as the rush builds. Neither alone fixes both, and a bigger machine or a GPU fixes neither.' },
    { id: 'scale-x-market', exam: true, from: 'cost', report: 'Tycho Market\'s recommendation endpoint runs 2 replicas, fixed, and the model is a 600 MB network on CPU. On an ordinary day traffic peaks at 300 requests a second; on sale days it reaches 1,800, and p95 passes 1 second. The first shopper of the morning must get recommendations as fast as anyone. You need p95 under 200 ms on sale days without paying for sale day capacity on the other 360 days.', plain: 'Oskar will not pay for sale day capacity on the other 360 days, yet on sale days Market\'s recommendation endpoint reaches 1,800 requests a second and the slowest 1 in 20 answers pass 1 second against a target of 200 ms. The table shows how many replicas each load needs to stay under 200 ms.',
      ask: 'What should you do?',
      nudge: 'Look at what the load needs on ordinary days compared with sale days, and who must be fast in the morning.',
      before: only([table('replicas needed to hold p95 under 200 ms', ['day', 'requests a second', 'replicas'], [['night', '20', '1'], ['ordinary peak', '300', '2'], ['sale day peak', '1,800', '12']]), lat(60, 1_100, 'bad', 'under 200 ms')]),
      options: [
        { id: 'maxreplicas', label: 'Autoscale between 2 and 14 replicas at 60% CPU', consequence: 'On sale days replicas grow to 12 and p95 holds at 140 ms; by evening they are back to 2. 2 warm replicas serve the first shopper.', sim: only([tiles(tile('p95, sale day', '140 ms', 'good', 'under 200 ms'), tile('Replicas most days', '2', 'good'))]) },
        { id: 'fixed', label: 'Run 14 replicas at all times', consequence: 'Sale days are fast, and 12 extra replicas bill on 360 ordinary days. Oskar\'s rule fails.', sim: only([bill('Bill', '7 times today\'s', 'bad')]) },
        { id: 'bigger-machine', label: 'Move the 2 replicas to machines with 4 times the CPUs', consequence: 'Each replica takes more, and 1,800 a second still queues: p95 480 ms on sale days, on bigger machines billed all year.', sim: only([lat(55, 480, 'bad', 'under 200 ms')]) },
        { id: 'zero', label: 'Autoscale between 0 and 14 replicas (Preview)', consequence: 'Cheapest at night, and the first shopper of the morning waits about a minute while a replica starts.', sim: only([bill('First request of the morning', 'about a minute', 'bad', 'fast')]) },
      ],
      correct: 'maxreplicas', why: 'The slow tail is a queue, so the maximum covers the sale day peak and autoscaling removes replicas after. A minimum of 2 keeps the morning fast, which rules out scaling to zero. Fixed replicas pay for the peak all year, and a bigger machine still caps out.' },
    { id: 'scale-x-freight', exam: true, from: 'risk', report: 'Tycho Freight now sells delivery windows to a partner retailer, whose servers call the model over the internet from fixed addresses. Freight\'s VPC Service Controls perimeter already allows those addresses, and the Agent Platform project must stay inside it. Inside a perimeter, only shared public and Private Service Connect endpoints work. The partner sends about 90 calls a second. You need the partner\'s servers to reach the model within 400 ms per call.', plain: 'Yara notes that Freight now sells delivery windows to a partner retailer whose servers call the model over the internet, while the security team keeps the project inside a VPC Service Controls perimeter, a boundary that stops data leaving, and inside it only shared public and Private Service Connect endpoints work. The table lists the 3 endpoint types and where each can be reached from.',
      ask: 'Which endpoint should the partner call?',
      nudge: 'Look at who the callers are, and which endpoint types the perimeter lets in.',
      before: only([table('endpoint types', ['type', 'reached from'], [['dedicated public', 'the internet'], ['shared public', 'the internet'], ['Private Service Connect', 'your network']])]),
      options: [
        { id: 'shared', label: 'Use a shared public endpoint in the perimeter', consequence: 'The partner reaches it over the internet from its allowed addresses, and it works with the perimeter. p95 210 ms against 400.', sim: only([lat(90, 210, 'good', 'under 400 ms')]) },
        { id: 'public', label: 'Use a dedicated public endpoint', consequence: 'Faster, and a dedicated public endpoint does not work with VPC Service Controls. The security team\'s perimeter rule fails.', sim: only([bill('Works inside the perimeter', 'no', 'bad', 'yes')]) },
        { id: 'psc', label: 'Use a Private Service Connect endpoint', consequence: 'It works with the perimeter, on an internal address only Freight\'s own network can reach. The partner\'s servers cannot call it.', sim: only([bill('Partner servers that can reach it', '0', 'bad')]) },
        { id: 'private', label: 'Use a private endpoint over VPC Network Peering', consequence: 'It also works with the perimeter, and it is reached only through Freight\'s peered network. The partner\'s servers on the internet cannot call it.', sim: only([bill('Partner servers that can reach it', '0', 'bad')]) },
      ],
      correct: 'shared', why: 'Callers on the open internet need a public endpoint, and the perimeter rules out a dedicated one: VPC Service Controls works with shared public and Private Service Connect endpoints, not dedicated public ones. Private Service Connect and a peered private endpoint are reachable only from inside Freight\'s network. 400 ms leaves room for a shared endpoint.' },
    { id: 'scale-x-region', exam: true, from: 'speed', report: 'Tycho Market now sells in Singapore. Its returns warning model, a TensorFlow network on a prebuilt container, answers from a dedicated public endpoint in us-central1 with 3 replicas at 25% CPU. Iowa shoppers get an answer in 40 ms at p95 and Singapore shoppers in 310 ms, and the model itself takes 9 ms of each answer. You need Singapore answers within 120 ms, with the same model version everywhere and no retraining.', plain: 'Tobi notes that Singapore shoppers wait 310 ms for the returns warning while Iowa shoppers wait 40 ms at p95, the time that 95 of 100 answers beat, and checkout shows the warning only if it arrives within 120 ms. The table shows the model itself takes 9 ms in both places.',
      ask: 'What should you do?',
      nudge: 'Look at how much of the 310 ms is the model and how much is the trip.',
      before: only([table('returns warning, p95 by shopper location', ['shoppers in', 'p95', 'model time'], [['Iowa', '40 ms', '9 ms'], ['Singapore', '310 ms', '9 ms']], { cellTones: { '1,1': 'bad' } })]),
      options: [
        { id: 'region', label: 'Copy the model to asia-southeast1 and serve Singapore from an endpoint there', consequence: 'Singapore requests go to the endpoint near them. The same version answers in 48 ms at p95.', sim: only([lat(41, 48, 'good', 'under 120 ms')]) },
        { id: 'replicas', label: 'Raise the us-central1 endpoint to 8 replicas', consequence: 'CPU drops to 10% and nothing else moves: the wait is the trip across the Pacific, not the model. Singapore stays at 305 ms.', sim: only([lat(296, 305, 'bad', 'under 120 ms')]) },
        { id: 'quantize', label: 'Quantize the network to 8 bits to cut its compute time', consequence: 'Model time falls from 9 ms to 4 ms. Singapore still waits 305 ms.', sim: only([lat(292, 305, 'bad', 'under 120 ms')]) },
        { id: 'retrain', label: 'Train a separate model on Singapore orders and deploy it to an endpoint in asia-southeast1', consequence: 'Fast, and it is a new model learned from 2 weeks of Singapore orders, not the version Market tested. The same version rule fails.', sim: only([tiles(tile('Model versions answering', '2', 'bad', '1'))]) },
      ],
      correct: 'region', why: 'An endpoint answers from the region it runs in, and Google advises the region closest to your users. Copying the same version with Model Registry to a region near Singapore removes the long network trip. More replicas and a smaller model shrink time the shoppers never waited on: 9 ms of 310. A separate model breaks the same version rule.' },
    { id: 'scale-x-ha', exam: true, from: 'ops', report: 'Tycho Care\'s triage endpoint sorts patient messages for nurses around the clock. It runs one replica on one machine, with autoscaling up to 4 replicas, and the load fits on 1 replica all day. Last month that machine failed at 3:10 am and no message was sorted for 11 minutes. You need sorting to continue when any one machine fails, with at most one more replica always on.', plain: 'An alert history from Care: last month the machine running the triage endpoint failed at 3:10 am, and no patient message was sorted for 11 minutes. In the tiles, min replicas 1 means one copy always runs, max 4 is the most autoscaling may add, and the new rule is that losing any one machine must not stop sorting.',
      ask: 'What should you change?',
      nudge: 'Look at how many machines run at 3:10 am and what the new rule asks.',
      before: only([tiles(tile('Min replicas', '1'), tile('Max replicas', '4'), tile('Down at 3:10 am', '11 minutes', 'bad', '0'))]),
      options: [
        { id: 'min2', label: 'Set min replicas to 2 so the model runs on 2 machines', consequence: 'Both replicas answer, on separate machines. When one fails, the other keeps sorting while a replacement starts.', sim: only([tiles(tile('Down when one machine fails', '0 minutes', 'good', '0'), tile('Replicas always on', '2', 'good', '2 or fewer'))]) },
        { id: 'max', label: 'Raise max replicas from 4 to 8', consequence: 'More room for peaks that never come. At night there is still one machine, and when it fails nothing answers until a new one starts.', sim: only([tiles(tile('Down when one machine fails', '11 minutes', 'bad', '0'))]) },
        { id: 'bigger', label: 'Move the 1 replica to a machine with twice the memory and CPU', consequence: 'Faster, and still one machine. When it fails, sorting stops.', sim: only([tiles(tile('Down when one machine fails', '11 minutes', 'bad', '0'))]) },
        { id: 'alert', label: 'Add an alert that pages on call when the endpoint stops answering', consequence: 'On call hears within a minute, and sorting still stops until a replica starts again. The rule fails.', sim: only([tiles(tile('Down when one machine fails', '10 minutes', 'bad', '0'))]) },
      ],
      correct: 'min2', why: 'One replica is one machine, so one failure stops the endpoint until a new one starts. Google recommends at least 2 nodes for high availability; the second answers while the first is replaced. More headroom, a bigger machine or a faster alert all leave a single machine in the way. Autoscaling adds replicas for load, not for a failure.' },
    { id: 'scale-x-target', exam: true, from: 'speed', report: 'Tycho Bank\'s statement reader turns each page of a scanned PDF into an image and reads it with a small model. It runs on CPU replicas that autoscale from 2 to 10, adding a replica when CPU passes 60%. Page conversion needs a lot of memory and waits on disk, so CPU stays near 35% even when replicas are full. At month end requests triple, p95 climbs from 0.9 to 6 seconds, and the endpoint stays at 2 replicas. You need p95 under 2 seconds at month end, and each replica handles about 30 requests a minute well.', plain: 'Tobi explains that at month end Tycho Bank\'s statement reader, which turns scanned PDF pages into images and reads them, slows from under 1 second to 6 seconds at p95 while the endpoint stays on 2 replicas. By default autoscaling adds a replica when CPU passes 60%. In the table, CPU is how busy the processors are, and the replicas column shows the endpoint never grew.',
      ask: 'What should you change?',
      nudge: 'Look at what CPU does when replicas are full and what the autoscaler watches.',
      before: only([table('month end, statement reader', ['hour', 'requests a minute', 'CPU', 'replicas', 'p95'], [['08:00', '50', '34%', '2', '0.9 s'], ['10:00', '150', '37%', '2', '6.1 s']], { cellTones: { '1,3': 'bad', '1,4': 'bad' } })]),
      options: [
        { id: 'count', label: 'Scale on request count per replica', consequence: 'With the target at 30 requests a minute, at 150 the endpoint grows to 5 replicas within minutes. p95 holds at 1 second.', sim: only([tiles(tile('Replicas at 10:00', '5', 'good'), tile('p95', '1.0 s', 'good', 'under 2 s'))]) },
        { id: 'max', label: 'Raise the max replica count from 10 to 20', consequence: 'The ceiling rises and the endpoint still sits at 2: CPU never reaches the 60% target that would add a replica.', sim: only([tiles(tile('Replicas at 10:00', '2', 'bad'), tile('p95', '6.1 s', 'bad', 'under 2 s'))]) },
        { id: 'gpu', label: 'Move to GPU replicas so each page is read faster', consequence: 'The model step gets faster and the GPU idles; the time goes to page conversion. Still 2 replicas, p95 5.8 s, and the bill doubles.', sim: only([tiles(tile('p95', '5.8 s', 'bad', 'under 2 s'))]) },
        { id: 'cpu80', label: 'Raise the CPU target to 80% so each replica is used more fully', consequence: 'The autoscaler now waits for even busier CPUs that never come. Still 2 replicas at month end.', sim: only([tiles(tile('Replicas at 10:00', '2', 'bad'), tile('p95', '6.3 s', 'bad', 'under 2 s'))]) },
      ],
      correct: 'count', why: 'Autoscaling follows a metric, CPU at 60% by default. When the work is bound by memory and disk, CPU stays low while replicas are full, so it never scales. Scaling on request count per replica follows the real load. A higher ceiling or target changes nothing below the trigger, and a GPU speeds up the part that was not slow.' },
  ],
  clue: {
    question: 'What are we deciding? How the fraud endpoint is sized and connected.',
    scenario: 'Swipes run [[night]] and [[noon]]. The [[first]] must be fast too. Card numbers [[private]]. The model [[size]] and sits [[where]].',
    phrases: [
      { id: 'night', text: '40 a second at night', owner: null, either: true, why: 'Quiet nights could suggest shrinking to very few copies, which bears on the minimum. But the minimum is set by the first morning swipe, and night load mostly sets the bill.' },
      { id: 'noon', text: '900 a second at payday noon', owner: 'speed', why: 'The endpoint needs enough copies at the peak that no swipe waits in a queue.' },
      { id: 'first', text: 'first swipe of the morning (if no copy is running, it waits while one starts)', owner: 'speed', why: 'A swipe must not wait for a copy to start, so the minimum number of copies stays above 0.' },
      { id: 'private', text: 'never cross the public internet', owner: 'risk', why: 'Card numbers must stay off the internet, so the endpoint needs a private connection.' },
      { id: 'size', text: 'is 300 MB', owner: null, why: 'A 300 MB model fits any standard machine, so size does not change how the endpoint scales.' },
      { id: 'where', text: 'in 1 region, us-central1', owner: null, why: 'Where the endpoint sits does not change how many copies the noon peak needs.' },
    ],
    verdict: 'Autoscaling, min 3 max 20, behind a private endpoint.',
    one: { ask: 'Which ONE detail decides how many copies the fraud endpoint must grow to?', pick: 'noon', offer: ['noon', 'size', 'where'] },
  },
  practice: {
    question: 'What are we deciding? How the booking model\'s endpoint is sized and connected.',
    scenario: 'Tycho Care, the clinics, scores each new booking. Load climbs from [[quiet]] to [[peak]] when phone lines open. The [[early]] cannot wait for a copy to start. Patient details [[network]]. The model was [[trained]].',
    phrases: [
      { id: 'quiet', text: '5 requests a second overnight', owner: null, either: true, why: 'Read as background, night load mostly sets the bill. Read as a pointer, it shows load swings widely, which argues for autoscaling over a fixed size, so it is fair to count it either way.' },
      { id: 'peak', text: '300 a second at 8 am', owner: 'speed', why: 'Enough copies must run at the peak that no booking waits in a queue, which sets the maximum.' },
      { id: 'early', text: 'first booking of the day', owner: 'speed', why: 'A booking must not wait while a copy starts, so the minimum stays above 0.' },
      { id: 'network', text: 'must stay on a private network', owner: 'risk', why: 'Keeping patient details off the public internet calls for a private endpoint.' },
      { id: 'trained', text: 'trained in BigQuery ML', owner: null, why: 'Where the model was trained does not change how many copies serve it.' },
    ],
    verdict: 'Autoscaling with a minimum above 0 and a maximum for the 8 am peak, behind Private Service Connect.',
  },
};

// ---------- Level 7: serving hardware and smaller models ----------

const serveHardware: Idea = {
  id: 'serve-hardware',
  idea: 'Match serving hardware to the model: CPU for trees, GPU for big networks under heavy load, TPU for large transformers, and the device itself (a phone or a till) when there is no network. Make the model smaller first: quantize it (store numbers in 8 bits instead of 32), and distill it (train a small model to copy the big one) when it must shrink a lot.',
  nearMiss: 'Match serving hardware to the model: GPU for trees, CPU for big networks under heavy load, TPU for large transformers, and the device itself (a phone or a till) when there is no network. Make the model smaller first: quantize it (store numbers in 8 bits instead of 32), and distill it (train a small model to copy the big one) when it must shrink a lot.',
  nearMissWhy: 'Trees run fast on plain CPUs and gain little from a GPU; GPUs pay off for big networks under heavy load. This version swaps them.',
  runnerUp: 'Serve it on GPU replicas',
  facts: ['D7', 'D22', 'D23', 'D24', 'D25', 'D26', 'D6'],
  part: 'The 8 bit fraud network on CPU replicas',
  attempt: {
    setup: 'Mirae\'s deep network catches more fraud than the trees, but on CPU replicas it is too slow for checkout. Recall must stay at 85 in 100 or more. The serving bill must not grow.',
    ask: 'How do you make the fraud network fast enough?',
    nudge: 'Look at what must stay the same, what may change, and what the bill allows.',
    before: only([tiles(tile('Model size', '1.2 GB'), tile('p95', '160 ms', 'bad', 'under 100 ms'), tile('Caught of 100', '87', 'good', '85 or more'), tile('Bill', '$700 a month'))]),
    options: [
      { id: 'gpu', label: 'Serve it on GPU replicas',
        consequence: 'p95 drops to 35 ms. Each replica now costs 4 times as much, and at 3 am the GPUs sit 3% busy.',
        sim: only([tiles(tile('p95', '35 ms', 'good', 'under 100 ms'), tile('Caught of 100', '87', 'good'), tile('Bill', '$2,800 a month', 'bad'))]) },
      { id: 'distill', label: 'Distill it: train a small student model to copy the network\'s answers',
        consequence: '3 weeks of training and evaluation. The student answers in 20 ms but catches 84, no better than the trees it was meant to beat.',
        sim: only([tiles(tile('p95', '20 ms', 'good'), tile('Caught of 100', '84', 'bad', '85 or more'), tile('Weeks', '3', 'warn'))]) },
      { id: 'quantize', label: 'Quantize it: store the weights in 8 bits instead of 32, on the same CPU replicas',
        consequence: 'The model is a quarter the size and p95 falls to 72 ms. On the same test set swipes it catches 86, one fewer. The bill does not move.',
        sim: only([tiles(tile('Model size', '0.3 GB', 'good'), tile('p95', '72 ms', 'good', 'under 100 ms'), tile('Caught of 100', '86', 'good', '85 or more'), tile('Bill', '$700 a month', 'good'))]) },
    ],
    play: { kind: 'slider', prompt: 'Drag how many bits each weight is stored in, on the same CPU replicas.', label: 'Bits per weight', start: 0, stops: [
      { value: '32 (today)', readout: [{ label: 'Model size', value: '1.2 GB' }, { label: 'p95 on the CPU replicas', value: '160 ms' }] },
      { value: '8', option: 'quantize', readout: [{ label: 'Model size', value: '0.3 GB' }, { label: 'p95 on the CPU replicas', value: '72 ms' }] },
    ] },
    correct: 'quantize',
    runnerUp: 'gpu',
    why: 'Quantization keeps the model and shrinks its numbers: a small, measured loss for a big cut in size and time, on hardware already paid for. GPUs also meet 100 ms, at 4 times the bill. Distillation trains a new model, for when the first is far too big.',
  },
  incidents: [
    { id: 'hw-cpu', from: 'cost', report: 'Tycho Bank\'s fraud model is a set of trees that serves on GPU replicas, and the GPUs cost $1,900 a month. Last week\'s load test ran the same model on GPU and on CPU at payday noon. You need the GPU line gone without slowing checkout.', plain: 'Oskar noticed the fraud trees serve on GPU replicas, special chips that speed up large calculations, at $1,900 a month, and he wants that line gone without slowing checkout. The table shows last week\'s load test of the same model on GPU and on CPU, the ordinary processor, with how busy each was at payday noon and the slowest 1 in 20 answer.',
      ask: 'What should you do?',
      nudge: 'Look at how busy each chip was in the load test and how the 2 compare on speed.',
      before: only([table('load test, the same trees, payday noon', ['run on', 'busy', 'p95'], [['GPU', '4%', '22 ms'], ['CPU', '41%', '22 ms']])]),
      options: [
        { id: 'gpu', label: 'Keep the GPUs and lower the replica count', consequence: 'Fewer GPUs, each still billed for a chip that idles. The line stays.', sim: only([bill('GPU bill', '$1,900 a month', 'bad')]) },
        { id: 'cpu', label: 'Move the trees to CPU replicas', consequence: 'Trees are branch lookups, not big matrix math. p95 22 ms, GPU bill $0.', sim: only([tiles(tile('p95', '22 ms', 'good'), tile('GPU bill', '$0', 'good'))]) },
        { id: 'quantize', label: 'Quantize the trees', consequence: 'Nothing to gain: the trees are already small and fast. The GPUs still bill.', sim: only([bill('GPU bill', '$1,900 a month', 'bad')]) },
      ],
      correct: 'cpu', why: 'GPUs speed up large matrix math. Tree models serve fast on CPUs; Google does not recommend GPUs for AutoML tabular models either.' },
    { id: 'hw-gpu', from: 'ops', report: 'Tycho Care\'s prescription photo model, care-rx-photo, is a deep image network that handles 300 photos a second. On CPU replicas it runs at 100% busy, and p95 is 1.6 seconds. You need answers within the 300 ms pharmacists can wait.', plain: 'An alert from Care: the prescription photo model, a deep image network, handles 300 photos a second. On the current CPU replicas, the ordinary processors, it runs at 100% busy and the slowest 1 in 20 answers take 1.6 seconds, while pharmacists can wait only 300 ms.',
      ask: 'What should you do?',
      nudge: 'Look at how heavy the work for each photo is, and how many photos arrive every second.',
      before: only([lat(900, 1_600, 'bad', 'under 300 ms')]),
      options: [
        { id: 'cpu', label: 'Run twice as many CPU replicas', consequence: 'The queue shortens. Each photo still takes 900 ms on a CPU.', sim: only([lat(900, 1_100, 'bad', 'under 300 ms')]) },
        { id: 'gpu', label: 'Move the model to GPU replicas', consequence: 'The image network\'s matrix math runs in parallel. p95 90 ms at 300 photos a second.', sim: only([lat(40, 90, 'good', 'under 300 ms')]) },
        { id: 'quantize', label: 'Quantize it to 8 bits on the same CPU replicas', consequence: 'A quarter the size. Each photo now takes 420 ms on a CPU, so p95 is 700 ms against 300.', sim: only([lat(420, 700, 'bad', 'under 300 ms')]) },
      ],
      correct: 'gpu', why: 'A deep image network under steady load is the case for GPUs: each answer is heavy matrix math that a GPU runs in parallel.' },
    { id: 'hw-tpu', from: 'cost', report: 'Tycho Play\'s in game chat runs a large open language model for 50,000 players, all day. The GPU line is the biggest on Play\'s bill. Play load tested each option on a copy of a week of its own chat traffic. You want the lowest cost per reply for this steady, all day load.', plain: 'Oskar notes that Play\'s in game chat runs a large language model, a model that writes text replies, for 50,000 players all day, and the GPU line is the biggest on Play\'s bill. Play tested each option on a copy of a week of its own chat traffic, and a transformer is the design of network such models use.',
      ask: 'What should you serve the language model on?',
      nudge: 'Look at the load test Play ran on its own traffic.',
      before: only([tiles(tile('Model', 'large transformer'), tile('Players', '50,000'), tile('Busy', 'all day'))]),
      options: [
        { id: 'cpu', label: 'Serve it on CPU replicas, the cheapest per hour', consequence: 'A large transformer on CPUs answers in seconds per reply.', sim: only([lat(3_800, 6_500, 'bad', 'under 1,000 ms')]) },
        { id: 'tpu', label: 'Serve it on Cloud TPUs', consequence: 'In Play\'s load test the TPUs, busy all day with transformer math, served the same chat for less per reply than the GPUs. That is this model under this load; a spiky or small model could come out the other way.', sim: only([tiles(tile('Cost per reply, load test', 'lower than GPU', 'good'), tile('Load', 'steady, all day'))]) },
        { id: 'gpu', label: 'Keep the same GPUs and autoscale to trim idle hours', consequence: 'Busy all day, so there are no idle hours to trim: the cost per reply stays where it was.', sim: only([tiles(tile('Cost per reply, load test', 'as before', 'bad'), tile('Idle hours trimmed', '0'))]) },
      ],
      correct: 'tpu', why: 'TPUs are built for big matrix math, and Google describes TPU v6e as optimized for training and serving transformer models. Whether that beats GPUs depends on the model and the load, so test it: here a load test on steady, heavy chat traffic showed it.' },
    { id: 'hw-edge', from: 'job', report: 'Tycho Freight wants vans on rural routes to read parcel labels with a model. Those routes have no signal for an hour at a time, about 60 scans. You need every label read at the stop, even with no signal.', plain: 'The team asked for Freight\'s vans on rural routes to read parcel labels even with no signal, meaning no mobile connection, for an hour at a time. The tiles show that hour holds about 60 scans.',
      ask: 'Where should the label model run?',
      nudge: 'Look at what the van has during that hour, and what each choice needs to work.',
      before: only([tiles(tile('Signal', 'none for 1 hour', 'bad'), tile('Scans in that hour', '60'))]),
      options: [
        { id: 'edge', label: 'Run it on the scanner, exported as a small TF Lite model', consequence: 'The model runs on the device. Scans work with no signal and sync later.', sim: only([tiles(tile('Scans with no signal', '60 of 60', 'good'))]) },
        { id: 'gpu', label: 'Serve it from a fast GPU endpoint in the cloud', consequence: 'Fast, when it can be reached. For an hour it cannot.', sim: only([tiles(tile('Scans with no signal', '0 of 60', 'bad'))]) },
        { id: 'queue', label: 'Queue scans on the scanner and send them when signal returns', consequence: 'Every scan is read, up to an hour late, after the van has left the stop with a misread label.', sim: only([tiles(tile('Scans read at the stop', '0 of 60', 'bad'))]) },
      ],
      correct: 'edge', why: 'No network means no endpoint. An edge model, such as a TF Lite export, runs on the device itself.' },
    { id: 'hw-distill', from: 'speed', report: 'Tycho Market wants its support model inside the phone app itself. Quantized to 8 bits, the model is still 2.1 GB. You need a model inside the app\'s 200 MB limit that still gives support answers.', plain: 'Tobi explains that Market wants its support model, which answers customers\' questions, inside the phone app itself. Even quantized, with its numbers stored in 8 bits instead of 32, it is 2.1 GB, and the app may use only 200 MB.',
      ask: 'How should you fit the model on the phone?',
      nudge: 'Look at how big the model is next to what the app may hold.',
      before: only([tiles(tile('Model, 8 bit', '2.1 GB', 'bad', 'under 200 MB'), tile('App limit', '200 MB'))]),
      options: [
        { id: 'quantize', label: 'Quantize harder, to 4 bits', consequence: 'Half the size, 1 GB. Still 5 times the limit, and answers get worse.', sim: only([bill('Model, 4 bit', '1 GB', 'bad', 'under 200 MB')]) },
        { id: 'online', label: 'Keep the model on an endpoint the app calls over the network', consequence: 'Nothing to fit, and the model is not inside the app: with no signal, support answers stop.', sim: only([bill('Answers with no signal', '0', 'bad')]) },
        { id: 'distill', label: 'Distill a small student model from it', consequence: 'The student is 150 MB and handles the narrow task the app needs.', sim: only([tiles(tile('Student model', '150 MB', 'good', 'under 200 MB'), tile('Task', 'support answers only'))]) },
      ],
      correct: 'distill', why: 'Quantization is the first move, but it shrinks a model a few times at most. To shrink it 10 times for one narrow task, distill a smaller student from it.' },
    { id: 'hw-two', from: 'job', report: 'Tycho Freight wants its damage photo model on the van scanners. Rural routes lose signal for an hour at a time, about 60 scans. The model is 1.8 GB, and the scanner app may use 100 MB. You need every scan checked with no signal, while damage caught falls by 3 in 100 at most.', plain: 'The team asked to run Freight\'s damage photo model on the van scanners, where signal drops for about an hour and 60 scans at a time. The model is 1.8 GB while the scanner app may use 100 MB, and damage caught may fall by 3 in 100 at most.',
      ask: 'Which 2 actions should you take?',
      nudge: 'Look at the size limit and the dead hour separately, since each may need its own step.',
      before: only([tiles(tile('Model', '1.8 GB'), tile('Scanner app limit', '100 MB'), tile('Scans in a dead hour', '60'))]),
      options: [
        { id: 'distill', label: 'Distill a small student model for the damage task', consequence: 'The student is 80 MB and catches 2 fewer in 100. Served from the cloud, it checks 0 of the 60 scans in a dead hour.', sim: only([bill('Scans checked with no signal', '0 of 60', 'bad')]) },
        { id: 'edge', label: 'Export the model to run on the scanners themselves', consequence: 'On the scanner it needs no signal, but at 1.8 GB it is 18 times the app limit. It cannot ship.', sim: only([bill('Model on the scanner', '1.8 GB', 'bad', 'under 100 MB')]) },
        { id: 'quantize', label: 'Quantize the weights from 32 bits to 8', consequence: 'A quarter the size, 450 MB: still 4 times the app limit, and still served from the cloud.', sim: only([bill('Model, 8 bit', '450 MB', 'bad', 'under 100 MB')]) },
        { id: 'gpu', label: 'Serve it from a GPU endpoint in the cloud, for speed', consequence: 'Fast when the van has signal. In a dead hour, 0 of 60 scans are checked.', sim: only([bill('Scans checked with no signal', '0 of 60', 'bad')]) },
      ],
      correct: 'distill', also: 'edge', why: '2 limits, 2 steps. No signal means the model runs on the scanner itself, as an edge model. 1.8 GB down to 100 MB is too big a cut for quantization, which shrinks a model a few times at most, so distill a small student and export that.' },
    { id: 'hw-x-bank', exam: true, from: 'speed', report: 'Tycho Bank\'s cheque reader is a deep image network on CPU replicas. Between 9 and 5 the branches send about 200 cheque images a second; overnight almost nothing comes in. Today p95 is 1.4 seconds. The reader catches 98 misread amounts in 100, and model risk will not accept fewer. You need p95 under the teller screen\'s 300 ms, with a higher bill in business hours only, not all night.', plain: 'Tobi reports that Tycho Bank\'s reader, a deep image network that reads amounts from images of paper checks, takes 1.4 seconds at p95 when about 200 images a second arrive between 9 and 5, while the teller screen waits at most 300 ms. Model risk requires at least 98 misread amounts caught in 100, and Oskar accepts a higher bill in business hours only if it does not run all night.',
      ask: 'What should you do?',
      nudge: 'Look at how the work arrives across the day and what the screen allows per image.',
      before: only([lat(800, 1_400, 'bad', 'under 300 ms'), tiles(tile('Misread amounts caught', '98 in 100', 'good', '98 or more'), tile('CPU busy, 2 pm', '100%', 'bad'))]),
      options: [
        { id: 'gpu', label: 'Use GPU replicas that autoscale down to 1 overnight', consequence: 'The network\'s matrix math runs in parallel: p95 70 ms at 2 pm, 98 caught in 100, and 1 replica overnight.', sim: only([lat(30, 70, 'good', 'under 300 ms')]) },
        { id: 'quantize', label: 'Quantize the network to 8 bits on the same CPU replicas', consequence: 'A quarter the size and twice as fast, still 98 caught in 100: p95 650 ms, over 300.', sim: only([lat(380, 650, 'bad', 'under 300 ms')]) },
        { id: 'cpu', label: 'Run 3 times as many CPU replicas, on the same machine type', consequence: 'The queue shortens, but each image still takes 800 ms on a CPU. p95 950 ms.', sim: only([lat(800, 950, 'bad', 'under 300 ms')]) },
        { id: 'gpufixed', label: 'Keep the same 4 GPU replicas running around the clock', consequence: 'p95 70 ms at 2 pm, and 4 GPU replicas bill all night for almost no cheques. Oskar\'s line fails.', sim: only([bill('GPU replicas at 3 am', '4', 'bad', '1')]) },
      ],
      correct: 'gpu', why: 'A deep image network under steady daytime load is the case for GPUs, and autoscaling keeps the night cheap; the same GPUs fixed all night pay for nothing. Quantizing about halves the time, and the screen needs it cut by nearly 5. More CPUs shorten the queue, not each image. The 98 in 100 rules out nothing that keeps the network as it is.' },
    { id: 'hw-x-market', exam: true, from: 'cost', report: 'Tycho Market\'s review classifier is a 400 MB transformer network on CPU replicas, trained on 8 GPUs. The seller page waits 120 ms, and today p95 is 180 ms. On test set reviews it is right 91 times in 100, and the trust team accepts no more than one point less. You need the classifier under 120 ms within a week, without growing the serving bill.', plain: 'Oskar\'s rule is that the serving bill for Market\'s review classifier, a model that labels each seller review, cannot grow, while its slowest 1 in 20 answers take 180 ms against the 120 ms the seller page waits. The trust team, which guards review quality, accepts at most one point less than the 91 right in 100 it gets on the test set.',
      ask: 'Which approach should you use?',
      nudge: 'Look at how much speed is needed, how much accuracy may be lost, and what Oskar allows the bill to do.',
      before: only([lat(90, 180, 'bad', 'under 120 ms'), tiles(tile('Right on the test set', '91 in 100', 'good', '90 or more'), tile('Bill', '$900 a month'))]),
      options: [
        { id: 'quantize', label: 'Quantize the weights to 8 bits and keep the CPU replicas', consequence: 'A quarter of the memory, p95 95 ms, right 90.6 times in 100 on the same reviews. Same replicas, same bill, shipped Wednesday.', sim: only([lat(50, 95, 'good', 'under 120 ms'), bill('Bill', '$900 a month', 'good')]) },
        { id: 'gpu', label: 'Move the classifier to GPU replicas, one NVIDIA L4 each', consequence: 'p95 30 ms with no loss, at 4 times the bill. Oskar\'s line fails.', sim: only([bill('Bill', '$3,600 a month', 'bad', '$900 or less')]) },
        { id: 'distill', label: 'Distill a 6 layer student model from it', consequence: 'The student answers in 25 ms and is right 90.4 times in 100, after 3 weeks of training and evaluation: 2 weeks late.', sim: only([tiles(tile('Right on the test set', '90.4 in 100', 'good', '90 or more'), tile('Weeks', '3', 'bad', '1'))]) },
        { id: 'quantize4', label: 'Quantize the weights to 4 bits and keep the CPU replicas', consequence: 'An eighth of the memory and p95 70 ms, shipped Wednesday, and right 88.7 times in 100 on the same reviews: more than a point down. The trust team\'s line fails.', sim: only([lat(40, 70, 'good', 'under 120 ms'), bill('Right on the test set', '88.7 in 100', 'bad', '90 or more')]) },
      ],
      correct: 'quantize', why: 'Quantization keeps the model and stores its weights in fewer bits: at 8 bits, a small, measured loss for a large cut in size and time, on the replicas already paid for. 4 bits cuts deeper and loses more than the trust team allows. GPUs meet the time at 4 times the bill, and distillation trains a new model that takes weeks. The training GPUs decide nothing.' },
  ],
  clue: {
    question: 'What are we deciding? How to make the fraud network fast enough.',
    scenario: 'The fraud network takes 160 ms on CPU replicas. Checkout waits [[ms]]. Recall may fall [[recall]]. Oskar says the bill [[bill]]. It was [[trained]], is [[tf]] and has [[layers]].',
    phrases: [
      { id: 'ms', text: '100 ms', owner: 'speed', why: 'The answer must drop from 160 ms to 100 ms, so the fix has to make the model clearly faster.' },
      { id: 'recall', text: 'from today\'s 87 to no lower than 85 caught in 100', owner: 'quality', why: 'Losing only a little rules out distillation, which loses more. Quantizing to 8 bits usually loses little.' },
      { id: 'bill', text: 'cannot grow', owner: 'cost', why: 'A bill that cannot grow rules out paying for GPU replicas.' },
      { id: 'trained', text: 'trained on GPUs', owner: null, either: true, why: 'A network trained on GPUs might seem to belong on GPUs when serving. But training hardware does not decide serving hardware, and the bill rules GPUs out here.' },
      { id: 'layers', text: '12 layers', owner: null, why: 'Depth alone does not say how to make the model faster.' },
      { id: 'tf', text: 'written in TensorFlow', owner: null, why: 'CPUs and GPUs both run TensorFlow, so the library does not decide what serves it.' },
    ],
    verdict: 'Quantize to 8 bits and keep the CPU replicas.',
    one: {
      ask: 'Which ONE detail rules out moving the network to GPU replicas?', pick: 'bill', offer: ['bill', 'layers', 'tf'],
      flips: [{ ask: 'What if the bill could double, but the network had to answer in 40 ms?', options: ['Quantize to 8 bits on the same CPU replicas', 'Serve it on GPU replicas', 'Distill it into a small student model'], right: 1, why: '8 bits reaches 72 ms, not 40. A student answers in 20 ms but catches 84, below 85. GPU replicas answer in 35 ms, and a bigger bill is now allowed.' }],
    },
  },
  practice: {
    question: 'What are we deciding? How to make the search ranking network fast enough.',
    scenario: 'Tycho Market, the online shop, ranks search results with a network that takes 250 ms on CPU replicas. The page waits [[limit]]. Click quality may drop [[drop]]. The serving budget [[flat]]. The network [[made]] and [[lang]].',
    phrases: [
      { id: 'limit', text: '150 ms', owner: 'speed', why: 'The answer must drop from 250 ms to 150 ms, so the model has to get clearly faster.' },
      { id: 'drop', text: 'by half a point at most', owner: 'quality', why: 'A tiny allowed loss rules out distilling into a new small model, which usually loses more. Quantizing to 8 bits usually loses little.' },
      { id: 'flat', text: 'stays as it is', owner: 'cost', why: 'A budget that stays flat rules out paying for GPU replicas.' },
      { id: 'made', text: 'was built in TensorFlow', owner: null, why: 'The framework does not decide the hardware, and TensorFlow models can be quantized too.' },
      { id: 'lang', text: 'reads product titles in 4 languages', owner: null, why: 'The languages it reads do not change how to make it faster.' },
    ],
    verdict: 'Quantize to 8 bits and keep the CPU replicas.',
  },
};

// ---------- Launch: Tycho Bank's fraud check at checkout, from blank ----------

// Game prices: monthly, scaled for Tycho Bank. Real prices depend on volume and region.
const MODE_NAME: Record<string, string> = { public: 'Public endpoint', batch: 'Nightly batch', psc: 'Private endpoint', cloudrun: 'Cloud Run server' };

// Frauds a month: 1.2 million swipes a day, 1 in 1,000 fraud. Each one missed costs Tycho Bank $400, so a design's expected loss is its misses.
const FRAUDS = 36000, FRAUD_COST = 400;
const fraudLoss = (caught: number) => Math.round(((100 - caught) / 100) * FRAUDS * FRAUD_COST);
const price = (k: string, id: string) => launch.columns.find(c => c.key === k)!.options.find(o => o.id === id)!.cost;
// Money hints: every figure comes from the option prices and the loss above, so a hint cannot drift from the bill.
const shadowTip = () => `A shadow runs a second model on every swipe for 2 weeks. A 5% canary meets Yara's rule for ${usd(price('roll', 'shadow') - price('roll', 'canary'))} less.`;
const treesTip = () => `Boosted trees save ${usd(price('model', 'dnnq') - price('model', 'trees'))} a month and catch 2 fewer frauds in 100 than the 8 bit network: ${(FRAUDS / 50).toLocaleString('en-US')} more frauds a month at $400 each, ${usd(fraudLoss(84) - fraudLoss(86))}.`;

const launch: LaunchSpec = {
  brief: 'Tycho Bank\'s checkout sends each card swipe to the fraud model and waits at most 100 ms for an answer. Swipes run 40 a second at night and 900 a second at payday noon, about 1.2 million a day. About 1 swipe in 1,000 is fraud: 36,000 frauds a month, and each one the model misses costs Tycho Bank $400. The model needs each card\'s last 10 minutes and 30 days of spending, which sit in BigQuery feature tables. Card systems run on Tycho\'s own network, and card numbers may not cross the public internet. A new version may reach no more than 5% of customers before it is trusted.',
  checks: {
    job: 'Asked: score each swipe at checkout, before the payment goes through.',
    quality: 'At least 80 of every 100 frauds caught on the test set, at 1 false positive in 200. Where did that number come from?',
    speed: 'p95 under 100 ms at payday noon, and the first swipe of the morning too.',
    cost: 'Under $2,500 a month. A fraud costs Tycho Bank $400 on average.',
    risk: 'Does a card number ever cross the internet? If a new version is wrong, how many customers meet it?',
  },
  budget: 2500,
  // Option order is fixed so the canvas does not jump, and set so no position is a winning habit.
  columns: [
    { key: 'mode', node: 'net', title: 'How checkout reaches the model', options: [
      { id: 'public', name: 'Agent Platform endpoint, dedicated public', short: 'Public endpoint', desc: 'Online endpoint reached over the internet, on its own networking plane.', cost: 420, managed: 2, care: 1 },
      { id: 'batch', name: 'Nightly batch job, scores in a table', short: 'Nightly batch', desc: 'Scores every card at 2 am. Checkout reads the card\'s score.', cost: 60, managed: 1, care: 0 },
      { id: 'psc', name: 'Agent Platform endpoint, Private Service Connect', short: 'Private endpoint', desc: 'Online endpoint on an internal IP inside Tycho\'s network.', cost: 460, managed: 2, care: 3 },
      { id: 'cloudrun', name: 'Custom server on Cloud Run, public URL', short: 'Cloud Run', desc: 'Your container, run on request, reached at a public address.', cost: 300, managed: 3, care: 1 } ] },
    { key: 'feat', title: 'Card history at prediction time', options: [
      { id: 'bq', name: 'Query BigQuery on each swipe', short: 'BigQuery query', desc: 'The same tables training used, one query per swipe.', cost: 150, managed: 1, care: 1 },
      { id: 'fs', name: 'Agent Platform Feature Store, online serving', short: 'Feature Store', desc: 'The same BigQuery tables, synced and served by card ID.', cost: 380, managed: 3, care: 2 },
      { id: 'req', name: 'Only what the swipe carries', short: 'Swipe only', desc: 'Amount, merchant, place. No card history.', cost: 0, managed: 1, care: 0 } ] },
    { key: 'model', title: 'Model and serving hardware', options: [
      { id: 'dnngpu', name: 'Deep network on GPU replicas', short: 'Deep net, GPU', desc: 'Catches 87 in 100 on the test set.', cost: 1400, managed: 2, care: 2 },
      { id: 'trees', name: 'Boosted trees on CPU replicas', short: 'Trees, CPU', desc: 'Catches 84 in 100 on the test set.', cost: 200, managed: 1, care: 1 },
      { id: 'dnnq', name: 'Deep network quantized to 8 bits, CPU replicas', short: 'Deep net 8 bit, CPU', desc: 'Catches 86 in 100 on the test set.', cost: 350, managed: 1, care: 2 } ] },
    { key: 'scale', title: 'Replicas', options: [
      { id: 'auto', name: 'Autoscaling, min 2, max 20', short: 'Autoscale 2 to 20', desc: 'Adds replicas past 60% CPU, removes them after.', cost: 700, managed: 3, care: 2 },
      { id: 'zero', name: 'Autoscaling, min 0, max 20', short: 'Scale to zero', desc: 'A Preview setting. No replicas when idle. The first request waits for one to start.', cost: 150, managed: 2, care: 0 },
      { id: 'small', name: 'Autoscaling, min 2, max 4', short: 'Autoscale 2 to 4', desc: 'Enough for the night and an ordinary lunch.', cost: 300, managed: 1, care: 1 },
      { id: 'fixed', name: '20 replicas, always on', short: '20 always on', desc: 'Ready for payday noon all day and all night.', cost: 2600, managed: 1, care: 3 } ] },
    { key: 'roll', title: 'How a new version goes live', options: [
      { id: 'shadow', name: 'Shadow for 2 weeks, then switch', short: 'Shadow', desc: 'The new version gets a copy of every swipe; its answers are logged, not used. 2 models serve every swipe.', cost: 600, managed: 2, care: 3 },
      { id: 'swap', name: 'Replace the old version at once', short: 'All at once', desc: 'Deploy and send it 100%.', cost: 0, managed: 1, care: 0 },
      { id: 'canary', name: 'Canary: 5% for a day, then 100', short: 'Canary 5%', desc: 'Traffic split on the same endpoint.', cost: 50, managed: 3, care: 2 },
      { id: 'ab', name: 'A/B test: 50/50 for 2 weeks', short: 'A/B 50/50', desc: 'Traffic split on the same endpoint, evenly.', cost: 80, managed: 2, care: 1 } ] },
  ],
  unused(p: Picks) {
    return p.mode === 'batch' ? ['scale'] : [];
  },
  judge(p: Picks): Verdict {
    const off = new Set(launch.unused(p));
    const cost = (k: string) => (off.has(k) ? 0 : launch.columns.find(c => c.key === k)!.options.find(o => o.id === p[k])?.cost ?? 0);
    const bill = launch.columns.reduce((s, c) => s + cost(c.key), 0);
    const batch = p.mode === 'batch';
    const job: Mark = batch
      ? { ok: false, why: 'Scores are made at 2 am. The 3:14 pm swipe reads a score made before it existed.' }
      : { ok: true, why: 'Each swipe is scored as it happens, before the payment goes through.' };
    const caught = batch ? 31 : p.feat === 'req' ? 55 : p.model === 'trees' ? 84 : p.model === 'dnnq' ? 86 : 87;
    const quality: Mark = batch
      ? { ok: false, why: 'Caught 31 of 100: a 2 am score never sees the swipe.' }
      : p.feat === 'req'
        ? { ok: false, why: 'Caught 55 of 100. Without the card\'s last 10 minutes the model misses the rapid small swipes.' }
        : { ok: true, why: `Caught ${caught} of 100 on the test set, at 1 false positive in 208.` };
    const base = p.model === 'trees' ? 22 : p.model === 'dnnq' ? 70 : 35;
    const p95 = base + (p.feat === 'fs' ? 6 : p.feat === 'bq' ? 1400 : 0) + (p.mode === 'cloudrun' ? 8 : p.mode === 'public' ? 4 : 0);
    let speed: Mark;
    let lane = 'fast';
    if (batch) { speed = { ok: false, why: 'No answer at checkout at all: the score was made last night.' }; lane = 'none'; }
    else if (p.feat === 'bq') { speed = { ok: false, why: `A BigQuery query per swipe: p95 ${p95.toLocaleString('en-US')} ms. Checkout gave up at 100.` }; lane = 'slow'; }
    else if (p.scale === 'zero') { speed = { ok: false, why: 'Scale to zero: at 6:02 the first swipes got "not ready" for 40 seconds while a replica started.' }; lane = 'slow'; }
    else if (p.scale === 'small') { speed = { ok: false, why: '4 replicas fill at payday noon. p95 640 ms from 11:55 to 12:20.' }; lane = 'slow'; }
    else speed = { ok: true, why: `p95 ${p95} ms at payday noon, and the 6 am swipe answered warm.` };
    const net = p.mode === 'public' || p.mode === 'cloudrun';
    const rollRisk: Record<string, string> = {
      swap: 'All at once: every customer meets a new version the day it ships.',
      ab: 'A 50/50 split shows half of all customers an untrusted version for 2 weeks.',
      canary: '5% for a day, then 100.',
      shadow: 'No customer meets a new version until 2 weeks of its answers are compared.',
    };
    const risk: Mark = net
      ? { ok: false, why: `${MODE_NAME[p.mode!]} is reached over the internet, so card numbers cross it.` }
      : p.roll === 'swap' || p.roll === 'ab'
        ? { ok: false, why: rollRisk[p.roll] }
        : { ok: true, why: `${batch ? 'Scores stay inside Tycho.' : 'Card numbers stay on an internal address.'} ${rollRisk[p.roll!]}` };
    return { bill, marks: { job, quality, speed, risk }, lane, loss: fraudLoss(caught) };
  },
  lossWhat: 'missed frauds, at $400 each',
  // With no model every fraud goes through.
  baseline: { label: 'with no model', loss: fraudLoss(0) },
  kicker: 'Model 4 of 6 · Tycho Bank',
  twist: 'payday noon is 22 times the night',
  diagramLabel: "Tycho Bank's fraud check at checkout. Dashed parts are not built yet.",
  sim(p: Picks, v: Verdict | null): Sim {
    const off = new Set(launch.unused(p));
    const opt = (k: string) => (off.has(k) ? undefined : launch.columns.find(c => c.key === k)!.options.find(o => o.id === p[k]));
    const tone = (o: 'job' | 'quality' | 'speed' | 'risk'): Tone | undefined => (v ? (v.marks[o]?.ok ? 'good' : 'bad') : undefined);
    const m = opt('mode'), f = opt('feat'), mo = opt('model'), s = opt('scale'), r = opt('roll');
    // Each part is tinted by the check it decides: a per swipe query fails speed, not the replicas.
    const slowFeat = !!v && p.feat === 'bq' && !v.marks.speed?.ok;
    const featTone: Tone | undefined = v ? (slowFeat || !v.marks.quality?.ok ? 'bad' : 'good') : undefined;
    const scaleTone: Tone | undefined = v ? (!v.marks.speed?.ok && !slowFeat && p.mode !== 'batch' ? 'bad' : 'good') : undefined;
    // How checkout reaches the model decides the job (a nightly batch misses it) and the network half of Yara's check;
    // the rollout decides the other half. Every model choice passes, so the model is green on any verdict.
    const netTone: Tone | undefined = v ? (p.mode === 'batch' || p.mode === 'public' || p.mode === 'cloudrun' ? 'bad' : 'good') : undefined;
    const rollTone: Tone | undefined = v ? (p.roll === 'swap' || p.roll === 'ab' ? 'bad' : 'good') : undefined;
    const modelTone: Tone | undefined = v ? 'good' : undefined;
    const nodes = [
      n('pos', 'Checkout', '40 to 900 swipes a second'),
      n('net', m?.short ?? 'How checkout reaches it', m ? `$${m.cost.toLocaleString('en-US')} a month` : 'not built', netTone, !m),
      n('feat', f?.short ?? 'Card history', f ? `$${f.cost.toLocaleString('en-US')} a month` : 'not built', featTone, !f),
      n('model', mo?.short ?? 'Model', mo ? `$${mo.cost.toLocaleString('en-US')} a month` : 'not built', modelTone, !mo),
      off.has('scale') ? n('scale', 'No replicas', 'batch job', 'idle') : n('scale', s?.short ?? 'Replicas', s ? `$${s.cost.toLocaleString('en-US')} a month` : 'not built', scaleTone, !s),
      n('roll', r?.short ?? 'New versions', r ? `$${r.cost.toLocaleString('en-US')} a month` : 'not built', rollTone, !r),
    ];
    const flow = v ? 2 : 0;
    const art = v ? [
      tiles(tile('Caught of 100', String(v.marks.quality?.ok ? (p.model === 'trees' ? 84 : p.model === 'dnnq' ? 86 : 87) : p.mode === 'batch' ? 31 : 55), tone('quality'), '80 or more'),
        tile('Answer in time', v.marks.speed?.ok ? 'yes' : 'no', tone('speed'), 'under 100 ms'),
        tile('Bill', `$${v.bill.toLocaleString('en-US')} a month`, !works(v) ? 'idle' : v.bill <= launch.budget ? 'good' : 'bad', '$2,500 or less')),
    ] : undefined;
    return {
      nodes,
      edges: [
        e('pos', 'net', flow, tone('job') ?? 'idle'),
        e('net', 'model', flow, tone('speed') ?? 'idle'),
        e('feat', 'model', flow, featTone ?? 'idle'),
        e('scale', 'model', flow, scaleTone ?? 'idle'),
        e('roll', 'model', flow, rollTone ?? 'idle', 'new version'),
      ],
      log: v ? (v.marks.job?.ok && v.marks.speed?.ok ? 'Every swipe scored at checkout, payday noon included.' : 'Some swipes go through unscored.') : undefined,
      art,
    };
  },
  laneAxis: 'whether checkout gets its answer in time',
  lanes: [
    { id: 'fast', label: 'Inside 100 ms', test: v => v.lane === 'fast' },
    { id: 'slow', label: 'Late or dropped at checkout', test: v => v.lane === 'slow' },
    { id: 'none', label: 'No answer at checkout', test: v => v.lane === 'none' },
  ],
  outcome: v => (v.marks.job?.ok && v.marks.speed?.ok && v.marks.quality?.ok ? 'Fraud is caught at checkout, inside 100 ms.' : 'Some fraud gets through checkout.'),
  share: {
    headline: ['I launched card fraud checks', 'that answer in 100 ms'],
    sub: ['900 swipes a second at noon,', 'each new version shown to 5% first.'],
    parts: ['Agent Platform endpoint', 'Feature Store', 'Private Service Connect'],
    post: 'I launched a card fraud model in a study game about machine learning: 900 swipes a second at noon, every answer inside 100 milliseconds, each new version shown to 5% of customers first.',
  },
  cheapHint(p) {
    const tips: string[] = [];
    if (p.roll === 'shadow') tips.push(shadowTip());
    if (p.model === 'trees') tips.push(treesTip());
    return tips.length ? tips.join(' ') : null;
  },
};

// ---------- Peaks: each level ends with the part it built under load ----------

const peaks: Record<string, Level['peak']> = {
  'serve-1': {
    by: 'speed', title: 'Monday lunch test',
    text: 'Monday lunch test: last week\'s 400 swipes a second, replayed against the endpoint, each sent with its own amount and place. Typical answer 38 ms, slowest 1 in 20 at 61. Checkout would never wait.',
    sim: sim([n('pos', 'Checkout', '400 swipes a second'), n('ep', 'Online endpoint', 'fraud model', 'good'), n('ans', 'Answer', 'fraud or not', 'good')],
      [e('pos', 'ep', 4, 'good'), e('ep', 'ans', 4, 'good')], undefined, [wait(38, 61, 'good')]),
  },
  'serve-2': {
    by: 'ops', title: 'Tuesday, 10:12',
    text: 'The prebuilt container passes its health check, loads model.bst and takes traffic. No server code, no Dockerfile, 3 days before Friday.',
    sim: only([text('deploy log', [{ v: 'image: prebuilt xgboost 2.1' }, { v: 'health check 200 OK', tone: 'good' }, { v: 'deployed fraud-v1, 100% of traffic', tone: 'good' }])]),
  },
  'serve-3': {
    by: 'quality', title: 'Tuesday, 7:06 pm',
    text: 'Champion moves back to v2 and the deploy step reruns. 6 minutes later false positives are 480 per 100,000 again, and v3 waits in the registry for a post mortem.',
    sim: only([table('fraud model in Model Registry', VERS, [['v2', 'default, champion', 0.91, 480], ['v3', '', 0.93, 960]], { rowTones: ['good', null] }), bill('False positives per 100k, live', '480', 'good')]),
  },
  'serve-4': {
    by: 'risk', title: 'Canary, day 1',
    text: 'v4 takes 5%: 60,000 swipes. Its false positives and speed match v2. Wednesday it takes 100%, and nobody outside Kepler noticed the change.',
    sim: only([table('day one, live', ['version', 'swipes', 'false positives per 100k'], [['v2', '1,140,000', 478], ['v4', '60,000', 483]], { rowTones: [null, 'good'] }), split('v2', 0, 'v4', 100)]),
  },
  'serve-5': {
    by: 'quality', title: 'Friday night rush',
    text: 'A stolen card tries 14 small swipes in 6 minutes. Feature Store hands the model the same count training used, and swipe 3 is declined. 6 ms for the lookup.',
    sim: only([table('card 9021, 22:41', HIST, [['training tables', 3, '$40.10'], ['served online', 3, '$40.10']], { rowTones: [null, 'good'] }), wait(41, 67, 'good')]),
  },
  'serve-6': {
    by: 'speed', title: 'Payday noon',
    text: 'Payday noon: 900 swipes a second. Replicas climb from 3 to 11 and back by 3 pm. p95 holds at 58 ms, all over Tycho\'s own network.',
    sim: only([curve('payday noon, autoscaling', 'time', 'ms', [{ name: 'p95', pts: [55, 57, 58, 58, 57, 56, 55], tone: 'good' }], 'p95 stays near 58 ms through the noon peak.', { target: { y: 100, label: '100 ms' } }), tiles(tile('Replicas at peak', '11'), tile('Replicas at 3 am', '3'))]),
  },
  'serve-7': {
    by: 'cost', title: 'The month end bill',
    text: 'The 8 bit network catches 86 in 100 at p95 72 ms on the same CPU replicas. The serving bill is $700, as before.',
    sim: only([tiles(tile('Caught of 100', '86', 'good'), tile('p95', '72 ms', 'good'), tile('Bill', '$700 a month', 'good'))]),
  },
};

const levels: Level[] = [
  { id: 'serve-1', title: '100 milliseconds', hook: 'A swipe at checkout gives us 100 milliseconds. Mirae\'s model is trained. Nothing calls it yet.', hookBy: 'speed', example: { goal: 'Check every card swipe for fraud while the shopper waits, in under 100 milliseconds.', table: table('card swipes, 1 row each', ['card', 'amount', 'merchant', 'km from home', 'fraud?'], [['5127', '$9.80', 'grocery', 2, 'no'], ['3308', '$310.00', 'electronics', 4_200, 'yes'], ['4410', '$2,400', 'electronics', 6_100, '?']], { label: 4, plain: 'Each row is one card swipe. For past swipes the last column is known, and the model learned from them. For a new swipe it must fill in the question mark before the payment goes through.' }) }, brief: 'Last unit you built Tycho Play\'s level picker and its season model. Now Kepler moves to Tycho Bank, which runs the company\'s cards. Mirae has trained a fraud model, but nothing asks it a question yet, and a card swipe at checkout gives any answer only 100 milliseconds. Today you work out how checkout gets the model\'s answer in time.', symptom: 'A fraud model nobody can call', idea: batchOnline, peak: peaks['serve-1'],
    reflect: 'Why does a fraud check at checkout need an online endpoint when a nightly batch job is cheaper? One line, in your own words.',
    proof: 'On 100,000 test set swipes, the online endpoint caught 84 of the 100 frauds, where the nightly batch job caught 31.',
    after: { by: 'job', text: 'Asked: score each swipe at checkout. The online endpoint design answers a swipe in 38 ms in the test; loan scores still land at 1:40 am.' } },
  { id: 'serve-2', skip: ['clue'], title: 'The box it ships in', hook: 'fraud-v1 uploaded. Deploy blocked: no serving container chosen.', hookBy: 'ops', example: { goal: 'Put the saved fraud model file live, so checkout can send it swipes and get scores back.', table: table('what checkout sends and gets back', ['checkout sends', 'the model sends back'], [['card 4410, $44.10, grocery', '0.03'], ['card 3308, $310.00, electronics', '0.91']], { plain: 'Each row is one request. The swipe goes in as the model reads it, and a fraud score from 0 to 1 comes back, which checkout uses as is.' }) }, brief: 'Last time you chose an online endpoint for the fraud model, and a test replay of real swipes got answers in about 38 milliseconds. Nothing is live yet: Mirae has now saved the model as a file, and Tobi has promised the team a live version by Friday. The upload went through, but the deploy is stuck because nothing has been chosen to run the file. Today you decide what runs it.', hookPlain: 'The fraud model, saved as fraud-v1, is uploaded and ready, but Google Cloud will not put it live because nobody has said what should run it. A serving container is a packaged program that loads the model file and answers requests, so until one is chosen, checkout still has no fraud check.', symptom: 'A model file with nothing to serve it', idea: containers, peak: peaks['serve-2'],
    reflect: 'Why was the prebuilt XGBoost container enough for model.bst, and what would have called for a custom one? One line, in your own words.',
    proof: 'The prebuilt container passed its health check with 200 OK and took 100% of traffic, with 0 lines of server code.',
    after: { by: 'speed', text: 'The fraud model is live on Tuesday, in Google\'s container. No server code for us to look after.' } },
  { id: 'serve-3', title: 'Which version is live?', hook: 'Version 3 had AUC 0.93 on the test set. False positives doubled overnight. Which version is answering right now?', hookBy: 'quality', example: { goal: 'Get the fraud version customers can trust answering checkout again, within minutes.', table: table('last night\'s swipes, 1 row each', ['swipe', 'v2 would say', 'v3 said', 'really'], [['dinner, $86.00', 'genuine', 'fraud', 'genuine'], ['fuel, $54.10', 'genuine', 'fraud', 'genuine'], ['online, $1,900', 'fraud', 'fraud', 'fraud']], { plain: 'Each row is one swipe from last night. v3 flags genuine dinners and fuel stops that v2 let through, so real customers are declined.' }) }, brief: 'Last time the fraud model went live in Google\'s ready made package, a few days ahead of Friday. Since then Mirae has trained newer versions, and version 3 had the best test set AUC. Overnight its false positives, the genuine swipes flagged as fraud, doubled, and customers are being declined at dinner. Today you get the right version answering again, fast.', symptom: 'False positives doubled overnight', idea: registry, peak: peaks['serve-3'],
    reflect: 'Why did moving the champion alias back to v2 undo the damage faster than uploading v2 again? One line, in your own words.',
    proof: 'After the alias moved, false positives were back to 480 per 100,000 swipes in 6 minutes.',
    after: { by: 'quality', text: '6 versions, each with its evaluation and an alias. v3 had AUC 0.93 and failed live. I would like to know why before v4.' } },
  { id: 'serve-4', title: 'Who meets v4 first', hook: 'Version 4 is better on last month\'s swipes. Who is the first customer it declines, and will we know by lunch?', hookBy: 'risk', example: { goal: 'Let a new fraud version meet real customers without risking many of them.', table: table('what we know about each version', ['version', 'tested on', 'caught of 100'], [['v2', 'last month\'s swipes', '84'], ['v4', 'last month\'s swipes', '85'], ['v4', 'this week\'s live swipes', 'not known yet']], { plain: 'Each row is one test of a version. v4 won on last month\'s swipes, but nobody knows yet how it does on this week\'s real customers.' }) }, brief: 'Last time you undid version 3 in 6 minutes, after it flagged far too many genuine swipes. Mirae studied it and trained version 4, which does better than version 3 on last month\'s swipes. Tycho Bank sees 1.2 million swipes a day, and Yara, the model risk lead, wants to know who meets the new version first. Today you decide how version 4 reaches customers.', symptom: 'A better version nobody dares ship', idea: rollout, peak: peaks['serve-4'],
    reflect: 'Why did a 5% canary suit v4 better than a 50/50 A/B test? One line, in your own words.',
    proof: 'On day one, 60,000 swipes reached v4 live, and its false positives (483 per 100,000) and slowest 1 in 20 (63 ms) matched v2\'s 478 and 61 ms.',
    after: { by: 'risk', text: 'Every new fraud version meets 5% of customers for a day first. Who are the 5%? Anyone. That is fair.' } },
  { id: 'serve-5', skip: ['incident'], title: 'What the swipe does not carry', hook: 'Swipes in the last 10 minutes was the strongest feature in training. At checkout, where does that number come from?', hookBy: 'quality', example: { goal: 'Give the fraud model the same card history at checkout that it learned from.', table: table('swipes the model learned from, 1 row each', ['card', 'amount', 'swipes, last 10 min', 'avg spend, 30 days'], [['4410', '$44.10', 2, '$61.20'], ['3308', '$310.00', 4, '$95.10']], { plain: 'Each row is one past swipe as the model learned it. Checkout sends only the card and the amount. The last 2 columns are the card\'s history, counted in BigQuery.' }) }, brief: 'Last time version 4 met only a small slice of customers at first, behaved itself, and then took over. Mirae\'s model also leans on a card\'s recent history, like how many swipes it made in the last 10 minutes, which was easy to count in training. At checkout the swipe arrives with only an amount, a merchant and a card. Today you find out where the model gets that history.', symptom: 'The best feature missing at checkout', idea: serveFeatures, peak: peaks['serve-5'],
    reflect: 'Why must the card history at checkout come from the same tables training used? One line, in your own words.',
    proof: 'Test set, the model caught 85 in 100 frauds, and live it caught 84 in 100.',
    after: { by: 'quality', text: 'The card history at checkout is the number training saw, to the cent. Test set 85, live 84. 2 numbers that agree.' } },
  { id: 'serve-6', title: 'Payday noon', hook: 'Payday noon: 900 swipes a second. At 12:04 checkout timed out on 3,100 people.', hookBy: 'speed', example: { goal: 'Keep every fraud answer under 100 milliseconds, even when everyone swipes at payday noon.', table: table('payday, a few moments', ['time', 'swipes a second', 'slowest 1 in 20 answers'], [['3:00 am', 40, '55 ms'], ['11:00 am', 300, '60 ms'], ['12:04 pm', 900, '820 ms']], { plain: 'Each row is one moment on payday. Answers stay fast until noon, then the slowest pass the 100 ms checkout allows.' }) }, brief: 'Last time you made the card history at checkout match what the model learned from, so live results now agree with the test set. Then payday came. At noon, 900 swipes a second reached the fraud check, and at 12:04 checkout timed out on 3,100 people. Today you keep answers fast when everyone swipes at once.', symptom: 'Checkout timeouts at noon', idea: endpointScale, peak: peaks['serve-6'],
    reflect: 'Why did autoscaling between 3 and 20 replicas fix payday noon when a bigger machine did not? One line, in your own words.',
    proof: 'At payday noon, with 900 swipes a second, p95 held at 58 ms while replicas climbed from 3 to 11.',
    after: { by: 'speed', text: 'Payday noon runs on 11 replicas, the night on 3. 3,100 people timed out last payday; this one, none.' } },
  { id: 'serve-7', skip: ['incident'], title: 'Smaller, then faster', hook: 'The deep network catches 3 more frauds in 100. On GPUs it adds $2,100 a month. A fraud costs us $400.', hookBy: 'cost', example: { goal: 'Use the better fraud network at checkout, under 100 milliseconds, with no bigger bill.', table: table('the deep network today, on CPU replicas', ['what', 'today', 'checkout needs'], [['slowest 1 in 20 answers', '160 ms', 'under 100 ms'], ['frauds caught of 100', '87', '85 or more'], ['serving bill', '$700 a month', 'no more']], { plain: 'Each row is one thing checkout cares about. The network catches enough fraud and costs the same, but its slowest answers are too slow.' }) }, brief: 'Last time payday noon ran on 11 copies of the model server and nobody timed out. Now Mirae has a bigger model, a deep network, that catches 3 more frauds in every 100 than the current one. It is too slow for checkout as it stands, and Oskar, the finance partner, is watching the bill. Today you find out whether the better model can be made to fit.', symptom: 'A better model too slow for checkout', idea: serveHardware, peak: peaks['serve-7'],
    reflect: 'Why was quantizing the network a better way to reach 100 ms than moving it to GPUs? One line, in your own words.',
    proof: 'On the same test set swipes, the 8 bit network caught 86 in 100 at a p95 of 72 ms, with the bill still $700 a month.',
    after: { by: 'cost', text: '2 more frauds caught in a hundred, for $0 more a month. At $400 a fraud, that line pays for Kepler\'s coffee.' } },
];

// ---------- Change orders: one fact changes after the launch passes ----------

// ---------- Mid-month event: after the launch, the world breaks one part of the player's build ----------

const event: LaunchEvent = {
  id: 'blackfriday', by: 'speed', when: 'Week 4, Friday noon',
  text: 'Black Friday falls on payday. At noon swipes reach 1,800 a second, twice an ordinary payday.',
  fee: 300, feeWhy: 'a rushed deploy of the new part and a day on a 5% canary',
  brief: [['900 a second at payday noon', '900 a second at payday noon, and 1,800 on Black Friday']],
  judge(p, v) {
    if (!v.marks.speed?.ok) return v;
    if (p.model === 'dnnq') return { ...v, lane: 'slow', marks: { ...v.marks, speed: { ok: false, why: 'Black Friday noon: the 8 bit network needs 70 ms of CPU per swipe, and all 20 replicas fill by 11:50. p95 410 ms until 12:40.' } } };
    return { ...v, marks: { ...v.marks, speed: { ok: true, why: `Black Friday noon: 1,800 swipes a second, and 20 replicas still answer at p95 ${p.model === 'trees' ? 41 : 63} ms.` } } };
  },
};

const changes: ChangeOrder[] = [
  { id: 'rings', by: 'quality', text: 'Fraud rings now test stolen cards with tiny swipes first, and the 8 bit network rounds tiny amounts together. Mirae\'s bar rises to 85 caught in 100, and Oskar raises the budget to $3,000: a ring costs more than GPUs.',
    budget: 3000,
    targets: [['80 or more', '85 or more']],
    dropTips: [treesTip()],
    brief: [['About 1 swipe in 1,000 is fraud:', 'About 1 swipe in 1,000 is fraud, and rings now test stolen cards with tiny swipes first:']],
    checks: {
      quality: 'At least 85 of every 100 frauds caught on the test set, rings included, at 1 false positive in 200. On which rows?',
      cost: 'Under $3,000 a month. A fraud costs Tycho Bank $400 on average.',
    },
    judge(p, v) {
      if (!v.marks.quality?.ok) return v;
      const caught = p.model === 'trees' ? 82 : p.model === 'dnnq' ? 83 : 87;
      const loss = fraudLoss(caught);
      if (p.model === 'trees') return { ...v, loss, marks: { ...v.marks, quality: { ok: false, why: 'Caught 82 of 100 with rings in the test set. The trees miss the tiny test swipes.' } } };
      if (p.model === 'dnnq') return { ...v, loss, marks: { ...v.marks, quality: { ok: false, why: 'Caught 83 of 100 with rings in the test set. At 8 bits, a $0.50 test swipe and a $0.60 one look the same.' } } };
      return { ...v, loss, marks: { ...v.marks, quality: { ok: true, why: 'Caught 87 of 100, rings included. The full network on GPUs sees the pattern of tiny swipes.' } } };
    } },
  { id: 'regulator', by: 'risk', text: 'The banking regulator now asks that a new fraud version decide no customer\'s swipe until 2 weeks of its live answers are reviewed.',
    dropTips: [shadowTip()],
    brief: [['A new version may reach no more than 5% of customers before it is trusted.', 'A new version may decide no customer\'s swipe until 2 weeks of its live answers are reviewed.']],
    checks: { risk: 'Does a card number ever cross the internet? Who meets a new version before 2 weeks of its answers are reviewed?' },
    judge(p, v) {
      if (!v.marks.risk?.ok) return v;
      if (p.roll === 'canary') return { ...v, marks: { ...v.marks, risk: { ok: false, why: 'A canary lets 5% of customers meet an unreviewed version. The regulator said none.' } } };
      return { ...v, marks: { ...v.marks, risk: { ok: true, why: 'A shadow sees every swipe and decides none until its 2 weeks are reviewed.' } } };
    } },
];

// ---------- Tycho Bank's systems, one diagram per lane ----------

function cloud(done: string[], _launched: boolean): { title: string; sim: Sim }[] {
  const has = (id: string) => done.includes(id);
  const [l1, l2, l3, l4, l5, l6, l7] = [1, 2, 3, 4, 5, 6, 7].map(i => has(`serve-${i}`));
  const at = (ok: boolean): Tone | undefined => (ok ? 'good' : undefined);
  const checkout: Sim = {
    nodes: [
      n('pos', 'Checkout', '40 to 900 swipes a second'),
      n('ep', l1 ? 'Fraud endpoint' : 'Fraud check', l1 ? 'online, per swipe' : 'not built', at(l1), !l1),
      n('net', l6 ? 'Private Service Connect' : 'Private link', l6 ? 'internal IP' : 'not built', at(l6), !l6),
      n('fs', l5 ? 'Feature Store' : 'Card history', l5 ? 'card history by ID' : 'not built', at(l5), !l5),
      n('rep', l6 ? 'Replicas' : 'Machines', l6 ? 'autoscale to 20' : 'not built', at(l6), !l6),
      n('hw', 'Fraud network', l7 ? '8 bit, CPU' : 'not built', at(l7), !l7),
    ],
    edges: [
      e('pos', 'net', l6 ? 2 : 0, l6 ? 'good' : 'idle'),
      e('net', 'ep', l1 && l6 ? 2 : 0, l1 && l6 ? 'good' : 'idle'),
      e('fs', 'ep', l1 && l5 ? 2 : 0, l1 && l5 ? 'good' : 'idle', 'card history'),
      e('rep', 'ep', l1 && l6 ? 2 : 0, l1 && l6 ? 'good' : 'idle'),
      e('hw', 'ep', l1 && l7 ? 2 : 0, l1 && l7 ? 'good' : 'idle'),
    ],
  };
  const releases: Sim = {
    nodes: [
      n('reg', l3 ? 'Model Registry' : 'Model versions', l3 ? 'aliases set' : 'not built', at(l3), !l3),
      n('box', 'Prebuilt container', l2 ? 'XGBoost' : 'not built', at(l2), !l2),
      n('split', l4 ? 'Traffic split' : 'Rollout', l4 ? '95 / 5, then 100' : 'not built', at(l4), !l4),
      n('ep', l1 ? 'Fraud endpoint' : 'Fraud check', l1 ? 'online' : 'not built', at(l1), !l1),
    ],
    edges: [
      e('reg', 'box', l2 && l3 ? 2 : 0, l2 && l3 ? 'good' : 'idle', l3 ? 'champion' : undefined),
      e('box', 'split', l2 && l4 ? 2 : 0, l2 && l4 ? 'good' : 'idle'),
      e('split', 'ep', l1 && l4 ? 2 : 0, l1 && l4 ? 'good' : 'idle'),
    ],
  };
  return [{ title: 'Tycho Bank fraud check at checkout', sim: checkout }, { title: 'Tycho Bank model releases', sim: releases }];
}

export const serve: Unit = {
  id: 'serve',
  number: 4,
  title: 'Serving',
  subtitle: 'serving and scaling',
  section: 'Section 4',
  course: 'Professional Machine Learning Engineer',
  levels,
  launch,
  changes,
  event,
  launchLine: 'A fraud costs Tycho Bank $400. A false positive costs a customer their dinner. The whole check may cost $2,500 a month. Build it.',
  launchBy: 'cost',
  cloud,
};
