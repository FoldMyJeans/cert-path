import { works } from '../engine/launch';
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
  nearMiss: 'When the whole job is ML steps and you need to know what made each model, run them as a DAG on Airflow, which records every input and output. Agent Platform Pipelines is for an ML step inside a wider data schedule; Ray is for scaling Python code.',
  runnerUp: 'A DAG on Managed Service for Apache Airflow',
  facts: ['E1', 'E2', 'E3', 'E4', 'E5', 'E28', 'E29', 'E30', 'E31', 'E32', 'E33'],
  part: 'The returns pipeline on Agent Platform Pipelines: pull, train, evaluate, score',
  attempt: {
    setup: 'In week 1 Mirae built the returns model by hand: a query to pull orders, CREATE MODEL with TRANSFORM, ML.EVALUATE, then a scheduled query that scores new orders every 15 minutes. Nobody wrote down which orders or settings made it. Kepler wants the 4 steps to run again each week on Agent Platform (formerly Vertex AI), in order, and to say later which orders and settings made each model.',
    ask: 'What runs the steps?',
    before: only([
      run('week 1, by hand', [['1 pull', 'a console query, saved nowhere'], ['2 train', 'CREATE MODEL, settings in a chat message'], ['3 evaluate', '72 caught in 100'], ['4 score', 'every 15 minutes']]),
      tiles(tile('Times retrained since', '0', 'bad'), tile('Weeks wrong before anyone saw', '3', 'bad'))]),
    options: [
      { id: 'airflow', label: 'A DAG on Managed Service for Apache Airflow (formerly Cloud Composer) with the 4 steps as tasks',
        consequence: 'The 4 tasks run each Sunday in order. Each logs that it ran; none records which orders, settings or score made returns v2. Kepler now keeps an Airflow environment for one 4 step job.',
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
      before: only([run('freight-nightly DAG', [['tasks 1 to 38', 'loads, Spark joins, BigQuery merges'], ['task 39', 'retrain late parcels, after 38']])]),
      options: [
        { id: 'kfp', label: 'Move the retrain into its own Agent Platform Pipelines schedule, after the loads', consequence: '2 schedulers that know nothing of each other. Some nights the retrain starts before the loads end, on half a day of parcels.', sim: only([bill('Nights trained on half the parcels', '4 of 30', 'bad')]) },
        { id: 'airflow', label: 'Leave it where it sits now, in the existing DAG', consequence: 'It starts only when the 38 loads succeed, on the schedule the data team already watches.', sim: only([run('freight-nightly', [['tasks 1 to 38', 'success', 'good'], ['task 39', 'retrain started 03:12', 'good']])]) },
        { id: 'ray', label: 'A Ray cluster that runs task 39 for the late parcel model', consequence: 'Fast Python for a job that waits on loads, not compute. On its own clock it starts before the loads end on 4 of 30 nights.', sim: only([bill('Nights trained on half the parcels', '4 of 30', 'bad')]) },
      ],
      correct: 'airflow', why: 'Pipelines is the usual home for ML steps. Here the retrain is one task in a wider data schedule across many services, and Airflow already runs it after its inputs land.' },
    { id: 'orch-ray', from: 'speed', report: 'Play\'s team wrote Ray code that simulates 2 million player sessions in Python. On one laptop it takes 30 hours. I said Thursday.',
      ask: 'Where does it run?',
      before: only([tiles(tile('Sessions', '2 million'), tile('On one laptop', '30 hours', 'bad', 'by Thursday'))]),
      options: [
        { id: 'kfp', label: 'Rewrite the Ray code as Agent Platform Pipelines components', consequence: '2 weeks rewriting Python that already runs on Ray.', sim: only([bill('Days to rewrite', '10', 'bad')]) },
        { id: 'airflow', label: 'One Airflow task that runs the simulation', consequence: 'One task on one worker: still 30 hours.', sim: only([bill('Run time', '30 hours', 'bad')]) },
        { id: 'ray', label: 'Ray on Agent Platform, as it is', consequence: '64 machines, few code changes, done in 40 minutes. Delete the cluster after, or it keeps billing.', sim: only([tiles(tile('Run time', '40 minutes', 'good'), tile('Code changed', '6 lines', 'good'))]) },
      ],
      correct: 'ray', why: 'Ray scales Python across machines, and Ray on Agent Platform runs existing Ray code with few changes. It bills while the cluster exists, so delete it after.' },
    { id: 'orch-lineage', from: 'risk', report: 'Bank\'s regulator asks which rows and which code made fraud v4. The notebook that trained it was edited 60 times since. The regulator will ask the same of v5.',
      ask: 'What answers the regulator from now on?',
      before: only([tiles(tile('Notebook edits since v4', '60', 'warn'), tile('Rows behind v4', 'unknown', 'bad'))]),
      options: [
        { id: 'git', label: 'Commit the notebook to a Git repository and tag the commit for each version', consequence: 'The code behind v5 is now findable by its tag. Which rows it read, and with which settings, is recorded nowhere.', sim: only([tiles(tile('Code behind v5', 'commit 4f1c', 'good'), tile('Rows behind v5', 'unknown', 'bad'))]) },
        { id: 'kfp', label: 'Train every version through Agent Platform Pipelines', consequence: 'Each run records its data, parameters and model in ML Metadata. The lineage graph names v5\'s table and code.', sim: only([run('lineage of fraud v5', [['data', 'bank.swipes_2026_q3', 'good'], ['code', 'train component, commit 4f1c', 'good']])]) },
        { id: 'airflow', label: 'Run the notebook from an Airflow task', consequence: 'Now it runs on time. Which rows it read is still nowhere.', sim: only([bill('Rows behind v5', 'unknown', 'bad')]) },
      ],
      correct: 'kfp', why: 'A pipeline run records every parameter and artifact it uses or makes, so lineage answers which data and code made a model.' },
    { id: 'orch-tfx', from: 'quality', report: 'Care trains a TensorFlow model on 6 TB of clinic notes. I want it as a pipeline. Which SDK do we write it in?',
      ask: 'Which SDK?',
      before: only([tiles(tile('Framework', 'TensorFlow'), tile('Data', '6 TB of text'))]),
      options: [
        { id: 'tfx', label: 'TFX, with its standard TensorFlow components', consequence: 'Its standard components validate, transform and train TensorFlow at terabyte scale, and the pipeline runs on Agent Platform Pipelines.', sim: only([bill('Steps written by hand', '1 of 6', 'good')]) },
        { id: 'kfp', label: 'Kubeflow Pipelines SDK, by hand', consequence: 'It works. Mirae writes the steps TFX already has for this case.', sim: only([bill('Steps written by hand', '6 of 6', 'warn')]) },
        { id: 'ray', label: 'Ray on Agent Platform, to spread the 6 TB over machines', consequence: 'Python spread over machines, with no pipeline steps: 0 of 6 steps prebuilt and no run records.', sim: only([bill('Runs recorded', 'none', 'bad')]) },
      ],
      correct: 'tfx', why: 'Google recommends TFX for TensorFlow pipelines over terabytes of structured or text data, and the Kubeflow Pipelines SDK for other cases. Both run on Agent Platform Pipelines.' },
    { id: 'orch-cluster', from: 'cost', report: 'Kepler\'s Ray cluster ran the weekly returns retrain: 40 minutes of work. It billed 168 hours last week: $1,900.',
      ask: 'Where should the weekly retrain run?',
      before: only([tiles(tile('Work', '40 minutes a week'), tile('Billed', '168 hours', 'bad'))]),
      options: [
        { id: 'ray', label: 'Keep the cluster, on smaller machines', consequence: 'Cheaper hours, still 168 of them.', sim: only([bill('Billed', '168 hours', 'bad')]) },
        { id: 'airflow', label: 'An Airflow environment with a weekly DAG', consequence: 'An environment that runs 168 hours a week for one 40 minute job.', sim: only([bill('Running', 'all week', 'warn')]) },
        { id: 'kfp', label: 'Agent Platform Pipelines, billed per run', consequence: 'Serverless: the run bills for the 40 minutes its steps use.', sim: only([bill('Billed', '40 minutes', 'good')]) },
      ],
      correct: 'kfp', why: 'Pipelines runs serverlessly, per run. A Ray cluster bills from creation until it is deleted, which suits big Python work, not a short weekly SQL job.' },
    { id: 'orch-exam-bank', exam: true, from: 'risk', report: 'Tycho Bank retrains its card fraud model on the first of each month. Today a data scientist runs a notebook by hand: a BigQuery pull of the month\'s swipes, an XGBoost training job on Agent Platform, an evaluation on held back swipes, and an upload to Model Registry. The bank\'s model risk policy is shown here. The platform team has 2 engineers and has asked that nothing bill between monthly runs. The data scientists write Python and know Docker well.',
      ask: 'What should you do?',
      before: only([text('model risk policy, section 4', [{ k: '4.1', v: 'Each model version traces to the rows, code and settings that made it' }, { k: '4.2', v: 'Evidence is kept for 7 years' }]), tiles(tile('Runs a year', '12'), tile('Hours of work a run', '3'), tile('Billed between runs', 'nothing', undefined, 'platform team'))]),
      options: [
        { id: 'kfp', label: 'Run the 4 steps as an Agent Platform pipeline on a monthly schedule', consequence: 'Each run is serverless and bills only while its steps run. ML Metadata records the swipes snapshot, the step images and the settings, and the lineage graph traces each version back.', sim: only([run('lineage of fraud v14', [['data', 'bank.swipes_2026_11', 'good'], ['code', 'train image, commit 7a2d', 'good'], ['settings', 'max_depth 6, 400 trees', 'good']])]) },
        { id: 'airflow', label: 'A monthly DAG on Managed Service for Apache Airflow with the 4 steps as tasks', consequence: 'The tasks run in order on the 1st. The environment runs every hour of the month for one 3 hour job, which the platform team asked not to pay for.', sim: only([bill('Environment running', '720 hours a month', 'bad', 'nothing between runs')]) },
        { id: 'colab', label: 'Schedule the notebook to run monthly in Colab Enterprise', consequence: 'It runs on the 1st and saves the executed notebook to Cloud Storage. Nothing ties a version to the rows or settings it used, so the rule that each version traces to its rows fails.', sim: only([bill('Versions traced to their rows', '0 of 12', 'bad')]) },
        { id: 'job', label: 'Cloud Scheduler starting one custom training job a month that runs all 4 steps', consequence: 'It runs on the 1st and bills only while it runs. The job keeps its logs and its model file, and nothing records which rows and settings made each version, so the rule that each version traces to its rows fails.', sim: only([bill('Versions traced to their rows', '0 of 12', 'bad')]) },
      ],
      correct: 'kfp', why: 'The whole job is ML steps, the policy needs lineage, and nothing may bill between runs. Agent Platform Pipelines is serverless and records every artifact in ML Metadata. A scheduled notebook and one big custom job both run on time but record no lineage, and an Airflow environment keeps running all month. Python and Docker skills fit any of them.' },
    { id: 'orch-exam-freight', exam: true, from: 'job', report: 'Freight\'s data team runs a nightly DAG of 45 tasks on Managed Service for Apache Airflow. Depot files land in Cloud Storage, Spark jobs clean them, and BigQuery merges finish at a different hour, in a different order, each night. Analysts now want the late parcel model retrained every night on the whole day of parcels, never on part of one. The training code is a TensorFlow script that runs for 20 minutes. Finance will not approve another service that runs around the clock.',
      ask: 'Which approach meets these requirements?',
      before: only([table('freight-nightly, last 5 nights', ['night', 'last merge finished'], [['Mon', '01:48'], ['Tue', '03:55'], ['Wed', '02:10'], ['Thu', '01:20'], ['Fri', '03:40']], { cellTones: { '1,1': 'warn', '4,1': 'warn' } })]),
      options: [
        { id: 'airflow', label: 'A final task in the existing DAG that starts training after the merges', consequence: 'It starts at 01:48 one night and 03:55 the next, always after the last merge, in the environment the data team already runs and watches.', sim: only([run('freight-nightly', [['tasks 1 to 45', 'success', 'good'], ['task 46', 'retrain started 03:56', 'good']])]) },
        { id: 'kfp', label: 'An Agent Platform pipeline on its own nightly schedule at 2:30 am', consequence: '2 clocks that know nothing of each other. On Tuesday and Friday it trains before the merges end, on part of a day.', sim: only([bill('Nights trained on part of a day', '2 of 5', 'bad')]) },
        { id: 'ray', label: 'A Ray cluster on Agent Platform that polls BigQuery and trains when the merges finish', consequence: 'It waits for the merges, and the cluster bills around the clock for 20 minutes of work a night.', sim: only([bill('Cluster billed', '24 hours a day', 'bad')]) },
        { id: 'eventarc', label: 'An Eventarc trigger on BigQuery job audit logs that starts training', consequence: 'Nothing runs between nights, and the trigger fires on the first merge job that finishes, with hours of merges still to come. Each night it trains on part of a day.', sim: only([bill('Nights trained on part of a day', '5 of 5', 'bad')]) },
      ],
      correct: 'airflow', why: 'The retrain depends on the end of a wider data schedule, and that schedule already lives in an Airflow DAG. A task at its end starts training only when the inputs are complete, with nothing new running. A separate schedule or a trigger on one merge job can fire before the day is whole, and a polling Ray cluster bills all day. TensorFlow does not decide where the step is started.' },
    { id: 'orch-x-notify', exam: true, from: 'ops', report: 'Tycho Care\'s readmission pipeline runs every Sunday at 1 am on Agent Platform Pipelines: pull, validate, train, evaluate, deploy. Three Sundays this quarter the train step failed, and nobody knew until Monday\'s clinic reports came from the old model. Mirae wants the 2 people on call to get an email when a run ends, whether it passed or failed, by Sunday morning. Care\'s rule: no new service that runs all week.',
      ask: 'What should you add?',
      before: only([run('readmission, last 3 failures', [['Jan 12', 'train failed 02:14, seen Mon 09:30', 'bad'], ['Feb 2', 'train failed 01:58, seen Mon 10:05', 'bad'], ['Mar 9', 'train failed 02:40, seen Mon 09:12', 'bad']])]),
      options: [
        { id: 'exit', label: 'An email notification task in the pipeline\'s exit handler', consequence: 'The task runs when the pipeline exits, after success or failure. On the next failure both people have the email at 02:41.', sim: only([run('readmission, next failure', [['train', 'failed 02:40', 'bad'], ['exit handler', 'email sent 02:41', 'good']])]) },
        { id: 'last', label: 'An email step added after the deploy step', consequence: 'It runs on good Sundays only. When train fails, the steps after it never start, and the email never goes.', sim: only([run('readmission, next failure', [['train', 'failed 02:40', 'bad'], ['email step', 'never started', 'bad']])]) },
        { id: 'airflow', label: 'A Managed Service for Apache Airflow DAG that checks the pipeline\'s status every hour', consequence: 'It sees the failure, and the environment bills every hour of the week to watch one Sunday run. The rule fails.', sim: only([bill('Service billed', '168 hours a week', 'bad', 'none new')]) },
        { id: 'monday', label: 'A Cloud Scheduler job that checks the last run every Monday at 8 am', consequence: 'It finds the failure 30 hours later, as clinics open. The Sunday morning rule fails.', sim: only([bill('Failure seen', 'Monday 08:00', 'bad', 'Sunday morning')]) },
      ],
      correct: 'exit', why: 'A pipeline\'s exit handler runs its exit task when the pipeline ends, whatever happened, and Google\'s email notification component sends the final status to up to 3 addresses. A step at the end runs only when every step before it succeeded. A watcher that runs all week is a new service, and a Monday check is too late.' },
    { id: 'orch-x-retry', exam: true, from: 'ops', report: 'Tycho Bank\'s weekly churn pipeline has a step that pulls exchange rates from a partner\'s service before training. About 1 call in 30, the partner answers with an error for a minute or so, then works again. When that happens the step fails, the whole run stops, and Kepler starts it again by hand on Monday, a day late. Every other step works. Bank wants runs to finish on their own, with no change on the partner\'s side.',
      ask: 'What should you change?',
      before: only([tiles(tile('Runs this quarter', '13'), tile('Stopped at the rates step', '4', 'bad', '0'), tile('Partner error lasts', 'about 1 minute'))]),
      options: [
        { id: 'retry', label: 'Set retries on the rates step, with a growing wait', consequence: 'When the partner errors, the step waits, tries again, and gets the rates on the second try. The run goes on.', sim: only([tiles(tile('Runs stopped at the rates step', '0', 'good', '0'))]) },
        { id: 'cache', label: 'Turn execution caching off for the rates step so it always runs fresh', consequence: 'It always runs fresh, and still fails the same way when the partner errors.', sim: only([tiles(tile('Runs stopped at the rates step', '4', 'bad', '0'))]) },
        { id: 'bigger', label: 'Give the rates step a machine with more memory and CPU', consequence: 'The step is waiting on the partner, not working. It fails as often as before.', sim: only([tiles(tile('Runs stopped at the rates step', '4', 'bad', '0'))]) },
        { id: 'rerun', label: 'A second schedule that starts the whole pipeline again every Monday at 6 am', consequence: 'Failed runs still finish a day late, and on good weeks the model is trained twice.', sim: only([bill('Failed weeks finished', 'Monday', 'bad', 'Sunday')]) },
      ],
      correct: 'retry', why: 'A pipeline task can be set to retry when it fails, with a number of attempts and a wait that grows between them. A short error on the partner\'s side then costs a pause, not a run. Caching and a bigger machine do not touch the cause, and a second schedule repeats the whole run a day later.' },
  ],
  clue: {
    scenario: 'Kepler\'s returns retrain is [[steps]]. Mirae wants [[trace]]. Market\'s data team [[airflow]] for its own loads. The model is [[logreg]].',
    phrases: [
      { id: 'steps', text: 'four ML steps: pull, train, evaluate, score', owner: 'job', why: 'The whole job is ML steps, not one task in a wider data schedule.' },
      { id: 'trace', text: 'each model traced to the orders that made it', owner: 'risk', alt: 'quality', why: 'An audit needs each model traced to its data. Pipelines records every artifact, and lineage follows it back.' },
      { id: 'airflow', text: 'runs Airflow', owner: null, why: 'It is another team\'s scheduler for its own loads. Airflow wins only when the ML step is a task inside that schedule.' },
      { id: 'logreg', text: 'a logistic regression in BigQuery ML', owner: null, why: 'Pipeline steps can run BigQuery ML, whatever the model type.' },
    ],
    verdict: 'Agent Platform Pipelines: the steps as components, every run recorded with its lineage.',
  },
};

// ---------- Level 2: steps that need not run again ----------

const RUNS = ['run', 'pull', 'train', 'evaluate', 'cost'];
const pipelineCache: Idea = {
  id: 'pipeline-cache',
  idea: 'With execution caching on, a step whose inputs and spec match an earlier run reuses its outputs. Keep it on for steps that give the same answer to the same inputs, and off for a step that reads something that changes. Reuse templates and prebuilt components instead of writing steps again.',
  nearMiss: 'With execution caching on, a step whose name matches an earlier run reuses its outputs. Keep it on for steps that give the same answer to the same inputs, and off for a step that reads something that changes. Reuse templates and prebuilt components instead of writing steps again.',
  runnerUp: 'Keep caching off so every step is always fresh',
  facts: ['E6', 'E7', 'E8', 'E9', 'E10', 'E33', 'E35'],
  part: 'Execution caching on the returns pipeline; the pull reads a dated snapshot',
  attempt: {
    setup: 'The returns pipeline has 4 steps: pull 2 years of orders (40 minutes, $18), train, evaluate, score. The pull reads a dated snapshot, orders_2026_11_29. Mirae is editing only the evaluate step and runs the pipeline after each edit. The runs are sent with enable_caching=False, copied from a tutorial. Yesterday she ran it 11 times.',
    ask: 'What do you change?',
    before: only([
      table('yesterday\'s runs', RUNS, [['1', '40 min', '6 min', '2 min', '$21'], ['2', '40 min', '6 min', '2 min', '$21'], ['11', '40 min', '6 min', '2 min', '$21']], { note: 'Runs 3 to 10 look the same.' }),
      tiles(tile('Spent yesterday', '$231', 'bad'), tile('Runs where the pull\'s input changed', '0 of 11'))]),
    options: [
      { id: 'nocache', label: 'Keep enable_caching=False so every step is always fresh',
        consequence: 'Fresh, and the same 40 minutes on the same snapshot each time. Today\'s 10 edits cost $210 and most of the day.',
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
        { id: 'cache', label: 'Leave caching on for the pull step; it saved 40 minutes', consequence: 'It saves 40 minutes by skipping the new week. Cached results never expire, so next Sunday skips that one too.', sim: only([bill('New orders in training', '0', 'bad')]) },
        { id: 'nocache', label: 'Turn caching off for that one step', consequence: 'The pull reads the live table every run, and the steps after it rerun because its output changed.', sim: only([bill('New orders in training', '280,000', 'good')]) },
        { id: 'template', label: 'Rebuild it from a Template Gallery template', consequence: '2 days porting, and the new pull is cached the same way: 0 new orders next Sunday.', sim: only([bill('New orders in training', '0', 'bad')]) },
      ],
      correct: 'nocache', why: 'Caching is usually right. This pull runs the same query text on a table that changes, so the same inputs give new rows. Turn caching off for that step, or pass the date in as an input.' },
    { id: 'cache-gallery', from: 'speed', report: 'Freight wants a tabular training pipeline running on its parcels table by Friday: train, evaluate, deploy. Nothing about the job is unusual.',
      ask: 'Where does Freight start?',
      before: only([tiles(tile('Pipelines Freight has written', '0'), tile('Due', 'Friday'))]),
      options: [
        { id: 'kfp', label: 'Write the 3 steps with the Kubeflow Pipelines SDK', consequence: 'Flexible, and the team learns the SDK first: ready in 10 days, for steps Google already ships.', sim: only([bill('Days', '10', 'bad', 'by Friday')]) },
        { id: 'template', label: 'A Google template from the Template Gallery', consequence: 'A Google authored tabular pipeline runs on Freight\'s table on Wednesday.', sim: only([bill('Days', '2', 'good', 'by Friday')]) },
        { id: 'component', label: 'Prebuilt components to wire up', consequence: 'Good parts, and still a pipeline to design.', sim: only([bill('Days', '6', 'warn', 'by Friday')]) },
      ],
      correct: 'template', why: 'The Template Gallery holds Google authored pipelines that create runs as they are. Nothing to write for a standard job.' },
    { id: 'cache-share', from: 'job', report: 'Asked: Bank\'s team runs Kepler\'s pipeline for their churn model, pinned to a version they have tested, and moves to Kepler\'s fixes when they choose.',
      ask: 'How does Bank get it?',
      before: only([tiles(tile('Teams using it', '2'), tile('Kepler fixes a month', '3'))]),
      options: [
        { id: 'copy', label: 'Keep the compiled YAML in a Cloud Storage bucket that Bank reads', consequence: 'One file, overwritten by each fix. Bank cannot stay on the version it tested, or tell which one it ran last week.', sim: only([bill('Versions Bank can pin', '0', 'bad')]) },
        { id: 'template', label: 'Point Bank\'s team at the Template Gallery to find it', consequence: 'The gallery holds Google\'s templates, not Kepler\'s.', sim: only([bill('Kepler pipeline found', 'no', 'bad')]) },
        { id: 'publish', label: 'A template in Artifact Registry, tagged v1 and latest', consequence: 'Bank runs latest. Kepler\'s fixes arrive as v2, v3. Access is a grant on the repository.', sim: only([table('kepler-templates', ['template', 'tags'], [['returns-pipeline', 'v3, latest']], { rowTones: ['good'] })]) },
      ],
      correct: 'publish', why: 'A pipeline template published to Artifact Registry has versions and tags, and anyone granted the repository can reuse it.' },
    { id: 'cache-gcpc', from: 'cost', report: 'Play wrote 300 lines to launch a training job, upload the model and deploy it inside their pipeline. 2 engineers maintain it.',
      ask: 'What replaces the 300 lines?',
      before: only([bill('Upkeep', '$1,800 a month of time', 'warn')]),
      options: [
        { id: 'component', label: 'Google\'s prebuilt pipeline components', consequence: '3 prebuilt steps replace 300 lines. Nobody maintains them at Play.', sim: only([bill('Upkeep', '$0', 'good')]) },
        { id: 'scratch', label: 'Keep the 300 lines and add tests to the training, upload and deploy code', consequence: 'Better tested code that still duplicates Google\'s.', sim: only([bill('Upkeep', '$2,100 a month', 'bad')]) },
        { id: 'custom', label: 'Wrap the 300 lines as one custom Python component', consequence: 'A neater 300 lines, still Play\'s to maintain: $1,800 a month of time.', sim: only([bill('Upkeep', '$1,800 a month', 'bad')]) },
      ],
      correct: 'component', why: 'Google Cloud Pipeline Components are prebuilt steps for custom training, AutoML, model upload, endpoints and deployment. Use them before writing your own.' },
    { id: 'cache-param', from: 'quality', report: 'I changed the learning rate from 0.1 to 0.05. The run took 9 minutes: pull cached, train ran fresh. I am not sure the cached pull is safe.',
      ask: 'What do you do?',
      before: only([table('run 14', RUNS, [['14', 'cached', '6 min', '2 min', '$4']])]),
      options: [
        { id: 'nocache', label: 'Turn caching off for the whole run and run it again', consequence: 'Same model, 40 more minutes, $18 more.', sim: only([bill('Extra cost', '$18', 'bad')]) },
        { id: 'cache', label: 'Nothing; leave it as it is', consequence: 'The learning rate is an input to train, not to pull. Caching did its job.', sim: only([bill('Extra cost', '$0', 'good')]) },
        { id: 'nocache-pull', label: 'Turn caching off for the pull step only', consequence: 'The pull reruns on the same dated snapshot: the same rows, 40 more minutes, $18 more.', sim: only([bill('Extra cost', '$18', 'bad')]) },
      ],
      correct: 'cache', why: 'A step reruns when its own inputs change. The learning rate feeds train, so pull reused its cached snapshot and train ran fresh.' },
    { id: 'cache-exam-care', exam: true, from: 'cost', report: 'Care\'s readmission pipeline has 5 steps: pull a dated snapshot of clinic records, build features from that snapshot (3 hours), fetch the list of withdrawn drugs from a supplier\'s API, train, and evaluate. A data scientist is tuning the training step and runs the pipeline 8 times a day, each run sent with enable_caching=False. Care\'s safety lead requires every model to use the withdrawn drug list as it stands on the day it trains. Each run uses one GPU.',
      ask: 'What should you do?',
      before: only([table('the 5 steps over the last 3 days', ['step', 'minutes', 'output changed since yesterday'], [['pull snapshot', 25, 'no'], ['build features', 180, 'no'], ['fetch withdrawn drug list', 1, 'yes, 2 of 3 days'], ['train', 30, 'yes, being edited'], ['evaluate', 5, 'yes']], { cellTones: { '2,2': 'warn' } }), bill('Compute a day', '32 hours', 'bad')]),
      options: [
        { id: 'cachestep', label: 'Caching on for the run, off for the withdrawn drug list step only', consequence: 'With set_caching_options(False) on that one step, pull and features come back from the cache in seconds, the withdrawn drug list is fetched fresh each run, and train reruns because its input changed. A run takes about 36 minutes.', sim: only([table('next run', ['step', 'minutes'], [['pull snapshot', 'cached'], ['build features', 'cached'], ['fetch withdrawn drug list', 1], ['train', 30], ['evaluate', 5]], { rowTones: ['good', 'good', 'good', null, null] })]) },
        { id: 'cache', label: 'Turn execution caching on for every step in the run', consequence: 'Fast, and the drug list step\'s inputs never change, so its first output is reused forever: Thursday\'s model trains on Monday\'s withdrawn drug list.', sim: only([bill('Drug list in training', 'Monday\'s', 'bad', 'today\'s')]) },
        { id: 'nocache', label: 'Give the train step two GPUs so each run ends sooner', consequence: 'Train takes 18 minutes, but every run still rebuilds 3 hours of features from the same snapshot: about 30 hours of compute a day, now with two GPUs.', sim: only([bill('Compute a day', '30 hours', 'bad')]) },
        { id: 'datein', label: 'Caching on, with today\'s date as an input to every step', consequence: 'The withdrawn drug list is fresh each day, but the first run each morning rebuilds 3 hours of features from the same dated snapshot.', sim: only([bill('Feature rebuilds a day', '1, of 3 hours', 'bad', '0')]) },
      ],
      correct: 'cachestep', why: 'Caching is safe for a step that gives the same output for the same inputs, like features from a dated snapshot. The withdrawn drug list call has the same inputs every day and a new answer, so that one step runs uncached; a date on every step also reruns the features for nothing. The GPU does not change which steps can be reused.' },
    { id: 'cache-exam-bank', exam: true, from: 'quality', report: 'Tycho Bank has 3 model teams, for fraud, loans and churn. Each copies Kepler\'s training pipeline YAML into its own project and edits it. Last month Kepler fixed a leak in the evaluate step, and 2 of the teams never picked the fix up. The bank now wants every team to run a named version of Kepler\'s pipeline, move to a newer one when the team chooses, and control access with IAM. All 3 teams already use Google Cloud Pipeline Components.',
      ask: 'Which approach meets these requirements?',
      before: only([table('who runs what', ['team', 'pipeline', 'evaluate fix'], [['fraud', 'edited copy, March', 'no'], ['loans', 'edited copy, May', 'yes'], ['churn', 'edited copy, January', 'no']], { cellTones: { '0,2': 'bad', '2,2': 'bad' } })]),
      options: [
        { id: 'publish', label: 'Publish it as a pipeline template in Artifact Registry, with version tags', consequence: 'Teams run v4 or latest. The leak fix ships as v5 and each team moves when it is ready. Access is a grant on the repository.', sim: only([table('kepler-templates', ['template', 'tags'], [['training-pipeline', 'v4, v5, latest']], { rowTones: ['good'] })]) },
        { id: 'template', label: 'Have every team start from a Template Gallery template instead', consequence: 'The gallery holds Google\'s templates, not Kepler\'s. The bank\'s own evaluate step, and its fixes, are not in it.', sim: only([bill('Kepler\'s pipeline in the gallery', 'no', 'bad')]) },
        { id: 'gcs', label: 'Keep one compiled YAML in a shared Cloud Storage bucket that every team reads', consequence: 'One file, overwritten by each fix. No team can stay on the version it tested until it chooses to move.', sim: only([bill('Named versions', '0', 'bad')]) },
        { id: 'git', label: 'Keep the pipeline in a GitHub repository with a release tag per version', consequence: 'Named versions, and each team moves when it chooses. Access is a GitHub team setting, outside Google Cloud IAM, so the IAM rule fails.', sim: only([bill('Access controlled by IAM', 'no', 'bad', 'yes')]) },
      ],
      correct: 'publish', why: 'A pipeline template in Artifact Registry has versions and tags, and access is granted on the repository with IAM. Teams pin what they tested and move when ready. The Template Gallery is Google\'s own, a shared file has no versions, and a GitHub repository versions it but sits outside IAM.' },
    { id: 'cache-x-parallel', exam: true, from: 'ops', report: 'Tycho Freight trains one late parcel model per depot, 40 depots in all, each on its own rows with the same steps. Today that is 40 copies of the pipeline file, one per depot. Last month a fix to the evaluation step took 2 days to paste into all 40, and 3 copies were missed. Freight wants one pipeline to change, at most 8 depots training at once to stay inside the GPU quota, and the whole set done within 8 hours.',
      ask: 'How should you build it?',
      before: only([tiles(tile('Depots', '40'), tile('One depot trains in', '50 minutes'), tile('GPU quota', '8 at once'), tile('Must finish within', '8 hours'))]),
      options: [
        { id: 'loop', label: 'One pipeline with a parallel loop over the depot list, 8 at a time', consequence: 'One file to change. 40 depot runs go out 8 at a time and finish in 4 hours 10 minutes.', sim: only([tiles(tile('Files to change', '1', 'good'), tile('Finished in', '4 h 10 min', 'good', '8 hours'))]) },
        { id: 'one', label: 'One pipeline whose train step loops over the 40 depots in turn', consequence: 'One file, and the depots train one after another: 33 hours a night.', sim: only([tiles(tile('Files to change', '1', 'good'), tile('Finished in', '33 hours', 'bad', '8 hours'))]) },
        { id: 'templates', label: 'Publish the 40 files as 40 pipeline templates in Artifact Registry', consequence: 'They are versioned now, and a fix is still pasted 40 times.', sim: only([tiles(tile('Files to change', '40', 'bad', '1'))]) },
        { id: 'script', label: 'A script that submits the 40 files as 40 runs at the same time', consequence: 'Still 40 files. And 40 runs at once ask for 40 GPUs; 32 of them wait or fail on quota.', sim: only([tiles(tile('Files to change', '40', 'bad', '1'), tile('GPUs asked for', '40', 'bad', '8'))]) },
      ],
      correct: 'loop', why: 'A ParallelFor loop runs the same steps for each item of a list inside one pipeline, and its parallelism setting caps how many run at once. The steps live in one file, so a fix lands once. A loop inside one step runs in turn and takes all night, and copies or templates keep 40 things to edit.' },
    { id: 'cache-x-labels', exam: true, from: 'cost', report: 'Six Tycho teams share one Agent Platform project, kept whole because it sits inside one VPC Service Controls perimeter. It now holds 300 pipeline runs a month, 90 models and 25 endpoints, and the endpoints alone bill $41,000 a month. Finance asks each team to pay its own share, and engineers cannot find their own team\'s endpoints in the list. Display names follow no rule. The fix must work in the billing reports Finance already uses.',
      ask: 'What should you do?',
      before: only([table('endpoints, first 4 of 25', ['display name', 'monthly bill', 'team'], [['fraud_v6_live', '$6,200', '?'], ['test2', '$3,900', '?'], ['returns_new', '$2,700', '?'], ['loan_app_ep', '$2,100', '?']])]),
      options: [
        { id: 'labels', label: 'Resource labels for team and cost center on every job, model and endpoint', consequence: 'Pipeline code sets them on everything it makes. Billing reports group the $41,000 by team, and each engineer filters the list by their own team.', sim: only([tiles(tile('Bill split by team', 'yes', 'good'), tile('Endpoints found by team', '25 of 25', 'good'))]) },
        { id: 'names', label: 'A naming rule: every display name starts with the team', consequence: 'The list reads better for new resources. Billing reports cannot group costs by a name, so Finance still splits $41,000 by hand.', sim: only([tiles(tile('Bill split by team', 'by hand', 'bad'))]) },
        { id: 'projects', label: 'A separate project for each team', consequence: 'Costs split by project, and the shared perimeter and its rules must be built 6 times. The one project rule fails.', sim: only([tiles(tile('Projects to guard', '6', 'bad', '1'))]) },
        { id: 'sheet', label: 'A shared spreadsheet listing who owns each job, model and endpoint, kept up to date by the team leads', consequence: 'Right for a week. 300 runs a month outrun it, and billing never sees it.', sim: only([tiles(tile('Bill split by team', 'by hand', 'bad'))]) },
      ],
      correct: 'labels', why: 'Labels are key value pairs on Google Cloud resources. Resources can be filtered by them, and billing breaks charges down by label, so one shared project can still be split by team. Billing cannot group by a display name, a spreadsheet falls behind, and new projects break the one perimeter the teams share.' },
  ],
  clue: {
    scenario: 'Mirae reruns the returns pipeline [[runs]] while fixing the evaluate step. The pull reads [[snapshot]] and takes [[minutes]]. The pipeline [[yaml]] and runs [[serverless]].',
    phrases: [
      { id: 'runs', text: 'ten times a day', owner: 'cost', why: 'Each rerun pays for the pull again unless its output is reused.' },
      { id: 'snapshot', text: 'a dated snapshot table', owner: 'cost', alt: 'speed', why: 'The same inputs give the same rows.' },
      { id: 'minutes', text: '40 minutes', owner: 'speed', why: 'A cached pull returns in seconds, not 40 minutes.' },
      { id: 'yaml', text: 'is compiled to YAML', owner: null, why: 'Every pipeline is compiled before it runs.' },
      { id: 'serverless', text: 'serverlessly', owner: null, why: 'A serverless step still bills each time it runs.' },
    ],
    verdict: 'Execution caching on: the pull reuses its output, and only the edited step reruns.',
  },
};

// ---------- Level 3: checks before training and before deploy ----------

const WEEK = ['order', 'price', 'category', 'past returns', 'returned?'];
const validate: Idea = {
  id: 'validate',
  idea: 'A pipeline that retrains on its own must check itself twice: a data validation step stops the run when the new rows break the schema or move too far, and an evaluation gate deploys a new model only if it beats the champion on the same held back rows.',
  nearMiss: 'A pipeline that retrains on its own must check itself twice: a data validation step stops the run when the new rows break the schema or move too far, and an evaluation gate deploys a new model only if it beats the champion on the rows it trained on.',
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
      { id: 'validate', label: 'A data validation step after the pull that stops the run on bad rows',
        consequence: 'Next Sunday at 2:04 the step sees past returns 38% empty against under 1% in training, and stops. No training, no deploy, and Mirae gets the column name.',
        sim: sim([n('pull', 'Pull', '280,000 orders'), n('check', 'Validate data', 'past returns 38% empty', 'bad'), n('train', 'Train', 'not run', 'idle', true), n('champ', 'Champion v6', 'still scoring', 'good')],
          [e('pull', 'check', 2), e('check', 'train', 0, 'bad')], 'Run stopped at 2:04: anomaly in past_returns.') },
      { id: 'drift', label: 'Alert on input drift in live orders once a new model is deployed',
        consequence: 'The alert fires Monday afternoon, after v7 has flagged a day of orders.',
        sim: only([bill('Orders flagged before the alert', '3,390', 'bad')]) },
    ],
    correct: 'validate',
    runnerUp: 'evalgate',
    why: 'Bad data should stop the run before it trains, and say what broke. The data validation step compares the new rows with the training data. The evaluation gate is still needed, for the other failure: clean data that makes a worse model. The pipeline gets both; this week, validation is the one that names the column.',
  },
  incidents: [
    { id: 'val-eval', from: 'quality', report: 'Sunday\'s pipeline deployed returns v8. It catches 69 in 100 on the held back orders; the champion, v6, catches 72.',
      ask: 'What should the pipeline do?',
      before: only([table('Sunday', ['version', 'caught in 100, held back'], [['v6, champion', 72], ['v8, deployed', 69]], { rowTones: [null, 'bad'] }), text('pipeline run', [{ k: 'validate data', v: 'passed' }, { k: 'train', v: 'done' }, { k: 'deploy', v: 'v8, 02:41' }])]),
      options: [
        { id: 'validate', label: 'Tighten the data validation thresholds', consequence: 'The data was clean. A worse model can come from clean data.', sim: only([bill('Checks failed', '0', 'warn')]) },
        { id: 'evalgate', label: 'Gate the deploy on beating the champion', consequence: 'v8 is registered, not deployed. v6 stays champion at 72.', sim: only([returns(288, 641)]) },
        { id: 'drift', label: 'Alert on drift in the live inputs', consequence: 'Inputs are steady. v8 is just worse.', sim: only([bill('Drift', '0.04', 'idle')]) },
      ],
      correct: 'evalgate', why: 'Data checks guard what goes in; the evaluation gate guards what comes out. Compare the new model with the current one on the same rows, and promote it only if it does better.' },
    { id: 'val-samerows', from: 'quality', report: 'Freight\'s new parcel model scores 0.86 on its own new held back parcels. The champion scored 0.84 on last year\'s. The gate says ship.',
      ask: 'What should the gate compare?',
      before: only([table('the gate', ['version', 'score', 'on which parcels'], [['champion', 0.84, 'last year\'s held back'], ['new', 0.86, 'this year\'s held back']])]),
      options: [
        { id: 'evalgate', label: 'Ship it: 0.86 on the new held back parcels beats 0.84', consequence: 'The new parcels were easier. On the same parcels the new model is behind.', sim: only([bill('Same parcels', 'not compared', 'bad')]) },
        { id: 'samerows', label: 'Compare both on one set of parcels', consequence: 'On the same parcels: new 0.83, champion 0.84. The new model is registered, not deployed.', sim: only([table('same 20,000 parcels', ['version', 'score'], [['champion', 0.84], ['new', 0.83]], { rowTones: ['good', null] })]) },
        { id: 'validate', label: 'Add a data validation step before the gate', consequence: 'The new parcels pass every check, 0 anomalies. The gate still sets 0.86 on one set against 0.84 on another.', sim: only([bill('Checks failed', '0', 'idle')]) },
      ],
      correct: 'samerows', why: 'A gate is only as fair as its rows. 2 scores on 2 sets of rows compare the rows, not the models. Score both versions on the same held back rows.' },
    { id: 'val-schema', from: 'ops', report: 'returns-weekly 02:43: train failed, column size not found. The export now sends size_code. 40 minutes of pull spent first.',
      ask: 'What catches it sooner?',
      before: only([run('returns-weekly', [['02:00 pull', 'done, 40 min'], ['02:43 train', 'column size not found', 'bad']])]),
      options: [
        { id: 'validate', label: 'A schema check right after the pull', consequence: 'Next time the check stops the run in a minute and names size_code.', sim: only([run('returns-weekly', [['02:41 validate', 'schema: size missing, size_code unexpected', 'bad'], ['run', 'stopped before training', 'good']])]) },
        { id: 'evalgate', label: 'An evaluation gate before the model is deployed', consequence: 'The gate never runs: training failed first.', sim: only([bill('Gate reached', 'no', 'bad')]) },
        { id: 'retry', label: 'Retry the train step automatically when it fails', consequence: 'It fails 3 times on the same missing column, each after the same 40 minute pull.', sim: only([bill('Failure', 'unchanged', 'bad')]) },
      ],
      correct: 'validate', why: 'A schema check compares the new rows\' columns and types with what training expects, and stops the run with the reason.' },
    { id: 'val-bq', from: 'cost', report: 'Freight\'s late parcel model is BigQuery ML and scores 2 million parcels a week in a scheduled query. Mirae wants each week\'s rows checked against the rows the model trained on before they are scored.',
      ask: 'What checks the rows?',
      before: only([tiles(tile('Parcels a week', '2 million'), tile('Budget for the check', 'cents'), tile('Team writes', 'SQL'), tile('Endpoints', '0'))]),
      options: [
        { id: 'validate', label: 'A data validation step in a new Agent Platform pipeline', consequence: 'It works, with a pipeline and its Python to own for one SQL table.', sim: only([bill('New things to run', '1 pipeline', 'warn')]) },
        { id: 'drift', label: 'Model Monitoring on an endpoint', consequence: 'Freight has no endpoint. Its model scores in BigQuery.', sim: only([bill('Endpoint', 'none', 'bad')]) },
        { id: 'bqskew', label: 'ML.VALIDATE_DATA_SKEW on this week\'s rows', consequence: 'One query compares each column\'s statistics with the model\'s training statistics and flags any over 0.3.', sim: only([table('ML.VALIDATE_DATA_SKEW', ['column', 'score', 'anomaly'], [['weight', 0.04, 'no'], ['depot', 0.41, 'yes']], { rowTones: [null, 'bad'] })]) },
      ],
      correct: 'bqskew', why: 'ML.VALIDATE_DATA_SKEW compares new rows with a BigQuery ML model\'s own training statistics, one row per column, and flags anomalies over a threshold.' },
    { id: 'val-real', from: 'job', report: 'Asked: Market launched furniture Monday. Sunday\'s validation stopped the retrain: category share moved 0.34, over 0.3. Furniture is real and staying.',
      ask: 'What now?',
      before: only([hist('category share', ['clothes', 'shoes', 'home', 'furniture'], { name: 'training', v: [52, 30, 18, 0] }, { name: 'this week', v: [44, 25, 15, 16], tone: 'warn' }, 'Furniture appears this week; it was never in training.')]),
      options: [
        { id: 'validate', label: 'Keep the retrain blocked until the category shift falls back under 0.3', consequence: 'It never falls back. The model never learns furniture.', sim: only([bill('Weeks blocked', '6 and counting', 'bad')]) },
        { id: 'accept', label: 'Accept furniture as expected, and rerun', consequence: 'The check passes with furniture expected. The retrain learns it, and the gate still compares with the champion.', sim: only([bill('Retrain', 'ran Monday', 'good')]) },
        { id: 'skip', label: 'Skip the data check this once; the gate still runs', consequence: 'The retrain runs, and next Sunday the same 0.34 stops it again, and every Sunday after.', sim: only([bill('Weeks the check is skipped', 'every week', 'bad')]) },
      ],
      correct: 'accept', why: 'A validation stop asks a person a question. Usually the answer is fix the data. Here the change is real, so update what the check expects and let the gate judge the model.' },
    { id: 'val-exam-care', exam: true, from: 'quality', report: 'Care\'s readmission model retrains every Sunday on records exported by 30 hospitals, and the pipeline deploys each new version as soon as training ends. This quarter one hospital began sending patient weight in pounds, and that week\'s model trained on it and went live. A month later a retrain on clean data scored below the live model and replaced it anyway. The pipeline is written with TFX, runs unattended, and costs $40 a run.',
      ask: 'Which two steps should you add to the pipeline?',
      before: only([run('care-weekly, this quarter', [['Sun, week 3', 'weight median 162; training median 73', 'bad'], ['Sun, week 3', 'v11 deployed'], ['Sun, week 8', 'v14 PR AUC 0.71; live v13 0.74', 'bad'], ['Sun, week 8', 'v14 deployed']]), tiles(tile('Reviewers on Sunday', '0'))]),
      options: [
        { id: 'validate', label: 'A data validation step that stops the run on value skew', consequence: 'Weight\'s median of 162 against 73 stops week 3 before training, and the stop names the column.', sim: only([run('care-weekly, week 3', [['validate', 'weight: value skew, stopped', 'good'], ['train', 'not run']])]) },
        { id: 'evalgate', label: 'An evaluation gate against the live model on the same rows', consequence: 'In week 8, 0.71 against 0.74 keeps v13 live. v14 is registered with its scores.', sim: only([table('the gate, week 8', ['version', 'PR AUC, same rows', 'deployed'], [['v13, live', 0.74, 'stays'], ['v14', 0.71, 'no']], { rowTones: ['good', null] })]) },
        { id: 'drift', label: 'Model Monitoring drift alerts on the live endpoint\'s inputs, at 0.3', consequence: 'The pounds alert fires after v11 is live, and a worse model trained on clean data moves no input at all.', sim: only([bill('Bad versions stopped before deploy', '0 of 2', 'bad')]) },
        { id: 'review', label: 'A person approves each version in Model Registry before it deploys', consequence: 'It would catch both, but the run is unattended and nobody reviews on Sunday: every version waits until Monday or ships unread.', sim: only([bill('Reviewers on Sunday', '0', 'bad')]) },
      ],
      correct: 'validate', also: 'evalgate', why: '2 failures, 2 checks. Bad rows should stop the run before training, and data validation names the column. Clean rows can still make a worse model, and only a gate against the live model on the same rows stops that. Writing the pipeline in TFX changes neither.' },
    { id: 'val-exam-market', exam: true, from: 'quality', report: 'Market\'s returns pipeline runs every Sunday and ships a new version only if it passes the gate. The gate reads the champion\'s PR AUC from Model Registry, recorded when it shipped in March, and compares it with the new version\'s PR AUC on this week\'s held back orders. Mirae wants no person in the weekly loop. The held back set is 10,000 orders, and the data validation step has passed every week this quarter.',
      ask: 'What should you change?',
      before: only([table('the gate, last four Sundays', ['week', 'champion, March orders', 'new, this week\'s orders', 'shipped'], [['1', 0.41, 0.44, 'yes'], ['2', 0.41, 0.39, 'no'], ['3', 0.41, 0.45, 'yes'], ['4', 0.41, 0.43, 'yes']], { note: 'Live, returns caught fell from 72 to 66 in 100 over the month.' })]),
      options: [
        { id: 'samerows', label: 'Score the champion and the new version on the same held back orders', consequence: 'Week 4 on the same orders: champion 0.44, new 0.43. The new version is registered, not deployed.', sim: only([table('same 10,000 orders', ['version', 'PR AUC'], [['champion', 0.44], ['new', 0.43]], { rowTones: ['good', null] })]) },
        { id: 'evalgate', label: 'Ship only if the new version beats the champion\'s stored score by 0.03', consequence: 'Fewer ships, and the same uneven comparison: an easy week still clears 0.44.', sim: only([bill('Comparison', 'still on different orders', 'bad')]) },
        { id: 'review', label: 'Have Mirae approve each version by eye in Model Registry', consequence: 'She might catch it, and every Sunday now waits for a person, which she asked not to do.', sim: only([bill('People in the weekly loop', '1', 'bad', '0')]) },
        { id: 'monitor', label: 'Keep the gate, and add Model Monitoring with a rollback when predictions drift', consequence: 'No person in the loop, and the uneven gate still ships a weaker version; drift shows only after it has met a week of live orders.', sim: only([bill('Weaker versions stopped before shipping', 'no', 'bad', 'yes')]) },
      ],
      correct: 'samerows', why: 'A score from March orders and a score from this week\'s orders compare the orders, not the models. Score both versions on the same held back rows inside the pipeline. A drift alert acts only after a weaker version is live. The data checks passing and the size of the set do not fix an uneven gate.' },
  ],
  clue: {
    scenario: 'Each Sunday the returns pipeline [[retrains]]. Twice this year [[export]]. Mirae\'s rule: [[beat]]. The pull takes [[minutes]]; the model is [[small]].',
    phrases: [
      { id: 'retrains', text: 'retrains on the newest orders', owner: null, why: 'Retraining is why gates are needed, not which ones.' },
      { id: 'export', text: 'the shop\'s export changed a column without warning', owner: 'quality', alt: 'job', why: 'A data check after the pull catches schema and value changes and stops the run.' },
      { id: 'beat', text: 'a new version ships only if it beats the champion on the same held back orders', owner: 'quality', why: 'An evaluation gate before deploy.' },
      { id: 'minutes', text: '40 minutes', owner: null, why: 'How long the pull takes does not change them.' },
      { id: 'small', text: 'a small logistic regression', owner: null, why: 'Small models fail on bad data too.' },
    ],
    verdict: 'A data validation step before training, and an evaluation gate against the champion before deploy.',
  },
};

// ---------- Level 4: one feature, one definition ----------

const PATHS = ['path', 'returns, last 90 days', 'score'];
const samePrep: Idea = {
  id: 'same-prep',
  idea: '2 copies of a feature drift apart, and the model is judged on one and used on the other: training serving skew. Define each feature once: in TRANSFORM for a row\'s own columns, in one shared preprocessing function for a request\'s own fields, in Feature Store for anything built from other rows.',
  nearMiss: '2 copies of a feature drift apart, and the model is judged on one and used on the other: training serving skew. Define each feature once: in TRANSFORM for anything built from other rows, in one shared preprocessing function for a request\'s own fields, in Feature Store for a row\'s own columns.',
  runnerUp: 'One shared Python function for training and the endpoint',
  facts: ['E15', 'E16', 'E17', 'E26'],
  part: 'Returns in the last 90 days, defined once in a feature table that training and checkout both read',
  attempt: {
    setup: 'Since week 9 the returns model also answers on the checkout page, from an endpoint that waits 300 ms at most. Its strongest feature, the shopper\'s returns in the last 90 days, is SQL over the orders table in training. At checkout a Java service counts it again from its own cache, which holds web orders only. Held back, 72 in 100 caught. Live, 49.',
    ask: 'What do you change?',
    before: only([
      table('shopper 5521, one feature, 2 paths', PATHS, [['training SQL', 3, 0.41], ['checkout Java', 1, 0.12]], { rowTones: [null, 'bad'] }),
      tiles(tile('Caught, held back', '72 in 100', 'good'), tile('Caught, live', '49 in 100', 'bad', '72'))]),
    options: [
      { id: 'shared', label: 'Write the count once in Python, used by the training step and by the endpoint\'s preprocess step',
        consequence: 'One copy of the code. But at checkout it must read 90 days of the shopper\'s orders on every request: 1.3 seconds, and the page waits 300 ms.',
        sim: only([tiles(tile('Same number on both paths', 'yes', 'good'), tile('Answer at checkout', '1,300 ms', 'bad', 'under 300 ms'))]) },
      { id: 'transform', label: 'Move the count into TRANSFORM',
        consequence: 'TRANSFORM works on the row it is handed. The checkout row does not hold 90 days of orders, so the count comes out 0.',
        sim: only([table('shopper 5521', PATHS, [['TRANSFORM at checkout', 0, 0.09]], { rowTones: ['bad'] })]) },
      { id: 'featurestore', label: 'One feature table, served by Feature Store',
        consequence: 'Shopper 5521 reads 3 on both paths. The lookup takes 6 ms. Live caught climbs to 71 in 100.',
        sim: sim([n('tbl', 'Feature table', 'one definition', 'good'), n('fs', 'Feature Store', 'online, by shopper', 'good'), n('train', 'Training', 'as of each order'), n('ep', 'Checkout endpoint', '6 ms lookup', 'good')],
          [e('tbl', 'fs', 2, 'good'), e('tbl', 'train', 2, 'good'), e('fs', 'ep', 2, 'good')], undefined,
          [table('shopper 5521', PATHS, [['training', 3, 0.41], ['checkout', 3, 0.41]], { rowTones: ['good', 'good'] })]) },
    ],
    correct: 'featurestore',
    runnerUp: 'shared',
    why: 'This feature is built from other rows, so define it once in a table both paths read. Feature Store serves the latest value online in milliseconds and gives training the value as it stood at each order. A shared function removes the second copy of the code but still has to fetch 90 days of history while the shopper waits.',
  },
  incidents: [
    { id: 'prep-near', from: 'quality', report: 'Freight cuts weight bands in a nightly scoring view with each night\'s own edges; training used its own. The model is BigQuery ML, scored with ML.PREDICT, ',
      ask: 'How do the 2 paths agree?',
      before: only([table('a 12 kg parcel', ['path', 'weight band', 'built from'], [['training', '10 to 15 kg', 'the parcel\'s weight'], ['Tuesday\'s view', '5 to 10 kg', 'the parcel\'s weight']], { rowTones: [null, 'bad'] })]),
      options: [
        { id: 'featurestore', label: 'Serve the weight bands from Feature Store each night', consequence: 'An online store for a nightly batch, for values each parcel already carries.', sim: only([bill('Online lookups needed', '0', 'warn')]) },
        { id: 'shared', label: 'One shared Python function for both paths', consequence: 'Scoring runs in SQL. Now it needs Python too.', sim: only([bill('Languages on the path', '2', 'warn')]) },
        { id: 'transform', label: 'Move the bands into TRANSFORM', consequence: 'Training\'s edges are saved with the model. ML.PREDICT applies them to raw parcels every night.', sim: only([table('a 12 kg parcel', ['path', 'weight band'], [['training', '10 to 15 kg'], ['Tuesday', '10 to 15 kg']], { rowTones: ['good', 'good'] })]) },
      ],
      correct: 'transform', why: 'Feature Store pays when a feature needs other rows or an online lookup. These come from each parcel\'s own columns and scoring runs in BigQuery ML, so TRANSFORM keeps training\'s edges with the model.' },
    { id: 'prep-shared', from: 'ops', report: 'care-notes endpoint: training lowercased notes and stripped dose units in a notebook. The serving container does neither. 1 note in 9 has words training never saw.',
      ask: 'What makes serving match training?',
      before: only([table('one note, 2 paths', ['path', 'text the model reads'], [['training', 'refill 10 metformin'], ['serving', 'Refill 10MG Metformin']], { rowTones: [null, 'bad'] })]),
      options: [
        { id: 'shared', label: 'One cleaning function that both paths call', consequence: 'Both paths call the same code. The note reads the same on each.', sim: only([table('one note, 2 paths', ['path', 'text the model reads'], [['training', 'refill 10 metformin'], ['serving', 'refill 10 metformin']], { rowTones: ['good', 'good'] })]) },
        { id: 'featurestore', label: 'Look up the cleaned notes from Feature Store at serving', consequence: 'The note arrives with the request. There is nothing to look up.', sim: only([bill('Lookups', 'none needed', 'warn')]) },
        { id: 'transform', label: 'Move the cleaning into a TRANSFORM clause', consequence: 'The model is TensorFlow on Agent Platform, not BigQuery ML.', sim: only([bill('TRANSFORM available', 'no', 'bad')]) },
      ],
      correct: 'shared', why: 'The input comes whole with the request, so the fix is one copy of the cleaning code that both training and serving run.' },
    { id: 'prep-pit', from: 'quality', report: 'Freight\'s training rows read each depot\'s delay rate as of today, even for parcels from last spring. Held back 0.91, live 0.77.',
      ask: 'What should training read?',
      before: only([table('parcel from April', ['source', 'depot delay rate'], [['as of April', '6%'], ['as of today, used in training', '14%']], { rowTones: [null, 'bad'] })]),
      options: [
        { id: 'transform', label: 'Scale each depot\'s delay rate in TRANSFORM before training', consequence: 'A scaled wrong number is still the wrong number.', sim: only([bill('Held back against live', '0.91 against 0.77', 'bad')]) },
        { id: 'featurestore', label: 'Point in time values from Feature Store', consequence: 'April parcels get April\'s 6%. Held back falls to 0.84, live is 0.83: 2 numbers that agree.', sim: only([tiles(tile('Held back', '0.84'), tile('Live', '0.83', 'good'))]) },
        { id: 'shared', label: 'Share the rate code between paths', consequence: 'Both paths compute today\'s rate. Training still sees the future.', sim: only([bill('Values from after the parcel', 'yes', 'bad')]) },
      ],
      correct: 'featurestore', why: 'Training must see each feature as it stood at the row\'s own moment. Feature Store reads values at a point in time for training, so no row learns from its future.' },
    { id: 'prep-skewcheck', from: 'job', report: 'Asked: know within a week if the rows Market scores stop matching the returns model\'s training rows.',
      ask: 'What runs each week?',
      before: only([tiles(tile('Scored a week', '280,000 orders'), tile('Model', 'BigQuery ML'), tile('Budget', 'cents'))]),
      options: [
        { id: 'featurestore', label: 'Move the features to Feature Store and serve them from there', consequence: 'Weeks of moving, and Feature Store\'s monitoring compares snapshots over time, not scoring rows with this model\'s training rows.', sim: only([bill('Skew report', 'none', 'bad')]) },
        { id: 'bqskew', label: 'A weekly ML.VALIDATE_DATA_SKEW query', consequence: 'Each Monday one row per column, with any column over 0.3 flagged.', sim: only([table('Monday', ['column', 'skew', 'anomaly'], [['price', 0.05, 'no'], ['basket size', 0.36, 'yes']], { rowTones: [null, 'bad'] })]) },
        { id: 'dataflow', label: 'A weekly Dataflow job that compares the scored rows with the training rows in Python', consequence: 'It finds the same shifts, from a new service with workers billed each week and Python to maintain.', sim: only([bill('New services', '1', 'warn', '0')]) },
      ],
      correct: 'bqskew', why: 'ML.VALIDATE_DATA_SKEW compares serving rows with a BigQuery ML model\'s own training statistics. A weekly query is the cheap skew check.' },
    { id: 'prep-post', from: 'risk', report: 'Fraud\'s cutoff, a 62% chance of fraud, was picked on held back swipes. The app team hard coded a 50% cutoff. Same model, 2 decision rules. Who is declined by which?',
      ask: 'Where should the cutoff live?',
      before: only([table('one swipe, score 0.55', ['path', 'cutoff', 'decision'], [['evaluation', 0.62, 'approve'], ['app', 0.5, 'decline']], { rowTones: [null, 'bad'] })]),
      options: [
        { id: 'shared', label: 'A shared library holding the 62% cutoff for the app', consequence: 'The next retrain picks a 58% cutoff. The library still says 62%.', sim: only([bill('Cutoff matches the model', 'until the next retrain', 'warn')]) },
        { id: 'post', label: 'In the endpoint\'s postprocess step, versioned with the model', consequence: 'The endpoint returns approve or decline with the cutoff chosen for that version. Every app gets one rule.', sim: only([text('endpoint reply', [{ k: 'score', v: '0.55' }, { k: 'decision', v: 'approve, cutoff 0.62 for v6', tone: 'good' }])]) },
        { id: 'featurestore', label: 'Store the cutoff in Feature Store', consequence: 'A store for features, holding a decision rule apart from the model it belongs to.', sim: only([bill('Cutoff tied to version', 'no', 'bad')]) },
      ],
      correct: 'post', why: 'Turning a score into a decision is postprocessing. Ship it with the model, so the rule changes when the model does and every caller gets the same answer.' },
    { id: 'prep-tft', from: 'ops', report: 'Kepler\'s TensorFlow returns model maps 2,400 product categories with a vocabulary built in training. Serving uses a copy from March. 3 in 100 orders now read as unknown.',
      ask: 'What keeps serving on training\'s vocabulary?',
      before: only([table('category "trail runners"', ['path', 'vocabulary', 'index'], [['training, v9', 'built this week', 2_311], ['serving', 'copied in March', 'unknown']], { rowTones: [null, 'bad'] })]),
      options: [
        { id: 'copy', label: 'Copy the newest vocabulary into the container monthly', consequence: 'Right for a month. Then a new category reads as unknown again, until someone remembers.', sim: only([bill('Orders read as unknown', 'back to 3 in 100', 'warn')]) },
        { id: 'mlt', label: 'The tf.Transform graph exported with each model version', consequence: 'Training saves its transform, vocabulary included, inside the model version. Serving runs it before the model. No category is unknown.', sim: only([table('category "trail runners"', ['path', 'index'], [['training, v9', 2_311], ['serving, v9', 2_311]], { rowTones: ['good', 'good'] })]) },
        { id: 'rebuild', label: 'Rebuild the vocabulary inside the serving container each night from the last 30 days of orders', consequence: 'New categories appear, but each gets a different index than training gave it: "trail runners" is 2,311 in v9 and 1,904 at serving.', sim: only([table('category "trail runners"', ['path', 'index'], [['training, v9', 2_311], ['serving, rebuilt', 1_904]], { rowTones: [null, 'bad'] })]) },
      ],
      correct: 'mlt', why: 'A vocabulary and the means are part of the model. tf.Transform exports them with each version, so serving applies exactly what training computed. In a Dataflow job, MLTransform does the same in read mode.' },
    { id: 'prep-two', from: 'quality', report: 'Freight\'s late parcel model is BigQuery ML, scored each night with ML.PREDICT from a view that cuts weight bands with that night\'s own edges. Training rows read each depot\'s delay rate from today\'s table. Held back 0.91, live 0.74. Mirae traced one April parcel.',
      ask: 'Which two changes do you make?',
      before: only([table('a 12 kg parcel, weight band', ['path', 'band'], [['training', '10 to 15 kg'], ['nightly scoring view', '5 to 10 kg']]), table('the same parcel, shipped April 9', ['source', 'depot delay rate'], [['read by training', '14%'], ['true on April 9', '6%']])]),
      options: [
        { id: 'transform', label: 'Move the weight bands into TRANSFORM', consequence: 'Training\'s edges travel with the model, so the parcel reads 10 to 15 kg on both paths. Training still reads today\'s depot rates: held back 0.89, live 0.79.', sim: only([tiles(tile('Held back', '0.89'), tile('Live', '0.79', 'bad', '0.83 or more'))]) },
        { id: 'featurestore', label: 'Point in time depot rates from Feature Store', consequence: 'April parcels learn from April\'s 6%. The nightly view still cuts its own bands: held back 0.85, live 0.78.', sim: only([tiles(tile('Held back', '0.85'), tile('Live', '0.78', 'bad', '0.83 or more'))]) },
        { id: 'shared', label: 'One shared Python function for both paths', consequence: 'Scoring runs in SQL, so the path gains a second language, and training still reads today\'s rates: live 0.76.', sim: only([tiles(tile('Languages on the path', '2'), tile('Live', '0.76', 'bad', '0.83 or more'))]) },
        { id: 'bqskew', label: 'A weekly ML.VALIDATE_DATA_SKEW query', consequence: 'Each Monday it flags the weight band at 0.41, over 0.3, and changes neither path: live stays 0.74.', sim: only([bill('Live', '0.74', 'bad', '0.83 or more')]) },
      ],
      correct: 'transform', also: 'featurestore', why: '2 features, 2 kinds of copy. The bands come from each parcel\'s own weight, so TRANSFORM keeps training\'s edges with the model. The delay rate is built from other rows, so training reads it as it stood on the parcel\'s day. Together: held back 0.84, live 0.83.' },
    { id: 'prep-exam-care', exam: true, from: 'quality', report: 'Care\'s triage model reads the free text of a nurse\'s note and flags urgent cases. It is a TensorFlow model in a custom container on an Agent Platform endpoint, and the ward app, the phone app and the kiosk all call it with the whole note. In training, a notebook lowercased each note and expanded abbreviations; the serving container does neither. Answers must come back within 200 ms. The team writes Python.',
      ask: 'What should you do?',
      before: only([table('one note, 2 paths', ['path', 'text the model reads'], [['training', 'patient complains of shortness of breath'], ['serving', 'Pt c/o SOB']], { rowTones: [null, 'bad'] }), tiles(tile('Urgent caught, held back', '88 in 100'), tile('Urgent caught, live', '71 in 100', 'bad'), tile('Answer time now', '90 ms', undefined, 'under 200 ms'))]),
      options: [
        { id: 'shared', label: 'One Python cleaning package, imported by training and the serving container', consequence: 'The note reads the same on both paths. Live urgent caught is 87 in 100, and answers take 95 ms.', sim: only([tiles(tile('Urgent caught, live', '87 in 100', 'good'), tile('Answer time', '95 ms', 'good', 'under 200 ms'))]) },
        { id: 'featurestore', label: 'Store each cleaned note in Feature Store and look it up by note ID at serving', consequence: 'Each note is new when it arrives, so there is no stored value to look up for it.', sim: only([bill('Notes found in the store', '0', 'bad')]) },
        { id: 'apps', label: 'Have each of the 3 apps clean the note before it calls the endpoint', consequence: '3 more copies of the cleaning in 3 codebases. By spring the kiosk expands SOB its own way.', sim: only([bill('Copies of the cleaning', '4', 'bad', '1')]) },
        { id: 'raw', label: 'Add a shorthand copy of each training note so the model learns both', consequence: 'The model learns the shorthand in the training notes, but each ward writes its own: live urgent caught is 82 in 100, and the cleaning still differs between the paths.', sim: only([tiles(tile('Urgent caught, live', '82 in 100', 'bad', '88 in 100'), tile('Answer time', '90 ms', 'good', 'under 200 ms'))]) },
      ],
      correct: 'shared', why: 'The note arrives whole with each request, so nothing needs looking up. One copy of the cleaning code, run by training and serving, removes the skew. Teaching the model the shorthand leaves the 2 paths cleaning differently. The 200 ms limit and the team\'s Python do not change that.' },
    { id: 'prep-exam-bank', exam: true, from: 'speed', report: 'Tycho Bank\'s fraud model, XGBoost on an Agent Platform endpoint, uses each card\'s spend over the last 24 hours. Training computes it with SQL over the swipes table in BigQuery. At checkout, an app team computes it again from its own cache. The endpoint must answer within 50 ms at p95, and the model risk team wants training rows to see each value as it stood at the moment of the swipe. Checkout sends 400 swipes a second.',
      ask: 'Which approach meets these requirements?',
      before: only([table('card 4410, spend in the last 24 hours', ['path', 'value', 'counts'], [['training SQL', '$1,240', 'every swipe'], ['checkout cache', '$610', 'approved swipes only']], { rowTones: [null, 'bad'] }), tiles(tile('Caught, held back', '86 in 100'), tile('Caught, live', '69 in 100', 'bad'), tile('p95 budget', '50 ms'))]),
      options: [
        { id: 'featurestore', label: 'One BigQuery feature table for the spend, served through Feature Store', consequence: 'The lookup by card takes 6 ms and reads $1,240. Training reads point in time values from the same table. Live caught is 85.', sim: only([tiles(tile('Same value on both paths', 'yes', 'good'), tile('Lookup', '6 ms', 'good', 'under 50 ms'))]) },
        { id: 'shared', label: 'One shared Python function, called by training and by the endpoint\'s preprocessing', consequence: 'One copy of the code, which must read a day of swipes on every request: 700 ms at p95.', sim: only([bill('p95', '700 ms', 'bad', 'under 50 ms')]) },
        { id: 'monitor', label: 'Turn on skew detection for the endpoint, with an alert at 0.3', consequence: 'It reports the gap within a day. Both copies keep counting their own way, and live caught stays at 69.', sim: only([bill('Caught, live', '69 in 100', 'bad')]) },
        { id: 'bigtable', label: 'A Dataflow job keeping each card\'s spend in Bigtable, read by training and serving', consequence: 'One definition, read in 4 ms at checkout. The job overwrites each card\'s value, so training reads today\'s spend for last year\'s swipes: the leak model risk ruled out.', sim: only([bill('Training sees the value as it stood', 'no', 'bad', 'yes')]) },
      ],
      correct: 'featurestore', why: 'The spend is built from other rows, so define it once in a table both paths read. Feature Store serves it online in milliseconds and gives training the value as it stood at each swipe. Shared code still has to fetch a day of history per request, a table of latest values gives training today\'s numbers, and a skew alert finds the gap and leaves it.' },
  ],
  clue: {
    scenario: 'Checkout needs [[count]] for each shopper within [[ms]]. Training computes it [[sql]]. The checkout service is [[java]], and Kepler [[python]].',
    phrases: [
      { id: 'count', text: 'returns in the last 90 days', owner: 'quality', why: 'It is built from other rows, so define it once in a table both paths read.' },
      { id: 'ms', text: '300 ms', owner: 'speed', why: 'Counting 90 days of orders per request is too slow, and an online lookup by ID takes milliseconds.' },
      { id: 'sql', text: 'in SQL over the orders table', owner: null, why: 'Where the count is computed today does not matter, that there are 2 copies does.' },
      { id: 'java', text: 'written in Java', owner: null, why: 'The language of the copy is not the problem, the copy is.' },
      { id: 'python', text: 'writes Python', owner: null, why: 'A shared Python function would still fetch the history at request time.' },
    ],
    verdict: 'Feature Store: the count defined once, served online by shopper ID, and read point in time for training.',
  },
};

// ---------- Level 5: what starts a retrain ----------

const BASKET = ['1 item', '2', '3', '4', '5 or more'];
const retrainPolicy: Idea = {
  id: 'retrain-policy',
  idea: 'Pick what starts a retrain from how fast the answers arrive. Labels a month late make a quality trigger a month late, so let input drift start it. Fast labels can trigger on quality; slow, steady change suits a schedule; rare labels wait until enough have arrived.',
  nearMiss: 'Pick what starts a retrain from how fast the answers arrive. Labels a month late still allow a quality trigger, so let quality start it. Fast labels can trigger on quality; slow, steady change suits a schedule; rare labels wait until enough have arrived.',
  runnerUp: 'Start a retrain when caught falls under 70 on newly labeled orders',
  facts: ['E18', 'E19', 'E20', 'E21', 'E22', 'E34', 'E30', 'E24'],
  part: 'A drift alert on basket size and category that starts the returns pipeline',
  attempt: {
    key: 'retrain-policy-a',
    setup: 'A return can arrive up to 30 days after the order, so an order\'s label is final a month later. In week 4 holiday shoppers came with bigger baskets of gifts, and caught fell from 72 to 41 in 100. Nobody saw it until the returns came in, 3 weeks later. The returns pipeline can now start itself.',
    ask: 'What should start the retrain?',
    before: only([
      hist('basket size, training orders against week 4', BASKET, { name: 'training', v: [48, 26, 13, 7, 6] }, { name: 'week 4', v: [22, 24, 20, 16, 18], tone: 'warn' }, 'Week 4 baskets are much bigger than in training.'),
      curve('returns caught in 100, by week, known 30 days later', 'week', 'caught in 100', [{ name: 'caught', pts: [72, 72, 71, 41, 41, 40, 42], tone: 'bad' }], 'Caught falls from 72 to 41 in week 4 and stays there.', { mark: { at: 3, label: 'shoppers shift' }, target: { y: 70, label: '70' } })]),
    options: [
      { id: 'quality', label: 'Start a retrain when caught falls under 70 on newly labeled orders',
        consequence: 'The right signal, a month late. Week 4\'s returns are final in week 8, so the trigger fires on day 31 of the slump.',
        sim: only([tiles(tile('Trigger fires', 'day 31', 'bad', 'within 7 days'), tile('Orders scored by a wrong model', '1.2 million', 'bad'))]) },
      { id: 'drift', label: 'Drift in the inputs crossing 0.3, as soon as it happens',
        consequence: 'Basket size drift reads 0.44 on day 2 of week 4. The pipeline retrains with last December in the rows, the gate passes it, and it ships on day 3. Caught: 66, not 41 for 3 weeks.',
        sim: sim([n('mon', 'Drift check', 'basket size 0.44', 'warn'), n('pipe', 'Returns pipeline', 'started day 2', 'good'), n('gate', 'Gate', 'beats champion', 'good'), n('live', 'Live model', 'caught 66', 'good')],
          [e('mon', 'pipe', 2, 'warn', 'over 0.3'), e('pipe', 'gate', 2, 'good'), e('gate', 'live', 2, 'good')], undefined,
          [tiles(tile('Trigger fires', 'day 2', 'good', 'within 7 days'), tile('Caught in week 4', '66 in 100', 'good'))]) },
      { id: 'schedule', label: 'A schedule: the 1st of each month, on final orders',
        consequence: 'The 1st falls in week 5. It trains on orders whose returns are final, all from before the shift. Caught: 43.',
        sim: only([tiles(tile('Holiday orders in training', '0', 'bad'), tile('Caught in week 5', '43 in 100', 'bad'))]) },
    ],
    correct: 'drift',
    runnerUp: 'quality',
    why: 'With labels 30 days late, a quality trigger fires a month after the harm. Inputs are known the moment an order lands, so drift in them is the early sign: a monitor alerts past a threshold, and the alert can start the pipeline. A schedule suits patterns that move slowly while labels arrive steadily.',
  },
  incidents: [
    { id: 'retrain-mature', from: 'quality', report: 'Sunday\'s retrain read every order up to Saturday night, 31,000 of them from the last 30 days, and counted each with no return as kept. Caught fell to 58.',
      ask: 'Which orders should the retrain learn from?',
      before: only([table('order 99120, placed 6 days ago', [...WEEK, 'return window closes'], [['99120', '$48', 'coats', 1, 'no', 'in 24 days']], { label: 4, cellTones: { '0,5': 'warn' } }), returns(232, 600)]),
      options: [
        { id: 'fresh', label: 'Keep every order up to Saturday: the freshest rows are best', consequence: 'The newest month teaches that almost nothing comes back.', sim: only([returns(232, 600)]) },
        { id: 'mature', label: 'Only orders whose 30 day window has closed', consequence: 'Every label is final. Caught is back to 72 in 100.', sim: only([returns(288, 641)]) },
        { id: 'drift', label: 'Retrain only on drift', consequence: 'When it fires, it reads the same unfinished labels.', sim: only([bill('Unfinished labels in training', '31,000', 'bad')]) },
      ],
      correct: 'mature', why: 'A label is the answer only once it can no longer change. Orders still inside the return window are not kept yet; leave them out of training.' },
    { id: 'retrain-quality', from: 'speed', report: 'Play\'s next level model: we know within 20 minutes if a player finished the level it picked. Completion fell 6 points Tuesday.',
      ask: 'What starts Play\'s retrain?',
      before: only([tiles(tile('Label arrives', 'in 20 minutes'), tile('Completion', 'down 6 points', 'bad'), tile('Input drift', '0.03', 'idle'))]),
      options: [
        { id: 'drift', label: 'Drift in the inputs, over 0.3', consequence: 'Inputs did not move. It never fires.', sim: only([bill('Trigger fires', 'never', 'bad')]) },
        { id: 'quality', label: 'Measured completion falling under target', consequence: 'Fires Wednesday morning. The retrain learns Tuesday\'s players.', sim: only([bill('Trigger fires', 'Wednesday', 'good')]) },
        { id: 'schedule', label: 'The 1st of each month, on a pipeline schedule', consequence: '3 weeks of worse picks first.', sim: only([bill('Trigger fires', 'in 3 weeks', 'bad')]) },
      ],
      correct: 'quality', why: 'Drift is the early sign when labels are slow. Play\'s labels arrive in minutes and the inputs did not move, so trigger on the measured quality itself.' },
    { id: 'retrain-schedule', from: 'cost', report: 'Freight\'s labels arrive every evening. Quality slips about 1 point a month, smoothly. They retrain daily: $3,600 a month.',
      ask: 'What should Freight do?',
      before: only([curve('late parcels caught, by month', 'month', 'caught in 100', [{ name: 'caught', pts: [84, 83, 82, 81, 80, 79], tone: 'warn' }], 'A slow, even slide of one point a month.', { target: { y: 80, label: '80' } }), tiles(tile('Largest input drift, 6 months', '0.06'))]),
      options: [
        { id: 'schedule', label: 'Retrain monthly on a pipeline schedule', consequence: 'A cron schedule runs it on the 1st. Quality is reset before it slides a point.', sim: only([bill('Retraining', '$120 a month', 'good')]) },
        { id: 'drift', label: 'Retrain on drift', consequence: 'Drift never crosses 0.3, so the slide continues.', sim: only([bill('Trigger fires', 'never', 'bad')]) },
        { id: 'daily', label: 'Keep retraining every day, as now', consequence: '29 of 30 retrains change nothing.', sim: only([bill('Retraining', '$3,600 a month', 'bad')]) },
      ],
      correct: 'schedule', why: 'When patterns change slowly and labels arrive steadily, a schedule matched to the pace is enough. The pipeline scheduler runs it from a cron expression.' },
    { id: 'retrain-enough', from: 'risk', report: 'Bank\'s fraud model retrains every night. Its labels are chargebacks, about 40 a day. A customer can be declined one night and approved the next.',
      ask: 'What starts the fraud retrain?',
      before: only([curve('fraud caught in 100, by night', 'night', 'caught in 100', [{ name: 'caught', pts: [84, 81, 85, 82, 86, 83], tone: 'warn' }], 'Each nightly version swings up or down by about 3.')]),
      options: [
        { id: 'schedule', label: 'Keep the nightly retrains', consequence: 'Each version learns from 40 new frauds and swings.', sim: only([bill('Swing', '3 points', 'bad')]) },
        { id: 'enough', label: 'A count of new frauds, 500, since the last version', consequence: 'About every 2 weeks, each version learns enough new fraud to be steady.', sim: only([bill('Swing', 'under 1 point', 'good')]) },
        { id: 'drift', label: 'Retrain when fraud inputs drift over 0.3', consequence: 'Inputs are steady; the problem is too few new labels.', sim: only([bill('Trigger fires', 'rarely', 'warn')]) },
      ],
      correct: 'enough', why: 'When labels are rare, a retrain needs enough of them to learn anything new. Start it when new labeled data reaches a count, not every night.' },
    { id: 'retrain-pubsub', from: 'ops', report: 'monitoring alert: basket_size drift 0.44, over 0.3, returns model. Retrain pipeline: not started. The alert is an email. It is Saturday.',
      ask: 'How does the alert start the pipeline?',
      before: only([run('Saturday', [['09:02 alert', 'basket_size drift 0.44', 'warn'], ['retrain', 'not started', 'bad']]), tiles(tile('On call', 'weekdays 9 to 5'))]),
      options: [
        { id: 'manual', label: 'Page the on call engineer, who starts the run from the console', consequence: 'On call covers weekdays. Saturday\'s page is answered Monday at 9.', sim: only([bill('Retrain starts', 'Monday', 'bad')]) },
        { id: 'pubsub', label: 'Alert to Pub/Sub; a function starts the run', consequence: 'The run starts at 09:03 with the alert\'s details as parameters.', sim: only([bill('Retrain starts', '09:03 Saturday', 'good')]) },
        { id: 'schedule', label: 'Run the retrain pipeline every hour, in case an alert fired', consequence: '168 runs a week to catch one alert.', sim: only([bill('Runs a week', '168', 'bad')]) },
      ],
      correct: 'pubsub', why: 'A pipeline run can start from an event: a Pub/Sub message triggers a Cloud Run function that creates the pipeline job with the message\'s parameters.' },
    { id: 'retrain-two', from: 'speed', report: 'Holiday baskets are arriving, as every December. The returns pipeline runs on the 1st of each month and trains on every order up to the night before. A return can come 30 days after its order. Last year the slump ran 3 weeks before anyone saw it.',
      ask: 'Which two changes do you make?',
      before: only([tiles(tile('Next run', 'the 1st, in 3 weeks'), tile('Orders from the last 30 days', '31,000'), tile('Basket size drift today', '0.44'))]),
      options: [
        { id: 'drift', label: 'Start the run when basket size drift crosses 0.3', consequence: 'It starts on day 2 and trains on 31,000 recent orders whose returns have not come yet, all counted as kept. Caught: 58 in 100.', sim: only([tiles(tile('Run starts', 'day 2'), tile('Caught', '58 in 100', 'bad', '70 or more'))]) },
        { id: 'mature', label: 'Train only on orders whose 30 day window has closed', consequence: 'Every label is final, last December\'s included. The run still waits for the 1st, 3 weeks into the slump: caught 43 until then.', sim: only([tiles(tile('Run starts', 'day 21'), tile('Caught', '43 in 100', 'bad', '70 or more'))]) },
        { id: 'quality', label: 'Start the run when caught falls under 70 on labeled orders', consequence: 'This month\'s orders get final labels 30 days later, so it fires on day 31 of the slump.', sim: only([bill('Run starts', 'day 31', 'bad')]) },
        { id: 'daily', label: 'Retrain every night on every order up to the night before', consequence: 'Fast, at 30 runs and $630 a month, and each run learns that recent orders never come back: caught 58.', sim: only([tiles(tile('Runs a month', '30'), tile('Caught', '58 in 100', 'bad', '70 or more'))]) },
      ],
      correct: 'drift', also: 'mature', why: '2 questions, 2 answers. Inputs move at once, so drift starts the run in days. Labels settle in 30 days, so the run learns only from closed orders, last December\'s holiday baskets among them. Together: caught 71 by day 3.' },
    { id: 'retrain-exam-freight', exam: true, from: 'cost', report: 'Freight\'s delivery time model learns from parcels whose delivery is confirmed the same evening, so new labels arrive every day. Accuracy slides slowly as road works and seasons change. Freight\'s contract with its retailers requires the model to predict the delivery day right for at least 82 in 100 parcels. A retrain costs $120 of compute, the ML budget is $300 a month, and the training data is 4 TB in BigQuery.',
      ask: 'What should start the retrain?',
      before: only([curve('delivery day right, in 100, by month after a retrain', 'month', 'right in 100', [{ name: 'right', pts: [84, 83, 82, 81, 80, 79], tone: 'warn' }], 'One point lower each month after a retrain.', { target: { y: 82, label: '82' } }), tiles(tile('Largest input drift, 6 months', '0.08'), tile('Retrain', '$120'))]),
      options: [
        { id: 'schedule', label: 'A monthly run from the Agent Platform Pipelines scheduler', consequence: 'Each month starts back at 84 and never falls under 83. $120 a month.', sim: only([tiles(tile('Lowest month', '83 in 100', 'good', '82'), tile('Cost', '$120 a month', 'good', '$300'))]) },
        { id: 'quarterly', label: 'A run once a quarter from the Pipelines scheduler', consequence: '$40 a month, and in the third month it reads 81, under the contract.', sim: only([bill('Lowest month', '81 in 100', 'bad', '82')]) },
        { id: 'drift', label: 'A run whenever input drift crosses Model Monitoring\'s 0.3', consequence: 'The roads change and the inputs barely move: the largest drift in 6 months is 0.08, so it never fires.', sim: only([bill('Trigger fires', 'never', 'bad')]) },
        { id: 'nightly', label: 'A run each night, as that day\'s labels land', consequence: 'Always fresh, never under 84, and 30 runs a month cost $3,600 against a $300 budget.', sim: only([bill('Cost', '$3,600 a month', 'bad', '$300')]) },
      ],
      correct: 'schedule', why: 'Labels arrive steadily and quality slides one point a month, so a schedule matched to that pace keeps it over 82 at the least cost. A nightly run is fresher than needed and far over budget, and a quarterly one dips under 82. Drift is the early sign only when the inputs move. 4 TB of data does not change the trigger.' },
    { id: 'retrain-exam-bank', exam: true, from: 'speed', report: 'Tycho Bank\'s loan default model learns whether each loan was repaid, which takes 12 months to know. When interest rates move, applicants\' income and debt figures shift within days. The bank wants a retrain started within a day of such a shift, at any hour, without waiting for a person. Kepler\'s on call rota covers weekdays 9 to 5. The pipeline runs on Agent Platform Pipelines and takes 2 hours.',
      ask: 'What should you do?',
      before: only([run('the last rate change', [['Fri 18:05', 'rate change announced'], ['Sun 11:20', 'debt_ratio drift 0.41, alert emailed', 'warn'], ['Mon 09:30', 'retrain started by hand', 'bad']]), tiles(tile('Label known after', '12 months'))]),
      options: [
        { id: 'pubsub', label: 'Route the drift alert through Pub/Sub to a function that starts the run', consequence: 'On Sunday the run starts at 11:21 with the alert\'s details as parameters, and is done by 13:30.', sim: only([bill('Alert to retrain', '1 minute', 'good', 'within a day')]) },
        { id: 'quality', label: 'Start the run when repayment predictions fall under target on newly labeled loans', consequence: 'Loans are labeled a year later, so the trigger fires a year after the shift.', sim: only([bill('Shift to retrain', '12 months', 'bad', 'within a day')]) },
        { id: 'page', label: 'Page the on call engineer when drift crosses 0.3, and have them start the run', consequence: 'On call covers weekdays. Sunday\'s page is answered Monday at 9: 46 hours.', sim: only([bill('Shift to retrain', '46 hours', 'bad', 'within a day')]) },
        { id: 'weekly', label: 'A weekly run from the Agent Platform Pipelines scheduler', consequence: 'No person needed, and a shift on Saturday waits for Friday\'s run: 6 days, not one.', sim: only([bill('Shift to retrain', 'up to 7 days', 'bad', 'within a day')]) },
      ],
      correct: 'pubsub', why: 'Labels a year late rule out a quality trigger, so drift starts the retrain. To start it at any hour with nobody awake, the alert goes to Pub/Sub and a function creates the pipeline run. A weekly schedule can miss the day by six, and a page waits for office hours.' },
    { id: 'retrain-x-gcs', exam: true, from: 'speed', report: 'Tycho Freight\'s partner carriers send confirmed delivery times as CSV files to a Cloud Storage bucket, 2 to 5 times a week at no set hour. Each file should start the retraining pipeline within 15 minutes of landing, and a run with no new file wastes 40 minutes of GPU time. Until now the pipeline ran every night at 2 am, so a file that landed at 3 am waited nearly a day. Finance will not pay for a service that runs all week to watch one bucket.',
      ask: 'What should start the pipeline?',
      before: only([table('files landed, last week', ['file', 'landed', 'run started'], [['carrier_a.csv', 'Mon 03:12', 'Tue 02:00'], ['carrier_b.csv', 'Wed 15:40', 'Thu 02:00'], ['carrier_c.csv', 'Sat 09:05', 'Sun 02:00']], { cellTones: { '0,2': 'bad', '1,2': 'bad', '2,2': 'bad' } })]),
      options: [
        { id: 'event', label: 'A trigger on new files in the bucket that starts the pipeline through a Cloud Run function', consequence: 'Each new file fires an Eventarc trigger; the function creates the pipeline run with the file\'s name as a parameter. Runs start within a minute, and only when a file lands.', sim: only([tiles(tile('Run starts after a file', 'under 1 minute', 'good', '15 minutes'), tile('Runs with no new file', '0', 'good', '0'))]) },
        { id: 'often', label: 'The pipeline scheduler set to every 15 minutes', consequence: 'Files wait at most 15 minutes, and about 670 runs a week find no new file: 450 hours of GPU time wasted.', sim: only([tiles(tile('Runs with no new file', 'about 670 a week', 'bad', '0'))]) },
        { id: 'airflow', label: 'An Airflow sensor on Managed Service for Apache Airflow that watches the bucket and starts each run', consequence: 'Runs start on time, and the environment bills every hour of the week to watch one bucket. Finance says no.', sim: only([bill('Service billed', '168 hours a week', 'bad', 'none new')]) },
        { id: 'build', label: 'A Cloud Build trigger on the repository that holds the training pipeline code', consequence: 'It fires when code changes, not when data lands. A new file starts nothing.', sim: only([tiles(tile('Runs started by a new file', '0', 'bad', 'every file'))]) },
      ],
      correct: 'event', why: 'When new data arrives as files, the file itself can start the run: an Eventarc trigger on Cloud Storage object events calls a Cloud Run function, which creates the pipeline run. Nothing runs between files. A tight schedule runs hundreds of empty retrains, an Airflow environment bills all week, and a build trigger watches code, not data.' },
  ],
  clue: {
    scenario: 'Returns arrive [[late]]. Shoppers change [[twice]], and the change [[inputs]]. Market has [[years]] of orders, and a pipeline run costs [[cost]].',
    phrases: [
      { id: 'late', text: 'up to 30 days after the order', owner: 'quality', why: 'Labels a month late make a quality trigger a month late.' },
      { id: 'inputs', text: 'shows in basket size within days', owner: 'speed', why: 'Inputs are known at once, so drift in them is the early sign.' },
      { id: 'twice', text: 'twice a year', owner: null, why: 'How often shoppers change is not when. The trigger must fire when it happens.' },
      { id: 'years', text: 'two years', owner: null, why: 'How much history there is does not pick it.' },
      { id: 'cost', text: '$21', owner: null, why: 'Cheap runs make any trigger affordable, so timing decides.' },
    ],
    verdict: 'Retrain when input drift crosses the threshold; the labels come too late to start it.',
  },
};

// ---------- Level 6: CI, CD and CT ----------

const cicdCt: Idea = {
  id: 'cicd-ct',
  idea: '3 loops, 3 triggers. A commit starts CI: Cloud Build tests the feature code and builds the step images into Artifact Registry. CD deploys the pipeline itself, to test before production. New data or drift starts CT: the pipeline retrains the model.',
  nearMiss: '3 loops, 3 triggers. A commit starts CT: Cloud Build tests the feature code and builds the step images into Artifact Registry. CD deploys the pipeline itself, to test before production. New data or drift starts CI: the pipeline retrains the model.',
  runnerUp: 'Let the Sunday retrain be the test',
  facts: ['E23', 'E24', 'E25', 'E18', 'E27'],
  part: 'A Cloud Build trigger: test, build into Artifact Registry, deploy the pipeline to test then production',
  attempt: {
    setup: 'Kepler changes pipeline code about twice a week. On Thursday an engineer renamed a column in the price band code, compiled the pipeline on a laptop and uploaded it. Nothing ran the new code until Sunday at 2:03, when the train step failed. The returns model missed a week\'s retrain.',
    ask: 'What do you add?',
    before: only([
      run('Sunday, returns-weekly', [['02:00 pull', 'done'], ['02:03 train', 'KeyError: price_band', 'bad'], ['pipeline', 'failed; champion unchanged', 'warn']]),
      tiles(tile('Code changes a week', '2'), tile('Tested before Sunday', '0', 'bad'))]),
    options: [
      { id: 'ct', label: 'Let continuous training catch it: the Sunday run is the test',
        consequence: 'The test runs Sunday at 2 am, in production, with a week\'s retrain waiting on it. It fails the same way next time.',
        sim: only([bill('Broken change found', 'Sunday, in production', 'bad')]) },
      { id: 'cloudbuild', label: 'A Cloud Build trigger that tests each commit',
        consequence: 'Thursday at 14:13 the commit fails its test in 3 minutes, naming price_band. Nothing broken reaches Sunday.',
        sim: sim([n('git', 'Commit', 'Thursday 14:10'), n('cb', 'Cloud Build', 'test failed', 'bad'), n('ar', 'Artifact Registry', 'no new image', 'idle'), n('prod', 'Production pipeline', 'unchanged', 'good')],
          [e('git', 'cb', 2), e('cb', 'ar', 0, 'bad'), e('ar', 'prod', 0)], 'Build failed: test_price_bands, KeyError price_band.') },
      { id: 'evalgate', label: 'Rely on the evaluation gate before deploy to stop a broken change',
        consequence: 'The gate checks models. This change never made one: the run died before evaluation.',
        sim: only([bill('Gate reached', 'no', 'bad')]) },
    ],
    correct: 'cloudbuild',
    runnerUp: 'ct',
    why: 'In ML, CI tests the feature code and how the steps fit together on each commit, and CD deploys the pipeline, first to test. CT is the pipeline retraining on its own trigger. A Sunday retrain tests the model, not the code, and finds a broken commit days late, in production.',
  },
  incidents: [
    { id: 'ci-data', from: 'job', report: 'Asked: a week of orders has passed its 30 day window. No code has changed since the last release.',
      ask: 'What runs?',
      before: only([tiles(tile('Code changed', 'no'), tile('New final orders', '280,000'))]),
      options: [
        { id: 'cloudbuild', label: 'The Cloud Build trigger: test, build and push the step images again', consequence: 'Rebuilds the same images and tests the same code. The model is not retrained.', sim: only([bill('Model retrained', 'no', 'bad')]) },
        { id: 'ct', label: 'The training pipeline itself: validate, train, gate, deploy', consequence: 'Continuous training: the pipeline validates the rows, trains, and the gate compares with the champion.', sim: only([bill('Model retrained', 'yes, by the pipeline', 'good')]) },
        { id: 'stages', label: 'Redeploy the pipeline to test, then to production', consequence: 'The same pipeline deployed twice, with 0 code changes. The model is not retrained.', sim: only([bill('Model retrained', 'no', 'bad')]) },
      ],
      correct: 'ct', why: 'Cloud Build is the usual answer to a change. This change is new data, not code, so it starts CT, the pipeline\'s own retrain.' },
    { id: 'ci-stages', from: 'risk', report: 'Bank deployed a pipeline change straight to production Friday. It retrained fraud on the wrong table and deployed the model by Saturday.',
      ask: 'What changes in the release?',
      before: only([run('fraud pipeline, Friday', [['change', 'deployed to production', 'bad'], ['Saturday', 'fraud v9 trained on bank.swipes_test', 'bad']])]),
      options: [
        { id: 'stages', label: 'Deploy to test, then staging, first', consequence: 'In test the run reads bank.swipes_test and a reviewer sees it. Production never gets the change.', sim: only([bill('Reached production', 'no', 'good')]) },
        { id: 'validate', label: 'A data validation step after the pull', consequence: 'bank.swipes_test has the same columns and plausible values: 0 anomalies. The wrong table passes.', sim: only([bill('Anomalies found', '0', 'bad')]) },
        { id: 'evalgate', label: 'Trust the evaluation gate', consequence: 'The test table is small and easy. v9 scored well on it.', sim: only([bill('Gate', 'passed v9', 'bad')]) },
      ],
      correct: 'stages', why: 'CD deploys the training pipeline, which then deploys models, so it goes to a test environment and then staging first.' },
    { id: 'ci-trigger', from: 'speed', report: 'Play builds from laptops: gcloud builds submit, when someone remembers. Last Tuesday\'s fix shipped Friday. I told the studio Wednesday.',
      ask: 'What starts the build?',
      before: only([tiles(tile('Fix merged', 'Tuesday'), tile('Fix shipped', 'Friday', 'bad', 'Wednesday'))]),
      options: [
        { id: 'checklist', label: 'A manual Cloud Build trigger that whoever merges runs from the console', consequence: 'Same build every time, started only when someone remembers: 1 merge in 4 waits days.', sim: only([bill('Builds forgotten', '1 in 4', 'bad')]) },
        { id: 'schedule', label: 'A scheduled build every Monday morning', consequence: 'Tuesday\'s fix waits 6 days for Monday\'s build, and ships the next Monday.', sim: only([bill('Days to ship', '6', 'bad')]) },
        { id: 'trigger', label: 'A trigger on pushes to the repository', consequence: 'Each push starts a build within a minute. Tuesday\'s fix ships Tuesday.', sim: only([bill('Fix shipped', 'Tuesday', 'good', 'Wednesday')]) },
      ],
      correct: 'trigger', why: 'A build trigger starts a build when code changes in a connected repository, so nobody has to remember.' },
    { id: 'ci-tests', from: 'quality', report: 'The price band code returned bands 0 to 3 instead of 1 to 3 for a week. Every model since learned from it.',
      ask: 'What catches it?',
      before: only([table('price bands', ['price', 'expected', 'code gave'], [['$12', 1, 0], ['$34', 2, 1]], { rowTones: ['bad', 'bad'] })]),
      options: [
        { id: 'validate', label: 'Data validation on the pulled orders before training', consequence: 'The orders were fine. The bug was in code after the pull.', sim: only([bill('Anomaly found', 'no', 'bad')]) },
        { id: 'evalgate', label: 'The evaluation gate', consequence: 'Every model learned the same shifted bands and scored within a point. The gate passed them all.', sim: only([bill('Models blocked', '0', 'bad')]) },
        { id: 'cloudbuild', label: 'A unit test on the commit', consequence: 'The test asks $12 for band 1, gets 0, and fails the build before the code ships.', sim: only([bill('Bug found', 'on the commit', 'good')]) },
      ],
      correct: 'cloudbuild', why: 'Feature code is code: CI tests it on every commit. Data checks see the rows, the gate sees the model, and neither sees a bug that shifts every row the same way.' },
    { id: 'ci-ar', from: 'cost', report: 'Kepler\'s step images are built on 3 laptops and one VM. 2 builds of the same commit differ. A day a month goes to finding which.',
      ask: 'Where are images built and kept?',
      before: only([tiles(tile('Places images are built', '4', 'bad'), tile('Time lost', '1 day a month', 'warn'))]),
      options: [
        { id: 'ar', label: 'Cloud Build, then Artifact Registry', consequence: 'One place builds, one place stores. The pipeline names the exact image it runs.', sim: only([table('Artifact Registry', ['image', 'tag'], [['steps/train', 'commit 9e2a']], { rowTones: ['good'] })]) },
        { id: 'stages', label: 'Deploy to test before production', consequence: 'Good practice, still with 4 places that build.', sim: only([bill('Places images are built', '4', 'bad')]) },
        { id: 'script', label: 'One shared build script that every laptop runs', consequence: 'The same script on 4 machines with different library versions: builds still differ 1 time in 3.', sim: only([bill('Builds that differ', '1 in 3', 'bad')]) },
      ],
      correct: 'ar', why: 'Cloud Build runs builds in containers from the repository and pushes images to Artifact Registry, one store that CI/CD systems read from.' },
    { id: 'ci-two', from: 'ops', report: 'Kepler\'s returns pipeline had a bad month. A renamed column first ran in Sunday\'s production retrain, and failed it. On another Saturday a drift alert fired at 9:02, and the retrain started Monday, when Mirae read her email.',
      ask: 'Which two do you add?',
      before: only([run('returns-weekly, this month', [['Thu 3, 14:10', 'commit built on a laptop, uploaded'], ['Sun 6, 02:03', 'train failed: KeyError price_band'], ['Sat 19, 09:02', 'basket_size drift 0.44, alert sent by email'], ['Mon 21, 08:40', 'retrain started by hand']])]),
      options: [
        { id: 'cloudbuild', label: 'A Cloud Build trigger that tests and builds each commit', consequence: 'The next rename fails its test on the commit, in 3 minutes. Saturday\'s alerts still wait in an inbox until Monday, 2 days.', sim: only([bill('Alert to retrain', '2 days', 'bad')]) },
        { id: 'pubsub', label: 'The alert sent to Pub/Sub, where a function starts the run', consequence: 'Saturday\'s alert starts the retrain at 9:03. Code changes still first run in Sunday\'s production retrain.', sim: only([bill('Commits tested before Sunday', '0', 'bad')]) },
        { id: 'daily', label: 'Retrain every night, so code and data are checked daily', consequence: 'A broken commit now fails in production within a day, and drift waits up to 24 hours. 30 runs a month, $630.', sim: only([bill('Broken commits found', 'in production', 'bad')]) },
        { id: 'evalgate', label: 'A stricter evaluation gate before deploy', consequence: 'The gate judges models. A broken commit never makes one, and an alert in an inbox starts 0 runs.', sim: only([bill('Gate reached', 'no', 'bad')]) },
      ],
      correct: 'cloudbuild', also: 'pubsub', why: '2 loops, 2 triggers. A commit starts CI: Cloud Build tests it before it ships. Drift starts CT: the alert goes to Pub/Sub and a function starts the pipeline run. A nightly retrain only moves both failures closer, still in production.' },
    { id: 'ci-exam-play', exam: true, from: 'ops', report: 'Play\'s pipeline code lives in GitHub, and about 5 changes are merged each week. Engineers build the step images on their laptops and push them by hand, and 2 builds of the same commit have behaved differently. The studio wants every merge tested within minutes, each image the pipeline runs traced to one commit, and no build servers for the team to patch. Play\'s ML team is 3 people.',
      ask: 'Which approach meets these requirements?',
      before: only([table('step images, last month', ['image', 'built on', 'commit'], [['steps/train:latest', 'laptop 1', 'unknown'], ['steps/train:latest', 'laptop 2', 'unknown'], ['steps/eval:v3', 'build VM', '4c1e']], { cellTones: { '0,2': 'bad', '1,2': 'bad' } })]),
      options: [
        { id: 'cloudbuild', label: 'A Cloud Build trigger per push that tags each image with its commit', consequence: 'A merge is tested in 4 minutes, and every image in the registry names its commit. There is no server to patch.', sim: only([table('Artifact Registry', ['image', 'tag'], [['steps/train', 'commit 9e2a']], { rowTones: ['good'] })]) },
        { id: 'jenkins', label: 'A Jenkins server on a Compute Engine VM that tests and builds each merge', consequence: 'Tested in minutes and tagged by commit, and a VM, Jenkins and its plugins for 3 people to patch every month.', sim: only([bill('Build servers to patch', '1', 'bad', '0')]) },
        { id: 'nightly', label: 'A scheduled Cloud Build run each night that builds what is on main', consequence: 'Reproducible, and a merge at 10 am waits 14 hours for its test.', sim: only([bill('Merge to test', 'up to 24 hours', 'bad', 'minutes')]) },
        { id: 'latest', label: 'A Cloud Build trigger per merge that pushes each image as latest', consequence: 'Tested in minutes on Google\'s machines, and every build overwrites latest. A run from last Tuesday cannot say which commit its image came from.', sim: only([table('Artifact Registry', ['image', 'tag'], [['steps/train', 'latest']], { rowTones: ['bad'] })]) },
      ],
      correct: 'cloudbuild', why: 'A build trigger tests each push within minutes, Cloud Build runs each step in a container on Google\'s machines, and Artifact Registry keeps the image under its commit. Tagging only latest loses that trace, Jenkins is a server to patch, and a nightly build waits hours. Team size does not change it.' },
    { id: 'ci-exam-bank', exam: true, from: 'risk', report: 'Tycho Bank\'s fraud pipeline retrains and deploys the fraud model by itself each week. Cloud Build already tests each commit and pushes the step images to Artifact Registry. Last Friday a tested change pointed the pull step at a staging table, went straight to the production pipeline, and Saturday\'s run deployed a model trained on it. The bank\'s change policy is shown here. About 10 commits arrive each week.',
      ask: 'What should you do?',
      before: only([text('change policy, rule 9', [{ k: '9.1', v: 'A pipeline change runs in a test project, then staging, before production' }, { k: '9.2', v: 'A named approver releases each change to production' }]), run('fraud pipeline', [['Fri 16:02', 'tests passed, deployed to production', 'warn'], ['Sat 02:40', 'fraud v9 trained on bank.swipes_staging', 'bad']])]),
      options: [
        { id: 'stages', label: 'Have Cloud Build deploy to test, then staging, then production after approval', consequence: 'Friday\'s change runs in test against the staging table. The approver sees it, and production never gets it.', sim: only([bill('Reached production', 'no', 'good')]) },
        { id: 'validate', label: 'Add a data validation step after the pull that checks the source table', consequence: 'The staging table has the same columns and plausible values: 0 anomalies, and changes still go straight to production.', sim: only([bill('Rule 9.1 met', 'no', 'bad')]) },
        { id: 'approve', label: 'Require approval on the Cloud Build trigger, then deploy to production', consequence: 'A person signs off each build, which meets 9.2, but each change still runs first in production.', sim: only([bill('Rule 9.1 met', 'no', 'bad')]) },
        { id: 'auto', label: 'Have Cloud Build deploy to test, then staging, then production on its own', consequence: 'Friday\'s change runs in test and staging first, which meets 9.1, passes its tests there, and reaches production with nobody named releasing it.', sim: only([bill('Rule 9.2 met', 'no', 'bad')]) },
      ],
      correct: 'stages', why: 'CD deploys the training pipeline itself, and that pipeline then deploys models, so a change goes to test and staging first, with an approval before production. Stages without an approver miss 9.2, and an approver without stages misses 9.1. Data checks and the gate judge rows and models, not pipeline code.' },
  ],
  clue: {
    scenario: 'Kepler [[commits]]. Last month [[broke]]. The pipeline also [[sunday]]. The team [[six]] and keeps code [[github]].',
    phrases: [
      { id: 'commits', text: 'changes pipeline code twice a week', owner: 'cost', why: 'Each change needs tests and a build, which is CI on Cloud Build.' },
      { id: 'broke', text: 'an untested change broke a Sunday run', owner: 'quality', why: 'On the commit, not in production.' },
      { id: 'sunday', text: 'retrains itself on drift', owner: null, why: 'Retraining on drift is CT, and it tests models, not code.' },
      { id: 'six', text: 'has 6 people', owner: null, why: 'Team size does not change it.' },
      { id: 'github', text: 'on GitHub', owner: null, why: 'A build trigger connects to the repository wherever it lives.' },
    ],
    verdict: 'A Cloud Build trigger: test and build on each commit, deploy the pipeline to test then production; the pipeline retrains on its own trigger.',
  },
};

// ---------- Launch: Market's returns model, rebuilt as a pipeline ----------

// Game prices: monthly, scaled for Kepler. Real prices depend on volume and region.
const FAST = new Set(['nightly', 'weekly', 'drift']);
const SPEED_OK: Record<string, string> = {
  nightly: 'Retrained the night after any shift, through the gate by morning.',
  weekly: 'Retrained the Sunday after a shift: within 7 days.',
  drift: 'Drift crossed 0.3 on day 2 of the spring shift; the new version cleared the gate on day 3.',
};

const launch: LaunchSpec = {
  brief: 'Market takes 40,000 orders a day, and about 4 in 100 come back, up to 30 days after the order. The returns model is a logistic regression with TRANSFORM in BigQuery ML, scored every 15 minutes. About 1 retrain in 5 comes out worse than the model it would replace. Shoppers shift a few times a year, and the shift shows in basket size within days. When they shift, Market wants a new version trained and through the gate within 7 days. Kepler changes the pipeline code twice a week. The shop\'s export has changed without warning twice this year. Mirae judges every version on the same 10,000 held back orders.',
  checks: {
    job: 'Asked: a returns model that retrains itself, from pipeline code tested before it runs in production.',
    quality: 'At least 70 of every 100 returns caught on the same 10,000 held back orders, 30 of 100 flags real, and no version shipped that does worse than the champion. Where did each number come from?',
    speed: 'After shoppers shift, a new version is trained and through the gate within 7 days. I told Market a week.',
    cost: 'Under $450 a month. 3 wrong weeks in the holidays cost Market about $38,000 in returns.',
  },
  budget: 450,
  // Option order is fixed so the canvas does not jump, and set so no position is a winning habit.
  columns: [
    { key: 'orch', title: 'What runs the steps', options: [
      { id: 'airflow', name: 'Managed Service for Apache Airflow, a DAG of tasks', short: 'Airflow DAG', desc: 'An Airflow environment that runs all month.', cost: 250, managed: 2, care: 2 },
      { id: 'kfp', name: 'Agent Platform Pipelines, Kubeflow Pipelines SDK', short: 'Agent Platform Pipelines', desc: 'Serverless, billed per run, every artifact recorded.', cost: 60, managed: 3, care: 2 },
      { id: 'hand', name: 'Mirae\'s notebook, run by hand', short: 'By hand', desc: 'As in week 1.', cost: 0, managed: 0, care: 0 },
      { id: 'ray', name: 'A Ray cluster on Agent Platform', short: 'Ray cluster', desc: 'Python tasks on a cluster that bills until deleted.', cost: 900, managed: 2, care: 1 } ] },
    { key: 'data', title: 'Rows each retrain learns from', options: [
      { id: 'all', name: 'Every order of the last 6 months, up to yesterday', short: 'Up to yesterday', desc: 'The freshest rows.', cost: 30, managed: 2, care: 1 },
      { id: 'mature', name: '6 months of orders whose 30 day window has closed', short: 'Final labels only', desc: 'Every return that will come has come.', cost: 30, managed: 1, care: 3 },
      { id: 'recent', name: 'Only the last 30 days', short: 'Last 30 days', desc: 'Small and fresh.', cost: 10, managed: 1, care: 0 } ] },
    { key: 'gate', title: 'Checks before a version ships', options: [
      { id: 'data', name: 'Data validation after the pull', short: 'Data checks', desc: 'Schema, ranges and missing values against training.', cost: 15, managed: 2, care: 1 },
      { id: 'eval', name: 'Evaluation gate against the champion', short: 'Gate on champion', desc: 'Same held back orders; ships only if better.', cost: 20, managed: 2, care: 2 },
      { id: 'none', name: 'No checks', short: 'None', desc: 'Every new version deploys.', cost: 0, managed: 1, care: 0 },
      { id: 'both', name: 'Data validation and the evaluation gate', short: 'Data checks and gate', desc: 'Stops bad rows, then worse models.', cost: 35, managed: 2, care: 3 } ] },
    { key: 'trigger', title: 'What starts a retrain', options: [
      { id: 'nightly', name: 'Every night', short: 'Nightly', desc: '30 runs a month.', cost: 600, managed: 2, care: 3 },
      { id: 'weekly', name: 'Every Sunday at 2 am, on a schedule', short: 'Weekly', desc: '4 runs a month.', cost: 80, managed: 2, care: 2 },
      { id: 'drift', name: 'Input drift over 0.3, through Pub/Sub', short: 'On drift', desc: 'A daily drift check; runs when it fires.', cost: 110, managed: 3, care: 2 },
      { id: 'quality', name: 'Caught under 70 on newly labeled orders', short: 'On quality', desc: 'Runs when labeled orders show a fall.', cost: 40, managed: 2, care: 2 },
      { id: 'monthly', name: 'The 1st of each month', short: 'Monthly', desc: '1 run a month.', cost: 20, managed: 2, care: 1 } ] },
    { key: 'ship', title: 'How code changes reach the pipeline', options: [
      { id: 'laptop', name: 'Compiled and uploaded from a laptop', short: 'From a laptop', desc: 'Whoever changed it uploads it.', cost: 0, managed: 0, care: 0 },
      { id: 'cloudbuild', name: 'Cloud Build trigger: tests, images to Artifact Registry, test project, then production', short: 'Cloud Build, tested', desc: 'Every commit tested and built.', cost: 25, managed: 3, care: 3 },
      { id: 'cdonly', name: 'Cloud Build deploys each commit to production, no tests', short: 'Cloud Build, untested', desc: 'Fast and automatic.', cost: 15, managed: 2, care: 1 } ] },
  ],
  unused(p: Picks) {
    return p.orch === 'hand' ? ['trigger', 'ship'] : [];
  },
  judge(p: Picks): Verdict {
    const off = new Set(launch.unused(p));
    const cost = (k: string) => (off.has(k) ? 0 : launch.columns.find(c => c.key === k)!.options.find(o => o.id === p[k])?.cost ?? 0);
    const bill = launch.columns.reduce((s, c) => s + cost(c.key), 0);
    const hand = p.orch === 'hand';
    let job: Mark = { ok: true, why: 'The pipeline retrains itself, and every commit is tested and deployed to test before production.' };
    if (hand) job = { ok: false, why: 'Mirae runs a notebook when she has a free Sunday. Nothing retrains itself.' };
    else if (p.ship === 'laptop') job = { ok: false, why: 'Pipeline code goes from a laptop to production untested, twice a week.' };
    else if (p.ship === 'cdonly') job = { ok: false, why: 'Each commit reaches production with no tests. Thursday\'s renamed column breaks Sunday\'s run.' };
    let quality: Mark;
    if (p.data === 'recent') quality = { ok: false, why: 'Caught 9 of 100. Almost no return from the last 30 days has arrived yet.' };
    else if (p.data === 'all') quality = { ok: false, why: 'Caught 58 of 100. 31,000 orders whose returns had not arrived were learned as kept.' };
    else if (p.gate === 'none' || p.gate === 'data') quality = { ok: false, why: '2 of 9 new versions were worse than the champion and shipped anyway. Week 6 caught 63 of 100.' };
    else quality = { ok: true, why: 'Caught 72 of 100 on the same held back orders, 31 of 100 flags real. 2 worse versions were held at the gate.' };
    let speed: Mark;
    let lane = 'late';
    if (hand) { speed = { ok: false, why: 'Retrained when Mirae had a free Sunday: 19 days after the spring shift.' }; lane = 'hand'; }
    else if (FAST.has(p.trigger!)) { speed = { ok: true, why: SPEED_OK[p.trigger!] }; lane = 'fast'; }
    else if (p.trigger === 'quality') speed = { ok: false, why: 'Caught can only fall once returns arrive, 30 days on. The trigger fired on day 31.' };
    else speed = { ok: false, why: 'The 1st of the month fell 26 days after the spring shift.' };
    return { bill, marks: { job, quality, speed }, lane };
  },
  kicker: 'Model 5 of 6 · Kepler',
  twist: 'a return can arrive 30 days after the order',
  diagramLabel: "Kepler's returns pipeline for Tycho Market. Dashed parts are not built yet.",
  sim(p: Picks, v: Verdict | null): Sim {
    const off = new Set(launch.unused(p));
    const opt = (k: string) => (off.has(k) ? undefined : launch.columns.find(c => c.key === k)!.options.find(o => o.id === p[k]));
    const tone = (o: 'job' | 'quality' | 'speed'): Tone | undefined => (v ? (v.marks[o]?.ok ? 'good' : 'bad') : undefined);
    const o = opt('orch'), d = opt('data'), g = opt('gate'), t = opt('trigger'), s = opt('ship');
    const flow = v ? 2 : 0;
    const nodes = [
      n('orders', 'Market orders', '40,000 a day'),
      n('data', d?.short ?? 'Training rows', d ? `$${d.cost.toLocaleString('en-US')} a month` : 'not built', tone('quality'), !d),
      n('orch', o?.short ?? 'Runs the steps', o ? `$${o.cost.toLocaleString('en-US')} a month` : 'not built', tone('job'), !o),
      n('gate', g?.short ?? 'Checks', g ? `$${g.cost.toLocaleString('en-US')} a month` : 'not built', tone('quality'), !g),
      off.has('trigger') ? n('trig', 'No trigger', 'by hand', 'idle') : n('trig', t?.short ?? 'Retrain trigger', t ? `$${t.cost.toLocaleString('en-US')} a month` : 'not built', tone('speed'), !t),
      off.has('ship') ? n('ship', 'No code path', 'by hand', 'idle') : n('ship', s?.short ?? 'Code path', s ? `$${s.cost.toLocaleString('en-US')} a month` : 'not built', tone('job'), !s),
    ];
    const caught = !v ? '' : v.marks.quality?.ok ? '72' : p.data === 'recent' ? '9' : p.data === 'all' ? '58' : '63';
    const art = v ? [tiles(
      tile('Caught of 100', caught, tone('quality'), '70 or more'),
      tile('New version after a shift', v.marks.speed?.ok ? 'in time' : 'late', tone('speed'), 'within 7 days'),
      tile('Bill', `$${v.bill.toLocaleString('en-US')} a month`, !works(v) ? 'idle' : v.bill <= launch.budget ? 'good' : 'bad', '$450 or less'))] : undefined;
    return {
      nodes,
      edges: [
        e('orders', 'data', flow, tone('quality') ?? 'idle'),
        e('data', 'orch', flow, tone('quality') ?? 'idle'),
        e('trig', 'orch', flow, tone('speed') ?? 'idle', 'start'),
        e('ship', 'orch', flow, tone('job') ?? 'idle', 'code'),
        e('orch', 'gate', flow, tone('quality') ?? 'idle'),
      ],
      log: v ? (v.marks.job?.ok && v.marks.quality?.ok && v.marks.speed?.ok ? 'The returns model retrains itself, and only a better version ships.' : 'A wrong returns model can still run for weeks.') : undefined,
      art,
    };
  },
  laneAxis: 'how soon a new version follows a shift in shoppers',
  lanes: [
    { id: 'fast', label: 'In time', test: v => v.lane === 'fast' },
    { id: 'late', label: 'Late', test: v => v.lane === 'late' },
    { id: 'hand', label: 'Only by hand', test: v => v.lane === 'hand' },
  ],
  outcome: v => (v.marks.job?.ok && v.marks.quality?.ok && v.marks.speed?.ok ? 'The returns model retrains itself and ships only when it beats the champion.' : 'The returns model can still be wrong for weeks before a fix ships.'),
  share: {
    headline: ['I rebuilt a returns model', 'as a pipeline that retrains itself'],
    sub: ['It checks its own work,', 'and ships only when it beats the last one.'],
    parts: ['Agent Platform Pipelines', 'Cloud Build', 'evaluation gate'],
    post: 'I rebuilt a returns model as a pipeline that retrains itself, in a study game about machine learning: tested on every commit, retrained within a week of a shift, and shipped only when it beats the model in production.',
  },
  cheapHint(p) {
    const tips: string[] = [];
    if (p.orch === 'airflow') tips.push('An Airflow environment runs all month for one weekly job. Pipelines bills per run, $190 less.');
    if (p.gate === 'both') tips.push('The data checks add $15. In this brief the gate alone keeps worse versions out.');
    if (p.trigger === 'drift') tips.push('A drift trigger costs $30 more than a Sunday run, and Sunday already lands within 7 days.');
    return tips.length ? tips.join(' ') : null;
  },
};

// ---------- Peaks: each level ends with the part it built under load ----------

const peaks: Record<string, Level['peak']> = {
  'pipeline-1': {
    by: 'ops', title: 'Sunday, 2:41 am',
    text: 'The first pipeline run: pull, train, evaluate, score, in 41 minutes. returns v2 traces to its orders snapshot, its settings and its 72 in 100.',
    sim: only([run('lineage of returns v2', [['run', 'returns-weekly, 41 min', 'good'], ['data', 'market.orders_2026_11_29', 'good'], ['settings', 'learn_rate 0.1, TRANSFORM bands', 'good'], ['held back', '72 caught in 100', 'good']])]),
  },
  'pipeline-2': {
    by: 'cost', title: 'Thursday, 11 runs',
    text: 'Mirae edits the evaluate step 11 times. The pull runs once and is reused 10 times. $41 for the day, not $231.',
    sim: only([table('Thursday\'s runs', RUNS, [['1', '40 min', '6 min', '2 min', '$21'], ['2', 'cached', 'cached', '2 min', '$2'], ['11', 'cached', 'cached', '2 min', '$2']], { rowTones: [null, 'good', 'good'] }), bill('Spent Thursday', '$41', 'good')]),
  },
  'pipeline-3': {
    by: 'quality', title: 'Two Sundays',
    text: 'The export breaks again, and validation stops the run at 2:04 with the column\'s name. The Sunday after, v9 beats v6 on the same held back orders, 74 to 72, and ships.',
    sim: only([table('returns-weekly', ['Sunday', 'stopped at', 'result'], [['Dec 13', 'validate', 'past_returns 38% empty, v6 kept'], ['Dec 20', 'none', 'v9 74 against v6 72, shipped']], { rowTones: ['warn', 'good'] })]),
  },
  'pipeline-4': {
    by: 'quality', title: 'Friday at checkout',
    text: 'Shopper 5521 reads 3 on both paths, in 6 ms. Held back, 72 caught in 100; live, 71. 2 numbers that agree.',
    sim: only([table('shopper 5521', PATHS, [['training', 3, 0.41], ['checkout', 3, 0.41]], { rowTones: ['good', 'good'] }), tiles(tile('Caught, held back', '72 in 100'), tile('Caught, live', '71 in 100', 'good', '72'))]),
  },
  'pipeline-5': {
    by: 'speed', title: 'Spring sale, day 2',
    text: 'Basket size drift reads 0.41 on day 2 of the spring sale. The pipeline starts itself, the new version clears the gate on day 3, and caught holds at 69.',
    sim: only([curve('spring sale, by day', 'day', 'drift', [{ name: 'basket size drift', pts: [0.05, 0.41, 0.42, 0.40, 0.39], tone: 'warn' }], 'Drift jumps past 0.3 on day 2 and the retrain starts that day.', { mark: { at: 1, label: 'retrain starts' }, target: { y: 0.3, label: '0.3' } }), tiles(tile('Retrain started', 'day 2', 'good'), tile('Caught, held back', '69 in 100', 'good'))]),
  },
  'pipeline-6': {
    by: 'speed', title: 'Thursday, 14:13',
    text: 'A commit renames price_band. The build fails its test in 3 minutes, and Sunday\'s run never sees it. 12 commits this fortnight, all tested.',
    sim: only([run('Cloud Build, kepler-returns', [['14:10 commit', 'rename price_band'], ['14:13 test', 'test_price_bands failed', 'bad'], ['deploy', 'not run; production unchanged', 'good']])]),
  },
};

const levels: Level[] = [
  { id: 'pipeline-1', title: 'Twice the same way', hook: 'Asked: retrain the returns model every week, the same way, with a record of what made each version.', hookBy: 'job', symptom: 'A model trained once, by hand', idea: orchestrate, peak: peaks['pipeline-1'],
    reflect: 'Why did Agent Platform Pipelines fit this job better than Airflow or Ray? One line, in your own words.',
    proof: 'Returns v2 now traces to market.orders_2026_11_29, its settings and its 72 caught in 100 on held back orders.',
    after: { by: 'job', text: 'Asked: retrain the returns model the same way each week. It runs Sundays at 2 am, and every version names the orders that made it.' } },
  { id: 'pipeline-2', title: 'Do not pull it twice', hook: 'Each run pulls 2 years of orders again: 40 minutes, $18. Mirae ran it 11 times yesterday. That is $231 for one edit.', hookBy: 'cost', symptom: 'Every run pays for the same pull', idea: pipelineCache, peak: peaks['pipeline-2'],
    reflect: 'Why was it safe to reuse the pull step\'s output here? One line, in your own words.',
    proof: 'On Thursday\'s 11 runs the pull ran once and was reused 10 times: $41 for the day, not $231.',
    after: { by: 'cost', text: 'A run that changes one step costs $2, not $21. 10 runs a day, $190 a day back.' } },
  { id: 'pipeline-3', title: 'Check the rows, then the model', hook: 'returns-weekly 02:41: deployed returns v7. 06:15: 3,400 orders scored, 3,390 flagged.', hookBy: 'ops', symptom: 'A retrain shipped a broken model', idea: validate, peak: peaks['pipeline-3'],
    reflect: 'Why does a retraining pipeline need a data check before training and a gate before deploy? One line, in your own words.',
    proof: 'On the same held back orders, v9 caught 74 in 100 against v6\'s 72, and shipped. The broken week was stopped at 2:04, before any training.',
    after: { by: 'quality', text: 'Rows checked before training, models checked before deploy. 2 versions held back this month. I would like to know why each one lost.' } },
  { id: 'pipeline-4', title: 'One number, two paths', hook: 'Held back, 72 in 100 caught. Live at checkout, 49. Same model, same week. Where does the gap come from?', hookBy: 'quality', symptom: 'Held back and live disagree', idea: samePrep, peak: peaks['pipeline-4'],
    reflect: 'Why did one feature table close the gap when a shared function could not? One line, in your own words.',
    proof: 'At checkout, live, the model now catches 71 in 100, against 72 on held back orders.',
    after: { by: 'quality', text: 'Held back 72, live 71, and the count is defined once. I still want a month of live labels before I believe it.' } },
  { id: 'pipeline-5', title: 'Before the returns come in', hook: 'Asked: never again 3 weeks of a wrong returns model. Shoppers will change again in spring.', hookBy: 'job', symptom: 'Labels a month late, and nothing that starts a retrain', idea: retrainPolicy, peak: peaks['pipeline-5'],
    reflect: 'Why did input drift fit as the trigger when the labels arrive 30 days late? One line, in your own words.',
    proof: 'In the spring sale the drift alert started the run on day 2, the new version cleared the gate on day 3, and 69 in 100 were caught on held back orders.',
    after: { by: 'job', text: 'Asked: no more wrong weeks. A shift in what shoppers buy now starts the retrain within a day.' } },
  { id: 'pipeline-6', title: 'Test the code, train the model', hook: 'Kepler ships pipeline code twice a week. Sunday\'s run died at 2:03 on a change nobody tested. I promised Market Monday.', hookBy: 'speed', symptom: 'Untested code broke the Sunday run', idea: cicdCt, peak: peaks['pipeline-6'],
    reflect: 'Why does the pipeline code need its own test on each commit, apart from the retrain? One line, in your own words.',
    proof: 'The renamed price_band column failed its test in 3 minutes on Thursday, and Sunday\'s run never saw it.',
    after: { by: 'speed', text: 'Every commit is tested in 3 minutes. No Sunday run has failed on code since. I promised Market that too.' } },
];

// ---------- Change orders: one fact changes after the launch passes ----------

const changes: ChangeOrder[] = [
  { id: 'spring', by: 'speed', text: 'Market\'s spring sale starts midweek. Tobi told them a new version within 3 days of a shift, not 7.',
    dropTips: ['A drift trigger costs $30 more than a Sunday run, and Sunday already lands within 7 days.'],
    brief: [['through the gate within 7 days.', 'through the gate within 3 days.']],
    checks: { speed: 'After shoppers shift, a new version is trained and through the gate within 3 days. I told Market Wednesday.' },
    judge(p, v) {
      if (!v.marks.speed?.ok || p.trigger !== 'weekly') return v;
      return { ...v, lane: 'late', marks: { ...v.marks, speed: { ok: false, why: 'The sale began on a Monday. The Sunday run came 6 days later.' } } };
    } },
  { id: 'export', by: 'quality', text: 'The shop\'s new export breaks a column about once a month. Mirae wants no version trained on rows that fail their checks.',
    dropTips: ['The data checks add $15. In this brief the gate alone keeps worse versions out.'],
    brief: [['The shop\'s export has changed without warning twice this year.', 'The shop\'s new export breaks a column about once a month.']],
    checks: { quality: 'At least 70 of 100 returns caught on the same held back orders, 30 of 100 flags real, no worse version shipped, and none trained on rows that fail their checks. Which rows made this one?' },
    judge(p, v) {
      if (!v.marks.quality?.ok || p.gate !== 'eval') return v;
      return { ...v, marks: { ...v.marks, quality: { ok: false, why: 'In March the export sent prices in cents. v12 trained on them, lost at the gate, and nobody knew why for a week.' } } };
    } },
];

// ---------- Kepler's systems for Market's returns model, one diagram per lane ----------

function cloud(done: string[], _launched: boolean): { title: string; sim: Sim }[] {
  const has = (id: string) => done.includes(id);
  const [l1, l2, l3, l4, l5, l6] = [1, 2, 3, 4, 5, 6].map(i => has(`pipeline-${i}`));
  const at = (ok: boolean): Tone | undefined => (ok ? 'good' : undefined);
  const on = (ok: boolean) => (ok ? 2 : 0);
  const idle = (ok: boolean): Tone => (ok ? 'good' : 'idle');
  const steps: Sim = {
    nodes: [
      n('pull', 'Pull orders', l1 ? (l2 ? 'cached when unchanged' : 'dated snapshot') : 'not built', at(l1), !l1),
      n('check', 'Validate data', l3 ? 'schema and ranges' : 'not built', at(l3), !l3),
      n('fs', 'Feature table', l4 ? 'one definition, Feature Store' : 'not built', at(l4), !l4),
      n('train', 'Train', l1 ? 'logistic regression, TRANSFORM' : 'not built', at(l1), !l1),
      n('gate', 'Gate on champion', l3 ? 'same held back orders' : 'not built', at(l3), !l3),
      n('score', 'Score', l1 ? 'every 15 minutes, and checkout' : 'not built', at(l1), !l1),
    ],
    edges: [
      e('pull', 'check', on(l1 && l3), idle(l1 && l3)),
      e('check', 'train', on(l1 && l3), idle(l1 && l3)),
      e('fs', 'train', on(l1 && l4), idle(l1 && l4), 'as of each order'),
      e('fs', 'score', on(l1 && l4), idle(l1 && l4), 'online'),
      e('train', 'gate', on(l1 && l3), idle(l1 && l3)),
      e('gate', 'score', on(l1 && l3), idle(l1 && l3), 'only if better'),
    ],
  };
  const release: Sim = {
    nodes: [
      n('git', 'Commit', 'twice a week'),
      n('cb', 'Cloud Build', l6 ? 'tests, then deploys' : 'not built', at(l6), !l6),
      n('ar', 'Artifact Registry', l6 || l2 ? 'images and templates' : 'not built', at(l6 || l2), !(l6 || l2)),
      n('drift', 'Drift trigger', l5 ? 'over 0.3 starts a run' : 'not built', at(l5), !l5),
      n('pipe', 'Returns pipeline', l1 ? 'Agent Platform Pipelines' : 'not built', at(l1), !l1),
    ],
    edges: [
      e('git', 'cb', on(l6), idle(l6), 'CI'),
      e('cb', 'ar', on(l6), idle(l6)),
      e('ar', 'pipe', on(l1 && l6), idle(l1 && l6), 'CD'),
      e('drift', 'pipe', on(l1 && l5), idle(l1 && l5), 'CT'),
    ],
  };
  return [{ title: 'Market returns pipeline', sim: steps }, { title: 'Kepler release path', sim: release }];
}

export const pipeline: Unit = {
  id: 'pipeline',
  number: 5,
  title: 'Pipelines',
  subtitle: 'pipelines and MLOps',
  section: 'Section 5',
  course: 'Professional Machine Learning Engineer',
  levels,
  launch,
  changes,
  launchLine: 'Mirae\'s question from week 10 has an answer. Build the pipeline that retrains the returns model and refuses to ship a worse one.',
  launchBy: 'quality',
  cloud,
};
