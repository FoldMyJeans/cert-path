import { usd, works } from '../engine/launch';
import type { ChangeOrder, LaunchEvent, Idea, LaunchSpec, Level, Mark, Picks, Sim, Tone, Unit, Verdict } from '../engine/types';
import { curve, e, grid, hist, n, only, sim, table, text, tile, tiles } from './kit';

// Unit 5 of the Machine Learning Engineer course: Pipelines. Weeks 10 to 11 at Kepler itself.
// The turn has happened: Market's returns model from unit 1 was wrong for 3 weeks and nobody was watching.
// Kepler rebuilds it (logistic regression with TRANSFORM, scored every 15 minutes) as a pipeline that retrains itself.
// Every wrong option in an attempt is the right answer somewhere in this unit; every claim names a row in facts-pipeline.ts.

// ---------- Shared numbers ----------
// Test set rows: the same 10,000 orders as unit 1, 400 of them returns. The champion catches 72 in 100 (288),
// and 31 in 100 flags are real (641 false positives). A return can arrive up to 30 days after the order.

const HELD = '10,000 test set orders, 400 of them returns';
/** Caught against false positives on the test set. caught is out of 400. */
const returns = (caught: number, alarms: number, title = HELD) => {
  const good = caught >= 280 && caught / (caught + alarms) >= 0.3;
  return grid(title, 'return', 'kept', [caught, 400 - caught, alarms, 9600 - alarms], [good ? 'good' : 'bad', good ? undefined : 'bad', undefined, undefined]);
};
const bill = (label: string, value: string, tone?: Tone, target?: string) => tiles(tile(label, value, tone, target));
/** A pipeline run log, one line per step. */
const run = (title: string, lines: [string, string, Tone?][], plain?: string) => text(title, lines.map(([k, v, tone]) => ({ k, v, tone })), plain);

// ---------- Level 1: what runs the steps ----------

const orchestrate: Idea = {
  id: 'orchestrate',
  idea: 'When the whole job is ML steps (pull, train, evaluate, score) and you need to know what made each model, run them as Agent Platform Pipelines, which records every input and output. Airflow suits an ML step inside a wider data schedule; Ray suits spreading Python code across many machines.',
  nearMiss: 'When the whole job is ML steps (pull, train, evaluate, score) and you need to know what made each model, run them as a DAG on Airflow, which records every input and output. Agent Platform Pipelines suits an ML step inside a wider data schedule; Ray suits spreading Python code across many machines.',
  nearMissWhy: 'Airflow runs steps on a schedule but does not keep the record of which data and code made each model; Agent Platform Pipelines does. This version swaps them.',
  runnerUp: 'A DAG on Managed Service for Apache Airflow',
  facts: ['E1', 'E2', 'E3', 'E4', 'E5', 'E28', 'E29', 'E30', 'E31', 'E32', 'E33'],
  part: 'The returns pipeline on Agent Platform Pipelines: pull, train, evaluate, score',
  attempt: {
    setup: 'In week 1 Mirae built the returns model by hand: pull orders, train, evaluate, and score new orders every 15 minutes. Nobody wrote down which orders or settings made it. A component is one step packed in its own container. You need the 4 steps to run each week, in order, with a record of what made each model.',
    ask: 'What should run the steps?',
    nudge: 'Look at what Kepler wants to be able to say later about each model, and ask which kind of tool is built to keep that record.',
    before: only([
      run('week 1, by hand', [['1 pull', 'a console query, saved nowhere'], ['2 train', 'CREATE MODEL, settings in a chat message'], ['3 evaluate', '72 caught in 100'], ['4 score', 'every 15 minutes']], 'Each line is one of the 4 steps Mirae ran by hand in week 1: pull the orders, train the model, evaluate it, and score new orders. CREATE MODEL is the BigQuery ML command that trains a model, and saved nowhere or in a chat message means nobody can later say exactly what was run.'),
      tiles(tile('Times retrained since', '0', 'bad'), tile('Weeks wrong before anyone saw', '3', 'bad'))]),
    options: [
      { id: 'airflow', label: 'Run the 4 steps as tasks in a DAG on Managed Service for Apache Airflow',
        consequence: 'The 4 tasks run each Sunday in order. Each logs that it ran; none records which orders, settings or score made returns v2. Kepler now keeps an Airflow environment for one 4 step job.',
        sim: only([run('airflow task log', [['pull', 'success'], ['train', 'success'], ['evaluate', 'success']]), bill('returns v2 traced to its orders', 'no', 'bad')]) },
      { id: 'kfp', label: 'Run the 4 steps as components in a pipeline on Agent Platform Pipelines',
        consequence: 'Sunday at 2:00 the pipeline runs serverlessly: pull, train, evaluate, score. Every setting, table and model lands in ML Metadata, so returns v2 traces back to its orders snapshot, its settings and its score.',
        sim: sim([n('pull', 'Pull', 'orders snapshot', 'good'), n('train', 'Train', 'logistic regression', 'good'), n('eval', 'Evaluate', '72 in 100', 'good'), n('score', 'Score', 'every 15 min', 'good')],
          [e('pull', 'train', 2, 'good'), e('train', 'eval', 2, 'good'), e('eval', 'score', 2, 'good')], undefined,
          [run('lineage of returns v2', [['data', 'market.orders_2026_11_29', 'good'], ['settings', 'learn_rate 0.1, TRANSFORM bands', 'good'], ['test set', '72 caught in 100', 'good']])]) },
      { id: 'ray', label: 'Run the 4 steps as Python tasks on a Ray cluster on Agent Platform (formerly Vertex AI)',
        consequence: 'Ray spreads Python over many machines, but these steps are SQL that BigQuery already runs. The cluster bills all week until someone deletes it, and nothing records what made the model.',
        sim: only([tiles(tile('Cluster billed', '168 hours a week', 'bad'), tile('Cluster busy', '41 minutes a week', 'warn'))]) },
    ],
    correct: 'kfp',
    runnerUp: 'airflow',
    why: 'The whole job is ML steps, and the ask is a record of what made each model. Agent Platform Pipelines runs them serverlessly and records every setting, table and model in ML Metadata, so lineage traces a model to its data. Airflow is the right home when the ML step is one task in a wider data schedule; here it is the whole job.',
  },
  incidents: [
    { id: 'orch-airflow', from: 'ops', report: 'Tycho Freight already runs 38 nightly data tasks on Airflow, across Cloud Storage, Spark and BigQuery. Task 39 retrains the late parcel model. You need the retrain to start only after all 38 loads have finished.', plain: 'An on call report from Freight, our delivery service, says it already runs 38 data tasks every night on a scheduler called Airflow, and task 39 retrains the late parcel model, which predicts which parcels will arrive late. A DAG is the list of tasks and the order they run in, and task 39 has to start after the 38 loads before it have finished.',
      ask: 'Where should the retrain run?',
      nudge: 'Count how many other tasks Freight already schedules each night, and what task 39 has to wait for.',
      before: only([run('freight-nightly DAG', [['tasks 1 to 38', 'loads, Spark joins, BigQuery merges'], ['task 39', 'retrain late parcels, after 38']])]),
      options: [
        { id: 'kfp', label: 'Move the retrain to an Agent Platform Pipelines schedule that starts after the load window', consequence: '2 schedulers that know nothing of each other. Some nights the retrain starts before the loads end, on half a day of parcels.', sim: only([bill('Nights trained on half the parcels', '4 of 30', 'bad')]) },
        { id: 'airflow', label: 'Leave the retrain as task 39 in the existing Airflow DAG', consequence: 'It starts only when the 38 loads succeed, on the schedule the data team already watches.', sim: only([run('freight-nightly', [['tasks 1 to 38', 'success', 'good'], ['task 39', 'retrain started 03:12', 'good']])]) },
        { id: 'ray', label: 'Move the retrain to a Ray cluster on Agent Platform, started after the load window', consequence: 'Fast Python for a job that waits on loads, not compute. On its own clock it starts before the loads end on 4 of 30 nights.', sim: only([bill('Nights trained on half the parcels', '4 of 30', 'bad')]) },
      ],
      correct: 'airflow', why: 'Pipelines is the usual home for ML steps. Here the retrain is one task in a wider data schedule across many services, and Airflow already runs it after its inputs land.' },
    { id: 'orch-ray', from: 'speed', report: 'Tycho Play\'s team wrote Ray code in Python that simulates 2 million player sessions. On one laptop it takes 30 hours. You need results by Thursday with as few code changes as possible.', plain: 'Tobi, the product engineer, told Play, our games studio, it would have results by Thursday, but a simulation of 2 million player sessions takes 30 hours on one laptop. Ray is a tool that spreads Python work across many machines at once, and the risk here is a promise Tobi cannot keep with the setup as it is.',
      ask: 'Where should the simulation run?',
      nudge: 'Compare the 30 hours on one laptop with the Thursday deadline, and think about which kind of tool spreads one job across many machines.',
      before: only([tiles(tile('Sessions', '2 million'), tile('On one laptop', '30 hours', 'bad', 'by Thursday'))]),
      options: [
        { id: 'kfp', label: 'Run the simulation as a component in an Agent Platform pipeline', consequence: 'A component runs on one machine unless the Ray code is rewritten into many steps: 2 weeks of rewriting.', sim: only([bill('Days to rewrite', '10', 'bad')]) },
        { id: 'airflow', label: 'Run the simulation as a task on Managed Service for Apache Airflow, on a large worker', consequence: 'One task on one worker, however large: still about 30 hours, and the Airflow environment bills all week.', sim: only([bill('Run time', '30 hours', 'bad')]) },
        { id: 'ray', label: 'Submit the Ray code to a Ray cluster on Agent Platform', consequence: '64 machines, few code changes, done in 40 minutes. Delete the cluster after, or it keeps billing.', sim: only([tiles(tile('Run time', '40 minutes', 'good'), tile('Code changed', '6 lines', 'good'))]) },
      ],
      correct: 'ray', why: 'Ray scales Python across machines, and Ray on Agent Platform runs existing Ray code with few changes. It bills while the cluster exists, so delete it after.' },
    { id: 'orch-lineage', from: 'risk', report: 'Tycho Bank\'s regulator asks which rows and which code made fraud v4. The notebook that trained it has been edited 60 times since. You need to answer the same question for v5 and every version after it.', plain: 'Yara, the model risk lead, has a regulator asking Bank which rows and which code made its fraud model, version 4. The notebook that trained it has been edited 60 times since, so nobody can say what it looked like then, and the regulator will ask the same of version 5.',
      ask: 'What should you do?',
      nudge: 'Look at the 2 things the regulator asked about, the rows and the code, and ask which of them each choice would record.',
      before: only([tiles(tile('Notebook edits since v4', '60', 'warn'), tile('Rows behind v4', 'unknown', 'bad'))]),
      options: [
        { id: 'git', label: 'Commit the notebook to a Git repository and tag the commit for each version', consequence: 'The code behind v5 is now findable by its tag. Which rows it read, and with which settings, is recorded nowhere.', sim: only([tiles(tile('Code behind v5', 'commit 4f1c', 'good'), tile('Rows behind v5', 'unknown', 'bad'))]) },
        { id: 'kfp', label: 'Train every version through Agent Platform Pipelines', consequence: 'Each run records its data, parameters and model in ML Metadata. The lineage graph names v5\'s table and code.', sim: only([run('lineage of fraud v5', [['data', 'bank.swipes_2026_q3', 'good'], ['code', 'train component, commit 4f1c', 'good']])]) },
        { id: 'airflow', label: 'Run the notebook as an Airflow task, which logs every run', consequence: 'Airflow logs that the task ran, and when. Which rows and settings it read are still recorded nowhere.', sim: only([bill('Rows behind v5', 'unknown', 'bad')]) },
      ],
      correct: 'kfp', why: 'A pipeline run records every setting, table and model it uses or makes, so lineage answers which data and code made a model.' },
    { id: 'orch-tfx', from: 'quality', report: 'Tycho Care trains a TensorFlow model on 6 TB of clinic notes. You want to move the model into a pipeline while writing as few steps by hand as possible.', plain: 'Mirae, the research scientist, is moving a model for Care, our clinics, into a pipeline and has to choose what to write the pipeline steps in. TensorFlow is a library for building models, an SDK is a kit of ready made code for building something, and 6 TB means 6 terabytes, a very large amount of text.',
      ask: 'What should you do?',
      nudge: 'Look at which library the model uses and how large the data is, then ask which kit was made for that case.',
      before: only([tiles(tile('Framework', 'TensorFlow'), tile('Data', '6 TB of text'))]),
      options: [
        { id: 'tfx', label: 'Build it with TFX on Agent Platform Pipelines', consequence: 'Its standard components validate, transform and train TensorFlow at terabyte scale, and the pipeline runs on Agent Platform Pipelines.', sim: only([bill('Steps written by hand', '1 of 6', 'good')]) },
        { id: 'kfp', label: 'Build it with the Kubeflow Pipelines SDK on Agent Platform Pipelines', consequence: 'It works. Mirae writes the steps TFX already has for this case.', sim: only([bill('Steps written by hand', '6 of 6', 'warn')]) },
        { id: 'ray', label: 'Build it on Ray on Agent Platform, which spreads the 6 TB across machines', consequence: 'Python spread over machines, with no pipeline steps: 0 of 6 steps prebuilt and no run records.', sim: only([bill('Runs recorded', 'none', 'bad')]) },
      ],
      correct: 'tfx', why: 'Google recommends TFX for TensorFlow pipelines over terabytes of structured or text data, and the Kubeflow Pipelines SDK for other cases. Both run on Agent Platform Pipelines.' },
    { id: 'orch-cluster', from: 'cost', report: 'Kepler\'s weekly returns retrain runs on a Ray cluster. The work takes 40 minutes, but the cluster billed 168 hours last week, $1,900. You need to pay only for the minutes the retrain runs.', plain: 'Oskar, the finance partner, saw that Kepler\'s Ray cluster, a group of machines rented together for Python work, was billed for 168 hours last week, which is every hour of the week, for a job that works 40 minutes. That came to $1,900, and he wants to know where the weekly retrain should run instead.',
      ask: 'Where should the weekly retrain run?',
      nudge: 'Compare the hours the work takes with the hours the bill covers.',
      before: only([tiles(tile('Work', '40 minutes a week'), tile('Billed', '168 hours', 'bad'))]),
      options: [
        { id: 'ray', label: 'Set the Ray cluster to scale down to its smallest size between runs', consequence: 'Cheaper hours, and the cluster still bills all 168 of them until it is deleted.', sim: only([bill('Billed', '168 hours', 'bad')]) },
        { id: 'airflow', label: 'Run it as a weekly DAG on Managed Service for Apache Airflow', consequence: 'An environment that runs 168 hours a week for one 40 minute job.', sim: only([bill('Running', 'all week', 'warn')]) },
        { id: 'kfp', label: 'Run it as a weekly Agent Platform pipeline', consequence: 'Serverless: the run bills for the 40 minutes its steps use.', sim: only([bill('Billed', '40 minutes', 'good')]) },
      ],
      correct: 'kfp', why: 'Pipelines runs serverlessly, per run. A Ray cluster bills from creation until it is deleted, which suits big Python work, not a short weekly SQL job.' },
    { id: 'orch-exam-bank', exam: true, from: 'risk', report: 'Tycho Bank retrains its card fraud model on the first of each month. Today a data scientist runs a notebook by hand: a BigQuery pull of the month\'s swipes, an XGBoost training job on Agent Platform, an evaluation on the test set, and an upload to Model Registry. The platform team has 2 engineers. The data scientists write Python and know Docker well. You need each model version to trace back to the rows, code and settings that made it, with nothing billed between monthly runs.', plain: 'Bank\'s model risk policy says each model version must trace back to the rows, code and settings that made it, and the platform team will not pay for anything running between the monthly runs. A notebook is a document where a person runs code step by step, and Model Registry is the catalog where trained model versions are stored.',
      ask: 'What should you do?',
      nudge: 'Check each choice against the policy rule about tracing versions and the rule about billing between runs.',
      before: only([text('model risk policy, section 4', [{ k: '4.1', v: 'Each model version traces to the rows, code and settings that made it' }, { k: '4.2', v: 'Evidence is kept for 7 years' }]), tiles(tile('Runs a year', '12'), tile('Hours of work a run', '3'), tile('Billed between runs', 'nothing', undefined, 'platform team'))]),
      options: [
        { id: 'kfp', label: 'Run the 4 steps as an Agent Platform pipeline on a monthly schedule', consequence: 'Each run is serverless and bills only while its steps run. ML Metadata records the swipes snapshot, the step images and the settings, and the lineage graph traces each version back.', sim: only([run('lineage of fraud v14', [['data', 'bank.swipes_2026_11', 'good'], ['code', 'train image, commit 7a2d', 'good'], ['settings', 'max_depth 6, 400 trees', 'good']])]) },
        { id: 'airflow', label: 'Run a monthly DAG on Managed Service for Apache Airflow with the 4 steps as tasks', consequence: 'The tasks run in order on the 1st. The environment runs every hour of the month for one 3 hour job, which the platform team asked not to pay for.', sim: only([bill('Environment running', '720 hours a month', 'bad', 'nothing between runs')]) },
        { id: 'colab', label: 'Schedule the notebook to run monthly in Colab Enterprise', consequence: 'It runs on the 1st and saves the executed notebook to Cloud Storage. Nothing ties a version to the rows or settings it used, so the rule that each version traces to its rows fails.', sim: only([bill('Versions traced to their rows', '0 of 12', 'bad')]) },
        { id: 'job', label: 'Use Cloud Scheduler to start one custom training job a month for all 4 steps', consequence: 'It runs on the 1st and bills only while it runs. The job keeps its logs and its model file, and nothing records which rows and settings made each version, so the rule that each version traces to its rows fails.', sim: only([bill('Versions traced to their rows', '0 of 12', 'bad')]) },
      ],
      correct: 'kfp', why: 'The whole job is ML steps, the policy needs lineage, and nothing may bill between runs. Agent Platform Pipelines is serverless and records every table and model in ML Metadata. A scheduled notebook and one big custom job both run on time but record no lineage, and an Airflow environment keeps running all month. Python and Docker skills fit any of them.' },
    { id: 'orch-exam-freight', exam: true, from: 'job', report: 'Tycho Freight runs a nightly DAG of 45 tasks on Managed Service for Apache Airflow. Depot files land in Cloud Storage, Spark jobs clean them, and BigQuery merges finish at a different hour, in a different order, each night. The training code is a TensorFlow script that runs for 20 minutes. You need the late parcel model retrained every night on the whole day of parcels, without adding a service that runs around the clock.', plain: 'Freight\'s analysts want the late parcel model retrained each night, but only on a whole day of parcels, and the table shows the last merge, the step that combines tables, finishing anywhere from 01:20 to 03:55 depending on the night. Cloud Storage is where the depot files are kept, and Spark is a tool for cleaning large amounts of data.',
      ask: 'Which approach meets these requirements?',
      nudge: 'Look at the table: the last merge finishes at a different hour each night, so ask what must be true before training starts.',
      before: only([table('freight-nightly, last 5 nights', ['night', 'last merge finished'], [['Mon', '01:48'], ['Tue', '03:55'], ['Wed', '02:10'], ['Thu', '01:20'], ['Fri', '03:40']], { cellTones: { '1,1': 'warn', '4,1': 'warn' } })]),
      options: [
        { id: 'airflow', label: 'Add the training as the last task in the existing DAG', consequence: 'It starts at 01:48 1 night and 03:55 the next, always after the last merge, in the environment the data team already runs and watches.', sim: only([run('freight-nightly', [['tasks 1 to 45', 'success', 'good'], ['task 46', 'retrain started 03:56', 'good']])]) },
        { id: 'kfp', label: 'Run the training as an Agent Platform pipeline on a nightly 2:30 am schedule', consequence: '2 clocks that know nothing of each other. On Tuesday and Friday it trains before the merges end, on part of a day.', sim: only([bill('Nights trained on part of a day', '2 of 5', 'bad')]) },
        { id: 'ray', label: 'Run a Ray cluster on Agent Platform that polls BigQuery and trains after the merges', consequence: 'It waits for the merges, and the cluster bills around the clock for 20 minutes of work a night.', sim: only([bill('Cluster billed', '24 hours a day', 'bad')]) },
        { id: 'eventarc', label: 'Use an Eventarc trigger on BigQuery job audit logs to start training', consequence: 'Nothing runs between nights, and the trigger fires on the first merge job that finishes, with hours of merges still to come. Each night it trains on part of a day.', sim: only([bill('Nights trained on part of a day', '5 of 5', 'bad')]) },
      ],
      correct: 'airflow', why: 'The retrain depends on the end of a wider data schedule, and that schedule already lives in an Airflow DAG. A task at its end starts training only when the inputs are complete, with nothing new running. A separate schedule or a trigger on one merge job can fire before the day is whole, and a polling Ray cluster bills all day. TensorFlow does not decide where the step is started.' },
    { id: 'orch-x-notify', exam: true, from: 'ops', report: 'Tycho Care\'s readmission pipeline runs every Sunday at 1 am on Agent Platform Pipelines: pull, validate, train, evaluate, deploy. 3 Sundays this quarter the train step failed, and nobody knew until Monday\'s clinic reports came from the old model. Care allows no new service that runs all week. You need the 2 people on call emailed by Sunday morning when a run ends, whether it passed or failed.', plain: 'Mirae wants the 2 people on call at Care to be emailed by Sunday morning whenever the weekly readmission pipeline ends, because 3 failed Sundays this quarter went unseen until Monday, when clinic reports were built from the old model. Readmission means a patient coming back to hospital soon after leaving, and train failed in the log means the step that builds the model stopped with an error.',
      ask: 'What should you add?',
      nudge: 'Think about what happens to the steps that come after a step that fails, and when the email has to go out.',
      before: only([run('readmission, last 3 failures', [['Jan 12', 'train failed 02:14, seen Mon 09:30', 'bad'], ['Feb 2', 'train failed 01:58, seen Mon 10:05', 'bad'], ['Mar 9', 'train failed 02:40, seen Mon 09:12', 'bad']])]),
      options: [
        { id: 'exit', label: 'Add an email notification task to the pipeline\'s exit handler', consequence: 'The task runs when the pipeline exits, after success or failure. On the next failure both people have the email at 02:41.', sim: only([run('readmission, next failure', [['train', 'failed 02:40', 'bad'], ['exit handler', 'email sent 02:41', 'good']])]) },
        { id: 'last', label: 'Add an email step after the deploy step', consequence: 'It runs on good Sundays only. When train fails, the steps after it never start, and the email never goes.', sim: only([run('readmission, next failure', [['train', 'failed 02:40', 'bad'], ['email step', 'never started', 'bad']])]) },
        { id: 'airflow', label: 'Add a Managed Service for Apache Airflow DAG that checks the run\'s status hourly', consequence: 'It sees the failure, and the environment bills every hour of the week to watch one Sunday run. The rule fails.', sim: only([bill('Service billed', '168 hours a week', 'bad', 'none new')]) },
        { id: 'monday', label: 'Add a Cloud Scheduler job that checks the last run every Monday at 8 am', consequence: 'It finds the failure 30 hours later, as clinics open. The Sunday morning rule fails.', sim: only([bill('Failure seen', 'Monday 08:00', 'bad', 'Sunday morning')]) },
      ],
      correct: 'exit', why: 'A pipeline\'s exit handler runs its exit task when the pipeline ends, whatever happened, and Google\'s email notification component sends the final status to up to 3 addresses. A step at the end runs only when every step before it succeeded. A watcher that runs all week is a new service, and a Monday check is too late.' },
    { id: 'orch-x-retry', exam: true, from: 'ops', report: 'Tycho Bank\'s weekly churn pipeline has a step that pulls exchange rates from a partner\'s service before training. About 1 call in 30, the partner answers with an error for a minute or so, then works again. When that happens the step fails, the whole run stops, and Kepler starts it again by hand on Monday, a day late. Every other step works. You need runs to finish on their own, with no change on the partner\'s side.', plain: 'Bank\'s weekly churn pipeline, which predicts which customers will leave, calls a partner\'s exchange rate service, and about 1 call in 30 gets an error for a minute, which has stopped 4 of 13 runs this quarter until someone restarted them by hand a day late. Bank wants runs to finish on their own and cannot change anything on the partner\'s side.',
      ask: 'What should you change?',
      nudge: 'Look at how long the partner error lasts compared with how quickly the step gives up.',
      before: only([tiles(tile('Runs this quarter', '13'), tile('Stopped at the rates step', '4', 'bad', '0'), tile('Partner error lasts', 'about 1 minute'))]),
      options: [
        { id: 'retry', label: 'Set retries on the rates step, with a growing wait', consequence: 'When the partner errors, the step waits, tries again, and gets the rates on the second try. The run goes on.', sim: only([tiles(tile('Runs stopped at the rates step', '0', 'good', '0'))]) },
        { id: 'cache', label: 'Turn execution caching off for the rates step so it always runs fresh', consequence: 'It always runs fresh, and still fails the same way when the partner errors.', sim: only([tiles(tile('Runs stopped at the rates step', '4', 'bad', '0'))]) },
        { id: 'bigger', label: 'Give the rates step a machine with more memory and CPU', consequence: 'The step is waiting on the partner, not working. It fails as often as before.', sim: only([tiles(tile('Runs stopped at the rates step', '4', 'bad', '0'))]) },
        { id: 'rerun', label: 'Add a second schedule that starts the whole pipeline again every Monday at 6 am', consequence: 'Failed runs still finish a day late, and on good weeks the model is trained twice.', sim: only([bill('Failed weeks finished', 'Monday', 'bad', 'Sunday')]) },
      ],
      correct: 'retry', why: 'A pipeline task can be set to retry when it fails, with a number of attempts and a wait that grows between them. A short error on the partner\'s side then costs a pause, not a run. Caching and a bigger machine do not touch the cause, and a second schedule repeats the whole run a day later.' },
  ],
  clue: {
    question: 'What are we deciding? Which tool runs the returns retrain and keeps its record.',
    scenario: 'Kepler\'s returns retrain is [[steps]]. Mirae wants [[trace]]. Market\'s data team [[airflow]] for its own loads. The model is [[logreg]].',
    phrases: [
      { id: 'steps', text: '4 ML steps: pull, train, evaluate, score', owner: 'job', why: 'The whole job is a chain of ML steps, not one task in a wider data schedule.' },
      { id: 'trace', text: 'each model traced back to the orders that made it (this week\'s model to the exact orders it learned from)', owner: 'risk', alt: 'quality', why: 'An audit needs each model traced to its data. Pipelines records every table and model it makes, and lineage follows them back.' },
      { id: 'airflow', text: 'runs Airflow (a scheduler that starts data jobs each night)', owner: null, either: true, why: 'Read as background, it is another team\'s scheduler for its own loads, and the retrain is not a task inside that schedule. Read as a pointer, a team that already runs Airflow could host the retrain there, so it is fair to count it either way.' },
      { id: 'logreg', text: 'a logistic regression (a model that gives each order a return chance) in BigQuery ML', owner: null, why: 'Pipeline steps can run BigQuery ML, whatever the model type, so it does not change where the retrain runs.' },
    ],
    verdict: 'Agent Platform Pipelines: the steps as components, every run recorded with its lineage.',
  },
  practice: {
    question: 'What are we deciding? Which tool runs the no show retrain and keeps its record.',
    scenario: 'Tycho Care, the clinics, retrains its no show model every month. The job is [[chain]]. Care\'s auditors [[audit]]. The model is [[tree]], and Care\'s finance team [[cron]].',
    phrases: [
      { id: 'chain', text: 'only ML steps: pull visits, train, evaluate, deploy', owner: 'job', why: 'The whole job is a chain of ML steps, not one task inside a wider data schedule.' },
      { id: 'audit', text: 'must see which visits made each model', owner: 'risk', alt: 'quality', why: 'An audit needs each model traced to its data. Pipelines records every input and output, so lineage follows it back.' },
      { id: 'tree', text: 'a boosted tree model in BigQuery ML', owner: null, why: 'Pipeline steps can run BigQuery ML whatever the model type, so this does not change where the retrain runs.' },
      { id: 'cron', text: 'runs its reports on Airflow', owner: null, either: true, why: 'Read as background, it is another team\'s scheduler, and the retrain is not a task inside it. Read as a pointer, a team that already runs Airflow could host the retrain, so it is fair to count it either way.' },
    ],
    verdict: 'Agent Platform Pipelines: the steps as components, each run recorded with its lineage.',
  },
};

// ---------- Level 2: steps that need not run again ----------

const RUNS = ['run', 'pull time', 'train time', 'evaluate time', 'cost'];
const pipelineCache: Idea = {
  id: 'pipeline-cache',
  idea: 'With execution caching on, a step whose inputs and settings match an earlier run reuses that run\'s outputs instead of running again. Keep it on for steps that give the same answer to the same inputs, and off for a step that reads something that changes (today\'s orders). Reuse templates and prebuilt components instead of writing steps again.',
  nearMiss: 'With execution caching on, a step whose name matches an earlier run reuses that run\'s outputs instead of running again. Keep it on for steps that give the same answer to the same inputs, and off for a step that reads something that changes (today\'s orders). Reuse templates and prebuilt components instead of writing steps again.',
  nearMissWhy: 'Caching checks a step\'s inputs and settings, not its name. Matching on the name alone would reuse old outputs after the data changed.',
  runnerUp: 'Keep caching off so every step is always fresh',
  facts: ['E6', 'E7', 'E8', 'E9', 'E10', 'E33', 'E35'],
  part: 'Execution caching on the returns pipeline; the pull reads a dated snapshot',
  attempt: {
    setup: 'The returns pipeline pulls 2 years of orders (40 minutes, $18 of a $21 run), then trains, evaluates and scores. The pull reads a dated snapshot. Mirae edits only evaluate and ran it 11 times yesterday, each with enable_caching=False.',
    ask: 'What do you change?',
    nudge: 'Look at the tile showing how many of the 11 runs changed the pull input, and ask what the pull gains by running again.',
    before: only([
      table('yesterday\'s runs', RUNS, [['1', '40 min', '6 min', '2 min', '$21'], ['2', '40 min', '6 min', '2 min', '$21'], ['11', '40 min', '6 min', '2 min', '$21']], { note: 'Runs 3 to 10 look the same.', plain: 'Each row is one run of the pipeline yesterday, and the columns show how long each step took and what the run cost. The pull step reads 2 years of orders, train builds the model, and evaluate scores it on the test set.' }),
      tiles(tile('Spent yesterday', '$231', 'bad'), tile('Runs where the pull\'s input changed', '0 of 11'))]),
    options: [
      { id: 'nocache', label: 'Keep enable_caching=False, so every step reads and runs fresh each time',
        consequence: 'Fresh, and the same 40 minutes on the same snapshot each time. Today\'s 10 edits cost $210 and most of the day.',
        sim: only([bill('Spent today', '$210', 'bad')]) },
      { id: 'template', label: 'Rebuild the pipeline from a Template Gallery template with tuned steps',
        consequence: 'A Google template for tabular training, with its own steps. Mirae ports her evaluate step into it. The steps were never the problem.',
        sim: only([bill('Days lost porting', '2', 'warn')]) },
      { id: 'cache', label: 'Remove enable_caching=False, so steps with the same inputs reuse outputs',
        consequence: 'Run 12: pull and train find an earlier execution with the same inputs and spec in ML Metadata and reuse its outputs. Only evaluate runs: 2 minutes, $2.',
        sim: only([table('run 12', RUNS, [['12', 'cached', 'cached', '2 min', '$2']], { cellTones: { '0,1': 'good', '0,2': 'good', '0,4': 'good' } })]) },
    ],
    play: { kind: 'sort', prompt: 'A step is skipped when its inputs and code match an earlier run. Sort each step: reuse or run again?', buckets: ['Reuse the last output', 'Run again'], wrong: 'nocache', items: [
      { id: 'pull', text: 'Pull 2 years of orders from the dated snapshot orders_2026_11_29', bucket: 'Reuse the last output' },
      { id: 'train', text: 'Train on those same rows with the same settings', bucket: 'Reuse the last output' },
      { id: 'eval', text: 'Evaluate, with the code Mirae just edited', bucket: 'Run again' },
      { id: 'live', text: 'In another pipeline: pull this morning\'s orders from the live orders table, same query as yesterday', bucket: 'Run again' },
    ] },
    correct: 'cache',
    runnerUp: 'nocache',
    why: 'A cached step is skipped when its inputs, output definition and component spec match an earlier execution. The pull reads a dated snapshot, so the same inputs give the same rows and reuse is safe. Caching off is right only for a step whose same inputs can give a different answer.',
  },
  incidents: [
    { id: 'cache-stale', from: 'ops', report: 'On Sunday the returns pipeline\'s pull step was cached and took 0 seconds. Its query is SELECT * FROM market.orders, the same text every week. Model v5 trained on last week\'s orders. You need each Sunday run to train on that week\'s new orders.', plain: 'An on call alert shows that Sunday\'s returns run finished its pull in 0 seconds because the step reused last week\'s saved result, so model v5 learned from last week\'s orders and none of the 280,000 new ones. The query SELECT * FROM market.orders asks for every row in the orders table, and its text is the same every Sunday even though the rows in the table change.',
      ask: 'What should you change?',
      nudge: 'Notice that the query text is the same every Sunday while the table behind it changes, then ask what the step wrongly believes stayed the same.',
      before: only([run('returns-weekly, Sunday', [['pull', 'cached from last Sunday', 'warn'], ['train', 'cached', 'warn'], ['new orders in training', '0 of 280,000', 'bad']])]),
      options: [
        { id: 'cache', label: 'Leave caching on, since a cached step reruns when its table gets new rows', consequence: 'Caching compares the query text and settings, not the rows behind them. The pull is skipped again, and next Sunday too.', sim: only([bill('New orders in training', '0', 'bad')]) },
        { id: 'nocache', label: 'Turn caching off for the pull step only', consequence: 'The pull reads the live table every run, and the steps after it rerun because its output changed.', sim: only([bill('New orders in training', '280,000', 'good')]) },
        { id: 'template', label: 'Give each Sunday run a new run name, so the cache does not match', consequence: 'Caching ignores the run name. The pull matches last week again: 0 new orders next Sunday.', sim: only([bill('New orders in training', '0', 'bad')]) },
      ],
      correct: 'nocache', why: 'Caching is usually right. This pull runs the same query text on a table that changes, so the same inputs give new rows. Turn caching off for that step, or pass the date in as an input.' },
    { id: 'cache-gallery', from: 'speed', report: 'Tycho Freight has never written a pipeline. It needs a standard tabular training pipeline on its parcels table: train, evaluate, deploy. You need the pipeline running by Friday while writing as little code as possible.', plain: 'Tobi told Freight, our delivery service, that a standard tabular training pipeline would be running on its parcels table by Friday: train, evaluate, deploy. Tabular means data laid out in rows and columns, and Freight has not written a pipeline before.',
      ask: 'Where should Freight start?',
      nudge: 'Look at the Friday deadline and the 0 pipelines written so far, and ask who may already have written a standard job like this one.',
      before: only([tiles(tile('Pipelines Freight has written', '0'), tile('Due', 'Friday'))]),
      options: [
        { id: 'kfp', label: 'Write the 3 steps with the Kubeflow Pipelines SDK', consequence: 'Flexible, and the team learns the SDK first: ready in 10 days, for steps Google already ships.', sim: only([bill('Days', '10', 'bad', 'by Friday')]) },
        { id: 'template', label: 'Start from a Google template in the Template Gallery', consequence: 'A Google authored tabular pipeline runs on Freight\'s table on Wednesday.', sim: only([bill('Days', '2', 'good', 'by Friday')]) },
        { id: 'component', label: 'Wire up the steps from prebuilt components', consequence: 'Good parts, and still a pipeline to design.', sim: only([bill('Days', '6', 'warn', 'by Friday')]) },
      ],
      correct: 'template', why: 'The Template Gallery holds Google authored pipelines that create runs as they are. Nothing to write for a standard job.' },
    { id: 'cache-share', from: 'job', report: 'Tycho Bank\'s team wants to run Kepler\'s pipeline for its churn model. Kepler ships about 3 fixes a month. You need Bank to stay on a version it has tested and move to Kepler\'s fixes when it chooses.', plain: 'The team was asked to let Bank\'s team run Kepler\'s pipeline for their churn model, which predicts which customers will leave. Pinned to a version means they keep using the 1 version they tested until they choose to change, and with 2 teams using it and about 3 Kepler fixes a month, the pipeline keeps changing.',
      ask: 'How should you share the pipeline?',
      nudge: 'Think about what Bank needs to hold steady while Kepler keeps changing the pipeline 3 times a month.',
      before: only([tiles(tile('Teams using it', '2'), tile('Kepler fixes a month', '3'))]),
      options: [
        { id: 'copy', label: 'Keep the compiled YAML in a Cloud Storage bucket that Bank reads', consequence: 'One file, overwritten by each fix. Bank cannot stay on the version it tested, or tell which one it ran last week.', sim: only([bill('Versions Bank can pin', '0', 'bad')]) },
        { id: 'template', label: 'Point Bank\'s team at the Template Gallery to find it', consequence: 'The gallery holds Google\'s templates, not Kepler\'s.', sim: only([bill('Kepler pipeline found', 'no', 'bad')]) },
        { id: 'publish', label: 'Publish a template in Artifact Registry, tagged v1 and latest', consequence: 'Bank runs latest. Kepler\'s fixes arrive as v2, v3. Access is a grant on the repository.', sim: only([table('kepler-templates', ['template', 'tags'], [['returns-pipeline', 'v3, latest']], { rowTones: ['good'] })]) },
      ],
      correct: 'publish', why: 'A pipeline template published to Artifact Registry has versions and tags, and anyone granted the repository can reuse it.' },
    { id: 'cache-gcpc', from: 'cost', report: 'Tycho Play wrote 300 lines in its pipeline to launch a training job, upload the model and deploy it. 2 engineers maintain the code, about $1,800 a month of their time. You want to cut the $1,800 of upkeep with the least code to own.', plain: 'Oskar, the finance partner, flagged that Play wrote 300 lines of code to launch a training job, upload the model and deploy it, and 2 engineers maintain it. That costs about $1,800 a month of their time, and deploy means putting a model where it can answer live requests.',
      ask: 'What should replace the 300 lines?',
      nudge: 'Look at what the 300 lines do, and how much of their upkeep Play pays for.',
      before: only([bill('Upkeep', '$1,800 a month of time', 'warn')]),
      options: [
        { id: 'component', label: 'Use Google\'s prebuilt pipeline components', consequence: '3 prebuilt steps replace 300 lines. Nobody maintains them at Play.', sim: only([bill('Upkeep', '$0', 'good')]) },
        { id: 'scratch', label: 'Move the 300 lines into a shared library that both engineers import', consequence: 'Tidier, and still 300 lines of Play\'s own that duplicate Google\'s steps.', sim: only([bill('Upkeep', '$2,100 a month', 'bad')]) },
        { id: 'custom', label: 'Wrap the 300 lines as one custom Python component', consequence: 'A neater 300 lines, still Play\'s to maintain: $1,800 a month of time.', sim: only([bill('Upkeep', '$1,800 a month', 'bad')]) },
      ],
      correct: 'component', why: 'Google Cloud Pipeline Components are prebuilt steps for custom training, AutoML, model upload, endpoints and deployment. Use them before writing your own.' },
    { id: 'cache-param', from: 'quality', report: 'Mirae changed the learning rate from 0.1 to 0.05 and reran the returns pipeline. The run took 9 minutes: the pull step was cached and the train step ran fresh. You want a correct model without paying for a step that need not run again.', plain: 'Mirae lowered the learning rate, the setting for how big a step the model takes while it learns, from 0.1 to 0.05. The run took only 9 minutes because the pull step reused a saved result and just the train step ran again, and she is not sure that reusing the pull is safe.',
      ask: 'What should you do?',
      nudge: 'Ask which step the learning rate feeds, and whether the pull sees any change.',
      before: only([table('run 14', RUNS, [['14', 'cached', '6 min', '2 min', '$4']])]),
      options: [
        { id: 'nocache', label: 'Rerun with caching off, since the cached pull came from the old run', consequence: 'Same model, 40 more minutes, $18 more.', sim: only([bill('Extra cost', '$18', 'bad')]) },
        { id: 'cache', label: 'Use the model from this run as it is', consequence: 'The learning rate is an input to train, not to pull. Caching did its job.', sim: only([bill('Extra cost', '$0', 'good')]) },
        { id: 'nocache-pull', label: 'Rerun with caching off for the pull step, so train gets matching rows', consequence: 'The pull reruns on the same dated snapshot: the same rows, 40 more minutes, $18 more.', sim: only([bill('Extra cost', '$18', 'bad')]) },
      ],
      correct: 'cache', why: 'A step reruns when its own inputs change. The learning rate feeds train, so pull reused its cached snapshot and train ran fresh.' },
    { id: 'cache-exam-care', exam: true, from: 'cost', report: 'Tycho Care\'s readmission pipeline has 5 steps: pull a dated snapshot of clinic records, build features from that snapshot (3 hours), fetch the list of withdrawn drugs from a supplier\'s API, train, and evaluate. A data scientist tuning the train step runs the pipeline 8 times a day with enable_caching=False. Each run uses 1 GPU. You need to cut compute while every model still uses the withdrawn drug list as it stands on the day it trains.', plain: 'Oskar notes that a data scientist reruns Care\'s 5 step readmission pipeline 8 times a day with caching off, using 32 hours of compute a day. Care\'s safety lead needs the list of withdrawn drugs, medicines taken off the market, to be the current one every time a model trains. A feature is an input the model learns from.',
      ask: 'What should you do?',
      nudge: 'Look at which steps give the same output every day and which one does not, and match each to how often it should run.',
      before: only([table('the 5 steps over the last 3 days', ['step', 'minutes', 'output changed since yesterday'], [['pull snapshot', 25, 'no'], ['build features', 180, 'no'], ['fetch withdrawn drug list', 1, 'yes, 2 of 3 days'], ['train', 30, 'yes, being edited'], ['evaluate', 5, 'yes']], { cellTones: { '2,2': 'warn' } }), bill('Compute a day', '32 hours', 'bad')]),
      options: [
        { id: 'cachestep', label: 'Turn caching on for the run and off for the withdrawn drug list step', consequence: 'With set_caching_options(False) on that one step, pull and features come back from the cache in seconds, the withdrawn drug list is fetched fresh each run, and train reruns because its input changed. A run takes about 36 minutes.', sim: only([table('next run', ['step', 'minutes'], [['pull snapshot', 'cached'], ['build features', 'cached'], ['fetch withdrawn drug list', 1], ['train', 30], ['evaluate', 5]], { rowTones: ['good', 'good', 'good', null, null] })]) },
        { id: 'cache', label: 'Turn execution caching on for every step in the run', consequence: 'Fast, and the drug list step\'s inputs never change, so its first output is reused forever: Thursday\'s model trains on Monday\'s withdrawn drug list.', sim: only([bill('Drug list in training', 'Monday\'s', 'bad', 'today\'s')]) },
        { id: 'nocache', label: 'Give the train step 2 GPUs so each run ends sooner', consequence: 'Train takes 18 minutes, but every run still rebuilds 3 hours of features from the same snapshot: about 30 hours of compute a day, now with 2 GPUs.', sim: only([bill('Compute a day', '30 hours', 'bad')]) },
        { id: 'datein', label: 'Turn caching on, with today\'s date as an input to every step', consequence: 'The withdrawn drug list is fresh each day, but the first run each morning rebuilds 3 hours of features from the same dated snapshot.', sim: only([bill('Feature rebuilds a day', '1, of 3 hours', 'bad', '0')]) },
      ],
      correct: 'cachestep', why: 'Caching is safe for a step that gives the same output for the same inputs, like features from a dated snapshot. The withdrawn drug list call has the same inputs every day and a new answer, so that one step runs uncached; a date on every step also reruns the features for nothing. The GPU does not change which steps can be reused.' },
    { id: 'cache-exam-bank', exam: true, from: 'quality', report: 'Tycho Bank has 3 model teams, for fraud, loans and churn. Each copies Kepler\'s training pipeline YAML into its own project and edits it. Last month Kepler fixed a leak in the evaluate step, and 2 of the teams never picked the fix up. All 3 teams already use Google Cloud Pipeline Components. You need every team to run a named version of Kepler\'s pipeline, move to a newer one when it chooses, and control access with IAM.', plain: 'Mirae found that 3 teams at Bank each keep their own edited copy of Kepler\'s training pipeline file, so a fix to the evaluate step reached only 1 of them. YAML is the text file a pipeline is compiled into, and IAM is how Google Cloud grants people and services permission to use things. A leak is anything that lets the model see the answer it should predict.',
      ask: 'Which approach meets these requirements?',
      nudge: 'Look at the table of who runs what, and ask what each team needs in order to keep one named copy and still choose when to move.',
      before: only([table('who runs what', ['team', 'pipeline', 'evaluate fix'], [['fraud', 'edited copy, March', 'no'], ['loans', 'edited copy, May', 'yes'], ['churn', 'edited copy, January', 'no']], { cellTones: { '0,2': 'bad', '2,2': 'bad' } })]),
      options: [
        { id: 'publish', label: 'Publish it as a pipeline template in Artifact Registry, with version tags', consequence: 'Teams run v4 or latest. The leak fix ships as v5 and each team moves when it is ready. Access is a grant on the repository.', sim: only([table('kepler-templates', ['template', 'tags'], [['training-pipeline', 'v4, v5, latest']], { rowTones: ['good'] })]) },
        { id: 'template', label: 'Have every team start from a Template Gallery template instead', consequence: 'The gallery holds Google\'s templates, not Kepler\'s. The bank\'s own evaluate step, and its fixes, are not in it.', sim: only([bill('Kepler\'s pipeline in the gallery', 'no', 'bad')]) },
        { id: 'gcs', label: 'Keep one compiled YAML in a shared Cloud Storage bucket that every team reads', consequence: 'One file, overwritten by each fix. No team can stay on the version it tested until it chooses to move.', sim: only([bill('Named versions', '0', 'bad')]) },
        { id: 'git', label: 'Keep the pipeline in a GitHub repository with a release tag per version', consequence: 'Named versions, and each team moves when it chooses. Access is a GitHub team setting, outside Google Cloud IAM, so the IAM rule fails.', sim: only([bill('Access controlled by IAM', 'no', 'bad', 'yes')]) },
      ],
      correct: 'publish', why: 'A pipeline template in Artifact Registry has versions and tags, and access is granted on the repository with IAM. Teams pin what they tested and move when ready. The Template Gallery is Google\'s own, a shared file has no versions, and a GitHub repository versions it but sits outside IAM.' },
    { id: 'cache-x-parallel', exam: true, from: 'ops', report: 'Tycho Freight trains one late parcel model per depot, 40 depots in all, each on its own rows with the same steps. Today that is 40 copies of the pipeline file, 1 per depot. Last month a fix to the evaluation step took 2 days to paste into all 40, and 3 copies were missed. You need one pipeline to change, at most 8 depots training at once to stay inside the GPU quota, and the whole set done within 8 hours.', plain: 'Freight trains a late parcel model for each of its 40 depots, the local hubs parcels pass through, from 40 copies of the same pipeline file, and one fix took 2 days to paste in and missed 3 copies. A GPU is a chip that speeds up training, and the project\'s GPU quota, the most it may use at once, allows 8 depots at a time.',
      ask: 'How should you build it?',
      nudge: 'Work out how long 40 depots take one after another, and how many the quota allows at once.',
      before: only([tiles(tile('Depots', '40'), tile('One depot trains in', '50 minutes'), tile('GPU quota', '8 at once'), tile('Must finish within', '8 hours'))]),
      options: [
        { id: 'loop', label: 'Build one pipeline with a ParallelFor over the depot list, parallelism 8', consequence: 'One file to change. 40 depot runs go out 8 at a time and finish in 4 hours 10 minutes.', sim: only([tiles(tile('Files to change', '1', 'good'), tile('Finished in', '4 h 10 min', 'good', '8 hours'))]) },
        { id: 'one', label: 'Build one pipeline whose train step trains every depot\'s model inside it', consequence: 'One file, and one step on one machine trains the depots one after another: 33 hours a night.', sim: only([tiles(tile('Files to change', '1', 'good'), tile('Finished in', '33 hours', 'bad', '8 hours'))]) },
        { id: 'templates', label: 'Publish one pipeline template and start 40 runs of it, one per depot', consequence: 'One file to change, and 40 runs at once ask for 40 GPUs; 32 of them wait or fail on quota.', sim: only([tiles(tile('Files to change', '1', 'good'), tile('GPUs asked for', '40', 'bad', '8'))]) },
        { id: 'script', label: 'Generate the 40 depot files from one master file with a script, and submit them together', consequence: 'One master, still 40 files to regenerate and redeploy on each fix, and 40 runs at once ask for 40 GPUs; 32 of them wait or fail on quota.', sim: only([tiles(tile('Files to change', '40', 'bad', '1'), tile('GPUs asked for', '40', 'bad', '8'))]) },
      ],
      correct: 'loop', why: 'A ParallelFor loop runs the same steps for each item of a list inside one pipeline, and its parallelism setting caps how many run at once. The steps live in one file, so a fix lands once. A loop inside one step runs in turn and takes all night, 40 separate runs ignore the GPU quota, and generated copies keep 40 things to deploy.' },
    { id: 'cache-x-labels', exam: true, from: 'cost', report: '6 Tycho teams share one Agent Platform project, kept whole because it sits inside one VPC Service Controls perimeter. It now holds 300 pipeline runs a month, 90 models and 25 endpoints, and the endpoints alone bill $41,000 a month. Finance asks each team to pay its own share, and engineers cannot find their own team\'s endpoints in the list. Display names follow no rule. You need each team to find its own endpoints and see its share in the billing reports Finance already uses.', plain: 'Oskar, the finance partner, cannot split a $41,000 monthly bill for 25 endpoints, the live addresses that models answer from, among 6 teams that share one project, and engineers cannot find their own team\'s endpoints. The project has to stay whole because it sits inside a VPC Service Controls perimeter, a Google Cloud boundary that keeps data and services inside it.',
      ask: 'What should you do?',
      nudge: 'Ask what the billing reports can group charges by, and what each engineer could filter on.',
      before: only([table('endpoints, first 4 of 25', ['display name', 'monthly bill', 'team'], [['fraud_v6_live', '$6,200', '?'], ['test2', '$3,900', '?'], ['returns_new', '$2,700', '?'], ['loan_app_ep', '$2,100', '?']])]),
      options: [
        { id: 'labels', label: 'Set resource labels for team and cost center on every job, model and endpoint', consequence: 'Pipeline code sets them on everything it makes. Billing reports group the $41,000 by team, and each engineer filters the list by their own team.', sim: only([tiles(tile('Bill split by team', 'yes', 'good'), tile('Endpoints found by team', '25 of 25', 'good'))]) },
        { id: 'names', label: 'Adopt a naming rule where every display name starts with the team', consequence: 'The list reads better for new resources. Billing reports cannot group costs by a name, so Finance still splits $41,000 by hand.', sim: only([tiles(tile('Bill split by team', 'by hand', 'bad'))]) },
        { id: 'projects', label: 'Create a separate project for each team', consequence: 'Costs split by project, and the shared perimeter and its rules must be built 6 times. The one project rule fails.', sim: only([tiles(tile('Projects to guard', '6', 'bad', '1'))]) },
        { id: 'sheet', label: 'Write the team and cost center into each endpoint\'s description', consequence: 'Engineers can read it on each endpoint, and billing reports never see a description. Finance still splits $41,000 by hand.', sim: only([tiles(tile('Bill split by team', 'by hand', 'bad'))]) },
      ],
      correct: 'labels', why: 'Labels are key value pairs on Google Cloud resources. Resources can be filtered by them, and billing breaks charges down by label, so one shared project can still be split by team. Billing cannot group by a display name, a spreadsheet falls behind, and new projects break the one perimeter the teams share.' },
  ],
  clue: {
    question: 'What are we deciding? Whether the pull should run again on every rerun.',
    scenario: 'Mirae reruns the returns pipeline [[runs]] while fixing the evaluate step. The pull reads [[snapshot]] and takes [[minutes]]. The pipeline [[yaml]] and runs [[serverless]].',
    phrases: [
      { id: 'runs', text: '10 times a day', owner: 'cost', why: 'Each rerun pays for the pull again unless its output is reused.' },
      { id: 'snapshot', text: 'a dated snapshot table (a copy frozen on 1 day, such as the orders as of March 3)', owner: 'cost', alt: 'speed', why: 'The same inputs give the same rows, so a saved result is still right.' },
      { id: 'minutes', text: '40 minutes', owner: 'speed', why: 'A reused pull returns in seconds, not 40 minutes.' },
      { id: 'yaml', text: 'is compiled to YAML (a plain text file that describes the steps)', owner: null, why: 'Every pipeline is compiled before it runs, whether or not its steps are reused.' },
      { id: 'serverless', text: 'serverlessly (no machines to set up, Google starts them for each step)', owner: null, either: true, why: 'Read as background, serverless only says who manages the machines. Read as a pointer, a serverless step still bills each time it runs, which is the cost that reuse saves, so it is fair to count it either way.' },
    ],
    verdict: 'Execution caching on: the pull reuses its output, and only the edited step reruns.',
  },
  practice: {
    question: 'What are we deciding? Whether the feature step should run again on every rerun.',
    scenario: 'Tycho Freight, the delivery service, is tuning the train step of its delay pipeline and reruns it [[reruns]]. The feature step reads [[frozen]] and takes [[long]]. The pipeline [[lang]] and [[owner]].',
    phrases: [
      { id: 'reruns', text: '6 times a day', owner: 'cost', why: 'Each rerun pays for the feature step again unless its saved output is reused.' },
      { id: 'frozen', text: 'last quarter\'s parcels, a table that never changes', owner: 'cost', alt: 'speed', why: 'The same inputs give the same rows, so a saved result is still right and reuse is safe.' },
      { id: 'long', text: '25 minutes', owner: 'speed', why: 'A reused feature step returns in seconds, not 25 minutes.' },
      { id: 'lang', text: 'is written in Python', owner: null, why: 'The language of the steps does not say whether a step gives the same answer twice.' },
      { id: 'owner', text: 'belongs to a team of 4', owner: null, why: 'Team size does not change whether a saved result is still right.' },
    ],
    verdict: 'Execution caching on: the feature step reuses its output, and only the train step reruns.',
  },
};

// ---------- Level 3: checks before training and before deploy ----------

const WEEK = ['order', 'price', 'category', 'past returns', 'returned?'];
const validate: Idea = {
  id: 'validate',
  idea: 'A pipeline that retrains on its own must check itself twice. A data validation step stops the run when new rows break the schema (the expected columns and types) or shift too far; an evaluation gate deploys the new model only if it beats the champion, the model now live, on the same test set rows.',
  nearMiss: 'A pipeline that retrains on its own must check itself twice. A data validation step stops the run when new rows break the schema (the expected columns and types) or shift too far; an evaluation gate deploys the new model only if it beats the champion, the model now live, on the rows it trained on.',
  nearMissWhy: 'A model always looks good on rows it trained on, so that test lets a worse model through. Both models must be scored on the same test set rows.',
  runnerUp: 'An evaluation gate after training only',
  facts: ['E11', 'E12', 'E13', 'E14'],
  part: 'Data validation after the pull, and a gate against the champion before deploy',
  attempt: {
    setup: 'Sunday the pipeline trained and deployed returns v7. An export change left past returns empty on 38 in 100 orders; Monday v7 flags 3,390 of 3,400. Nothing in the run noticed either problem. A schema lists the expected columns.',
    ask: 'What stops a week like this before it trains a model?',
    nudge: 'Look at the 38 in 100 empty past returns, and ask at which point in the run it could first be noticed and named.',
    before: only([
      table('this week\'s orders, as pulled', WEEK, [['90114', '$34', 'shoes', 2, 'no'], ['90115', '$18', 'tops', 'empty', 'no'], ['90116', '$62', 'coats', 'empty', 'yes']], { plain: 'These are 3 of this week\'s orders as the pipeline pulled them. Each row is one order, with its price, its category and how many returns that shopper has made before, and the last column says whether this order was returned. Empty means the export sent no value at all.', label: 4, cellTones: { '1,3': 'bad', '2,3': 'bad' } }),
      tiles(tile('Past returns empty', '38 in 100', 'bad', 'under 1 in 100'), tile('v7 flags', '3,390 of 3,400', 'bad'))]),
    options: [
      { id: 'evalgate', label: 'An evaluation gate after training that deploys v7 only if it beats v6 on the same test set',
        consequence: 'v7 catches 52 in 100 against v6\'s 72 and is blocked. The broken week still paid for a training run, and the gate says only "worse", not which column broke.',
        sim: only([table('the gate', ['version', 'caught in 100, test set', 'deployed'], [['v6, champion', 72, 'stays'], ['v7', 52, 'no']], { rowTones: [null, 'warn'] })]) },
      { id: 'validate', label: 'A data validation step after the pull that stops the run when rows look wrong',
        consequence: 'Next Sunday at 2:04 the step sees past returns 38% empty against under 1% in training, and stops. No training, no deploy, and Mirae gets the column name.',
        sim: sim([n('pull', 'Pull', '280,000 orders'), n('check', 'Validate data', 'past returns 38% empty', 'bad'), n('train', 'Train', 'not run', 'idle', true), n('champ', 'Champion v6', 'still scoring', 'good')],
          [e('pull', 'check', 2), e('check', 'train', 0, 'bad')], 'Run stopped at 2:04: anomaly in past_returns.') },
      { id: 'drift', label: 'An alert on input drift in live orders, once a new model is deployed',
        consequence: 'The alert fires Monday afternoon, after v7 has flagged a day of orders.',
        sim: only([bill('Orders flagged before the alert', '3,390', 'bad')]) },
    ],
    play: { kind: 'order', prompt: 'Order the run so a bad week stops early.', wrong: 'evalgate', answer: ['pull', 'check', 'train', 'gate'], blocks: [
      { id: 'pull', text: 'Pull the week\'s orders' },
      { id: 'check', text: 'Check the rows against the training data for empty columns and odd values' },
      { id: 'train', text: 'Train v7' },
      { id: 'gate', text: 'Compare v7 with v6, the champion, on the same test set orders' },
    ] },
    correct: 'validate',
    runnerUp: 'evalgate',
    why: 'Bad data should stop the run before it trains, and say what broke. The data validation step compares the new rows with the training data. The evaluation gate is still needed, for the other failure: clean data that makes a worse model. The pipeline gets both; this week, validation is the one that names the column.',
  },
  incidents: [
    { id: 'val-eval', from: 'quality', report: 'On Sunday the returns pipeline validated the data, trained returns v9, and deployed it. Returns v9 catches 69 in 100 on the test set; the champion, v6, catches 72. You need the pipeline to stop a worse model from going live.', plain: 'Mirae noticed that Sunday\'s pipeline deployed returns v9 even though it catches 69 of every 100 returns on the test set, which are kept out of training so they can judge a model fairly, while the live champion, v6, catches 72. In the run log, passed means that step found nothing wrong, and deploy means the new version went live.',
      ask: 'What should you add to the pipeline?',
      nudge: 'Look at the run log, where every check passed, and ask what was never compared.',
      before: only([table('Sunday', ['version', 'caught in 100, test set'], [['v6, champion', 72], ['v9, deployed', 69]], { rowTones: [null, 'bad'] }), text('pipeline run', [{ k: 'validate data', v: 'passed' }, { k: 'train', v: 'done' }, { k: 'deploy', v: 'v9, 02:41' }])]),
      options: [
        { id: 'validate', label: 'Tighten the data validation thresholds', consequence: 'The data was clean. A worse model can come from clean data.', sim: only([bill('Checks failed', '0', 'warn')]) },
        { id: 'evalgate', label: 'Add an evaluation step that compares v9 with v6 before deploy', consequence: 'v9 is registered, not deployed. v6 stays champion at 72.', sim: only([returns(288, 641)]) },
        { id: 'drift', label: 'Add a drift alert that rolls back a new model', consequence: 'Inputs are steady, so it never fires. v9 is just worse, and it is live.', sim: only([bill('Drift', '0.04', 'idle')]) },
      ],
      correct: 'evalgate', why: 'Data checks guard what goes in; the evaluation gate guards what comes out. Compare the new model with the current one on the same rows, and promote it only if it does better.' },
    { id: 'val-samerows', from: 'quality', report: 'Tycho Freight\'s new parcel model has PR AUC 0.86 on this year\'s test set parcels. The champion had PR AUC 0.84 on last year\'s test set. The gate says ship. You need the gate to ship a new model only when it truly beats the champion.', plain: 'Mirae noticed that Freight\'s new parcel model has PR AUC 0.86 and the champion, the model now live, had 0.84, and the gate, the automatic check that decides whether a new model replaces the live one, says to ship. A higher PR AUC is better, and Mirae is not sure the comparison is fair, because shipping a weaker model would put it in front of customers.',
      ask: 'What should the gate compare?',
      nudge: 'Look at the last column of the table and ask whether the 2 PR AUCs were measured on the same parcels.',
      before: only([table('the gate', ['version', 'PR AUC', 'on which parcels'], [['champion', 0.84, 'last year\'s test set'], ['new', 0.86, 'this year\'s held back']])]),
      options: [
        { id: 'evalgate', label: 'Keep the gate as it is, since fresher parcels make the fairer test', consequence: 'The new parcels were easier. On the same parcels the new model is behind.', sim: only([bill('Same parcels', 'not compared', 'bad')]) },
        { id: 'samerows', label: 'Score both models on this year\'s test set parcels', consequence: 'On the same parcels: new 0.83, champion 0.84. The new model is registered, not deployed.', sim: only([table('same 20,000 parcels', ['version', 'PR AUC'], [['champion', 0.84], ['new', 0.83]], { rowTones: ['good', null] })]) },
        { id: 'validate', label: 'Ship only when the new model beats 0.84 by at least 0.03', consequence: 'This one waits at 0.86, and next week an easier set reads 0.88 and ships a model that is behind on the same parcels.', sim: only([bill('Same parcels', 'not compared', 'bad')]) },
      ],
      correct: 'samerows', why: 'A gate is only as fair as its rows. 2 PR AUCs on 2 sets of rows compare the rows, not the models. Measure both versions on the same test set rows.' },
    { id: 'val-schema', from: 'ops', report: 'At 02:43 the weekly returns run failed in the train step: column size not found. The shop\'s export now sends size_code instead, and the run spent 40 minutes on the pull first. You need a column change like this to stop the run as early as possible, with the column named.', plain: 'An on call alert says the weekly returns run stopped at 02:43 because the train step could not find a column called size, the field that holds an item\'s size. The shop\'s export now sends a column called size_code instead, so the run spent 40 minutes pulling orders before it failed.',
      ask: 'What should you add?',
      nudge: 'Look at when the column went missing and when the run first noticed.',
      before: only([run('returns-weekly', [['02:00 pull', 'done, 40 min'], ['02:43 train', 'column size not found', 'bad']])]),
      options: [
        { id: 'validate', label: 'Add a schema check right after the pull', consequence: 'Next time the check stops the run in a minute and names size_code.', sim: only([run('returns-weekly', [['02:41 validate', 'schema: size missing, size_code unexpected', 'bad'], ['run', 'stopped before training', 'good']])]) },
        { id: 'evalgate', label: 'Add an evaluation gate that stops any model trained on missing columns', consequence: 'The gate never runs: training failed first.', sim: only([bill('Gate reached', 'no', 'bad')]) },
        { id: 'retry', label: 'Make the train step fail at once with a clear error naming the missing column', consequence: 'It names size_code, and only after the same 40 minute pull has finished.', sim: only([bill('Column named after', '40 minutes', 'bad')]) },
      ],
      correct: 'validate', why: 'A schema check compares the new rows\' columns and types with what training expects, and stops the run with the reason.' },
    { id: 'val-bq', from: 'cost', report: 'Tycho Freight\'s late parcel model is BigQuery ML and scores 2 million parcels a week in a scheduled query. The team writes SQL and has no endpoints. You need each week\'s rows checked against the rows the model trained on before they are scored, for a few cents a week.', plain: 'Oskar, the finance partner, notes that Freight\'s late parcel model runs inside BigQuery ML, Google\'s way of building models with SQL, and scores 2 million parcels a week in a scheduled query. Mirae wants each week\'s rows compared with the rows the model trained on before scoring, on a budget of cents, with a team that writes SQL and no endpoints, the live addresses models answer from.',
      ask: 'What should check the rows?',
      nudge: 'Look at the tiles: where the model lives, whether it has an endpoint, and how little the check may cost.',
      before: only([tiles(tile('Parcels a week', '2 million'), tile('Budget for the check', 'cents'), tile('Team writes', 'SQL'), tile('Endpoints', '0'))]),
      options: [
        { id: 'validate', label: 'Add a data validation step in a new Agent Platform pipeline', consequence: 'It works, with a pipeline and its Python to own for one SQL table.', sim: only([bill('New things to run', '1 pipeline', 'warn')]) },
        { id: 'drift', label: 'Deploy the model to an endpoint and turn on Model Monitoring', consequence: 'An endpoint billed every hour for a model that scores in a weekly query: far over a few cents.', sim: only([bill('Endpoint billed', 'every hour', 'bad')]) },
        { id: 'bqskew', label: 'Run ML.VALIDATE_DATA_SKEW on this week\'s rows', consequence: 'One query compares each column\'s statistics with the model\'s training statistics and flags any over 0.3.', sim: only([table('ML.VALIDATE_DATA_SKEW', ['column', 'skew distance', 'anomaly'], [['weight', 0.04, 'no'], ['depot', 0.41, 'yes']], { rowTones: [null, 'bad'] })]) },
      ],
      correct: 'bqskew', why: 'ML.VALIDATE_DATA_SKEW compares new rows with a BigQuery ML model\'s own training statistics, 1 row per column, and flags anomalies over a threshold.' },
    { id: 'val-real', from: 'job', report: 'Tycho Market launched furniture on Monday. Sunday\'s data validation stopped the returns retrain: category share moved 0.34, over its 0.3 limit. Furniture is real and here to stay. You need the retrain to learn furniture while the checks keep guarding the data.', plain: 'The team was told that Market launched furniture, and Sunday\'s data check stopped the retrain because category share, the split of orders across categories, moved by 0.34, over the 0.3 limit. The chart shows furniture at 0% of training orders and 16% this week, and it is a real, lasting change.',
      ask: 'What should you do?',
      nudge: 'Look at the chart, where furniture is a real and lasting change, and ask what the check should expect from now on.',
      before: only([hist('category share', ['clothes', 'shoes', 'home', 'furniture'], { name: 'training', v: [52, 30, 18, 0] }, { name: 'this week', v: [44, 25, 15, 16], tone: 'warn' }, 'Furniture appears this week; it was never in training.')]),
      options: [
        { id: 'validate', label: 'Raise the category share limit from 0.3 to 0.4', consequence: 'It passes now, and every other category can now move 0.4 unseen. The check guards less than before.', sim: only([bill('Shift now allowed in any category', '0.4', 'bad')]) },
        { id: 'accept', label: 'Add furniture to the category mix the check expects, and rerun', consequence: 'The check passes with furniture expected. The retrain learns it, and the gate still compares with the champion.', sim: only([bill('Retrain', 'ran Monday', 'good')]) },
        { id: 'skip', label: 'Run the retrain once with the data check turned off', consequence: 'The retrain runs, and next Sunday the same 0.34 stops it again, and every Sunday after.', sim: only([bill('Weeks the check is skipped', 'every week', 'bad')]) },
      ],
      correct: 'accept', why: 'A validation stop asks a person a question. Usually the answer is fix the data. Here the change is real, so update what the check expects and let the gate judge the model.' },
    { id: 'val-exam-care', exam: true, from: 'quality', report: 'Tycho Care\'s readmission model retrains every Sunday on records from 30 hospitals, and the pipeline deploys each new version as soon as training ends. This quarter one hospital sent patient weight in pounds, and that week\'s model went live. A month later a retrain on clean data had a lower PR AUC than the live model and replaced it anyway. The pipeline is written with TFX and costs $40 a run. You need both failures stopped automatically, with no person reviewing on Sunday.', plain: 'Mirae found 2 failures in Care\'s weekly readmission pipeline: one hospital sent patient weight in pounds, and that week\'s model went live, and later a retrain had a lower PR AUC than the live model and replaced it anyway. PR AUC is a score for how well a model ranks real cases above the rest, higher is better, and the median is the middle value. Skew is how far live inputs sit from the training data.',
      ask: 'Which 2 steps should you add to the pipeline?',
      nudge: 'There are 2 separate failures in the log, so look for one check that matches each.',
      before: only([run('care-weekly, this quarter', [['Sun, week 3', 'weight median 162; training median 73', 'bad'], ['Sun, week 3', 'v11 deployed'], ['Sun, week 8', 'v14 PR AUC 0.71; live v13 0.74', 'bad'], ['Sun, week 8', 'v14 deployed']]), tiles(tile('Reviewers on Sunday', '0'))]),
      options: [
        { id: 'validate', label: 'Add a data validation step that stops the run on value skew', consequence: 'Weight\'s median of 162 against 73 stops week 3 before training, and the stop names the column.', sim: only([run('care-weekly, week 3', [['validate', 'weight: value skew, stopped', 'good'], ['train', 'not run']])]) },
        { id: 'evalgate', label: 'Add an evaluation gate against the live model on the same rows', consequence: 'In week 8, 0.71 against 0.74 keeps v13 live. v14 is registered with its PR AUC.', sim: only([table('the gate, week 8', ['version', 'PR AUC, same rows', 'deployed'], [['v13, live', 0.74, 'stays'], ['v14', 0.71, 'no']], { rowTones: ['good', null] })]) },
        { id: 'drift', label: 'Turn on Model Monitoring drift alerts on the live endpoint\'s inputs, at 0.3', consequence: 'The pounds alert fires after v11 is live, and a worse model trained on clean data moves no input at all.', sim: only([bill('Bad versions stopped before deploy', '0 of 2', 'bad')]) },
        { id: 'review', label: 'Have a person approve each version in Model Registry before it deploys', consequence: 'It would catch both, but the run is unattended and nobody reviews on Sunday: every version waits until Monday or ships unread.', sim: only([bill('Reviewers on Sunday', '0', 'bad')]) },
      ],
      correct: 'validate', also: 'evalgate', why: '2 failures, 2 checks. Bad rows should stop the run before training, and data validation names the column. Clean rows can still make a worse model, and only a gate against the live model on the same rows stops that. Writing the pipeline in TFX changes neither.' },
    { id: 'val-exam-market', exam: true, from: 'quality', report: 'Tycho Market\'s returns pipeline runs every Sunday and ships a new version only if it passes the gate. The gate compares the champion\'s PR AUC, stored in Model Registry when it shipped in March, with the new version\'s PR AUC on this week\'s test set orders. The data validation step has passed every week. Live, returns caught fell from 72 to 66 in 100 this month. You need the gate to ship only versions that truly beat the champion, with no person in the weekly loop.', plain: 'Mirae wants Market\'s weekly returns pipeline to ship a new version only when it beats the champion, with no person in the loop, but live returns caught fell from 72 to 66 in 100 over the month even though 3 of the last 4 versions shipped. PR AUC is a score for how well a model ranks real returns above other orders, and Model Registry is the catalog where model versions and their scores are stored.',
      ask: 'What should you change?',
      nudge: 'Look at which orders each of the 2 PR AUCs in the table was measured on.',
      before: only([table('the gate, last 4 Sundays', ['week', 'champion PR AUC, on March orders', 'new version PR AUC, on this week\'s orders', 'shipped'], [['1', 0.41, 0.44, 'yes'], ['2', 0.41, 0.39, 'no'], ['3', 0.41, 0.45, 'yes'], ['4', 0.41, 0.43, 'yes']], { note: 'Live, returns caught fell from 72 to 66 in 100 over the month.' })]),
      options: [
        { id: 'samerows', label: 'Score the champion and the new version on the same test set orders', consequence: 'Week 4 on the same orders: champion 0.44, new 0.43. The new version is registered, not deployed.', sim: only([table('same 10,000 orders', ['version', 'PR AUC'], [['champion', 0.44], ['new', 0.43]], { rowTones: ['good', null] })]) },
        { id: 'evalgate', label: 'Ship only if the new version beats the champion\'s stored PR AUC by 0.03', consequence: 'Fewer ships, and the same uneven comparison: an easy week still clears 0.44.', sim: only([bill('Comparison', 'still on different orders', 'bad')]) },
        { id: 'review', label: 'Have Mirae approve each version by eye in Model Registry', consequence: 'She might catch it, and every Sunday now waits for a person, which she asked not to do.', sim: only([bill('People in the weekly loop', '1', 'bad', '0')]) },
        { id: 'monitor', label: 'Keep the gate, and add Model Monitoring with a rollback when predictions drift', consequence: 'No person in the loop, and the uneven gate still ships a weaker version; drift shows only after it has met a week of live orders.', sim: only([bill('Weaker versions stopped before shipping', 'no', 'bad', 'yes')]) },
      ],
      correct: 'samerows', why: 'PR AUC from March orders and PR AUC from this week\'s orders compare the orders, not the models. Measure both versions on the same test set rows inside the pipeline. A drift alert acts only after a weaker version is live. The data checks passing and the size of the set do not fix an uneven gate.' },
  ],
  clue: {
    question: 'What are we deciding? Which checks the weekly pipeline needs before it ships a model.',
    scenario: 'Each Sunday the returns pipeline [[retrains]]. Twice this year [[export]]. Mirae\'s rule: [[beat]]. The pull takes [[minutes]]; the model is [[small]].',
    phrases: [
      { id: 'retrains', text: 'retrains on the newest orders', owner: null, why: 'Retraining is why checks are needed at all, but it does not say which checks.' },
      { id: 'export', text: 'the shop\'s export changed a column without warning (for example the price column arrived empty)', owner: 'quality', alt: 'job', why: 'A data check after the pull catches changes to columns and values and stops the run.' },
      { id: 'beat', text: 'a new version ships only if it beats the champion (the model now live) on the same test set orders (orders kept out of training)', owner: 'quality', why: 'It describes an evaluation gate before deploy.' },
      { id: 'minutes', text: '40 minutes', owner: null, why: 'How long the pull takes does not change which checks are needed.' },
      { id: 'small', text: 'a small logistic regression (a model that gives each order a return chance)', owner: null, why: 'Small models fail on bad data too, so size does not remove the need for checks.' },
    ],
    verdict: 'A data validation step before training, and an evaluation gate against the champion before deploy.',
  },
  practice: {
    question: 'What are we deciding? Which checks the nightly pipeline needs before it ships a model.',
    scenario: 'Tycho Play, the games studio, has a pipeline that [[nightly]] to predict which players will quit. Last month [[zeros]]. The studio wants [[gate]]. The pipeline [[cost]] and [[gpu]].',
    phrases: [
      { id: 'nightly', text: 'retrains every night', owner: null, why: 'Retraining is why checks are needed, but it does not say which checks.' },
      { id: 'zeros', text: 'a game update sent the playtime column as all zeros', owner: 'quality', alt: 'job', why: 'A data validation step after the pull catches values that shift this far and stops the run before training.' },
      { id: 'gate', text: 'a new model live only if it beats the current one on the same test set players', owner: 'quality', why: 'This describes an evaluation gate against the champion before deploy.' },
      { id: 'cost', text: 'costs $8 a run', owner: null, why: 'The cost of a run does not change which checks are needed.' },
      { id: 'gpu', text: 'trains on 1 GPU', owner: null, why: 'Hardware does not remove the need to check the data or the result.' },
    ],
    verdict: 'A data validation step before training, and an evaluation gate against the live model before deploy.',
  },
};

// ---------- Level 4: one feature, one definition ----------

const PATHS = ['path', 'returns, last 90 days', 'chance of return'];
const samePrep: Idea = {
  id: 'same-prep',
  idea: 'When a feature is built in 2 places, the copies drift apart, and the model is judged on one and used on the other: training serving skew. Define each feature once: in TRANSFORM for a row\'s own columns (price band), in one shared preprocessing function for a request\'s own fields, and in Feature Store for anything built from other rows (a shopper\'s returns in the last 90 days).',
  nearMiss: 'When a feature is built in 2 places, the copies drift apart, and the model is judged on one and used on the other: training serving skew. Define each feature once: in TRANSFORM for anything built from other rows (a shopper\'s returns in the last 90 days), in one shared preprocessing function for a request\'s own fields, and in Feature Store for a row\'s own columns (price band).',
  nearMissWhy: 'TRANSFORM sees only the row being scored, so it cannot count a shopper\'s other orders. A value built from other rows belongs in Feature Store.',
  runnerUp: 'One shared Python function for training and the endpoint',
  facts: ['E15', 'E16', 'E17', 'E26'],
  part: 'Returns in the last 90 days, defined once in a feature table that training and checkout both read',
  attempt: {
    story: { title: 'Training orders, one feature built in SQL, a few rows', label: 'returned?',
      columns: ['order', 'shopper', 'returns, last 90 days', 'score', 'returned?'],
      rows: [['88120', 5521, 3, '41%', 'yes'], ['88131', 6104, 0, '8%', 'no'], ['88157', 4410, 5, '63%', 'yes'], ['88162', 7023, 1, '15%', 'no']] },
    setup: 'The returns model also answers at checkout. Its strongest feature, a shopper\'s returns in the last 90 days, is SQL over all orders in training; at checkout a Java service recounts it from web orders only. You need one count on both paths, answered within 300 ms.',
    ask: 'What should you change?',
    nudge: 'Compare the 2 caught tiles, then the 2 rows of the shopper table.',
    before: only([
      table('shopper 5521, one feature, 2 paths', PATHS, [['training SQL', 3, 0.41], ['checkout Java', 1, 0.12]], { plain: 'Both rows are the same shopper, number 5521, and the same feature, the count of their returns in the last 90 days, worked out by 2 different programs. The score is the model\'s chance that this shopper returns an order, 41% on the first path and 12% on the second.', rowTones: [null, 'bad'] }),
      tiles(tile('Caught, test set', '72 in 100', 'good'), tile('Caught, live', '49 in 100', 'bad', '72'))]),
    options: [
      { id: 'shared', label: 'Write the count once in Python, shared by training and the endpoint\'s preprocess step',
        motion: { kind: 'skew', live: ['90207', 5521, 3, '41%', '?'], diff: [], term: 'shared preprocessing', note: 'Shopper 5521 reads 3 at checkout as in training, but the function still reads 90 days of orders on every request: 1.3 seconds against a 300 ms page.' },
        consequence: 'One copy of the code. But at checkout it must read 90 days of the shopper\'s orders on every request: 1.3 seconds, and the page waits 300 ms.',
        sim: only([tiles(tile('Same number on both paths', 'yes', 'good'), tile('Answer at checkout', '1,300 ms', 'bad', 'under 300 ms'))]) },
      { id: 'transform', label: 'Move the count into TRANSFORM, so both paths run the same step',
        motion: { kind: 'skew', live: ['90207', 5521, 0, '9%', '?'], diff: ['returns, last 90 days', 'score'], term: 'training serving skew', note: 'TRANSFORM sees only the checkout row, so shopper 5521 still reads 0 returns and a 9% score against 41% in training.' },
        consequence: 'TRANSFORM works on the row it is handed. The checkout row does not hold 90 days of orders, so the count comes out 0.',
        sim: only([table('shopper 5521', PATHS, [['training', 3, 0.41], ['TRANSFORM at checkout', 0, 0.09]], { rowTones: [null, 'bad'] })]) },
      { id: 'featurestore', label: 'Put the count in one feature table, served to checkout by Feature Store',
        motion: { kind: 'skew', live: ['90207', 5521, 3, '41%', '?'], diff: [], term: 'Feature Store, online serving', note: 'Checkout reads 3 from the same feature table training used, in 6 ms, so shopper 5521 scores 41% on both paths.' },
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
    { id: 'prep-near', from: 'quality', report: 'Tycho Freight\'s late parcel model is BigQuery ML, scored each night with ML.PREDICT. Training cut weight into bands with one set of edges, but the nightly scoring view cuts them with each night\'s own edges. You need both paths to put each parcel in the same weight band.', plain: 'Mirae found that Freight\'s training cut parcel weights into bands, such as 10 to 15 kg, using one set of edges, while the nightly scoring view cuts them with that night\'s own edges. The same 12 kg parcel lands in different bands on the 2 paths, and ML.PREDICT is the BigQuery ML command that asks a model for scores.',
      ask: 'What should you do?',
      nudge: 'Look at what each weight band is built from, and which path chooses the edges.',
      before: only([table('a 12 kg parcel', ['path', 'weight', 'weight band', 'built from'], [['training', '12 kg', '10 to 15 kg', 'the parcel\'s weight'], ['Tuesday\'s view', '12 kg', '5 to 10 kg', 'the parcel\'s weight']], { rowTones: [null, 'bad'] })]),
      options: [
        { id: 'featurestore', label: 'Serve the weight bands from Feature Store each night', consequence: 'An online store for a nightly batch, for values each parcel already carries.', sim: only([bill('Online lookups needed', '0', 'warn')]) },
        { id: 'shared', label: 'Write one shared Python function for both paths', consequence: 'Scoring runs in SQL. Now it needs Python too.', sim: only([bill('Languages on the path', '2', 'warn')]) },
        { id: 'transform', label: 'Move the bands into TRANSFORM', consequence: 'Training\'s edges are saved with the model. ML.PREDICT applies them to raw parcels every night.', sim: only([table('a 12 kg parcel', ['path', 'weight', 'weight band'], [['training', '12 kg', '10 to 15 kg'], ['Tuesday', '12 kg', '10 to 15 kg']], { rowTones: ['good', 'good'] })]) },
      ],
      correct: 'transform', why: 'Feature Store pays when a feature needs other rows or an online lookup. These come from each parcel\'s own columns and scoring runs in BigQuery ML, so TRANSFORM keeps training\'s edges with the model.' },
    { id: 'prep-shared', from: 'ops', report: 'Tycho Care\'s notes model is TensorFlow on an Agent Platform endpoint. In training, a notebook lowercased each note and stripped dose units; the serving container does neither. 1 note in 9 now has words training never saw. You need serving to clean each note exactly as training did.', plain: 'An on call alert on Care\'s care notes endpoint, the live address a model answers from, shows that training lowercased the notes and removed dose units like MG, but the serving container, the program that runs the model for live requests, does neither. About 1 note in 9 therefore contains words the model never saw in training.',
      ask: 'What should you do?',
      nudge: 'Look at how the note reaches the endpoint, and whether anything needs to be looked up for it.',
      before: only([table('one note, 2 paths', ['path', 'text the model reads'], [['training', 'refill 10 metformin'], ['serving', 'Refill 10MG Metformin']], { rowTones: [null, 'bad'] })]),
      options: [
        { id: 'shared', label: 'Write one cleaning function that both paths call', consequence: 'Both paths call the same code. The note reads the same on each.', sim: only([table('one note, 2 paths', ['path', 'text the model reads'], [['training', 'refill 10 metformin'], ['serving', 'refill 10 metformin']], { rowTones: ['good', 'good'] })]) },
        { id: 'featurestore', label: 'Look up the cleaned notes from Feature Store at serving', consequence: 'The note arrives with the request. There is nothing to look up.', sim: only([bill('Lookups', 'none needed', 'warn')]) },
        { id: 'transform', label: 'Move the cleaning into a TRANSFORM clause', consequence: 'The model is TensorFlow on Agent Platform, not BigQuery ML.', sim: only([bill('TRANSFORM available', 'no', 'bad')]) },
      ],
      correct: 'shared', why: 'The input comes whole with the request, so the fix is one copy of the cleaning code that both training and serving run.' },
    { id: 'prep-pit', from: 'quality', report: 'Tycho Freight\'s late parcel model has AUC 0.91 on the test set but 0.77 live. Its training rows read each depot\'s delay rate as of today, even for parcels from last spring. You need training to stop learning from values that did not exist yet.', plain: 'Mirae found that Freight\'s training rows give each parcel its depot\'s delay rate as of today, even for parcels from last spring, so the model learned from information that did not exist at the time. The delay rate is the share of a depot\'s parcels that arrive late, and the model has AUC 0.91 on the test set but only 0.77 live.',
      ask: 'What should you do?',
      nudge: 'Look at the April row in the table and ask which depot rate the model should have seen that day.',
      before: only([table('parcel from April', ['source', 'depot delay rate'], [['as of April', '6%'], ['as of today, used in training', '14%']], { rowTones: [null, 'bad'] })]),
      options: [
        { id: 'transform', label: 'Compute each depot\'s delay rate in TRANSFORM, saved with the model', consequence: 'TRANSFORM sees one row at a time and reads today\'s rate. Training still sees the future.', sim: only([bill('Test set against live', '0.91 against 0.77', 'bad')]) },
        { id: 'featurestore', label: 'Join the delay rates from Feature Store when building training rows', consequence: 'April parcels get April\'s 6%. Test set AUC falls to 0.84, live is 0.83: 2 numbers that agree.', sim: only([tiles(tile('Test set', '0.84'), tile('Live', '0.83', 'good'))]) },
        { id: 'shared', label: 'Join the delay rates from a nightly table of each depot\'s latest rate', consequence: 'Latest means today\'s rate, joined to last spring\'s parcels. Training still sees the future.', sim: only([bill('Values from after the parcel', 'yes', 'bad')]) },
      ],
      correct: 'featurestore', why: 'Training must see each feature as it stood at the row\'s own moment. Feature Store reads values at a point in time for training, so no row learns from its future.' },
    { id: 'prep-skewcheck', from: 'job', report: 'Tycho Market scores 280,000 orders a week with the returns model in BigQuery ML. You need to know within a week when the scored orders stop matching the model\'s training rows, for a few cents a week.', plain: 'The team was asked to find out within a week if the orders Market scores stop looking like the orders the returns model trained on. A gap like that makes a model less reliable without any error showing, and Market scores 280,000 orders a week in BigQuery ML on a budget of cents. Skew is how far live inputs sit from the training data.',
      ask: 'What should you set up?',
      nudge: 'Look at the tiles for where the model runs and how little the check may cost.',
      before: only([tiles(tile('Scored a week', '280,000 orders'), tile('Model', 'BigQuery ML'), tile('Budget', 'cents'))]),
      options: [
        { id: 'featurestore', label: 'Turn on Feature Store monitoring for the order features', consequence: 'Weeks of moving features first, and Feature Store\'s monitoring compares snapshots over time, not scoring rows with this model\'s training rows.', sim: only([bill('Skew report', 'none', 'bad')]) },
        { id: 'bqskew', label: 'Run a weekly ML.VALIDATE_DATA_SKEW query', consequence: 'Each Monday 1 row per column, with any column over 0.3 flagged.', sim: only([table('Monday', ['column', 'skew', 'anomaly'], [['price', 0.05, 'no'], ['basket size', 0.36, 'yes']], { rowTones: [null, 'bad'] })]) },
        { id: 'dataflow', label: 'Run a weekly Dataflow job that compares the scored rows with the training rows in Python', consequence: 'It finds the same shifts, from a new service with workers billed each week and Python to maintain.', sim: only([bill('New services', '1', 'warn', '0')]) },
      ],
      correct: 'bqskew', why: 'ML.VALIDATE_DATA_SKEW compares serving rows with a BigQuery ML model\'s own training statistics. A weekly query is the cheap skew check.' },
    { id: 'prep-post', from: 'risk', report: 'Tycho Bank\'s fraud model was judged with a 62% threshold, picked on the test set. The app team hard coded a 50% threshold, so the same swipe can be approved in evaluation and declined in the app. Each retrain picks a new threshold. You need every caller to get the rule that belongs to the model version it calls.', plain: 'Yara, the model risk lead, found that Bank\'s fraud model was judged with a 62% threshold, the chance of fraud above which a swipe is declined, but the app team hard coded a 50% threshold. A swipe with a 55% chance of fraud is approved in evaluation and declined in the app, so customers get different decisions from the same model.',
      ask: 'Where should the threshold live?',
      nudge: 'Look at how the 62% threshold would change when the model is retrained, and who needs to see the same rule.',
      before: only([table('one swipe, score 0.55', ['path', 'threshold', 'decision'], [['evaluation', 0.62, 'approve'], ['app', 0.5, 'decline']], { rowTones: [null, 'bad'] })]),
      options: [
        { id: 'shared', label: 'Keep the 62% threshold in a shared library for the app', consequence: 'The next retrain picks a 58% threshold. The library still says 62%.', sim: only([bill('Threshold matches the model', 'until the next retrain', 'warn')]) },
        { id: 'post', label: 'Apply it in the endpoint\'s postprocess step, versioned with the model', consequence: 'The endpoint returns approve or decline with the threshold chosen for that version. Every app gets one rule.', sim: only([text('endpoint reply', [{ k: 'score', v: '0.55' }, { k: 'decision', v: 'approve, threshold 0.62 for v6', tone: 'good' }])]) },
        { id: 'featurestore', label: 'Store the threshold in Feature Store', consequence: 'A store for features, holding a decision rule apart from the model it belongs to.', sim: only([bill('Threshold tied to version', 'no', 'bad')]) },
      ],
      correct: 'post', why: 'Turning a score into a decision is postprocessing. Ship it with the model, so the rule changes when the model does and every caller gets the same answer.' },
    { id: 'prep-tft', from: 'ops', report: 'Kepler\'s TensorFlow returns model maps 2,400 product categories with a vocabulary built during training. Serving uses a copy from March, so 3 in 100 orders now read as unknown. You need serving to always use the vocabulary of the model version it runs.', plain: 'An on call alert on Kepler\'s TensorFlow returns model says it turns each of 2,400 product categories into a number using a vocabulary, a list built during training, but serving uses a copy from March. The index in the table is the number a category gets, and 3 in 100 orders now read as unknown, so the model scores them without knowing the category.',
      ask: 'What should you do?',
      nudge: 'Ask where the vocabulary is built, and what happens when a copy of it gets older.',
      before: only([table('category "trail runners"', ['path', 'vocabulary', 'index'], [['training, v9', 'built this week', 2_311], ['serving', 'copied in March', 'unknown']], { rowTones: [null, 'bad'] })]),
      options: [
        { id: 'copy', label: 'Load the vocabulary from a shared Cloud Storage file that each training run overwrites', consequence: 'Serving reads the newest file, so a container still running v8 reads v9\'s indexes: 3 in 100 orders map to the wrong category.', sim: only([bill('Orders read as unknown', 'back to 3 in 100', 'warn')]) },
        { id: 'mlt', label: 'Export the tf.Transform graph with each model version', consequence: 'Training saves its transform, vocabulary included, inside the model version. Serving runs it before the model. No category is unknown.', sim: only([table('category "trail runners"', ['path', 'index'], [['training, v9', 2_311], ['serving, v9', 2_311]], { rowTones: ['good', 'good'] })]) },
        { id: 'rebuild', label: 'Rebuild the vocabulary inside the serving container each night from the last 30 days of orders', consequence: 'New categories appear, but each gets a different index than training gave it: "trail runners" is 2,311 in v9 and 1,904 at serving.', sim: only([table('category "trail runners"', ['path', 'index'], [['training, v9', 2_311], ['serving, rebuilt', 1_904]], { rowTones: [null, 'bad'] })]) },
      ],
      correct: 'mlt', why: 'A vocabulary and the means are part of the model. tf.Transform exports them with each version, so serving applies exactly what training computed. In a Dataflow job, MLTransform does the same in read mode.' },
    { id: 'prep-two', from: 'quality', report: 'Tycho Freight\'s late parcel model is BigQuery ML, scored each night with ML.PREDICT from a view that cuts weight bands with that night\'s own edges. Training rows read each depot\'s delay rate from today\'s table, even for April parcels. It has AUC 0.91 on the test set and 0.74 live. You need live AUC to match test set AUC again.', plain: 'Mirae traced 2 gaps in Freight\'s late parcel model: the nightly view cuts weight bands with its own edges, and training read each depot\'s delay rate from today\'s table even for an April parcel. Test set AUC is 0.91 and live is 0.74, and the tables show the same 12 kg parcel in 2 bands and a rate of 14% where the true April rate was 6%.',
      ask: 'Which 2 changes should you make?',
      nudge: 'Look at what each of the 2 tables is built from, one from the parcel itself and one from other rows.',
      before: only([table('a 12 kg parcel, weight band', ['path', 'weight', 'band'], [['training', '12 kg', '10 to 15 kg'], ['nightly scoring view', '12 kg', '5 to 10 kg']]), table('the same parcel, shipped April 9', ['source', 'depot delay rate'], [['read by training', '14%'], ['true on April 9', '6%']])]),
      options: [
        { id: 'transform', label: 'Move the weight bands into TRANSFORM', consequence: 'Training\'s edges travel with the model, so the parcel reads 10 to 15 kg on both paths. Training still reads today\'s depot rates: test set 0.89, live 0.79.', sim: only([tiles(tile('Test set', '0.89'), tile('Live', '0.79', 'bad', '0.83 or more'))]) },
        { id: 'featurestore', label: 'Read point in time depot rates from Feature Store', consequence: 'April parcels learn from April\'s 6%. The nightly view still cuts its own bands: test set 0.85, live 0.78.', sim: only([tiles(tile('Test set', '0.85'), tile('Live', '0.78', 'bad', '0.83 or more'))]) },
        { id: 'shared', label: 'Write one shared Python function for both paths', consequence: 'Scoring runs in SQL, so the path gains a second language, and training still reads today\'s rates: live 0.76.', sim: only([tiles(tile('Languages on the path', '2'), tile('Live', '0.76', 'bad', '0.83 or more'))]) },
        { id: 'bqskew', label: 'Run a weekly ML.VALIDATE_DATA_SKEW query', consequence: 'Each Monday it flags the weight band at 0.41, over 0.3, and changes neither path: live stays 0.74.', sim: only([bill('Live', '0.74', 'bad', '0.83 or more')]) },
      ],
      correct: 'transform', also: 'featurestore', why: '2 features, 2 kinds of copy. The bands come from each parcel\'s own weight, so TRANSFORM keeps training\'s edges with the model. The delay rate is built from other rows, so training reads it as it stood on the parcel\'s day. Together: test set 0.84, live 0.83.' },
    { id: 'prep-exam-care', exam: true, from: 'quality', report: 'Tycho Care\'s triage model reads the free text of a nurse\'s note and flags urgent cases. It is a TensorFlow model in a custom container on an Agent Platform endpoint, and the ward app, the phone app and the kiosk all call it with the whole note. In training, a notebook lowercased each note and expanded abbreviations; the serving container does neither. The team writes Python. You need live notes cleaned exactly as in training, with answers within 200 ms.', plain: 'Mirae found that Care\'s triage model, which sorts which patients need attention first, reads cleaned notes in training but raw shorthand like Pt c/o SOB, short for patient complains of shortness of breath, in live use, so it catches 71 of 100 urgent cases instead of 88. 3 apps call the endpoint, and answers must arrive within 200 ms, which is 0.2 seconds. Skew is how far live inputs sit from the training data.',
      ask: 'What should you do?',
      nudge: 'Look at how the note reaches the endpoint, and ask what training did to it that serving does not.',
      before: only([table('one note, 2 paths', ['path', 'text the model reads'], [['training', 'patient complains of shortness of breath'], ['serving', 'Pt c/o SOB']], { rowTones: [null, 'bad'] }), tiles(tile('Urgent caught, test set', '88 in 100'), tile('Urgent caught, live', '71 in 100', 'bad'), tile('Answer time now', '90 ms', undefined, 'under 200 ms'))]),
      options: [
        { id: 'shared', label: 'Import one Python cleaning package in training and the serving container', consequence: 'The note reads the same on both paths. Live urgent caught is 87 in 100, and answers take 95 ms.', sim: only([tiles(tile('Urgent caught, live', '87 in 100', 'good'), tile('Answer time', '95 ms', 'good', 'under 200 ms'))]) },
        { id: 'featurestore', label: 'Store each cleaned note in Feature Store and look it up by note ID at serving', consequence: 'Each note is new when it arrives, so there is no stored value to look up for it.', sim: only([bill('Notes found in the store', '0', 'bad')]) },
        { id: 'apps', label: 'Have each of the 3 apps clean the note before it calls the endpoint', consequence: '3 more copies of the cleaning in 3 codebases. By spring the kiosk expands SOB its own way.', sim: only([bill('Copies of the cleaning', '4', 'bad', '1')]) },
        { id: 'raw', label: 'Add a shorthand copy of each training note so the model learns both', consequence: 'The model learns the shorthand in the training notes, but each ward writes its own: live urgent caught is 82 in 100, and the cleaning still differs between the paths.', sim: only([tiles(tile('Urgent caught, live', '82 in 100', 'bad', '88 in 100'), tile('Answer time', '90 ms', 'good', 'under 200 ms'))]) },
      ],
      correct: 'shared', why: 'The note arrives whole with each request, so nothing needs looking up. One copy of the cleaning code, run by training and serving, removes the skew. Teaching the model the shorthand leaves the 2 paths cleaning differently. The 200 ms limit and the team\'s Python do not change that.' },
    { id: 'prep-exam-bank', exam: true, from: 'speed', report: 'Tycho Bank\'s fraud model, XGBoost on an Agent Platform endpoint, uses each card\'s spend over the last 24 hours. Training computes it with SQL over the swipes table in BigQuery; at checkout, an app team computes it again from its own cache. Checkout sends 400 swipes a second. You need one definition of the spend, answers within 50 ms at p95, and training rows that see each value as it stood at the moment of the swipe.', plain: 'Tobi notes that Bank\'s fraud model uses each card\'s spend over the last 24 hours, but training and checkout compute it differently, $1,240 in one and $610 in the other, and live it catches 69 of 100 against 86 in testing. The p95 budget means 95% of answers must arrive within 50 ms, which is 0.05 seconds. A leak is anything that lets the model see the answer it should predict, and skew is how far live inputs sit from training data.',
      ask: 'Which approach meets these requirements?',
      nudge: 'Look at how the spend is counted, and ask what it needs from other swipes, how fast, and as of when.',
      before: only([table('card 4410, spend in the last 24 hours', ['path', 'spend, 24 hours', 'swipes it counts'], [['training SQL', '$1,240', 'every swipe'], ['checkout cache', '$610', 'approved swipes only']], { rowTones: [null, 'bad'] }), tiles(tile('Caught, test set', '86 in 100'), tile('Caught, live', '69 in 100', 'bad'), tile('p95 budget', '50 ms'))]),
      options: [
        { id: 'featurestore', label: 'Serve one BigQuery feature table for the spend through Feature Store', consequence: 'The lookup by card takes 6 ms and reads $1,240. Training reads point in time values from the same table. Live caught is 85.', sim: only([tiles(tile('Same value on both paths', 'yes', 'good'), tile('Lookup', '6 ms', 'good', 'under 50 ms'))]) },
        { id: 'shared', label: 'Call one shared Python function from training and the endpoint\'s preprocessing', consequence: 'One copy of the code, which must read a day of swipes on every request: 700 ms at p95.', sim: only([bill('p95', '700 ms', 'bad', 'under 50 ms')]) },
        { id: 'monitor', label: 'Turn on skew detection for the endpoint, with an alert at 0.3', consequence: 'It reports the gap within a day. Both copies keep counting their own way, and live caught stays at 69.', sim: only([bill('Caught, live', '69 in 100', 'bad')]) },
        { id: 'bigtable', label: 'Keep each card\'s spend in Bigtable with a Dataflow job, read by both paths', consequence: 'One definition, read in 4 ms at checkout. The job overwrites each card\'s value, so training reads today\'s spend for last year\'s swipes: the leak model risk ruled out.', sim: only([bill('Training sees the value as it stood', 'no', 'bad', 'yes')]) },
      ],
      correct: 'featurestore', why: 'The spend is built from other rows, so define it once in a table both paths read. Feature Store serves it online in milliseconds and gives training the value as it stood at each swipe. Shared code still has to fetch a day of history per request, a table of latest values gives training today\'s numbers, and a skew alert finds the gap and leaves it.' },
  ],
  clue: {
    question: 'What are we deciding? Where the shopper\'s return count gets defined and read from.',
    scenario: 'Checkout needs [[count]] for each shopper within [[ms]]. Training computes it [[sql]]. The checkout service is [[java]], and Kepler [[python]].',
    phrases: [
      { id: 'count', text: 'returns in the last 90 days', owner: 'quality', why: 'The count is built from other rows, so it should be defined once in a table both paths read.' },
      { id: 'ms', text: '300 ms (0.3 seconds, the time checkout allows for the lookup)', owner: 'speed', why: 'Counting 90 days of orders per request is too slow, and an online lookup by ID takes milliseconds.' },
      { id: 'sql', text: 'in SQL over the orders table (a query that counts each shopper\'s returns)', owner: null, either: true, why: 'Read as background, where the count is computed today does not matter. Read as a pointer, this is one of 2 separate copies of the count, and having 2 copies is the problem, so it is fair to count it either way.' },
      { id: 'java', text: 'written in Java', owner: null, why: 'The language of the copy is not the problem, the copy is.' },
      { id: 'python', text: 'writes Python', owner: null, why: 'A shared Python function would still fetch the history at request time.' },
    ],
    verdict: 'Feature Store: the count defined once, served online by shopper ID, and read point in time for training.',
  },
  practice: {
    question: 'What are we deciding? Where the card\'s recent decline count gets defined and read from.',
    scenario: 'Tycho Bank, the cards business, scores each swipe with [[declines]]. Checkout allows [[budget]] for the lookup. Training counts it [[query]], while the payments app keeps [[second]]. The app is [[go]].',
    phrases: [
      { id: 'declines', text: 'the card\'s declines in the last 24 hours', owner: 'quality', why: 'The count is built from other rows, so it should be defined once in a table that training and serving both read.' },
      { id: 'budget', text: '50 ms', owner: 'speed', why: 'Counting a day of swipes per request is too slow, and an online lookup by card ID takes milliseconds.' },
      { id: 'query', text: 'in a SQL query', owner: null, either: true, why: 'Read as background, where training counts it does not matter. Read as a pointer, it is one of 2 copies of the count, and 2 copies is the problem, so it is fair to count it either way.' },
      { id: 'second', text: 'its own running count', owner: 'quality', why: 'A second copy of the count drifts from training, which is training serving skew, so the count must live in one place.' },
      { id: 'go', text: 'written in Go', owner: null, why: 'The language is not the problem; the second copy is.' },
    ],
    verdict: 'Feature Store: the decline count defined once, served online by card ID, and read point in time for training.',
  },
};

// ---------- Level 5: what starts a retrain ----------

const BASKET = ['1 item', '2', '3', '4', '5 or more'];
const retrainPolicy: Idea = {
  id: 'retrain-policy',
  idea: 'Pick what starts a retrain from how fast the true answers arrive. Returns show up to 30 days late, so a quality trigger would fire a month late; let input drift, a change in what orders look like, start it instead. Fast labels can trigger on quality; slow, steady change suits a schedule; rare labels wait until enough have arrived.',
  nearMiss: 'Pick what starts a retrain from how fast the true answers arrive. Returns show up to 30 days late, but a quality trigger still works on time; let quality start it, not input drift, a change in what orders look like. Fast labels can trigger on quality; slow, steady change suits a schedule; rare labels wait until enough have arrived.',
  nearMissWhy: 'Quality can only be measured once the returns are in, a month later, so a broken model would run for a month. Drift shows the day the orders change.',
  runnerUp: 'Start a retrain when caught falls under 70 on newly labeled orders',
  facts: ['E18', 'E19', 'E20', 'E21', 'E22', 'E34', 'E30', 'E24'],
  part: 'A drift alert on basket size and category that starts the returns pipeline',
  attempt: {
    key: 'retrain-policy-a',
    setup: 'An order\'s return label is final 30 days later. In week 4 holiday shoppers brought bigger baskets, and caught fell from 72 to 41 in 100; nobody saw it until 3 weeks later. Retraining on its own is CT, continuous training. A drift score runs from 0, inputs like the training rows, to 1, nothing in common.',
    ask: 'What should start the retrain?',
    nudge: 'Compare how soon the baskets show the change with how soon the returns do.',
    before: only([
      hist('basket size, training orders against week 4', BASKET, { name: 'training', v: [48, 26, 13, 7, 6] }, { name: 'week 4', v: [22, 24, 20, 16, 18], tone: 'warn' }, 'Week 4 baskets are much bigger than in training.'),
      curve('returns caught in 100, by week, known 30 days later', 'week', 'caught in 100', [{ name: 'caught', pts: [72, 72, 71, 41, 41, 40, 42], tone: 'bad' }], 'Caught falls from 72 to 41 in week 4 and stays there.', { mark: { at: 3, label: 'shoppers shift' }, target: { y: 70, label: '70' } })]),
    options: [
      { id: 'quality', label: 'Start a retrain when caught falls under 70 on newly labeled orders',
        consequence: 'The right signal, a month late. Week 4\'s returns are final in week 8, so the trigger fires on day 31 of the slump.',
        sim: only([tiles(tile('Trigger fires', 'day 31', 'bad', 'within 7 days'), tile('Orders scored by a wrong model', '1.2 million', 'bad'))]) },
      { id: 'drift', label: 'Start a retrain when input drift crosses 0.3 on basket size or category',
        consequence: 'Basket size drift reads 0.44 on day 2 of week 4. The pipeline retrains with last December in the rows, the gate passes it, and it ships on day 3. Caught: 66, not 41 for 3 weeks.',
        sim: sim([n('mon', 'Drift check', 'basket size 0.44', 'warn'), n('pipe', 'Returns pipeline', 'started day 2', 'good'), n('gate', 'Gate', 'beats champion', 'good'), n('live', 'Live model', 'caught 66', 'good')],
          [e('mon', 'pipe', 2, 'warn', 'over 0.3'), e('pipe', 'gate', 2, 'good'), e('gate', 'live', 2, 'good')], undefined,
          [tiles(tile('Trigger fires', 'day 2', 'good', 'within 7 days'), tile('Caught in week 4', '66 in 100', 'good'))]) },
      { id: 'schedule', label: 'Start a retrain on the 1st of each month, on final orders',
        consequence: 'The 1st falls in week 5. It trains on orders whose returns are final, all from before the shift. Caught: 43.',
        sim: only([tiles(tile('Holiday orders in training', '0', 'bad'), tile('Caught in week 5', '43 in 100', 'bad'))]) },
    ],
    play: { kind: 'slider', prompt: 'Drag to choose when the retrain starts, and see what it can learn from at that point.', label: 'Retrain starts', start: 1, stops: [
      { value: 'Day 2', option: 'drift', readout: [{ label: 'What starts it', value: 'Basket size drift past 0.3' }, { label: 'What it waits for', value: 'Only the orders, seen as they land' }, { label: 'Holiday orders it can learn from', value: 'Last December\'s, with final returns' }] },
      { value: 'The 1st', option: 'schedule', readout: [{ label: 'What starts it', value: 'The calendar' }, { label: 'What it waits for', value: 'Orders whose returns are final' }, { label: 'Holiday orders it can learn from', value: 'None: every final order is from before the shift' }] },
      { value: 'Day 31', option: 'quality', readout: [{ label: 'What starts it', value: 'Caught under 70 on newly labeled orders' }, { label: 'What it waits for', value: 'Week 4\'s returns, final in week 8' }, { label: 'Holiday orders it can learn from', value: 'This year\'s, a month after the shift' }] },
    ] },
    correct: 'drift',
    runnerUp: 'quality',
    why: 'With labels 30 days late, a quality trigger fires a month after the harm. Inputs are known the moment an order lands, so drift in them is the early sign: a monitor alerts past a threshold, and the alert can start the pipeline. A schedule suits patterns that move slowly while labels arrive steadily.',
  },
  incidents: [
    { id: 'retrain-mature', from: 'quality', report: 'Tycho Market\'s Sunday retrain read every order up to Saturday night, 31,000 of them from the last 30 days. It counted each order with no return yet as kept, and caught fell to 58 in 100. You need the retrain to learn from labels that are right.', plain: 'Mirae found that Sunday\'s retrain learned from every order up to Saturday night, including 31,000 placed in the last 30 days, and counted each with no return yet as kept, so it caught only 58 in 100. The return window is the 30 days in which a customer can still send an order back, and order 99120 has 24 days left. A label is the answer the model learns to predict.',
      ask: 'What should you do?',
      nudge: 'Look at the return window of order 99120 and ask whether its no return label is final.',
      before: only([table('order 99120, placed 6 days ago', [...WEEK, 'return window closes'], [['99120', '$48', 'coats', 1, 'no', 'in 24 days']], { label: 4, cellTones: { '0,5': 'warn' } }), returns(232, 600)]),
      options: [
        { id: 'fresh', label: 'Keep every order up to Saturday, since fresh rows are best', consequence: 'The newest month teaches that almost nothing comes back.', sim: only([returns(232, 600)]) },
        { id: 'mature', label: 'Train only on orders whose 30 day window has closed', consequence: 'Every label is final. Caught is back to 72 in 100.', sim: only([returns(288, 641)]) },
        { id: 'drift', label: 'Retrain only when input drift crosses 0.3', consequence: 'When it fires, it reads the same unfinished labels.', sim: only([bill('Unfinished labels in training', '31,000', 'bad')]) },
      ],
      correct: 'mature', why: 'A label is the answer only once it can no longer change. Orders still inside the return window are not kept yet; leave them out of training.' },
    { id: 'retrain-quality', from: 'speed', report: 'Tycho Play\'s next level model picks each player\'s next level, and the game knows within 20 minutes whether the player finished it. On Tuesday completion fell 6 points, while input drift stayed at 0.03. You need a retrain to start within a day when the model gets worse.', plain: 'Tobi reports that Play\'s next level model, which picks each player\'s next game level, learns the answer within 20 minutes, because the game knows right away whether a player finished the level. Completion, the share of players who finish the level they were given, fell 6 points on Tuesday, while input drift, a measure of how much the inputs have changed, is only 0.03.',
      ask: 'How should you start Play\'s retrain?',
      nudge: 'Look at how fast the label arrives and whether the inputs moved.',
      before: only([tiles(tile('Label arrives', 'in 20 minutes'), tile('Completion', 'down 6 points', 'bad'), tile('Input drift', '0.03', 'idle'))]),
      options: [
        { id: 'drift', label: 'Start it when input drift crosses 0.3', consequence: 'Inputs did not move. It never fires.', sim: only([bill('Trigger fires', 'never', 'bad')]) },
        { id: 'quality', label: 'Start it when measured completion falls under target', consequence: 'Fires Wednesday morning. The retrain learns Tuesday\'s players.', sim: only([bill('Trigger fires', 'Wednesday', 'good')]) },
        { id: 'schedule', label: 'Start it each Monday on a pipeline schedule', consequence: 'Tuesday\'s drop waits 6 days for Monday\'s run.', sim: only([bill('Trigger fires', 'in 6 days', 'bad')]) },
      ],
      correct: 'quality', why: 'Drift is the early sign when labels are slow. Play\'s labels arrive in minutes and the inputs did not move, so trigger on the measured quality itself.' },
    { id: 'retrain-schedule', from: 'cost', report: 'Tycho Freight retrains its late parcel model every day, for $3,600 a month. Labels arrive every evening, and quality slips smoothly, about 1 point a month. You need to keep quality steady at the lowest retraining cost.', plain: 'Oskar, the finance partner, notes that Freight retrains its late parcel model every day for $3,600 a month, although its quality only slips about 1 point a month and labels, the confirmed delivery results, arrive every evening. The chart shows caught falling from 84 to 79 in 100 over 6 months, while the largest input drift is 0.06.',
      ask: 'What should Freight do?',
      nudge: 'Look at the chart: how fast does quality slip, and does it slip steadily?',
      before: only([curve('late parcels caught, by month', 'month', 'caught in 100', [{ name: 'caught', pts: [84, 83, 82, 81, 80, 79], tone: 'warn' }], 'A slow, even slide of one point a month.', { target: { y: 80, label: '80' } }), tiles(tile('Largest input drift, 6 months', '0.06'))]),
      options: [
        { id: 'schedule', label: 'Retrain monthly on a pipeline schedule', consequence: 'A cron schedule runs it on the 1st. Quality is reset before it slides a point.', sim: only([bill('Retraining', '$120 a month', 'good')]) },
        { id: 'drift', label: 'Retrain when Model Monitoring drift crosses 0.3', consequence: 'Drift never crosses 0.3, so the slide continues.', sim: only([bill('Trigger fires', 'never', 'bad')]) },
        { id: 'daily', label: 'Retrain each evening as the labels land', consequence: '29 of 30 retrains change nothing, for $3,600 a month.', sim: only([bill('Retraining', '$3,600 a month', 'bad')]) },
      ],
      correct: 'schedule', why: 'When patterns change slowly and labels arrive steadily, a schedule matched to the pace is enough. The pipeline scheduler runs it from a cron expression.' },
    { id: 'retrain-enough', from: 'risk', report: 'Tycho Bank\'s fraud model retrains every night. Its labels are chargebacks, and only about 40 arrive a day. A customer can be declined 1 night and approved the next. You need each new version to be steady.', plain: 'Yara, the model risk lead, says Bank\'s fraud model retrains every night, but its labels are chargebacks, money returned to a customer after a disputed charge, and only about 40 arrive a day. The chart shows each nightly version swinging up or down by about 3 in 100 caught, and a customer can be declined 1 night and approved the next.',
      ask: 'What should you do?',
      nudge: 'Look at how many new labels arrive each night and how much each version swings.',
      before: only([curve('fraud caught in 100, by night', 'night', 'caught in 100', [{ name: 'caught', pts: [84, 81, 85, 82, 86, 83], tone: 'warn' }], 'Each nightly version swings up or down by about 3.')]),
      options: [
        { id: 'schedule', label: 'Retrain nightly on each day\'s new chargebacks', consequence: 'Each version learns from 40 new frauds and swings.', sim: only([bill('Swing', '3 points', 'bad')]) },
        { id: 'enough', label: 'Retrain once 500 new frauds arrive since the last version', consequence: 'About every 2 weeks, each version learns enough new fraud to be steady.', sim: only([bill('Swing', 'under 1 point', 'good')]) },
        { id: 'drift', label: 'Retrain when fraud inputs drift over 0.3', consequence: 'Inputs are steady; the problem is too few new labels.', sim: only([bill('Trigger fires', 'rarely', 'warn')]) },
      ],
      correct: 'enough', why: 'When labels are rare, a retrain needs enough of them to learn anything new. Start it when new labeled data reaches a count, not every night.' },
    { id: 'retrain-pubsub', from: 'ops', report: 'On Saturday at 09:02 a monitoring alert on the returns model showed basket_size drift at 0.44, over 0.3. The alert went out as an email, and the retrain pipeline did not start. On call covers weekdays 9 to 5. You need the alert to start the retrain at any hour without a person.', plain: 'An on call alert says basket size drift on the returns model reached 0.44, over its 0.3 limit, but the retrain pipeline did not start. Basket size is how many items are in an order, drift measures how far new baskets differ from training, and the alert went out only as an email on a Saturday, when on call covers weekdays 9 to 5.',
      ask: 'What should you do?',
      nudge: 'Look at who is on call on a Saturday, and what the alert does after it is sent.',
      before: only([run('Saturday', [['09:02 alert', 'basket_size drift 0.44', 'warn'], ['retrain', 'not started', 'bad']]), tiles(tile('On call', 'weekdays 9 to 5'))]),
      options: [
        { id: 'manual', label: 'Turn on Model Monitoring\'s option to retrain when an alert fires', consequence: 'Model Monitoring only reports; it has no setting that starts a pipeline. The email goes out and nothing starts until Monday.', sim: only([bill('Retrain starts', 'Monday', 'bad')]) },
        { id: 'pubsub', label: 'Route the alert to a Pub/Sub topic with a Cloud Run function subscribed', consequence: 'The run starts at 09:03 with the alert\'s details as parameters.', sim: only([bill('Retrain starts', '09:03 Saturday', 'good')]) },
        { id: 'schedule', label: 'Run the retrain pipeline on an hourly schedule', consequence: '168 runs a week to catch one alert.', sim: only([bill('Runs a week', '168', 'bad')]) },
      ],
      correct: 'pubsub', why: 'A pipeline run can start from an event: a Pub/Sub message triggers a Cloud Run function that creates the pipeline job with the message\'s parameters.' },
    { id: 'retrain-two', from: 'speed', report: 'Holiday baskets are arriving, as every December. The returns pipeline runs on the 1st of each month and trains on every order up to the night before. A return can come 30 days after its order. Last year the slump ran 3 weeks before anyone saw it. You need the December shift met within days, by a model that learns from labels that are right.', plain: 'Tobi expects holiday baskets again this December, as every year, while the returns pipeline runs only on the 1st of each month and learns from every order up to the night before. A return can arrive 30 days after its order, last year\'s slump went unseen for 3 weeks, and basket size drift today is already 0.44. A label is the answer the model learns to predict.',
      ask: 'Which 2 changes should you make?',
      nudge: 'There are 2 separate problems, one about when the run starts and one about which orders it learns from.',
      before: only([tiles(tile('Next run', 'the 1st, in 3 weeks'), tile('Orders from the last 30 days', '31,000'), tile('Basket size drift today', '0.44'))]),
      options: [
        { id: 'drift', label: 'Start the run when basket size drift crosses 0.3', consequence: 'It starts on day 2 and trains on 31,000 recent orders whose returns have not come yet, all counted as kept. Caught: 58 in 100.', sim: only([tiles(tile('Run starts', 'day 2'), tile('Caught', '58 in 100', 'bad', '70 or more'))]) },
        { id: 'mature', label: 'Train only on orders whose 30 day window has closed', consequence: 'Every label is final, last December\'s included. The run still waits for the 1st, 3 weeks into the slump: caught 43 until then.', sim: only([tiles(tile('Run starts', 'day 21'), tile('Caught', '43 in 100', 'bad', '70 or more'))]) },
        { id: 'quality', label: 'Start the run when caught falls under 70 on labeled orders', consequence: 'This month\'s orders get final labels 30 days later, so it fires on day 31 of the slump.', sim: only([bill('Run starts', 'day 31', 'bad')]) },
        { id: 'daily', label: 'Retrain every night on every order up to the night before', consequence: 'Fast, at 30 runs and $630 a month, and each run learns that recent orders never come back: caught 58.', sim: only([tiles(tile('Runs a month', '30'), tile('Caught', '58 in 100', 'bad', '70 or more'))]) },
      ],
      correct: 'drift', also: 'mature', why: '2 questions, 2 answers. Inputs move at once, so drift starts the run in days. Labels settle in 30 days, so the run learns only from closed orders, last December\'s holiday baskets among them. Together: caught 71 by day 3.' },
    { id: 'retrain-exam-freight', exam: true, from: 'cost', report: 'Tycho Freight\'s delivery time model learns from parcels whose delivery is confirmed the same evening, so new labels arrive every day. Accuracy slides slowly as road works and seasons change. A retrain costs $120 of compute, and the training data is 4 TB in BigQuery. You need the delivery day right for at least 82 in 100 parcels, as the retailer contract requires, within an ML budget of $300 a month.', plain: 'Oskar, the finance partner, notes that Freight\'s delivery time model slowly gets less accurate as road works and seasons change, and its retailer contract requires at least 82 in 100 delivery days to be predicted right. A retrain costs $120 against a $300 monthly ML budget, and labels (the answers the model learns to predict) arrive every day because deliveries are confirmed the same evening.',
      ask: 'What should you do?',
      nudge: 'Look at the chart for how fast quality slides, then at the contract line and the budget.',
      before: only([curve('delivery day right, in 100, by month after a retrain', 'month', 'right in 100', [{ name: 'right', pts: [84, 83, 82, 81, 80, 79], tone: 'warn' }], 'One point lower each month after a retrain.', { target: { y: 82, label: '82' } }), tiles(tile('Largest input drift, 6 months', '0.08'), tile('Retrain', '$120'))]),
      options: [
        { id: 'schedule', label: 'Schedule a monthly run with the Agent Platform Pipelines scheduler', consequence: 'Each month starts back at 84 and never falls under 83. $120 a month.', sim: only([tiles(tile('Lowest month', '83 in 100', 'good', '82'), tile('Cost', '$120 a month', 'good', '$300'))]) },
        { id: 'quarterly', label: 'Schedule a run once a quarter with the Pipelines scheduler', consequence: '$40 a month, and in the third month it reads 81, under the contract.', sim: only([bill('Lowest month', '81 in 100', 'bad', '82')]) },
        { id: 'drift', label: 'Start a run whenever input drift crosses Model Monitoring\'s 0.3', consequence: 'The roads change and the inputs barely move: the largest drift in 6 months is 0.08, so it never fires.', sim: only([bill('Trigger fires', 'never', 'bad')]) },
        { id: 'nightly', label: 'Start a run each night, as that day\'s labels land', consequence: 'Always fresh, never under 84, and 30 runs a month cost $3,600 against a $300 budget.', sim: only([bill('Cost', '$3,600 a month', 'bad', '$300')]) },
      ],
      correct: 'schedule', why: 'Labels arrive steadily and quality slides one point a month, so a schedule matched to that pace keeps it over 82 at the least cost. A nightly run is fresher than needed and far over budget, and a quarterly one dips under 82. Drift is the early sign only when the inputs move. 4 TB of data does not change the trigger.' },
    { id: 'retrain-exam-bank', exam: true, from: 'speed', report: 'Tycho Bank\'s loan default model learns whether each loan was repaid, which takes 12 months to know. When interest rates move, applicants\' income and debt figures shift within days. Kepler\'s on call rota covers weekdays 9 to 5. The pipeline runs on Agent Platform Pipelines and takes 2 hours. You need a retrain started within a day of such a shift, at any hour, without waiting for a person.', plain: 'Tobi says Bank\'s loan default model, which predicts whether a borrower will repay, only learns the true outcome of each loan after 12 months, yet applicants\' income and debt figures move within days of an interest rate change (debt_ratio in the log is debt compared with income). The bank wants a retrain started within a day of such a shift, at any hour, and the on call rota covers only weekdays 9 to 5.',
      ask: 'What should you do?',
      nudge: 'Look at how long the true label takes to arrive, and when someone is awake to react.',
      before: only([run('the last rate change', [['Fri 18:05', 'rate change announced'], ['Sun 11:20', 'debt_ratio drift 0.41, alert emailed', 'warn'], ['Mon 09:30', 'retrain started by hand', 'bad']]), tiles(tile('Label known after', '12 months'))]),
      options: [
        { id: 'pubsub', label: 'Route the drift alert through Pub/Sub to a function that starts the run', consequence: 'On Sunday the run starts at 11:21 with the alert\'s details as parameters, and is done by 13:30.', sim: only([bill('Alert to retrain', '1 minute', 'good', 'within a day')]) },
        { id: 'quality', label: 'Start the run when repayment predictions fall under target on newly labeled loans', consequence: 'Loans are labeled a year later, so the trigger fires a year after the shift.', sim: only([bill('Shift to retrain', '12 months', 'bad', 'within a day')]) },
        { id: 'page', label: 'Turn on Model Monitoring\'s option to retrain when drift crosses 0.3', consequence: 'Model Monitoring only reports; it has no setting that starts a pipeline. Sunday\'s email waits for on call on Monday at 9: 46 hours.', sim: only([bill('Shift to retrain', '46 hours', 'bad', 'within a day')]) },
        { id: 'weekly', label: 'Schedule a weekly run with the Agent Platform Pipelines scheduler', consequence: 'No person needed, and a shift on Saturday waits for Friday\'s run: 6 days, not one.', sim: only([bill('Shift to retrain', 'up to 7 days', 'bad', 'within a day')]) },
      ],
      correct: 'pubsub', why: 'Labels a year late rule out a quality trigger, so drift starts the retrain. To start it at any hour with nobody awake, the alert goes to Pub/Sub and a function creates the pipeline run. A weekly schedule can miss the day by 6, and Model Monitoring only sends the alert; something must turn it into a run.' },
    { id: 'retrain-x-gcs', exam: true, from: 'speed', report: 'Tycho Freight\'s partner carriers send confirmed delivery times as CSV files to a Cloud Storage bucket, 2 to 5 times a week at no set hour. The retraining pipeline runs every night at 2 am, so a file that lands at 3 am waits nearly a day. A run with no new file wastes 40 minutes of GPU time. You need each file to start the pipeline within 15 minutes of landing, without a service that runs all week.', plain: 'Tobi says Freight\'s partner carriers send confirmed delivery times as CSV files, plain text tables, to a Cloud Storage bucket, a folder in Google\'s file storage, 2 to 5 times a week at no set hour, and a file that lands at 3 am has waited nearly a day for the 2 am run. Each file should start the retraining within 15 minutes, and a run with no new file wastes 40 minutes of GPU time.',
      ask: 'What should you do?',
      nudge: 'Look at what happens when a file lands at 3 am, and what a run costs when no new file has landed.',
      before: only([table('files landed, last week', ['file', 'landed', 'run started'], [['carrier_a.csv', 'Mon 03:12', 'Tue 02:00'], ['carrier_b.csv', 'Wed 15:40', 'Thu 02:00'], ['carrier_c.csv', 'Sat 09:05', 'Sun 02:00']], { cellTones: { '0,2': 'bad', '1,2': 'bad', '2,2': 'bad' } })]),
      options: [
        { id: 'event', label: 'Add a trigger on new files in the bucket that starts the pipeline through a Cloud Run function', consequence: 'Each new file fires an Eventarc trigger; the function creates the pipeline run with the file\'s name as a parameter. Runs start within a minute, and only when a file lands.', sim: only([tiles(tile('Run starts after a file', 'under 1 minute', 'good', '15 minutes'), tile('Runs with no new file', '0', 'good', '0'))]) },
        { id: 'often', label: 'Set the pipeline scheduler to run every 15 minutes', consequence: 'Files wait at most 15 minutes, and about 670 runs a week find no new file: 450 hours of GPU time wasted.', sim: only([tiles(tile('Runs with no new file', 'about 670 a week', 'bad', '0'))]) },
        { id: 'airflow', label: 'Use an Airflow sensor on Managed Service for Apache Airflow that watches the bucket and starts each run', consequence: 'Runs start on time, and the environment bills every hour of the week to watch one bucket. Finance says no.', sim: only([bill('Service billed', '168 hours a week', 'bad', 'none new')]) },
        { id: 'build', label: 'Add a Cloud Build trigger on the repository that holds the training pipeline code', consequence: 'It fires when code changes, not when data lands. A new file starts nothing.', sim: only([tiles(tile('Runs started by a new file', '0', 'bad', 'every file'))]) },
      ],
      correct: 'event', why: 'When new data arrives as files, the file itself can start the run: an Eventarc trigger on Cloud Storage object events calls a Cloud Run function, which creates the pipeline run. Nothing runs between files. A tight schedule runs hundreds of empty retrains, an Airflow environment bills all week, and a build trigger watches code, not data.' },
  ],
  clue: {
    question: 'What are we deciding? What should start a retrain.',
    scenario: 'Returns arrive [[late]]. Shoppers change [[twice]], and the change [[inputs]]. Market has [[years]] of orders, and a pipeline run costs [[cost]].',
    phrases: [
      { id: 'late', text: 'up to 30 days after the order', owner: 'quality', why: 'A quality check needs the real outcomes, and outcomes a month late make a quality trigger a month late.' },
      { id: 'inputs', text: 'shows in basket size within days (for example the average basket moves from 3 items to 5)', owner: 'speed', why: 'The inputs are known at once, so a shift in them is the early sign.' },
      { id: 'twice', text: 'twice a year', owner: null, why: 'How often shoppers change does not say when. The trigger must fire when it happens.' },
      { id: 'years', text: '2 years', owner: null, why: 'How much history there is does not pick what starts a retrain.' },
      { id: 'cost', text: '$21', owner: null, either: true, why: 'Read as background, cheap runs make any trigger affordable, so timing decides. Read as a pointer, a run this cheap means an early trigger that sometimes fires for nothing costs little, so it is fair to count it either way.' },
    ],
    verdict: 'Retrain when input drift crosses the threshold; the labels come too late to start it.',
  },
  practice: {
    question: 'What are we deciding? What should start a retrain of the loan model.',
    scenario: 'Tycho Bank, the cards business, scores small loans. Whether a loan is repaid is known [[slow]]. When a new store partner joins, [[shift]]. The bank has [[hist]], and [[quick]].',
    phrases: [
      { id: 'slow', text: '6 months later', owner: 'quality', why: 'A quality trigger needs real outcomes, and outcomes 6 months late would start the retrain 6 months after the harm.' },
      { id: 'shift', text: 'applicant incomes shift within a week (for example the typical income drops from $58,000 to $41,000)', owner: 'speed', why: 'Inputs are known at once, so a drift monitor sees the shift within days and its alert can start the pipeline.' },
      { id: 'hist', text: '8 years of loans', owner: null, why: 'How much history there is does not pick what starts a retrain.' },
      { id: 'quick', text: 'a retrain takes 20 minutes', owner: null, why: 'A quick retrain makes any trigger affordable, so timing decides, not run time.' },
    ],
    verdict: 'Retrain when input drift crosses the threshold; repayments come too late to start it.',
  },
};

// ---------- Level 6: CI, CD and CT ----------

const cicdCt: Idea = {
  id: 'cicd-ct',
  idea: '3 loops, 3 triggers. A code commit starts CI (continuous integration): Cloud Build tests the feature code and builds the step images into Artifact Registry, and CD (continuous delivery) deploys the pipeline itself, to test and then production. New data or drift starts CT (continuous training): the pipeline retrains the model.',
  nearMiss: '3 loops, 3 triggers. A code commit starts CT (continuous training): Cloud Build tests the feature code and builds the step images into Artifact Registry, and CD (continuous delivery) deploys the pipeline itself, to test and then production. New data or drift starts CI (continuous integration): the pipeline retrains the model.',
  nearMissWhy: 'A code change is checked by CI; CT is the pipeline retraining on new data. Swapped, a commit would retrain the model and new data would rerun the code tests.',
  runnerUp: 'Let the Sunday retrain be the test',
  facts: ['E23', 'E24', 'E25', 'E18', 'E27'],
  part: 'A Cloud Build trigger: test, build into Artifact Registry, deploy the pipeline to test then production',
  attempt: {
    setup: 'Kepler changes the returns pipeline code twice a week; each Sunday run retrains the model. On Thursday an engineer renamed a column in the price band code, compiled it on a laptop and uploaded it. Nothing ran it until Sunday at 2:03, when the train step failed.',
    ask: 'What do you add?',
    nudge: 'Look at when the broken change first ran, and ask when you would want it to run first.',
    before: only([
      run('Sunday, returns-weekly', [['02:00 pull', 'done'], ['02:03 train', 'KeyError: price_band', 'bad'], ['pipeline', 'failed; champion unchanged', 'warn']], 'This is Sunday\'s weekly run. The pull finished, then the train step stopped 3 minutes later with a KeyError, which means the code asked for a column called price_band and did not find it. Champion unchanged means the model already live was left in place.'),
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
    play: { kind: 'order', prompt: 'Order a code change\'s path so a break is found as early as it can.', wrong: 'ct', answer: ['commit', 'test', 'deploy', 'sunday'], blocks: [
      { id: 'commit', text: 'An engineer commits a change to the pipeline code' },
      { id: 'test', text: 'Cloud Build runs the tests on the feature code' },
      { id: 'deploy', text: 'The compiled pipeline and its step images are deployed' },
      { id: 'sunday', text: 'Sunday at 2:00, the pipeline retrains the returns model' },
    ] },
    correct: 'cloudbuild',
    runnerUp: 'ct',
    why: 'In ML, CI tests the feature code and how the steps fit together on each commit, and CD deploys the pipeline, first to test. CT is the pipeline retraining on its own trigger. A Sunday retrain tests the model, not the code, and finds a broken commit days late, in production.',
  },
  incidents: [
    { id: 'ci-data', from: 'job', report: 'A week of Tycho Market orders has passed its 30 day window, so 280,000 orders now have final labels. No pipeline code has changed since the last release. You need the returns model to learn from the new orders.', plain: 'The team was asked what should run now that a week of orders has passed its 30 day window, which means every return that will ever come has come. No code has changed, and 280,000 orders now have final results. A label is the answer the model learns to predict.',
      ask: 'What should you do?',
      nudge: 'Look at the tiles: no code changed, but the data did.',
      before: only([tiles(tile('Code changed', 'no'), tile('New final orders', '280,000'))]),
      options: [
        { id: 'cloudbuild', label: 'Run the Cloud Build trigger to test, build and push the step images', consequence: 'Rebuilds the same images and tests the same code. The model is not retrained.', sim: only([bill('Model retrained', 'no', 'bad')]) },
        { id: 'ct', label: 'Run the training pipeline: validate, train, gate, deploy', consequence: 'Continuous training: the pipeline validates the rows, trains, and the gate compares with the champion.', sim: only([bill('Model retrained', 'yes, by the pipeline', 'good')]) },
        { id: 'stages', label: 'Redeploy the pipeline to test, then to production', consequence: 'The same pipeline deployed twice, with 0 code changes. The model is not retrained.', sim: only([bill('Model retrained', 'no', 'bad')]) },
      ],
      correct: 'ct', why: 'Cloud Build is the usual answer to a change. This change is new data, not code, so it starts CT, the pipeline\'s own retrain.' },
    { id: 'ci-stages', from: 'risk', report: 'On Friday Tycho Bank deployed a pipeline change straight to production. By Saturday the pipeline had trained the fraud model on bank.swipes_test, a table meant for testing, and deployed it. You need a change like this caught before it reaches production.', plain: 'Yara, the model risk lead, reports that Bank pushed a pipeline change straight to production on Friday, and by Saturday the fraud model, version 9, had been trained on bank.swipes_test, a table meant for testing, and deployed. Production means the live system that customers depend on.',
      ask: 'What should you change?',
      nudge: 'Look at which table the production run read, and ask where that mistake could first have been seen.',
      before: only([run('fraud pipeline, Friday', [['change', 'deployed to production', 'bad'], ['Saturday', 'fraud v9 trained on bank.swipes_test', 'bad']])]),
      options: [
        { id: 'stages', label: 'Deploy each change to test, then staging, first', consequence: 'In test the run reads bank.swipes_test and a reviewer sees it. Production never gets the change.', sim: only([bill('Reached production', 'no', 'good')]) },
        { id: 'validate', label: 'Add a data validation step after the pull', consequence: 'bank.swipes_test has the same columns and plausible values: 0 anomalies. The wrong table passes.', sim: only([bill('Anomalies found', '0', 'bad')]) },
        { id: 'evalgate', label: 'Raise the evaluation gate\'s bar before deploy', consequence: 'The test table is small and easy. v9 had a high AUC on it.', sim: only([bill('Gate', 'passed v9', 'bad')]) },
      ],
      correct: 'stages', why: 'CD deploys the training pipeline, which then deploys models, so it goes to a test environment and then staging first.' },
    { id: 'ci-trigger', from: 'speed', report: 'Tycho Play starts its builds by hand from laptops with gcloud builds submit, when someone remembers. Last Tuesday\'s fix was merged that day but shipped Friday. You need every merged change built within minutes, without anyone having to remember.', plain: 'Tobi told Play\'s studio a fix would ship Wednesday, but builds are started by hand from laptops with gcloud builds submit, a command that packages the code, and Tuesday\'s fix reached production only on Friday. A build packages code into something that can run.',
      ask: 'What should you do?',
      nudge: 'Compare the day the fix was merged with the day it shipped, and ask what depends on someone remembering.',
      before: only([tiles(tile('Fix merged', 'Tuesday'), tile('Fix shipped', 'Friday', 'bad', 'Wednesday'))]),
      options: [
        { id: 'checklist', label: 'Create a manual Cloud Build trigger that whoever merges runs', consequence: 'Same build every time, started only when someone remembers: 1 merge in 4 waits days.', sim: only([bill('Builds forgotten', '1 in 4', 'bad')]) },
        { id: 'schedule', label: 'Schedule a build every Monday morning', consequence: 'Tuesday\'s fix waits 6 days for Monday\'s build, and ships the next Monday.', sim: only([bill('Days to ship', '6', 'bad')]) },
        { id: 'trigger', label: 'Create a build trigger on pushes to the repository', consequence: 'Each push starts a build within a minute. Tuesday\'s fix ships Tuesday.', sim: only([bill('Fix shipped', 'Tuesday', 'good', 'Wednesday')]) },
      ],
      correct: 'trigger', why: 'A build trigger starts a build when code changes in a connected repository, so nobody has to remember.' },
    { id: 'ci-tests', from: 'quality', report: 'For a week, Kepler\'s price band code returned bands 0 to 3 instead of 1 to 3, and every model since learned from it. You need a bug like this caught before the code ships.', plain: 'Mirae found that Kepler\'s price band code, which sorts each order\'s price into a band numbered 1 to 3, returned bands 0 to 3 for a week, so every model since learned from shifted bands. The table shows a $12 order that should get band 1 and got 0.',
      ask: 'What should you do?',
      nudge: 'Look at the table, where the code gave the wrong band for every row, and ask which check compares it with an expected answer.',
      before: only([table('price bands', ['price', 'expected', 'code gave'], [['$12', 1, 0], ['$34', 2, 1]], { rowTones: ['bad', 'bad'] })]),
      options: [
        { id: 'validate', label: 'Add a data validation check that price bands stay within 1 to 3 in the training rows', consequence: 'It finds band 0 on Sunday\'s run, after the code has already shipped.', sim: only([bill('Anomaly found', 'no', 'bad')]) },
        { id: 'evalgate', label: 'Raise the evaluation gate\'s bar before deploy', consequence: 'Every model learned the same shifted bands and scored within a point. The gate passed them all.', sim: only([bill('Models blocked', '0', 'bad')]) },
        { id: 'cloudbuild', label: 'Add a unit test for the price band code to the build', consequence: 'The test asks $12 for band 1, gets 0, and fails the build before the code ships.', sim: only([bill('Bug found', 'on the commit', 'good')]) },
      ],
      correct: 'cloudbuild', why: 'Feature code is code: CI tests it on every commit. Data checks see the rows, the gate sees the model, and neither sees a bug that shifts every row the same way.' },
    { id: 'ci-ar', from: 'cost', report: 'Kepler\'s step images are built in 4 places: 3 laptops and one VM. 2 builds of the same commit can differ, and a day a month goes to finding out why. You need every image built the same way and stored in one place.', plain: 'Oskar, the finance partner, notes that Kepler\'s step images, the packaged programs each pipeline step runs in, are built in 4 places, 3 laptops and one VM, which is a virtual computer. 2 builds of the same code can differ, and a day a month goes to finding out why.',
      ask: 'What should you do?',
      nudge: 'Count the places that build the images, and ask what one place building from the repository would fix.',
      before: only([tiles(tile('Places images are built', '4', 'bad'), tile('Time lost', '1 day a month', 'warn'))]),
      options: [
        { id: 'ar', label: 'Build with Cloud Build and store in Artifact Registry', consequence: 'One place builds, one place stores. The pipeline names the exact image it runs.', sim: only([table('Artifact Registry', ['image', 'tag'], [['steps/train', 'commit 9e2a']], { rowTones: ['good'] })]) },
        { id: 'stages', label: 'Pin library versions in each Dockerfile, and build anywhere', consequence: 'Same libraries, and images are still built and pushed from 4 places, with no one store.', sim: only([bill('Places images are built', '4', 'bad')]) },
        { id: 'script', label: 'Write one shared build script that every laptop runs', consequence: 'The same script on 4 machines with different library versions: builds still differ 1 time in 3.', sim: only([bill('Builds that differ', '1 in 3', 'bad')]) },
      ],
      correct: 'ar', why: 'Cloud Build runs builds in containers from the repository and pushes images to Artifact Registry, one store that CI/CD systems read from.' },
    { id: 'ci-two', from: 'ops', report: 'Kepler\'s returns pipeline had a bad month. A renamed column first ran in Sunday\'s production retrain, and failed it. On another Saturday a drift alert fired at 9:02, and the retrain started Monday, when Mirae read her email. You need broken code caught before production, and drift alerts that start the retrain on their own.', plain: 'An on call report from Kepler\'s returns pipeline lists 2 failures in 1 month: a renamed column uploaded from a laptop first ran in Sunday\'s real retrain and failed it, and a drift alert emailed on a Saturday started a retrain only on Monday when Mirae read her email. KeyError price_band means the code asked for a column named price_band and did not find it.',
      ask: 'Which 2 actions should you take?',
      nudge: 'There are 2 failures here, and each one is started by something different: a code change and a drift alert.',
      before: only([run('returns-weekly, this month', [['Thu 3, 14:10', 'commit built on a laptop, uploaded'], ['Sun 6, 02:03', 'train failed: KeyError price_band'], ['Sat 19, 09:02', 'basket_size drift 0.44, alert sent by email'], ['Mon 21, 08:40', 'retrain started by hand']])]),
      options: [
        { id: 'cloudbuild', label: 'Add a Cloud Build trigger that tests and builds each commit', consequence: 'The next rename fails its test on the commit, in 3 minutes. Saturday\'s alerts still wait in an inbox until Monday, 2 days.', sim: only([bill('Alert to retrain', '2 days', 'bad')]) },
        { id: 'pubsub', label: 'Send the alert to Pub/Sub, where a function starts the run', consequence: 'Saturday\'s alert starts the retrain at 9:03. Code changes still first run in Sunday\'s production retrain.', sim: only([bill('Commits tested before Sunday', '0', 'bad')]) },
        { id: 'daily', label: 'Retrain every night, so code and data are checked daily', consequence: 'A broken commit now fails in production within a day, and drift waits up to 24 hours. 30 runs a month, $630.', sim: only([bill('Broken commits found', 'in production', 'bad')]) },
        { id: 'evalgate', label: 'Add a stricter evaluation gate before deploy', consequence: 'The gate judges models. A broken commit never makes one, and an alert in an inbox starts 0 runs.', sim: only([bill('Gate reached', 'no', 'bad')]) },
      ],
      correct: 'cloudbuild', also: 'pubsub', why: '2 loops, 2 triggers. A commit starts CI: Cloud Build tests it before it ships. Drift starts CT: the alert goes to Pub/Sub and a function starts the pipeline run. A nightly retrain only moves both failures closer, still in production.' },
    { id: 'ci-exam-play', exam: true, from: 'ops', report: 'Tycho Play\'s pipeline code lives in GitHub, and about 5 changes are merged each week. Engineers build the step images on their laptops and push them by hand, and 2 builds of the same commit have behaved differently. Play\'s ML team is 3 people. You need every merge tested within minutes and each image traced to one commit, with no build servers to patch.', plain: 'Play\'s 3 person ML team merges about 5 changes a week to its pipeline code in GitHub, a website that stores code, and builds the step images, the packaged programs each step runs in, on laptops, so 2 builds of the same code have behaved differently. The studio wants each merge tested within minutes and each image tied to one commit, a saved version of the code, with no build servers to patch.',
      ask: 'Which approach meets these requirements?',
      nudge: 'Check each requirement in turn: minutes, one commit per image, and no servers.',
      before: only([table('step images, last month', ['image', 'built on', 'commit'], [['steps/train:latest', 'laptop 1', 'unknown'], ['steps/train:latest', 'laptop 2', 'unknown'], ['steps/eval:v3', 'build VM', '4c1e']], { cellTones: { '0,2': 'bad', '1,2': 'bad' } })]),
      options: [
        { id: 'cloudbuild', label: 'Add a Cloud Build trigger per push that tags each image with its commit', consequence: 'A merge is tested in 4 minutes, and every image in the registry names its commit. There is no server to patch.', sim: only([table('Artifact Registry', ['image', 'tag'], [['steps/train', 'commit 9e2a']], { rowTones: ['good'] })]) },
        { id: 'jenkins', label: 'Run a Jenkins server on a Compute Engine VM that tests and builds each merge', consequence: 'Tested in minutes and tagged by commit, and a VM, Jenkins and its plugins for 3 people to patch every month.', sim: only([bill('Build servers to patch', '1', 'bad', '0')]) },
        { id: 'nightly', label: 'Schedule a Cloud Build run each night that builds what is on main', consequence: 'Reproducible, and a merge at 10 am waits 14 hours for its test.', sim: only([bill('Merge to test', 'up to 24 hours', 'bad', 'minutes')]) },
        { id: 'latest', label: 'Add a Cloud Build trigger per merge that pushes each image as latest', consequence: 'Tested in minutes on Google\'s machines, and every build overwrites latest. A run from last Tuesday cannot say which commit its image came from.', sim: only([table('Artifact Registry', ['image', 'tag'], [['steps/train', 'latest']], { rowTones: ['bad'] })]) },
      ],
      correct: 'cloudbuild', why: 'A build trigger tests each push within minutes, Cloud Build runs each step in a container on Google\'s machines, and Artifact Registry keeps the image under its commit. Tagging only latest loses that trace, Jenkins is a server to patch, and a nightly build waits hours. Team size does not change it.' },
    { id: 'ci-exam-bank', exam: true, from: 'risk', report: 'Tycho Bank\'s fraud pipeline retrains and deploys the fraud model by itself each week. Cloud Build already tests each commit and pushes the step images to Artifact Registry. Last Friday a tested change pointed the pull step at a staging table, went straight to the production pipeline, and Saturday\'s run deployed a model trained on it. About 10 commits arrive each week. You need each change to run in a test project, then staging, and to reach production only when a named approver releases it.', plain: 'Yara says that last Friday a change to Bank\'s fraud pipeline passed its tests, went straight to production, and by Saturday had trained a model on a staging table, a copy of data used for rehearsal. The change policy in the table says each change must run first in a test project and then staging, and that a named person must release it to production.',
      ask: 'What should you do?',
      nudge: 'Compare the 2 rules in the policy table with what the log shows happened on Friday.',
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
    question: 'What are we deciding? How pipeline code gets tested and shipped.',
    scenario: 'Kepler [[commits]] for the returns pipeline. Last month [[broke]]. The pipeline also [[sunday]]. The team [[six]] and keeps code [[github]].',
    phrases: [
      { id: 'commits', text: 'changes pipeline code twice a week', owner: 'cost', why: 'Each change needs tests and a build, which is CI (checking every change automatically) on Cloud Build.' },
      { id: 'broke', text: 'an untested change broke a Sunday run', owner: 'quality', why: 'The break should have been caught when the change was committed, not in production.' },
      { id: 'sunday', text: 'retrains itself on drift (starts a new training run when the incoming orders stop looking like the old ones)', owner: null, why: 'Retraining on drift is CT (continuous training), and it tests models, not code.' },
      { id: 'six', text: 'has 6 people', owner: null, why: 'Team size does not change how code is tested and shipped.' },
      { id: 'github', text: 'in an online code store', owner: null, either: true, why: 'Read as background, Cloud Build connects to the repository wherever it lives. Read as a pointer, the code sits in a repository the trigger can watch for each commit, so it is fair to count it either way.' },
    ],
    verdict: 'A Cloud Build trigger: test and build on each commit, deploy the pipeline to test then production; the pipeline retrains on its own trigger.',
  },
  practice: {
    question: 'What are we deciding? How Freight\'s pipeline code gets tested and shipped.',
    scenario: 'Tycho Freight, the delivery service, has 3 engineers who [[daily]]. Last week [[typo]]. The pipeline [[retrain]]. Freight [[test]], and the team [[chat]].',
    phrases: [
      { id: 'daily', text: 'commit feature code every day', owner: 'quality', alt: 'cost', why: 'Every commit needs its tests and a build, which is CI on Cloud Build.' },
      { id: 'typo', text: 'a typo in a feature step reached production', owner: 'risk', alt: 'quality', why: 'The typo should have failed a test at commit time, before the pipeline was deployed to production.' },
      { id: 'retrain', text: 'retrains itself when new parcels arrive', owner: null, why: 'Retraining on new data is CT, and it tests the model, not the code.' },
      { id: 'test', text: 'already has a test project', owner: null, either: true, why: 'Read as background, a test project does not test anything by itself. Read as a pointer, it is where CD deploys the pipeline before production, so it is fair to count it either way.' },
      { id: 'chat', text: 'talks in Google Chat', owner: null, why: 'How the team talks does not change how code is tested and shipped.' },
    ],
    verdict: 'A Cloud Build trigger: test and build on each commit, deploy the pipeline to test then production; the pipeline retrains on its own trigger.',
  },
};

// ---------- Launch: Market's returns model, rebuilt as a pipeline ----------

// Game prices: monthly, scaled for Kepler. Real prices depend on volume and region.
const FAST = new Set(['nightly', 'weekly', 'drift']);
// Expected loss, from the brief's own figures. Shoppers shift 3 times a year, and each day the old version scores after a shift
// costs Market about $1,800 in returns ($38,000 for 3 wrong weeks). A broken export, twice a year, costs $3,000 to trace.
const SHIFTS = 3, WRONG_DAY = 1800, EXPORTS = 2, EXPORT_COST = 3000;
/** Days the old version scores after a shift, on average, for each way of starting a retrain. By hand: 19. */
const WRONG_DAYS: Record<string, number> = { nightly: 2, weekly: 4, drift: 3, quality: 31, monthly: 15 };
const shiftLoss = (days: number) => Math.round((SHIFTS * days * WRONG_DAY) / 12);
const EXPORT_LOSS = Math.round((EXPORTS * EXPORT_COST) / 12);
const checksRows = (gate: string | null | undefined) => gate === 'data' || gate === 'both';
const pipelineLoss = (p: Picks, days = p.orch === 'hand' ? 19 : WRONG_DAYS[p.trigger!] ?? 0, exports = true) =>
  shiftLoss(days) + (exports && !checksRows(p.gate) ? EXPORT_LOSS : 0);
const price = (k: string, id: string) => launch.columns.find(c => c.key === k)!.options.find(o => o.id === id)!.cost;
// Money hints: every figure comes from the option prices and the losses above, so a hint cannot drift from the bill.
const airflowTip = () => `An Airflow environment bills all month for a job that runs a few times. Pipelines bills per run, ${usd(price('orch', 'airflow') - price('orch', 'kfp'))} less.`;
const checksTip = () => `Without data checks, each broken export trains a version on bad rows: ${EXPORTS} a year at ${usd(EXPORT_COST)} is ${usd(EXPORT_LOSS)} a month, against ${usd(price('gate', 'both') - price('gate', 'eval'))} for the checks.`;
const weeklyTip = () => `A Sunday run leaves the old version scoring ${WRONG_DAYS.weekly} days after a shift on average, a drift trigger ${WRONG_DAYS.drift}. ${WRONG_DAYS.weekly - WRONG_DAYS.drift} day at ${usd(WRONG_DAY)}, ${SHIFTS} times a year, is ${usd(shiftLoss(WRONG_DAYS.weekly) - shiftLoss(WRONG_DAYS.drift))} a month, against ${usd(price('trigger', 'drift') - price('trigger', 'weekly'))} for the trigger.`;
const SPEED_OK: Record<string, string> = {
  nightly: 'Retrained the night after any shift, through the gate by morning.',
  weekly: 'Retrained the Sunday after a shift: within 7 days.',
  drift: 'Drift crossed 0.3 on day 2 of the spring shift; the new version cleared the gate on day 3.',
};

const launch: LaunchSpec = {
  brief: 'Market takes 40,000 orders a day, and about 4 in 100 come back, up to 30 days after the order. The returns model is a logistic regression with TRANSFORM in BigQuery ML, scored every 15 minutes. About 1 retrain in 5 comes out worse than the model it would replace. Shoppers shift about 3 times a year, and the shift shows in basket size within days; each day the old version keeps scoring after a shift costs Market about $1,800 in returns. When they shift, Market wants a new version trained and through the gate within 7 days. Kepler changes the pipeline code twice a week. The shop\'s export has changed without warning twice this year, and each time the bad rows took a week to trace: about $3,000 of the team\'s time. Mirae judges every version on the same 10,000 test set orders.',
  checks: {
    job: 'Asked: a returns model that retrains itself, from pipeline code tested before it runs in production.',
    quality: 'At least 70 of every 100 returns caught on the same 10,000 test set orders, 30 of 100 flags real, and no version shipped that does worse than the champion. Where did each number come from?',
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
      { id: 'eval', name: 'Evaluation gate against the champion', short: 'Gate on champion', desc: 'Same test set orders; ships only if better.', cost: 20, managed: 2, care: 2 },
      { id: 'none', name: 'No checks', short: 'None', desc: 'Every new version deploys.', cost: 0, managed: 1, care: 0 },
      { id: 'both', name: 'Data validation and the evaluation gate', short: 'Data checks and gate', desc: 'Stops bad rows, then worse models.', cost: 35, managed: 2, care: 3 } ] },
    { key: 'trigger', node: 'trig', title: 'What starts a retrain', options: [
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
    else quality = { ok: true, why: 'Caught 72 of 100 on the same test set orders, 31 of 100 flags real. 2 worse versions were held at the gate.' };
    let speed: Mark;
    let lane = 'late';
    if (hand) { speed = { ok: false, why: 'Retrained when Mirae had a free Sunday: 19 days after the spring shift.' }; lane = 'hand'; }
    else if (FAST.has(p.trigger!)) { speed = { ok: true, why: SPEED_OK[p.trigger!] }; lane = 'fast'; }
    else if (p.trigger === 'quality') speed = { ok: false, why: 'Caught can only fall once returns arrive, 30 days on. The trigger fired on day 31.' };
    else speed = { ok: false, why: 'The 1st of the month fell 26 days after the spring shift.' };
    return { bill, marks: { job, quality, speed }, lane, loss: pipelineLoss(p) };
  },
  lossWhat: 'wrong days after a shift and broken exports',
  // Before the pipeline: Mirae retrains by hand, 19 days after a shift, and nothing checks the rows.
  baseline: { label: 'retrained by hand, with no checks', loss: pipelineLoss({ orch: 'hand', gate: 'none' }) },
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
    if (p.orch === 'airflow') tips.push(airflowTip());
    if (p.gate === 'eval') tips.push(checksTip());
    if (p.trigger === 'weekly') tips.push(weeklyTip());
    return tips.length ? tips.join(' ') : null;
  },
};

// ---------- Peaks: each level ends with the part it built under load ----------

const peaks: Record<string, Level['peak']> = {
  'pipeline-1': {
    by: 'ops', title: 'Sunday, 2:41 am',
    text: 'The first pipeline run: pull, train, evaluate, score, in 41 minutes. returns v2 traces to its orders snapshot, its settings and its 72 in 100.',
    sim: only([run('lineage of returns v2', [['run', 'returns-weekly, 41 min', 'good'], ['data', 'market.orders_2026_11_29', 'good'], ['settings', 'learn_rate 0.1, TRANSFORM bands', 'good'], ['test set', '72 caught in 100', 'good']])]),
  },
  'pipeline-2': {
    by: 'cost', title: 'Thursday, 11 runs',
    text: 'Mirae edits the evaluate step 11 times. The pull runs once and is reused 10 times. $41 for the day, not $231.',
    sim: only([table('Thursday\'s runs', RUNS, [['1', '40 min', '6 min', '2 min', '$21'], ['2', 'cached', 'cached', '2 min', '$2'], ['11', 'cached', 'cached', '2 min', '$2']], { rowTones: [null, 'good', 'good'] }), bill('Spent Thursday', '$41', 'good')]),
  },
  'pipeline-3': {
    by: 'quality', title: '2 Sundays',
    text: 'The export breaks again, and validation stops the run at 2:04 with the column\'s name. The Sunday after, v8 beats v6 on the same test set orders, 74 to 72, and ships.',
    sim: only([table('returns-weekly', ['Sunday', 'stopped at', 'result'], [['Dec 13', 'validate', 'past_returns 38% empty, v6 kept'], ['Dec 20', 'none', 'v8 74 against v6 72, shipped']], { rowTones: ['warn', 'good'] })]),
  },
  'pipeline-4': {
    by: 'quality', title: 'Friday at checkout',
    text: 'Shopper 5521 reads 3 on both paths, in 6 ms. Test set, 72 caught in 100; live, 71. 2 numbers that agree.',
    sim: only([table('shopper 5521', PATHS, [['training', 3, 0.41], ['checkout', 3, 0.41]], { rowTones: ['good', 'good'] }), tiles(tile('Caught, test set', '72 in 100'), tile('Caught, live', '71 in 100', 'good', 'within 2 of 72'))]),
  },
  'pipeline-5': {
    by: 'speed', title: 'Spring sale, day 2',
    text: 'Basket size drift reads 0.41 on day 2 of the spring sale. The pipeline starts itself, the new version clears the gate on day 3, and caught holds at 69.',
    sim: only([curve('spring sale, by day', 'day', 'drift', [{ name: 'basket size drift', pts: [0.05, 0.41, 0.42, 0.40, 0.39], tone: 'warn' }], 'Drift jumps past 0.3 on day 2 and the retrain starts that day.', { mark: { at: 1, label: 'retrain starts' }, target: { y: 0.3, label: '0.3' } }), tiles(tile('Retrain started', 'day 2', 'good'), tile('Caught, test set', '69 in 100', 'good'))]),
  },
  'pipeline-6': {
    by: 'speed', title: 'Thursday, 14:13',
    text: 'A commit renames price_band. The build fails its test in 3 minutes, and Sunday\'s run never sees it. 12 commits this fortnight, all tested.',
    sim: only([run('Cloud Build, kepler-returns', [['14:10 commit', 'rename price_band'], ['14:13 test', 'test_price_bands failed', 'bad'], ['deploy', 'not run; production unchanged', 'good']])]),
  },
};

const levels: Level[] = [
  { id: 'pipeline-1', title: 'Twice the same way', hook: 'Asked: retrain the returns model every week, the same way, with a record of what made each version.', hookBy: 'job', brief: 'Last unit the fraud model went live at Tycho Bank, and every new version now meets 5% of swipes for a day before the rest. This week we are back at Kepler, our machine learning team, with a problem from the start of the course. Tycho Market, our online shop, has a returns model that was built by hand in week 1, and later it was wrong for 3 weeks before anyone noticed. Today the team is asked to make that model something it can rebuild the same way every week, and to know afterward what went into each version.', symptom: 'A model trained once, by hand', idea: orchestrate, peak: peaks['pipeline-1'],
    reflect: 'Why did Agent Platform Pipelines fit this job better than Airflow or Ray? One line, in your own words.',
    proof: 'Returns v2 now traces to market.orders_2026_11_29, its settings and its 72 caught in 100 on the test set.',
    after: { by: 'job', text: 'Asked: retrain the returns model the same way each week. It runs Sundays at 2 am, and every version names the orders that made it.' } },
  { id: 'pipeline-2', title: 'Do not pull it twice', hook: 'Each run pulls 2 years of orders again: 40 minutes, $18 of a $21 run. Mirae ran it 11 times yesterday. That is $231 for one edit.', hookBy: 'cost', brief: 'Last time the returns model got a weekly run that starts at 2 on Sunday morning and records which orders made each version. Now Mirae is editing one step of it, then running the whole thing again to see the result, over and over through the day. Oskar, our finance partner, has been watching what each of those runs costs. Today is about that bill.', symptom: 'Every run pays for the same pull', idea: pipelineCache, peak: peaks['pipeline-2'], skip: ['clue'],
    reflect: 'Why was it safe to reuse the pull step\'s output here? One line, in your own words.',
    proof: 'On Thursday\'s 11 runs the pull ran once and was reused 10 times: $41 for the day, not $231.',
    after: { by: 'cost', text: 'A run that changes one step costs $2, not $21. 10 runs a day, $190 a day back.' } },
  { id: 'pipeline-3', title: 'Check the rows, then the model', hook: 'returns-weekly 02:41: deployed returns v7. 06:15: 3,400 orders scored, 3,390 flagged.', hookBy: 'ops', brief: 'Last time the team made the repeated runs cheap, so changing one step now costs about $2 instead of $21. The pipeline now runs by itself every Sunday at 2 am, with nobody sitting in front of it. Today the returns pipeline goes wrong in a way that only shows up when the week\'s orders start coming in on Monday.', hookPlain: 'The weekly pipeline called returns-weekly put a new returns model, version 7, live at 2:41, and at 6:15 that model scored 3,400 orders and flagged 3,390 of them. Scored means the model gave each order a chance of being returned, and flagged means it marked the order as likely to come back, so flagging almost every order tells the warehouse nothing. Deployed means the new version replaced the old one for real orders.', symptom: 'A retrain shipped a broken model', idea: validate, peak: peaks['pipeline-3'],
    reflect: 'Why does a retraining pipeline need a data check before training and a gate before deploy? One line, in your own words.',
    proof: 'On the same test set orders, v8 caught 74 in 100 against v6\'s 72, and shipped. The broken week was stopped at 2:04, before any training.',
    after: { by: 'quality', text: 'Rows checked before training, models checked before deploy. 2 versions test set this month. I would like to know why each one lost.' } },
  { id: 'pipeline-4', title: '1 number, 2 paths', hook: 'Test set, 72 in 100 caught. Live at checkout, 49. Same model, same week. Where does the gap come from?', hookBy: 'quality', brief: 'Last time the pipeline learned to stop bad rows and to block a model that does worse than the one already live, and it blocked 2 versions this month. The returns model now also answers on Tycho Market\'s checkout page while the shopper waits, not only in the overnight scoring. Today Mirae finds that it looks strong in her tests and weak with real shoppers, and she wants to know why.', symptom: 'Test set and live disagree', idea: samePrep, peak: peaks['pipeline-4'],
    reflect: 'Why did one feature table close the gap when a shared function could not? One line, in your own words.',
    proof: 'At checkout, live, the model now catches 71 in 100, against 72 on the test set.',
    after: { by: 'quality', text: 'Test set 72, live 71, and the count is defined once. I still want a month of live labels before I believe it.' } },
  { id: 'pipeline-5', title: 'Before the returns come in', hook: 'Asked: never again 3 weeks of a wrong returns model. Shoppers will change again in spring.', hookBy: 'job', brief: 'Last time Mirae found why checkout and her tests disagreed, and the model now catches 71 in 100 live against 72 in the test. Tycho Market\'s next busy season is coming, and the last one is still fresh: holiday shoppers made the returns model wrong for 3 weeks before anyone saw it. Today the job is to make sure a change in what shoppers buy does not go unnoticed that long again.', symptom: 'Labels a month late, and nothing that starts a retrain', idea: retrainPolicy, peak: peaks['pipeline-5'], skip: ['incident'],
    reflect: 'Why did input drift fit as the trigger when the labels arrive 30 days late? One line, in your own words.',
    proof: 'In the spring sale the drift alert started the run on day 2, the new version cleared the gate on day 3, and 69 in 100 were caught on the test set.',
    after: { by: 'job', text: 'Asked: no more wrong weeks. A shift in what shoppers buy now starts the retrain within a day.' } },
  { id: 'pipeline-6', title: 'Test the code, train the model', hook: 'Kepler ships pipeline code twice a week. Sunday\'s run died at 2:03 on a change nobody tested. I promised Market Monday.', hookBy: 'speed', brief: 'Last time the pipeline learned to start its own retrain when shoppers change, and a shift in what they buy now brings a new version within a day. Kepler also changes the pipeline\'s own code about twice a week. Today one of those changes goes wrong on a Sunday, and Tobi, the product engineer, has promised Tycho Market an answer by Monday.', symptom: 'Untested code broke the Sunday run', idea: cicdCt, peak: peaks['pipeline-6'],
    reflect: 'Why does the pipeline code need its own test on each commit, apart from the retrain? One line, in your own words.',
    proof: 'The renamed price_band column failed its test in 3 minutes on Thursday, and Sunday\'s run never saw it.',
    after: { by: 'speed', text: 'Every commit is tested in 3 minutes. No Sunday run has failed on code since. I promised Market that too.' } },
];

// ---------- Change orders: one fact changes after the launch passes ----------

// ---------- Mid-month event: after the launch, the world breaks one part of the player's build ----------

// Days the old version keeps scoring wrong after the slow shift starts, for each way of starting a retrain.
// Nightly: the run that night learns it. Weekly: the Sunday run, day 5. Drift: it crosses 0.3 on day 12 and the new
// version clears the gate on day 13. Quality: labels are 30 days late. Monthly: the 1st, 26 days on. By hand: 19.
const SLOW_SHIFT_DAYS: Record<string, number> = { nightly: 2, weekly: 5, drift: 13, quality: 31, monthly: 26 };

const event: LaunchEvent = {
  id: 'renamed', by: 'speed', when: 'Week 2, Tuesday',
  text: 'The spring sale starts a slow shift. Baskets grow a little each day, and input drift reads 0.1 after a week, 0.2 after 10 days, and crosses 0.3 on day 12. Each wrong day still costs Market about $1,800.',
  fee: 100, feeWhy: 'Kepler\'s afternoon to change the trigger and run the pipeline by hand once',
  judge(p, v) {
    const days = p.orch === 'hand' ? 19 : SLOW_SHIFT_DAYS[p.trigger!] ?? 0;
    const loss = days * WRONG_DAY + (checksRows(p.gate) ? 0 : EXPORT_LOSS);
    if (!v.marks.speed?.ok) return { ...v, loss };
    if (days <= 7) return { ...v, loss, marks: { ...v.marks, speed: { ok: true, why: p.trigger === 'weekly'
      ? 'The Sunday run, day 5, learned the baskets as they had grown and cleared the gate by morning. The next Sunday run catches up with the rest.'
      : 'The run on day 1 learned the new baskets and cleared the gate by morning. Each night after it learns a little more.' } } };
    return { ...v, loss, lane: 'late', marks: { ...v.marks, speed: { ok: false, why: `Drift crossed 0.3 on day 12, and the new version cleared the gate on day ${days}. The old version scored wrong for ${days} days, over the 7 Market was told.` } } };
  },
};

const changes: ChangeOrder[] = [
  { id: 'saturday', by: 'speed', text: 'Market now starts every promotion on a Saturday, and shoppers shift with it. The Sunday 2 am run trains on the new baskets the next night.',
    dropTips: [weeklyTip()],
    brief: [['Shoppers shift about 3 times a year,', 'Shoppers shift about 3 times a year, always with a promotion Market starts on a Saturday,']],
    judge(p, v) {
      if (p.orch === 'hand' || p.trigger !== 'weekly') return v;
      return { ...v, loss: pipelineLoss(p, 1), marks: { ...v.marks, speed: v.marks.speed?.ok ? { ok: true, why: 'The promotion started Saturday; the Sunday 2 am run trained on it and cleared the gate by morning.' } : v.marks.speed! } };
    } },
  { id: 'contract', by: 'quality', text: 'The shop now checks its own export against a data contract before it sends it. No broken export has reached Kepler since.',
    dropTips: [checksTip()],
    lossWhat: 'wrong days after a shift',
    baseline: { label: 'retrained by hand', loss: pipelineLoss({ orch: 'hand', gate: 'none' }, undefined, false) },
    still: 'The contract removes the cost of broken exports, not Mirae\'s rule that no version worse than the champion ships.',
    brief: [['The shop\'s export has changed without warning twice this year, and each time the bad rows took a week to trace: about $3,000 of the team\'s time.', 'The shop now checks its own export against a data contract before it sends it.']],
    judge(p, v) {
      return { ...v, loss: pipelineLoss(p, undefined, false) };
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
      n('fs', l4 ? 'Feature table' : 'Shared features', l4 ? 'one definition, Feature Store' : 'not built', at(l4), !l4),
      n('train', 'Train', l1 ? 'logistic regression, TRANSFORM' : 'not built', at(l1), !l1),
      n('gate', l3 ? 'Gate on champion' : 'Quality gate', l3 ? 'same test set orders' : 'not built', at(l3), !l3),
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
      n('cb', l6 ? 'Cloud Build' : 'Build and test', l6 ? 'tests, then deploys' : 'not built', at(l6), !l6),
      n('ar', 'Artifact Registry', l6 || l2 ? 'images and templates' : 'not built', at(l6 || l2), !(l6 || l2)),
      n('drift', l5 ? 'Drift trigger' : 'Retrain trigger', l5 ? 'over 0.3 starts a run' : 'not built', at(l5), !l5),
      n('pipe', 'Returns pipeline', l1 ? 'Agent Platform Pipelines' : 'not built', at(l1), !l1),
    ],
    edges: [
      e('git', 'cb', on(l6), idle(l6), l6 ? 'CI' : undefined),
      e('cb', 'ar', on(l6), idle(l6)),
      e('ar', 'pipe', on(l1 && l6), idle(l1 && l6), l6 ? 'CD' : undefined),
      e('drift', 'pipe', on(l1 && l5), idle(l1 && l5), l5 ? 'CT' : undefined),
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
  event,
  launchLine: 'Mirae\'s question from week 10 has an answer. Build the pipeline that retrains the returns model and refuses to ship a worse one.',
  launchBy: 'quality',
  cloud,
};
