import type { ChangeOrder, Idea, Level, LaunchSpec, Picks, Sim, SimEdge, SimNode, Tone, Unit, Verdict } from '../engine/types';

// Unit 5 of the Professional Data Engineer course: maintaining and automating data workloads.
// Every option is the right answer somewhere in this unit, and every claim names a row in facts.ts (F40 to F55).

const n = (id: string, label: string, meter?: string, tone?: Tone, dashed?: boolean): SimNode => ({ id, label, meter, tone, dashed });
const e = (from: string, to: string, flow = 2, tone?: Tone, label?: string): SimEdge => ({ from, to, flow, tone, label });
const sim = (nodes: SimNode[], edges: SimEdge[], log?: string): Sim => ({ nodes, edges, log });
const money = (x: number) => `$${x.toLocaleString('en-US')}`;

/** A chain of steps, each one a node, with one tone for the whole run. */
const chain = (steps: [string, string?][], tone: Tone, log?: string, lastTone: Tone = tone): Sim =>
  sim(steps.map(([l, m], i) => n(`s${i}`, l, m, i === steps.length - 1 ? lastTone : i === 0 ? undefined : tone)),
    steps.slice(1).map((_, i) => e(`s${i}`, `s${i + 1}`, tone === 'bad' && i === steps.length - 2 ? 0 : 2, tone)), log);

/** Two workloads sharing slots: who runs, and how the deadline looks. */
const slots = (pool: string, poolMeter: string, a: string, aMeter: string, aTone: Tone, b: string, bMeter: string, bTone: Tone, log?: string): Sim =>
  sim([n('p', pool, poolMeter), n('a', a, aMeter, aTone), n('b', b, bMeter, bTone)], [e('p', 'a', 2, aTone), e('p', 'b', 2, bTone)], log);

/** A signal, the thing watching it, and who hears. */
const watch = (src: string, srcMeter: string, via: string, viaMeter: string, who: string, whoMeter: string, tone: Tone, log?: string): Sim =>
  sim([n('s', src, srcMeter), n('v', via, viaMeter, tone), n('w', who, whoMeter, tone)], [e('s', 'v', 2), e('v', 'w', tone === 'bad' ? 0 : 2, tone)], log);

// ---------- Level 1: steps that wait for each other ----------

const orchestrate: Idea = {
  id: 'orchestrate',
  idea: 'When a pipeline has many steps across services, a DAG in Managed Service for Apache Airflow runs each step only after the ones it needs, retries blips, waits for files, and reruns past dates.',
  runnerUp: 'Workflows',
  facts: ['F41', 'F42', 'F43', 'F44', 'F45', 'F29', 'F69', 'F92', 'F88', 'F89'],
  part: 'a nightly billing DAG in Managed Service for Apache Airflow',
  attempt: {
    key: 'orchestrate-c',
    setup: 'Tycho Freight\'s nightly billing has five steps: wait for a partner\'s fuel-rate file, load it, price parcels in Spark, build invoices in BigQuery, email shippers. Pricing runs on Managed Service for Apache Spark. The file lands any time from midnight to 5 am. Finance often asks to rerun billing for a past night.',
    ask: 'What runs the steps?',
    before: chain([['fuel file', 'midnight to 5 am'], ['Load'], ['Spark pricing'], ['Invoices'], ['Email', 'no plan']], 'idle'),
    options: [
      { id: 'scheduled', label: 'Each step on its own fixed time: load at 5:00, Spark at 5:30, invoices at 6:30',
        consequence: 'On a slow night Spark is still running at 6:30, and the invoice query reads half-priced parcels. Nothing retries a failed step.',
        sim: chain([['fuel file'], ['Load', '5:00'], ['Spark pricing', 'still running'], ['Invoices', '6:30, half priced'], ['Email', 'wrong totals']], 'bad') },
      { id: 'airflow', label: 'A DAG in Managed Service for Apache Airflow',
        consequence: 'A sensor waits for the file, and each task starts when the one before succeeds. A failed task retries, and rerunning a past night is a click on that night\'s run.',
        sim: chain([['fuel file', 'sensor waits'], ['Load', 'then'], ['Spark pricing', 'then'], ['Invoices', 'then'], ['Email', 'by 7 am']], 'good', 'Each task starts only when the one before it succeeds.') },
      { id: 'workflows', label: 'Workflows, started by Cloud Scheduler, calling each step in turn',
        consequence: 'It chains and retries the steps. But polling for a file for five hours and rerunning past nights are code you write and keep yourself.',
        sim: chain([['fuel file', 'polled by your code'], ['Load'], ['Spark pricing'], ['Invoices'], ['Email', 'reruns by hand']], 'warn') },
    ],
    correct: 'airflow',
    runnerUp: 'workflows',
    why: 'Managed Airflow is built for data pipelines: tasks with dependencies, sensors that wait, retries, and reruns of past dates. Workflows suits short chains of service calls. Fixed times do not wait for anything.',
  },
  incidents: [
    { id: 'orch-one', from: 'priya', report: 'One SQL statement rebuilds the daily_totals table at 2 am. That is the whole job.',
      ask: 'What runs it?',
      before: chain([['events'], ['daily_totals', 'rebuilt nightly']], 'idle'),
      options: [
        { id: 'airflow', label: 'A DAG in Managed Service for Apache Airflow', consequence: 'An environment billed all month to run one query.', sim: chain([['events'], ['Airflow environment', 'billed all month'], ['daily_totals']], 'warn') },
        { id: 'scheduled', label: 'A BigQuery scheduled query', consequence: 'BigQuery runs the statement every night at 2 am. Nothing else to run or pay for.', sim: chain([['events'], ['Scheduled query', '2 am'], ['daily_totals', 'fresh each morning']], 'good') },
        { id: 'workflows', label: 'Workflows started by Cloud Scheduler', consequence: 'It works, with two services where one is enough.', sim: chain([['events'], ['Scheduler and Workflows'], ['daily_totals']], 'warn') },
      ],
      correct: 'scheduled', why: 'One query on a timetable is a scheduled query. Orchestration starts to pay when steps depend on each other.' },
    { id: 'orch-api', from: 'ops', report: 'When a shipper signs up, three HTTP services must run in order within seconds: create the account, set prices, send a welcome.',
      ask: 'What runs the chain?',
      before: chain([['Sign up'], ['Account'], ['Prices'], ['Welcome', 'not sent']], 'idle'),
      options: [
        { id: 'airflow', label: 'A DAG in Managed Service for Apache Airflow', consequence: 'Airflow is built for batch, with seconds between tasks and an environment that runs all day.', sim: chain([['Sign up'], ['Airflow'], ['Account', 'seconds later'], ['Welcome', 'slow']], 'warn') },
        { id: 'scheduled', label: 'A scheduled job every 15 minutes', consequence: 'New shippers wait up to 15 minutes for an account.', sim: chain([['Sign up'], ['Every 15 min'], ['Welcome', 'late']], 'bad') },
        { id: 'workflows', label: 'Workflows, started by the sign-up', consequence: 'Each call follows the last within milliseconds, and Tycho pays per step, nothing while idle.', sim: chain([['Sign up'], ['Workflows', 'per step'], ['Account'], ['Prices'], ['Welcome', 'in seconds']], 'good') },
      ],
      correct: 'workflows', why: 'Workflows chains HTTP services with millisecond latency and bills per step, with no idle cost. Airflow is for batch data pipelines.' },
    { id: 'orch-retry', from: 'dana', report: 'The pricing task failed once at 2 am last night when an API timed out. Someone reran it by hand at 8. Invoices went out late.',
      ask: 'What stops this?',
      before: chain([['Load'], ['Pricing', 'failed at 2 am'], ['Invoices', 'late']], 'bad'),
      options: [
        { id: 'retries', label: 'Retries with a delay on the pricing task', consequence: 'The blip passes, the task retries a few minutes later, and the run carries on.', sim: chain([['Load'], ['Pricing', 'retry 1 worked'], ['Invoices', 'by 7 am']], 'good') },
        { id: 'bigger', label: 'A larger Airflow environment', consequence: 'More capacity does not stop an API timing out.', sim: chain([['Load'], ['Pricing', 'failed again'], ['Invoices', 'late']], 'bad') },
        { id: 'scheduled', label: 'Move pricing to a fixed time, an hour later', consequence: 'Later is not safer. The same blip still stops the run.', sim: chain([['Load'], ['Pricing', 'failed at 3 am'], ['Invoices', 'late']], 'bad') },
      ],
      correct: 'retries', why: 'Transient failures are why tasks have retries. Google recommends retries so one blip does not fail the whole DAG.' },
    { id: 'orch-sensor', from: 'ops', report: 'The partner\'s file now lands at random between 1 and 5 am. The DAG starts at 1 am and fails when the file is not there yet.',
      ask: 'What fixes it?',
      before: chain([['fuel file', 'not yet'], ['Load', 'failed'], ['Invoices', 'none']], 'bad'),
      options: [
        { id: 'later', label: 'Start the DAG at 5 am instead', consequence: 'Fine until the file is late once, and four hours are lost on early nights.', sim: chain([['fuel file', 'in at 1 am'], ['Waits to 5 am'], ['Invoices', 'tight']], 'warn') },
        { id: 'sensor', label: 'A sensor before the load', consequence: 'A GCSObjectExistenceSensor in deferrable mode waits for the file without holding a worker, and the load starts the moment it lands.', sim: chain([['fuel file', 'lands 3:12'], ['Sensor', 'waiting, deferred'], ['Load', '3:12'], ['Invoices', 'by 7 am']], 'good') },
        { id: 'retries', label: 'Retry the load 20 times', consequence: 'Twenty retries five minutes apart end by 2:40 am. A late file still fails the DAG.', sim: chain([['fuel file', 'not yet'], ['Load', '20 failures'], ['Invoices', 'none']], 'bad') },
      ],
      correct: 'sensor', why: 'A sensor waits for a condition, like a file arriving. In deferrable mode it frees its worker while it waits.' },
    { id: 'orch-backfill', from: 'priya', report: 'A pricing bug ran for the last three nights. The code is fixed. Those three nights get billed again, correctly this time.',
      ask: 'How do you rerun them?',
      before: chain([['3 nights', 'wrong prices'], ['Invoices', 'wrong']], 'bad'),
      options: [
        { id: 'manual', label: 'Run each step by hand three times, editing the dates', consequence: 'Fifteen manual runs, and one wrong date bills a shipper twice.', sim: chain([['3 nights'], ['15 hand runs'], ['Invoices', 'risky']], 'warn') },
        { id: 'backfill', label: 'Clear the three DAG runs so Airflow reruns each date', consequence: 'Each run repeats every task for its own night, in order.', sim: chain([['3 nights'], ['3 DAG runs', 'cleared'], ['Invoices', 'rebilled']], 'good') },
        { id: 'scheduled', label: 'Wait: tonight\'s run will fix it', consequence: 'Tonight\'s run bills tonight. The three nights stay wrong.', sim: chain([['3 nights'], ['Tonight'], ['Invoices', 'still wrong']], 'bad') },
      ],
      correct: 'backfill', why: 'Each DAG run belongs to a date. Clearing or backfilling runs repeats them for their own dates, which is why Airflow suits batch reruns.' },
    { id: 'orch-dataform', from: 'ops', report: 'The analysts\' nightly chain is twelve SQL transformations in BigQuery that depend on each other. They want tests on the results and version control.',
      ask: 'What runs it?',
      before: chain([['raw tables'], ['12 SQL steps', 'run by hand'], ['Reports', 'untested']], 'warn'),
      options: [
        { id: 'scheduled', label: 'Twelve scheduled queries at staggered times', consequence: 'Staggered times guess at the dependencies, and nothing tests the results.', sim: chain([['raw tables'], ['12 timers', 'guessing order'], ['Reports', 'untested']], 'bad') },
        { id: 'dataform', label: 'Dataform', consequence: 'Each SQL file declares what it depends on, Dataform runs them in order, and assertions test the results. It all lives in Git.', sim: chain([['raw tables'], ['Dataform', 'in order, tested'], ['Reports', 'assertions pass']], 'good') },
        { id: 'airflow', label: 'A DAG in Managed Service for Apache Airflow', consequence: 'It works. Twelve SQL steps inside BigQuery do not need an Airflow environment billed all month.', sim: chain([['raw tables'], ['Airflow', 'billed all month'], ['Reports', 'untested']], 'warn') },
      ],
      correct: 'dataform', why: 'Dataform manages SQL workflows in BigQuery: dependencies between SQL files, assertions on the data, and version control. Reach for Airflow when steps span services.' },
    { id: 'orch-cicd', from: 'dana', report: 'Engineers copy DAG files straight into the live Airflow environment. Friday\'s typo stopped billing for a night. Nobody tested it, and nobody can say who changed what.',
      ask: 'What stops the next one?',
      before: chain([['Engineer', 'edits live'], ['DAG', 'typo'], ['Billing', 'stopped']], 'bad'),
      options: [
        { id: 'retries', label: 'Retries with a delay on every task', consequence: 'A typo fails the same way on every retry.', sim: chain([['Engineer', 'edits live'], ['DAG', 'typo, retried'], ['Billing', 'stopped']], 'bad') },
        { id: 'cicd', label: 'Git, plus Cloud Build to test and deploy', consequence: 'Every change is a commit. Cloud Build runs the DAG tests on each pull request and syncs the environment only after merge.', sim: chain([['Engineer', 'pull request'], ['Cloud Build', 'tests pass'], ['DAG', 'deployed'], ['Billing', 'runs']], 'good', 'A DAG that fails its tests never reaches the environment.') },
        { id: 'backfill', label: 'Clear the broken night\'s run so it reruns', consequence: 'That redoes one night once the typo is fixed. The next typo goes live the same way.', sim: chain([['Engineer', 'edits live'], ['DAG', 'next typo'], ['Billing', 'stops again']], 'warn') },
      ],
      correct: 'cicd', why: 'CI/CD: DAGs live in Git, and Cloud Build tests each change and deploys only what passes. Retries and reruns help after a failure; they do not stop a bad change going live.' },
    { id: 'orch-fusion', from: 'ops', report: 'Tycho Market\'s ops team must join supplier files with the stock database and load BigQuery nightly. Nobody on the team writes code. They want to draw the pipeline.',
      ask: 'What do they build it in?',
      before: chain([['supplier files'], ['stock database'], ['BigQuery', 'not loaded']], 'idle'),
      options: [
        { id: 'airflow', label: 'A DAG in Managed Service for Apache Airflow', consequence: 'It orders the steps, but every DAG and its tasks are code someone has to write.', sim: chain([['supplier files'], ['DAG', 'code to write'], ['BigQuery', 'not loaded']], 'warn') },
        { id: 'dataform', label: 'Dataform', consequence: 'Dataform runs SQL workflows inside BigQuery. Someone still writes the SQL, and the files and stock data must be loaded first.', sim: chain([['supplier files', 'not loaded'], ['Dataform', 'SQL to write'], ['BigQuery']], 'warn') },
        { id: 'datafusion', label: 'Cloud Data Fusion', consequence: 'They drag sources, a join and a BigQuery sink onto a canvas from ready-made plugins. It runs on Managed Service for Apache Spark, managed for them.', sim: chain([['supplier files'], ['Data Fusion', 'drawn, not coded'], ['BigQuery', 'loaded nightly']], 'good') },
      ],
      correct: 'datafusion', why: 'Cloud Data Fusion builds pipelines visually from ready-made plugins and runs them on managed Spark. Airflow runs code someone writes; Dataform runs SQL someone writes.' },
  ],
  clue: {
    scenario: 'Tycho Bank\'s nightly statement run has [[steps]], across Cloud Storage, BigQuery and email. A card network\'s settlement file [[lands]]. Auditors [[rerun]]. One step [[spark]], and Priya [[lure]].',
    phrases: [
      { id: 'steps', text: 'seven steps, each needing the one before', owner: 'job', why: 'Many steps across services, each waiting on the last: dependencies a DAG describes.' },
      { id: 'lands', text: 'lands any time from midnight to 5 am', owner: 'dana', why: 'A fixed start time either waits too long or starts too early. The run must start on the file itself.' },
      { id: 'rerun', text: 'ask for any past night to be run again, as it ran then', owner: 'job', why: 'Each DAG run covers one date, and past dates rerun by clearing or backfilling them.' },
      { id: 'spark', text: 'runs on Managed Service for Apache Spark', owner: null, why: 'A DAG and Workflows can both start a job there, so where a step runs does not pick the orchestrator.' },
      { id: 'lure', text: 'likes that Workflows costs nothing while idle', owner: null, why: 'True, and an Eventarc trigger could start Workflows when the file lands. But Workflows keeps no runs by date to rerun or backfill, and the auditors need that.' },
    ],
    verdict: 'A DAG in Managed Service for Apache Airflow, with a sensor for the settlement file.',
  },
};

// ---------- Level 2: slots for the work that cannot wait ----------

const capacity: Idea = {
  id: 'capacity',
  idea: 'Work with a deadline gets its own BigQuery reservation, with a baseline of slots and the project assigned to it, so other teams cannot crowd it out.',
  runnerUp: 'Move the analysts to on-demand',
  facts: ['F46', 'F47', 'F48', 'F49', 'F68', 'F79'],
  part: 'a reservation for the invoice build',
  attempt: {
    key: 'capacity-b',
    setup: 'Tycho\'s invoice build shares one Enterprise edition reservation with 80 analysts. On busy nights their queries take the slots, and invoices finish after the 7 am deadline. Finance wants the analysts\' bill to stay predictable.',
    ask: 'What do you change?',
    before: slots('One reservation', '500 slots', 'Invoice build', 'done 8:40 am', 'bad', '80 analysts', 'busy all night', 'warn'),
    options: [
      { id: 'ondemand', label: 'Move the analysts\' project to on-demand pricing',
        consequence: 'The invoice build gets the slots back. But the analysts\' scans now bill per TiB, so the bill moves with their usage.',
        sim: slots('Reservation', 'invoices only', 'Invoice build', 'done 5:50 am', 'good', 'Analysts', 'billed per TiB', 'warn') },
      { id: 'reservation', label: 'A reservation of its own for the invoice build',
        consequence: 'Assigned to its own reservation, the invoice build always has its baseline slots. When it is idle, the analysts can borrow them.',
        sim: slots('Two reservations', 'invoices: 200 baseline', 'Invoice build', 'done 5:40 am', 'good', 'Analysts', 'borrow idle slots', 'good', 'The deadline has slots nobody else can take.') },
      { id: 'batch', label: 'Run the invoice build at batch priority',
        consequence: 'Batch queries wait for idle slots. On busy nights there are none, so invoices finish later still.',
        sim: slots('One reservation', '500 slots', 'Invoice build', 'queued, done 10 am', 'bad', '80 analysts', 'busy all night', 'warn') },
    ],
    correct: 'reservation',
    runnerUp: 'ondemand',
    why: 'A reservation of its own, with a baseline, guarantees the deadline its slots, and idle slots still flow to other reservations. Moving analysts to on-demand works too, at an open-ended price.',
  },
  incidents: [
    { id: 'cap-spiky', from: 'priya', report: 'Tycho Play\'s analytics project runs a few queries a month, each under 1 TiB. Its 200-slot reservation sits idle 95% of the time. I pay for all of it.',
      ask: 'What should it use?',
      before: slots('200-slot reservation', 'idle 95%', 'Play analytics', 'few queries', 'warn', 'Bill', 'every hour', 'bad'),
      options: [
        { id: 'reservation', label: 'Keep the reservation', consequence: 'Tycho keeps paying for slots nobody uses.', sim: slots('Reservation', 'idle 95%', 'Play analytics', 'fine', 'good', 'Bill', 'every hour', 'bad') },
        { id: 'ondemand', label: 'On-demand pricing', consequence: 'Each query bills for the bytes it scans. Idle months cost almost nothing.', sim: slots('On-demand', 'per TiB', 'Play analytics', 'fine', 'good', 'Bill', 'only when used', 'good') },
        { id: 'batch', label: 'Batch priority for every query', consequence: 'Priority does not change what the idle reservation costs.', sim: slots('Reservation', 'idle 95%', 'Play analytics', 'slower', 'warn', 'Bill', 'every hour', 'bad') },
      ],
      correct: 'ondemand', why: 'On-demand bills for bytes scanned. For a few queries a month it beats paying for slots every hour.' },
    { id: 'cap-quota', from: 'priya', report: 'Interns ran 600 small on-demand queries yesterday, 40 TiB in all. I want a ceiling on what each person can scan in a day.',
      ask: 'What sets it?',
      before: slots('On-demand', 'no cap', 'Intern', '40 TiB', 'bad', 'Bill', 'spiked', 'bad'),
      options: [
        { id: 'reservation', label: 'Buy a slot reservation for the interns\' project', consequence: 'It caps slots, not bytes, and is billed every hour.', sim: slots('Reservation', 'billed hourly', 'Intern', 'still runs it', 'warn', 'Bill', 'higher', 'warn') },
        { id: 'batch', label: 'Run the interns\' queries at batch priority', consequence: 'The query runs later and scans the same 40 TiB.', sim: slots('On-demand', 'no cap', 'Intern', '40 TiB, later', 'bad', 'Bill', 'spiked', 'bad') },
        { id: 'quota', label: 'A custom quota on query usage per day per user', consequence: 'Once a person hits the cap, their queries fail until quota frees up.', sim: slots('On-demand', 'capped per user', 'Intern', 'stopped at cap', 'good', 'Bill', 'bounded', 'good') },
      ],
      correct: 'quota', why: 'By default there is no daily limit per user. Custom quotas cap query usage per day, for a project or per user, on on-demand pricing.' },
    { id: 'cap-batch', from: 'ops', report: 'Analysts\' weekly reprocessing queries can wait hours. They slow the morning dashboards that share their reservation.',
      ask: 'What do you change?',
      before: slots('Reservation', 'full at 9 am', 'Reprocessing', 'heavy', 'warn', 'Dashboards', 'slow', 'bad'),
      options: [
        { id: 'batch', label: 'Run the reprocessing at batch priority', consequence: 'While the reservation is full, they wait in the queue. Dashboards start first.', sim: slots('Reservation', 'dashboards first', 'Reprocessing', 'queued', 'good', 'Dashboards', 'fast', 'good') },
        { id: 'morebase', label: 'Raise the reservation\'s baseline for everyone', consequence: 'It works, and bills every hour of the week for a weekly job.', sim: slots('Reservation', 'bigger', 'Reprocessing', 'heavy', 'good', 'Dashboards', 'fast', 'warn') },
        { id: 'quota', label: 'A custom quota for the analysts', consequence: 'Quotas cap bytes on on-demand. In a reservation the queries still compete.', sim: slots('Reservation', 'full at 9 am', 'Reprocessing', 'heavy', 'warn', 'Dashboards', 'slow', 'bad') },
      ],
      correct: 'batch', why: 'Batch queries have lower priority than interactive ones. When the reservation is full they wait in the queue. Once started, they run like any query.' },
    { id: 'cap-autoscale', from: 'dana', report: 'Month-end close needs three times the usual slots for two days. The rest of the month, 100 slots are plenty. Priya will ask about those other days.',
      ask: 'How do you size the reservation?',
      before: slots('Reservation', '100 slots', 'Month-end close', 'too slow', 'bad', 'Other days', 'fine', 'good'),
      options: [
        { id: 'morebase', label: 'A fixed 300-slot baseline, paid for all month long', consequence: 'Month-end is fast, and 28 days of 200 idle slots are billed.', sim: slots('Reservation', '300 always', 'Month-end close', 'fast', 'good', 'Other days', 'paying for idle', 'warn') },
        { id: 'autoscale', label: 'A 100-slot baseline with autoscaling up to 300', consequence: 'Slots are added when the close needs them and released after, billed only while used.', sim: slots('Reservation', '100, up to 300', 'Month-end close', 'fast', 'good', 'Other days', '100 slots', 'good') },
        { id: 'batch', label: 'Run the close at batch priority', consequence: 'It waits for idle slots and runs slower still.', sim: slots('Reservation', '100 slots', 'Month-end close', 'slower', 'bad', 'Other days', 'fine', 'good') },
      ],
      correct: 'autoscale', why: 'Autoscaling adds slots above the baseline when work needs them and scales back down after, so peaks do not set the bill for the whole month.' },
    { id: 'cap-spark', from: 'priya', report: 'A Managed Service for Apache Spark cluster runs one 2-hour job a night. The other 22 hours it sits idle and bills me.',
      ask: 'What should run the job?',
      before: slots('Spark cluster', 'up 24 hours', 'Nightly job', '2 hours', 'good', 'Bill', '22 idle hours', 'bad'),
      options: [
        { id: 'cluster', label: 'Keep the always-on cluster, since it starts jobs faster', consequence: 'Twenty-two idle hours are billed, every day.', sim: slots('Spark cluster', 'up 24 hours', 'Nightly job', '2 hours', 'good', 'Bill', '22 idle hours', 'bad') },
        { id: 'serverless', label: 'Serverless batches on Managed Service for Apache Spark', consequence: 'No cluster to keep. Tycho pays for the job while it runs.', sim: slots('Serverless Spark', 'per job', 'Nightly job', '2 hours', 'good', 'Bill', 'only while running', 'good') },
        { id: 'morebase', label: 'A bigger cluster, to finish sooner', consequence: 'It finishes sooner and still sits idle most of the day, now bigger.', sim: slots('Bigger cluster', 'up 24 hours', 'Nightly job', '1 hour', 'good', 'Bill', 'higher', 'bad') },
      ],
      correct: 'serverless', why: 'Serverless Spark bills for the job\'s run time; a cluster bills while it is up. For a short nightly job, run it serverless or on a cluster made for the job and deleted after.' },
    { id: 'cap-edition', from: 'dana', report: 'The analysts\' reservation is on Standard edition. Now they need BigQuery ML and row-level access policies, and both fail.',
      ask: 'What do you change?',
      before: slots('Standard reservation', '200 slots', 'BigQuery ML', 'not available', 'bad', 'Row policies', 'not available', 'bad'),
      options: [
        { id: 'enterprise', label: 'Enterprise edition, with the analysts\' project assigned', consequence: 'Enterprise edition includes BigQuery ML and fine-grained security such as row-level access policies. Both now run.', sim: slots('Enterprise reservation', '200 slots', 'BigQuery ML', 'runs', 'good', 'Row policies', 'enforced', 'good') },
        { id: 'more', label: 'Raise the Standard edition reservation up to 1,600 slots', consequence: 'More slots, same features. Standard edition has no BigQuery ML and no row-level security.', sim: slots('Standard reservation', '1,600 slots', 'BigQuery ML', 'not available', 'bad', 'Row policies', 'not available', 'bad') },
        { id: 'batch', label: 'Run the analysts\' queries at batch priority', consequence: 'Priority changes when a query runs, not which features exist.', sim: slots('Standard reservation', '200 slots', 'BigQuery ML', 'not available', 'bad', 'Row policies', 'not available', 'bad') },
      ],
      correct: 'enterprise', why: 'Editions set features, not only price. Standard edition has no BigQuery ML, BI Engine, CMEK or fine-grained security such as row-level access policies. Enterprise edition has them.' },
  ],
  clue: {
    scenario: 'Tycho Health\'s bed plan [[deadline]]. It shares one Enterprise edition reservation with [[night]]. Since last month\'s tuning it [[tuned]]. Finance [[fixed]], and the analysts [[lure]].',
    phrases: [
      { id: 'deadline', text: 'must finish by 5 am for the ward rounds', owner: 'dana', why: 'A deadline is what a reservation of its own, with baseline slots, protects.' },
      { id: 'night', text: '40 analysts who run heavy queries overnight', owner: 'job', why: 'Other work in the same reservation takes the slots right when the plan runs.' },
      { id: 'fixed', text: 'needs the analysts\' bill to stay the same every month', owner: 'priya', why: 'On-demand bills by bytes scanned, so it moves every month. The analysts stay on a reservation with a fixed baseline.' },
      { id: 'tuned', text: 'reads 40% less', owner: null, why: 'A lighter query still waits when the analysts hold every slot.' },
      { id: 'lure', text: 'could move to on-demand in an afternoon', owner: null, why: 'Quick, and it would free the slots, but on-demand bills per TiB scanned, so their bill would swing every month.' },
    ],
    verdict: 'A reservation of its own for the bed plan, with a baseline, and its project assigned to it.',
  },
};

// ---------- Level 3: someone hears before morning ----------

const monitor: Idea = {
  id: 'monitor',
  idea: 'A Cloud Monitoring alerting policy watches a metric that shows the harm, such as backlog age, and notifies on-call when it crosses a line. A dashboard only helps someone who is looking.',
  runnerUp: 'A log-based alert on errors',
  facts: ['F50', 'F51', 'F52', 'F53', 'F70'],
  part: 'an alerting policy on backlog age',
  attempt: {
    key: 'monitor-b',
    setup: 'Tycho Freight\'s streaming job reads parcel scans from a Pub/Sub subscription. Last night it stalled at 1 am without writing an error. Nobody noticed until the 9 am standup.',
    ask: 'What makes sure someone knows within 15 minutes next time?',
    before: watch('Pub/Sub backlog', '8 hours old', 'Nothing', 'watching', 'On-call', 'asleep', 'bad'),
    options: [
      { id: 'dashboard', label: 'A Cloud Monitoring dashboard of the backlog on the ops screen',
        consequence: 'It shows the stall clearly, to an empty room at 1 am.',
        sim: watch('Pub/Sub backlog', 'growing', 'Dashboard', 'nobody looking', 'On-call', 'asleep', 'warn') },
      { id: 'alert', label: 'An alerting policy on oldest unacked message age',
        consequence: 'Past 10 minutes the condition trips, and on-call is notified at 1:10 am.',
        sim: watch('Pub/Sub backlog', '10 min old', 'Alerting policy', 'fired 1:10 am', 'On-call', 'notified', 'good', 'Incident opened 1:10 am.') },
      { id: 'logalert', label: 'A log-based alert on ERROR entries in the job\'s logs',
        consequence: 'A stall writes no error, so the alert never fires.',
        sim: watch('Job logs', 'no errors', 'Log-based alert', 'silent', 'On-call', 'asleep', 'bad') },
    ],
    correct: 'alert',
    runnerUp: 'logalert',
    why: 'Alert on the symptom, not on an error that may never be written. Oldest unacked message age rises whenever the reader stops, whatever the cause.',
  },
  incidents: [
    { id: 'mon-error', from: 'ops', report: 'A nightly job sometimes logs "quota exceeded" and carries on with partial data. Ops wants to know each time it happens.',
      ask: 'What tells them?',
      before: watch('Job logs', '"quota exceeded"', 'Nothing', 'watching', 'Ops', 'unaware', 'bad'),
      options: [
        { id: 'alert', label: 'A metric alert when the job\'s CPU runs high', consequence: 'CPU looks normal while the data is partial.', sim: watch('CPU', 'normal', 'Metric alert', 'silent', 'Ops', 'unaware', 'bad') },
        { id: 'logalert', label: 'A log-based alert on "quota exceeded"', consequence: 'When the message appears in the logs, ops is notified.', sim: watch('Job logs', '"quota exceeded"', 'Log-based alert', 'matched', 'Ops', 'notified', 'good') },
        { id: 'dashboard', label: 'A dashboard of the job\'s logs', consequence: 'Someone has to read it every night.', sim: watch('Job logs', '"quota exceeded"', 'Dashboard', 'unread', 'Ops', 'unaware', 'warn') },
      ],
      correct: 'logalert', why: 'Log-based alerting policies notify you when a particular message appears in your logs.' },
    { id: 'mon-trend', from: 'priya', report: 'Every Monday I review last week\'s slot use and backlog to plan capacity. None of it should wake anyone up.',
      ask: 'What does she use?',
      before: watch('Metrics', 'a week of data', 'Nothing', 'to review', 'Priya', 'Monday', 'idle'),
      options: [
        { id: 'alert', label: 'An alerting policy on slot use and backlog, all week', consequence: 'Alerts wake people for things that need action now. A trend review needs none.', sim: watch('Metrics', 'a week', 'Alerts', 'noisy', 'Priya', 'paged for trends', 'warn') },
        { id: 'logalert', label: 'A log-based alert', consequence: 'It fires on single log lines, not weekly trends.', sim: watch('Logs', 'single lines', 'Log-based alert', 'wrong tool', 'Priya', 'no trend', 'bad') },
        { id: 'dashboard', label: 'A Cloud Monitoring dashboard of the week\'s charts', consequence: 'She sees the trends at a glance every Monday.', sim: watch('Metrics', 'a week', 'Dashboard', 'charts', 'Priya', 'plans capacity', 'good') },
      ],
      correct: 'dashboard', why: 'Dashboards are for people looking at trends. Alerts are for conditions that need someone now.' },
    { id: 'mon-who', from: 'theo', report: 'The invoices dataset was deleted at 3 am. I want a name.',
      ask: 'Where does he look?',
      before: watch('invoices dataset', 'deleted 3 am', 'Who?', 'unknown', 'Theo', 'asking', 'bad'),
      options: [
        { id: 'audit', label: 'Cloud Audit Logs: Admin Activity entries', consequence: 'The entry shows the account that deleted the dataset, and when. These logs are always on.', sim: watch('invoices dataset', 'deleted 3 am', 'Admin Activity log', 'names the account', 'Theo', 'knows who', 'good') },
        { id: 'dashboard', label: 'The BigQuery usage dashboard in the console', consequence: 'Charts of usage do not name who deleted what.', sim: watch('invoices dataset', 'deleted', 'Dashboard', 'no names', 'Theo', 'asking', 'bad') },
        { id: 'jobsview', label: 'INFORMATION_SCHEMA.JOBS', consequence: 'Possible if it was a DROP statement, and blind to deletes made in the console or API.', sim: watch('invoices dataset', 'deleted', 'JOBS view', 'only SQL jobs', 'Theo', 'maybe', 'warn') },
      ],
      correct: 'audit', why: 'Admin Activity audit logs record changes to resources, such as deleting a dataset, with who did it. They are always written and cannot be turned off.' },
    { id: 'mon-cost', from: 'priya', report: 'BigQuery costs jumped 40% this month. I want the ten queries that cost the most, and who ran them.',
      ask: 'Where do you look?',
      before: watch('BigQuery', '+40%', 'Which queries?', 'unknown', 'Priya', 'asking', 'warn'),
      options: [
        { id: 'jobsview', label: 'INFORMATION_SCHEMA.JOBS, by total_bytes_billed', consequence: 'Every query, with who ran it and what it billed. The top ten is one query.', sim: watch('BigQuery', '+40%', 'JOBS view', 'top 10 queries', 'Priya', 'has names', 'good') },
        { id: 'audit', label: 'The Admin Activity audit logs, filtered to BigQuery', consequence: 'They record changes to resources, not what each query billed.', sim: watch('BigQuery', '+40%', 'Admin Activity', 'no query costs', 'Priya', 'asking', 'bad') },
        { id: 'budget', label: 'A budget alert on the bill', consequence: 'Useful next month. It does not say which queries did it this month.', sim: watch('BigQuery', '+40%', 'Budget alert', 'too late', 'Priya', 'asking', 'warn') },
      ],
      correct: 'jobsview', why: 'The INFORMATION_SCHEMA.JOBS view lists each job with its user, bytes billed and slot time.' },
    { id: 'mon-drain', from: 'ops', report: 'The streaming Dataflow job needs new code. Stopping it must not lose the messages it has already read.',
      ask: 'How do you stop it?',
      before: watch('Pub/Sub', 'reading', 'Dataflow job', 'old code', 'BigQuery', 'writing', 'warn'),
      options: [
        { id: 'cancel', label: 'Cancel the job, then start the new one', consequence: 'It stops at once. Data held inside the job is lost.', sim: watch('Pub/Sub', 'stopped', 'Dataflow job', 'cancelled', 'BigQuery', 'rows missing', 'bad') },
        { id: 'drain', label: 'Drain the job, then start the new one', consequence: 'It stops reading, finishes what it holds, and writes it out. Nothing is lost.', sim: watch('Pub/Sub', 'paused', 'Dataflow job', 'drained', 'BigQuery', 'all rows', 'good') },
        { id: 'alert', label: 'Set an alert, then cancel', consequence: 'An alert does not save data held inside the job.', sim: watch('Pub/Sub', 'stopped', 'Dataflow job', 'cancelled', 'BigQuery', 'rows missing', 'bad') },
      ],
      correct: 'drain', why: 'Drain stops reading and finishes processing buffered data before the job ends. Cancel stops at once and can lose data in flight.' },
  ],
  clue: {
    scenario: 'Tycho Market\'s loyalty job reads receipts-sub and posts points to the loyalty app\'s API. When that API slows, the job [[noerror]]. Shoppers expect points before they leave the store, so on-call [[within]]. The job [[lure]], and receipts arrive at [[rate]].',
    phrases: [
      { id: 'noerror', text: 'falls behind without writing a single error', owner: 'job', why: 'No error means no log line to match. Watch the harm itself: the age of the oldest unacked receipt.' },
      { id: 'within', text: 'has 10 minutes to act', owner: 'dana', why: 'Nobody watches a dashboard all day. An alerting policy finds someone.' },
      { id: 'lure', text: 'already sends every error to Cloud Logging', owner: null, why: 'A log alert fires on a message in the logs. A slowdown writes none.' },
      { id: 'rate', text: '400 a minute, and none may be lost', owner: null, why: 'The rate sets how fast the backlog grows, and Pub/Sub keeps unacked receipts. Neither says what to watch.' },
    ],
    verdict: 'An alerting policy on oldest unacked message age that notifies on-call.',
  },
};

// ---------- Level 4: undo a bad day ----------

const recover: Idea = {
  id: 'recover',
  idea: 'BigQuery time travel lets you read a table as it was at any moment in its time travel window, up to 7 days back, and write those rows back. For a bad change inside the window, no restore from backup is needed.',
  runnerUp: 'Restore last week\'s table snapshot',
  facts: ['F54', 'F40', 'F55'],
  part: 'time travel on the invoices dataset',
  attempt: {
    key: 'recover-e',
    setup: 'Yesterday at 4 pm a script ran DELETE ... WHERE TRUE on Tycho\'s invoices table. 3 million rows are gone. The dataset keeps the default time travel window. The last table snapshot is from Sunday.',
    ask: 'How do you get the rows back?',
    before: chain([['invoices', '0 rows'], ['Shippers', 'no invoices']], 'bad'),
    options: [
      { id: 'snapshot', label: 'Restore Sunday\'s table snapshot',
        consequence: 'The rows come back as of Sunday. Every invoice since Sunday is lost.',
        sim: chain([['Sunday snapshot'], ['invoices', 'missing 4 days'], ['Shippers', 'some invoices']], 'warn') },
      { id: 'support', label: 'Ask Cloud Customer Care for a fail-safe recovery',
        consequence: 'Fail-safe is for after the time travel window ends. The rows are still in the window, and you can restore them yourself now.',
        sim: chain([['Support ticket'], ['invoices', 'waiting'], ['Shippers', 'no invoices']], 'warn') },
      { id: 'timetravel', label: 'Time travel to 3:59 pm yesterday',
        consequence: 'A query FOR SYSTEM_TIME AS OF 3:59 pm reads the table as it stood a minute before the delete, and the rows are written back. Nothing since then is lost.',
        sim: chain([['invoices', 'as of 3:59 pm'], ['invoices', '3 million rows'], ['Shippers', 'all invoices']], 'good', 'Restored from the time travel window.') },
    ],
    correct: 'timetravel',
    runnerUp: 'snapshot',
    why: 'Inside the time travel window, 7 days by default, you can read any earlier moment of a table and copy it back. A snapshot is only as recent as when it was taken.',
  },
  incidents: [
    { id: 'rec-old', from: 'theo', report: 'A table was deleted 10 days ago. The time travel window is 7 days. Nobody took a snapshot.',
      ask: 'Is it gone?',
      before: chain([['old_rates', 'deleted 10 days ago'], ['Finance', 'needs it']], 'bad'),
      options: [
        { id: 'timetravel', label: 'Copy the table back with time travel from 10 days ago', consequence: 'The window closed 3 days ago.', sim: chain([['Time travel', 'window closed'], ['Finance', 'nothing']], 'bad') },
        { id: 'support', label: 'Ask Cloud Customer Care for a fail-safe recovery', consequence: 'Fail-safe keeps deleted data 7 more days. Customer Care grants access, then you copy it back.', sim: chain([['Fail-safe', 'day 3 of 7'], ['Customer Care'], ['Finance', 'restored']], 'good') },
        { id: 'gone', label: 'Yes, it is gone for good', consequence: 'Not for 4 more days: fail-safe still holds it.', sim: chain([['old_rates'], ['Finance', 'gives up']], 'bad') },
      ],
      correct: 'support', why: 'After the time travel window comes a 7 day fail-safe period. Only Cloud Customer Care can open it. After that, nothing can.' },
    { id: 'rec-monthend', from: 'priya', report: 'Tonight the ledger gets a risky schema change. Theo wants a restore point from just before it, kept for 30 days. I want Theo calm.',
      ask: 'What do you set up?',
      before: chain([['ledger', 'change tonight'], ['Theo', '30 days back']], 'warn'),
      options: [
        { id: 'timetravel', label: 'Rely on time travel', consequence: 'Time travel reaches 7 days back at most.', sim: chain([['ledger'], ['Time travel', '7 days'], ['Theo', 'gone by day 8']], 'bad') },
        { id: 'support', label: 'Ask Cloud Customer Care for a fail-safe restore if it breaks', consequence: 'Fail-safe adds only 7 days, and is for emergencies.', sim: chain([['ledger'], ['Fail-safe', '7 more days'], ['Theo', 'not for this']], 'bad') },
        { id: 'snapshot', label: 'A table snapshot just before it, expiring in 30 days', consequence: 'A read-only copy of the ledger as it was, billed only for rows that later change.', sim: chain([['ledger'], ['Snapshot', 'before the change'], ['Theo', '30 days back']], 'good') },
      ],
      correct: 'snapshot', why: 'For recovery points older than the time travel window, keep table snapshots on a schedule, with an expiration.' },
    { id: 'rec-zone', from: 'dana', report: 'Our Cloud SQL order database must keep running through a zone outage, with no manual steps. Nobody gets paged.',
      ask: 'What do you configure?',
      before: chain([['Orders app'], ['Cloud SQL', 'one zone'], ['Zone outage', 'down']], 'bad'),
      options: [
        { id: 'replica', label: 'A read replica in another zone', consequence: 'Read replicas do not fail over on their own. Someone must promote one.', sim: chain([['Orders app'], ['Read replica', 'waits for a person'], ['Orders', 'down']], 'warn') },
        { id: 'ha', label: 'High availability', consequence: 'A regional instance keeps a standby in a second zone. When the zone fails, Cloud SQL fails over to it, and connections return in about a minute.', sim: chain([['Orders app'], ['Regional instance', 'failed over'], ['Orders', 'back in ~60 s']], 'good') },
        { id: 'backup', label: 'Nightly backups', consequence: 'A restore takes a person and hours, and loses the day\'s orders.', sim: chain([['Orders app'], ['Backup', 'last night'], ['Orders', 'hours down']], 'bad') },
      ],
      correct: 'ha', why: 'A Cloud SQL regional instance keeps a standby in another zone and fails over automatically. Read replicas do not fail over on their own.' },
    { id: 'rec-region', from: 'theo', report: 'The whole region holding our Cloud SQL database is down for hours. High availability failed over inside that region, which helped nobody.',
      ask: 'What brings orders back?',
      before: chain([['Orders app'], ['Region', 'down'], ['Orders', 'down']], 'bad'),
      options: [
        { id: 'ha', label: 'Wait for the high availability failover', consequence: 'Both zones are in the dead region. There is nothing to fail over to.', sim: chain([['Orders app'], ['Region', 'down'], ['Orders', 'down']], 'bad') },
        { id: 'promote', label: 'Promote the cross-region read replica to primary', consequence: 'A manual, deliberate switch. Orders resume in the other region, minus any writes the replica had not received.', sim: chain([['Orders app'], ['Replica, other region', 'promoted'], ['Orders', 'back']], 'good') },
        { id: 'backup', label: 'Restore last night\'s backup into a new instance', consequence: 'Slower, and the whole day\'s orders are lost.', sim: chain([['Orders app'], ['Backup', 'last night'], ['Orders', 'a day lost']], 'warn') },
      ],
      correct: 'promote', why: 'High availability covers a zone. For a region, promote a cross-region replica. Replication is asynchronous, so a little recent data can be lost.' },
  ],
  clue: {
    scenario: 'At Tycho Bank, a script ran [[when]] and set every credit limit to zero. The dataset [[window]] and [[billing]]. The bank [[keep]]. A table snapshot [[lure]].',
    phrases: [
      { id: 'when', text: 'two days ago at 11 am', owner: 'job', why: 'Two days back is inside the window: read the table as it was a minute before the script.' },
      { id: 'window', text: 'already keeps the default 7 day time travel window', owner: 'job', why: 'Seven days of history, so the moment before the script is still readable.' },
      { id: 'keep', text: 'must lose none of the 9,000 limit changes made this week before the script', owner: 'job', why: 'Time travel returns the table as it was just before the script, so every change up to then stays.' },
      { id: 'billing', text: 'uses physical storage billing', owner: null, why: 'Physical billing charges for the bytes time travel keeps. It does not change what you can read back.' },
      { id: 'lure', text: 'from last Sunday sits ready', owner: null, why: 'Restoring it would undo this week\'s 9,000 good changes. Time travel goes back to just before the script.' },
    ],
    verdict: 'Time travel: read the limits table as it was before the script and write it back.',
  },
};

// ---------- Launch: the nightly billing run ----------

const opt = (k: string, id: string | null | undefined) => launch.columns.find(c => c.key === k)!.options.find(o => o.id === id);

function billingSim(p: Picks, v: Verdict | null): Sim {
  const or = opt('orch', p.orch), sl = opt('slots', p.slots), wa = opt('watch', p.watch), un = opt('undo', p.undo);
  const tone = (b: boolean | undefined): Tone | undefined => (v ? (b ? 'good' : 'bad') : undefined);
  const on = (b: boolean) => (v ? (b ? 2 : 0) : 0);
  const slotsOk = p.slots === 'own' || p.slots === 'bigbase';
  return {
    nodes: [
      n('f', 'fuel file', 'in by 4 am'),
      n('o', or?.short ?? 'Run the steps', or ? (or.cost ? `${money(or.cost)} a month` : 'no cost') : 'not set', tone(v?.job), !or),
      n('b', 'Invoice build', sl ? sl.short : 'slots?', tone(v ? slotsOk : undefined), !sl),
      n('i', 'Invoices', v ? (v.lane === 'ok' ? 'out by 7 am' : v.lane === 'wrong' ? 'wrong totals' : v.lane === 'late' ? 'late' : 'out, no undo') : 'waiting', tone(v ? v.lane === 'ok' : undefined)),
      n('w', 'Who hears', wa ? wa.short : 'not set', tone(v ? p.watch === 'alert' : undefined), !wa),
      n('u', 'Undo a bad night', un ? un.short : 'not set', tone(v?.safe), !un),
    ],
    edges: [
      e('f', 'o', on(true), v ? 'good' : 'idle'),
      e('o', 'b', on(!!v?.job), v ? (v.job ? 'good' : 'bad') : 'idle'),
      e('b', 'i', on(!!v?.job), v ? (slotsOk ? 'good' : 'bad') : 'idle'),
      e('b', 'w', on(!!v), v ? (p.watch === 'alert' ? 'good' : 'bad') : 'idle'),
      e('i', 'u', on(!!v), v ? (v.safe ? 'good' : 'bad') : 'idle'),
    ],
  };
}

// Game prices: monthly, scaled for one nightly run. Their order follows the price pages; the amounts are not quotes.
// Twist over the levels: the fuel file is now always in by 4 am, so the chain only waits on its own steps and Workflows is enough.
const launch: LaunchSpec = {
  brief: 'Every night Tycho Freight bills 4,000 shippers. A partner\'s fuel-rate file is always in by 4 am. Then a Managed Service for Apache Spark job prices each parcel, and BigQuery builds the invoices, which must be out by 7 am. Eighty analysts query the same BigQuery all night.',
  checks: {
    job: 'Invoices priced with that night\'s fuel rates, every step after the one before it.',
    dana: 'Out by 7 am, even on busy nights. If a run fails, on-call hears in time to rerun it.',
    priya: 'Under $3,100 a month.',
    theo: 'Any night\'s invoices can be restored, up to 7 days back.',
  },
  budget: 3100,
  columns: [
    { key: 'orch', title: 'Run the steps', ideas: ['orchestrate'], options: [
      { id: 'cron', name: 'Fixed times: Spark at 4:00, a scheduled query for invoices at 5:30', short: 'Fixed times', desc: 'Each step starts on the clock.', cost: 0, managed: 2 },
      { id: 'airflow', name: 'A DAG in Managed Service for Apache Airflow', short: 'Airflow DAG', desc: 'Tasks in order, with retries. The environment runs all month.', cost: 480, managed: 3 },
      { id: 'workflows', name: 'Workflows, started at 4:00 by Cloud Scheduler', short: 'Workflows', desc: 'Calls each step and waits for it to finish. Billed per step.', cost: 5, managed: 1 } ] },
    { key: 'slots', title: 'Slots for the invoice build', ideas: ['capacity'], options: [
      { id: 'shared', name: 'Share the analysts\' reservation', short: 'Analysts\' slots', desc: 'Competes with whatever the analysts run.', cost: 0, managed: 1 },
      { id: 'own', name: 'Its own reservation: a 50-slot baseline, autoscaling to 300 while it runs', short: 'Own reservation', desc: 'A baseline nobody else takes. Autoscaled slots are added while it runs, when available.', cost: 2600, managed: 2 },
      { id: 'batch', name: 'Batch priority in the analysts\' reservation', short: 'Batch priority', desc: 'Starts when slots are idle.', cost: 0, managed: 1 },
      { id: 'bigbase', name: 'Its own reservation: a 300-slot baseline, always on', short: '300 slots always', desc: 'Never short of slots, billed every hour.', cost: 13100, managed: 3 } ] },
    { key: 'watch', title: 'Who hears when it fails', ideas: ['monitor'], options: [
      { id: 'dashboard', name: 'A Cloud Monitoring dashboard of the run', short: 'Dashboard', desc: 'Charts for whoever looks.', cost: 0, managed: 3 },
      { id: 'alert', name: 'An alerting policy: run failed, or no invoices by 5 am, notifies on-call', short: 'Alert to on-call', desc: 'Someone is notified at night.', cost: 0, managed: 2 },
      { id: 'none', name: 'Check the invoices in the morning', short: 'Morning check', desc: 'Someone looks at 8 am.', cost: 0, managed: 1 } ] },
    { key: 'undo', title: 'Undo a bad night', ideas: ['recover'], options: [
      { id: 'tt2', name: 'Time travel window cut to 2 days', short: '2-day window', desc: 'On physical storage billing, less time travel storage to pay for.', cost: 0, managed: 1 },
      { id: 'tt7', name: 'The default 7 day time travel window', short: '7-day window', desc: 'Read any moment from the last 7 days.', cost: 10, managed: 2 },
      { id: 'snap', name: 'A table snapshot each night, kept 30 days', short: 'Nightly snapshots', desc: 'Read-only copies, billed for rows that later change.', cost: 40, managed: 3 } ] },
  ],
  unused: () => [],
  judge(p: Picks): Verdict {
    const bill = ['orch', 'slots', 'watch', 'undo'].reduce((s, k) => s + (opt(k, p[k])?.cost ?? 0), 0);
    let job = true;
    let jobWhy = 'Each step starts when the one before it is done, so invoices use that night\'s fuel rates.';
    if (p.orch === 'cron') { job = false; jobWhy = 'On a slow night Spark is still pricing at 5:30, and the invoice query reads half-priced parcels.'; }
    else if (p.orch === 'airflow') jobWhy = 'The DAG runs each task after the one before. Workflows would too, for less: the file is always in by 4 am, so no sensor is needed.';
    else if (p.orch === 'workflows') jobWhy = 'Workflows waits for each step before the next. The file is always in by 4 am, so a fixed start is safe.';
    let fast = true;
    let fastWhy = 'The invoice build has a baseline nobody else can take, autoscaling adds more while it runs, and a failed run reaches on-call at night.';
    if (p.slots === 'shared') { fast = false; fastWhy = 'On busy nights the analysts\' queries share out the slots, and invoices finish after 7 am.'; }
    else if (p.slots === 'batch') { fast = false; fastWhy = 'Batch queries wait for idle slots. On busy nights there are none until morning.'; }
    else if (p.watch !== 'alert') { fast = false; fastWhy = p.watch === 'dashboard' ? 'The dashboard shows the failure to nobody at 3 am. The rerun starts too late.' : 'A morning check finds a failed run at 8 am, an hour after the deadline.'; }
    else if (p.slots === 'bigbase') fastWhy = 'A 300-slot baseline never runs short, and on-call hears at night. It is also billed every hour of the month.';
    let safe = true;
    let safeWhy = 'Any night in the last 7 days can be read back with time travel and restored.';
    if (p.undo === 'tt2') { safe = false; safeWhy = 'A 2 day window cannot reach a bad run from last week.'; }
    else if (p.undo === 'snap') safeWhy = 'Nightly snapshots cover 30 days. The default time travel window already covered 7, for less.';
    const lane = !job ? 'wrong' : !fast ? 'late' : safe ? 'ok' : 'noundo';
    return { bill, job, jobWhy, fast, fastWhy, lagSeconds: 0, lag: '', safe, safeWhy, lane };
  },
  kicker: 'New brief · Tycho Freight nightly billing',
  twist: 'the fuel file is now always in by 4 am',
  diagramLabel: "Tycho Freight's nightly billing run. Dashed parts are not built yet.",
  sim: (p, v) => billingSim(p, v),
  laneAxis: 'what the shippers get in the morning',
  lanes: [
    { id: 'ok', label: 'Right, by 7 am', test: v => v.lane === 'ok' },
    { id: 'noundo', label: 'Right, no undo', test: v => v.lane === 'noundo' },
    { id: 'late', label: 'After 7 am', test: v => v.lane === 'late' },
    { id: 'wrong', label: 'Wrong totals', test: v => v.lane === 'wrong' },
  ],
  outcome: v => (v.lane === 'ok' ? 'Invoices are right and out by 7 am.' : v.lane === 'noundo' ? 'Invoices are out, but a bad night cannot be undone.' : v.lane === 'late' ? 'Invoices miss the 7 am deadline.' : 'Invoices go out with wrong totals.'),
  share: {
    headline: ['I keep 4,000 invoices', 'on time, every night'],
    sub: ['Steps in order, slots of their own,', 'an alert at 3 am, and a 7 day undo.'],
    parts: ['Workflows', 'BigQuery reservations', 'Cloud Monitoring'],
    post: 'I ran a nightly billing pipeline in a study game about data engineering: invoices for 4,000 shippers by 7 am, with its own BigQuery slots, an alert to on-call, and a 7 day undo.',
  },
  cheapHint(p) {
    const tips: string[] = [];
    if (p.orch === 'airflow') tips.push('With the file always in by 4 am, Workflows chains the steps without an environment billed all month.');
    if (p.undo === 'snap') tips.push('The default time travel window already reaches 7 days back.');
    return tips.length ? tips.join(' ') : null;
  },
};

// ---------- Peaks ----------

const peaks: Record<string, Level['peak']> = {
  'maintain-1': {
    by: 'ops', title: 'The late file',
    text: 'Storm night: the fuel file lands at 4:52 am. The sensor has waited since midnight. The DAG loads it at 4:52, prices by 6:10, and invoices are out at 6:41.',
    sim: chain([['fuel file', 'lands 4:52'], ['Sensor', 'waited'], ['Spark pricing', '6:10'], ['Invoices', 'out 6:41']], 'good', 'Late file, on-time invoices.'),
  },
  'maintain-2': {
    by: 'dana', title: 'Quarter-end crunch',
    text: 'Quarter end: analysts run twice their usual load all night. The invoice build keeps its own slots and finishes at 5:40 am, same as any night.',
    sim: slots('Two reservations', 'invoices protected', 'Invoice build', 'done 5:40 am', 'good', 'Analysts', 'twice the load', 'good', 'Busiest night of the quarter, deadline held.'),
  },
  'maintain-3': {
    by: 'ops', title: 'Caught at 1:10 am',
    text: 'The stream stalls again at 1 am. The alert fires at 1:10, on-call restarts the job by 1:25, and the backlog drains before anyone wakes up.',
    sim: watch('Pub/Sub backlog', 'draining', 'Alerting policy', 'fired 1:10 am', 'On-call', 'fixed by 1:25', 'good', 'Backlog empty by 2 am.'),
  },
  'maintain-4': {
    by: 'theo', title: 'The undo button',
    text: 'A script truncates the rates table at 11 am. By 11:20 the rates are back as of 10:59, and the noon billing run never notices.',
    sim: chain([['rates', 'truncated 11 am'], ['Time travel', 'as of 10:59'], ['rates', 'restored 11:20']], 'good', 'Twenty minutes, inside the 7-day window.'),
  },
};

const levels: Level[] = [
  { id: 'maintain-1', title: 'One step after another', hook: 'Five steps, one file that shows up whenever it likes, and invoices due at seven. I want this to run itself.', hookBy: 'dana', symptom: 'Invoices built from half-priced parcels', idea: orchestrate, peak: peaks['maintain-1'] },
  { id: 'maintain-2', title: 'Slots for the deadline', hook: 'Eighty analysts and one deadline, all in the same pool. Guess which one loses.', hookBy: 'dana', symptom: 'Invoices late on busy nights', idea: capacity, peak: peaks['maintain-2'] },
  { id: 'maintain-3', title: 'Someone hears', hook: 'The job died at one in the morning and we heard at nine. Never again.', hookBy: 'ops', symptom: 'Eight hours of silence', idea: monitor, peak: peaks['maintain-3'] },
  { id: 'maintain-4', title: 'Undo', hook: 'Somebody deleted three million invoices. Tell me we can get them back.', hookBy: 'theo', symptom: 'Three million rows gone', idea: recover, peak: peaks['maintain-4'] },
];

function maintainCloud(done: string[], _launched: boolean): { title: string; sim: Sim }[] {
  const has = (id: string) => done.includes(id);
  const l1 = has('maintain-1'), l2 = has('maintain-2'), l3 = has('maintain-3'), l4 = has('maintain-4');
  const billing: Sim = {
    nodes: [
      n('f', 'fuel file', 'nightly'),
      n('o', 'Airflow DAG', l1 ? 'steps in order' : 'not built', l1 ? 'good' : undefined, !l1),
      n('b', 'Invoice build', l2 ? 'own reservation' : 'shared slots', l2 ? 'good' : 'warn'),
      n('i', 'Invoices', l1 && l2 ? 'out by 7 am' : 'not ready', l1 && l2 ? 'good' : undefined),
    ],
    edges: [
      e('f', 'o', l1 ? 2 : 0, l1 ? 'good' : 'idle'),
      e('o', 'b', l1 ? 2 : 0, l1 ? 'good' : 'idle'),
      e('b', 'i', l1 && l2 ? 2 : 0, l1 && l2 ? 'good' : 'idle'),
    ],
    log: undefined,
  };
  const safety: Sim = {
    nodes: [
      n('m', 'Alerting policy', l3 ? 'notifies on-call' : 'not set', l3 ? 'good' : undefined, !l3),
      n('c', 'On-call', l3 ? 'hears at night' : 'hears at 9 am', l3 ? 'good' : 'warn'),
      n('t', 'Time travel', l4 ? '7 days back' : 'not used', l4 ? 'good' : undefined, !l4),
    ],
    edges: [e('m', 'c', l3 ? 2 : 0, l3 ? 'good' : 'idle')],
  };
  return [{ title: 'Tycho Freight, nightly billing', sim: billing }, { title: 'Safety net', sim: safety }];
}

// ---------- Change orders: one fact changes after the launch passes ----------

const changes: ChangeOrder[] = [
  { id: 'thirty', by: 'theo', text: 'Auditors now want any night\'s invoices restorable up to 30 days back.',
    dropTips: ['The default time travel window already reaches 7 days back.'],
    checks: { theo: 'Any night\'s invoices can be restored, up to 30 days back.' },
    judge(p, v) {
      let next = v;
      if (p.undo === 'tt7') next = { ...v, safe: false, safeWhy: 'Time travel reaches 7 days at most. Nights 8 to 30 cannot be read back.' };
      else if (p.undo === 'snap') next = { ...v, safeWhy: 'Nightly snapshots kept 30 days cover every night the auditors can ask for.' };
      const lane = !next.job ? 'wrong' : !next.fast ? 'late' : next.safe ? 'ok' : 'noundo';
      return { ...next, lane };
    } },
];

export const maintain: Unit = {
  id: 'maintain',
  number: 5,
  title: 'Maintain',
  subtitle: 'keeping it running',
  course: 'Professional Data Engineer',
  levels,
  launch,
  changes,
  launchLine: 'Tycho Freight bills every shipper overnight. The totals must be right and out by seven. When a night goes bad, I want it undone, not explained.',
  cloud: maintainCloud,
};
