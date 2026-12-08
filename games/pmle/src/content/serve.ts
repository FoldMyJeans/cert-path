import { works } from '../engine/launch';
import type { ChangeOrder, Idea, LaunchSpec, Level, Mark, Picks, Sim, Tone, Unit, Verdict } from '../engine/types';
import { e, grid, curve, n, only, sim, table, text, tile, tiles } from './kit';

// Unit 4 of the Machine Learning Engineer course: Serving. Weeks 8 to 9 at Tycho Bank.
// Card fraud at checkout in 100 milliseconds. Rollout, not release.
// Every wrong option in an attempt is the right answer somewhere in this unit; every claim names a row in facts-serve.ts.

// ---------- Shared numbers ----------
// Held back rows: 100,000 swipes, 1 in 1,000 fraud, so 100 frauds. False alarms 480 means about 1 in 208 genuine swipes.

const HELD = '100,000 held back swipes, 100 of them fraud';
/** Caught against false alarms on the held back swipes. */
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
  idea: 'When someone waits for the answer, deploy the model to an online endpoint. When nobody does, score the pile in a batch job, or with ML.PREDICT where the rows already live.',
  nearMiss: 'When someone waits for the answer, score the pile in a batch job, or with ML.PREDICT where the rows already live. When nobody does, deploy the model to an online endpoint.',
  runnerUp: 'Score every card each night in a batch job',
  facts: ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D27'],
  part: 'An online endpoint for the fraud model',
  attempt: {
    setup: 'Mirae trained a fraud model in BigQuery ML. It reads a swipe\'s amount, merchant and distance from home, and says fraud or not. At lunch Tycho Bank\'s checkout sends 400 swipes a second and waits at most 100 milliseconds for each answer.',
    ask: 'How does checkout get the model\'s answer?',
    before: sim(
      [n('pos', 'Checkout', '400 swipes a second'), n('model', 'Fraud model', 'in BigQuery ML'), n('ans', 'Answer', 'nothing calls it', 'idle', true)],
      [e('pos', 'ans', 0)], 'A trained model, and nothing that asks it anything.',
      [table('one swipe, 3:14 pm', ['card', 'amount', 'merchant', 'km from home', 'fraud?'], [['4410', '$2,400', 'electronics', 6_100, '?']], { label: 4 })]),
    options: [
      { id: 'batch', label: 'Score every card each night in a batch job; checkout reads last night\'s score',
        consequence: 'At 2 am every card gets a score from yesterday\'s swipes. The $2,400 swipe 6,100 km from home at 3:14 pm reads its card\'s 2 am score: low risk. 31 of 100 frauds are caught.',
        sim: sim([n('bq', 'Cards table', 'yesterday'), n('job', 'Batch job', '2 am'), n('sc', 'Scores table', 'last night', 'warn'), n('pos', 'Checkout', 'reads old score', 'bad')],
          [e('bq', 'job', 2), e('job', 'sc', 2), e('sc', 'pos', 2, 'bad')], 'The score was made before the swipe existed.',
          [table('what the 2 am score knew', ['card', 'amount', 'merchant', 'km from home', 'score'], [['4410', 'not yet', 'not yet', 'not yet', 'low risk']], { pred: 4, cellTones: { '0,1': 'idle', '0,2': 'idle', '0,3': 'idle', '0,4': 'bad' } }), fraud(31)]) },
      { id: 'online', label: 'Deploy it to an Agent Platform online endpoint; checkout calls it per swipe',
        consequence: 'Each swipe goes to the endpoint with its own amount, merchant and place. The typical answer takes 38 ms and the slowest 1 in 20 take 61 ms. 84 of 100 frauds are caught.',
        sim: sim([n('pos', 'Checkout', '400 swipes a second'), n('ep', 'Online endpoint', 'fraud model', 'good'), n('ans', 'Answer', 'fraud or not', 'good')],
          [e('pos', 'ep', 3, 'good', 'this swipe'), e('ep', 'ans', 3, 'good')], 'Every swipe, scored as it happens.',
          [wait(38, 61, 'good'), fraud(84)]) },
      { id: 'bqml', label: 'Write each swipe to BigQuery and run ML.PREDICT on it',
        consequence: 'The answers are right, but each one waits for a query: 1.9 seconds typical. Checkout gives up at 100 ms and lets the swipe through unscored.',
        sim: sim([n('pos', 'Checkout', 'waiting'), n('bq', 'BigQuery', 'one query a swipe', 'warn'), n('ans', 'Answer', 'too late', 'bad')],
          [e('pos', 'bq', 3, 'warn'), e('bq', 'ans', 1, 'bad')], 'A query per swipe: built for piles of rows, not one row in a hurry.',
          [wait(1_900, 2_400, 'bad')]) },
    ],
    correct: 'online',
    runnerUp: 'batch',
    why: 'Fraud lives in the swipe, so the model must see this swipe\'s amount and place, and answer inside 100 ms. A nightly batch job is cheaper, but it scores the card before the swipe exists. Batch inference is for answers nobody is waiting for.',
  },
  incidents: [
    { id: 'online-loans', from: 'job', report: 'Asked: rescore all 48,000 loan applicants every night. Loan officers read the list when the branch opens at 8 am.',
      ask: 'How are the scores made?',
      before: only([tiles(tile('Applicants', '48,000'), tile('Needed by', '8:00 am'), tile('Asked during the day', '0'))]),
      options: [
        { id: 'online', label: 'An online endpoint, called once per applicant', consequence: 'The endpoint answers 48,000 calls in an hour, then sits idle for 23. Its replicas are billed all day.', sim: only([bill('Endpoint busy', '1 hour in 24', 'bad')]) },
        { id: 'batch', label: 'A batch job: read applicants from BigQuery, write scores back', consequence: 'At 1 am the job reads 48,000 rows, writes a score column and shuts down. Done by 1:40.', sim: sim([n('bq', 'Applicants', '48,000 rows'), n('job', 'Batch job', '1:00 to 1:40', 'good'), n('out', 'Scores table', 'ready at 8', 'good')], [e('bq', 'job', 2, 'good'), e('job', 'out', 2, 'good')]) },
        { id: 'cloudrun', label: 'A custom server on Cloud Run, called by a script', consequence: 'It works, after you write the server and the script that calls it 48,000 times.', sim: only([bill('Code to maintain', '2 programs', 'warn')]) },
      ],
      correct: 'batch', why: 'All 48,000 rows are known at night and nobody waits. A batch job needs no endpoint, reads from BigQuery or Cloud Storage, writes back, and is billed only while it runs.' },
    { id: 'online-bq', from: 'cost', report: 'Market\'s returns model is in BigQuery ML and two million orders sit in BigQuery. They want a weekly score column. One fifth of a cent an order, at most.',
      ask: 'How do the orders get scored?',
      before: only([tiles(tile('Orders', '2,000,000'), tile('Where', 'BigQuery'), tile('Model', 'BigQuery ML'))]),
      options: [
        { id: 'bqml', label: 'ML.PREDICT in a weekly scheduled query', consequence: 'One query scores every order where it sits and writes the column. No data leaves BigQuery.', sim: only([text('weekly query', [{ v: 'SELECT * FROM ML.PREDICT(MODEL market.returns, TABLE market.orders)', tone: 'good' }, { k: 'rows out', v: '2,000,000, one per order', tone: 'good' }])]) },
        { id: 'batch', label: 'Each week, export to Cloud Storage, run a batch job, load scores back', consequence: 'Three steps to move rows out and back for a model that already lives next to them.', sim: only([bill('Steps', '3', 'warn')]) },
        { id: 'online', label: 'Deploy an endpoint and call it per order', consequence: 'Two million calls a week to an endpoint billed every hour of the week.', sim: only([bill('Endpoint busy', '2 hours a week', 'bad')]) },
      ],
      correct: 'bqml', why: 'The rows and the model are both in BigQuery and nobody waits. ML.PREDICT scores a table where it sits, one output row per input row.' },
    { id: 'online-tf', from: 'ops', report: 'Freight trained a TensorFlow model in a notebook. 30 million parcels sit in BigQuery. The analysts want a risk column and write only SQL.',
      ask: 'How do the analysts get their column?',
      before: only([tiles(tile('Parcels', '30 million'), tile('Model', 'TensorFlow'), tile('Analysts write', 'SQL'))]),
      options: [
        { id: 'batch', label: 'A weekly batch job reading BigQuery, writing scores back', consequence: 'It works, and one engineer now owns a weekly job that the analysts cannot rerun from SQL.', sim: only([bill('Who can rerun it', '1 engineer', 'warn')]) },
        { id: 'bqml', label: 'Import the saved model into BigQuery ML; analysts call ML.PREDICT', consequence: 'CREATE MODEL imports the saved model. Analysts score parcels in SQL whenever they like.', sim: only([text('analyst query', [{ v: 'SELECT parcel_id, predicted_late FROM ML.PREDICT(MODEL freight.late_tf, TABLE freight.parcels)', tone: 'good' }])]) },
        { id: 'online', label: 'An online endpoint the analysts call from a script', consequence: 'Analysts who write SQL now need a script and an endpoint billed all week.', sim: only([bill('Endpoint', 'always on', 'bad')]) },
      ],
      correct: 'bqml', why: 'BigQuery ML can import a TensorFlow model and run ML.PREDICT on rows already in BigQuery. The analysts keep SQL and no data moves.' },
    { id: 'online-near', from: 'speed', report: 'Market now shows a returns warning on the checkout page while the shopper decides. The page waits 300 ms. ML.PREDICT takes 2 seconds.',
      ask: 'The returns model scored in BigQuery until now. What changes?',
      before: only([wait(2_000, 2_600, 'bad', 'under 300 ms')]),
      options: [
        { id: 'bqml', label: 'Keep ML.PREDICT, on a smaller table', consequence: 'Still a query per shopper. 1.7 seconds. The warning appears after the order is placed.', sim: only([wait(1_700, 2_200, 'bad', 'under 300 ms')]) },
        { id: 'online', label: 'Register the model and deploy it to an online endpoint', consequence: 'The checkout page sends the basket and gets an answer in 45 ms. The warning shows while the shopper still decides.', sim: only([wait(45, 80, 'good', 'under 300 ms')]) },
        { id: 'batch', label: 'Score every shopper each night', consequence: 'Tonight\'s score cannot know the basket the shopper is building now.', sim: only([bill('Basket in the score', 'none', 'bad')]) },
      ],
      correct: 'online', why: 'Market was a ML.PREDICT case because nobody waited. Now a shopper waits 300 ms on a basket that exists only now. A BigQuery ML model can be registered and deployed to an endpoint.' },
    { id: 'online-run', from: 'cost', report: 'Play\'s level tagging model runs in its own Python server on a VM. Three requests a minute by day, none at night. The VM is billed 24 hours a day.',
      ask: 'Where should the server run?',
      before: only([tiles(tile('Day', '3 a minute'), tile('Night', '0'), tile('Billed', '24 hours'))]),
      options: [
        { id: 'cloudrun', label: 'Cloud Run: the container runs on request and scales to zero', consequence: 'By day an instance starts in seconds and answers. At night nothing runs and nothing bills.', sim: only([tiles(tile('Instances at night', '0', 'good'), tile('Billed at night', '$0', 'good'))]) },
        { id: 'online', label: 'An Agent Platform endpoint with 1 replica always on', consequence: 'Fast all day, and one replica billed through every empty night.', sim: only([bill('Billed at night', 'every hour', 'bad')]) },
        { id: 'warm', label: 'Cloud Run with one minimum instance kept warm', consequence: 'No start up wait by day, and the minimum instance is billed through every empty night.', sim: only([bill('Billed at night', 'every hour', 'bad')]) },
      ],
      correct: 'cloudrun', why: 'A custom server with long idle gaps fits Cloud Run: it runs containers on request and can scale to zero. A short start on the first request is fine for a level tag.' },
    { id: 'online-gke', from: 'ops', report: 'Care runs 40 services on GKE with its own GPU node pool, dashboards and on call. The team wants one deploy pipeline and one pager for all of it.',
      ask: 'Where does Care\'s model server run?',
      before: only([tiles(tile('Services on GKE', '40'), tile('GPU node pool', 'yes'), tile('On call', 'GKE team'))]),
      options: [
        { id: 'cloudrun', label: 'Cloud Run with an NVIDIA GPU, as a new service',consequence: 'A second platform for one service, with its own deploys and alerts outside the team\'s tools.', sim: only([bill('Platforms on call', '2', 'warn')]) },
        { id: 'online', label: 'An Agent Platform endpoint with GPU replicas',consequence: 'Managed and fine, but outside the cluster, the node pool and the runbooks the team already has.', sim: only([bill('Platforms on call', '2', 'warn')]) },
        { id: 'gke', label: 'One more deployment in the existing cluster, on its GPU nodes', consequence: 'The server ships like the other 40: same pipeline, same dashboards, same pager.', sim: only([tiles(tile('Services on GKE', '41', 'good'), tile('Platforms on call', '1', 'good'))]) },
      ],
      correct: 'gke', why: 'When a team already runs GKE with GPUs and on call, a model server is one more deployment there. Managed endpoints save work for teams without that.' },
    { id: 'online-stream', from: 'job', report: 'Freight\'s scanners publish 5,000 scan events a second to Pub/Sub. Each scan needs a late risk score in the dispatch table within a minute, where dispatchers reroute parcels.',
      ask: 'How do the scans get scored?',
      before: only([tiles(tile('Scan events', '5,000 a second'), tile('Score needed within', '1 minute'), tile('Caller waiting', 'none'))]),
      options: [
        { id: 'batch', label: 'A nightly batch job over the day\'s scans', consequence: 'Scores land at 3 am for parcels that left at noon. Dispatch reroutes nothing in time.', sim: only([bill('Score after the scan', 'up to 27 hours', 'bad', '1 minute')]) },
        { id: 'stream', label: 'A Dataflow streaming job that runs the model itself', consequence: 'Each scan is read from Pub/Sub as it arrives, scored by RunInference inside the pipeline, and written to the dispatch table. 9 seconds from scan to score.', sim: sim([n('ps', 'Pub/Sub', '5,000 scans a second'), n('df', 'Dataflow streaming', 'RunInference', 'good'), n('bq', 'Dispatch table', '9 s after the scan', 'good')], [e('ps', 'df', 3, 'good'), e('df', 'bq', 3, 'good')]) },
        { id: 'bqml', label: 'ML.PREDICT in a query scheduled every hour', consequence: 'Scores arrive up to an hour late, and each run scans the growing table again.', sim: only([bill('Score after the scan', 'up to 60 minutes', 'bad', '1 minute')]) },
      ],
      correct: 'stream', why: 'Events that stream in, with no caller waiting on each one, fit a streaming pipeline: Dataflow reads Pub/Sub, runs the model inside the pipeline with RunInference, and writes each score out within seconds.' },
    { id: 'online-x-care', exam: true, from: 'cost', report: 'Tycho Care\'s refill reminder model is a PyTorch network trained on four GPUs; its saved file sits in Cloud Storage. Every Sunday night about 2 million refill records land as files in Cloud Storage, and the model must score each one so reminder texts can go out when clinics open on Monday. Oskar caps the serving bill at $300 a month. The engineers who run it already use Agent Platform for training, and Care\'s operations rule is shown here.',
      ask: 'What should you do?',
      before: only([tiles(tile('Records a week', '2,000,000'), tile('Input', 'files in Cloud Storage'), tile('Texts sent', 'Monday, 8:00'), tile('Serving budget', '$300 a month')), text('Care operations rule 3', [{ v: 'No serving code or images of our own: models run on managed Google serving.' }])]),
      options: [
        { id: 'batch', label: 'A weekly batch inference job that reads the files and writes scores back', consequence: 'Sunday at 11 pm the job starts its replicas, scores 2 million records in about 40 minutes, writes them to Cloud Storage and stops. Billed only while it runs.', sim: only([tiles(tile('Scores ready', 'Sunday, 23:40', 'good', 'Monday 8:00'), tile('Serving bill', '$40 a month', 'good', '$300 or less'))]) },
        { id: 'online', label: 'Deploy it to an online endpoint and have a script call it per record', consequence: 'The scores arrive in time, and the endpoint\'s replicas bill every hour of the week for one busy night. The budget fails.', sim: only([tiles(tile('Endpoint busy', '1 night a week', 'warn'), tile('Serving bill', '$620 a month', 'bad', '$300 or less'))]) },
        { id: 'cloudrun', label: 'A Cloud Run job, started by Cloud Scheduler each Sunday, that loads the model and scores the files', consequence: 'Done by 1:30 for a few dollars, and Care now writes, ships and patches the scoring code and its image. Rule 3 fails.', sim: only([bill('Serving code Care maintains', '1 job and its image', 'bad', 'none')]) },
        { id: 'stream', label: 'A Dataflow streaming job that runs the model with RunInference', consequence: 'It scores each record as it lands, and the streaming job runs all week waiting for files that come once. The budget fails.', sim: only([tiles(tile('Job running', '168 hours a week', 'bad'), tile('Serving bill', '$900 a month', 'bad', '$300 or less'))]) },
      ],
      correct: 'batch', why: 'A pile of records known ahead of time, with nobody waiting on any one, is batch inference: the job reads Cloud Storage, writes back, and bills only while it runs. An endpoint and a streaming job both bill all week for one night of work, and a Cloud Run job is cheap but is Care\'s own code to patch. The GPUs it trained on decide nothing about how it serves.' },
    { id: 'online-x-bank', exam: true, from: 'speed', report: 'Tycho Bank\'s mobile app is adding a loan pre check: the applicant types income, debts and the amount, and the screen waits for an answer. The model is a boosted tree model in BigQuery ML, trained on five years of loans. The app shows a spinner for at most 500 ms. About 3,000 people apply a day, and the platform team wants nothing new to build or patch.',
      ask: 'Which approach meets these requirements?',
      before: only([table('one pre check, 10:42', ['income', 'debts', 'amount', 'answer'], [['$64,000', '$9,100', '$15,000', '?']], { label: 3 }), tiles(tile('Spinner allowed', '500 ms'))]),
      options: [
        { id: 'online', label: 'Register the model and deploy it to an online endpoint the app calls', consequence: 'The app sends the three values and gets an answer in 45 ms. Google runs the serving; there is no server to write.', sim: only([wait(45, 80, 'good', 'under 500 ms')]) },
        { id: 'bqml', label: 'A Cloud Run function that writes the form to a table and runs ML.PREDICT on it', consequence: 'Right answers, in about 2 seconds a form. The spinner gives up at 500 ms.', sim: only([wait(1_900, 2_500, 'bad', 'under 500 ms')]) },
        { id: 'cloudrun', label: 'Export the model and serve it from your own server on Cloud Run', consequence: 'Fast enough, and the team now writes, ships and patches a server. The nothing to build rule fails.', sim: only([bill('Server code to maintain', '1 service', 'bad', 'none')]) },
        { id: 'batch', label: 'A nightly batch inference job that scores every customer ahead of time', consequence: 'Answers are ready at once, from last night\'s records. The amount and debts the applicant types now were never scored.', sim: only([bill('Pre checks scored on what was typed', '0', 'bad', 'every one')]) },
      ],
      correct: 'online', why: 'Someone waits on an input that exists only now, so the model answers online. A BigQuery ML model can be registered and deployed to a managed endpoint. A nightly batch job scores numbers the applicant has not typed yet. A function that queries per form is too slow, and a hand written server adds work the team ruled out. The five years of training data decide nothing.' },
  ],
  clue: {
    scenario: 'Tycho Bank wants [[swipe]]. Checkout waits [[ms]]. The model was [[bqml]] on [[years]] of swipes.',
    phrases: [
      { id: 'swipe', text: 'every swipe checked before the payment goes through', owner: 'job', why: 'The input exists only at the swipe, so a nightly score cannot know it.' },
      { id: 'ms', text: 'at most 100 milliseconds', owner: 'speed', why: '100 milliseconds rules out a query per swipe, and an endpoint answers in tens of milliseconds.' },
      { id: 'bqml', text: 'trained in BigQuery ML', owner: null, why: 'Where a model was trained does not pick where it serves. A BigQuery ML model can be registered and deployed.' },
      { id: 'years', text: 'three years', owner: null, why: 'How much data trained the model does not change how it answers.' },
    ],
    verdict: 'An online endpoint: each swipe sent with its own amount and place, answered inside 100 ms.',
  },
};

// ---------- Level 2: the container ----------

const containers: Idea = {
  id: 'containers',
  idea: 'A model is served from a container. Use the prebuilt one when the framework has it; build a custom container for a framework without one or code the model needs around it.',
  nearMiss: 'A model is served from a container. Use a custom container when the framework has a prebuilt one; use the prebuilt one for a framework without one or code the model needs around it.',
  runnerUp: 'Write your own server in a custom container',
  facts: ['D8', 'D9', 'D10', 'D11', 'D35'],
  part: 'The prebuilt XGBoost container for the fraud model',
  attempt: {
    setup: 'Mirae retrained the fraud model in a notebook and saved it as an XGBoost 2.1 file, model.bst. To run on an endpoint it must sit in a container: a packaged server that loads the model and answers requests. Rows in, a score out, nothing else. Tobi promised it for Friday.',
    ask: 'What serves model.bst?',
    before: only([text('fraud model files', [{ k: 'file', v: 'gs://tycho-bank-models/fraud/v1/model.bst' }, { k: 'framework', v: 'XGBoost 2.1' }, { k: 'container', v: 'not chosen', tone: 'warn' }])]),
    options: [
      { id: 'custom', label: 'A custom container: your own Python server and Dockerfile',
        consequence: 'It works after nine days. You wrote a server, its health check and its predict route, and now patch its base image every month. Nothing it does differs from Google\'s own.',
        sim: only([tiles(tile('Days to live', '9', 'bad', 'by Friday'), tile('Server code you own', '640 lines', 'warn'))]) },
      { id: 'prebuilt', label: 'Agent Platform\'s prebuilt XGBoost container',
        consequence: 'You point it at model.bst in Cloud Storage. Google\'s server loads it and answers on the routes the endpoint expects. Live on Tuesday.',
        sim: sim([n('gcs', 'model.bst', 'XGBoost 2.1'), n('box', 'Prebuilt XGBoost container', 'Google\'s server', 'good'), n('ep', 'Endpoint', 'answering', 'good')],
          [e('gcs', 'box', 2, 'good'), e('box', 'ep', 2, 'good')], undefined,
          [tiles(tile('Days to live', '2', 'good', 'by Friday'), tile('Server code you own', '0 lines', 'good'))]) },
      { id: 'cpr', label: 'A custom inference routine with preprocess and postprocess steps',
        consequence: 'The routine builds a container for you, but there is nothing to preprocess or postprocess. You now own code that passes rows straight through.',
        sim: only([tiles(tile('Days to live', '4', 'warn', 'by Friday'), tile('Code that does nothing', '2 steps', 'warn'))]) },
    ],
    correct: 'prebuilt',
    runnerUp: 'custom',
    why: 'Prebuilt containers exist for XGBoost, scikit-learn, TensorFlow and PyTorch, and they already answer the health and predict routes. A custom container is for a framework with none, or for code the model needs around it. Here there is neither.',
  },
  incidents: [
    { id: 'box-lgbm', from: 'ops', report: 'Play\'s level ranker is a LightGBM 4.3 model. It ranks levels while a player waits on the menu. Kepler has to put it on an endpoint this week.',
      ask: 'What serves it?',
      before: only([text('model file', [{ k: 'framework', v: 'LightGBM 4.3' }, { k: 'saved as', v: 'model.txt' }])]),
      options: [
        { id: 'prebuilt', label: 'The prebuilt scikit-learn container', consequence: 'Prebuilt containers cover TensorFlow, PyTorch, scikit-learn and XGBoost. This one cannot load a LightGBM file. The health check passes; every prediction fails.', sim: only([bill('Predictions failing', '100%', 'bad')]) },
        { id: 'custom', label: 'A custom container with the framework installed', consequence: 'The server answers health checks and predictions on the routes Agent Platform sends. The model serves.', sim: only([text('deploy log', [{ v: 'health check 200 OK', tone: 'good' }, { v: 'deployed play-rank-v1', tone: 'good' }])]) },
        { id: 'bqml', label: 'Convert it to ONNX, import it into BigQuery ML, and call ML.PREDICT', consequence: 'BigQuery ML imports TensorFlow, TensorFlow Lite, ONNX and XGBoost models, so the import works. But each query takes about 2 seconds while the player waits on the menu.', sim: only([bill('Menu wait per query', '2 seconds', 'bad')]) },
      ],
      correct: 'custom', why: 'No prebuilt container exists for LightGBM, so a custom container brings the framework and a server that answers the health and predict routes.' },
    { id: 'box-torch', from: 'speed', report: 'Freight\'s parcel photo model is PyTorch 2.4. Drivers get the live check Friday, I told them. The request and reply the drivers\' app uses are shown here.',
      ask: 'What serves the PyTorch model?',
      before: only([text('model', [{ k: 'framework', v: 'PyTorch 2.4' }, { k: 'request', v: 'one photo, as the model reads it' }, { k: 'reply', v: 'one damage score, as the model writes it' }, { k: 'container', v: 'not chosen', tone: 'warn' }])]),
      options: [
        { id: 'custom', label: 'A custom container running PyTorch\'s TorchServe, set up by hand', consequence: 'Ready the Friday after. Every image update is now Freight\'s job.', sim: only([bill('Days to live', '8', 'bad', 'by Friday')]) },
        { id: 'cpr', label: 'A custom inference routine', consequence: 'There is no preprocessing to add, so it is extra code for the same result.', sim: only([bill('Days to live', '4', 'warn', 'by Friday')]) },
        { id: 'prebuilt', label: 'The prebuilt PyTorch container', consequence: 'Point it at the saved model. Serving on Wednesday.', sim: only([bill('Days to live', '2', 'good', 'by Friday')]) },
      ],
      correct: 'prebuilt', why: 'PyTorch has a prebuilt inference container on Agent Platform, CPU and GPU. Nothing to write.' },
    { id: 'box-health', from: 'ops', report: 'deploy fraud-custom failed: container never passed health checks. Server listening on :5000. GET /health returned 404.',
      ask: 'What do you fix?',
      before: only([text('deploy log', [{ v: 'listening on 0.0.0.0:5000' }, { v: 'health check on :8080: no answer', tone: 'bad' }, { v: '4 failed checks: no traffic routed', tone: 'bad' }])]),
      options: [
        { id: 'health', label: 'Listen on AIP_HTTP_PORT; answer the health route with 200', consequence: 'The server listens on 8080 and answers health checks. The endpoint routes traffic to it.', sim: only([text('deploy log', [{ v: 'listening on 0.0.0.0:8080', tone: 'good' }, { v: 'health check 200 OK in 40 ms', tone: 'good' }])]) },
        { id: 'bigger-machine', label: 'Deploy on an n1-highmem-8 machine with more memory', consequence: 'Same server, same port, same failed checks, bigger bill.', sim: only([text('deploy log', [{ v: 'health check on :8080: no answer', tone: 'bad' }])]) },
        { id: 'retry', label: 'Deploy again with a longer startup timeout', consequence: 'A longer wait helps a model that loads slowly. This server is up but listens on 5000, so every check on 8080 fails again.', sim: only([text('deploy log', [{ v: 'health check on :8080: no answer', tone: 'bad' }])]) },
      ],
      correct: 'health', why: 'Agent Platform sends health checks and requests to the port it sets in AIP_HTTP_PORT, 8080 by default, and needs 200 OK on the health route before it routes traffic.' },
    { id: 'box-cpr', from: 'risk', report: 'The scikit-learn loan model returns 0.73. Officers need approve, refer or decline, with a reason. Branch, web and phone apps all call the model.',
      ask: 'How is the loan model served?',
      before: only([text('endpoint reply today', [{ k: 'prediction', v: '0.73' }, { k: 'decision', v: 'none' }])]),
      options: [
        { id: 'prebuilt', label: 'The prebuilt scikit-learn container, as for any scikit-learn model', consequence: 'It returns 0.73. Each of three apps maps it to a decision its own way, and two disagree.', sim: only([table('one applicant, three apps', ['app', 'decision'], [['branch', 'approve'], ['web', 'refer'], ['phone', 'approve']], { rowTones: [null, 'bad', null] })]) },
        { id: 'cpr', label: 'A custom inference routine with a postprocess step', consequence: 'Every app gets the same answer: refer, debt to income above 45%. No server written by hand.', sim: only([text('endpoint reply', [{ k: 'prediction', v: '0.73' }, { k: 'decision', v: 'refer', tone: 'good' }, { k: 'reason', v: 'debt to income above 45%', tone: 'good' }])]) },
        { id: 'custom', label: 'A custom container with a server written from scratch', consequence: 'It works, after you write and maintain the server the routine would have given you.', sim: only([bill('Server code you own', '700 lines', 'warn')]) },
      ],
      correct: 'cpr', why: 'scikit-learn alone would mean the prebuilt container. The postprocess step changes it: a custom inference routine adds pre and postprocessing around the model without writing a server or a Dockerfile.' },
    { id: 'box-deps', from: 'ops', report: 'care-forms, a scikit-learn model on the prebuilt image: prediction failed, libtesseract not found. The model needs that system library to read scanned prescriptions.',
      ask: 'What serves Care\'s form reader?',
      before: only([text('prediction log', [{ v: 'ImportError: libtesseract.so.5', tone: 'bad' }])]),
      options: [
        { id: 'custom', label: 'A custom container whose Dockerfile installs Tesseract', consequence: 'The image carries the system library. Scans are read and scored.', sim: only([text('prediction log', [{ v: 'scan read, 212 fields', tone: 'good' }])]) },
        { id: 'prebuilt', label: 'Redeploy on the newest prebuilt scikit-learn image', consequence: 'Newer, and it still ships no Tesseract: 100% of scans fail on import.', sim: only([text('prediction log', [{ v: 'ImportError: libtesseract.so.5', tone: 'bad' }])]) },
        { id: 'cpr', label: 'A custom inference routine listing the Tesseract Python package', consequence: 'The routine installs Python packages, not the system library they call. The same ImportError fails 100% of scans.', sim: only([text('prediction log', [{ v: 'ImportError: libtesseract.so.5', tone: 'bad' }])]) },
      ],
      correct: 'custom', why: 'A dependency the prebuilt image lacks is a reason for a custom container: you install what the model needs.' },
    { id: 'box-tf', from: 'cost', report: 'Market\'s TensorFlow model needs an endpoint. An engineer quoted two weeks to build a serving server, at $900 a day. The model takes rows and returns a score.',
      ask: 'What serves the TensorFlow model?',
      before: only([bill('Quote', '$9,000', 'warn')]),
      options: [
        { id: 'prebuilt', label: 'The prebuilt TensorFlow container', consequence: 'No server to build. The optimized TensorFlow runtime is there too, at no extra charge.', sim: only([bill('Build cost', '$0', 'good')]) },
        { id: 'custom', label: 'A custom container running open source TensorFlow Serving', consequence: 'The quoted two weeks, and it serves slower than the optimized runtime the prebuilt container already has.', sim: only([bill('Build cost', '$9,000', 'bad')]) },
        { id: 'cpr', label: 'A custom inference routine around the TensorFlow model', consequence: 'Less than two weeks, but still code with nothing to do.', sim: only([bill('Build cost', '$2,700', 'warn')]) },
      ],
      correct: 'prebuilt', why: 'TensorFlow has prebuilt containers, including an optimized runtime that serves faster and cheaper than open source TensorFlow Serving.' },
    { id: 'box-x-care', exam: true, from: 'ops', report: 'Tycho Care\'s triage scorer is a scikit-learn model saved as model.joblib. The triage app already sends the numbers the model reads and turns its probability into a queue itself. Kepler must have it answering on an Agent Platform endpoint by Friday. Care\'s security team wants as few images as possible that the team builds and keeps up to date itself, and nobody on the two person team has time to look after one. Both engineers know Docker well.',
      ask: 'What should you do?',
      before: only([text('triage model files', [{ k: 'file', v: 'gs://tycho-care-models/triage/v1/model.joblib' }, { k: 'framework', v: 'scikit-learn' }, { k: 'request', v: '14 numbers' }, { k: 'reply', v: 'one probability' }])]),
      options: [
        { id: 'prebuilt', label: 'The prebuilt scikit-learn container, pointed at model.joblib', consequence: 'Point it at model.joblib and deploy. Live on Wednesday, and Google builds the image the server runs in.', sim: only([tiles(tile('Days to live', '2', 'good', 'by Friday'), tile('Images the team builds', '0', 'good', '0'))]) },
        { id: 'custom', label: 'Build a custom container with your own server and Dockerfile', consequence: 'Docker skills get it live the Tuesday after, and from then on the team builds and looks after its own image.', sim: only([tiles(tile('Days to live', '8', 'bad', 'by Friday'), tile('Images the team builds', '1', 'bad', '0'))]) },
        { id: 'cpr', label: 'A custom inference routine wrapped around the model', consequence: 'The SDK builds an image from the routine, which has nothing to pre or postprocess. The image is still the team\'s to rebuild and look after.', sim: only([tiles(tile('Days to live', '4', 'warn', 'by Friday'), tile('Images the team builds', '1', 'bad', '0'))]) },
        { id: 'tf', label: 'Retrain it in TensorFlow and use the prebuilt TensorFlow container', consequence: 'Google builds that image too, but rewriting and checking the model takes two weeks. Friday passes with nothing live.', sim: only([tiles(tile('Days to live', '14', 'bad', 'by Friday'), tile('Images the team builds', '0', 'good', '0'))]) },
      ],
      correct: 'prebuilt', why: 'scikit-learn has a prebuilt container that already answers the health and predict routes, and nothing runs around this model. A custom container or a routine gives the team an image of its own to look after, and a rewrite in another framework misses Friday. Knowing Docker is not a reason to build one.' },
    { id: 'box-x-bank', exam: true, from: 'job', report: 'Tycho Bank\'s credit limit model is an XGBoost model. The branch, web and phone apps each send a customer\'s raw income and a merchant category code, which the model cannot read until the code is mapped through a lookup file and income is scaled as in training. Each app wants a limit band back, not a raw score. The team writes Python every day but has never written a web server, and the model must be live in two weeks.',
      ask: 'Which approach meets these requirements?',
      before: only([table('what the model needs, against what arrives', ['field', 'app sends', 'model reads'], [['income', '$58,000', 0.41], ['merchant code', '5732', 'electronics'], ['reply', 'limit band', '0.62']], { rowTones: ['warn', 'warn', 'warn'] })]),
      options: [
        { id: 'cpr', label: 'A custom inference routine with preprocess and postprocess steps', consequence: 'Python in a Predictor class maps the code, scales income and turns 0.62 into band C. The routine builds the server and image. Live in eight days.', sim: only([text('endpoint reply', [{ k: 'score', v: '0.62' }, { k: 'limit band', v: 'C', tone: 'good' }]), bill('Days to live', '8', 'good', '14 or fewer')]) },
        { id: 'prebuilt', label: 'The prebuilt XGBoost container, with each app doing its own mapping', consequence: 'Live in two days. Three apps now scale income and pick bands three ways, and two disagree on the same customer.', sim: only([table('one customer, three apps', ['app', 'band'], [['branch', 'C'], ['web', 'B'], ['phone', 'C']], { rowTones: [null, 'bad', null] })]) },
        { id: 'custom', label: 'A custom container with a web server written by the team', consequence: 'It can do everything, once a team that has never written a web server builds one, its health route and its Dockerfile. Five weeks.', sim: only([bill('Days to live', '35', 'bad', '14 or fewer')]) },
        { id: 'retrain', label: 'Retrain on raw income and codes, then serve from the prebuilt container', consequence: 'The apps\' fields now fit, in ten days, and the endpoint still replies 0.62. Each app turns that into a band its own way.', sim: only([table('one customer, three apps', ['app', 'band'], [['branch', 'C'], ['web', 'C'], ['phone', 'B']], { rowTones: [null, null, 'bad'] })]) },
      ],
      correct: 'cpr', why: 'XGBoost alone would mean the prebuilt container. Code before and after the model changes it: a custom inference routine adds preprocess and postprocess steps in Python and builds the server for you. Mapping in each app splits one answer three ways, retraining on raw fields still leaves each app to make its own band, and a hand written server is what this team cannot build in time.' },
    { id: 'box-x-local', exam: true, from: 'ops', report: 'Tycho Freight\'s damage photo model needs its photos scaled and cropped first, so Kepler wrote a custom inference routine for it. Each try means pushing the image, uploading the model and deploying it to an endpoint, about 25 minutes, and every try so far ends with the replica failing its health checks. There were six tries yesterday, and the deploy shows no reason. Freight wants it fixed today, and the endpoint must keep this routine and what it does.',
      ask: 'What should you do next?',
      before: only([text('deploy log, damage photo model', [{ k: '09:10', v: 'try 4: health check failed', tone: 'bad' }, { k: '09:37', v: 'try 5: health check failed', tone: 'bad' }, { k: '10:04', v: 'try 6: health check failed', tone: 'bad' }])]),
      options: [
        { id: 'local', label: 'Run the routine on a local endpoint with the SDK and read its logs', consequence: 'On Kepler\'s laptop the container starts in a minute, fails its health check, and the logs name a wrong model path. Fixed and checked locally, it deploys on the next try.', sim: only([tiles(tile('Minutes per try', 'about 2', 'good'), tile('Cloud deploys to fix it', '1', 'good'))]) },
        { id: 'timeout', label: 'Give the deploy a longer timeout so the replica has more time to start up', consequence: 'Each try now waits 45 minutes before failing the same way.', sim: only([tiles(tile('Minutes per try', '45', 'bad'))]) },
        { id: 'prebuilt', label: 'Switch to the prebuilt PyTorch container', consequence: 'It starts and answers, with no scaling or cropping: photos arrive raw and the damage scores are wrong. The routine is gone.', sim: only([tiles(tile('Photos scaled before scoring', 'none', 'bad', 'all'))]) },
        { id: 'replicas', label: 'Deploy with three replicas so one of them passes', consequence: 'Three replicas fail the same check at once.', sim: only([tiles(tile('Replicas passing health checks', '0 of 3', 'bad'))]) },
      ],
      correct: 'local', why: 'A custom inference routine can run on a local endpoint from the Agent Platform SDK: run the health check, send a test request and print the container logs in a minute or two. A cloud deploy takes far longer and hides the reason. A longer timeout or more replicas repeat the same fault, and the prebuilt container drops the preprocessing the model needs.' },
  ],
  clue: {
    scenario: 'Freight\'s new model is [[torch]]. It needs [[nothing]]: rows in, a score out. Tobi has [[days]]. The team [[docker]]. Mirae trained it [[gpus]].',
    phrases: [
      { id: 'torch', text: 'a PyTorch 2.4 file', owner: 'job', why: 'PyTorch has a prebuilt inference container.' },
      { id: 'nothing', text: 'no code around it', owner: 'job', alt: 'cost', why: 'There is no pre or postprocessing, so nothing calls for a custom container or routine.' },
      { id: 'days', text: 'three days', owner: 'speed', why: 'A prebuilt one is the fastest way to a live endpoint.' },
      { id: 'docker', text: 'knows Docker well', owner: null, why: 'Being able to build one is not a reason to.' },
      { id: 'gpus', text: 'on four GPUs', owner: null, why: 'Training hardware does not pick how a model is served.' },
    ],
    verdict: 'The prebuilt PyTorch container: no server code to write.',
  },
};

// ---------- Level 3: Model Registry ----------

const VERS = ['version', 'aliases', 'AUC, held back', 'false alarms per 100k'];
const registry: Idea = {
  id: 'registry',
  idea: 'Every model lives in Model Registry as numbered versions with their evaluations. Aliases like default and champion point at one version each, so a rollback is moving a pointer.',
  nearMiss: 'Every model lives in Model Registry as numbered versions with their evaluations. Aliases like default and champion hold a copy of one version each, so a rollback is copying the old files back.',
  runnerUp: 'Upload the old file again as a new version',
  facts: ['D12', 'D13', 'D32', 'D36'],
  part: 'Model Registry: fraud model versions, with champion and default aliases',
  attempt: {
    setup: 'Monday, fraud v3 went live. By Tuesday false alarms have doubled: 960 in 100,000 swipes, not 480. Customers are declined at dinner. v2 is still in Model Registry, Agent Platform\'s list of models and their versions, with its evaluation. Tycho\'s deploy step always deploys the version carrying the alias champion.',
    ask: 'How do you put v2 back?',
    before: only([
      table('fraud model in Model Registry', VERS, [['v1', '', 0.89, 510], ['v2', '', 0.91, 480], ['v3', 'default, champion', 0.93, 960]], { rowTones: [null, null, 'bad'], cellTones: { '2,3': 'bad' }, note: 'v3\'s 960 is live; its 0.93 was on held back rows.' }),
      bill('Declined customers since Monday', '1,140', 'bad')]),
    options: [
      { id: 'version', label: 'Find v2\'s file and upload it again as a new version, v4',
        consequence: 'Finding the file takes the afternoon. Now v2 and v4 are one model under two numbers, and v4 has no evaluation attached. False alarms run high until 7 pm.',
        sim: only([table('fraud model in Model Registry', VERS, [['v2', '', 0.91, 480], ['v3', 'default', 0.93, 960], ['v4', 'champion', 'none', 'none']], { rowTones: [null, null, 'warn'] }), bill('Back to normal', '7:00 pm', 'warn')]) },
      { id: 'newmodel', label: 'Register v2\'s file as a separate model, fraud-rollback',
        consequence: 'The endpoint now serves a model with no history: no versions, no evaluation, no link to the data it learned from. Next month nobody knows which fraud model is real.',
        sim: only([table('Model Registry', ['model', 'versions', 'evaluation'], [['fraud', 'v1, v2, v3', 'yes'], ['fraud-rollback', 'v1', 'none']], { rowTones: [null, 'bad'] })]) },
      { id: 'alias', label: 'Move the champion alias from v3 back to v2 and rerun the deploy step',
        consequence: 'In 6 minutes the endpoint serves v2 again. v3 stays in the registry with its numbers, for Mirae to study.',
        sim: sim([n('reg', 'Model Registry', 'champion: v2', 'good'), n('dep', 'Deploy step', 'deploys champion'), n('ep', 'Endpoint', 'serving v2', 'good')],
          [e('reg', 'dep', 2, 'good', 'v2'), e('dep', 'ep', 2, 'good')], undefined,
          [table('fraud model in Model Registry', VERS, [['v2', 'default, champion', 0.91, 480], ['v3', '', 0.93, 960]], { rowTones: ['good', null] }), bill('Back to normal', '6 minutes', 'good')]) },
    ],
    correct: 'alias',
    runnerUp: 'version',
    why: 'An alias sits on one version at a time and can be moved, so a rollback moves a pointer instead of rebuilding a model. Uploading the file again also works, slower, and leaves one model under two numbers with no evaluation.',
  },
  incidents: [
    { id: 'reg-retrain', from: 'quality', report: 'I retrained fraud on April swipes. Same features, same label, AUC 0.92 on May. Where does it go, and does it go live today?',
      ask: 'Where does the retrained model go?',
      before: only([table('fraud model', VERS, [['v2', 'default, champion', 0.91, 480], ['new', '?', 0.92, 470]], { rowTones: [null, 'warn'] })]),
      options: [
        { id: 'alias', label: 'Upload it and give it the champion alias now', consequence: 'The deploy step ships it tonight, before anyone compares it with v2 on the same rows or watches it live.', sim: only([bill('Checked before live', 'no', 'bad')]) },
        { id: 'newmodel', label: 'Register it as a new model, fraud-april', consequence: 'Now two fraud models exist side by side, and v2 and this one never appear in one history.', sim: only([bill('Fraud models', '2', 'bad')]) },
        { id: 'version', label: 'Upload it as v3 of the fraud model; champion stays on v2 for now', consequence: 'v3 sits beside v2 with its evaluation. Champion moves only after it is compared and rolled out.', sim: only([table('fraud model', VERS, [['v2', 'default, champion', 0.91, 480], ['v3', '', 0.92, 470]], { rowTones: [null, 'good'] })]) },
      ],
      correct: 'version', why: 'Same problem, same label: a new version of the same model, so its history and evaluation sit together. The champion alias moves when it has earned it.' },
    { id: 'reg-loan', from: 'job', report: 'Asked: predict whether a loan is repaid, from income, debts and history. Mirae wants to file it as fraud version 7, to keep things tidy.',
      ask: 'Where does the loan model go?',
      before: only([table('two models', ['model', 'label', 'inputs'], [['fraud', 'fraud or not', 'swipes'], ['loan', 'repaid or not', 'income, debts']], { label: 1 })]),
      options: [
        { id: 'version', label: 'Fraud version 7', consequence: 'The fraud model\'s default alias could now point at a loan model. One mistaken alias move, and checkout asks a loan model about swipes.', sim: only([bill('Risk of serving the wrong problem', 'one alias move', 'bad')]) },
        { id: 'newmodel', label: 'A new model in the registry: loan-default', consequence: 'Its own versions, its own aliases, its own evaluations. Fraud stays fraud.', sim: only([table('Model Registry', ['model', 'versions'], [['fraud', 'v1 to v6'], ['loan-default', 'v1']], { rowTones: [null, 'good'] })]) },
        { id: 'alias', label: 'Fraud version 7 with an alias, loan', consequence: 'Two problems still share one model\'s versions and its default.', sim: only([bill('Problems in one model', '2', 'bad')]) },
      ],
      correct: 'newmodel', why: 'A version is the same model retrained. A different label is a different model, so it gets its own registry entry.' },
    { id: 'reg-eval', from: 'quality', report: 'Version 5 says AUC 0.94, version 4 says 0.92, each from the evaluation saved with it in Model Registry. Mirae wants the better one as champion today.',
      ask: 'How do you compare v4 and v5?',
      before: only([table('fraud versions', ['version', 'AUC', 'scored on'], [['v4', 0.92, 'March'], ['v5', 0.94, 'April']])]),
      options: [
        { id: 'eval', label: 'Evaluate both on the same held back swipes', consequence: 'On the same May rows: v4 0.92, v5 0.92. April was an easy month. Both results sit on their versions.', sim: only([table('same May rows', ['version', 'AUC'], [['v4', 0.92], ['v5', 0.92]], { rowTones: ['good', 'good'] })]) },
        { id: 'alias', label: 'Give v5 the champion alias; 0.94 beats 0.92', consequence: 'Champion moves on numbers from different months. Nobody can say v5 is better.', sim: only([bill('Compared on the same rows', 'no', 'bad')]) },
        { id: 'version', label: 'Retrain v4 on April swipes so the months match', consequence: 'A third model to compare, still not scored on shared rows.', sim: only([bill('Versions to compare', '3', 'warn')]) },
      ],
      correct: 'eval', why: 'Two scores compare only on the same rows. Model Registry lets you run an evaluation from each version and keeps it attached.' },
    { id: 'reg-default', from: 'ops', report: 'loan-app\'s nightly batch job names the fraud model with no version and got v1, which is two years old. Tycho shipped v3 as champion last month.',
      ask: 'What do you change?',
      before: only([table('fraud model', ['version', 'aliases'], [['v1', 'default'], ['v3', 'champion']])]),
      options: [
        { id: 'default', label: 'Move the default alias to v3', consequence: 'Tonight\'s job names no version and gets v3. v1 stays for the record.', sim: only([table('fraud model', ['version', 'aliases'], [['v1', ''], ['v3', 'default, champion']], { rowTones: [null, 'good'] })]) },
        { id: 'delete', label: 'Delete v1', consequence: 'The default moves to the newest version left, v3, and v1 with its evaluation is gone for good.', sim: only([table('fraud model', ['version', 'aliases'], [['v3', 'default, champion']], { note: 'v1 and its history deleted.' })]) },
        { id: 'version', label: 'Upload v3 again so it is the newest', consequence: 'A duplicate version, and the default still sits on v1.', sim: only([bill('Default on', 'v1', 'bad')]) },
      ],
      correct: 'default', why: 'A command or batch job that names no version uses whatever carries the default alias. Move the alias; never delete history to move it.' },
    { id: 'reg-bqml', from: 'cost', report: 'Market\'s returns model lives in BigQuery ML. An engineer quoted a week to export it and rebuild it for the registry, at $900 a day.',
      ask: 'How does the BigQuery ML model get into Model Registry?',
      before: only([bill('Quote', '$4,500', 'warn')]),
      options: [
        { id: 'export', label: 'Export it from BigQuery ML to Cloud Storage and upload it', consequence: 'A week of work and a copy that drifts from the one in BigQuery.', sim: only([bill('Cost', '$4,500', 'bad')]) },
        { id: 'register', label: 'Register the BigQuery ML model in Model Registry directly', consequence: 'One option on CREATE MODEL. It appears as a version, ready to evaluate or deploy.', sim: only([bill('Cost', 'one line of SQL', 'good')]) },
        { id: 'custom', label: 'Rebuild it in a custom container', consequence: 'Weeks, for a model that already works where it is.', sim: only([bill('Cost', '$9,000', 'bad')]) },
      ],
      correct: 'register', why: 'BigQuery ML models can be registered in Model Registry without exporting them, so they are versioned beside every other model.' },
    { id: 'reg-x-freight', exam: true, from: 'ops', report: 'Tycho Freight\'s delivery time model has eight versions in Model Registry. Every hour, dispatch\'s planner starts a batch inference job over the waiting parcels, and the job names the model without a version. The analysts\' nightly batch jobs read whichever version carries the alias champion, and the auditors have frozen those jobs on the current champion until month end. Version 8 passed its evaluation on the same held back parcels as version 7, and Mirae wants dispatch on it today. Each hourly job scores about 80,000 parcels.',
      ask: 'What should you do?',
      before: only([table('delivery time model in Model Registry', ['version', 'aliases', 'error, held back', 'used by'], [['v7', 'default, champion', '41 min', 'dispatch planner, analysts\' jobs'], ['v8', '', '33 min', 'nobody yet']], { rowTones: [null, 'warn'] })]),
      options: [
        { id: 'default', label: 'Move the default alias to v8 and leave champion on v7', consequence: 'The planner\'s next hourly job names no version and gets v8. The analysts\' jobs still read champion, v7, until the audit ends.', sim: only([table('delivery time model in Model Registry', ['version', 'aliases'], [['v7', 'champion'], ['v8', 'default']], { rowTones: [null, 'good'] })]) },
        { id: 'alias', label: 'Move both the default and champion aliases to v8, as a normal release does', consequence: 'Dispatch gets v8 within the hour, and so do tonight\'s analyst jobs, which the auditors froze on v7. The audit fails.', sim: only([bill('Batch jobs on the frozen version', 'no', 'bad', 'yes')]) },
        { id: 'newmodel', label: 'Register v8\'s file as a new model and point the planner\'s job at it', consequence: 'Dispatch moves, and v8 now has no history beside v1 to v7. Next month nobody can trace which delivery model dispatch runs.', sim: only([table('Model Registry', ['model', 'versions'], [['delivery time', 'v1 to v7'], ['delivery time v8', 'v1']], { rowTones: [null, 'bad'] })]) },
        { id: 'wait', label: 'Wait for the audit to end, then move both aliases to v8 together', consequence: 'The audit is safe, and dispatch plans on v7 until month end, one weaker hourly run after another. Today fails.', sim: only([bill('Dispatch on v8', 'at month end', 'bad', 'today')]) },
      ],
      correct: 'default', why: 'A batch job that names the model with no version runs whatever carries the default alias, and each alias moves between versions on its own. Moving default moves dispatch\'s next job and leaves champion, and the frozen analyst jobs, where they are. Moving both breaks the audit, waiting for the audit misses today, and a separate model breaks the history.' },
    { id: 'reg-x-bank', exam: true, from: 'risk', report: 'Tycho Bank\'s money laundering model is a BigQuery ML model that analysts retrain each month with CREATE MODEL. The platform team wants every model in Model Registry, with versions and evaluations side by side, so the model risk team can approve releases in one place. The bank\'s data policy, quoted here, applies to this model. The analysts write only SQL, and the model scores about 9 million transfers a month.',
      ask: 'Which approach meets these requirements?',
      before: only([text('Data policy 7.1', [{ v: 'Models trained on transfer data may not be exported out of BigQuery or copied to Cloud Storage.' }]), tiles(tile('Model', 'BigQuery ML'), tile('Retrained', 'monthly, in SQL'))]),
      options: [
        { id: 'register', label: 'Register the BigQuery ML model in Model Registry as part of CREATE MODEL', consequence: 'One option on CREATE MODEL. Each monthly retrain appears as a new version with its evaluation, and nothing leaves BigQuery.', sim: only([table('Model Registry', ['model', 'versions', 'source'], [['aml-transfers', 'v1 to v6', 'BigQuery ML']], { rowTones: ['good'] })]) },
        { id: 'export', label: 'Export each month\'s model to Cloud Storage and upload it to Model Registry', consequence: 'Versions appear in the registry, from a Cloud Storage copy, which the data policy forbids.', sim: only([bill('Copies outside BigQuery', '1 a month', 'bad', '0')]) },
        { id: 'table', label: 'Keep CREATE MODEL as it is, and write each month\'s ML.EVALUATE output to a release table the risk team reads', consequence: 'Nothing leaves BigQuery and the analysts stay in SQL. But this model is approved from a table and every other model from Model Registry: two places, not one.', sim: only([bill('Places the risk team approves from', '2', 'bad', '1')]) },
        { id: 'custom', label: 'Rebuild the model as a Python training job that uploads each version', consequence: 'A registry entry every month, and analysts who write only SQL can no longer retrain their own model.', sim: only([bill('Who can retrain it', 'Python engineers', 'bad', 'the analysts')]) },
      ],
      correct: 'register', why: 'BigQuery ML models can be registered in Model Registry without exporting them, so they are versioned beside every other model. Exporting breaks the policy, a Python rebuild takes the model away from its SQL owners, and a release table leaves this model outside the registry. The transfer volume decides nothing.' },
    { id: 'reg-x-copy', exam: true, from: 'risk', report: 'Tycho Bank is opening card accounts in the EU. Its fraud model, a PyTorch network on a prebuilt container, has seven versions in Model Registry in us-central1, and version 7 is the champion after a year of tuning on 40 million swipes. A new rule says EU customers\' swipes may be sent to and scored only in europe-west4. The EU launch has three weeks of swipes so far, 31 of them fraud. The platform team wants Google to run the serving, with no server of its own to patch.',
      ask: 'What should you do?',
      before: only([tiles(tile('Champion', 'version 7, us-central1'), tile('EU swipes so far', '3 weeks, 31 fraud'), tile('EU swipes scored in', 'europe-west4 only'))]),
      options: [
        { id: 'copy', label: 'Copy version 7 to europe-west4 with Model Registry and deploy it there', consequence: 'The copy arrives with the same files and container, ready to deploy, though without its aliases, so Mirae marks it champion again. EU swipes go to the europe-west4 endpoint and are scored there.', sim: only([tiles(tile('EU swipes scored in', 'europe-west4', 'good', 'europe-west4 only'), tile('Frauds caught, held back', '84 in 100', 'good'))]) },
        { id: 'retrain', label: 'Train a new EU model in europe-west4 on the EU swipes', consequence: 'It stays in the region, and it learns from 31 frauds. It catches 52 in 100 where the champion catches 84.', sim: only([tiles(tile('Frauds caught, held back', '52 in 100', 'bad', '84, like the champion'))]) },
        { id: 'private', label: 'Keep the us-central1 endpoint and call it from the EU app over a private connection', consequence: 'The traffic never crosses the internet, and every EU swipe is still scored in Iowa. The rule fails.', sim: only([tiles(tile('EU swipes scored in', 'us-central1', 'bad', 'europe-west4 only'))]) },
        { id: 'gke', label: 'Export version 7 and serve it from a model server on GKE in europe-west4', consequence: 'Residency holds, and the team now ships and patches its own server and cluster. The managed serving rule fails.', sim: only([tiles(tile('Servers the team patches', '1 cluster', 'bad', 'none'))]) },
      ],
      correct: 'copy', why: 'A model that works in one region can be copied to another with Model Registry, with no retraining, and served there on a managed endpoint, so EU swipes are processed only in the EU region. A copy keeps no aliases, so they are set again. Retraining on three weeks of EU swipes throws away the champion, a private connection still scores in Iowa, and a server of your own breaks the managed rule.' },
  ],
  clue: {
    scenario: 'Fraud v4 went live [[time]] and [[alarms]]. v3 is [[kept]]. The deploy step [[follows]]. The team keeps [[files]].',
    phrases: [
      { id: 'time', text: 'at 9:05 on Monday', owner: null, why: 'When it shipped does not change the way back.' },
      { id: 'alarms', text: 'false alarms doubled', owner: 'risk', why: 'Customers are being declined.' },
      { id: 'kept', text: 'still in Model Registry with its evaluation', owner: 'cost', alt: 'speed', why: 'V3 exists, evaluated, so nothing needs rebuilding.' },
      { id: 'follows', text: 'deploys whatever carries the champion alias', owner: 'speed', why: 'One alias move and one rerun, minutes.' },
      { id: 'files', text: 'every model file in Cloud Storage', owner: null, why: 'The files exist, but uploading one again is the slow way.' },
    ],
    verdict: 'Move the champion alias back to v3; the deploy step does the rest.',
  },
};

// ---------- Level 4: rollout ----------

const split = (oldName: string, oldPct: number, newName: string, newPct: number, tone: Tone = 'good') =>
  tiles(tile(oldName, `${oldPct}% of swipes`), tile(newName, `${newPct}% of swipes`, tone));

const rollout: Idea = {
  id: 'rollout',
  idea: 'A new version meets live traffic a slice at a time: a canary on the same endpoint, 5% then 100. An A/B test compares an outcome; a shadow sees traffic but decides nothing.',
  nearMiss: 'A new version meets live traffic a slice at a time: a canary on the same endpoint, 5% then 100. A shadow compares an outcome; an A/B test sees traffic but decides nothing.',
  runnerUp: 'A 50/50 A/B test for two weeks',
  facts: ['D14', 'D15', 'D13'],
  part: 'A traffic split on the fraud endpoint',
  attempt: {
    setup: 'Fraud v4 beat v3 on the same held back swipes: 86 frauds caught in 100 against 84, the same false alarms. Those rows are last month. Tycho Bank sees 1.2 million swipes a day, and today\'s are not last month\'s. Both versions can be deployed to the one fraud endpoint.',
    ask: 'How does v4 go live?',
    before: only([table('same held back swipes', ['version', 'caught of 100', 'false alarms per 100k'], [['v3', 84, 480], ['v4', 86, 480]], { rowTones: [null, 'good'] }), split('v3', 100, 'v4', 0, 'idle')]),
    options: [
      { id: 'ab', label: 'Split 50/50 between v3 and v4 for two weeks, then compare',
        consequence: 'Half of all customers meet a version no live swipe has tested yet. The comparison is solid. Had v4 misbehaved, 600,000 swipes a day would have met it.',
        sim: only([split('v3', 50, 'v4', 50, 'warn'), bill('Swipes exposed on day one', '600,000', 'bad', 'a few')]) },
      { id: 'shadow', label: 'Send v4 a copy of every swipe for two weeks; only v3\'s answers are used',
        consequence: 'No customer meets v4, and its answers are logged beside v3\'s. Two weeks later it still decides nothing. Tobi moves his date twice.',
        sim: only([split('v3', 100, 'v4 copy, unused', 100, 'warn'), bill('Days until v4 decides', '14 or more', 'warn', 'this week')]) },
      { id: 'canary', label: 'Deploy v4 to the same endpoint with 5% of traffic, watch a day, then 100',
        consequence: '60,000 swipes reach v4 on day one. Its false alarms and speed match v3, so Wednesday it takes 100%. Had it misbehaved, 5% would have seen it for a day.',
        sim: sim([n('pos', 'Checkout', '1.2 million a day'), n('ep', 'Fraud endpoint', 'split 95 / 5'), n('v3', 'v3', '95%'), n('v4', 'v4', '5%', 'good')],
          [e('pos', 'ep', 3), e('ep', 'v3', 3), e('ep', 'v4', 1, 'good')], undefined,
          [table('day one, live', ['version', 'swipes', 'false alarms per 100k', 'slowest 1 in 20'], [['v3', '1,140,000', 478, '61 ms'], ['v4', '60,000', 483, '63 ms']], { rowTones: [null, 'good'] })]) },
    ],
    correct: 'canary',
    runnerUp: 'ab',
    why: 'v4 already won on held back rows, so what is left is the risk of the live world. A canary shows that risk to 5% of swipes and moves forward in a day. A 50/50 A/B test is for comparing an outcome, and it shows half the customers.',
  },
  incidents: [
    { id: 'roll-ab', from: 'job', report: 'Asked: which of two recommendation versions sells more? Both passed offline. Market wants a sales number from real shoppers in two weeks, not a guess.',
      ask: 'How do the two versions go out?',
      before: only([table('offline', ['version', 'held back score'], [['rec-a', 0.31], ['rec-b', 0.32]]), bill('Basket value, live', 'unknown')]),
      options: [
        { id: 'canary', label: 'rec-b at 5%, then 100', consequence: 'After two weeks rec-b has 5% of the baskets: too few to say which sells more.', sim: only([split('rec-a', 95, 'rec-b', 5, 'warn')]) },
        { id: 'ab', label: 'Split 50/50 for two weeks and compare basket value', consequence: 'Each version sees half the shoppers. rec-b\'s baskets are $3.10 bigger, and the gap holds across both weeks.', sim: only([table('two weeks, live', ['version', 'shoppers', 'basket value'], [['rec-a', '410,000', '$48.20'], ['rec-b', '409,000', '$51.30']], { rowTones: [null, 'good'] })]) },
        { id: 'shadow', label: 'Shadow rec-b for two weeks and log what it would show', consequence: 'Nobody sees rec-b\'s picks, so nobody buys from them. There is no sales number.', sim: only([bill('Sales measured for rec-b', '0', 'bad')]) },
      ],
      correct: 'ab', why: 'The question is which version wins on an outcome only real shoppers produce. An A/B test splits traffic evenly enough to measure it.' },
    { id: 'roll-shadow', from: 'risk', report: 'This loan model has never decided for a real person. The regulator wants two weeks of its live answers reviewed before any applicant gets one.',
      ask: 'How does the loan model meet live applications?',
      before: only([bill('Live answers reviewed', '0')]),
      options: [
        { id: 'shadow', label: 'A shadow deployment: it decides nothing', consequence: 'Two weeks of its answers sit beside the real decisions. Reviewers find it refuses self employed applicants twice as often.', sim: only([table('shadow, two weeks', ['group', 'current refuses', 'new model would refuse'], [['employed', '12%', '11%'], ['self-employed', '13%', '26%']], { rowTones: [null, 'bad'] })]) },
        { id: 'canary', label: 'A 5% canary, then 100%',consequence: '5% of applicants get a decision from an unreviewed model. The regulator said none.', sim: only([bill('Applicants decided by it', '5%', 'bad', '0')]) },
        { id: 'ab', label: 'A 50/50 A/B test for two weeks',consequence: 'Half of all applicants are decided by it.', sim: only([bill('Applicants decided by it', '50%', 'bad', '0')]) },
      ],
      correct: 'shadow', why: 'When no person may get an answer from the new model yet, a shadow sees live traffic and decides nothing. Its answers are reviewed first.' },
    { id: 'roll-back', from: 'ops', report: 'canary fraud-v5 at 5%, 3 hours in: slowest 1 in 20 at 240 ms (v4: 61). False alarms twice v4\'s.',
      ask: 'What now?',
      before: only([table('canary, 3 hours', ['version', 'share', 'false alarms per 100k', 'slowest 1 in 20'], [['v4', '95%', 480, '61 ms'], ['v5', '5%', 990, '240 ms']], { rowTones: [null, 'bad'] })]),
      options: [
        { id: 'ramp', label: 'Go to 100%; v5 beat v4 offline', consequence: 'Every customer now waits 240 ms and twice the false alarms.', sim: only([bill('Customers on v5', '100%', 'bad')]) },
        { id: 'rollback', label: 'Set v5\'s share to 0 and v4\'s to 100, then find out why', consequence: 'In a minute every swipe is back on v4. 5% of swipes met v5 for 3 hours.', sim: only([split('v4', 100, 'v5', 0), bill('Swipes that met v5', '17,000', 'warn')]) },
        { id: 'hold', label: 'Hold v5 at 5% for another day to be sure', consequence: 'Another 60,000 swipes meet a version that is already slow and twice as wrong.', sim: only([bill('More swipes on v5', '60,000', 'bad')]) },
      ],
      correct: 'rollback', why: 'This is what the canary is for. The split moves back to the old version, and the failure stays at 5%.' },
    { id: 'roll-lb', from: 'speed', report: 'The plan for v5: a second endpoint and a load balancer to send it 5% of swipes. Two days of network work, and Tobi wants v5 live tomorrow.',
      ask: 'How do you send v5 5%?',
      before: sim([n('pos', 'Checkout'), n('lb', 'Load balancer', 'to build', 'warn', true), n('ep1', 'Endpoint 1', 'v4'), n('ep2', 'Endpoint 2', 'v5', 'warn', true)], [e('pos', 'lb', 0), e('lb', 'ep1', 0), e('lb', 'ep2', 0)]),
      options: [
        { id: 'second', label: 'Build the second endpoint and load balancer as planned', consequence: 'Two days, and two endpoints to keep in step from now on.', sim: only([bill('Days', '2', 'warn')]) },
        { id: 'shadow', label: 'Shadow v5 instead', consequence: 'Live tomorrow, and v5 decides 0 swipes, so its effect on real decisions stays unmeasured.', sim: only([bill('Swipes decided by v5', '0', 'warn')]) },
        { id: 'canary', label: 'A 95 / 5 traffic split on the same endpoint', consequence: 'One setting on the endpoint. Checkout\'s address does not change.', sim: sim([n('pos', 'Checkout'), n('ep', 'Fraud endpoint', 'split 95 / 5', 'good'), n('v4', 'v4', '95%'), n('v5', 'v5', '5%', 'good')], [e('pos', 'ep', 3), e('ep', 'v4', 3), e('ep', 'v5', 1, 'good')]) },
      ],
      correct: 'canary', why: 'One endpoint can hold several deployed models with a traffic split that adds up to 100. No second endpoint, no load balancer.' },
    { id: 'roll-small', from: 'quality', report: 'Play\'s level picker sees 200 players a day. A 5% canary of picker-2 started today. Success is minutes played per player.',
      ask: 'How does the new level picker go out?',
      before: only([split('picker-1', 95, 'picker-2', 5, 'idle'), bill('Players on picker-2 in a week', '70')]),
      options: [
        { id: 'canary', label: 'Keep the 5% canary for a week', consequence: '70 players, and a difference you cannot tell from chance.', sim: only([bill('Difference', 'within noise', 'bad')]) },
        { id: 'ab', label: 'Split 50/50 for two weeks', consequence: '1,400 players each. picker-2 keeps players 9 minutes longer, clear of the noise.', sim: only([table('two weeks', ['version', 'players', 'minutes played'], [['picker-1', '1,400', 31], ['picker-2', '1,400', 40]], { rowTones: [null, 'good'] })]) },
        { id: 'shadow', label: 'Shadow picker-2', consequence: 'No player plays its levels, so minutes played cannot be measured.', sim: only([bill('Minutes measured', '0', 'bad')]) },
      ],
      correct: 'ab', why: 'A canary limits harm on big traffic. With 200 players a day, 5% measures nothing. A level picker hurts nobody, so an even split gets an answer.' },
    { id: 'roll-x-freight', exam: true, from: 'risk', report: 'Tycho Freight\'s delivery time model v9 beat v8 on the same held back parcels. Dispatch sends about 2 million requests a day to one endpoint. The operations lead\'s release rule, quoted here, applies to every new version. Tobi wants v9 deciding real deliveries this week, before the holiday rush starts. Both versions read the same features, and v9 is the same size as v8, so the replicas do not change.',
      ask: 'What should you do?',
      before: only([text('Release rule, operations', [{ v: 'A new version reaches at most 2 in 100 requests until it has run a full day, and a bad one is back off within minutes.' }]), table('same held back parcels', ['version', 'error'], [['v8', '41 min'], ['v9', '33 min']], { rowTones: [null, 'good'] })]),
      options: [
        { id: 'canary', label: 'v9 on the same endpoint at 2% for a day, then 100', consequence: '40,000 requests reach v9 on day one, with error and speed matching the held back rows. Thursday it takes 100%. A bad day would have been one setting to undo.', sim: only([split('v8', 98, 'v9', 2)]) },
        { id: 'ab', label: 'Split traffic 50/50 between v8 and v9 for two weeks', consequence: 'A strong comparison, and a million requests a day reach a version no live request has tested. The 2 in 100 rule fails.', sim: only([split('v8', 50, 'v9', 50, 'bad')]) },
        { id: 'shadow', label: 'Send v9 a copy of every request for two weeks; use only v8\'s answers', consequence: 'Nobody meets v9, and two weeks on it still decides nothing. This week fails.', sim: only([bill('Deliveries decided by v9 this week', '0', 'bad')]) },
        { id: 'second', label: 'A second endpoint for v9 behind a load balancer sending it 2%', consequence: 'The share is right, after a week of network work to put two endpoints behind one load balancer: v9 decides nothing this week.', sim: only([bill('Deliveries decided by v9 this week', '0', 'bad')]) },
      ],
      correct: 'canary', why: 'v9 already won offline; what is left is live risk. A canary on the same endpoint shows it to 2% and rolls back with one setting. A 50/50 split shows half the traffic, a shadow never decides this week, and a load balancer takes a week to rebuild what the endpoint already does.' },
    { id: 'roll-x-market', exam: true, from: 'job', report: 'Tycho Market has two search ranking versions, and both passed offline checks by the same small margin. Finance wants to know which one earns more per session, from real shoppers, at the review in three weeks. Market\'s analysts need about 30,000 sessions on each version to tell the two apart. Search gets 8,000 sessions a day, and a worse ranking only shows weaker results for a while.',
      ask: 'Which approach meets these requirements?',
      before: only([tiles(tile('Search sessions a day', '8,000'), tile('Needed per version', '30,000'), tile('Review', 'in 3 weeks'))]),
      options: [
        { id: 'ab', label: 'A 50/50 traffic split for three weeks, compared on revenue per session', consequence: '84,000 sessions each. The new ranking earns $0.41 more per session, and the gap holds across all three weeks.', sim: only([table('three weeks, live', ['version', 'sessions', 'revenue per session'], [['rank-1', '84,000', '$2.10'], ['rank-2', '84,000', '$2.51']], { rowTones: [null, 'good'] })]) },
        { id: 'canary', label: 'Canary the new version at 5% for three weeks, then decide', consequence: '8,400 sessions on the new version, under a third of what the analysts need. The difference cannot be told from chance.', sim: only([bill('Difference', 'within noise', 'bad')]) },
        { id: 'shadow', label: 'Shadow the new version and log the results it would have shown', consequence: 'No shopper sees its results, so nobody buys from them. There is no revenue number.', sim: only([bill('Revenue measured', '$0', 'bad')]) },
        { id: 'week', label: 'A 50/50 split for one week, then ship the one that earns more', consequence: '28,000 sessions each, just short of the 30,000 the analysts need. The gap they see cannot yet be told from chance.', sim: only([bill('Sessions per version', '28,000', 'bad', '30,000')]) },
      ],
      correct: 'ab', why: 'The question is an outcome only real shoppers produce, and low traffic with low harm calls for an even split, long enough to reach the sessions needed. One week gives 28,000 each, short of 30,000. A canary limits harm on big traffic but here measures too few sessions, and a shadow measures no revenue at all.' },
  ],
  clue: {
    scenario: 'Fraud v5 beat v4 [[offline]]. Tycho Bank sees [[volume]]. Yara wants a bad version to reach [[few]]. Tobi wants it live [[soon]]. Both versions [[same]].',
    phrases: [
      { id: 'offline', text: 'on the same held back swipes', owner: 'quality', why: 'The comparison is done, so only the live risk remains, and an A/B test does not answer that.' },
      { id: 'volume', text: '1.2 million swipes a day', owner: null, why: '5% of it is 60,000 swipes, so a canary learns fast, but volume does not pick the method.' },
      { id: 'few', text: 'no more than 5% of customers', owner: 'risk', why: 'This rules out swapping all at once and a 50/50 split.' },
      { id: 'soon', text: 'this week', owner: 'speed', why: 'This rules out 2 weeks of shadow.' },
      { id: 'same', text: 'read the same features', owner: null, why: 'Both versions take the same inputs either way.' },
    ],
    verdict: 'A canary: 5% on the same endpoint for a day, then 100.',
  },
};

// ---------- Level 5: features at serving ----------

const HIST = ['path', 'swipes, last 10 min', 'avg spend, 30 days'];
const serveFeatures: Idea = {
  id: 'serve-features',
  idea: 'Features the request does not carry are looked up at prediction time from Feature Store, which serves the same BigQuery feature tables training used. Pre and postprocessing at inference turn the request into inputs and the score into a decision.',
  nearMiss: 'Features the request does not carry are rebuilt at prediction time by the calling app, from the same BigQuery tables training used. Pre and postprocessing at inference turn the request into inputs and the score into a decision.',
  runnerUp: 'Let the checkout app compute the history itself',
  facts: ['D16', 'D17', 'D18', 'D11', 'D28', 'D31'],
  part: 'Feature Store online serving for card history',
  attempt: {
    setup: 'The fraud model learned from three things: the swipe\'s amount, the card\'s swipes in the last 10 minutes, and its average spend over 30 days. For training, the last two were computed in BigQuery tables. At checkout the endpoint gets only the swipe: card, amount, merchant. Checkout waits 100 ms.',
    ask: 'How does the model get the card\'s history at checkout?',
    before: only([table('card 4410 at 12:01', HIST, [['training tables', 2, '$61.20'], ['checkout request', 'not sent', 'not sent']], { rowTones: [null, 'warn'], cellTones: { '1,1': 'idle', '1,2': 'idle' } })]),
    options: [
      { id: 'client-sends', label: 'Have the checkout app count the card\'s history and send it',
        consequence: 'Checkout counts its own way: by its own clock, failed swipes included. Card 4410 is 2 in training and 5 at checkout. The model sees numbers it never learned and flags 3 times the usual false alarms.',
        sim: only([table('card 4410 at 12:01', HIST, [['training tables', 2, '$61.20'], ['checkout count', 5, '$58.00']], { rowTones: [null, 'bad'] }), fraud(83, 1_450, 'live week, per 100,000 swipes')]) },
      { id: 'featurestore', label: 'Agent Platform Feature Store, serving the tables online',
        consequence: 'The endpoint fetches card 4410\'s two values by its ID in 6 ms. They are the numbers training saw, from the same tables.',
        sim: sim([n('pos', 'Checkout', 'card, amount, merchant'), n('ep', 'Fraud endpoint'), n('fs', 'Feature Store', 'online, by card', 'good'), n('bq', 'BigQuery feature tables', 'also train the model')],
          [e('pos', 'ep', 3), e('ep', 'fs', 2, 'good', 'card 4410'), e('bq', 'fs', 1, undefined, 'sync')], undefined,
          [table('card 4410 at 12:01', HIST, [['training tables', 2, '$61.20'], ['served online', 2, '$61.20']], { rowTones: [null, 'good'] }), wait(41, 67, 'good')]) },
      { id: 'bqlookup', label: 'Query the BigQuery tables for the card on every swipe',
        consequence: 'Right numbers, wrong speed: each query takes 1.4 seconds. Checkout gives up at 100 ms.',
        sim: only([table('card 4410 at 12:01', HIST, [['training tables', 2, '$61.20'], ['query per swipe', 2, '$61.20']]), wait(1_400, 2_100, 'bad')]) },
    ],
    correct: 'featurestore',
    runnerUp: 'client-sends',
    why: 'The history must be the same numbers training saw, and arrive in milliseconds. Feature Store serves the BigQuery feature tables online by card ID, so one definition feeds both. A second count in the checkout app is fast and drifts from training.',
  },
  incidents: [
    { id: 'feat-pit', from: 'quality', report: 'The fraud model catches 97 frauds in 100 on held back swipes and 71 live. Its training rows are March swipes, each joined to the card\'s 30-day average from the feature table.',
      ask: 'How should training rows get their history?',
      before: only([tiles(tile('Held back', '97 of 100', 'warn'), tile('Live', '71 of 100', 'bad')), table('a March swipe in training', ['swipe date', 'avg spend, 30 days', 'computed on'], [['March 3', '$61.20', 'today']])]),
      options: [
        { id: 'retrain', label: 'Retrain on more months of training swipes', consequence: 'More rows, the same future values. Held back still 97, live still 71.', sim: only([tiles(tile('Held back', '97', 'warn'), tile('Live', '71', 'bad'))]) },
        { id: 'pit', label: 'A point in time lookup for each training swipe', consequence: 'March 3 gets March 3\'s average. Held back falls to 85 and live is 84. The two numbers agree.', sim: only([tiles(tile('Held back', '85 of 100', 'good'), tile('Live', '84 of 100', 'good'))]) },
        { id: 'featurestore', label: 'Serve the features online from Feature Store', consequence: 'Serving was never the problem. Training still reads today\'s values.', sim: only([tiles(tile('Held back', '97', 'warn'), tile('Live', '71', 'bad'))]) },
      ],
      correct: 'pit', why: 'A training row may only use what was known at its moment. Point in time lookups on the feature tables keep later values out, so held back and live agree.' },
    { id: 'feat-post', from: 'job', report: 'Asked: approve, ask for a code, or decline. The endpoint returns 0.73. Three checkout apps each turn it into a decision their own way.',
      ask: 'Where does 0.73 become a decision?',
      before: only([table('score 0.73, three apps', ['app', 'decision'], [['shop till', 'decline'], ['web', 'ask for a code'], ['phone', 'approve']], { rowTones: ['bad', null, 'bad'] })]),
      options: [
        { id: 'postprocess', label: 'Once, in a postprocess step at the endpoint', consequence: 'Every app gets ask for a code. The thresholds change in one place.', sim: only([text('endpoint reply', [{ k: 'score', v: '0.73' }, { k: 'decision', v: 'ask for a code', tone: 'good' }])]) },
        { id: 'client-sends', label: 'Leave the endpoint as is; each app keeps its thresholds', consequence: 'The same swipe gets three answers depending on where it happens.', sim: only([bill('Answers for one swipe', '3', 'bad')]) },
        { id: 'retrain', label: 'Retrain the model to output three classes', consequence: 'Weeks of work, and every threshold change becomes a retrain.', sim: only([bill('Weeks', '3', 'warn')]) },
      ],
      correct: 'postprocess', why: 'Mapping a score to a decision is postprocessing at inference. Done once beside the model, every caller gets the same decision.' },
    { id: 'feat-scale', from: 'ops', report: 'parcel model live: 41 of 100 late parcels caught, held back 83. Training inputs were scaled 0 to 1. Serving sends raw km, 0 to 380.',
      ask: 'What fixes it?',
      before: only([table('one parcel, two paths', ['path', 'km'], [['training', 0.12], ['serving', 46]], { rowTones: [null, 'bad'] })]),
      options: [
        { id: 'preprocess', label: 'Scale km at the endpoint, as in training', consequence: '46 km becomes 0.12, as in training. Live recall climbs to 82.', sim: only([table('one parcel, two paths', ['path', 'km'], [['training', 0.12], ['serving', 0.12]], { rowTones: [null, 'good'] })]) },
        { id: 'retrain', label: 'Retrain the model on raw km, 0 to 380',consequence: 'It could work, after weeks of training and a new evaluation, for a model that was fine.', sim: only([bill('Weeks', '3', 'warn')]) },
        { id: 'featurestore', label: 'Put km in Feature Store for serving',consequence: 'km arrives with the request. Storing it changes nothing about its scale.', sim: only([bill('km at serving', '46', 'bad')]) },
      ],
      correct: 'preprocess', why: 'The model expects inputs shaped as in training. Preprocessing at inference applies the same scaling before the model sees the row.' },
    { id: 'feat-near', from: 'cost', report: 'Market scores every order once a night in a batch job. The features already sit in BigQuery. Someone proposes Feature Store online serving at $380 a month.',
      ask: 'Where does the nightly job read features?',
      before: only([tiles(tile('Scored', 'nightly'), tile('Waiting shopper', 'none'), tile('Proposed', '$380 a month', 'warn'))]),
      options: [
        { id: 'featurestore', label: 'Feature Store online serving, synced from BigQuery',consequence: 'Millisecond lookups for a job that runs at 2 am with no one waiting.', sim: only([bill('Online store', '$380 a month', 'bad')]) },
        { id: 'bqlookup', label: 'The BigQuery tables, read directly', consequence: 'The job joins the tables it needs. Same values, no online store.', sim: only([bill('Online store', '$0', 'good')]) },
        { id: 'client-sends', label: 'Have the shop compute them per order', consequence: 'A second definition of every feature, for no gain.', sim: only([bill('Definitions per feature', '2', 'bad')]) },
      ],
      correct: 'bqlookup', why: 'Online serving pays for millisecond lookups. A nightly batch job has hours, so it reads the BigQuery tables directly, which is Feature Store\'s offline store anyway.' },
    { id: 'feat-request', from: 'speed', report: 'Kepler wants every fraud input read from Feature Store, this swipe\'s amount and merchant too, so all inputs come from one place. Each lookup adds 6 ms.',
      ask: 'Where do the amount and merchant come from?',
      before: only([table('fraud inputs', ['input', 'known by'], [['amount', 'checkout, now'], ['merchant', 'checkout, now'], ['swipes, last 10 min', 'feature tables']])]),
      options: [
        { id: 'featurestore', label: 'Feature Store, for every input', consequence: 'The amount has to be written to a table before it can be read back. It arrives late or not at all.', sim: only([bill('This swipe\'s amount', 'not stored yet', 'bad')]) },
        { id: 'client-sends', label: 'In the request, from checkout', consequence: 'Amount and merchant ride in the request. Feature Store serves only the card\'s history.', sim: only([wait(41, 67, 'good')]) },
        { id: 'bqlookup', label: 'Query BigQuery for them', consequence: 'They are not in BigQuery yet. They happen now.', sim: only([bill('This swipe\'s amount', 'not in BigQuery', 'bad')]) },
      ],
      correct: 'client-sends', why: 'Values that exist only at the moment of the request come with the request. A feature store holds what was computed before, like a card\'s history.' },
    { id: 'feat-stream', from: 'speed', report: 'Freight\'s streaming job scores 5,000 scans a second. The model also needs each parcel\'s last 10 scans, which the event does not carry. A BigQuery query takes 1.2 seconds.',
      ask: 'Where does the history come from?',
      before: only([table('one scan event', ['parcel', 'depot', 'time', 'last 10 scans'], [['FR-55120', 'LYS', '14:02', 'not in the event']])]),
      options: [
        { id: 'bqlookup', label: 'A BigQuery query for each event', consequence: 'Right history, 1.2 seconds each, 5,000 a second. By 6 pm the pipeline is 40 minutes behind.', sim: only([bill('Pipeline behind at 6 pm', '40 minutes', 'bad', 'under 1 minute')]) },
        { id: 'enrich', label: 'The enrichment transform, keyed to Bigtable', consequence: 'Each event fetches its parcel\'s last 10 scans by key in 4 ms, and the model sees them. The pipeline keeps pace at 6 pm.', sim: only([table('one scan event, enriched', ['parcel', 'last 10 scans'], [['FR-55120', 'LYS, LYS, PAR, ...']], { rowTones: ['good'] }), bill('Pipeline behind at 6 pm', '6 seconds', 'good', 'under 1 minute')]) },
        { id: 'client-sends', label: 'Score on the event\'s own fields only', consequence: 'Fast, and blind to history: late parcels caught fall from 79 to 61 in 100.', sim: only([bill('Late parcels caught', '61 in 100', 'bad')]) },
      ],
      correct: 'enrich', why: 'History the event does not carry is looked up by key, as Feature Store does for an endpoint. In a Dataflow pipeline the enrichment transform does it per event, from Bigtable, BigQuery or Feature Store.' },
    { id: 'feat-two', from: 'quality', report: 'Fraud v6 catches 91 frauds in 100 on held back swipes and 62 live. Mirae pulled one feature, swipes in the last 10 minutes, for one card three ways: from a training row, from a live request, and from the record of what was true then. Checkout waits 100 ms.',
      ask: 'Which two changes do you make?',
      before: only([table('card 4410, swipes in the last 10 minutes', ['source', 'value', 'computed'], [['training row, March 3', 4, 'today, from the feature table'], ['live request, 12:01', 5, 'by the checkout app, its own clock'], ['true at 12:01', 2, 'from the swipes log']])]),
      options: [
        { id: 'pit', label: 'Point in time lookups when building the training rows', consequence: 'Training sees 2 for March 3, as it stood then. Checkout still sends its own count of 5: live 70 of 100.', sim: only([tiles(tile('Held back', '85 of 100'), tile('Live', '70 of 100', 'bad', '80 or more'))]) },
        { id: 'featurestore', label: 'Feature Store online serving for the live history', consequence: 'Live requests get the table\'s values in 6 ms. Training rows still hold today\'s values: held back 91, live 74.', sim: only([tiles(tile('Held back', '91 of 100'), tile('Live', '74 of 100', 'bad', '80 or more'))]) },
        { id: 'retrain', label: 'Retrain on six more months of swipes', consequence: 'More rows built the same way, with the same two gaps: held back 92, live 63.', sim: only([tiles(tile('Held back', '92 of 100'), tile('Live', '63 of 100', 'bad', '80 or more'))]) },
        { id: 'bqlookup', label: 'Query the BigQuery feature table on every swipe', consequence: 'Live values now match the table, and each query takes 1.2 seconds. Checkout gives up at 100 ms.', sim: only([wait(1_200, 1_900, 'bad')]) },
      ],
      correct: 'pit', also: 'featurestore', why: 'Each path has its own fault. A point in time lookup gives each training row the value known at its moment. Feature Store serves the same table\'s values to checkout in milliseconds. Fix one and the other still splits held back from live.' },
    { id: 'feat-x-bank', exam: true, from: 'quality', report: 'Tycho Bank\'s credit limit endpoint now needs each customer\'s 90 day average balance and last payment status. For training, both were computed nightly in BigQuery feature tables. Requests from the app carry only the customer ID and the limit asked for. The app waits 150 ms, there are 20 million customers, and model risk will sign only if serving uses the same definitions training did. The team is small and wants little to run.',
      ask: 'What should you do?',
      before: only([table('customer 77120 at 09:15', ['path', 'avg balance, 90 days', 'last payment'], [['training tables', '$3,410', 'on time'], ['app request', 'not sent', 'not sent']], { rowTones: [null, 'warn'], cellTones: { '1,1': 'idle', '1,2': 'idle' } })]),
      options: [
        { id: 'featurestore', label: 'Feature Store online serving from the same BigQuery tables', consequence: 'The endpoint fetches both values by customer ID in 6 ms, from the tables training used. Google runs the online store.', sim: only([table('customer 77120 at 09:15', ['path', 'avg balance, 90 days', 'last payment'], [['training tables', '$3,410', 'on time'], ['served online', '$3,410', 'on time']], { rowTones: [null, 'good'] })]) },
        { id: 'bqlookup', label: 'Query the BigQuery feature tables on every request', consequence: 'The same numbers, at 1.3 seconds a query. The app gives up at 150 ms.', sim: only([wait(1_300, 1_900, 'bad', 'under 150 ms')]) },
        { id: 'client-sends', label: 'Have the app compute both values from its own records and send them', consequence: 'Fast, and a second definition: the app averages 30 days of statements, not 90 days of balances. Model risk will not sign.', sim: only([table('customer 77120 at 09:15', ['path', 'avg balance, 90 days'], [['training tables', '$3,410'], ['app count', '$2,980']], { rowTones: [null, 'bad'] })]) },
        { id: 'cache', label: 'Load the nightly tables into a Memorystore for Redis cache the endpoint reads', consequence: 'The same values in about a millisecond, and the team now runs a Redis instance and a nightly job to fill it. Little to run fails.', sim: only([bill('Services the team runs', '2', 'bad', 'as few as possible')]) },
      ],
      correct: 'featurestore', why: 'History the request does not carry is looked up at prediction time, and Feature Store online serving reads the same BigQuery tables training used, in milliseconds. A query per request is too slow, a count in the app is a second definition, and a Redis cache is fast but is the team\'s to run and fill. 20 million customers rules nothing out.' },
    { id: 'feat-x-freight', exam: true, from: 'speed', report: 'Tycho Freight\'s delivery time model is a PyTorch network on the prebuilt container. The driver, depot and customer apps each send weight in pounds and the full address. Training used kilograms and a postcode region code, so live answers are off by hours. Mirae wants the conversion in one place, live by Friday, with no web server for the team to write. Retraining on pounds and addresses would take three weeks.',
      ask: 'Which approach meets these requirements?',
      before: only([table('one parcel, two paths', ['path', 'weight', 'place'], [['training', '12.0 (kg)', 'region 75'], ['serving', '26.5 (lb)', '14 Rue de Rivoli, Paris']], { rowTones: [null, 'bad'] })]),
      options: [
        { id: 'preprocess', label: 'A preprocess step in a custom inference routine beside the model', consequence: 'One Predictor class converts pounds to kilograms and the address to its region before the model reads them. Live on Thursday; the apps change nothing.', sim: only([table('one parcel, two paths', ['path', 'weight', 'place'], [['training', '12.0', 'region 75'], ['serving', '12.0', 'region 75']], { rowTones: [null, 'good'] })]) },
        { id: 'client-sends', label: 'Have each of the three apps convert before it calls', consequence: 'Three teams write three conversions. The depot app rounds weights, so its answers stay off.', sim: only([bill('Conversions to keep in step', '3', 'bad', '1')]) },
        { id: 'retrain', label: 'Retrain the model on pounds and full addresses', consequence: 'The model would learn the apps\' inputs, in three weeks. Friday fails.', sim: only([bill('Weeks', '3', 'bad', 'by Friday')]) },
        { id: 'custom', label: 'A custom container whose own server converts the inputs, then runs the model', consequence: 'One conversion beside the model, and a web server, health route and Dockerfile for the team to write. The no server rule fails.', sim: only([bill('Web servers the team writes', '1', 'bad', '0')]) },
      ],
      correct: 'preprocess', why: 'The model expects inputs shaped as in training, so preprocessing at inference converts them once, beside the model, and a custom inference routine needs no hand written server. A custom container converts in one place too, with a server the team must write. Converting in each app makes three definitions, and retraining misses Friday.' },
  ],
  clue: {
    scenario: 'The fraud model needs [[hist]], computed in BigQuery for training. Checkout waits [[ms]]. Mirae wants the numbers [[same]]. There are [[rows]], [[region]].',
    phrases: [
      { id: 'hist', text: 'each card\'s last 10 minutes and 30 days', owner: 'job', why: 'It is not in the swipe, so something must look it up per card.' },
      { id: 'ms', text: 'at most 100 ms', owner: 'speed', why: 'This rules out a BigQuery query per swipe.' },
      { id: 'same', text: 'exactly as in training', owner: 'quality', why: 'Exactly as in training rules out a second count inside checkout.' },
      { id: 'rows', text: '80 million cards', owner: null, why: 'It is only the size of the table.' },
      { id: 'region', text: 'all in one region', owner: null, why: 'Location does not choose the method.' },
    ],
    verdict: 'Feature Store online serving from the same BigQuery tables, looked up by card.',
  },
};

// ---------- Level 6: scaling the endpoint ----------

const endpointScale: Idea = {
  id: 'endpoint-scale',
  idea: 'Throughput is replicas. Autoscale between a minimum that keeps the first request fast and a maximum that covers the peak; put the endpoint behind Private Service Connect when traffic must not cross the internet.',
  nearMiss: 'Throughput is machine size. Pick a bigger machine type for the peak and keep one replica so the first request stays fast; put the endpoint behind Private Service Connect when traffic must not cross the internet.',
  runnerUp: 'One much bigger machine per replica',
  facts: ['D19', 'D20', 'D21', 'D22', 'D29', 'D30', 'D32', 'D33', 'D34', 'D36'],
  part: 'Autoscaling, min 3 max 20, on a private endpoint',
  attempt: {
    setup: 'The fraud endpoint runs 1 replica, at most 2: copies of the model server, each on its own machine. Night traffic is 40 swipes a second. Payday noon is 900. At 12:04 the typical answer, p50, still takes 31 ms. p95, the time 95 of 100 answers beat, is 820 ms.',
    ask: 'What do you change?',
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
    correct: 'maxreplicas',
    runnerUp: 'bigger-machine',
    why: 'The slow tail is a queue: too few copies for 900 swipes a second. Autoscaling adds replicas as load climbs and removes them after, and a minimum above zero keeps the morning\'s first swipe fast. A bigger machine still caps out and bills the same at 3 am.',
  },
  incidents: [
    { id: 'scale-cold', from: 'speed', report: 'Someone set min replicas to 0 to save money. At 6:02 the first swipes got "not ready" errors for 40 seconds while a replica started.',
      ask: 'What do you set?',
      before: only([text('endpoint log, 6:02', [{ v: '429 Model is not yet ready for inference', tone: 'bad' }, { v: '312 swipes unscored in 40 s', tone: 'bad' }])]),
      options: [
        { id: 'zero', label: 'Keep min 0 (Preview) and have checkout retry', consequence: 'Each morning the first customers wait or are waved through unchecked.', sim: only([bill('Unscored at 6:02', '312', 'bad')]) },
        { id: 'minreplicas', label: 'Min replicas 2: always warm, scaling up from there', consequence: 'At 6:02 two replicas are already up. The first swipe answers in 40 ms.', sim: only([lat(31, 56, 'good')]) },
        { id: 'maxreplicas', label: 'Raise max replicas to 40', consequence: 'More room at noon. At 6:02 there are still none awake.', sim: only([bill('Unscored at 6:02', '312', 'bad')]) },
      ],
      correct: 'minreplicas', why: 'With zero replicas, requests get 429 while one starts. A minimum above zero is the price of a fast first answer.' },
    { id: 'scale-dev', from: 'cost', report: 'Care\'s research endpoint takes 30 test calls on Tuesdays, from the notebook shown here. Two replicas run all week: $410 a month for 30 calls.',
      ask: 'What do you set?',
      before: only([tiles(tile('Calls a week', '30'), tile('Replicas, always', '2'), tile('Bill', '$410 a month', 'bad')), text('research notebook', [{ v: 'for row in tuesday_rows: call_with_retry(endpoint, row, give_up_after="5 minutes")' }])]),
      options: [
        { id: 'minreplicas', label: 'Keep min 2 so the first call is fast', consequence: 'Fast for 30 calls, idle for 167 hours a week.', sim: only([bill('Bill', '$410 a month', 'bad')]) },
        { id: 'maxreplicas', label: 'Min 1, max 4: one warm replica, more on demand', consequence: 'Half the idle bill: one replica still runs 167 hours a week for 30 calls.', sim: only([bill('Bill', '$205 a month', 'bad')]) },
        { id: 'zero', label: 'Min 0: scale to zero when idle (Preview)', consequence: 'The first Tuesday call waits about a minute for a replica. The rest of the week nothing runs or bills.', sim: only([bill('Bill', '$18 a month', 'good')]) },
      ],
      correct: 'zero', why: 'A minimum above zero buys a fast first answer. Nobody here needs one, so the endpoint can scale to zero, a Preview setting, and bill only while it serves.' },
    { id: 'scale-psc', from: 'risk', report: 'Card systems sit on Tycho\'s own network, linked to Google Cloud by Interconnect. Today they call the fraud endpoint at its public address, with the card number in each request.',
      ask: 'Which endpoint does checkout call?',
      before: sim([n('pos', 'Card systems', 'Tycho network'), n('net', 'Public internet', 'card numbers'), n('ep', 'Fraud endpoint', 'public')], [e('pos', 'net', 2), e('net', 'ep', 2)]),
      options: [
        { id: 'public', label: 'Keep the dedicated public endpoint, with a key on every call', consequence: 'Encrypted and checked, and still across the internet.', sim: only([bill('Card numbers on the internet', 'yes', 'bad', 'never')]) },
        { id: 'psc', label: 'A Private Service Connect endpoint on an internal IP address', consequence: 'Card systems reach the endpoint on an internal IP over Tycho\'s link to Google. Nothing crosses the internet.', sim: sim([n('pos', 'Card systems', 'Tycho network'), n('link', 'Private link', 'Interconnect', 'good'), n('ep', 'Fraud endpoint', 'internal IP', 'good')], [e('pos', 'link', 2, 'good'), e('link', 'ep', 2, 'good')]) },
        { id: 'shared', label: 'A shared public endpoint, which is cheaper', consequence: 'Cheaper and slower, and all of payday noon\'s 900 swipes a second still cross the internet.', sim: only([bill('Card numbers on the internet', 'yes', 'bad', 'never')]) },
      ],
      correct: 'psc', why: 'A Private Service Connect endpoint has an internal IP only your network can reach, so traffic never crosses the public internet.' },
    { id: 'scale-public', from: 'speed', report: 'Market\'s app asks for a returns warning from shoppers\' phones, anywhere on the internet. 300 ms budget, 2 million phones.',
      ask: 'Which endpoint does the app call?',
      before: only([tiles(tile('Callers', '2 million phones'), tile('Network', 'the internet'))]),
      options: [
        { id: 'psc', label: 'Private Service Connect', consequence: 'Reachable only inside Tycho\'s network. No phone can call it.', sim: only([bill('Phones that can reach it', '0', 'bad')]) },
        { id: 'public', label: 'A dedicated public endpoint', consequence: 'Phones reach it over the internet on its own networking plane, isolated from other users\' traffic. 70 ms.', sim: only([lat(42, 70, 'good', 'under 300 ms')]) },
        { id: 'shared', label: 'A shared public endpoint', consequence: 'Reachable, but on shared infrastructure that is slower than a dedicated one.', sim: only([lat(90, 260, 'warn', 'under 300 ms')]) },
      ],
      correct: 'public', why: 'Callers on the open internet need a public endpoint, and a dedicated one is the recommended default: faster and isolated. Private is for callers inside your network.' },
    { id: 'scale-oom', from: 'ops', report: 'fraud-dnn replica restarted: out of memory. Six restarts an hour since v3 went out. v3 loads 14 GB and catches 87 frauds in 100; v2 caught 84.',
      ask: 'What do you change?',
      before: only([tiles(tile('Model in memory', '14 GB'), tile('Machine memory', '7.5 GB'), tile('Restarts', '6 an hour', 'bad'))]),
      options: [
        { id: 'alias', label: 'Move the champion alias back to v2 and rerun the deploy step', consequence: 'The endpoint serves v2, which loads 5 GB. The restarts stop, and so do v3\'s gains: frauds caught fall from 87 to 84 in 100.', sim: only([tiles(tile('Restarts', '0', 'good'), tile('Caught of 100', '84', 'bad', '87 or more'))]) },
        { id: 'bigger-machine', label: 'A machine type with 32 GB of memory', consequence: 'The model fits with room to spare. No restarts.', sim: only([tiles(tile('Machine memory', '32 GB', 'good'), tile('Restarts', '0', 'good'))]) },
        { id: 'gpu', label: 'Add a GPU with 16 GB to each replica', consequence: 'The GPU\'s memory is separate. The server still loads 14 GB into 7.5 GB of machine memory first, and restarts 6 times an hour.', sim: only([bill('Restarts', '6 an hour', 'bad')]) },
      ],
      correct: 'bigger-machine', why: 'Replicas add copies; each copy still needs the whole model in memory. Out of memory on one replica is a machine type problem.' },
    { id: 'scale-vpcsc', from: 'risk', report: 'Audit finding: with one stolen developer key, someone outside Tycho could export the fraud model and copy last year\'s swipes from the Agent Platform project to a project of their own. Card systems already reach the endpoint over Private Service Connect, and that path must keep working.',
      ask: 'What do you add?',
      before: only([text('audit test, Tue 14:10', [{ k: 'caller', v: 'laptop outside Tycho, valid key' }, { k: 'export fraud-v4', v: '200 OK', tone: 'bad' }, { k: 'copy swipes to another project', v: '200 OK', tone: 'bad' }])]),
      options: [
        { id: 'iam', label: 'Take the export role away from every developer', consequence: 'Fewer people can export. The pipeline\'s service account still can, and its key works from any laptop.', sim: only([bill('Audit tests that get data out', '1 of 2', 'bad', '0')]) },
        { id: 'vpcsc', label: 'A VPC Service Controls perimeter around the project', consequence: 'Calls from outside the perimeter are refused even with a valid key, and data cannot be copied out of it. The endpoint is recreated inside the perimeter; card systems keep their private path.', sim: only([bill('Audit tests that get data out', '0 of 2', 'good', '0')]) },
        { id: 'psc', label: 'A second Private Service Connect endpoint for developers', consequence: 'Another private address for predictions. The export and the copy go to Agent Platform\'s own APIs, not to the endpoint.', sim: only([bill('Audit tests that get data out', '2 of 2', 'bad', '0')]) },
      ],
      correct: 'vpcsc', why: 'A private endpoint decides how requests reach the model. A VPC Service Controls perimeter decides what can leave the project: calls from outside are refused even with a valid key. Least privilege helps, but one key that still holds the role is enough.' },
    { id: 'scale-two', from: 'risk', report: 'Tycho Bank\'s loan model goes live next month. The regulator sets two rules. Applications travel from branch systems to the model without crossing the public internet. Nobody outside the bank\'s perimeter can pull predictions or training data out of the project, even with a valid key.',
      ask: 'Which two do you set up?',
      before: only([tiles(tile('Rule 1', 'off the internet', 'warn'), tile('Rule 2', 'nothing leaves', 'warn'), tile('Rules met today', '0 of 2', 'bad'))]),
      options: [
        { id: 'psc', label: 'A Private Service Connect endpoint for the loan model', consequence: 'Branch systems reach it on an internal IP over the bank\'s own link. Rule 1 is met. It does nothing about a valid key used from outside.', sim: only([bill('Rules met', '1 of 2', 'warn')]) },
        { id: 'public', label: 'A dedicated public endpoint with a key on every call', consequence: 'Fast and isolated, and on the internet. It cannot sit inside a VPC Service Controls perimeter either.', sim: only([bill('Rules met', '0 of 2', 'bad')]) },
        { id: 'vpcsc', label: 'A VPC Service Controls perimeter around the project', consequence: 'Calls and copies from outside the perimeter are refused. Rule 2 is met. It does not choose the path the applications take.', sim: only([bill('Rules met', '1 of 2', 'warn')]) },
        { id: 'shared', label: 'A shared public endpoint, which works inside a perimeter', consequence: 'It can sit inside the perimeter, and every application still crosses the internet to reach it.', sim: only([bill('Rules met', '1 of 2 at most', 'warn')]) },
      ],
      correct: 'psc', also: 'vpcsc', why: 'Two rules, two controls. Private Service Connect keeps traffic on an internal address, off the internet. A VPC Service Controls perimeter stops data leaving the project, even for a valid key. A dedicated public endpoint cannot sit inside a perimeter at all.' },
    { id: 'scale-peering', from: 'ops', report: 'Care\'s triage endpoint is a private endpoint over VPC Network Peering, set up two years ago. Care now wants a canary, 10% of requests to version 2, with every request logged. Triage requests must stay off the public internet.',
      ask: 'What do you change?',
      before: only([text('console, deploy version 2', [{ v: 'Traffic split: not supported on this endpoint', tone: 'bad' }, { k: 'endpoint type', v: 'private, VPC Network Peering' }, { k: 'request logging', v: 'not available', tone: 'warn' }])]),
      options: [
        { id: 'public', label: 'A dedicated public endpoint, with the 10% split', consequence: 'The split and the logs work. Triage requests now cross the public internet.', sim: only([bill('Requests on the internet', 'all', 'bad')]) },
        { id: 'psc', label: 'Move to a Private Service Connect endpoint, then split', consequence: 'Still an internal address, and it takes a traffic split and logs requests. 10% go to version 2 by noon, every request logged.', sim: only([tiles(tile('Version 2 share', '10%', 'good'), tile('Requests logged', 'all', 'good'), tile('Requests on the internet', '0', 'good'))]) },
        { id: 'two', label: 'Two peered endpoints, one per version, split by Care\'s app', consequence: 'Care writes and runs its own router, and neither endpoint logs a request. The canary\'s errors go unseen.', sim: only([bill('Requests logged', '0', 'bad')]) },
      ],
      correct: 'psc', why: 'Private Service Connect is the recommended private endpoint. A private endpoint over VPC Network Peering stays private but has no traffic split and no request or access logging, so a canary needs the move first.' },
    { id: 'scale-both', from: 'speed', report: 'Care\'s triage endpoint serves a boosted tree model and was set up to cost as little as possible. At 7:00 the first nurses get errors for 50 seconds. At the 10:00 rush, 600 requests a second, p95 reaches 900 ms. Nurses wait at most 200 ms.',
      ask: 'Which two settings do you change?',
      before: only([text('triage endpoint log', [{ k: '7:00', v: '429 Model is not yet ready for inference' }, { k: '7:00 to 7:01', v: '188 requests refused' }, { k: '10:00', v: 'replicas 1 of 1, CPU 100%' }, { k: 'autoscaling', v: 'min 0, max 1' }, { k: 'server', v: '1 worker process on 4 CPUs' }]), lat(40, 900, 'bad', 'under 200 ms')]),
      options: [
        { id: 'minreplicas', label: 'Min replicas 2, so two are warm before 7:00', consequence: 'The first request at 7:00 answers in 45 ms. At 10:00 two replicas are all there is for 600 a second: p95 610 ms.', sim: only([lat(40, 610, 'bad', 'under 200 ms')]) },
        { id: 'maxreplicas', label: 'Max replicas 12, scaling out at 60% CPU', consequence: 'At 10:00 replicas grow to 9 and p95 holds at 120 ms. At 7:00 none is awake yet: 188 requests refused.', sim: only([bill('Refused at 7:00', '188', 'bad', '0 or fewer')]) },
        { id: 'bigger-machine', label: 'A machine type with four times the CPUs', consequence: 'The server runs one worker process, so 3 of 4 CPUs sit idle: p95 870 ms at 10:00, and at 7:00 none is awake: 188 refused.', sim: only([lat(40, 870, 'bad', 'under 200 ms')]) },
        { id: 'gpu', label: 'Add a GPU to the replica', consequence: 'The trees barely use it: GPU 5% busy, p95 still 880 ms, and none awake at 7:00.', sim: only([lat(40, 880, 'bad', 'under 200 ms')]) },
      ],
      correct: 'minreplicas', also: 'maxreplicas', why: 'Two symptoms, two settings. A minimum above zero keeps replicas warm for the first request. A maximum above the peak lets autoscaling add copies as the rush builds. Neither alone fixes both, and a bigger machine or a GPU fixes neither.' },
    { id: 'scale-x-market', exam: true, from: 'cost', report: 'Tycho Market\'s recommendation endpoint runs 2 replicas, fixed. On an ordinary day traffic peaks at 300 requests a second; on sale days it reaches 1,800, and p95 then passes 1 second against a target of 200 ms. The first shopper of the morning must get recommendations as fast as anyone. Oskar will not pay for sale day capacity on the other 360 days. The model is a 600 MB network on CPU replicas.',
      ask: 'What should you do?',
      before: only([table('replicas needed to hold p95 under 200 ms', ['day', 'requests a second', 'replicas'], [['night', '20', '1'], ['ordinary peak', '300', '2'], ['sale day peak', '1,800', '12']]), lat(60, 1_100, 'bad', 'under 200 ms')]),
      options: [
        { id: 'maxreplicas', label: 'Autoscaling between 2 and 14 replicas at 60% CPU', consequence: 'On sale days replicas grow to 12 and p95 holds at 140 ms; by evening they are back to 2. Two warm replicas serve the first shopper.', sim: only([tiles(tile('p95, sale day', '140 ms', 'good', 'under 200 ms'), tile('Replicas most days', '2', 'good'))]) },
        { id: 'fixed', label: 'Run 14 replicas at all times', consequence: 'Sale days are fast, and 12 extra replicas bill on 360 ordinary days. Oskar\'s rule fails.', sim: only([bill('Bill', '7 times today\'s', 'bad')]) },
        { id: 'bigger-machine', label: 'Move the 2 replicas to machines with four times the CPUs', consequence: 'Each replica takes more, and 1,800 a second still queues: p95 480 ms on sale days, on bigger machines billed all year.', sim: only([lat(55, 480, 'bad', 'under 200 ms')]) },
        { id: 'zero', label: 'Autoscaling between 0 and 14 replicas (Preview)', consequence: 'Cheapest at night, and the first shopper of the morning waits about a minute while a replica starts.', sim: only([bill('First request of the morning', 'about a minute', 'bad', 'fast')]) },
      ],
      correct: 'maxreplicas', why: 'The slow tail is a queue, so the maximum covers the sale day peak and autoscaling removes replicas after. A minimum of 2 keeps the morning fast, which rules out scaling to zero. Fixed replicas pay for the peak all year, and a bigger machine still caps out.' },
    { id: 'scale-x-freight', exam: true, from: 'risk', report: 'Tycho Freight now sells delivery windows to a partner retailer. The partner\'s servers call the model over the internet from fixed addresses, which the access level of Freight\'s VPC Service Controls perimeter already allows. The Agent Platform project sits inside that perimeter, and the security team will not take it out. The partner waits up to 400 ms per call, about 90 calls a second, and the model is a boosted tree model on CPU replicas.',
      ask: 'Which endpoint should the partner call?',
      before: only([table('endpoint types', ['type', 'reached from'], [['dedicated public', 'the internet'], ['shared public', 'the internet'], ['Private Service Connect', 'your network']])]),
      options: [
        { id: 'shared', label: 'A shared public endpoint in the perimeter', consequence: 'The partner reaches it over the internet from its allowed addresses, and it works with the perimeter. p95 210 ms against 400.', sim: only([lat(90, 210, 'good', 'under 400 ms')]) },
        { id: 'public', label: 'A dedicated public endpoint', consequence: 'Faster, and a dedicated public endpoint does not work with VPC Service Controls. The security team\'s perimeter rule fails.', sim: only([bill('Works inside the perimeter', 'no', 'bad', 'yes')]) },
        { id: 'psc', label: 'A Private Service Connect endpoint', consequence: 'It works with the perimeter, on an internal address only Freight\'s own network can reach. The partner\'s servers cannot call it.', sim: only([bill('Partner servers that can reach it', '0', 'bad')]) },
        { id: 'private', label: 'A private endpoint over VPC Network Peering', consequence: 'It also works with the perimeter, and it is reached only through Freight\'s peered network. The partner\'s servers on the internet cannot call it.', sim: only([bill('Partner servers that can reach it', '0', 'bad')]) },
      ],
      correct: 'shared', why: 'Callers on the open internet need a public endpoint, and the perimeter rules out a dedicated one: VPC Service Controls works with shared public and Private Service Connect endpoints, not dedicated public ones. Private Service Connect and a peered private endpoint are reachable only from inside Freight\'s network. 400 ms leaves room for a shared endpoint.' },
    { id: 'scale-x-region', exam: true, from: 'speed', report: 'Tycho Market now sells in Singapore. Its returns warning model, a TensorFlow network on a prebuilt container, answers from a dedicated public endpoint in us-central1 that runs 3 replicas at 25% CPU. Shoppers in Iowa get an answer in 40 ms at p95; shoppers in Singapore wait 310 ms, and checkout shows the warning only if it arrives within 120 ms. The model itself takes 9 ms of each answer. Market wants the same model version everywhere and no retraining.',
      ask: 'What should you do?',
      before: only([table('returns warning, p95 by shopper location', ['shoppers in', 'p95', 'model time'], [['Iowa', '40 ms', '9 ms'], ['Singapore', '310 ms', '9 ms']], { cellTones: { '1,1': 'bad' } })]),
      options: [
        { id: 'region', label: 'Copy the model to asia-southeast1 and serve Singapore from an endpoint there', consequence: 'Singapore requests go to the endpoint near them. The same version answers in 48 ms at p95.', sim: only([lat(41, 48, 'good', 'under 120 ms')]) },
        { id: 'replicas', label: 'Raise the us-central1 endpoint to 8 replicas', consequence: 'CPU drops to 10% and nothing else moves: the wait is the trip across the Pacific, not the model. Singapore stays at 305 ms.', sim: only([lat(296, 305, 'bad', 'under 120 ms')]) },
        { id: 'quantize', label: 'Quantize the network to 8 bits to cut its compute time', consequence: 'Model time falls from 9 ms to 4 ms. Singapore still waits 305 ms.', sim: only([lat(292, 305, 'bad', 'under 120 ms')]) },
        { id: 'retrain', label: 'Train a separate model on Singapore orders and deploy it to an endpoint in asia-southeast1', consequence: 'Fast, and it is a new model learned from two weeks of Singapore orders, not the version Market tested. The same version rule fails.', sim: only([tiles(tile('Model versions answering', '2', 'bad', '1'))]) },
      ],
      correct: 'region', why: 'An endpoint answers from the region it runs in, and Google advises the region closest to your users. Copying the same version with Model Registry to a region near Singapore removes the long network trip. More replicas and a smaller model shrink time the shoppers never waited on: 9 ms of 310. A separate model breaks the same version rule.' },
    { id: 'scale-x-ha', exam: true, from: 'ops', report: 'Tycho Care\'s triage endpoint sorts patient messages for nurses around the clock. It runs one replica on one machine, with autoscaling up to 4 replicas, and the load fits on one replica all day. Last month that machine failed at 3:10 am and no message was sorted for 11 minutes, until a new replica started. Care\'s new rule: losing any one machine must not stop sorting. The budget allows one more replica, always on.',
      ask: 'What should you change?',
      before: only([tiles(tile('Min replicas', '1'), tile('Max replicas', '4'), tile('Down at 3:10 am', '11 minutes', 'bad', '0'))]),
      options: [
        { id: 'min2', label: 'Set min replicas to 2 so the model runs on two machines', consequence: 'Both replicas answer, on separate machines. When one fails, the other keeps sorting while a replacement starts.', sim: only([tiles(tile('Down when one machine fails', '0 minutes', 'good', '0'), tile('Replicas always on', '2', 'good', '2 or fewer'))]) },
        { id: 'max', label: 'Raise max replicas from 4 to 8', consequence: 'More room for peaks that never come. At night there is still one machine, and when it fails nothing answers until a new one starts.', sim: only([tiles(tile('Down when one machine fails', '11 minutes', 'bad', '0'))]) },
        { id: 'bigger', label: 'Move the one replica to a machine with twice the memory and CPU', consequence: 'Faster, and still one machine. When it fails, sorting stops.', sim: only([tiles(tile('Down when one machine fails', '11 minutes', 'bad', '0'))]) },
        { id: 'alert', label: 'Add an alert that pages on call when the endpoint stops answering', consequence: 'On call hears within a minute, and sorting still stops until a replica starts again. The rule fails.', sim: only([tiles(tile('Down when one machine fails', '10 minutes', 'bad', '0'))]) },
      ],
      correct: 'min2', why: 'One replica is one machine, so one failure stops the endpoint until a new one starts. Google recommends at least two nodes for high availability; the second answers while the first is replaced. More headroom, a bigger machine or a faster alert all leave a single machine in the way. Autoscaling adds replicas for load, not for a failure.' },
    { id: 'scale-x-target', exam: true, from: 'speed', report: 'Tycho Bank\'s statement reader takes a scanned PDF, turns each page into an image and reads it with a small model, on CPU replicas that autoscale from 2 to 10 at the default target. The page conversion needs a lot of memory and waits on disk, so CPU stays near 35% even when replicas are full. At month end requests triple, p95 climbs from 0.9 to 6 seconds, and the endpoint never goes past 2 replicas. Each replica handles about 30 requests a minute well.',
      ask: 'What should you change?',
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
    scenario: 'Swipes run [[night]] and [[noon]]. The [[first]] must be fast too. Card numbers [[private]]. The model [[size]].',
    phrases: [
      { id: 'night', text: '40 a second at night', owner: null, why: 'Night load sets the bill, not how the endpoint scales.' },
      { id: 'noon', text: '900 a second at payday noon', owner: 'speed', why: 'The peak needs enough copies that nothing queues.' },
      { id: 'first', text: 'first swipe of the morning', owner: 'speed', why: 'This rules out scaling to zero, so the minimum stays above 0.' },
      { id: 'private', text: 'never cross the public internet', owner: 'risk', why: 'A Private Service Connect endpoint keeps card numbers off the internet.' },
      { id: 'size', text: 'is 300 MB', owner: null, why: '300 MB fits any standard machine.' },
    ],
    verdict: 'Autoscaling, min 3 max 20, behind a Private Service Connect endpoint.',
  },
};

// ---------- Level 7: serving hardware and smaller models ----------

const serveHardware: Idea = {
  id: 'serve-hardware',
  idea: 'Match serving hardware to the model: CPU for trees, GPU for big networks under load, TPU for large transformers, the device itself when there is no network. Make a model smaller first: quantize, and distill when it must shrink a lot.',
  nearMiss: 'Match serving hardware to the model: GPU for trees, CPU for big networks under load, TPU for large transformers, the device itself when there is no network. Make a model smaller first: quantize, and distill when it must shrink a lot.',
  runnerUp: 'Serve it on GPU replicas',
  facts: ['D7', 'D22', 'D23', 'D24', 'D25', 'D26', 'D6'],
  part: 'The 8 bit fraud network on CPU replicas',
  attempt: {
    setup: 'Mirae\'s deep network catches 87 frauds in 100 against the trees\' 84, at the same false alarms. On the CPU replicas its p95 is 160 ms; checkout waits 100. Recall on held back swipes must stay at 85 or more, and the serving bill is $700 a month.',
    ask: 'How do you make it fast enough?',
    before: only([tiles(tile('Model size', '1.2 GB'), tile('p95', '160 ms', 'bad', 'under 100 ms'), tile('Caught of 100', '87', 'good', '85 or more'), tile('Bill', '$700 a month'))]),
    options: [
      { id: 'gpu', label: 'Serve it on GPU replicas',
        consequence: 'p95 drops to 35 ms. Each replica now costs four times as much, and at 3 am the GPUs sit 3% busy.',
        sim: only([tiles(tile('p95', '35 ms', 'good', 'under 100 ms'), tile('Caught of 100', '87', 'good'), tile('Bill', '$2,800 a month', 'bad'))]) },
      { id: 'distill', label: 'Distill it: train a small student model to copy the network\'s answers',
        consequence: 'Three weeks of training and evaluation. The student answers in 20 ms but catches 84, no better than the trees it was meant to beat.',
        sim: only([tiles(tile('p95', '20 ms', 'good'), tile('Caught of 100', '84', 'bad', '85 or more'), tile('Weeks', '3', 'warn'))]) },
      { id: 'quantize', label: 'Quantize it: store the weights in 8 bits instead of 32, on the same CPU replicas',
        consequence: 'The model is a quarter the size and p95 falls to 72 ms. On the same held back swipes it catches 86, one fewer. The bill does not move.',
        sim: only([tiles(tile('Model size', '0.3 GB', 'good'), tile('p95', '72 ms', 'good', 'under 100 ms'), tile('Caught of 100', '86', 'good', '85 or more'), tile('Bill', '$700 a month', 'good'))]) },
    ],
    correct: 'quantize',
    runnerUp: 'gpu',
    why: 'Quantization keeps the model and shrinks its numbers: a small, measured loss for a big cut in size and time, on hardware already paid for. GPUs also meet 100 ms, at four times the bill. Distillation trains a new model, for when the first is far too big.',
  },
  incidents: [
    { id: 'hw-cpu', from: 'cost', report: 'The fraud trees serve on GPU replicas. Oskar wants the $1,900 a month GPU line gone without slowing checkout. Last week\'s load test is shown here.',
      ask: 'What should the trees run on?',
      before: only([table('load test, the same trees, payday noon', ['replicas', 'busy', 'p95'], [['GPU', '4%', '22 ms'], ['CPU', '41%', '22 ms']])]),
      options: [
        { id: 'gpu', label: 'Keep the GPUs', consequence: 'Same 22 ms, same $1,900 for a chip that idles.', sim: only([bill('GPU bill', '$1,900 a month', 'bad')]) },
        { id: 'cpu', label: 'CPU replicas', consequence: 'Trees are branch lookups, not big matrix math. p95 22 ms, GPU bill $0.', sim: only([tiles(tile('p95', '22 ms', 'good'), tile('GPU bill', '$0', 'good'))]) },
        { id: 'quantize', label: 'Quantize the trees', consequence: 'Nothing to gain: the trees are already small and fast. The GPUs still bill.', sim: only([bill('GPU bill', '$1,900 a month', 'bad')]) },
      ],
      correct: 'cpu', why: 'GPUs speed up large matrix math. Tree models serve fast on CPUs; Google does not recommend GPUs for AutoML tabular models either.' },
    { id: 'hw-gpu', from: 'ops', report: 'care-rx-photo: deep image network, 300 photos a second. CPU replicas at 100%, p95 1.6 s. Pharmacists wait at most 300 ms.',
      ask: 'What serves the photo model?',
      before: only([lat(900, 1_600, 'bad', 'under 300 ms')]),
      options: [
        { id: 'cpu', label: 'Twice as many CPU replicas', consequence: 'The queue shortens. Each photo still takes 900 ms on a CPU.', sim: only([lat(900, 1_100, 'bad', 'under 300 ms')]) },
        { id: 'gpu', label: 'GPU replicas', consequence: 'The image network\'s matrix math runs in parallel. p95 90 ms at 300 photos a second.', sim: only([lat(40, 90, 'good', 'under 300 ms')]) },
        { id: 'quantize', label: 'Quantize it to 8 bits on the same CPU replicas', consequence: 'A quarter the size. Each photo now takes 420 ms on a CPU, so p95 is 700 ms against 300.', sim: only([lat(420, 700, 'bad', 'under 300 ms')]) },
      ],
      correct: 'gpu', why: 'A deep image network under steady load is the case for GPUs: each answer is heavy matrix math that a GPU runs in parallel.' },
    { id: 'hw-tpu', from: 'cost', report: 'Play\'s in game chat runs a large open language model for 50,000 players, all day. The GPU line is the biggest on Play\'s bill, and Oskar wants the cost per reply down. Play load tested each option on a copy of a week of its own chat traffic.',
      ask: 'What should the language model serve on?',
      before: only([tiles(tile('Model', 'large transformer'), tile('Players', '50,000'), tile('Busy', 'all day'))]),
      options: [
        { id: 'cpu', label: 'CPU replicas', consequence: 'A large transformer on CPUs answers in seconds per reply.', sim: only([lat(3_800, 6_500, 'bad', 'under 1,000 ms')]) },
        { id: 'tpu', label: 'Cloud TPUs, sized to the model', consequence: 'In Play\'s load test the TPUs, busy all day with transformer math, served the same chat for less per reply than the GPUs. That is this model under this load; a spiky or small model could come out the other way.', sim: only([tiles(tile('Cost per reply, load test', 'lower than GPU', 'good'), tile('Load', 'steady, all day'))]) },
        { id: 'gpu', label: 'The same GPUs, with autoscaling to trim idle hours', consequence: 'Busy all day, so there are no idle hours to trim: the cost per reply stays where it was.', sim: only([tiles(tile('Cost per reply, load test', 'as before', 'bad'), tile('Idle hours trimmed', '0'))]) },
      ],
      correct: 'tpu', why: 'TPUs are built for big matrix math, and Google describes TPU v6e as optimized for training and serving transformer models. Whether that beats GPUs depends on the model and the load, so test it: here a load test on steady, heavy chat traffic showed it.' },
    { id: 'hw-edge', from: 'job', report: 'Asked: read parcel labels in vans on rural routes. No signal for an hour at a time. The scan must work anyway.',
      ask: 'Where does the label model run?',
      before: only([tiles(tile('Signal', 'none for 1 hour', 'bad'), tile('Scans in that hour', '60'))]),
      options: [
        { id: 'edge', label: 'On the scanner: export a small model as TF Lite', consequence: 'The model runs on the device. Scans work with no signal and sync later.', sim: only([tiles(tile('Scans with no signal', '60 of 60', 'good'))]) },
        { id: 'gpu', label: 'A fast GPU endpoint in the cloud', consequence: 'Fast, when it can be reached. For an hour it cannot.', sim: only([tiles(tile('Scans with no signal', '0 of 60', 'bad'))]) },
        { id: 'queue', label: 'Queue scans on the scanner and send them when signal returns', consequence: 'Every scan is read, up to an hour late, after the van has left the stop with a misread label.', sim: only([tiles(tile('Scans read at the stop', '0 of 60', 'bad'))]) },
      ],
      correct: 'edge', why: 'No network means no endpoint. An edge model, such as a TF Lite export, runs on the device itself.' },
    { id: 'hw-distill', from: 'speed', report: 'Market wants the support model inside the phone app. Quantized to 8 bits it is still 2.1 GB. The app may use 200 MB.',
      ask: 'How does the model fit the phone?',
      before: only([tiles(tile('Model, 8 bit', '2.1 GB', 'bad', 'under 200 MB'), tile('App limit', '200 MB'))]),
      options: [
        { id: 'quantize', label: 'Quantize harder: 4 bits', consequence: 'Half the size, 1 GB. Still five times the limit, and answers get worse.', sim: only([bill('Model, 4 bit', '1 GB', 'bad', 'under 200 MB')]) },
        { id: 'online', label: 'Keep it on an endpoint the app calls over the network', consequence: 'Nothing to fit, and the model is not inside the app: with no signal, support answers stop.', sim: only([bill('Answers with no signal', '0', 'bad')]) },
        { id: 'distill', label: 'Distill a small student from it', consequence: 'The student is 150 MB and handles the narrow task the app needs.', sim: only([tiles(tile('Student model', '150 MB', 'good', 'under 200 MB'), tile('Task', 'support answers only'))]) },
      ],
      correct: 'distill', why: 'Quantization is the first move, but it shrinks a model a few times at most. To shrink it ten times for one narrow task, distill a smaller student from it.' },
    { id: 'hw-two', from: 'job', report: 'Freight wants its damage photo model on the van scanners. Rural routes lose signal for an hour at a time, about 60 scans. The model is 1.8 GB and the scanner app may use 100 MB. Damage caught may fall by 3 in 100 at most.',
      ask: 'Which two do you do?',
      before: only([tiles(tile('Model', '1.8 GB'), tile('Scanner app limit', '100 MB'), tile('Scans in a dead hour', '60'))]),
      options: [
        { id: 'distill', label: 'Distill a small student model for the damage task', consequence: 'The student is 80 MB and catches 2 fewer in 100. Served from the cloud, it checks 0 of the 60 scans in a dead hour.', sim: only([bill('Scans checked with no signal', '0 of 60', 'bad')]) },
        { id: 'edge', label: 'Export the model to run on the scanners themselves', consequence: 'On the scanner it needs no signal, but at 1.8 GB it is 18 times the app limit. It cannot ship.', sim: only([bill('Model on the scanner', '1.8 GB', 'bad', 'under 100 MB')]) },
        { id: 'quantize', label: 'Quantize the weights from 32 bits to 8', consequence: 'A quarter the size, 450 MB: still 4 times the app limit, and still served from the cloud.', sim: only([bill('Model, 8 bit', '450 MB', 'bad', 'under 100 MB')]) },
        { id: 'gpu', label: 'A GPU endpoint in the cloud, for speed', consequence: 'Fast when the van has signal. In a dead hour, 0 of 60 scans are checked.', sim: only([bill('Scans checked with no signal', '0 of 60', 'bad')]) },
      ],
      correct: 'distill', also: 'edge', why: 'Two limits, two steps. No signal means the model runs on the scanner itself, as an edge model. 1.8 GB down to 100 MB is too big a cut for quantization, which shrinks a model a few times at most, so distill a small student and export that.' },
    { id: 'hw-x-bank', exam: true, from: 'speed', report: 'Tycho Bank\'s cheque reader is a deep image network on CPU replicas. Between 9 and 5 the branches send about 200 cheque images a second, and the teller screen waits at most 300 ms; overnight almost nothing comes in. Today p95 is 1.4 seconds. The reader catches 98 misread amounts in 100, and model risk will not accept fewer. Oskar accepts a higher bill in business hours if it does not run all night.',
      ask: 'What should you do?',
      before: only([lat(800, 1_400, 'bad', 'under 300 ms'), tiles(tile('Misread amounts caught', '98 in 100', 'good', '98 or more'), tile('CPU busy, 2 pm', '100%', 'bad'))]),
      options: [
        { id: 'gpu', label: 'GPU replicas, autoscaling down to 1 overnight', consequence: 'The network\'s matrix math runs in parallel: p95 70 ms at 2 pm, 98 caught in 100, and one replica overnight.', sim: only([lat(30, 70, 'good', 'under 300 ms')]) },
        { id: 'quantize', label: 'Quantize the network to 8 bits on the same CPU replicas', consequence: 'A quarter the size and twice as fast, still 98 caught in 100: p95 650 ms, over 300.', sim: only([lat(380, 650, 'bad', 'under 300 ms')]) },
        { id: 'cpu', label: 'Three times as many CPU replicas', consequence: 'The queue shortens, but each image still takes 800 ms on a CPU. p95 950 ms.', sim: only([lat(800, 950, 'bad', 'under 300 ms')]) },
        { id: 'gpufixed', label: 'GPU replicas, the same four around the clock', consequence: 'p95 70 ms at 2 pm, and four GPU replicas bill all night for almost no cheques. Oskar\'s line fails.', sim: only([bill('GPU replicas at 3 am', '4', 'bad', '1')]) },
      ],
      correct: 'gpu', why: 'A deep image network under steady daytime load is the case for GPUs, and autoscaling keeps the night cheap; the same GPUs fixed all night pay for nothing. Quantizing about halves the time, and the screen needs it cut by nearly five. More CPUs shorten the queue, not each image. The 98 in 100 rules out nothing that keeps the network as it is.' },
    { id: 'hw-x-market', exam: true, from: 'cost', report: 'Tycho Market\'s review classifier is a 400 MB transformer network on CPU replicas. The seller page waits 120 ms, and today the slowest 1 in 20 answers take 180 ms. On held back reviews it is right 91 times in 100, and the trust team accepts no more than one point less. Oskar says the serving bill cannot grow. Tobi wants the fix shipped in a week, and the model was trained on eight GPUs.',
      ask: 'Which approach meets these requirements?',
      before: only([lat(90, 180, 'bad', 'under 120 ms'), tiles(tile('Right on held back', '91 in 100', 'good', '90 or more'), tile('Bill', '$900 a month'))]),
      options: [
        { id: 'quantize', label: 'Quantize the weights to 8 bits and keep the CPU replicas', consequence: 'A quarter of the memory, p95 95 ms, right 90.6 times in 100 on the same reviews. Same replicas, same bill, shipped Wednesday.', sim: only([lat(50, 95, 'good', 'under 120 ms'), bill('Bill', '$900 a month', 'good')]) },
        { id: 'gpu', label: 'Move it to GPU replicas, one NVIDIA L4 each', consequence: 'p95 30 ms with no loss, at four times the bill. Oskar\'s line fails.', sim: only([bill('Bill', '$3,600 a month', 'bad', '$900 or less')]) },
        { id: 'distill', label: 'Distill a six layer student model from it', consequence: 'The student answers in 25 ms and is right 90.4 times in 100, after three weeks of training and evaluation: two weeks late.', sim: only([tiles(tile('Right on held back', '90.4 in 100', 'good', '90 or more'), tile('Weeks', '3', 'bad', '1'))]) },
        { id: 'quantize4', label: 'Quantize the weights to 4 bits and keep the CPU replicas', consequence: 'An eighth of the memory and p95 70 ms, shipped Wednesday, and right 88.7 times in 100 on the same reviews: more than a point down. The trust team\'s line fails.', sim: only([lat(40, 70, 'good', 'under 120 ms'), bill('Right on held back', '88.7 in 100', 'bad', '90 or more')]) },
      ],
      correct: 'quantize', why: 'Quantization keeps the model and stores its weights in fewer bits: at 8 bits, a small, measured loss for a large cut in size and time, on the replicas already paid for. 4 bits cuts deeper and loses more than the trust team allows. GPUs meet the time at four times the bill, and distillation trains a new model that takes weeks. The training GPUs decide nothing.' },
  ],
  clue: {
    scenario: 'The fraud network takes 160 ms on CPU replicas. Checkout waits [[ms]]. Recall may fall [[recall]]. Oskar says the bill [[bill]]. It was [[trained]] and has [[layers]].',
    phrases: [
      { id: 'ms', text: '100 ms', owner: 'speed', why: 'About twice as fast.' },
      { id: 'recall', text: 'by one point at most', owner: 'quality', why: 'This rules out distillation, which loses more. 8 bit quantization usually loses little.' },
      { id: 'bill', text: 'cannot grow', owner: 'cost', why: 'A bill that cannot grow rules out GPU replicas.' },
      { id: 'trained', text: 'trained on GPUs', owner: null, why: 'Training hardware does not pick it.' },
      { id: 'layers', text: '12 layers', owner: null, why: 'Depth alone does not pick it.' },
    ],
    verdict: 'Quantize to 8 bits and keep the CPU replicas.',
  },
};

// ---------- Launch: Tycho Bank's fraud check at checkout, from blank ----------

// Game prices: monthly, scaled for Tycho Bank. Real prices depend on volume and region.
const MODE_NAME: Record<string, string> = { public: 'Public endpoint', batch: 'Nightly batch', psc: 'Private endpoint', cloudrun: 'Cloud Run server' };

const launch: LaunchSpec = {
  brief: 'Tycho Bank\'s checkout sends each card swipe to the fraud model and waits at most 100 ms for an answer. Swipes run 40 a second at night and 900 a second at payday noon. About 1 swipe in 1,000 is fraud. The model needs each card\'s last 10 minutes and 30 days of spending, which sit in BigQuery feature tables. Card systems run on Tycho\'s own network, and card numbers may not cross the public internet. A new version may reach no more than 5% of customers before it is trusted.',
  checks: {
    job: 'Asked: score each swipe at checkout, before the payment goes through.',
    quality: 'At least 80 of every 100 frauds caught on held back swipes, at 1 false alarm in 200. Where did that number come from?',
    speed: 'p95 under 100 ms at payday noon, and the first swipe of the morning too.',
    cost: 'Under $2,500 a month. A fraud costs Tycho Bank $400 on average.',
    risk: 'Does a card number ever cross the internet? If a new version is wrong, how many customers meet it?',
  },
  budget: 2500,
  // Option order is fixed so the canvas does not jump, and set so no position is a winning habit.
  columns: [
    { key: 'mode', title: 'How checkout reaches the model', options: [
      { id: 'public', name: 'Agent Platform endpoint, dedicated public', short: 'Public endpoint', desc: 'Online endpoint reached over the internet, on its own networking plane.', cost: 420, managed: 2, care: 1 },
      { id: 'batch', name: 'Nightly batch job, scores in a table', short: 'Nightly batch', desc: 'Scores every card at 2 am. Checkout reads the card\'s score.', cost: 60, managed: 1, care: 0 },
      { id: 'psc', name: 'Agent Platform endpoint, Private Service Connect', short: 'Private endpoint', desc: 'Online endpoint on an internal IP inside Tycho\'s network.', cost: 460, managed: 2, care: 3 },
      { id: 'cloudrun', name: 'Custom server on Cloud Run, public URL', short: 'Cloud Run', desc: 'Your container, run on request, reached at a public address.', cost: 300, managed: 3, care: 1 } ] },
    { key: 'feat', title: 'Card history at prediction time', options: [
      { id: 'bq', name: 'Query BigQuery on each swipe', short: 'BigQuery query', desc: 'The same tables training used, one query per swipe.', cost: 150, managed: 1, care: 1 },
      { id: 'fs', name: 'Agent Platform Feature Store, online serving', short: 'Feature Store', desc: 'The same BigQuery tables, synced and served by card ID.', cost: 380, managed: 3, care: 2 },
      { id: 'req', name: 'Only what the swipe carries', short: 'Swipe only', desc: 'Amount, merchant, place. No card history.', cost: 0, managed: 1, care: 0 } ] },
    { key: 'model', title: 'Model and serving hardware', options: [
      { id: 'dnngpu', name: 'Deep network on GPU replicas', short: 'Deep net, GPU', desc: 'Catches 87 in 100 on held back swipes.', cost: 1400, managed: 2, care: 2 },
      { id: 'trees', name: 'Boosted trees on CPU replicas', short: 'Trees, CPU', desc: 'Catches 84 in 100 on held back swipes.', cost: 200, managed: 1, care: 1 },
      { id: 'dnnq', name: 'Deep network quantized to 8 bits, CPU replicas', short: 'Deep net 8 bit, CPU', desc: 'Catches 86 in 100 on held back swipes.', cost: 350, managed: 1, care: 2 } ] },
    { key: 'scale', title: 'Replicas', options: [
      { id: 'auto', name: 'Autoscaling, min 2, max 20', short: 'Autoscale 2 to 20', desc: 'Adds replicas past 60% CPU, removes them after.', cost: 700, managed: 3, care: 2 },
      { id: 'zero', name: 'Autoscaling, min 0, max 20', short: 'Scale to zero', desc: 'A Preview setting. No replicas when idle. The first request waits for one to start.', cost: 150, managed: 2, care: 0 },
      { id: 'small', name: 'Autoscaling, min 2, max 4', short: 'Autoscale 2 to 4', desc: 'Enough for the night and an ordinary lunch.', cost: 300, managed: 1, care: 1 },
      { id: 'fixed', name: '20 replicas, always on', short: '20 always on', desc: 'Ready for payday noon all day and all night.', cost: 2600, managed: 1, care: 3 } ] },
    { key: 'roll', title: 'How a new version goes live', options: [
      { id: 'shadow', name: 'Shadow for two weeks, then switch', short: 'Shadow', desc: 'The new version gets a copy of every swipe; its answers are logged, not used. Two models serve every swipe.', cost: 600, managed: 2, care: 3 },
      { id: 'swap', name: 'Replace the old version at once', short: 'All at once', desc: 'Deploy and send it 100%.', cost: 0, managed: 1, care: 0 },
      { id: 'canary', name: 'Canary: 5% for a day, then 100', short: 'Canary 5%', desc: 'Traffic split on the same endpoint.', cost: 50, managed: 3, care: 2 },
      { id: 'ab', name: 'A/B test: 50/50 for two weeks', short: 'A/B 50/50', desc: 'Traffic split on the same endpoint, evenly.', cost: 80, managed: 2, care: 1 } ] },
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
        : { ok: true, why: `Caught ${caught} of 100 on held back swipes, at 1 false alarm in 208.` };
    const base = p.model === 'trees' ? 22 : p.model === 'dnnq' ? 70 : 35;
    const p95 = base + (p.feat === 'fs' ? 6 : p.feat === 'bq' ? 1400 : 0) + (p.mode === 'cloudrun' ? 8 : p.mode === 'public' ? 4 : 0);
    let speed: Mark;
    let lane = 'fast';
    if (batch) { speed = { ok: false, why: 'No answer at checkout at all: the score was made last night.' }; lane = 'none'; }
    else if (p.feat === 'bq') { speed = { ok: false, why: `A BigQuery query per swipe: p95 ${p95.toLocaleString('en-US')} ms. Checkout gave up at 100.` }; lane = 'slow'; }
    else if (p.scale === 'zero') { speed = { ok: false, why: 'Scale to zero: at 6:02 the first swipes got "not ready" for 40 seconds while a replica started.' }; lane = 'slow'; }
    else if (p.scale === 'small') { speed = { ok: false, why: 'Four replicas fill at payday noon. p95 640 ms from 11:55 to 12:20.' }; lane = 'slow'; }
    else speed = { ok: true, why: `p95 ${p95} ms at payday noon, and the 6 am swipe answered warm.` };
    const net = p.mode === 'public' || p.mode === 'cloudrun';
    const rollRisk: Record<string, string> = {
      swap: 'All at once: every customer meets a new version the day it ships.',
      ab: 'A 50/50 split shows half of all customers an untrusted version for two weeks.',
      canary: '5% for a day, then 100.',
      shadow: 'No customer meets a new version until two weeks of its answers are compared.',
    };
    const risk: Mark = net
      ? { ok: false, why: `${MODE_NAME[p.mode!]} is reached over the internet, so card numbers cross it.` }
      : p.roll === 'swap' || p.roll === 'ab'
        ? { ok: false, why: rollRisk[p.roll] }
        : { ok: true, why: `${batch ? 'Scores stay inside Tycho.' : 'Card numbers stay on an internal address.'} ${rollRisk[p.roll!]}` };
    return { bill, marks: { job, quality, speed, risk }, lane };
  },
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
    if (p.roll === 'shadow') tips.push('A shadow runs a second model on every swipe for two weeks. A 5% canary meets Yara\'s rule for $550 less.');
    if (p.model === 'dnnq') tips.push('The 8 bit network costs $150 more to catch 2 more frauds in 100. The brief asks for 80.');
    return tips.length ? tips.join(' ') : null;
  },
};

// ---------- Peaks: each level ends with the part it built under load ----------

const peaks: Record<string, Level['peak']> = {
  'serve-1': {
    by: 'speed', title: 'Monday lunch',
    text: 'Monday lunch: 400 swipes a second, each sent with its own amount and place. Typical answer 38 ms, slowest 1 in 20 at 61. Checkout never waits.',
    sim: sim([n('pos', 'Checkout', '400 swipes a second'), n('ep', 'Online endpoint', 'fraud model', 'good'), n('ans', 'Answer', 'fraud or not', 'good')],
      [e('pos', 'ep', 4, 'good'), e('ep', 'ans', 4, 'good')], undefined, [wait(38, 61, 'good')]),
  },
  'serve-2': {
    by: 'ops', title: 'Tuesday, 10:12',
    text: 'The prebuilt container passes its health check, loads model.bst and takes traffic. No server code, no Dockerfile, three days before Friday.',
    sim: only([text('deploy log', [{ v: 'image: prebuilt xgboost 2.1' }, { v: 'health check 200 OK', tone: 'good' }, { v: 'deployed fraud-v1, 100% of traffic', tone: 'good' }])]),
  },
  'serve-3': {
    by: 'quality', title: 'Tuesday, 7:06 pm',
    text: 'Champion moves back to v2 and the deploy step reruns. Six minutes later false alarms are 480 per 100,000 again, and v3 waits in the registry for a post mortem.',
    sim: only([table('fraud model in Model Registry', VERS, [['v2', 'default, champion', 0.91, 480], ['v3', '', 0.93, 960]], { rowTones: ['good', null] }), bill('False alarms per 100k, live', '480', 'good')]),
  },
  'serve-4': {
    by: 'risk', title: 'Canary, day one',
    text: 'v4 takes 5%: 60,000 swipes. Its false alarms and speed match v3. Wednesday it takes 100%, and nobody outside Kepler noticed the change.',
    sim: only([table('day one, live', ['version', 'swipes', 'false alarms per 100k'], [['v3', '1,140,000', 478], ['v4', '60,000', 483]], { rowTones: [null, 'good'] }), split('v3', 0, 'v4', 100)]),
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
  { id: 'serve-1', title: 'A hundred milliseconds', hook: 'A swipe at checkout gives us 100 milliseconds. Mirae\'s model is trained. Nothing calls it yet.', hookBy: 'speed', symptom: 'A fraud model nobody can call', idea: batchOnline, peak: peaks['serve-1'],
    reflect: 'Why does a fraud check at checkout need an online endpoint when a nightly batch job is cheaper? One line, in your own words.',
    proof: 'On 100,000 held back swipes, the online endpoint caught 84 of the 100 frauds, where the nightly batch job caught 31.',
    after: { by: 'job', text: 'Asked: score each swipe at checkout. Each swipe now gets an answer in 38 ms; loan scores still land at 1:40 am.' } },
  { id: 'serve-2', title: 'The box it ships in', hook: 'fraud-v1 uploaded. Deploy blocked: no serving container chosen.', hookBy: 'ops', symptom: 'A model file with nothing to serve it', idea: containers, peak: peaks['serve-2'],
    reflect: 'Why was the prebuilt XGBoost container enough for model.bst, and what would have called for a custom one? One line, in your own words.',
    proof: 'The prebuilt container passed its health check with 200 OK and took 100% of traffic, with 0 lines of server code.',
    after: { by: 'speed', text: 'The fraud model is live on Tuesday, in Google\'s container. I told Freight their PyTorch model can ship the same way.' } },
  { id: 'serve-3', title: 'Which version is live?', hook: 'Version 3 scored 0.93 on held back swipes. False alarms doubled overnight. Which version is answering right now?', hookBy: 'quality', symptom: 'False alarms doubled overnight', idea: registry, peak: peaks['serve-3'],
    reflect: 'Why did moving the champion alias back to v2 undo the damage faster than uploading v2 again? One line, in your own words.',
    proof: 'After the alias moved, false alarms were back to 480 per 100,000 swipes in 6 minutes.',
    after: { by: 'quality', text: 'Six versions, each with its evaluation and an alias. v3 scored 0.93 and failed live. I would like to know why before v4.' } },
  { id: 'serve-4', title: '5% first', hook: 'Version 4 is better on last month\'s swipes. Who is the first customer it declines, and will we know by lunch?', hookBy: 'risk', symptom: 'A better version nobody dares ship', idea: rollout, peak: peaks['serve-4'],
    reflect: 'Why did a 5% canary suit v4 better than a 50/50 A/B test? One line, in your own words.',
    proof: 'On day one, 60,000 swipes reached v4 live, and its false alarms (483 per 100,000) and slowest 1 in 20 (63 ms) matched v3\'s 478 and 61 ms.',
    after: { by: 'risk', text: 'Every new fraud version meets 5% of customers for a day first. Who are the 5%? Anyone. That is fair.' } },
  { id: 'serve-5', title: 'What the swipe does not carry', hook: 'Swipes in the last 10 minutes was the strongest feature in training. At checkout, where does that number come from?', hookBy: 'quality', symptom: 'The best feature missing at checkout', idea: serveFeatures, peak: peaks['serve-5'],
    reflect: 'Why must the card history at checkout come from the same tables training used? One line, in your own words.',
    proof: 'Held back, the model caught 85 in 100 frauds, and live it caught 84 in 100.',
    after: { by: 'quality', text: 'The card history at checkout is the number training saw, to the cent. Held back 85, live 84. Two numbers that agree.' } },
  { id: 'serve-6', title: 'Payday noon', hook: 'Payday noon: 900 swipes a second. At 12:04 checkout timed out on 3,100 people.', hookBy: 'speed', symptom: 'Checkout timeouts at noon', idea: endpointScale, peak: peaks['serve-6'],
    reflect: 'Why did autoscaling between 3 and 20 replicas fix payday noon when a bigger machine did not? One line, in your own words.',
    proof: 'At payday noon, with 900 swipes a second, p95 held at 58 ms while replicas climbed from 3 to 11.',
    after: { by: 'speed', text: 'Payday noon runs on 11 replicas, the night on 3. 3,100 people timed out last payday; this one, none.' } },
  { id: 'serve-7', title: 'Smaller, then faster', hook: 'The deep network catches 3 more frauds in 100. On GPUs it adds $2,100 a month. A fraud costs us $400.', hookBy: 'cost', symptom: 'A better model too slow for checkout', idea: serveHardware, peak: peaks['serve-7'],
    reflect: 'Why was quantizing the network a better way to reach 100 ms than moving it to GPUs? One line, in your own words.',
    proof: 'On the same held back swipes, the 8 bit network caught 86 in 100 at a p95 of 72 ms, with the bill still $700 a month.',
    after: { by: 'cost', text: 'Two more frauds caught in a hundred, for $0 more a month. At $400 a fraud, that line pays for Kepler\'s coffee.' } },
];

// ---------- Change orders: one fact changes after the launch passes ----------

const changes: ChangeOrder[] = [
  { id: 'rings', by: 'quality', text: 'Fraud rings now test stolen cards with small swipes first. Mirae\'s bar rises to 85 caught in 100.',
    dropTips: ['The 8 bit network costs $150 more to catch 2 more frauds in 100. The brief asks for 80.'],
    brief: [['About 1 swipe in 1,000 is fraud.', 'About 1 swipe in 1,000 is fraud, and fraud rings now test stolen cards with small swipes first.']],
    checks: { quality: 'At least 85 of every 100 frauds caught on held back swipes, rings included, at 1 false alarm in 200. On which rows?' },
    judge(p, v) {
      if (!v.marks.quality?.ok) return v;
      if (p.model === 'trees') return { ...v, marks: { ...v.marks, quality: { ok: false, why: 'Caught 82 of 100 with rings in the held back swipes. The trees miss the small test swipes.' } } };
      return { ...v, marks: { ...v.marks, quality: { ok: true, why: `Caught ${p.model === 'dnnq' ? 86 : 87} of 100, rings included. The network sees the pattern of small swipes.` } } };
    } },
  { id: 'regulator', by: 'risk', text: 'The banking regulator now asks that a new fraud version decide no customer\'s swipe until two weeks of its live answers are reviewed.',
    dropTips: ['A shadow runs a second model on every swipe for two weeks. A 5% canary meets Yara\'s rule for $550 less.'],
    brief: [['A new version may reach no more than 5% of customers before it is trusted.', 'A new version may decide no customer\'s swipe until two weeks of its live answers are reviewed.']],
    checks: { risk: 'Does a card number ever cross the internet? Who meets a new version before two weeks of its answers are reviewed?' },
    judge(p, v) {
      if (!v.marks.risk?.ok) return v;
      if (p.roll === 'canary') return { ...v, marks: { ...v.marks, risk: { ok: false, why: 'A canary lets 5% of customers meet an unreviewed version. The regulator said none.' } } };
      return { ...v, marks: { ...v.marks, risk: { ok: true, why: 'A shadow sees every swipe and decides none until its two weeks are reviewed.' } } };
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
      n('ep', 'Fraud endpoint', l1 ? 'online, per swipe' : 'not built', at(l1), !l1),
      n('net', 'Private Service Connect', l6 ? 'internal IP' : 'not built', at(l6), !l6),
      n('fs', 'Feature Store', l5 ? 'card history by ID' : 'not built', at(l5), !l5),
      n('rep', 'Replicas', l6 ? 'autoscale 3 to 20' : 'not built', at(l6), !l6),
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
      n('reg', 'Model Registry', l3 ? 'champion: v4' : 'not built', at(l3), !l3),
      n('box', 'Prebuilt container', l2 ? 'XGBoost' : 'not built', at(l2), !l2),
      n('split', 'Traffic split', l4 ? '95 / 5, then 100' : 'not built', at(l4), !l4),
      n('ep', 'Fraud endpoint', l1 ? 'online' : 'not built', at(l1), !l1),
    ],
    edges: [
      e('reg', 'box', l2 && l3 ? 2 : 0, l2 && l3 ? 'good' : 'idle', 'champion'),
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
  launchLine: 'A fraud costs Tycho Bank $400. A false alarm costs a customer their dinner. The whole check may cost $2,500 a month. Build it.',
  launchBy: 'cost',
  cloud,
};
