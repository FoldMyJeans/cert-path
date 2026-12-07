import type { ChangeOrder, Idea, LaunchSpec, Level, Mark, Picks, Sim, Tone, Unit, Verdict } from '../engine/types';
import { curve, e, grid, hist, n, only, sim, table, text, tile, tiles } from './kit';

// Unit 5 of the Machine Learning Engineer course: Pipelines. Weeks 10 to 11 at Kepler itself.
// The turn has happened: Market's returns model from unit 1 was wrong for three weeks and nobody was watching.
// Kepler rebuilds it (logistic regression with TRANSFORM, scored every 15 minutes) as a pipeline that retrains itself.
// Every wrong option in an attempt is the right answer somewhere in this unit; every claim names a row in facts-pipeline.ts.

// ---------- Shared numbers ----------
// Held back rows: the same 10,000 orders as unit 1, 400 of them returns. The champion catches 72 in 100 (288),
// and 31 in 100 flags are real (641 false alarms). A return can arrive up to 30 days after the order.

const HELD = '10,000 held back orders, 400 of them returns';
/** Caught against false alarms on the held back orders. caught is out of 400. */
const returns = (caught: number, alarms: number, title = HELD) => {
  const good = caught >= 280 && caught / (caught + alarms) >= 0.3;
  return grid(title, 'return', 'kept', [caught, 400 - caught, alarms, 9600 - alarms], [good ? 'good' : 'bad', good ? undefined : 'bad', undefined, undefined]);
};
const bill = (label: string, value: string, tone?: Tone, target?: string) => tiles(tile(label, value, tone, target));
/** A pipeline run log, one line per step. */
const run = (title: string, lines: [string, string, Tone?][]) => text(title, lines.map(([k, v, tone]) => ({ k, v, tone })));

// ---------- Level 1: what runs the steps ----------

const orchestrate: Idea = {
  id: 'orchestrate',
  idea: 'When the whole job is ML steps and you need to know what made each model, run them as Agent Platform Pipelines, which records every input and output. Airflow is for an ML step inside a wider data schedule; Ray is for scaling Python code.',
  runnerUp: 'A DAG on Managed Service for Apache Airflow',
  facts: ['E1', 'E2', 'E3', 'E4', 'E5'],
  part: 'The returns pipeline on Agent Platform Pipelines: pull, train, evaluate, score',
  attempt: {
    setup: 'In week 1 Mirae built the returns model by hand: a query to pull orders, CREATE MODEL with TRANSFORM, ML.EVALUATE, then a scheduled query that scores new orders every 15 minutes. Nobody wrote down which orders or settings made it. Kepler wants the four steps to run again each week on Agent Platform (formerly Vertex AI), in order, with a record of every input and output.',
    ask: 'What runs the steps?',
    before: only([
      run('week 1, by hand', [['1 pull', 'a console query, saved nowhere', 'warn'], ['2 train', 'CREATE MODEL, settings in a chat message', 'warn'], ['3 evaluate', '72 caught in 100, on which rows?', 'warn'], ['4 score', 'every 15 minutes']]),
      tiles(tile('Times retrained since', '0', 'bad'), tile('Weeks wrong before anyone saw', '3', 'bad'))]),
    options: [
      { id: 'airflow', label: 'A DAG on Managed Service for Apache Airflow (formerly Cloud Composer) with the four steps as tasks',
        consequence: 'The four tasks run each Sunday in order. Each logs that it ran; none records which orders, settings or score made returns v2. Kepler now keeps an Airflow environment for one four step job.',
        sim: only([run('airflow task log', [['pull', 'success'], ['train', 'success'], ['evaluate', 'success']]), bill('returns v2 traced to its orders', 'no', 'bad')]) },
      { id: 'kfp', label: 'Agent Platform Pipelines: each step a component, written with the Kubeflow Pipelines SDK',
        consequence: 'Sunday at 2:00 the pipeline runs serverlessly: pull, train, evaluate, score. Every parameter and artifact lands in ML Metadata, so returns v2 traces back to its orders snapshot, its settings and its score.',
        sim: sim([n('pull', 'Pull', 'orders snapshot', 'good'), n('train', 'Train', 'logistic regression', 'good'), n('eval', 'Evaluate', '72 in 100', 'good'), n('score', 'Score', 'every 15 min', 'good')],
          [e('pull', 'train', 2, 'good'), e('train', 'eval', 2, 'good'), e('eval', 'score', 2, 'good')], undefined,
          [run('lineage of returns v2', [['data', 'market.orders_2026_11_29', 'good'], ['settings', 'learn_rate 0.1, TRANSFORM bands', 'good'], ['held back', '72 caught in 100', 'good']])]) },
      { id: 'ray', label: 'A Ray cluster on Agent Platform running the steps as Python tasks',
        consequence: 'Ray spreads Python over many machines, but these steps are SQL that BigQuery already runs. The cluster bills all week until someone deletes it, and nothing records what made the model.',
        sim: only([tiles(tile('Cluster billed', '168 hours a week', 'bad'), tile('Cluster busy', '41 minutes a week', 'warn'))]) },
    ],
    correct: 'kfp',
    runnerUp: 'airflow',
    why: 'The whole job is ML steps, and the ask is a record of what made each model. Agent Platform Pipelines runs them serverlessly and records every parameter and artifact in ML Metadata, so lineage traces a model to its data. Airflow is the right home when the ML step is one task in a wider data schedule; here it is the whole job.',
  },
  incidents: [
    { id: 'orch-airflow', from: 'ops', report: 'Freight\'s nightly schedule: 38 data tasks across Cloud Storage, Spark and BigQuery, already on Airflow. Task 39 retrains the late parcel model after the loads finish.',
      ask: 'Where does the retrain run?',
      before: only([run('freight-nightly DAG', [['tasks 1 to 38', 'loads, Spark joins, BigQuery merges'], ['task 39', 'retrain late parcels, after 38', 'warn']])]),
      options: [
        { id: 'kfp', label: 'Move the retrain into its own Agent Platform Pipelines schedule', consequence: 'Two schedulers that know nothing of each other. Some nights the retrain starts before the loads end, on half a day of parcels.', sim: only([bill('Nights trained on half the parcels', '4 of 30', 'bad')]) },
        { id: 'airflow', label: 'Keep it as task 39 in the Airflow DAG, after the loads', consequence: 'It starts only when the 38 loads succeed, on the schedule the data team already watches.', sim: only([run('freight-nightly', [['tasks 1 to 38', 'success', 'good'], ['task 39', 'retrain started 03:12', 'good']])]) },
        { id: 'ray', label: 'A Ray cluster for the retrain', consequence: 'Fast Python for a job that waits on loads, not on compute.', sim: only([bill('Retrain waiting on', 'the loads', 'warn')]) },
      ],
      correct: 'airflow', why: 'Pipelines is the usual home for ML steps. Here the retrain is one task in a wider data schedule across many services, and Airflow already runs it after its inputs land.' },
    { id: 'orch-ray', from: 'speed', report: 'Play\'s team wrote Ray code that simulates 2 million player sessions in Python. On one laptop it takes 30 hours. I said Thursday.',
      ask: 'Where does it run?',
      before: only([tiles(tile('Sessions', '2 million'), tile('On one laptop', '30 hours', 'bad', 'by Thursday'))]),
      options: [
        { id: 'kfp', label: 'Rewrite it as pipeline components', consequence: 'Two weeks rewriting Python that already runs on Ray.', sim: only([bill('Days to rewrite', '10', 'bad')]) },
        { id: 'airflow', label: 'One Airflow task', consequence: 'One task on one worker: still 30 hours.', sim: only([bill('Run time', '30 hours', 'bad')]) },
        { id: 'ray', label: 'Ray on Agent Platform: the same Ray code on a cluster', consequence: '64 machines, few code changes, done in 40 minutes. Delete the cluster after, or it keeps billing.', sim: only([tiles(tile('Run time', '40 minutes', 'good'), tile('Code changed', '6 lines', 'good'))]) },
      ],
      correct: 'ray', why: 'Ray scales Python across machines, and Ray on Agent Platform runs existing Ray code with few changes. It bills while the cluster exists, so delete it after.' },
    { id: 'orch-lineage', from: 'risk', report: 'Bank\'s regulator asks which rows and which code made fraud v4. The notebook that trained it was edited 60 times since. Who can answer for v5?',
      ask: 'What answers the regulator from now on?',
      before: only([tiles(tile('Notebook edits since v4', '60', 'warn'), tile('Rows behind v4', 'unknown', 'bad'))]),
      options: [
        { id: 'notes', label: 'Keep the notebook and write the table name in each model\'s description', consequence: 'A sentence someone remembered to type, with no link to the rows or the code.', sim: only([bill('Versions with a note', '3 of 5', 'warn')]) },
        { id: 'kfp', label: 'Train every version through Agent Platform Pipelines', consequence: 'Each run records its data, parameters and model in ML Metadata. The lineage graph names v5\'s table and code.', sim: only([run('lineage of fraud v5', [['data', 'bank.swipes_2026_q3', 'good'], ['code', 'train component, commit 4f1c', 'good']])]) },
        { id: 'airflow', label: 'Run the notebook from an Airflow task', consequence: 'Now it runs on time. Which rows it read is still nowhere.', sim: only([bill('Rows behind v5', 'unknown', 'bad')]) },
      ],
      correct: 'kfp', why: 'A pipeline run records every parameter and artifact it uses or makes, so lineage answers which data and code made a model.' },
    { id: 'orch-tfx', from: 'quality', report: 'Care trains a TensorFlow model on 6 TB of clinic notes. I want it as a pipeline. Which SDK do we write it in?',
      ask: 'Which SDK?',
      before: only([tiles(tile('Framework', 'TensorFlow'), tile('Data', '6 TB of text'))]),
      options: [
        { id: 'tfx', label: 'TFX', consequence: 'Its standard components validate, transform and train TensorFlow at terabyte scale, and the pipeline runs on Agent Platform Pipelines.', sim: only([bill('Steps written by hand', '1 of 6', 'good')]) },
        { id: 'kfp', label: 'The Kubeflow Pipelines SDK, every step by hand', consequence: 'It works. Mirae writes the steps TFX already has for this case.', sim: only([bill('Steps written by hand', '6 of 6', 'warn')]) },
        { id: 'ray', label: 'Ray', consequence: 'Distributed Python, with no pipeline steps or records.', sim: only([bill('Runs recorded', 'none', 'bad')]) },
      ],
      correct: 'tfx', why: 'Google recommends TFX for TensorFlow pipelines over terabytes of structured or text data, and the Kubeflow Pipelines SDK for other cases. Both run on Agent Platform Pipelines.' },
    { id: 'orch-cluster', from: 'cost', report: 'Kepler\'s Ray cluster ran the weekly returns retrain: 40 minutes of work. It billed 168 hours last week. $1,900. Why?',
      ask: 'Where should the weekly retrain run?',
      before: only([tiles(tile('Work', '40 minutes a week'), tile('Billed', '168 hours', 'bad'))]),
      options: [
        { id: 'ray', label: 'Keep the cluster, on smaller machines', consequence: 'Cheaper hours, still 168 of them.', sim: only([bill('Billed', '168 hours', 'bad')]) },
        { id: 'airflow', label: 'An Airflow environment', consequence: 'An environment that runs all week for one weekly job.', sim: only([bill('Running', 'all week', 'warn')]) },
        { id: 'kfp', label: 'Agent Platform Pipelines', consequence: 'Serverless: the run bills for the 40 minutes its steps use.', sim: only([bill('Billed', '40 minutes', 'good')]) },
      ],
      correct: 'kfp', why: 'Pipelines runs serverlessly, per run. A Ray cluster bills from creation until it is deleted, which suits big Python work, not a short weekly SQL job.' },
  ],
  clue: {
    scenario: 'Kepler\'s returns retrain is [[steps]]. Mirae wants [[trace]]. Market\'s data team [[airflow]] for its own loads. The model is [[logreg]].',
    phrases: [
      { id: 'steps', text: 'four ML steps: pull, train, evaluate, score', owner: 'job', why: 'The whole job is ML steps, not one task in a wider data schedule.' },
      { id: 'trace', text: 'each model traced to the orders that made it', owner: 'quality', why: 'Pipelines records every artifact in ML Metadata, and lineage follows it back.' },
      { id: 'airflow', text: 'runs Airflow', owner: null, why: 'Another team\'s scheduler for its own loads. Airflow wins when the ML step is a task inside that schedule.' },
      { id: 'logreg', text: 'a logistic regression in BigQuery ML', owner: null, why: 'Pipeline steps can run BigQuery ML; the model type does not pick the orchestrator.' },
    ],
    verdict: 'Agent Platform Pipelines: the steps as components, every run recorded with its lineage.',
  },
};

// ---------- Level 2: steps that need not run again ----------

const RUNS = ['run', 'pull', 'train', 'evaluate', 'cost'];
const pipelineCache: Idea = {
  id: 'pipeline-cache',
  idea: 'With execution caching on, a step whose inputs and spec match an earlier run reuses its outputs. Keep it on for steps that give the same answer to the same inputs, and off for a step that reads something that changes. Reuse templates and prebuilt components instead of writing steps again.',
  runnerUp: 'Keep caching off so every step is always fresh',
  facts: ['E6', 'E7', 'E8', 'E9', 'E10'],
  part: 'Execution caching on the returns pipeline; the pull reads a dated snapshot',
  attempt: {
    setup: 'The returns pipeline has four steps: pull two years of orders (40 minutes, $18), train, evaluate, score. The pull reads a dated snapshot, orders_2026_11_29. Mirae is editing only the evaluate step and runs the pipeline after each edit. The runs are sent with enable_caching=False, copied from a tutorial. Yesterday she ran it eleven times.',
    ask: 'How do the next runs stop paying for the pull?',
    before: only([
      table('yesterday\'s runs', RUNS, [['1', '40 min', '6 min', '2 min', '$21'], ['2', '40 min', '6 min', '2 min', '$21'], ['11', '40 min', '6 min', '2 min', '$21']], { rowTones: [null, 'warn', 'warn'], note: 'Runs 3 to 10 look the same. Only evaluate changed.' }),
      tiles(tile('Spent yesterday', '$231', 'bad'), tile('Runs where the pull\'s input changed', '0 of 11', 'warn'))]),
    options: [
      { id: 'nocache', label: 'Keep caching off so every step is always fresh',
        consequence: 'Fresh, and the same 40 minutes on the same snapshot each time. Today\'s ten edits cost $210 and most of the day.',
        sim: only([bill('Spent today', '$210', 'bad')]) },
      { id: 'template', label: 'Rebuild the pipeline from a Template Gallery template',
        consequence: 'A Google template for tabular training, with its own steps. Mirae ports her evaluate step into it. The steps were never the problem.',
        sim: only([bill('Days lost porting', '2', 'warn')]) },
      { id: 'cache', label: 'Drop enable_caching=False, so execution caching is on',
        consequence: 'Run 12: pull and train find an earlier execution with the same inputs and spec in ML Metadata and reuse its outputs. Only evaluate runs: 2 minutes, $1.',
        sim: only([table('run 12', RUNS, [['12', 'cached', 'cached', '2 min', '$1']], { cellTones: { '0,1': 'good', '0,2': 'good', '0,4': 'good' } })]) },
    ],
    correct: 'cache',
    runnerUp: 'nocache',
    why: 'A cached step is skipped when its inputs, output definition and component spec match an earlier execution. The pull reads a dated snapshot, so the same inputs give the same rows and reuse is safe. Caching off is right only for a step whose same inputs can give a different answer.',
  },
  incidents: [
    { id: 'cache-stale', from: 'ops', report: 'returns-weekly, Sunday: pull step cached, 0 seconds. Its query: SELECT * FROM market.orders. Model v9 trained on last week\'s orders.',
      ask: 'What do you change?',
      before: only([run('returns-weekly, Sunday', [['pull', 'cached from last Sunday', 'warn'], ['train', 'cached', 'warn'], ['new orders in training', '0 of 280,000', 'bad']])]),
      options: [
        { id: 'cache', label: 'Leave caching on; it saved 40 minutes', consequence: 'It saves 40 minutes by skipping the new week. Cached results never expire, so next Sunday skips that one too.', sim: only([bill('New orders in training', '0', 'bad')]) },
        { id: 'nocache', label: 'Turn caching off for the pull step: set_caching_options(False)', consequence: 'The pull reads the live table every run, and the steps after it rerun because its output changed.', sim: only([bill('New orders in training', '280,000', 'good')]) },
        { id: 'template', label: 'Swap in a Template Gallery pipeline', consequence: 'A new pipeline with the same question unanswered: what does the pull read?', sim: only([bill('New orders in training', 'unknown', 'warn')]) },
      ],
      correct: 'nocache', why: 'Caching is usually right. This pull runs the same query text on a table that changes, so the same inputs give new rows. Turn caching off for that step, or pass the date in as an input.' },
    { id: 'cache-gallery', from: 'speed', report: 'Freight wants a tabular training pipeline by Friday: train, evaluate, deploy. Nobody there has written a pipeline. I said Friday.',
      ask: 'Where does Freight start?',
      before: only([tiles(tile('Pipelines Freight has written', '0'), tile('Due', 'Friday', 'warn'))]),
      options: [
        { id: 'scratch', label: 'Write the pipeline from scratch', consequence: 'Two weeks to learn the SDK and write steps that already exist.', sim: only([bill('Days', '10', 'bad', 'by Friday')]) },
        { id: 'template', label: 'Start a run from a Google template in the Template Gallery', consequence: 'A Google-authored tabular pipeline runs on Freight\'s table on Wednesday.', sim: only([bill('Days', '2', 'good', 'by Friday')]) },
        { id: 'component', label: 'Hand Freight a list of prebuilt components to wire up', consequence: 'Good parts, and still a pipeline to design.', sim: only([bill('Days', '6', 'warn', 'by Friday')]) },
      ],
      correct: 'template', why: 'The Template Gallery holds Google-authored pipelines that create runs as they are. Nothing to write for a standard job.' },
    { id: 'cache-share', from: 'job', report: 'Asked: Bank\'s team runs Kepler\'s pipeline for their churn model, and gets every fix Kepler makes after.',
      ask: 'How does Bank get it?',
      before: only([tiles(tile('Teams using it', '2'), tile('Kepler fixes a month', '3'))]),
      options: [
        { id: 'copy', label: 'Email them the compiled YAML', consequence: 'Bank has v1 forever. Each fix is another email.', sim: only([bill('Bank\'s version', 'v1, always', 'bad')]) },
        { id: 'template', label: 'Point them at the Template Gallery', consequence: 'The gallery holds Google\'s templates, not Kepler\'s.', sim: only([bill('Kepler pipeline found', 'no', 'bad')]) },
        { id: 'publish', label: 'Publish it as a template to an Artifact Registry repository, tagged v1 and latest', consequence: 'Bank runs latest. Kepler\'s fixes arrive as v2, v3. Access is a grant on the repository.', sim: only([table('kepler-templates', ['template', 'tags'], [['returns-pipeline', 'v3, latest']], { rowTones: ['good'] })]) },
      ],
      correct: 'publish', why: 'A pipeline template published to Artifact Registry has versions and tags, and anyone granted the repository can reuse it.' },
    { id: 'cache-gcpc', from: 'cost', report: 'Play wrote 300 lines to launch a training job, upload the model and deploy it inside their pipeline. Two engineers maintain it.',
      ask: 'What replaces the 300 lines?',
      before: only([bill('Upkeep', '$1,800 a month of time', 'warn')]),
      options: [
        { id: 'component', label: 'Google Cloud Pipeline Components for training, upload and deploy', consequence: 'Three prebuilt steps replace 300 lines. Nobody maintains them at Play.', sim: only([bill('Upkeep', '$0', 'good')]) },
        { id: 'scratch', label: 'Keep the lines and add tests', consequence: 'Better tested code that still duplicates Google\'s.', sim: only([bill('Upkeep', '$2,100 a month', 'bad')]) },
        { id: 'nocache', label: 'Turn caching off so the code always runs', consequence: 'Runs the same 300 lines more often.', sim: only([bill('Upkeep', '$1,800 a month', 'bad')]) },
      ],
      correct: 'component', why: 'Google Cloud Pipeline Components are prebuilt steps for custom training, AutoML, model upload, endpoints and deployment. Use them before writing your own.' },
    { id: 'cache-param', from: 'quality', report: 'I changed the learning rate from 0.1 to 0.05. The run took 9 minutes: pull cached, train ran fresh. Did it skip something it should not?',
      ask: 'What do you do?',
      before: only([table('run 14', RUNS, [['14', 'cached', '6 min', '2 min', '$4']], { cellTones: { '0,1': 'warn' } })]),
      options: [
        { id: 'nocache', label: 'Turn caching off for the whole run and run again', consequence: 'Same model, 40 more minutes, $18 more.', sim: only([bill('Extra cost', '$18', 'bad')]) },
        { id: 'cache', label: 'Nothing: only the steps whose inputs changed reran', consequence: 'The learning rate is an input to train, not to pull. Caching did its job.', sim: only([bill('Extra cost', '$0', 'good')]) },
        { id: 'template', label: 'Start over from a template', consequence: 'Nothing was wrong to start over from.', sim: only([bill('Days lost', '1', 'warn')]) },
      ],
      correct: 'cache', why: 'A step reruns when its own inputs change. The learning rate feeds train, so pull reused its cached snapshot and train ran fresh.' },
  ],
  clue: {
    scenario: 'Mirae reruns the returns pipeline [[runs]] while fixing the evaluate step. The pull reads [[snapshot]] and takes [[minutes]]. The pipeline [[yaml]] and runs [[serverless]].',
    phrases: [
      { id: 'runs', text: 'ten times a day', owner: 'cost', why: 'Each rerun pays for the pull again unless its output is reused.' },
      { id: 'snapshot', text: 'a dated snapshot table', owner: 'quality', why: 'Same inputs, same rows: safe to reuse from the cache.' },
      { id: 'minutes', text: '40 minutes', owner: 'speed', why: 'A cached pull returns in seconds.' },
      { id: 'yaml', text: 'is compiled to YAML', owner: null, why: 'Every pipeline is compiled before it runs. It does not decide caching.' },
      { id: 'serverless', text: 'serverlessly', owner: null, why: 'Serverless still bills each step it runs.' },
    ],
    verdict: 'Execution caching on: the pull reuses its output, and only the edited step reruns.',
  },
};

// ---------- Level 3: checks before training and before deploy ----------

const WEEK = ['order', 'price', 'category', 'past returns', 'returned?'];
const validate: Idea = {
  id: 'validate',
  idea: 'A pipeline that retrains on its own must check itself twice: a data validation step stops the run when the new rows break the schema or move too far, and an evaluation gate deploys a new model only if it beats the champion on the same held back rows.',
  runnerUp: 'An evaluation gate after training only',
  facts: ['E11', 'E12', 'E13', 'E14'],
  part: 'Data validation after the pull, and a gate against the champion before deploy',
  attempt: {
    setup: 'Sunday the pipeline pulled the week\'s orders, trained returns v7 and deployed it, as built. A change in the shop\'s export had left past returns empty on 38 in 100 orders. Monday, v7 flags 3,390 of 3,400 orders. Nothing in the pipeline looked at the rows, or compared v7 with v6, the champion it replaced.',
    ask: 'What stops the next bad week?',
    before: only([
      table('this week\'s orders, as pulled', WEEK, [['90114', '$34', 'shoes', 2, 'no'], ['90115', '$18', 'tops', 'empty', 'no'], ['90116', '$62', 'coats', 'empty', 'yes']], { label: 4, cellTones: { '1,3': 'bad', '2,3': 'bad' } }),
      tiles(tile('Past returns empty', '38 in 100', 'bad', 'under 1 in 100'), tile('v7 flags', '3,390 of 3,400', 'bad'))]),
    options: [
      { id: 'evalgate', label: 'An evaluation gate after training: v7 deploys only if it beats the champion on the same held back orders',
        consequence: 'v7 catches 52 in 100 against v6\'s 72 and is blocked. The broken week still paid for a training run, and the gate says only "worse", not which column broke.',
        sim: only([table('the gate', ['version', 'caught in 100, held back', 'deployed'], [['v6, champion', 72, 'stays'], ['v7', 52, 'no']], { rowTones: [null, 'warn'] })]) },
      { id: 'validate', label: 'A data validation step after the pull: compare the rows\' schema, ranges and missing values with the training data, and stop on an anomaly',
        consequence: 'Next Sunday at 2:04 the step sees past returns 38 percent empty against under 1 percent in training, and stops. No training, no deploy, and Mirae gets the column name.',
        sim: sim([n('pull', 'Pull', '280,000 orders'), n('check', 'Validate data', 'past returns 38% empty', 'bad'), n('train', 'Train', 'not run', 'idle', true), n('champ', 'Champion v6', 'still scoring', 'good')],
          [e('pull', 'check', 2), e('check', 'train', 0, 'bad')], 'Run stopped at 2:04: anomaly in past_returns.') },
      { id: 'drift', label: 'Alert on input drift once the model is live',
        consequence: 'The alert fires Monday afternoon, after v7 has flagged a day of orders.',
        sim: only([bill('Orders flagged before the alert', '3,390', 'bad')]) },
    ],
    correct: 'validate',
    runnerUp: 'evalgate',
    why: 'Bad data should stop the run before it trains, and say what broke. The data validation step compares the new rows with the training data. The evaluation gate is still needed, for the other failure: clean data that makes a worse model. The pipeline gets both; this week, validation is the one that names the column.',
  },
  incidents: [
    { id: 'val-eval', from: 'quality', report: 'Sunday\'s data passed every check. returns v8 catches 69 in 100 on the held back orders; the champion catches 72. The pipeline deployed v8 anyway. Why?',
      ask: 'What should the pipeline do?',
      before: only([table('Sunday', ['version', 'caught in 100, held back'], [['v6, champion', 72], ['v8, deployed', 69]], { rowTones: [null, 'bad'] })]),
      options: [
        { id: 'validate', label: 'Add stricter data checks', consequence: 'The data was clean. A worse model can come from clean data.', sim: only([bill('Checks failed', '0', 'warn')]) },
        { id: 'evalgate', label: 'Add an evaluation gate: deploy only if the new version beats the champion on the same held back orders', consequence: 'v8 is registered, not deployed. v6 stays champion at 72.', sim: only([returns(288, 641)]) },
        { id: 'drift', label: 'Watch live drift', consequence: 'Inputs are steady. v8 is just worse.', sim: only([bill('Drift', '0.04', 'idle')]) },
      ],
      correct: 'evalgate', why: 'Data checks guard what goes in; the evaluation gate guards what comes out. Compare the new model with the current one on the same rows, and promote it only if it does better.' },
    { id: 'val-samerows', from: 'quality', report: 'Freight\'s new parcel model scores 0.86 on its own new held back parcels. The champion scored 0.84 on last year\'s. The gate says ship.',
      ask: 'What should the gate compare?',
      before: only([table('the gate', ['version', 'score', 'on which parcels'], [['champion', 0.84, 'last year\'s held back'], ['new', 0.86, 'this year\'s held back']], { cellTones: { '0,2': 'warn', '1,2': 'warn' } })]),
      options: [
        { id: 'evalgate', label: 'Ship: 0.86 beats 0.84', consequence: 'The new parcels were easier. On the same parcels the new model is behind.', sim: only([bill('Same parcels', 'not compared', 'bad')]) },
        { id: 'samerows', label: 'Score both models on the same held back parcels, then compare', consequence: 'On the same parcels: new 0.83, champion 0.84. The new model is registered, not deployed.', sim: only([table('same 20,000 parcels', ['version', 'score'], [['champion', 0.84], ['new', 0.83]], { rowTones: ['good', null] })]) },
        { id: 'validate', label: 'Check the new data first', consequence: 'The data is fine. The comparison is not.', sim: only([bill('Checks failed', '0', 'idle')]) },
      ],
      correct: 'samerows', why: 'A gate is only as fair as its rows. Two scores on two sets of rows compare the rows, not the models. Score both versions on the same held back rows.' },
    { id: 'val-schema', from: 'ops', report: 'returns-weekly 02:43: train failed, column size not found. The export now sends size_code. 40 minutes of pull spent first. Next week, same?',
      ask: 'What catches it sooner?',
      before: only([run('returns-weekly', [['02:00 pull', 'done, 40 min'], ['02:43 train', 'column size not found', 'bad']])]),
      options: [
        { id: 'validate', label: 'A schema check right after the pull', consequence: 'Next time the check stops the run in a minute and names size_code.', sim: only([run('returns-weekly', [['02:41 validate', 'schema: size missing, size_code unexpected', 'bad'], ['run', 'stopped before training', 'good']])]) },
        { id: 'evalgate', label: 'An evaluation gate', consequence: 'The gate never runs: training failed first.', sim: only([bill('Gate reached', 'no', 'bad')]) },
        { id: 'nocache', label: 'Turn caching off', consequence: 'The same failure, without the cache.', sim: only([bill('Failure', 'unchanged', 'bad')]) },
      ],
      correct: 'validate', why: 'A schema check compares the new rows\' columns and types with what training expects, and stops the run with the reason.' },
    { id: 'val-bq', from: 'cost', report: 'Freight\'s BigQuery ML model scores 2 million parcels a week. Checking this week\'s rows against training must cost cents, in SQL, with no new service.',
      ask: 'What checks the rows?',
      before: only([tiles(tile('Parcels a week', '2 million'), tile('Budget for the check', 'cents'))]),
      options: [
        { id: 'validate', label: 'A new pipeline with a validation component', consequence: 'It works, with a new pipeline to own for one table.', sim: only([bill('New things to run', '1 pipeline', 'warn')]) },
        { id: 'drift', label: 'Model Monitoring on an endpoint', consequence: 'Freight has no endpoint. Its model scores in BigQuery.', sim: only([bill('Endpoint', 'none', 'bad')]) },
        { id: 'bqskew', label: 'ML.VALIDATE_DATA_SKEW on this week\'s rows', consequence: 'One query compares each column\'s statistics with the model\'s training statistics and flags any over 0.3.', sim: only([table('ML.VALIDATE_DATA_SKEW', ['column', 'score', 'anomaly'], [['weight', 0.04, 'no'], ['depot', 0.41, 'yes']], { rowTones: [null, 'bad'] })]) },
      ],
      correct: 'bqskew', why: 'ML.VALIDATE_DATA_SKEW compares new rows with a BigQuery ML model\'s own training statistics, one row per column, and flags anomalies over a threshold.' },
    { id: 'val-real', from: 'job', report: 'Asked: Market launched furniture Monday. Sunday\'s validation stopped the retrain: category share moved 0.34, over 0.3. Furniture is real and staying.',
      ask: 'What now?',
      before: only([hist('category share', ['clothes', 'shoes', 'home', 'furniture'], { name: 'training', v: [52, 30, 18, 0] }, { name: 'this week', v: [44, 25, 15, 16], tone: 'warn' }, 'Furniture appears this week; it was never in training.')]),
      options: [
        { id: 'validate', label: 'Keep blocking until the share falls back', consequence: 'It never falls back. The model never learns furniture.', sim: only([bill('Weeks blocked', '6 and counting', 'bad')]) },
        { id: 'accept', label: 'Review the change, accept furniture into the expected data, and rerun', consequence: 'The check passes with furniture expected. The retrain learns it, and the gate still compares with the champion.', sim: only([bill('Retrain', 'ran Monday', 'good')]) },
        { id: 'nocache', label: 'Rerun without caching', consequence: 'The same rows fail the same check.', sim: only([bill('Retrain', 'blocked', 'bad')]) },
      ],
      correct: 'accept', why: 'A validation stop asks a person a question. Usually the answer is fix the data. Here the change is real, so update what the check expects and let the gate judge the model.' },
  ],
  clue: {
    scenario: 'Each Sunday the returns pipeline [[retrains]]. Twice this year [[export]]. Mirae\'s rule: [[beat]]. The pull takes [[minutes]]; the model is [[small]].',
    phrases: [
      { id: 'retrains', text: 'retrains on the newest orders', owner: null, why: 'Retraining is why gates are needed. It does not say which ones.' },
      { id: 'export', text: 'the shop\'s export changed a column without warning', owner: 'quality', alt: 'job', why: 'A data check after the pull catches schema and value changes and stops the run.' },
      { id: 'beat', text: 'a new version ships only if it beats the champion on the same held back orders', owner: 'quality', why: 'An evaluation gate before deploy.' },
      { id: 'minutes', text: '40 minutes', owner: null, why: 'How long the pull takes does not decide what to check.' },
      { id: 'small', text: 'a small logistic regression', owner: null, why: 'Small models fail on bad data too.' },
    ],
    verdict: 'A data validation step before training, and an evaluation gate against the champion before deploy.',
  },
};
