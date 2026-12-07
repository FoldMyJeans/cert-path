import type { ChangeOrder, Idea, Level, LaunchSpec, Mark, Picks, Sim, Tone, Unit, Verdict } from '../engine/types';
import { e, n, only, query, sim, table, tile } from './kit';

// Unit 3 of the Associate Data Practitioner course: The Night Run (exam section 3, pipeline orchestration).
// Weeks 7 to 9. The counts must rebuild themselves before the 5:00 vans, and Nell must be able to run it alone.
// Every wrong attempt option is the right answer somewhere in this unit; every claim names a row in facts-night.ts.

const plan = (fresh: string, tone: Tone, value = 'Mill Lane: 6 bikes') => tile('Van plan', value, { fresh, tone });

// ---------- Level 1: one statement at 4:30 ----------

const COUNTS_SQL = 'CREATE OR REPLACE TABLE station_counts AS\nSELECT station, COUNT(*) AS rides\nFROM rides\nWHERE DATE(start_time) = CURRENT_DATE() - 1\nGROUP BY station';

const scheduleSql: Idea = {
  id: 'schedule-sql',
  idea: 'One SQL statement at a set time is a scheduled query: BigQuery runs it, with nothing else to keep alive.',
  runnerUp: 'A Managed Airflow environment with a one task DAG',
  facts: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'],
  part: 'A scheduled query at 4:30 that rebuilds station_counts',
  attempt: {
    setup: 'Every night at 11 p.m. you run one SQL statement by hand. It rebuilds station_counts from yesterday\'s rides, and the van plan reads that table at 4:45. Sunday you were asleep.',
    ask: 'What runs that statement at 4:30 every night without you?',
    before: sim(
      [n('you', 'You', 'by hand, 11 p.m.', 'warn'), n('rides', 'rides table', '14,200 yesterday'), n('counts', 'station_counts', 'built Saturday', 'bad'), n('plan', 'Van plan', 'read 4:45', 'bad')],
      [e('you', 'counts', 0, 'warn', 'skipped Sunday'), e('rides', 'counts', 0, 'idle'), e('counts', 'plan', 1, 'bad')],
      'Monday 4:45: the plan reads a table built on Saturday.',
      [query(COUNTS_SQL, 'Read 380 MB', { time: 'run by hand' }), plan('data from Saturday', 'bad')]),
    options: [
      { id: 'airflow', label: 'A Managed Service for Apache Airflow (was Cloud Composer) environment, running a one task DAG at 4:30',
        consequence: 'The statement runs at 4:30. So does an Airflow environment, all day and all month, billed for its capacity, plus a Python file to keep working. A whole service for one statement.',
        sim: sim([n('af', 'Airflow environment', 'always on', 'warn'), n('rides', 'rides table'), n('counts', 'station_counts', 'built 4:31', 'good'), n('plan', 'Van plan', 'today', 'good')],
          [e('af', 'counts', 1, 'warn', 'DAG, 1 task'), e('rides', 'counts', 2, 'good'), e('counts', 'plan', 2, 'good')], 'Right table, and a server running all month for it.',
          [tile('This month', '$380', { sub: 'game price. About half a bike, for one statement', tone: 'warn' })]) },
      { id: 'schedq', label: 'A scheduled query in BigQuery, every day at 4:30',
        consequence: 'BigQuery runs the statement at 4:30 each night. Nothing else runs between nights, and a failed run can email you.',
        sim: sim([n('sq', 'Scheduled query', 'daily 4:30', 'good'), n('rides', 'rides table'), n('counts', 'station_counts', 'built 4:31', 'good'), n('plan', 'Van plan', 'today', 'good')],
          [e('sq', 'counts', 2, 'good'), e('rides', 'counts', 2, 'good'), e('counts', 'plan', 2, 'good')], 'One statement, one schedule, inside BigQuery.',
          [plan('built 4:31 today', 'good')]) },
      { id: 'scheduler', label: 'Cloud Scheduler at 4:30',
        consequence: 'At 4:30 Cloud Scheduler calls a web address or posts to a topic. It cannot run SQL by itself, so nothing rebuilds station_counts.',
        sim: sim([n('cs', 'Cloud Scheduler', 'fired 4:30'), n('rides', 'rides table'), n('counts', 'station_counts', 'built Saturday', 'bad'), n('plan', 'Van plan', 'Saturday', 'bad')],
          [e('cs', 'counts', 0, 'bad', 'no SQL'), e('counts', 'plan', 1, 'bad')], 'The clock rang. Nobody answered.',
          [plan('data from Saturday', 'bad')]) },
    ],
    correct: 'schedq',
    runnerUp: 'airflow',
    why: 'One statement on a clock is what a scheduled query is for: BigQuery runs it, nothing stays running between nights, and it can email you when a run fails. Managed Airflow runs it too, but you pay for an environment all month and keep a Python file for one line of work.',
  },
  incidents: [
    { id: 'schedule-sql-repair', from: 'gus', report: 'Workshop list due by 6:00 each morning: bikes with three or more complaints yesterday. It is one SELECT into one table. Nobody is in before 7:00.',
      ask: 'What runs it?',
      before: only([table('repair_list, today', ['bike', 'complaints'], [['B-114', null], ['B-372', null]], { cellTone: { '0,1': 'bad', '1,1': 'bad' }, foot: 'Not built since Friday.' })]),
      options: [
        { id: 'scheduler', label: 'A Cloud Scheduler job at 5:30', consequence: 'The clock fires and calls nothing that runs SQL. The list stays empty.', sim: only([tile('Repair list', 'empty', { fresh: 'built Friday', tone: 'bad' })]) },
        { id: 'schedq', label: 'A scheduled query at 5:30', consequence: 'BigQuery builds the list at 5:30. The workshop finds it at 7:00.', sim: only([tile('Repair list', '9 bikes', { fresh: 'built 5:31 today', tone: 'good' })]) },
        { id: 'airflow', label: 'A Managed Airflow DAG at 5:30', consequence: 'The list arrives, along with an environment billed all month for one SELECT.', sim: only([tile('Repair list', '9 bikes', { fresh: 'built 5:31', sub: 'plus an Airflow environment, always on', tone: 'warn' })]) },
      ],
      correct: 'schedq', why: 'One SELECT at a set time is a scheduled query. Nothing else has to exist between mornings.' },
    { id: 'schedule-sql-tablets', from: 'gus', report: 'At 4:40 the van tablets must be told to fetch the new plan. That is one call to their web address. No SQL, no table.',
      ask: 'What makes the call at 4:40?',
      before: sim([n('plan', 'Van plan', 'ready 4:31'), n('tab', 'Van tablets', 'still on yesterday', 'bad')], [e('plan', 'tab', 0, 'bad', 'nobody calls')]),
      options: [
        { id: 'schedq', label: 'A scheduled query at 4:40', consequence: 'A scheduled query runs SQL in BigQuery. There is no SQL here, and the tablets are never called.', sim: sim([n('plan', 'Van plan', 'ready 4:31'), n('tab', 'Van tablets', 'yesterday', 'bad')], [e('plan', 'tab', 0, 'bad')]) },
        { id: 'airflow', label: 'A Managed Airflow DAG that makes the call', consequence: 'The call goes out, from an environment that now runs all month to make one call.', sim: sim([n('af', 'Airflow', 'always on', 'warn'), n('tab', 'Van tablets', 'today', 'good')], [e('af', 'tab', 2, 'warn')]) },
        { id: 'scheduler', label: 'A Cloud Scheduler job that calls the tablets\' address at 4:40', consequence: 'At 4:40 the call goes out. Every tablet fetches tonight\'s plan.', sim: sim([n('cs', 'Cloud Scheduler', '4:40', 'good'), n('tab', 'Van tablets', 'today', 'good')], [e('cs', 'tab', 2, 'good', 'HTTP call')]) },
      ],
      correct: 'scheduler', why: 'No SQL, so no scheduled query. Calling a web address at a set time is exactly what Cloud Scheduler does.' },
    { id: 'schedule-sql-monday', from: 'bea', report: 'District totals every Monday at 7:00: one INSERT into the totals table. Does that really need a server running all week? That is a bike a quarter.',
      ask: 'What runs it?',
      before: only([table('district_totals', ['week', 'district', 'rides'], [['week 6', 'East', 9310], ['week 7', 'East', null]], { cellTone: { '1,2': 'bad' } })]),
      options: [
        { id: 'airflow', label: 'A Managed Airflow DAG, Mondays at 7:00', consequence: 'Totals arrive. So does a bill for an environment that idles six and a half days a week.', sim: only([tile('This month', '$380', { sub: 'game price. For one INSERT a week', tone: 'bad' })]) },
        { id: 'scheduler', label: 'A Cloud Scheduler job, Mondays at 7:00', consequence: 'It rings at 7:00 and runs no SQL. Week 7 stays empty.', sim: only([tile('Week 7 totals', 'missing', { tone: 'bad' })]) },
        { id: 'schedq', label: 'A scheduled query, Mondays at 7:00', consequence: 'BigQuery runs the INSERT each Monday and costs only the query.', sim: only([tile('Week 7 totals', 'East 9,880', { fresh: 'Monday 7:01', tone: 'good' })]) },
      ],
      correct: 'schedq', why: 'A weekly statement is still one statement on a clock. A scheduled query costs the query and nothing between runs.' },
    { id: 'schedule-sql-email', from: 'nell', report: 'The 4:30 scheduled query failed twice this month. Both times I heard from Gus at 5:10. One setting, and I hear first?',
      ask: 'What do you turn on?',
      before: only([table('Run history', ['night', 'started', 'state'], [['Tue', '4:30', 'done'], ['Wed', '4:30', 'failed'], ['Thu', '4:30', 'done']], { cellTone: { '1,2': 'bad' } })]),
      options: [
        { id: 'airflow', label: 'Move the statement into Managed Airflow', consequence: 'A new environment to run, and still nobody has said who hears about a failure.', sim: only([tile('Failed runs heard about', '0 of 2', { tone: 'bad' })]) },
        { id: 'email', label: 'Email notifications for failed runs, on the scheduled query', consequence: 'The next failure lands in Nell\'s inbox at 4:31, before Gus is even up.', sim: only([tile('Failed runs heard about', 'at 4:31', { tone: 'good' })]) },
        { id: 'history', label: 'Check the run history each morning at 8:00', consequence: 'The failure is there at 8:00. The vans left at 5:00.', sim: only([tile('Heard about it', '8:00', { sub: 'vans left 5:00', tone: 'bad' })]) },
      ],
      correct: 'email', why: 'A scheduled query can email on failed runs, a box to tick in its settings. Moving it or reading history later does not tell anyone in time.' },
    { id: 'schedule-sql-city', from: 'ines', report: 'For the record, the city wants yesterday\'s district counts in its shared table by 6:00 daily. One statement writes them. Nobody at Tycho is up at 6:00.',
      ask: 'What writes them each day?',
      before: only([tile('City table', 'district counts', { fresh: 'data from Thursday', tone: 'bad' })]),
      options: [
        { id: 'schedq', label: 'A scheduled query at 5:30', consequence: 'BigQuery writes the counts at 5:30 every day. Ines reads them at 6:00.', sim: only([tile('City table', 'district counts', { fresh: 'built 5:31 today', tone: 'good' })]) },
        { id: 'scheduler', label: 'A Cloud Scheduler job at 5:30', consequence: 'The clock rings at 5:30 and nothing runs the SQL.', sim: only([tile('City table', 'district counts', { fresh: 'data from Thursday', tone: 'bad' })]) },
        { id: 'airflow', label: 'A Managed Airflow DAG', consequence: 'Counts arrive, with an always on environment behind one statement.', sim: only([tile('City table', 'district counts', { fresh: 'built 5:31', sub: 'Airflow, always on', tone: 'warn' })]) },
      ],
      correct: 'schedq', why: 'Same shape as the station counts: one statement, a fixed time, nothing to wait for. A scheduled query.' },
  ],
  clue: {
    scenario: 'The finance office needs a weekly table of rental income per district, built from [[one]] over last week\'s rentals and ready [[mon]]. The rentals table holds [[rows]]. The budget does not cover [[server]]. The report goes to [[bank]].',
    phrases: [
      { id: 'one', text: 'one SQL statement', owner: 'nell', why: 'One statement needs nothing to put steps in order. BigQuery can run it on a schedule by itself.' },
      { id: 'mon', text: 'every Monday by 7:00', owner: 'gus', why: 'A fixed time with nothing to wait for. A clock is enough.' },
      { id: 'server', text: 'anything running all week', owner: 'bea', why: 'That rules out an Airflow environment, billed for its capacity between runs.' },
      { id: 'rows', text: '2 million rows', owner: null, why: 'Size changes what each run reads, not what starts it.' },
      { id: 'bank', text: 'the bank', owner: null, why: 'Who reads the table does not change how it is built.' },
    ],
    verdict: 'A scheduled query, every Monday at 7:00.',
  },
};

// ---------- Level 2: when the file lands ----------

const landing = (rows: (string | number | null)[][], tone: Record<string, Tone> = {}, foot?: string) =>
  table('weather-in, last 4 nights', ['night', 'file landed', 'load ran', 'rows loaded'], rows, { cellTone: tone, foot });

const fileEvent: Idea = {
  id: 'file-event',
  idea: 'When a file lands at no fixed time, let the landing start the work: an Eventarc trigger, not a clock that keeps checking.',
  runnerUp: 'Cloud Scheduler checking every minute',
  facts: ['C3', 'C7', 'C8', 'C9', 'C10', 'C11'],
  part: 'An Eventarc trigger on weather-in that starts the load',
  attempt: {
    setup: 'The weather office drops its file in the bucket weather-in some time between 1:00 and 4:10. The load runs at 2:00. Tuesday the file landed at 3:52, so the load read an empty folder and the plan used Monday\'s rain.',
    ask: 'What should start the load?',
    before: sim(
      [n('wx', 'Weather office', 'file 1:00 to 4:10'), n('bucket', 'weather-in', 'empty at 2:00', 'warn'), n('clock', 'Clock', '2:00'), n('load', 'Load', '0 rows', 'bad'), n('plan', 'Van plan', 'Monday\'s rain', 'bad')],
      [e('wx', 'bucket', 1, 'warn', 'landed 3:52'), e('clock', 'load', 2), e('bucket', 'load', 0, 'bad'), e('load', 'plan', 1, 'bad')],
      'Tuesday: the load ran 112 minutes before its file.',
      [landing([['Sat', '1:14', '2:00', 96], ['Sun', '1:40', '2:00', 96], ['Mon', '1:22', '2:00', 96], ['Tue', '3:52', '2:00', 0]], { '3,1': 'warn', '3,3': 'bad' })]),
    options: [
      { id: 'poll', label: 'Cloud Scheduler every minute from 1:00, checking for the file and loading it if it is there',
        consequence: 'It catches the file, up to a minute late. It also wakes 172 times on Tuesday to find nothing, and the check is one more piece of code to look after.',
        sim: sim([n('wx', 'Weather office'), n('bucket', 'weather-in', 'landed 3:52'), n('cs', 'Check every minute', '172 empty checks', 'warn'), n('load', 'Load', '96 rows', 'good')],
          [e('wx', 'bucket', 1), e('cs', 'bucket', 3, 'warn', 'is it there?'), e('bucket', 'load', 2, 'good')], 'Loaded 3:53, after 172 checks that found nothing.',
          [landing([['Sat', '1:14', '1:15', 96], ['Sun', '1:40', '1:41', 96], ['Mon', '1:22', '1:23', 96], ['Tue', '3:52', '3:53', 96]], {}, '252 checks over 4 nights, 4 of them useful.')]) },
      { id: 'event', label: 'An Eventarc trigger on weather-in: the moment a file lands, a Cloud Run function (was Cloud Functions) loads it',
        consequence: 'Tuesday replays: the file lands at 3:52 and the load starts at 3:52. Between files, nothing runs at all.',
        sim: sim([n('wx', 'Weather office'), n('bucket', 'weather-in', 'landed 3:52'), n('ev', 'Eventarc trigger', 'file landed', 'good'), n('fn', 'Load function', '96 rows', 'good'), n('plan', 'Van plan', 'tonight\'s rain', 'good')],
          [e('wx', 'bucket', 1), e('bucket', 'ev', 2, 'good', 'event'), e('ev', 'fn', 2, 'good'), e('fn', 'plan', 2, 'good')], 'One event, one load, no waiting.',
          [landing([['Sat', '1:14', '1:14', 96], ['Sun', '1:40', '1:40', 96], ['Mon', '1:22', '1:22', 96], ['Tue', '3:52', '3:52', 96]], { '3,2': 'good', '3,3': 'good' })]) },
      { id: 'schedq', label: 'Move the load to a scheduled query at 4:20, after the latest file so far',
        consequence: 'Fine until the night the file lands at 4:25. Then the plan runs on yesterday\'s weather, or waits and misses the vans.',
        sim: sim([n('clock', 'Scheduled query', '4:20'), n('bucket', 'weather-in', 'landed 4:25', 'warn'), n('load', 'Load', '0 rows', 'bad'), n('plan', 'Van plan', 'yesterday\'s rain', 'bad')],
          [e('clock', 'load', 2), e('bucket', 'load', 0, 'bad'), e('load', 'plan', 1, 'bad')], 'A later clock is a later guess.',
          [plan('weather from yesterday', 'bad')]) },
    ],
    correct: 'event',
    runnerUp: 'poll',
    why: 'The file landing is the signal, so let it start the work: Cloud Storage fires an event when a file is finalized, and Eventarc hands it to a Cloud Run function. Polling also finds the file, but it runs hundreds of empty checks and is still up to a minute late. A later clock only moves the guess.',
  },
  incidents: [
    { id: 'file-event-docks', from: 'depot', report: 'Each of 60 docks uploads its own file when its battery wakes, any time from midnight to 4:00. Each file should load within minutes of landing.',
      ask: 'What starts each load?',
      before: sim([n('docks', '60 docks', 'midnight to 4:00'), n('bucket', 'dock-files'), n('load', 'Load', 'not started', 'idle')], [e('docks', 'bucket', 2), e('bucket', 'load', 0, 'idle')]),
      options: [
        { id: 'schedq', label: 'One scheduled load at 4:15', consequence: 'Files from midnight wait four hours. The 4:14 dock just makes it; the 4:16 one waits a day.', sim: sim([n('bucket', 'dock-files', '60 files waiting', 'warn'), n('load', 'Load', '4:15 only', 'warn')], [e('bucket', 'load', 1, 'warn')]) },
        { id: 'event', label: 'An Eventarc trigger on the bucket, starting a load function per file', consequence: 'Each file loads the minute it lands, all 60 of them.', sim: sim([n('bucket', 'dock-files'), n('ev', 'Eventarc', '60 events', 'good'), n('load', 'Load function', 'within a minute', 'good')], [e('bucket', 'ev', 3, 'good'), e('ev', 'load', 3, 'good')]) },
        { id: 'poll', label: 'A check every minute, all night', consequence: 'Loads arrive, after 240 checks a night, most of them finding nothing new.', sim: sim([n('cs', 'Check every minute', '240 a night', 'warn'), n('bucket', 'dock-files'), n('load', 'Load', 'loads', 'good')], [e('cs', 'bucket', 3, 'warn'), e('bucket', 'load', 2, 'good')]) },
      ],
      correct: 'event', why: 'Files that land at their own times, each needed within minutes: let each landing fire its own event.' },
    { id: 'file-event-forecast', from: 'nell', report: 'The weather office stopped sending files. It now posts the forecast on its own website, usually after 2:00. Nothing tells us when.',
      ask: 'What gets the forecast in?',
      before: sim([n('site', 'Weather website', 'posts after 2:00'), n('bucket', 'weather-in', 'nothing lands', 'warn'), n('load', 'Load', 'idle', 'idle')], [e('site', 'bucket', 0, 'idle')]),
      options: [
        { id: 'event', label: 'Keep the Eventarc trigger on weather-in', consequence: 'Nothing ever lands in weather-in now, so the trigger never fires.', sim: sim([n('site', 'Weather website'), n('ev', 'Eventarc trigger', 'never fires', 'bad'), n('plan', 'Van plan', 'no weather', 'bad')], [e('site', 'ev', 0, 'bad')]) },
        { id: 'poll', label: 'Cloud Scheduler every 10 minutes from 2:00, fetching the forecast if it changed', consequence: 'The forecast is in within 10 minutes of being posted, about 12 checks a night.', sim: sim([n('cs', 'Check every 10 min', 'from 2:00', 'good'), n('site', 'Weather website'), n('load', 'Load', 'fetched 2:30', 'good')], [e('cs', 'site', 2, 'good', 'changed?'), e('site', 'load', 2, 'good')]) },
        { id: 'schedq', label: 'A scheduled query at 2:00 that reads the website', consequence: 'A scheduled query runs SQL on BigQuery tables. It cannot fetch a web page.', sim: sim([n('sq', 'Scheduled query', '2:00'), n('site', 'Weather website'), n('load', 'Load', 'nothing', 'bad')], [e('sq', 'site', 0, 'bad')]) },
      ],
      correct: 'poll', why: 'An event needs something in your cloud to change. A website outside it sends no event, so here a clock that checks is the honest answer.' },
    { id: 'file-event-unlocks', from: 'gus', report: 'From Monday every dock unlock is a message on the Pub/Sub topic unlocks, all day. By 7:00 rush I want each one in BigQuery within seconds, as it is.',
      ask: 'What puts them in BigQuery?',
      before: sim([n('docks', 'Docks', 'every unlock'), n('topic', 'unlocks', 'Pub/Sub topic'), n('bq', 'unlocks table', 'empty', 'idle')], [e('docks', 'topic', 3), e('topic', 'bq', 0, 'idle')]),
      options: [
        { id: 'event', label: 'A Cloud Run function per message that writes one row', consequence: 'Rows land, from code someone now has to keep running, for a copy Pub/Sub can make by itself.', sim: sim([n('topic', 'unlocks'), n('fn', 'Function', 'code to maintain', 'warn'), n('bq', 'unlocks table', 'rows land', 'good')], [e('topic', 'fn', 3, 'warn'), e('fn', 'bq', 3, 'good')]) },
        { id: 'bqsub', label: 'A BigQuery subscription on unlocks', consequence: 'Pub/Sub writes each message into the table as it arrives. No code, no job.', sim: sim([n('topic', 'unlocks'), n('sub', 'BigQuery subscription', 'writes rows', 'good'), n('bq', 'unlocks table', 'seconds old', 'good')], [e('topic', 'sub', 3, 'good'), e('sub', 'bq', 3, 'good')]) },
        { id: 'schedq', label: 'A scheduled query every 5 minutes', consequence: 'A scheduled query reads tables, not topics, and five minutes is not seconds.', sim: sim([n('topic', 'unlocks', 'piling up', 'warn'), n('bq', 'unlocks table', 'empty', 'bad')], [e('topic', 'bq', 0, 'bad')]) },
      ],
      correct: 'bqsub', why: 'Messages already flowing through Pub/Sub, wanted as they are: a BigQuery subscription writes them straight into the table with no code in between.' },
    { id: 'file-event-parts', from: 'bea', report: 'The workshop scanner drops a parts file once or twice a week, never on a schedule. We pay for a check every minute, about 10,000 checks a week.',
      ask: 'What should start the parts load?',
      before: only([tile('Checks this week', '10,080', { sub: '2 found a file', tone: 'warn' })]),
      options: [
        { id: 'event', label: 'An Eventarc trigger on the parts bucket', consequence: 'Two files, two loads. Nothing runs the rest of the week.', sim: only([tile('Runs this week', '2', { sub: 'one per file', tone: 'good' })]) },
        { id: 'poll', label: 'Check every 5 minutes instead', consequence: 'Down to about 2,000 checks, and loads up to five minutes late.', sim: only([tile('Checks this week', '2,016', { sub: '2 found a file', tone: 'warn' })]) },
        { id: 'schedq', label: 'A scheduled load every Friday', consequence: 'Monday\'s file waits four days for its load.', sim: only([tile('Parts list', 'Monday file', { fresh: 'loaded Friday', tone: 'bad' })]) },
      ],
      correct: 'event', why: 'Rare files at random times are where polling wastes the most. An event runs only when there is something to do.' },
    { id: 'file-event-map', from: 'ines', report: 'For the record, the city drops a corrected district map into your bucket a few times a year, never announced. Counts must use it the same night.',
      ask: 'What picks it up?',
      before: only([table('district_map', ['station', 'district'], [['Mill Lane', 'Harbour'], ['Ash Road', 'East']], { cellTone: { '0,1': 'warn' }, foot: 'City file of 12 Nov not loaded.' })]),
      options: [
        { id: 'poll', label: 'A check every hour, all year', consequence: 'About 8,700 checks a year to catch three files, each up to an hour late.', sim: only([tile('Checks a year', '8,760', { sub: '3 found a file', tone: 'warn' })]) },
        { id: 'schedq', label: 'A scheduled load on the first of each month', consequence: 'A map dropped on the 2nd is wrong for a month.', sim: only([tile('District map', 'old', { fresh: 'loaded 1 Nov', tone: 'bad' })]) },
        { id: 'event', label: 'An Eventarc trigger on the bucket that loads the map when it lands', consequence: 'The map loads the minute the city drops it. That night\'s counts use it.', sim: only([tile('District map', 'current', { fresh: 'loaded 12 Nov, 14:02', tone: 'good' })]) },
      ],
      correct: 'event', why: 'An unannounced file in your own bucket is exactly what an event trigger is for.' },
  ],
  clue: {
    scenario: 'The member app exports sign ups to the bucket members-in [[when]]. Each export is [[size]]. New members must be able to ride [[fast]], with [[nocheck]]. The app team [[team]].',
    phrases: [
      { id: 'when', text: 'whenever its own nightly job finishes', owner: 'ines', alt: 'gus', why: 'No fixed time, so any clock guesses. Load before it lands and the count is wrong.' },
      { id: 'fast', text: 'within minutes of the file landing', owner: 'gus', why: 'The landing itself must start the load.' },
      { id: 'nocheck', text: 'nothing checking an empty bucket all night', owner: 'nell', why: 'That rules out polling: a part that runs for nothing.' },
      { id: 'size', text: 'about 2 MB', owner: null, why: 'Size does not change what starts the load.' },
      { id: 'team', text: 'works in another time zone', owner: null, why: 'Where the team sits does not matter. When the file lands does.' },
    ],
    verdict: 'An Eventarc trigger on members-in, starting a Cloud Run function that loads the file.',
  },
};

// ---------- Level 3: SQL stays home ----------

const districts = (east: number | null, tone: Tone) =>
  table('district_counts', ['district', 'rides', 'Ines counted'], [['North', 3120, 3120], ['Harbour', 2870, 2870], ['East', east, 1940]], { rowTone: { 2: tone } });

const sqlHome: Idea = {
  id: 'sql-home',
  idea: 'SQL steps that build on each other inside BigQuery belong in Dataform. Data in motion, or work SQL cannot do, belongs in Dataflow.',
  runnerUp: 'Rewrite the steps as a Dataflow job',
  facts: ['C11', 'C12', 'C13', 'C15', 'C17', 'C18', 'C19', 'C26'],
  part: 'Dataform: four SQL steps that run in the order they reference each other',
  attempt: {
    key: 'sql-home-a',
    setup: 'Four SQL steps rebuild the counts each night: clean rides, add districts, count per station, count per district. You paste them in by hand. Last night step 4 ran before step 2 had finished, and East counted 0 rides.',
    ask: 'How should the four steps run from now on?',
    before: sim(
      [n('s1', '1 Clean rides', 'done'), n('s2', '2 Add districts', 'still running', 'warn'), n('s3', '3 Per station', 'done'), n('s4', '4 Per district', 'ran early', 'bad')],
      [e('s1', 's2', 2), e('s2', 's3', 1, 'warn'), e('s3', 's4', 0, 'bad', 'did not wait')],
      'Step 4 read the district table while step 2 was still writing it.',
      [districts(0, 'bad')]),
    options: [
      { id: 'dataflow', label: 'Rewrite the four steps as one Dataflow batch pipeline in Apache Beam',
        consequence: 'The counts come out right. Now the SQL is Beam code, the rows leave BigQuery and come back, and the next change needs someone who writes Beam.',
        sim: sim([n('bq', 'BigQuery', 'rides'), n('df', 'Dataflow job', 'Beam code', 'warn'), n('out', 'district_counts', 'right', 'good')], [e('bq', 'df', 2, 'warn', 'out'), e('df', 'out', 2, 'good', 'back in')], 'Right numbers, and four SQL files turned into code.',
          [districts(1940, 'good')]) },
      { id: 'schedq', label: 'Four scheduled queries, at 3:00, 3:15, 3:30 and 3:45',
        consequence: 'Each step starts on its own clock, finished or not. The night step 2 takes 40 minutes, step 4 counts East as 0 again.',
        sim: sim([n('c2', '2 at 3:15', 'still running 3:45', 'warn'), n('c4', '4 at 3:45', 'did not wait', 'bad')], [e('c2', 'c4', 0, 'bad')], 'Four clocks, no order.',
          [districts(0, 'bad')]) },
      { id: 'dataform', label: 'Keep the four steps as SQL files in Dataform, inside BigQuery',
        consequence: 'Dataform reads the references, works out the order, and starts step 4 only after step 2 finishes. The SQL stays SQL and the rows never leave BigQuery.',
        sim: sim([n('s1', '1 Clean rides', 'done', 'good'), n('s2', '2 Add districts', 'done', 'good'), n('s3', '3 Per station', 'done', 'good'), n('s4', '4 Per district', 'waited', 'good')],
          [e('s1', 's2', 2, 'good'), e('s2', 's3', 2, 'good'), e('s3', 's4', 2, 'good')], 'Order from the references, not from the clock.',
          [districts(1940, 'good')]) },
    ],
    correct: 'dataform',
    runnerUp: 'dataflow',
    why: 'The work is SQL and the data is already in BigQuery, so keep both there. Dataform runs the steps in the order their references set; it is free, and you pay only for the queries. Dataflow is right for data in motion or work SQL cannot do; here it turns four SQL files into code someone must maintain.',
  },
  incidents: [
    { id: 'sql-home-live', from: 'gus', report: 'Unlocks stream in all day now. From 6:00 I want bikes taken per station, for every 5 minute slice, live on my screen.',
      ask: 'What builds the live counts?',
      before: sim([n('topic', 'unlocks', 'Pub/Sub topic'), n('work', 'Counts', 'not built', 'idle', true), n('scr', 'Gus\'s screen', 'blank', 'idle')], [e('topic', 'work', 0, 'idle')]),
      options: [
        { id: 'dataform', label: 'A Dataform step every 5 minutes', consequence: 'Dataform runs SQL on tables at rest. Nothing reads the stream, and each run is a batch behind.', sim: sim([n('topic', 'unlocks'), n('dfm', 'Dataform', 'tables only', 'bad'), n('scr', 'Gus\'s screen', 'behind', 'bad')], [e('topic', 'dfm', 0, 'bad'), e('dfm', 'scr', 1, 'bad')]) },
        { id: 'bqsub', label: 'A BigQuery subscription on unlocks', consequence: 'Raw unlocks land as rows. Nothing groups them into 5 minute counts.', sim: sim([n('topic', 'unlocks'), n('sub', 'BigQuery subscription', 'raw rows'), n('scr', 'Gus\'s screen', 'no counts', 'bad')], [e('topic', 'sub', 3), e('sub', 'scr', 0, 'bad')]) },
        { id: 'dataflow', label: 'A streaming Dataflow job counting each 5 minute slice', consequence: 'Counts per station land seconds after each slice closes.', sim: sim([n('topic', 'unlocks'), n('df', 'Dataflow, streaming', '5 min slices', 'good'), n('scr', 'Gus\'s screen', 'live', 'good')], [e('topic', 'df', 3, 'good'), e('df', 'scr', 2, 'good')]) },
      ],
      correct: 'dataflow', why: 'Grouping a stream into time slices as it flows is what Dataflow is for. Dataform works on tables at rest, and a BigQuery subscription only copies messages as they are.' },
    { id: 'sql-home-spark', from: 'nell', report: 'The city planners hand us 40 Spark jobs they already run on their own servers. They want them on Google Cloud next month, with no rewrite.',
      ask: 'Where do the 40 jobs run?',
      before: only([tile('Planners\' jobs', '40 Spark jobs', { sub: 'rewrite budget: none', tone: 'warn' })]),
      options: [
        { id: 'dataflow', label: 'Rewrite them as Dataflow jobs', consequence: 'Forty rewrites in Apache Beam. Next month becomes next year.', sim: only([tile('Rewritten', '3 of 40', { fresh: 'week 4', tone: 'bad' })]) },
        { id: 'dataform', label: 'Rewrite them as Dataform SQL', consequence: 'Some are not SQL at all, and every one is a rewrite.', sim: only([tile('Rewritten', '0 of 40', { sub: 'not all of it is SQL', tone: 'bad' })]) },
        { id: 'spark', label: 'Managed Service for Apache Spark (was Dataproc)', consequence: 'The jobs run as they are, on Spark clusters Google manages.', sim: only([tile('Moved', '40 of 40', { sub: 'no rewrite', tone: 'good' })]) },
      ],
      correct: 'spark', why: 'Existing Spark code with no rewrite points to managed Spark. Dataflow and Dataform are both right for new work, and both mean starting over here.' },
    { id: 'sql-home-finance', from: 'bea', report: 'Finance wants invoices from its Cloud SQL database joined to rentals and landed in BigQuery nightly. Nobody in finance writes code. They want to draw it.',
      ask: 'What do they build it in?',
      before: sim([n('sql', 'Cloud SQL', 'invoices'), n('work', 'Join and clean', 'not built', 'idle', true), n('bq', 'BigQuery', 'rentals')], [e('sql', 'work', 0, 'idle'), e('work', 'bq', 0, 'idle')]),
      options: [
        { id: 'dataflow', label: 'A Dataflow job in Apache Beam', consequence: 'It works, written by someone else, and finance cannot change a line of it.', sim: sim([n('sql', 'Cloud SQL'), n('df', 'Dataflow', 'Beam code', 'warn'), n('bq', 'BigQuery')], [e('sql', 'df', 2), e('df', 'bq', 2, 'warn')]) },
        { id: 'fusion', label: 'A Cloud Data Fusion pipeline, drawn in its web interface', consequence: 'Finance drags in the source, the join and the target. It runs every night.', sim: sim([n('sql', 'Cloud SQL'), n('cdf', 'Data Fusion', 'drawn, no code', 'good'), n('bq', 'BigQuery', 'joined', 'good')], [e('sql', 'cdf', 2, 'good'), e('cdf', 'bq', 2, 'good')]) },
        { id: 'dataform', label: 'Dataform SQL steps', consequence: 'Dataform works on tables already in BigQuery, and it is SQL to write. The invoices are still in Cloud SQL.', sim: sim([n('sql', 'Cloud SQL', 'not reached', 'bad'), n('dfm', 'Dataform', 'BigQuery only', 'warn')], [e('sql', 'dfm', 0, 'bad')]) },
      ],
      correct: 'fusion', why: 'Data outside BigQuery, and builders who want to draw rather than write code: a visual Cloud Data Fusion pipeline.' },
    { id: 'sql-home-assert', from: 'ines', report: 'For the record, a ride with no district got into last night\'s counts and nobody noticed. I want the run itself to flag it.',
      ask: 'What catches it inside the run?',
      before: only([table('rides_with_districts', ['ride', 'station', 'district'], [['R-88104', 'Mill Lane', 'Harbour'], ['R-88105', 'Dock 61', null]], { cellTone: { '1,2': 'bad' } })]),
      options: [
        { id: 'schedq', label: 'A scheduled query at 9:00 that counts rides with no district', consequence: 'It finds the ride at 9:00. The counts went out at 4:30.', sim: only([tile('Found', '9:00', { sub: 'counts sent 4:30', tone: 'bad' })]) },
        { id: 'dataform', label: 'A Dataform assertion on add districts: no ride without a district', consequence: 'The check runs right after the table is built. Last night it would have failed and reported Dock 61.', sim: only([table('Assertion: district not null', ['ride', 'station'], [['R-88105', 'Dock 61']], { rowTone: { 0: 'bad' }, foot: 'Assertion failed. 1 row.' })]) },
        { id: 'dataflow', label: 'Rebuild the step in Dataflow with a check in code', consequence: 'A check in code, in a job that replaces a SQL step that worked.', sim: only([tile('Code to maintain', '1 new job', { tone: 'warn' })]) },
      ],
      correct: 'dataform', why: 'An assertion is a data check inside the Dataform run, placed right after the table it tests. It flags the bad row while the run is still going.' },
    { id: 'sql-home-members', from: 'depot', report: 'Seven SQL steps build the membership report, each reading the one before. Everything is already in BigQuery. Today they run from a text file, in order, by hand.',
      ask: 'What runs them?',
      before: only([query('-- step 5 of 7, pasted by hand\nSELECT plan, COUNT(*) FROM members_active GROUP BY plan', 'Read 12 MB', { time: 'by hand, 23:10' })]),
      options: [
        { id: 'fusion', label: 'A Cloud Data Fusion pipeline', consequence: 'Seven SQL steps redrawn as boxes, run on a cluster, for data already in BigQuery.', sim: only([tile('Per run', 'new Spark cluster', { tone: 'warn' })]) },
        { id: 'dataform', label: 'Dataform, one SQL file per step', consequence: 'Seven files, run in the order they reference each other, every night.', sim: only([tile('Membership report', '7 of 7 steps', { fresh: 'built 3:12', tone: 'good' })]) },
        { id: 'dataflow', label: 'A Dataflow batch job', consequence: 'The SQL becomes Beam code and the rows take a trip out of BigQuery.', sim: only([tile('Code to maintain', '1 Beam job', { tone: 'warn' })]) },
      ],
      correct: 'dataform', why: 'SQL steps in order over BigQuery tables: Dataform, the same answer as the counts.' },
    { id: 'sql-home-phones', from: 'kofi', report: 'The app export carries rider phone numbers. They must never be stored in BigQuery, not even in a raw table for an hour.',
      ask: 'Where do the numbers get removed?',
      before: only([table('app export', ['ride', 'rider', 'phone'], [['R-90211', 'M-1042', '555 0182'], ['R-90212', 'M-2210', '555 0139']], { cellTone: { '0,2': 'bad', '1,2': 'bad' } })]),
      options: [
        { id: 'dataflow', label: 'A Dataflow job that drops the phone column before loading', consequence: 'The rows reach BigQuery without phone numbers. They are never stored.', sim: only([table('rides_app', ['ride', 'rider'], [['R-90211', 'M-1042'], ['R-90212', 'M-2210']], { foot: 'phone dropped before load' })]) },
        { id: 'dataform', label: 'Load as is, then a Dataform step that drops the column', consequence: 'The raw table holds every phone number until the step runs.', sim: only([table('raw_app', ['ride', 'phone'], [['R-90211', '555 0182']], { cellTone: { '0,1': 'bad' }, foot: 'stored 3:00 to 3:40' })]) },
        { id: 'schedq', label: 'Load as is, then a scheduled query that deletes the column at 4:00', consequence: 'For an hour every night, BigQuery holds every rider\'s number.', sim: only([table('raw_app', ['ride', 'phone'], [['R-90211', '555 0182']], { cellTone: { '0,1': 'bad' }, foot: 'stored 3:00 to 4:00' })]) },
      ],
      correct: 'dataflow', why: 'Load first and clean inside means the numbers are stored first. When something must never land, clean it on the way in: that is ETL, and Dataflow does it.' },
  ],
  clue: {
    scenario: 'The revenue report is [[five]], each built on the last, over tables [[inbq]]. It runs [[nightly]]. The finance team knows SQL, but [[nobeam]]. The report goes to [[board]].',
    phrases: [
      { id: 'five', text: 'five SQL steps', owner: 'ines', why: 'Steps that build on each other must run in order, or a step reads a half built table.' },
      { id: 'inbq', text: 'already in BigQuery', owner: 'bea', why: 'Nothing needs to leave BigQuery, so nothing should pay to move it out and back.' },
      { id: 'nobeam', text: 'nobody writes Java or Python', owner: 'nell', why: 'That rules out Beam code in Dataflow. Dataform steps are SQL.' },
      { id: 'nightly', text: 'once a night', owner: null, why: 'Every tool here can run nightly. Timing does not pick the tool.' },
      { id: 'board', text: 'the board each quarter', owner: null, why: 'Who reads it does not change how it is built.' },
    ],
    verdict: 'Dataform, with the five steps as SQL files that reference each other.',
  },
};

// ---------- Level 4: steps in order ----------

const stepsOrder: Idea = {
  id: 'steps-order',
  idea: 'A few calls in order, started by an event or a clock, is Workflows. Many pipelines across many products, with backfills, is Managed Airflow.',
  runnerUp: 'A Managed Airflow DAG',
  facts: ['C4', 'C6', 'C10', 'C12', 'C18', 'C20', 'C21'],
  part: 'A workflow: load, Dataform counts, send the plan',
  attempt: {
    key: 'steps-order-a',
    setup: 'The night is three steps: load the weather file, run the Dataform counts, call the van tablets\' web address. Each has its own trigger. Tuesday the load failed, the counts ran on Monday\'s weather, and the tablets got the plan anyway.',
    ask: 'What runs the three in order, and stops when one fails?',
    before: sim(
      [n('load', 'Load', 'failed 3:52', 'bad'), n('counts', 'Dataform counts', 'ran anyway', 'warn'), n('send', 'Send to tablets', 'sent 4:40', 'bad'), n('tab', 'Van tablets', 'Monday\'s weather', 'bad')],
      [e('load', 'counts', 0, 'bad', 'nobody asked'), e('counts', 'send', 1, 'warn'), e('send', 'tab', 2, 'bad')],
      'Three triggers. None of them knows whether the step before it worked.',
      [plan('weather from Monday', 'bad')]),
    options: [
      { id: 'workflows', label: 'Workflows: one short YAML file lists the three steps, and the file landing starts it',
        consequence: 'Each step waits for the one before. When the load fails, the run stops there and nothing wrong reaches the tablets. No servers, and you pay per step run.',
        sim: sim([n('wf', 'Workflows', '3 steps', 'good'), n('load', 'Load', 'failed', 'bad'), n('counts', 'Counts', 'not run', 'idle'), n('tab', 'Van tablets', 'keep last plan', 'warn')],
          [e('wf', 'load', 2, 'good'), e('load', 'counts', 0, 'idle', 'stopped'), e('counts', 'tab', 0, 'idle')], 'Stopped at step 1. Nothing wrong went out.',
          [plan('plan from Monday, marked as Monday\'s', 'warn')]) },
      { id: 'scheduler', label: 'Three Cloud Scheduler clocks, at 3:00, 3:30 and 4:00',
        consequence: 'Three clocks, still no order. When the load fails at 3:00, the counts still run at 3:30 and the plan still goes out at 4:00.',
        sim: sim([n('c1', 'Clock 3:00', 'load failed', 'bad'), n('c2', 'Clock 3:30', 'counts ran', 'warn'), n('c3', 'Clock 4:00', 'plan sent', 'bad')], [e('c1', 'c2', 0, 'idle'), e('c2', 'c3', 0, 'idle')], 'Each clock fires on time, knowing nothing.',
          [plan('weather from Monday', 'bad')]) },
      { id: 'airflow', label: 'A Managed Airflow DAG with three tasks',
        consequence: 'Also in order, also stops on failure. Now an environment runs all month for three steps a night, and the steps live in Python.',
        sim: sim([n('af', 'Airflow environment', 'always on', 'warn'), n('load', 'Load', 'failed', 'bad'), n('counts', 'Counts', 'not run', 'idle'), n('tab', 'Van tablets', 'keep last plan', 'warn')],
          [e('af', 'load', 2, 'warn'), e('load', 'counts', 0, 'idle', 'stopped')], 'Right behaviour, a server for three steps.',
          [tile('This month', '$380', { sub: 'game price. For three steps a night', tone: 'warn' })]) },
    ],
    correct: 'workflows',
    runnerUp: 'airflow',
    why: 'A few calls in order is what Workflows does: serverless, a YAML file, billed per step, and an Eventarc trigger on the bucket can start it directly. Managed Airflow also runs them in order, but it is built for batch pipelines with backfills and reruns, billed for its capacity all month. Save it for many steps across many products.',
  },
  // Every player meets these as the level's new cases: they carry exam considerations no other part shows.
  cases: ['steps-order-planners'],
  incidents: [
    { id: 'steps-order-rebuild', from: 'ines', report: 'For the record, the city wants the last 200 nights rebuilt with the new district map. The night run is now 30 steps across five products.',
      ask: 'What runs it now?',
      before: only([tile('Nights to rebuild', '200', { sub: '30 steps each, 5 products', tone: 'warn' })]),
      options: [
        { id: 'workflows', label: 'Keep Workflows and start it 200 times by hand', consequence: 'Workflows has no backfill. Someone starts and checks 200 runs, one night at a time.', sim: only([tile('Rebuilt', '31 of 200', { fresh: 'day 3', tone: 'bad' })]) },
        { id: 'airflow', label: 'Managed Airflow, with the run as a DAG and a backfill over 200 nights', consequence: 'Airflow runs the DAG once for each past night and shows which nights failed.', sim: only([tile('Rebuilt', '200 of 200', { sub: 'backfill, 2 retried', tone: 'good' })]) },
        { id: 'scheduler', label: 'Thirty Cloud Scheduler jobs, one per step', consequence: 'Thirty clocks with no order and no way to say "do it again for 3 March".', sim: only([tile('Rebuilt', '0 of 200', { tone: 'bad' })]) },
      ],
      correct: 'airflow', why: 'Many steps across many products, plus rebuilding past nights: that is what Managed Airflow\'s backfills and reruns are for. Here the environment earns its bill.' },
    { id: 'steps-order-signup', from: 'depot', report: 'A company signs up for staff passes: check the company, create 40 rider codes, email the manager. Three calls, a few times a week.',
      ask: 'What runs the three calls?',
      before: sim([n('form', 'Sign up form'), n('a', 'Check company'), n('b', 'Create codes'), n('c', 'Email manager')], [e('form', 'a', 0, 'idle'), e('a', 'b', 0, 'idle'), e('b', 'c', 0, 'idle')]),
      options: [
        { id: 'airflow', label: 'A Managed Airflow DAG', consequence: 'In order, from an environment that idles between sign ups, billed all month.', sim: only([tile('This month', '$380', { sub: 'game price. For 12 sign ups', tone: 'warn' })]) },
        { id: 'scheduler', label: 'Cloud Scheduler every hour, running all three', consequence: 'A sign up waits up to an hour, and the three calls still do not wait for each other.', sim: only([tile('Codes sent', 'up to 1 h late', { tone: 'bad' })]) },
        { id: 'workflows', label: 'A workflow started by the sign up', consequence: 'Three calls in order, seconds after the form is sent. Nothing runs between sign ups.', sim: only([tile('Codes sent', '8 s after sign up', { tone: 'good' })]) },
      ],
      correct: 'workflows', why: 'A handful of calls in order, now and then: Workflows, billed per step and nothing in between.' },
    { id: 'steps-order-planners', from: 'nell', report: 'The planners\' three Spark jobs run one after another on a cluster that stays on all week waiting for them. A whole cluster for one hour on Sundays.',
      ask: 'What runs the three jobs?',
      before: only([tile('Spark cluster', 'on 168 h a week', { sub: 'busy 1 h', tone: 'bad' })]),
      options: [
        { id: 'workflows', label: 'A workflow that calls the three jobs in order', consequence: 'The jobs run in order. The cluster still stays on all week.', sim: only([tile('Spark cluster', 'on 168 h a week', { sub: 'busy 1 h', tone: 'warn' })]) },
        { id: 'spark', label: 'A Managed Service for Apache Spark workflow template with a managed cluster', consequence: 'Sunday the template creates a cluster, runs the three jobs in order, and deletes it.', sim: only([tile('Spark cluster', 'on 1 h a week', { sub: 'made and deleted by the template', tone: 'good' })]) },
        { id: 'airflow', label: 'A Managed Airflow DAG', consequence: 'In order, and now an Airflow environment stays on all week as well.', sim: only([tile('Always on', 'cluster and Airflow', { tone: 'bad' })]) },
      ],
      correct: 'spark', why: 'Only Spark jobs, in order, on a cluster that should exist only while they run: a workflow template with a managed cluster.' },
    { id: 'steps-order-retry', from: 'gus', report: 'At 4:40 the tablets\' web address sometimes times out once, then works. Last night that one timeout stopped the whole run at 4:41.',
      ask: 'What fixes it?',
      before: only([table('Run, last night', ['step', 'time', 'result'], [['load', '3:52', 'done'], ['counts', '4:15', 'done'], ['send', '4:41', 'timeout']], { cellTone: { '2,2': 'bad' } })]),
      options: [
        { id: 'scheduler', label: 'A Cloud Scheduler job at 4:50 that sends again', consequence: 'It sends at 4:50 every night, also on nights the run failed for a real reason.', sim: only([tile('Plan sent', '4:50', { sub: 'even after a failed load', tone: 'bad' })]) },
        { id: 'workflows', label: 'A retry policy with backoff on the send step', consequence: 'The send tries again a few seconds later and gets through. The run finishes at 4:41.', sim: only([table('Run, tonight', ['step', 'time', 'result'], [['send', '4:41', 'timeout'], ['send, retry', '4:41', 'done']], { cellTone: { '1,2': 'good' } })]) },
        { id: 'airflow', label: 'Move the run to Managed Airflow', consequence: 'A new environment, and the timeout is still not retried until someone says so.', sim: only([tile('Plan sent', 'not yet', { tone: 'warn' })]) },
      ],
      correct: 'workflows', why: 'A step that fails now and then for a moment needs a retry, and Workflows steps carry their own retry policy.' },
    { id: 'steps-order-lastfile', from: 'gus', report: 'The three night steps start at 3:00. Some nights the last dock file lands at 3:40. Start the run when it lands, not at 3:00.',
      ask: 'What starts the workflow?',
      before: only([landing([['Mon', '2:51', '3:00', 96], ['Tue', '3:40', '3:00', 61]], { '1,3': 'bad' }, 'Tuesday ran on 61 of 96 files.')]),
      options: [
        { id: 'event', label: 'An Eventarc trigger on the bucket that starts the workflow on each file, and a first step that stops unless all 96 are in', consequence: 'Every file starts a run, and 95 stop at the first step. The 96th lands at 3:40 and its run goes on.', sim: only([landing([['Mon', '2:51', '2:51', 96], ['Tue', '3:40', '3:40', 96]], { '1,3': 'good' })]) },
        { id: 'scheduler', label: 'Move the Cloud Scheduler job to 3:45', consequence: 'Fine until a file lands at 3:50.', sim: only([tile('Next late file', 'missed', { tone: 'warn' })]) },
        { id: 'poll', label: 'Check every minute from 2:00 and start when all files are in', consequence: 'It starts by 3:41, after about 100 checks that found nothing.', sim: only([tile('Checks a night', '101', { sub: '1 useful', tone: 'warn' })]) },
      ],
      correct: 'event', why: 'Cloud Storage fires one event per file, never one for the batch. So each file starts the workflow, and its first step counts the files and stops unless all are in. No clock and no function in between.' },
    { id: 'steps-order-teams', from: 'bea', report: 'Twelve teams now run 60 batch pipelines in Python, with reruns and backfills every week. Each team pays for its own homemade scheduler.',
      ask: 'What should they share?',
      before: only([tile('Schedulers', '12 homemade', { sub: '60 pipelines', tone: 'warn' })]),
      options: [
        { id: 'workflows', label: 'One workflow per pipeline', consequence: 'Sixty YAML files, and every backfill wired by hand.', sim: only([tile('Backfills', 'by hand', { tone: 'warn' })]) },
        { id: 'scheduler', label: 'Sixty Cloud Scheduler jobs', consequence: 'Sixty clocks. Nothing knows when a pipeline failed or how to rerun a week.', sim: only([tile('Reruns', 'none', { tone: 'bad' })]) },
        { id: 'airflow', label: 'One Managed Airflow environment for all twelve teams', consequence: 'Sixty Python DAGs in one place, with reruns and backfills built in.', sim: only([tile('Schedulers', '1 shared', { sub: '60 DAGs', tone: 'good' })]) },
      ],
      correct: 'airflow', why: 'Many batch pipelines in Python, with backfills and reruns: the case Managed Airflow is built for. One environment replaces twelve.' },
  ],
  clue: {
    scenario: 'When a rider reports a broken bike, [[three]]: book the workshop, tell the nearest van, text the rider. Reports come [[day]]. The budget says [[pay]], and the office wants [[nopy]]. The workshop system is [[old]].',
    phrases: [
      { id: 'three', text: 'three calls must happen in order', owner: 'ines', why: 'Steps in order need something that runs them in order and stops on a failure.' },
      { id: 'pay', text: 'pay only when a report comes in', owner: 'bea', why: 'An Airflow environment bills between reports. Workflows bills per step run.' },
      { id: 'nopy', text: 'no Python to look after', owner: 'nell', why: 'Airflow DAGs are Python. A workflow is a short YAML file.' },
      { id: 'day', text: 'at any hour', owner: null, why: 'Both can start at any hour. The time does not pick the tool.' },
      { id: 'old', text: 'ten years old', owner: null, why: 'Its age does not change what calls it.' },
    ],
    verdict: 'Workflows, started by the report, three steps in order.',
  },
};

// ---------- Level 5: somebody hears ----------

const logRows = (msg: string) =>
  table('Log, Wednesday', ['time', 'severity', 'message'], [['3:10', 'INFO', 'load: 96 files'], ['3:12', 'ERROR', msg], ['3:12', 'INFO', 'run stopped']], { cellTone: { '1,1': 'bad' } });

const somebodyHears: Idea = {
  id: 'somebody-hears',
  idea: 'An alerting policy in Cloud Monitoring tells a person when a run fails. Cloud Logging tells them why.',
  runnerUp: 'A dead-letter topic',
  facts: ['C16', 'C22', 'C23', 'C24', 'C25'],
  part: 'An alerting policy on failed runs, texting Nell\'s phone',
  attempt: {
    key: 'somebody-hears-a',
    setup: 'Wednesday the counts step failed at 3:12 and the run stopped, as it should. The error went to Cloud Logging. The plan stayed on Tuesday. Nobody knew until a rider wrote to Nell at 8:40.',
    ask: 'What makes sure a person hears about it at 3:12?',
    before: sim(
      [n('run', 'Night run', 'failed 3:12', 'bad'), n('log', 'Cloud Logging', '1 error, unread', 'warn'), n('nell', 'Nell', 'asleep', 'idle'), n('plan', 'Van plan', 'Tuesday', 'bad')],
      [e('run', 'log', 1, 'warn'), e('log', 'nell', 0, 'idle', 'nobody looks'), e('run', 'plan', 0, 'bad')],
      'The error was written down at 3:12. It was read at 8:40.',
      [logRows('counts: column district not found')]),
    options: [
      { id: 'deadletter', label: 'A dead-letter topic for failed runs',
        consequence: 'A dead-letter topic is where Pub/Sub parks a message it could not deliver. It holds things. It tells nobody, and Nell still hears at 8:40.',
        sim: sim([n('run', 'Night run', 'failed 3:12', 'bad'), n('dl', 'Dead-letter topic', 'nobody reads it', 'warn'), n('nell', 'Nell', 'asleep', 'idle')], [e('run', 'dl', 1, 'warn'), e('dl', 'nell', 0, 'idle')], 'Parked, not heard.',
          [tile('Nell heard', '8:40', { sub: 'from a rider', tone: 'bad' })]) },
      { id: 'logs', label: 'Ask Nell to read Cloud Logging every morning',
        consequence: 'The error is right there, logged at 3:12. Nell reads it at 8:00, three hours after the vans left.',
        sim: sim([n('run', 'Night run', 'failed 3:12', 'bad'), n('log', 'Cloud Logging', 'read 8:00', 'warn'), n('nell', 'Nell', 'reads at 8:00', 'warn')], [e('run', 'log', 1, 'warn'), e('log', 'nell', 1, 'warn')], 'Known at 8:00. The vans left at 5:00.',
          [tile('Nell heard', '8:00', { sub: 'vans left 5:00', tone: 'bad' })]) },
      { id: 'alert', label: 'An alerting policy in Cloud Monitoring on failed runs, with a text to Nell\'s phone as its notification channel',
        consequence: 'At 3:12 the run fails, the policy fires, and Nell\'s phone buzzes at 3:13. She reruns the step at 3:20 and the plan is out at 3:41.',
        sim: sim([n('run', 'Night run', 'failed 3:12', 'bad'), n('mon', 'Alerting policy', 'fired 3:13', 'good'), n('nell', 'Nell\'s phone', 'buzzed 3:13', 'good'), n('plan', 'Van plan', 'out 3:41', 'good')],
          [e('run', 'mon', 2, 'bad', 'failed'), e('mon', 'nell', 2, 'good', 'SMS'), e('nell', 'plan', 2, 'good', 'rerun')], 'Failed at 3:12, heard at 3:13, fixed by 3:41.',
          [tile('Nell heard', '3:13', { sub: 'vans left 5:00 on time', tone: 'good' })]) },
    ],
    correct: 'alert',
    runnerUp: 'deadletter',
    why: 'Something must reach a person at the time it breaks. An alerting policy watches for the failure and sends it to a notification channel: email, SMS, the mobile app, Slack and more. A dead-letter topic only parks messages Pub/Sub could not deliver, and logs only help once someone looks.',
  },
  // Every player meets these as the level's new cases: they carry exam considerations no other part shows.
  cases: ['hears-stuck'],
  incidents: [
    { id: 'hears-why', from: 'nell', report: 'The alert woke me at 3:13: counts step failed. Before I press rerun, I want to know what actually broke. One place to look, please.',
      ask: 'Where does she look?',
      before: only([tile('Alert', 'counts step failed', { fresh: '3:13', tone: 'bad' })]),
      options: [
        { id: 'logs', label: 'Logs Explorer in Cloud Logging, filtered to last night\'s run', consequence: '3:12 ERROR: column district not found. Someone renamed it Tuesday. She fixes the name and reruns.', sim: only([logRows('counts: column district not found')]) },
        { id: 'alert', label: 'A second alerting policy', consequence: 'Now two alerts say it failed. Neither says why.', sim: only([tile('Alerts', '2', { sub: 'both say "failed"', tone: 'warn' })]) },
        { id: 'deadletter', label: 'The dead-letter topic', consequence: 'The run is not a Pub/Sub message. The topic is empty.', sim: only([tile('Dead-letter topic', '0 messages', { tone: 'idle' })]) },
      ],
      correct: 'logs', why: 'The alert says that it broke. The logs say why: Logs Explorer is where the error entry is.' },
    { id: 'hears-never', from: 'gus', report: 'Sunday nothing failed and nothing alerted. The run never started: someone deleted its trigger. Vans left at 5:00 on Saturday\'s plan.',
      ask: 'What would have caught it?',
      before: only([table('Runs', ['night', 'started', 'finished'], [['Fri', '3:41', '4:02'], ['Sat', '4:07', '4:28'], ['Sun', null, null]], { cellTone: { '2,1': 'bad', '2,2': 'bad' } })]),
      options: [
        { id: 'alert', label: 'The alerting policy on failed runs', consequence: 'Nothing failed. It stays silent, exactly as designed.', sim: only([tile('Alerts Sunday', '0', { tone: 'bad' })]) },
        { id: 'absence', label: 'An alerting policy that fires when no finished run is recorded for 23 hours', consequence: 'Saturday\'s run finished at 4:28. At 3:28 Sunday nothing new has arrived, so Gus\'s phone buzzes 92 minutes before the vans.', sim: only([tile('Gus heard', '3:28 Sunday', { sub: 'no run recorded for 23 h', tone: 'good' })]) },
        { id: 'logs', label: 'Read the logs each morning', consequence: 'There is nothing to read. A run that never starts writes no error.', sim: only([tile('Errors Sunday', '0', { sub: 'and no run', tone: 'bad' })]) },
      ],
      correct: 'absence', why: 'An alert on failures cannot see a run that never happened. A metric-absence condition fires when the data stops arriving, which is exactly what silence looks like.' },
    { id: 'hears-poison', from: 'depot', report: 'One broken dock message crashes the unlocks loader every time Pub/Sub redelivers it. Every message behind it waits.',
      ask: 'What gets the bad message out of the way?',
      before: sim([n('topic', 'unlocks'), n('sub', 'loader-sub', '1 bad message', 'bad'), n('ld', 'Loader', 'crash loop', 'bad')], [e('topic', 'sub', 3), e('sub', 'ld', 1, 'bad')]),
      options: [
        { id: 'alert', label: 'An alerting policy on loader crashes', consequence: 'Someone hears about every crash, all night. The message keeps coming back.', sim: sim([n('sub', 'loader-sub', '1 bad message', 'bad'), n('ld', 'Loader', 'crash loop', 'bad'), n('ph', 'Phone', '40 alerts', 'warn')], [e('sub', 'ld', 1, 'bad'), e('ld', 'ph', 2, 'warn')]) },
        { id: 'logs', label: 'Read the logs to find it', consequence: 'You find it. It is still blocking the queue while you read.', sim: sim([n('sub', 'loader-sub', '1 bad message', 'bad'), n('ld', 'Loader', 'crash loop', 'bad')], [e('sub', 'ld', 1, 'bad')]) },
        { id: 'deadletter', label: 'A dead-letter topic on loader-sub, after 5 delivery attempts', consequence: 'After 5 failed tries Pub/Sub moves the bad message aside. Everything behind it flows again.', sim: sim([n('sub', 'loader-sub', 'flowing', 'good'), n('ld', 'Loader', 'running', 'good'), n('dl', 'Dead-letter topic', '1 message', 'warn')], [e('sub', 'ld', 3, 'good'), e('sub', 'dl', 1, 'warn')]) },
      ],
      correct: 'deadletter', why: 'This is what a dead-letter topic is for: a message the subscriber keeps failing on is moved aside after set attempts, so the rest can flow.' },
    { id: 'hears-stuck', from: 'gus', report: 'The live counts job in Dataflow is 12 minutes behind and climbing. Rush starts at 7:00. Which step is holding it up?',
      ask: 'Where do you look?',
      before: only([tile('Live counts', '12 min behind', { fresh: '6:41', tone: 'bad' })]),
      options: [
        { id: 'deadletter', label: 'The dead-letter topic', consequence: 'Nothing failed delivery, so it is empty. The lag keeps climbing.', sim: only([tile('Dead-letter topic', '0 messages', { tone: 'idle' })]) },
        { id: 'jobui', label: 'The job\'s page in Dataflow: the job graph and execution details', consequence: 'The graph shows the station lookup step crawling while the others wait on it.', sim: only([table('Job graph, 6:43', ['step', 'state'], [['read unlocks', 'running'], ['station lookup', 'slow, 12 min'], ['count slices', 'waiting']], { cellTone: { '1,1': 'bad' } })]) },
        { id: 'alert', label: 'Add an alerting policy on lag', consequence: 'Good to have for next time. It still does not say which step.', sim: only([tile('Lag alert', 'set', { sub: 'step unknown', tone: 'warn' })]) },
      ],
      correct: 'jobui', why: 'The Dataflow job page draws each step of a running job and shows where work piles up. Start there for a slow job.' },
    { id: 'hears-city', from: 'ines', report: 'For the record, the city\'s 6:00 table was late twice this month. Both times I knew before anyone at Tycho did.',
      ask: 'What makes Tycho hear first?',
      before: only([tile('City table', 'late twice', { sub: 'Tycho heard from Ines', tone: 'bad' })]),
      options: [
        { id: 'logs', label: 'A morning look at the logs', consequence: 'The failure is in the logs at 5:31. Someone reads them at 9:00, after Ines.', sim: only([tile('Tycho heard', '9:00', { tone: 'bad' })]) },
        { id: 'alert', label: 'An alerting policy on failed runs, emailing the on call person', consequence: 'The next failure reaches Tycho at 5:32. Ines gets an apology before she gets a late table.', sim: only([tile('Tycho heard', '5:32', { tone: 'good' })]) },
        { id: 'deadletter', label: 'A dead-letter topic', consequence: 'Nothing is told to anyone. Ines still hears first.', sim: only([tile('Tycho heard', 'from Ines', { tone: 'bad' })]) },
      ],
      correct: 'alert', why: 'Hearing first means a policy that sends the failure to a person as it happens.' },
    { id: 'hears-channel', from: 'nell', report: 'The alert emails me. At 3:00 I do not read email. Gus is up at 4:00 and reads his phone. Two people, one alert.',
      ask: 'What do you change?',
      before: only([tile('Alert sent', '3:13', { sub: 'email, read 7:30', tone: 'warn' })]),
      options: [
        { id: 'logs', label: 'Gus reads the logs at 4:00', consequence: 'Gus finds it at 4:05, if he remembers, every night.', sim: only([tile('Gus heard', '4:05, maybe', { tone: 'warn' })]) },
        { id: 'deadletter', label: 'Send failures to a dead-letter topic', consequence: 'Nobody reads a topic at 3:00 either.', sim: only([tile('Heard', 'nobody', { tone: 'bad' })]) },
        { id: 'channel', label: 'Add Gus\'s phone to the policy as SMS and mobile app notification channels', consequence: 'The same alert now buzzes Gus\'s phone. He sees it at 4:00 and reruns before the vans.', sim: only([tile('Gus heard', '4:00', { sub: 'SMS and app', tone: 'good' })]) },
      ],
      correct: 'channel', why: 'The policy was right; the channel was wrong. A policy can notify several channels, and Google suggests pairing SMS with another one.' },
  ],
  clue: {
    scenario: 'The weekly parts order [[fails]] about once a month. When it does, the workshop [[short]]. What is needed: [[told]]. The error [[logged]] each time. The order is [[size]].',
    phrases: [
      { id: 'fails', text: 'fails quietly', owner: 'nell', why: 'Quiet is the problem. Nothing reaches a person.' },
      { id: 'told', text: 'the workshop lead texted the night it happens', owner: 'gus', why: 'A person and a time: an alerting policy with an SMS channel.' },
      { id: 'logged', text: 'is already in Cloud Logging', owner: null, why: 'Logged is not heard. Someone still has to look.' },
      { id: 'short', text: 'runs out of brake pads by Thursday', owner: null, why: 'That is why it matters, not how to fix it.' },
      { id: 'size', text: '40 lines long', owner: null, why: 'Its size has nothing to do with who hears.' },
    ],
    verdict: 'An alerting policy on failed runs, texting the workshop lead.',
  },
};

// ---------- Launch: The Night Run, built from blank ----------

// Game prices, monthly, scaled for Tycho Bikes. Real prices depend on usage and region.
// Run times are game numbers: the last file lands as late as 4:10; the counts take 22 minutes in BigQuery.
// Data Fusion's Basic edition bills its instance by the hour all month, and the Spark cluster for each run on top
// (cloud.google.com/data-fusion/pricing), so it sits above an Airflow environment here.
const START_AT: Record<string, number> = { clock2: 120, event: 250, sensor: 255, clock445: 285 };
const RUN_MIN: Record<string, number> = { dataform: 22, bqsteps: 22, dataflow: 30, fusion: 32 };
const hm = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;

// The coupling, two ways.
// 1. What starts it must be able to start the steps tool. Eventarc delivers to Workflows, Cloud Run functions,
//    Cloud Run services and GKE (C7, C10); it has no Airflow destination, and Google's own guide puts a Cloud Run
//    function in between to start a DAG (docs.cloud.google.com/composer/docs/composer-3/triggering-with-gcf).
//    An Airflow sensor is a task inside a DAG, so it starts nothing outside Airflow.
// 2. Who reruns one failed SQL step. Dataform reruns one action and the ones after it under any steps tool (C14).
//    SQL run as steps inside the tool itself: Airflow clears the failed task, but Workflows has no restart from a
//    failed step; a new execution starts at the top (docs.cloud.google.com/workflows/docs/reference/executions/rest/v1/projects.locations.workflows.executions).
// Three designs pass: Eventarc, Workflows and Dataform (par), or an Airflow sensor and DAG with either kind of SQL step.
const STARTS: Record<string, string[]> = { event: ['workflows', 'script'], sensor: ['airflow'] };
/** What starts it can start the steps tool. Clocks start anything; the steps tool's own clocks need no start. */
const linked = (p: Picks) => p.order === 'timers' || !p.start || !p.order || !STARTS[p.start] || STARTS[p.start].includes(p.order);
const TOOL: Record<string, string> = { workflows: 'a workflow', script: 'a Cloud Run function', airflow: 'an Airflow DAG' };

function timing(p: Picks): { ready: string; complete: boolean; onTime: boolean } {
  if (p.order === 'timers') return { ready: '4:30', complete: false, onTime: true };
  const start = START_AT[p.start ?? 'event'] ?? 250;
  const end = start + (RUN_MIN[p.transform ?? 'dataform'] ?? 22);
  return { ready: hm(end), complete: p.start !== 'clock2', onTime: end < 300 };
}

const AIRFLOW_TIP = 'An Airflow environment is billed all month for three steps. Eventarc can start a workflow for $2.';

function nellMark(p: Picks, big: boolean): Mark {
  // Every reason Nell fails, as short sentences.
  const chores: string[] = [];
  if (p.order === 'timers') chores.push('Separate clocks for each step, and none of them knows whether the step before it worked.');
  if (p.order === 'script') chores.push('Every step lives in one function\'s code. To rerun step 2, someone has to read that code.');
  if (p.order === 'workflows' && big) chores.push('Workflows has no backfill, so each past night is a run someone starts and checks by hand.');
  if (p.transform === 'dataflow') chores.push('The counts are SQL. As Beam code in Dataflow, they need someone who writes Beam.');
  if (p.transform === 'bqsteps' && p.order === 'workflows') chores.push('Workflows cannot restart from a failed step. Each rerun starts at the top: the load and all four counts again.');
  if (p.tell === 'logs') chores.push('The error waits in Cloud Logging until someone reads it. Nobody is told at 3:00.');
  if (p.tell === 'deadletter') chores.push('A dead-letter topic parks Pub/Sub messages that could not be delivered. It tells nobody, and a failed step is not one of them.');
  if (chores.length) return { ok: false, why: chores.join(' ') };
  const how = p.transform === 'dataform' ? 'reruns the failed Dataform step and the ones after it'
    : p.order === 'airflow' ? 'clears the failed task in Airflow' : 'reruns the pipeline from Data Fusion';
  const what = p.order === 'airflow' && !big ? 'A whole Airflow environment for three steps, but nothing to babysit.' : 'Managed parts and nothing to babysit.';
  return { ok: true, why: `${what} Her phone buzzes on a failure, and she ${how} herself.` };
}

const launch: LaunchSpec = {
  brief: 'Every night the dock and weather files land in the bucket, the last one any time from 1:00 to 4:10. Three steps follow, in order: load the files, rebuild the counts in SQL, send the plan to the van tablets. Vans leave at 5:00. Next week you are away, and Nell runs it alone.',
  checks: {
    ines: 'For the record: every step runs in order, and only on the whole night\'s files.',
    gus: 'Plan on the tablets before 5:00. Every night, the late file nights too.',
    nell: 'Fewest parts. A phone buzzes when it breaks, I rerun just the failed step myself, and nothing needs code or a server I have to babysit.',
    bea: 'Under $400 a month, in game prices. Half a bike.',
  },
  budget: 400,
  // Option order is fixed so the canvas does not jump, and set so neither first nor last is a winning habit.
  columns: [
    { key: 'start', title: 'What starts it', options: [
      { id: 'clock2', name: 'A clock at 2:00', short: 'Clock at 2:00', desc: 'Cloud Scheduler, or the DAG\'s own schedule in Airflow, starts the run at 2:00 every night.', cost: 1, managed: 2 },
      { id: 'event', name: 'Eventarc on every file, with a first step that counts them', short: 'Each file, all in', desc: 'Each file that lands sends an event. Eventarc hands it to a service that listens for events, such as a workflow or a Cloud Run function, and that run\'s first step stops at once unless every file is in.', cost: 2, managed: 3 },
      { id: 'sensor', name: 'An Airflow sensor from 1:00', short: 'Airflow sensor', desc: 'The DAG starts at 1:00 on its own schedule. Its first task checks every 5 minutes and lets the next task go once every file is in.', cost: 0, managed: 2 },
      { id: 'clock445', name: 'A clock at 4:45', short: 'Clock at 4:45', desc: 'Cloud Scheduler, or the DAG\'s own schedule, starts the run after the latest file has ever landed.', cost: 1, managed: 2 } ] },
    { key: 'order', title: 'Steps in order', options: [
      { id: 'workflows', name: 'Workflows', short: 'Workflows', desc: 'A short YAML file lists the steps. Serverless, billed per step run. A rerun is a new run, from the first step.', cost: 2, managed: 2 },
      { id: 'timers', name: 'Each step on its own clock', short: 'One clock per step', desc: 'Load at 3:00, counts at 3:30, plan at 4:00.', cost: 0, managed: 1 },
      { id: 'airflow', name: 'Managed Service for Apache Airflow (was Cloud Composer)', short: 'Managed Airflow', desc: 'A Python DAG in an environment billed for its capacity all month. A failed task can be cleared and rerun on its own.', cost: 380, managed: 3 },
      { id: 'script', name: 'One Cloud Run function that runs every step in code', short: 'One function, in code', desc: 'You write the order, the waits and the error handling yourself.', cost: 3, managed: 1 } ] },
    { key: 'transform', title: 'Rebuild the counts', options: [
      { id: 'dataflow', name: 'Dataflow batch job', short: 'Dataflow', desc: 'The four SQL steps rewritten in Apache Beam. Workers start each night.', cost: 45, managed: 2 },
      { id: 'dataform', name: 'Dataform', short: 'Dataform', desc: 'The four SQL steps as files that reference each other. Dataform can rerun one step and the ones after it. You pay for the BigQuery queries.', cost: 12, managed: 2 },
      { id: 'fusion', name: 'Cloud Data Fusion', short: 'Data Fusion', desc: 'The steps drawn as a visual pipeline. The instance bills all month, and each run starts a Spark cluster.', cost: 1100, managed: 3 },
      { id: 'bqsteps', name: 'Four BigQuery query steps in the steps tool', short: 'SQL steps in the tool', desc: 'Each SQL statement is its own step in the tool that runs the night, one after another. No Dataform. You pay for the same queries.', cost: 12, managed: 2 } ] },
    { key: 'tell', title: 'When a step fails', options: [
      { id: 'alert', name: 'Alerting policy in Cloud Monitoring, SMS and app to Nell', short: 'Alert to Nell', desc: 'Fires on a failed run and buzzes Nell\'s phone.', cost: 1, managed: 2 },
      { id: 'deadletter', name: 'A dead-letter topic', short: 'Dead-letter topic', desc: 'Failures are parked in a topic.', cost: 1, managed: 2 },
      { id: 'logs', name: 'Cloud Logging only', short: 'Logs only', desc: 'Errors are written down. Someone reads them in the morning.', cost: 0, managed: 1 } ] },
  ],
  unused(p: Picks) {
    return p.order === 'timers' ? ['start'] : [];
  },
  judge(p: Picks): Verdict {
    const off = new Set(launch.unused(p));
    const cost = (k: string) => (off.has(k) ? 0 : launch.columns.find(c => c.key === k)!.options.find(o => o.id === p[k])?.cost ?? 0);
    const bill = cost('start') + cost('order') + cost('transform') + cost('tell');
    const t = timing(p);
    const joined = linked(p);

    // Every reason Ines fails, and every reason Gus fails.
    const wrong: string[] = [];
    const late: string[] = [];
    if (!joined && p.start === 'event') wrong.push(`Eventarc cannot start ${TOOL[p.order ?? '']} by itself, so the file events start nothing.`);
    else if (!joined) wrong.push(`An Airflow sensor is a task inside a DAG, and the steps run in ${TOOL[p.order ?? '']}. Nothing starts them.`);
    if (p.order === 'timers') wrong.push('Each step starts on its clock, done or not. The night the load runs long, the counts read a half loaded table.');
    else if (p.start === 'clock2') wrong.push('The run starts at 2:00, files in or not. On a 4:10 night it counts half of them.');
    if (!joined) late.push('Nothing runs, so no plan reaches the tablets.');
    else if (!t.onTime) late.push(`Starts 4:45 and is ready at ${t.ready}. The vans have gone.`);

    const ines: Mark = wrong.length ? { ok: false, why: wrong.join(' ') }
      : { ok: true, why: p.start === 'clock445' ? 'Every file is in by 4:45, and the steps run in order.' : 'The run goes on only once every file is in, and each step waits for the one before.' };
    const gus: Mark = late.length ? { ok: false, why: late.join(' ') }
      : { ok: true, why: p.order === 'timers' ? 'Ready by 4:30 every night, on whatever was there.' : p.start === 'clock2' ? `Ready by ${t.ready}, hours before the vans.` : `Ready by ${t.ready} on the latest night, before the vans.` };
    const lane = !joined ? 'none' : ines.ok ? (gus.ok ? 'ready' : 'late') : gus.ok ? 'partial' : 'wrong';
    return { bill, marks: { ines, gus, nell: nellMark(p, false) }, lane };
  },
  cheapHint(p) {
    const tips: string[] = [];
    if (p.transform === 'fusion') tips.push('Data Fusion keeps an instance all month and starts a Spark cluster each night, for SQL that BigQuery runs in place.');
    if (p.order === 'airflow') tips.push(AIRFLOW_TIP);
    return tips.length ? tips.join(' ') : null;
  },
  share: {
    headline: ['I built a night run', 'that needs nobody at night'],
    sub: ['It runs once every file is in', 'and texts a person when a step fails.'],
    parts: ['Eventarc', 'Workflows', 'Dataform', 'Cloud Monitoring'],
    post: 'I built the night run for a bike share in a study game about data: it runs once every file is in, runs its steps in order, and texts a person when one fails.',
  },
  lanes: [
    { id: 'ready', label: 'Before 5:00, every file', test: v => v.lane === 'ready' },
    { id: 'partial', label: 'Before 5:00, files missing', test: v => v.lane === 'partial' },
    { id: 'late', label: 'Every file, after 5:00', test: v => v.lane === 'late' },
    { id: 'wrong', label: 'Late and files missing', test: v => v.lane === 'wrong' },
    { id: 'none', label: 'Parts do not connect', test: v => v.lane === 'none' },
  ],
  laneAxis: 'when the van plan is ready, and whether it used every file',
  outcome: v => (v.lane === 'ready' ? 'The van plan is on the tablets before 5:00, built on every file.' : v.lane === 'late' ? 'The van plan arrives after the vans leave.'
    : v.lane === 'none' ? 'Nothing starts the run, so no van plan is made.' : v.lane === 'wrong' ? 'The van plan is late and built on missing files.' : 'The van plan is on time but built on missing files.'),
  kicker: 'Week 9 · The Night Run',
  twist: 'you are away all week',
  diagramLabel: 'The Night Run. Dashed parts are not picked yet.',
  sim(p, v) {
    const off = new Set(launch.unused(p));
    const opt = (k: string) => launch.columns.find(c => c.key === k)!.options.find(o => o.id === p[k]);
    const box = (k: string, empty: string, okFor?: boolean) => {
      if (off.has(k)) return { label: 'Own clocks', meter: 'set per step', dashed: false, tone: 'idle' as Tone };
      const o = opt(k);
      return { label: o?.short ?? empty, meter: o ? `$${o.cost.toLocaleString('en-US')} a month` : 'not picked', dashed: !o, tone: v && okFor !== undefined ? ((okFor ? 'good' : 'bad') as Tone) : undefined };
    };
    const t = timing(p);
    const ok = (o: 'ines' | 'gus' | 'nell') => v?.marks[o]?.ok;
    const s = box('start', 'What starts it', ok('ines'));
    const o = box('order', 'Steps in order', ok('ines'));
    const x = box('transform', 'Rebuild the counts', ok('nell'));
    const w = box('tell', 'When a step fails', ok('nell'));
    const ready = v?.lane === 'ready';
    const ran = !v || v.lane !== 'none';
    return {
      nodes: [
        { id: 'files', label: 'Night files', meter: 'last lands 1:00 to 4:10' },
        { id: 'start', ...s },
        { id: 'order', ...o },
        { id: 'transform', ...x },
        { id: 'tell', ...w },
        { id: 'plan', label: 'Van plan', meter: v ? (ran ? `ready ${t.ready}` : 'never made') : 'vans 5:00', tone: v ? (ready ? 'good' : 'bad') : undefined },
      ],
      edges: [
        { from: 'files', to: 'start', flow: v ? 2 : 0, tone: v ? 'good' : 'idle' },
        { from: 'start', to: 'order', flow: v && ran ? 2 : 0, tone: v ? (ok('ines') ? 'good' : 'bad') : 'idle' },
        { from: 'order', to: 'transform', flow: v && ran ? 2 : 0, tone: v ? (ok('ines') ? 'good' : 'bad') : 'idle' },
        { from: 'transform', to: 'plan', flow: v && ran ? 2 : 0, tone: v ? (ready ? 'good' : 'bad') : 'idle' },
        { from: 'order', to: 'tell', flow: v ? 1 : 0, tone: v ? (ok('nell') ? 'good' : 'warn') : 'idle', label: 'on failure' },
      ],
      log: v ? (ready ? 'Wednesday 3:12 a step fails. Nell hears, reruns, and the plan is out before 5:00.' : undefined) : undefined,
      art: v ? [plan(!ran ? 'no plan tonight' : t.complete ? `ready ${t.ready}` : `ready ${t.ready}, files missing`, ready ? 'good' : 'bad')] : undefined,
    };
  },
};

// ---------- Peaks: each level ends with the part it built, under load, holding ----------

const peaks: Record<string, Level['peak']> = {
  'night-1': {
    by: 'gus', title: 'Thursday, 4:31',
    text: 'Seven nights running, station_counts rebuilds at 4:30 and the plan reads it at 4:45. You slept through all seven.',
    sim: sim([n('sq', 'Scheduled query', 'daily 4:30', 'good'), n('counts', 'station_counts', 'built 4:31', 'good'), n('plan', 'Van plan', 'read 4:45', 'good')],
      [e('sq', 'counts', 2, 'good'), e('counts', 'plan', 2, 'good')], '7 of 7 nights built on time.', [plan('built 4:31 today', 'good')]),
  },
  'night-2': {
    by: 'depot', title: 'Storm night, 4:06',
    text: 'A storm delays the weather office. The file lands at 4:06, the trigger fires at 4:06, and the plan is ready at 4:24. Not one empty check all night.',
    sim: sim([n('bucket', 'weather-in', 'landed 4:06'), n('ev', 'Eventarc trigger', 'fired 4:06', 'good'), n('fn', 'Load function', '96 rows', 'good'), n('plan', 'Van plan', 'ready 4:24', 'good')],
      [e('bucket', 'ev', 2, 'good'), e('ev', 'fn', 2, 'good'), e('fn', 'plan', 2, 'good')], 'Latest file of the year. On time anyway.', [plan('tonight\'s storm, ready 4:24', 'good')]),
  },
  'night-3': {
    by: 'ines', title: 'Friday, 4:22',
    text: 'Step 2 runs long on a busy Friday. Dataform waits for it, and step 4 starts at 4:22. East: 2,210 rides. Ines counted 2,210.',
    sim: sim([n('s2', '2 Add districts', 'long, 18 min', 'warn'), n('s3', '3 Per station', 'waited', 'good'), n('s4', '4 Per district', 'started 4:22', 'good')],
      [e('s2', 's3', 2, 'good'), e('s3', 's4', 2, 'good')], 'Slow step, right order, right count.',
      [table('district_counts, Friday', ['district', 'rides', 'Ines counted'], [['East', 2210, 2210]], { rowTone: { 0: 'good' } })]),
  },
  'night-4': {
    by: 'gus', title: 'Wednesday, 4:28',
    text: 'A corrupt file fails the load at 3:52. The run stops there and the tablets keep Tuesday\'s plan, marked as Tuesday\'s. The weather office resends at 4:05, the file starts the run again, and the plan is out at 4:28.',
    sim: sim([n('wf', 'Workflows', 'run 2 of 2', 'good'), n('load', 'Load', 'done 4:06', 'good'), n('counts', 'Counts', 'done 4:26', 'good'), n('tab', 'Van tablets', 'tonight 4:28', 'good')],
      [e('wf', 'load', 2, 'good'), e('load', 'counts', 2, 'good'), e('counts', 'tab', 2, 'good')], 'One failed run that sent nothing wrong. One clean run after it.', [plan('built 4:28 today', 'good')]),
  },
  'night-5': {
    by: 'nell', title: 'Week 9, Wednesday 3:13',
    text: 'You are on your week off. The counts step fails at 3:12. Nell\'s phone buzzes at 3:13, the log says a column was renamed, she reruns the step at 3:24, and the vans leave at 5:00.',
    sim: sim([n('run', 'Night run', 'failed 3:12', 'bad'), n('mon', 'Alerting policy', 'fired 3:13', 'good'), n('nell', 'Nell', 'reran 3:24', 'good'), n('plan', 'Van plan', 'ready 3:46', 'good')],
      [e('run', 'mon', 2, 'bad'), e('mon', 'nell', 2, 'good', 'SMS'), e('nell', 'plan', 2, 'good', 'rerun')], 'Nobody phoned you.', [tile('Nell heard', '3:13', { sub: 'vans left 5:00', tone: 'good' })]),
  },
};

const levels: Level[] = [
  { id: 'night-1', title: 'One statement at 4:30', hook: 'Vans leave at 5:00. Sunday\'s plan was built on Saturday, because at 11 p.m. you were asleep. Fair enough.', hookBy: 'gus', symptom: 'A van plan built on Saturday', idea: scheduleSql, peak: peaks['night-1'] },
  { id: 'night-2', title: 'When the file lands', hook: 'Tuesday the weather file landed at 3:52 and the load ran at 2:00. The 5:00 vans went out for Monday\'s rain.', hookBy: 'gus', symptom: 'A load that ran before its file', idea: fileEvent, peak: peaks['night-2'] },
  { id: 'night-3', title: 'SQL stays home', hook: 'For the record, your East count was 0 last night. I counted 1,940 rides there myself.', hookBy: 'ines', symptom: 'East counted 0 rides', idea: sqlHome, peak: peaks['night-3'] },
  { id: 'night-4', title: 'Steps in order', hook: 'Three steps and three separate triggers. Six parts, and not one of them knows whether the step before it worked.', hookBy: 'nell', symptom: 'A plan sent after a failed load', idea: stepsOrder, peak: peaks['night-4'] },
  { id: 'night-5', title: 'Somebody hears', hook: 'A step failed at 3:12 and I heard at 8:40, from a rider. How many parts is one text message?', hookBy: 'nell', symptom: 'A failure nobody heard about', idea: somebodyHears, peak: peaks['night-5'] },
];

// ---------- Change order: one fact changes after the launch passes ----------

const changes: ChangeOrder[] = [
  { id: 'backfill', by: 'ines', text: 'The city wants any past night rebuilt on request, and the run grows to 30 steps across five products.',
    brief: [['Three steps follow, in order: load the files, rebuild the counts in SQL, send the plan to the van tablets.', 'Thirty steps across five products follow, in order, and the city can ask for any past night to be rebuilt.']],
    budget: 500,
    dropTips: [AIRFLOW_TIP],
    checks: {
      nell: 'Thirty steps and rebuilds on request: I want a tool made for that, a buzz when it breaks, and a rerun I can press myself.',
      bea: 'Under $500 a month, in game prices. Under one bike.',
    },
    judge(p, v) {
      return { ...v, marks: { ...v.marks, nell: nellMark(p, true) } };
    } },
];

// ---------- The Night Run at Tycho: one diagram, parts dashed until their level is done ----------

function nightCloud(done: string[], launched: boolean): { title: string; sim: Sim }[] {
  const has = (id: string) => done.includes(id);
  const part = (id: string, level: string, label: string, built: string) =>
    n(id, label, has(level) ? built : 'not built', has(level) ? 'good' : undefined, !has(level));
  const live = launched || (has('night-2') && has('night-3') && has('night-4'));
  return [{
    title: 'The Night Run',
    sim: {
      nodes: [
        n('files', 'Night files', 'last lands by 4:10'),
        part('trigger', 'night-2', 'Eventarc trigger', 'each file, runs when all in'),
        part('steps', 'night-4', 'Workflows', 'steps in order'),
        part('sql', 'night-3', 'Dataform', 'counts in BigQuery'),
        part('clock', 'night-1', 'Scheduled query', 'city table 5:30'),
        part('alert', 'night-5', 'Alert to Nell', 'buzzes on failure'),
      ],
      edges: [
        e('files', 'trigger', has('night-2') ? 2 : 0, has('night-2') ? 'good' : 'idle'),
        e('trigger', 'steps', has('night-2') && has('night-4') ? 2 : 0, has('night-4') ? 'good' : 'idle'),
        e('steps', 'sql', live ? 2 : 0, live ? 'good' : 'idle'),
        e('clock', 'sql', has('night-1') ? 1 : 0, has('night-1') ? 'good' : 'idle'),
        e('steps', 'alert', has('night-5') ? 1 : 0, has('night-5') ? 'good' : 'idle', 'on failure'),
      ],
      log: launched ? 'Week 9: seven nights, seven plans before 5:00. Nobody phoned you.' : undefined,
    },
  }];
}

export const night: Unit = {
  id: 'night',
  number: 3,
  title: 'The Night Run',
  subtitle: 'running every night without you',
  course: 'Associate Data Practitioner',
  levels,
  launch,
  changes,
  launchLine: 'You are away next week, and I run it alone. Build it so I only hear from it when it needs me.',
  cloud: nightCloud,
};
