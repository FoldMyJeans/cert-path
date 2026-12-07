import type { ChangeOrder, Idea, Level, LaunchSpec, Mark, Picks, Sim, SimNode, Unit, Verdict } from '../engine/types';
import { n, e, sim, only, table, query, tile } from './kit';

// Unit 2 of the Associate Data Practitioner course: The Depot Board (exam section 2, data analysis and presentation).
// Weeks 4 to 6. The city's 96% hides an empty east side; the launch builds the board the city reads at 6:00.
// Every wrong option in an attempt is the right answer somewhere in this unit. Facts B1 to B25 are in facts-board.ts.

const rideCols = ['start_station', 'started_at', 'minutes'];
const tuesday: (string | number)[][] = [['Harbour St', '07:02', 12], ['Union Sq', '07:04', 9], ['Mill Lane', '07:09', 15]];

// ---------- Level 1: pay for what you read ----------

const readLess: Idea = {
  id: 'read-less',
  idea: 'BigQuery bills the bytes a query reads: filter on the partition column and name only the columns you need. LIMIT trims rows, not the bill.',
  runnerUp: 'Add LIMIT',
  facts: ['B1', 'B2', 'B3', 'B4', 'B5'],
  part: 'Reports that filter on started_at and read three columns',
  attempt: {
    setup: 'Bea\'s report lists last Tuesday\'s rides: station, start time, minutes. The rides table holds three years, stored as one part per day of started_at. Each part is a partition. Most of its bytes are one column, route: a GPS point for every second of every ride. The query filters on ride_day, a text copy of the date.',
    ask: 'Same answer, smaller bill. What do you change?',
    before: only([
      table('bikes.rides, one partition per day of started_at', ['partition', 'rides', 'size'], [['2026-12-01', 1340, '1.9 GB'], ['2026-11-30', 1310, '1.9 GB'], ['...', '...', '...'], ['2023-12-02', 820, '1.2 GB']], { foot: '1,096 partitions, 9 columns, 2.1 TB' }),
      query('SELECT *\nFROM bikes.rides\nWHERE ride_day = \'2026-12-01\'', 'Read 2.1 TB', { tone: 'bad', result: { columns: rideCols, rows: tuesday } }),
    ], 'Three years read to list one day.'),
    options: [
      { id: 'limit', label: 'Add LIMIT 1000 to the query',
        consequence: 'Still reads 2.1 TB, every column of every day. Then it hands back 1,000 of the 1,340 rides, so the report is short too.',
        sim: only([query('SELECT *\nFROM bikes.rides\nWHERE ride_day = \'2026-12-01\'\nLIMIT 1000', 'Read 2.1 TB', { tone: 'bad' }), tile('Rides listed', '1,000', { tone: 'bad', sub: 'there were 1,340' })]) },
      { id: 'prune', label: 'Filter on started_at, the partition column, and name the 3 columns the report shows',
        consequence: 'BigQuery opens one partition of 1,096 and reads 3 small columns of 9, never the routes. Same 1,340 rides.',
        sim: only([query('SELECT start_station, started_at, minutes\nFROM bikes.rides\nWHERE DATE(started_at) = \'2026-12-01\'', 'Read 0.2 MB', { tone: 'good', result: { columns: rideCols, rows: tuesday } }), tile('Rides listed', '1,340', { tone: 'good', sub: 'all of last Tuesday' })]) },
      { id: 'notebook', label: 'Pull the table into a Colab Enterprise notebook and filter it in Python',
        consequence: 'The notebook gets the table through the same query, so it still reads 2.1 TB. Then the notebook runs out of memory.',
        sim: only([query('SELECT * FROM bikes.rides', 'Read 2.1 TB', { tone: 'bad' }), tile('Notebook', 'Out of memory', { tone: 'bad', sub: '2.1 TB into one machine' })]) },
    ],
    correct: 'prune',
    runnerUp: 'limit',
    why: 'BigQuery reads by partition and by column, and bills what it reads. A filter on started_at skips 1,095 days, and naming 3 columns skips 6. LIMIT only cuts the rows handed back, after everything was read.',
  },
  incidents: [
    { id: 'read-less-week', recall: true, from: 'bea', report: 'Another report maps last week\'s routes. It filters on ride_day, the text copy of the date, so it reads three years of routes. Every morning.',
      ask: 'What fixes the bill?',
      before: only([query('SELECT start_station, route\nFROM bikes.rides\nWHERE ride_day >= \'2026-11-23\'', 'Read 2.0 TB', { tone: 'bad' })]),
      options: [
        { id: 'limit', label: 'Add LIMIT 500', consequence: 'Still 2.0 TB read, and the week is cut to 500 rides.', sim: only([query('... LIMIT 500', 'Read 2.0 TB', { tone: 'bad' })]) },
        { id: 'dryrun', label: 'Dry run it first', consequence: 'The dry run says 2.0 TB. Now you know, and it still reads 2.0 TB.', sim: only([query('dry run', 'Would read 2.0 TB', { tone: 'warn' })]) },
        { id: 'prune', label: 'Filter on started_at instead', consequence: 'Seven partitions open instead of 1,096. Same rides.', sim: only([query('SELECT start_station, route\nFROM bikes.rides\nWHERE DATE(started_at) >= \'2026-11-23\'', 'Read 13 GB', { tone: 'good' })]) },
      ],
      correct: 'prune', why: 'Only a filter on the partition column lets BigQuery skip days. A filter on a copy of the date reads them all.' },
    { id: 'read-less-years', from: 'ines', report: 'For the record, the review needs total rides per district across all three years. Your query reads every column, 2.1 TB, to use two of them.',
      ask: 'What do you change?',
      before: only([query('SELECT *\nFROM bikes.rides', 'Read 2.1 TB', { tone: 'bad' })]),
      options: [
        { id: 'prune', label: 'Filter to last month on started_at', consequence: 'Reads 60 GB. Ines gets one month, not three years. Her totals are short by 35 months.', sim: only([tile('Rides, all districts', '41,200', { tone: 'bad', sub: 'Ines counts 1.44 million' })]) },
        { id: 'columns', label: 'Keep every day; select only district and ride_id', consequence: 'All 1,096 partitions, 2 columns of 9. Ines\'s totals match hers.', sim: only([query('SELECT district, COUNT(ride_id) AS rides\nFROM bikes.rides\nGROUP BY district', 'Read 30 MB', { tone: 'good' })]) },
        { id: 'limit', label: 'Add LIMIT 5', consequence: 'Five rows come back. 2.1 TB was still read.', sim: only([query('SELECT * FROM bikes.rides LIMIT 5', 'Read 2.1 TB', { tone: 'bad' })]) },
      ],
      correct: 'columns', why: 'This question needs every day, so a date filter makes the answer wrong. Cutting columns is the saving that keeps it right.' },
    { id: 'read-less-worst', from: 'ines', report: 'For the record, I want only the five stations with the most empty minutes last week, worst first. Your report lists all 60.',
      ask: 'What gives her five?',
      before: only([table('Empty minutes, 7 to 9, last week', ['station', 'empty_min'], [['Park Ave', 12], ['Mill Lane', 141], ['Union Sq', 0], ['Quay Rd', 96]], { foot: '60 rows, in no order' })]),
      options: [
        { id: 'prune', label: 'Filter on the partition column to last week', consequence: 'It already does. Still 60 stations, in no order.', sim: only([table('Empty minutes', ['station', 'empty_min'], [['Park Ave', 12], ['Mill Lane', 141]], { foot: '60 rows' })]) },
        { id: 'limit', label: 'ORDER BY empty minutes, highest first, then LIMIT 5', consequence: 'Five rows, worst first. LIMIT is doing its real job: trimming the answer.', sim: only([table('Worst five, last week', ['station', 'empty_min'], [['Mill Lane', 141], ['Quay Rd', 96], ['Ferry Rd', 88], ['Dock Gate', 61], ['Rope Walk', 54]], { rowTone: { 0: 'good' } })]) },
        { id: 'dryrun', label: 'Dry run it', consequence: 'It tells you the bytes. The report still lists 60.', sim: only([query('dry run', 'Would read 1.0 GB', { tone: 'warn' })]) },
      ],
      correct: 'limit', why: 'LIMIT is for the shape of the answer: top five, first ten. It is never what saves money.' },
    { id: 'read-less-dryrun', from: 'bea', report: 'Before anyone runs the new contract query, I want to know how much it reads. Not after. I pay for what it reads.',
      ask: 'How do you find out first?',
      before: only([query('SELECT district, minute, bikes\nFROM bikes.docks\nWHERE DATE(minute) >= \'2026-09-01\'', 'Not run yet', { tone: 'idle' })]),
      options: [
        { id: 'limit', label: 'Run it once with LIMIT 10', consequence: 'It reads the full amount and bills it. Ten rows come back.', sim: only([query('... LIMIT 10', 'Read 38 GB', { tone: 'bad' })]) },
        { id: 'dryrun', label: 'A dry run', consequence: 'BigQuery checks the query and reports what it would read. Nothing runs, nothing is billed.', sim: only([query('dry run', 'This query will process 38 GB', { tone: 'good' })]) },
        { id: 'notebook', label: 'Run it in a notebook', consequence: 'A notebook runs the same query and bills the same bytes.', sim: only([query('in a notebook', 'Read 38 GB', { tone: 'bad' })]) },
      ],
      correct: 'dryrun', why: 'A dry run validates the query and estimates its bytes without running it. Running it with LIMIT is running it.' },
    { id: 'read-less-guard', from: 'nell', report: 'Three people query the rides table now. Twice this month someone forgot the date filter. I want the table itself to refuse those queries.',
      ask: 'What do you set?',
      before: only([query('SELECT * FROM bikes.rides', 'Read 2.1 TB', { tone: 'bad', time: 'twice this month' })]),
      options: [
        { id: 'require', label: 'Require partition filter on bikes.rides', consequence: 'A query with no filter on started_at now fails with an error before it reads anything.', sim: only([query('SELECT * FROM bikes.rides', 'Refused: no filter that can be used for partition elimination', { tone: 'good' })]) },
        { id: 'limit', label: 'Ask everyone to add LIMIT', consequence: 'Queries with LIMIT still read the whole table.', sim: only([query('SELECT * FROM bikes.rides LIMIT 100', 'Read 2.1 TB', { tone: 'bad' })]) },
        { id: 'notebook', label: 'Move everyone to one shared notebook', consequence: 'The notebook runs whatever query it is given, filter or not.', sim: only([query('from the notebook', 'Read 2.1 TB', { tone: 'bad' })]) },
      ],
      correct: 'require', why: 'Require partition filter is a setting on the table. Every query without a usable filter on the partition column fails, whoever writes it.' },
    { id: 'read-less-rain', from: 'nell', report: 'I want rides against rain, hour by hour, as charts in Python, with every step kept so someone else can rerun it next month.',
      ask: 'Where do you do it?',
      before: only([table('rides by hour, with rain', ['hour', 'rides', 'rain_mm'], [['07:00', 184, 0], ['08:00', 221, 0.4], ['09:00', 61, 3.1]])]),
      options: [
        { id: 'notebook', label: 'A Colab Enterprise notebook in BigQuery', consequence: 'SQL pulls the hours, Python draws the charts, and the steps stay in the notebook with their history.', sim: only([tile('Rides against rain', 'Notebook, 6 steps', { tone: 'good', bars: [['dry', 221], ['light', 172], ['heavy', 61]] })]) },
        { id: 'studio', label: 'A Data Studio report', consequence: 'Charts, yes. No Python, and the steps of the analysis are nowhere to rerun.', sim: only([tile('Rides against rain', 'Report', { tone: 'warn', sub: 'no Python' })]) },
        { id: 'dryrun', label: 'A dry run of the query', consequence: 'You learn the bytes. No charts.', sim: only([query('dry run', 'Would read 2.2 GB', { tone: 'warn' })]) },
      ],
      correct: 'notebook', why: 'Exploring with Python and charts, and keeping the steps, is what a notebook is for. Data Studio is for a dashboard people check.' },
    { id: 'read-less-east', from: 'ines', report: 'For the record, your report says 96% of stations had bikes at 8:00. The contract counts each district. Mill Lane had none.',
      ask: 'What does the query need?',
      before: only([query('SELECT AVG(IF(bikes >= 1, 1, 0)) AS share\nFROM bikes.docks\nWHERE DATE(minute) = \'2026-12-01\'', 'Read 1.1 GB', { result: { columns: ['share'], rows: [['96%']] } }), tile('Stations with bikes, 8:00', '96%', { tone: 'warn', sub: 'all 60 together' })]),
      options: [
        { id: 'groupby', label: 'GROUP BY district: one share per district', consequence: 'Five rows. Four districts sit near 99%. East reads 71%.', sim: only([tile('Stations with bikes, 8:00', 'East 71%', { tone: 'bad', bars: [['North', 99], ['Harbour', 99], ['Center', 98], ['West', 99], ['East', 71]] })]) },
        { id: 'limit', label: 'Add LIMIT 5', consequence: 'There is one row. It still says 96%.', sim: only([tile('Stations with bikes, 8:00', '96%', { tone: 'bad' })]) },
        { id: 'prune', label: 'Filter on the partition column to last week', consequence: 'Reads less. Still one number for the whole city.', sim: only([tile('Stations with bikes, 8:00', '96%', { tone: 'bad', sub: 'last week' })]) },
      ],
      correct: 'groupby', why: 'A business question names its grain. The contract counts each district, so the answer has one row per district.' },
  ],
  clue: {
    scenario: 'A weekly report needs [[lastweek]] of rides, listed by district. The query runs [[monday]], reads [[selectall]] from bikes.rides, and returns [[rows]]. The rides table is stored one partition per day of started_at.',
    phrases: [
      { id: 'lastweek', text: 'only last week', owner: 'bea', why: 'Seven days of 1,096: a filter on started_at skips the rest, and the bill drops with it.' },
      { id: 'selectall', text: 'every column', owner: 'bea', why: 'The report uses two columns. Naming them skips the other seven.' },
      { id: 'monday', text: 'every Monday at 7:00', owner: null, why: 'When it runs does not change what it reads.' },
      { id: 'rows', text: 'about 9,300 rows', owner: null, why: 'Rows handed back do not set the bill. Bytes read do.' },
    ],
    verdict: 'Filter on started_at for last week and select only district and ride_id.',
  },
};

// ---------- Level 2: one number, every tile ----------

const eastTiles = (a: string, b: string, c: string, tone: 'warn' | 'good') => [
  tile('East, stations with bikes, Gus\'s board', a, { tone }),
  tile('East, same number, Ines\'s board', b, { tone }),
  tile('East, same number, Bea\'s board', c, { tone }),
];

const oneMeasure: Idea = {
  id: 'one-measure',
  idea: 'A number many tiles share is defined once, as a LookML measure in Looker. Every tile that uses it runs the same SQL.',
  runnerUp: 'A BigQuery view for each dashboard',
  facts: ['B6', 'B7', 'B8', 'B9', 'B10'],
  part: 'One measure for stations with bikes, in the Looker model',
  attempt: {
    setup: 'Tycho now has Looker, which keeps its definitions in files written in LookML. Three dashboards show the east side\'s share of stations with bikes, 7 to 9. Each was built with its own SQL.',
    ask: 'Ines wants one number. What do you change?',
    before: only([
      ...eastTiles('91%', '88%', '93%', 'warn'),
      table('How each dashboard counts', ['dashboard', 'a station has bikes when'], [['Gus', 'bikes > 0, 6:00 to 9:00'], ['Ines', 'bikes > 0, 7:00 to 9:00'], ['Bea', 'bikes > 0, broken docks left out']], { rowTone: { 0: 'warn', 2: 'warn' } }),
    ], 'Three definitions, three numbers.'),
    options: [
      { id: 'view', label: 'A BigQuery view for each dashboard, holding its SQL',
        consequence: 'Each dashboard now reads its own saved query. The three queries still differ, so the tiles still say 91%, 88% and 93%.',
        sim: only(eastTiles('91%', '88%', '93%', 'warn'), 'Three views, three definitions.') },
      { id: 'measure', label: 'One LookML measure, stations with bikes, in the Looker view of the docks table. Every tile uses it.',
        consequence: 'The rule is written once: bikes above 0, 7:00 to 9:00. All three tiles say 88%, and so does Ines\'s clipboard.',
        sim: only([...eastTiles('88%', '88%', '88%', 'good'), query('measure: share_with_bikes {\n  type: average\n  sql: IF(${TABLE}.bikes >= 1, 1, 0) ;;\n}', 'Defined once', { tone: 'good' })]) },
      { id: 'studio', label: 'Rebuild all three in Data Studio',
        consequence: 'Each report gets its own calculated field. Three copies of the rule again, and by Friday one of them differs.',
        sim: only(eastTiles('88%', '88%', '93%', 'warn'), 'Three reports, three copies of the rule.') },
    ],
    correct: 'measure',
    runnerUp: 'view',
    why: 'A LookML measure is written once, in one place, and Looker writes the SQL for every tile from it. Three BigQuery views are still three definitions, so they drift the same way three queries did.',
  },
  incidents: [
    { id: 'one-measure-rule', recall: true, from: 'ines', report: 'For the record, from Monday the contract counts a station as empty below 2 bikes, not at 0. Your board has 14 tiles.',
      ask: 'How many places change?',
      before: only([tile('Tiles using stations with bikes', '14', { tone: 'warn', sub: 'rule changes Monday' })]),
      options: [
        { id: 'view', label: 'Edit each tile\'s BigQuery view', consequence: 'Fourteen edits. One is missed, and one tile still counts 1 bike as fine.', sim: only([tile('Tiles on the new rule', '13 of 14', { tone: 'bad' })]) },
        { id: 'measure', label: 'Edit the one LookML measure', consequence: 'One line changes. All 14 tiles move together.', sim: only([tile('Tiles on the new rule', '14 of 14', { tone: 'good' }), query('sql: IF(${TABLE}.bikes >= 2, 1, 0) ;;', 'One edit', { tone: 'good' })]) },
        { id: 'studio', label: 'Edit the calculated field in each report', consequence: 'Fourteen edits again, in a different tool.', sim: only([tile('Tiles on the new rule', 'maybe 14', { tone: 'warn' })]) },
      ],
      correct: 'measure', why: 'Defined once means changed once. That is the point of the measure.' },
    { id: 'one-measure-wall', from: 'bea', report: 'The depot wall needs one chart: bikes at each station right now. One table, nobody else uses the number, and there is no budget for it.',
      ask: 'What do you build it in?',
      before: only([table('bikes.docks, latest minute', ['station', 'bikes'], [['Harbour St', 14], ['Mill Lane', 2], ['Union Sq', 9]])]),
      options: [
        { id: 'measure', label: 'A LookML measure and a Looker dashboard', consequence: 'It works, on a Looker licence, to govern a number one chart uses.', sim: only([tile('Bikes now', 'Looker', { tone: 'warn', sub: 'a licence for one chart' })]) },
        { id: 'studio', label: 'A Data Studio report on the table', consequence: 'No cost, no code, on the wall by lunch.', sim: only([tile('Bikes now', 'Data Studio', { tone: 'good', bars: [['Harbour St', 14], ['Union Sq', 9], ['Mill Lane', 2]] })]) },
        { id: 'view', label: 'A BigQuery view, and Ines reads it', consequence: 'A view is not a chart. The wall stays blank.', sim: only([tile('Bikes now', 'no chart', { tone: 'bad' })]) },
      ],
      correct: 'studio', why: 'With one chart, one table and nothing shared to govern, the no-cost tool wins. Looker earns its price when many people reuse the same numbers.' },
    { id: 'one-measure-district', from: 'ines', report: 'For the record, I want every tile split by district. In Looker there is no district field to pick.',
      ask: 'What do you add to the Looker view?',
      before: only([table('Looker view: docks', ['field', 'kind'], [['station', 'dimension'], ['share_with_bikes', 'measure'], ['district', 'missing']], { cellTone: { '2,1': 'bad' } })]),
      options: [
        { id: 'dimension', label: 'A dimension: district', consequence: 'District appears as a field to group by. Every tile can split by it.', sim: only([tile('Stations with bikes', 'by district', { tone: 'good', bars: [['North', 99], ['East', 88], ['West', 99]] })]) },
        { id: 'measure', label: 'A measure: count of districts', consequence: 'The tile now says 5. It counts districts; it does not split by them.', sim: only([tile('Districts', '5', { tone: 'bad' })]) },
        { id: 'view', label: 'A BigQuery view per district', consequence: 'Five views and five dashboards, each with its own copy.', sim: only([tile('Dashboards', '5', { tone: 'bad' })]) },
      ],
      correct: 'dimension', why: 'A dimension is a field you group or filter by. A measure is a number you add up. District is the first kind.' },
    { id: 'one-measure-riders', from: 'bea', report: 'The riders this month tile says 41,200. We have 9,300 members. That is rides, not riders.',
      ask: 'What type should the measure be?',
      before: only([tile('Riders this month', '41,200', { tone: 'bad', sub: 'members: 9,300' }), query('measure: riders {\n  type: count\n}', 'counts rows', { tone: 'bad' })]),
      options: [
        { id: 'count', label: 'type: count', consequence: 'It counts rows. One row is a ride. Still 41,200.', sim: only([tile('Riders this month', '41,200', { tone: 'bad' })]) },
        { id: 'distinct', label: 'type: count_distinct on rider_id', consequence: 'Each rider counts once, however often they ride: 8,640.', sim: only([tile('Riders this month', '8,640', { tone: 'good', sub: 'of 9,300 members' })]) },
        { id: 'sum', label: 'type: sum on rider_id', consequence: 'It adds the ids together. The tile says 3.8 billion.', sim: only([tile('Riders this month', '3.8 billion', { tone: 'bad' })]) },
      ],
      correct: 'distinct', why: 'count counts rows; count_distinct counts unique values in a column. Riders are unique rider ids.' },
    { id: 'one-measure-sql', from: 'nell', report: 'The city\'s analyst writes SQL in BigQuery and never opens Looker. He needs our east side number, same logic, kept in one place.',
      ask: 'What do you give him?',
      before: only([query('-- his SQL, his own rule\nWHERE bikes > 0', 'his copy', { tone: 'warn' })]),
      options: [
        { id: 'measure', label: 'The LookML measure', consequence: 'He never opens Looker, so he never sees it. He keeps his own copy.', sim: only([tile('East, his number', '91%', { tone: 'bad', sub: 'ours: 88%' })]) },
        { id: 'view', label: 'One BigQuery view with the rule, shared with him', consequence: 'He selects from the view in plain SQL. One rule, kept by you.', sim: only([query('SELECT * FROM board.east_share', 'Read 4 MB', { tone: 'good', result: { columns: ['district', 'share'], rows: [['East', '88%']] } })]) },
        { id: 'studio', label: 'A Data Studio report for him', consequence: 'He gets a chart. He wanted rows to query.', sim: only([tile('East', '88%', { tone: 'warn', sub: 'a chart, not a table' })]) },
      ],
      correct: 'view', why: 'For people who work in SQL, a BigQuery view is the single place the rule lives. Looker\'s measure only reaches people who use Looker.' },
    { id: 'one-measure-ines', from: 'ines', report: 'For the record, I build my own charts in Data Studio. I want your governed numbers there, not a copy of your SQL.',
      ask: 'How does she get them?',
      before: only([tile('Ines\'s Data Studio', 'no Tycho data', { tone: 'idle' })]),
      options: [
        { id: 'connector', label: 'Data Studio\'s Looker connector, on your board\'s Explore', consequence: 'Her charts read your measures. She signs in to Looker as herself.', sim: only([tile('Ines\'s chart, East', '88%', { tone: 'good', sub: 'from the Looker measure' })]) },
        { id: 'studio', label: 'Copy your rule into her report as a calculated field', consequence: 'Now there are two copies. Yours changes Monday; hers does not.', sim: only([tile('Ines\'s chart, East', '91%', { tone: 'bad', sub: 'old rule' })]) },
        { id: 'view', label: 'A BigQuery view of the finished tiles', consequence: 'She gets the numbers you chose to save, not the measures to slice herself.', sim: only([tile('Ines\'s chart', '5 rows', { tone: 'warn' })]) },
      ],
      correct: 'connector', why: 'The Looker connector adds a Looker Explore as a Data Studio data source, so the governed measures come along. An Explore is where Looker users start a question.' },
  ],
  clue: {
    scenario: 'Port Alder\'s board shows stations with bikes on [[tiles]], and [[same]]. The [[colors]] were chosen by the city, and the board is reviewed [[weekly]]. Tycho already pays for Looker.',
    phrases: [
      { id: 'tiles', text: '14 tiles in three dashboards', owner: 'ines', why: 'Many tiles share the number, so it must be defined once: a LookML measure.' },
      { id: 'same', text: 'every tile must give the same number', owner: 'ines', why: 'One definition is the only way 14 tiles agree for good.' },
      { id: 'colors', text: 'colors', owner: null, why: 'How a tile looks does not change how its number is counted.' },
      { id: 'weekly', text: 'every Thursday', owner: null, why: 'How often it is read does not decide where the rule lives.' },
    ],
    verdict: 'One LookML measure in the Looker view, used by every tile.',
  },
};

// ---------- Level 3: who opens, whose login ----------

const settings = (creds: string, inBq: string, bad: boolean) => table('Depot Board settings', ['setting', 'value'],
  [['Ines', 'Can view'], ['Data credentials', creds], ['Ines in BigQuery', inBq]], { cellTone: bad ? { '1,1': 'bad', '2,1': 'bad' } : { '1,1': 'good' } });

const whoseLogin: Idea = {
  id: 'whose-login',
  idea: 'In Data Studio, sharing decides who can open a report. Data credentials decide whose login reads the table. Owner\'s credentials show the report without table access.',
  runnerUp: 'Give every viewer table access',
  facts: ['B11', 'B12', 'B13', 'B14', 'B15'],
  part: 'The Depot Board in Data Studio, on owner\'s credentials',
  attempt: {
    setup: 'The Depot Board is a Data Studio report on the docks table. You shared it with Ines: Can view. Its data credentials are set to the viewer\'s, so it reads the table with whoever opens it. Ines has no BigQuery access.',
    ask: 'She opens it at 6:10. Every chart is empty. What do you change?',
    before: only([tile('Depot Board, 6:10', 'No access to data', { tone: 'bad', sub: 'every chart' }), settings('Viewer\'s', 'no access', true)]),
    options: [
      { id: 'grant-table', label: 'Grant Ines read access to the bikes dataset in BigQuery',
        consequence: 'The charts load. Ines can now also query every rides column, rider ids included. Kofi asks who else will get this.',
        sim: only([tile('Depot Board, 6:10', 'East 88%', { tone: 'good' }), table('Ines can read', ['table', 'columns'], [['bikes.docks', 'all'], ['bikes.rides', 'all, rider_id too']], { cellTone: { '1,1': 'bad' } })]) },
      { id: 'editor', label: 'Make Ines an editor of the report',
        consequence: 'Still empty: the report still reads with her login, and she has none. She can now move tiles, though.',
        sim: only([tile('Depot Board, 6:10', 'No access to data', { tone: 'bad' }), settings('Viewer\'s', 'no access', true)]) },
      { id: 'owner-creds', label: 'Set the data credentials to the owner\'s',
        consequence: 'The report reads the table with your login. Ines sees every chart, and only the charts.',
        sim: only([tile('Depot Board, 6:10', 'East 88%', { tone: 'good', bars: [['North', 99], ['Center', 98], ['East', 88]] }), settings('Owner\'s', 'still no access', false)]) },
    ],
    correct: 'owner-creds',
    runnerUp: 'grant-table',
    why: 'Sharing let Ines open the report; the credentials decide whose login reads the data. With the owner\'s credentials she sees what the board shows and nothing past it. Table access works too, but hands her rider ids she never asked for.',
  },
  incidents: [
    { id: 'whose-login-vans', from: 'kofi', report: 'The van contractor may see only his own depot\'s rows. The docks table already hides rows by who is reading. Who else can see this?',
      ask: 'Which credentials for his report?',
      before: only([table('bikes.docks, as each reader sees it', ['reader', 'rows'], [['You', 'all 60 stations'], ['Contractor', 'his 12 stations']])]),
      options: [
        { id: 'owner-creds', label: 'Owner\'s credentials', consequence: 'The report reads as you, and you see all 60 stations. So does the contractor.', sim: only([tile('Contractor\'s report', '60 stations', { tone: 'bad', sub: 'should be 12' })]) },
        { id: 'viewer-creds', label: 'Viewer\'s credentials', consequence: 'The report reads as the contractor, so the table shows him his 12 stations only.', sim: only([tile('Contractor\'s report', '12 stations', { tone: 'good' })]) },
        { id: 'editor', label: 'Make him an editor', consequence: 'He can change the report. What it reads is unchanged.', sim: only([tile('Contractor\'s report', 'editable', { tone: 'bad' })]) },
      ],
      correct: 'viewer-creds', why: 'When the table already decides who sees which rows, the report must read with each viewer\'s own login. Owner\'s credentials would show everyone what you see.' },
    { id: 'whose-login-six', from: 'gus', report: 'Ines wants the board in her inbox at 6:00 every day. Today I sent it by hand at 6:20. Vans leave at 5:00, and so do I.',
      ask: 'What sends it?',
      before: only([tile('Board to Ines', 'sent 6:20', { tone: 'bad', sub: 'by Gus, by hand' })]),
      options: [
        { id: 'schedule', label: 'Schedule delivery: every day at 5:45, to Ines', consequence: 'Data Studio emails her a PDF and a link at 5:45. Nobody presses send.', sim: only([tile('Board to Ines', 'sent 5:45', { tone: 'good', sub: 'every day, on a schedule' })]) },
        { id: 'owner-creds', label: 'Owner\'s credentials', consequence: 'She can open it, but nothing arrives.', sim: only([tile('Board to Ines', 'not sent', { tone: 'bad' })]) },
        { id: 'editor', label: 'Make Ines an editor so she can fetch it', consequence: 'She has to remember. Nothing arrives.', sim: only([tile('Board to Ines', 'not sent', { tone: 'bad' })]) },
      ],
      correct: 'schedule', why: 'Scheduled delivery emails the report on a timetable. Once a day needs no paid tier.' },
    { id: 'whose-login-stale', from: 'gus', report: '8:00 and the board still shows last night\'s numbers. The table loaded at 4:30. The tile says data from 21:05.',
      ask: 'What do you change?',
      before: only([tile('East, stations with bikes', '88%', { tone: 'warn', fresh: 'data from 21:05' })]),
      options: [
        { id: 'freshness', label: 'Data freshness from 12 hours to 1 hour', consequence: 'The report keeps results for an hour at most. By 6:00 it shows the 4:30 load.', sim: only([tile('East, stations with bikes', '79%', { tone: 'good', fresh: 'data from 5:31' })]) },
        { id: 'schedule', label: 'Schedule delivery at 5:45', consequence: 'A schedule sends the report. It does not change how long results are kept.', sim: only([tile('East, stations with bikes', '88%', { tone: 'warn', fresh: 'data from 21:05' })]) },
        { id: 'owner-creds', label: 'Owner\'s credentials', consequence: 'Whose login reads it does not change how old the result is.', sim: only([tile('East, stations with bikes', '88%', { tone: 'warn', fresh: 'data from 21:05' })]) },
      ],
      correct: 'freshness', why: 'Data freshness is how long Data Studio keeps a result before asking BigQuery again. For BigQuery it is 12 hours unless you change it.' },
    { id: 'whose-login-gus', from: 'gus', report: 'I need to change the van tile and give it its own 5:30 delivery. With Can view I can do neither.',
      ask: 'What does Gus need?',
      before: only([table('Depot Board sharing', ['person', 'access'], [['Gus', 'Can view']], { cellTone: { '0,1': 'warn' } })]),
      options: [
        { id: 'editor', label: 'Can edit on the report', consequence: 'Gus changes the tile and sets the 5:30 schedule himself.', sim: only([tile('Van tile', 'sent 5:30', { tone: 'good' })]) },
        { id: 'grant-table', label: 'Read access to the bikes dataset', consequence: 'He can query the table. He still cannot edit the report.', sim: only([tile('Van tile', 'unchanged', { tone: 'bad' })]) },
        { id: 'owner-creds', label: 'Owner\'s credentials', consequence: 'Already set. Gus still has Can view.', sim: only([tile('Van tile', 'unchanged', { tone: 'bad' })]) },
      ],
      correct: 'editor', why: 'Can edit lets a person change the report and create schedules. Can view lets them look.' },
    { id: 'whose-login-leaver', from: 'nell', report: 'Sam built the board on owner\'s credentials with his own login. Sam leaves Friday and his account closes. The board must not go dark on Monday.',
      ask: 'What should the board read as?',
      before: only([table('Data source', ['setting', 'value'], [['Credentials', 'Owner\'s: Sam'], ['Sam\'s account', 'closes Friday']], { cellTone: { '1,1': 'bad' } })]),
      options: [
        { id: 'service', label: 'A service account: a login for software, not a person', consequence: 'The board reads as the service account. Nobody\'s leaving day touches it.', sim: only([tile('Depot Board, Monday 6:00', 'East 87%', { tone: 'good' })]) },
        { id: 'viewer-creds', label: 'Viewer\'s credentials', consequence: 'Ines has no table access, so Monday\'s board is empty for her.', sim: only([tile('Depot Board, Monday 6:00', 'No access to data', { tone: 'bad' })]) },
        { id: 'editor', label: 'Make Nell an editor', consequence: 'Nell can edit it. It still reads as Sam, and Sam is gone.', sim: only([tile('Depot Board, Monday 6:00', 'No access to data', { tone: 'bad' })]) },
      ],
      correct: 'service', why: 'Data Studio can read with a service account\'s credentials. A board many people rely on should not depend on one person\'s login.' },
    { id: 'whose-login-analyst', from: 'nell', report: 'Our new analyst will write his own SQL on the rides table every day, and open the board too. He works for us.',
      ask: 'What does he need?',
      before: only([table('New analyst', ['needs', 'has'], [['own SQL on bikes.rides', 'nothing'], ['the board', 'Can view']], { cellTone: { '0,1': 'bad' } })]),
      options: [
        { id: 'grant-table', label: 'Read access to the bikes dataset in BigQuery', consequence: 'He runs his own queries, and the board opens for him on any credentials.', sim: only([query('SELECT district, COUNT(*)\nFROM bikes.rides\nWHERE DATE(started_at) = CURRENT_DATE() - 1\nGROUP BY district', 'Read 0.1 MB', { tone: 'good' })]) },
        { id: 'owner-creds', label: 'Owner\'s credentials on the board', consequence: 'The board opens. His own SQL is still denied.', sim: only([query('SELECT ... FROM bikes.rides', 'Access denied', { tone: 'bad' })]) },
        { id: 'editor', label: 'Can edit on the board', consequence: 'He can edit the board. His SQL is still denied.', sim: only([query('SELECT ... FROM bikes.rides', 'Access denied', { tone: 'bad' })]) },
      ],
      correct: 'grant-table', why: 'Someone whose job is querying the table needs access to the table. Report settings never give that.' },
  ],
  clue: {
    scenario: 'The city reviewer opens the board [[phone]]. Her city account has [[noaccess]], and [[nottable]]. The report has [[pages]].',
    phrases: [
      { id: 'noaccess', text: 'no BigQuery access', owner: 'ines', why: 'With viewer\'s credentials she sees nothing. The report has to read with the owner\'s login.' },
      { id: 'nottable', text: 'she wants the board, not the rides table', owner: 'kofi', alt: 'ines', why: 'Table access would hand her rider ids. Owner\'s credentials show the board and nothing past it.' },
      { id: 'phone', text: 'on her phone', owner: null, why: 'The device does not change whose login reads the data.' },
      { id: 'pages', text: 'four pages', owner: null, why: 'Page count does not decide credentials.' },
    ],
    verdict: 'Owner\'s credentials on the data source; Ines keeps Can view.',
  },
};

// ---------- Level 4: tomorrow at 8 ----------

const harbour = table('Rides out 7 to 9, Harbour St', ['day', 'rides'],
  [['Mon 23 Nov', 214], ['Thu 26 Nov', 33], ['Mon 30 Nov', 212], ['Fri 4 Dec', 198], ['Mon 7 Dec', null]],
  { cellTone: { '1,1': 'warn', '4,1': 'warn' }, foot: 'Three years of days. 26 Nov was a public holiday. Tomorrow is blank.' });

const arima: Idea = {
  id: 'arima',
  idea: 'A number over time, guessed ahead from its own history, is a forecast: an ARIMA_PLUS model in BigQuery ML, read with ML.FORECAST.',
  runnerUp: 'LINEAR_REG',
  facts: ['B16', 'B17', 'B18', 'B19', 'B20', 'B21', 'B26', 'B27'],
  part: 'A forecast of tomorrow\'s rides out per station, 7 to 9',
  attempt: {
    setup: 'Gus loads the vans by gut. He wants rides out of each station, 7 to 9, tomorrow. You have three years of daily counts per station. On public holidays the morning rush vanishes.',
    ask: 'How do you fill tomorrow\'s blank?',
    before: only([harbour], 'One number a day, per station, for three years.'),
    options: [
      { id: 'linreg', label: 'CREATE MODEL with LINEAR_REG, on the date',
        consequence: 'It fits one straight trend through three years. Monday and Saturday get the same guess, and a holiday looks like any day.',
        sim: only([tile('Harbour St, tomorrow 7 to 9', '171', { tone: 'bad', sub: 'Saturday guess: 171 too' })]) },
      { id: 'arima', label: 'CREATE MODEL with ARIMA_PLUS: one time series per station, holidays on. Read tomorrow with ML.FORECAST.',
        consequence: 'It learns each station\'s weekly rhythm and its holidays. ML.FORECAST gives Harbour St 208 tomorrow, between 191 and 225.',
        sim: only([query('CREATE MODEL depot.rides_fc\nOPTIONS (model_type = \'ARIMA_PLUS\',\n  time_series_id_col = \'station\',\n  holiday_region = \'US\') AS ...', 'Read 1.3 GB', { tone: 'good' }), tile('Harbour St, tomorrow 7 to 9', '208', { tone: 'good', sub: 'range 191 to 225' })]) },
      { id: 'logreg', label: 'CREATE MODEL with LOGISTIC_REG',
        consequence: 'It sorts days into kinds. Gus gets busy: yes. He needs how many bikes.',
        sim: only([tile('Harbour St, tomorrow', 'busy: yes', { tone: 'bad', sub: 'not a number' })]) },
    ],
    correct: 'arima',
    runnerUp: 'linreg',
    why: 'ARIMA_PLUS is built for one number over time: it finds weekly rhythm, spikes and, with over a year of daily history, holidays. LINEAR_REG learns only from the columns you hand it, so with a date alone it draws a line.',
  },
  // Every player meets these as the level's new cases: they carry exam considerations no other part shows.
  cases: ['arima-registry', 'arima-test', 'arima-steps'],
  incidents: [
    { id: 'arima-workshop', from: 'nell', report: 'Mechanics marked every bike last year: needed the workshop that week, yes or no. I want this week\'s bikes flagged the same way.',
      ask: 'Which model?',
      before: only([table('bike_weeks', ['bike', 'rides', 'km', 'workshop'], [[412, 31, 96, 'yes'], [413, 12, 30, 'no'], [414, 28, 88, null]], { cellTone: { '2,3': 'warn' } })]),
      options: [
        { id: 'arima', label: 'ARIMA_PLUS on workshop visits', consequence: 'It forecasts how many visits next week. It does not say which bikes.', sim: only([tile('Workshop next week', '38 bikes', { tone: 'bad', sub: 'which 38?' })]) },
        { id: 'logreg', label: 'LOGISTIC_REG with workshop as the label', consequence: 'It learns from last year\'s yes and no, and flags this week\'s bikes one by one.', sim: only([table('This week', ['bike', 'workshop'], [[414, 'yes'], [415, 'no']], { rowTone: { 0: 'good' } })]) },
        { id: 'linreg', label: 'LINEAR_REG with workshop as the label', consequence: 'It predicts a number. Yes or no is not a number.', sim: only([tile('Bike 414', '0.62', { tone: 'bad', sub: 'of what?' })]) },
      ],
      correct: 'logreg', why: 'Yes or no, learned from past rows marked yes or no, is classification: logistic regression.' },
    { id: 'arima-minutes', from: 'bea', report: 'Members pay by the minute. I want each ride\'s minutes guessed from distance, hour and rain, to price a new day pass.',
      ask: 'Which model?',
      before: only([table('rides', ['km', 'hour', 'rain_mm', 'minutes'], [[3.1, 8, 0, 14], [1.2, 17, 2.0, 7], [4.0, 8, 0.5, null]], { cellTone: { '2,3': 'warn' } })]),
      options: [
        { id: 'linreg', label: 'LINEAR_REG with minutes as the label', consequence: 'It learns how distance, hour and rain move minutes, and guesses a number for each ride.', sim: only([tile('Ride, 4 km, 8:00, light rain', '17 min', { tone: 'good' })]) },
        { id: 'arima', label: 'ARIMA_PLUS on minutes', consequence: 'It forecasts total minutes over time. It ignores distance and rain.', sim: only([tile('Minutes next week', '412,000', { tone: 'bad', sub: 'not per ride' })]) },
        { id: 'logreg', label: 'LOGISTIC_REG with minutes as the label', consequence: 'It treats each minute count as a class. 17 and 18 are strangers.', sim: only([tile('Ride', 'class 17', { tone: 'bad' })]) },
      ],
      correct: 'linreg', why: 'A number guessed from other columns of the same row is regression. A forecast is a number guessed from its own past.' },
    { id: 'arima-new', from: 'nell', report: 'Twelve east side stations opened three weeks ago. Gus wants a rough two week forecast for them today. Nobody will train or look after another model.',
      ask: 'What do you run?',
      before: only([table('East stations, rides 7 to 9', ['station', 'days of history'], [['Rope Walk', 21], ['Dock Gate', 21], ['Salt Row', 21]])]),
      options: [
        { id: 'aiforecast', label: 'AI.FORECAST on their three weeks of rides', consequence: 'BigQuery\'s built-in TimesFM model forecasts all twelve in one query. No model is created, so none needs keeping.', sim: only([query('SELECT *\nFROM AI.FORECAST(TABLE depot.east_rides,\n  data_col => \'rides\',\n  timestamp_col => \'day\',\n  id_cols => [\'station\'], horizon => 14)', 'Read 2 MB', { tone: 'good' })]) },
        { id: 'arima', label: 'A new ARIMA_PLUS model for them', consequence: 'It works, and it is one more model to create, retrain and keep. Three weeks is too short for holidays anyway.', sim: only([tile('Models to keep', '2', { tone: 'warn', sub: 'Nell said none' })]) },
        { id: 'linreg', label: 'LINEAR_REG on the date', consequence: 'A straight line through three weeks, and a model to keep.', sim: only([tile('Rope Walk, Monday', '22', { tone: 'bad', sub: 'same as Saturday' })]) },
      ],
      correct: 'aiforecast', why: 'AI.FORECAST calls a forecasting model Google already trained, so there is no CREATE MODEL and nothing to keep. When a model of your own adds nothing, skip it.' },
    { id: 'arima-test', from: 'gus', report: 'Before I drive vans by this forecast, I want to know how far off it was on days that already happened. 5:00 is not a test.',
      ask: 'What do you run?',
      before: only([tile('Forecast, last month', '?', { tone: 'idle', sub: 'never checked' })]),
      options: [
        { id: 'evaluate', label: 'ML.EVALUATE against last month\'s real rides', consequence: 'Off by 11 rides a morning on average. Gus can decide with that.', sim: only([table('ML.EVALUATE', ['metric', 'value'], [['mean absolute error', 11.2], ['mean absolute % error', '6%']], { rowTone: { 0: 'good' } })]) },
        { id: 'predict', label: 'ML.PREDICT for tomorrow', consequence: 'That is a new guess, not a check of old ones.', sim: only([tile('Tomorrow', '208', { tone: 'warn', sub: 'unchecked' })]) },
        { id: 'arima', label: 'Retrain the model', consequence: 'A new model, still never checked.', sim: only([tile('Forecast, last month', '?', { tone: 'bad' })]) },
      ],
      correct: 'evaluate', why: 'A model project goes collect, train, evaluate, then predict. Evaluation compares guesses with what really happened before anyone acts on a guess.' },
    { id: 'arima-tyres', recall: true, from: 'bea', report: 'The workshop orders tyres weekly. I want next month\'s tyre use, week by week, from two years of weekly counts. Fewer spare tyres, more bikes.',
      ask: 'Which model?',
      before: only([table('Tyres used per week', ['week', 'tyres'], [['W45', 38], ['W46', 41], ['W47', 36], ['W1 next', null]], { cellTone: { '3,1': 'warn' } })]),
      options: [
        { id: 'logreg', label: 'LOGISTIC_REG', consequence: 'Tyres used is a number, not a kind.', sim: only([tile('Next week', 'class: high', { tone: 'bad' })]) },
        { id: 'arima', label: 'ARIMA_PLUS, then ML.FORECAST with a horizon of 4', consequence: 'Four weeks of tyre counts, each with a range. Bea orders to the top of it.', sim: only([tile('Tyres, next 4 weeks', '39, 42, 37, 44', { tone: 'good' })]) },
        { id: 'linreg', label: 'LINEAR_REG on the week number', consequence: 'A straight line. The winter rise is missed.', sim: only([tile('Tyres, next 4 weeks', '38, 38, 38, 39', { tone: 'bad' })]) },
      ],
      correct: 'arima', why: 'One count per week, guessed ahead from its own history, is a time series forecast.' },
    { id: 'arima-steps', from: 'nell', report: 'We are starting the workshop model from nothing. I count four steps on your list. Which order do they go in?',
      ask: 'Which order?',
      before: only([table('The list', ['step'], [['predict'], ['collect'], ['evaluate'], ['train']])]),
      options: [
        { id: 'skip-eval', label: 'Collect, train, predict, then evaluate if Gus complains', consequence: 'The vans move on guesses nobody checked.', sim: only([tile('First week', 'unchecked', { tone: 'bad' })]) },
        { id: 'no-label', label: 'Train, collect, evaluate, predict', consequence: 'There is nothing to train on yet.', sim: only([tile('Train', 'no rows', { tone: 'bad' })]) },
        { id: 'steps', label: 'Collect, train, evaluate, predict', consequence: 'Rows with the yes or no column, a model, a check on held back rows, then this week\'s flags.', sim: only([tile('Workshop model', '4 steps, in order', { tone: 'good' })]) },
      ],
      correct: 'steps', why: 'You cannot train without rows, and you should not act on a model you have not evaluated.' },
    { id: 'arima-registry', from: 'ines', report: 'For the record, the dataset holds rides_fc, rides_fc_new and rides_fc_dec. Which one feeds the vans, and how did each score? Show me in one place.',
      ask: 'What do you set up?',
      before: only([table('depot dataset, models', ['model', 'trained', 'feeds the vans?'], [['rides_fc', 'Oct', '?'], ['rides_fc_new', 'Nov', '?'], ['rides_fc_dec', 'Dec', '?']], { cellTone: { '0,2': 'warn', '1,2': 'warn', '2,2': 'warn' } })]),
      options: [
        { id: 'evaluate', label: 'Run ML.EVALUATE on each of the three', consequence: 'Three scores in three separate results. Which model feeds the vans is still written down nowhere.', sim: only([tile('Feeds the vans', 'unknown', { sub: '3 scores, no record', tone: 'bad' })]) },
        { id: 'arima', label: 'Train one fresh ARIMA_PLUS model and drop the other three', consequence: 'One model again, until next month. The old models and their scores are gone.', sim: only([tile('Versions to compare', '0', { tone: 'bad' })]) },
        { id: 'registry', label: 'Model Registry: the three as versions of one model, an alias on the live one', consequence: 'Ines opens one model and sees versions 1 to 3, each with its evaluation, and the alias live on version 2.', sim: only([table('Model Registry: rides_forecast', ['version', 'BigQuery model', 'alias', 'mean abs error'], [[1, 'rides_fc', '', 14.1], [2, 'rides_fc_new', 'live', 11.2], [3, 'rides_fc_dec', '', 12.8]], { rowTone: { 1: 'good' } })]) },
      ],
      correct: 'registry', why: 'A BigQuery ML model can be registered in Agent Platform\'s Model Registry. Models registered under one model ID become its versions, an alias such as live names one of them, and each version shows its evaluation. ML.EVALUATE scores a model but records nothing about which one is in use.' },
    { id: 'arima-replace', from: 'gus', report: 'Each month CREATE OR REPLACE retrains the station forecast. December\'s did worse, and November\'s is gone. Next month: keep the old one, and know which is live.',
      ask: 'How do you train next month\'s model?',
      before: only([query('CREATE OR REPLACE MODEL depot.station_fc\nOPTIONS (model_type = \'ARIMA_PLUS\', ...) AS ...', 'November\'s model replaced', { tone: 'bad' })]),
      options: [
        { id: 'versions', label: 'A new name each month, each one a new version in Model Registry', consequence: 'January becomes the next version beside December, and both stay. If January does worse, move the alias back and forecast from December\'s model.', sim: only([query('CREATE MODEL depot.station_fc_jan\nOPTIONS (model_type = \'ARIMA_PLUS\',\n  model_registry = \'VERTEX_AI\',\n  vertex_ai_model_id = \'rides_forecast\') AS ...', 'Read 1.3 GB', { tone: 'good' }), tile('Versions kept', 'Dec and Jan', { sub: 'alias live on Dec until Jan proves better', tone: 'good' })]) },
        { id: 'arima', label: 'CREATE OR REPLACE MODEL again, same name', consequence: 'January replaces December. If it is worse, there is nothing to go back to.', sim: only([tile('Versions kept', '1', { sub: 'December gone', tone: 'bad' })]) },
        { id: 'evaluate', label: 'Run ML.EVALUATE before each replace', consequence: 'You get a score for each model. But once January replaces December, December is gone: nothing to compare January with, and nothing to go back to.', sim: only([tile('January scored', 'after December was replaced', { tone: 'bad' })]) },
      ],
      correct: 'versions', why: 'CREATE OR REPLACE swaps the old model out, even its Model Registry version. Train each month under a new name and register it to one Model Registry model: each becomes a version, nothing is overwritten, and an alias names the live one.' },
  ],
  clue: {
    scenario: 'The vans need [[tomorrow]] rides out of each station, 7 to 9. You have [[history]] of daily counts, and [[holidays]]. There are [[vans]], and each station has [[docks]].',
    phrases: [
      { id: 'tomorrow', text: 'tomorrow\'s', owner: 'gus', why: 'A number ahead in time, from its own past: a time series forecast, ARIMA_PLUS.' },
      { id: 'holidays', text: 'public holidays empty the rush', owner: 'gus', alt: 'ines', why: 'ARIMA_PLUS models holidays in daily series, which a straight line cannot.' },
      { id: 'history', text: 'three years', owner: 'ines', alt: 'gus', why: 'Over a year of daily history is what holiday effects need.' },
      { id: 'vans', text: 'four vans', owner: null, why: 'The van count matters to the plan, not to the model.' },
      { id: 'docks', text: '20 docks', owner: null, why: 'Dock count caps bikes; it does not choose the model.' },
    ],
    verdict: 'ARIMA_PLUS, one series per station with holidays on, read with ML.FORECAST.',
  },
};

// ---------- Level 5: four hundred emails ----------

const emails = (topics: (string | null)[]) => table('rider_emails, this week', ['email', 'text', 'topic'],
  [[9101, 'Brakes on bike 412 squeal', topics[0]], [9102, 'Charged twice for one ride', topics[1]], [9103, 'Mill Lane empty again at 8', topics[2]], [9104, 'Love the new east docks', topics[3]]],
  { cellTone: topics[0] ? { '0,2': 'good', '1,2': 'good', '2,2': 'good', '3,2': 'good' } : { '0,2': 'warn', '1,2': 'warn', '2,2': 'warn', '3,2': 'warn' }, foot: '412 emails. No topic ever marked.' });

const remoteLlm: Idea = {
  id: 'remote-llm',
  idea: 'Text with no labels gets a model that is already trained: a large language model like Gemini, called from SQL through a remote model in BigQuery.',
  runnerUp: 'Train a classifier',
  facts: ['B19', 'B22', 'B23', 'B24', 'B25'],
  part: 'Rider emails sorted by topic each morning, through a remote model',
  attempt: {
    setup: 'Kofi gets about 400 rider emails a week and reads every one. Nobody has ever marked an email with its topic. He wants each sorted into broken bike, billing, empty dock or praise, starting this week.',
    ask: 'How do you sort them?',
    before: only([emails([null, null, null, null])], 'Four topics. Zero examples.'),
    options: [
      { id: 'automl', label: 'Train an AutoML model on Agent Platform (was Vertex AI)',
        consequence: 'AutoML here trains on labelled images and tables, not email text. And nobody has labelled a single email.',
        sim: only([tile('AutoML training', 'No labelled examples', { tone: 'bad' })]) },
      { id: 'logreg', label: 'Train a classifier: CREATE MODEL with LOGISTIC_REG on the emails',
        consequence: 'CREATE MODEL needs a topic column to learn from. Someone must mark a few thousand emails by hand first. That someone is Kofi.',
        sim: only([query('CREATE MODEL depot.topics\nOPTIONS (model_type = \'LOGISTIC_REG\',\n  input_label_cols = [\'topic\']) AS ...', 'Failed: topic is empty', { tone: 'bad' })]) },
      { id: 'remote', label: 'A remote model over Gemini, through a BigQuery connection, then AI.GENERATE_TEXT with a prompt naming the four topics',
        consequence: 'Gemini was trained long before it met Tycho. It reads each email and answers with one topic. 412 sorted in one query.',
        sim: only([query('SELECT *\nFROM AI.GENERATE_TEXT(MODEL depot.gemini,\n  (SELECT email, CONCAT(\'One topic: broken bike, billing,\n   empty dock or praise. \', text) AS prompt\n   FROM depot.rider_emails))', 'Read 1 MB', { tone: 'good' }), emails(['broken bike', 'billing', 'empty dock', 'praise'])]) },
    ],
    correct: 'remote',
    runnerUp: 'logreg',
    why: 'A classifier learns only from labelled examples, and Tycho has none. A large language model was trained on a vast amount of text, so it sorts by topics you name with no labels and no training. BigQuery\'s AI.CLASSIFY does the same sort from a list of topics.',
  },
  incidents: [
    { id: 'remote-llm-council', from: 'ines', report: 'For the record, the council wants a short weekly summary of rider complaints, per district. Nobody has time to read 400 emails.',
      ask: 'What writes the summaries?',
      before: only([tile('Complaints this week', '412', { tone: 'warn', sub: 'unread by the council' })]),
      options: [
        { id: 'remote', label: 'The Gemini remote model, with a prompt asking for two lines per district', consequence: 'Five summaries from one query, every Monday.', sim: only([table('Weekly summary', ['district', 'summary'], [['East', 'Empty docks at 8:00, most at Mill Lane.']], { rowTone: { 0: 'good' } })]) },
        { id: 'logreg', label: 'A LOGISTIC_REG classifier', consequence: 'A classifier picks a class. It cannot write a sentence.', sim: only([tile('East', 'class 3', { tone: 'bad' })]) },
        { id: 'automl', label: 'An AutoML model', consequence: 'AutoML here trains on images and tables. It picks a category; it cannot write a summary.', sim: only([tile('East', 'no model', { tone: 'bad' })]) },
      ],
      correct: 'remote', why: 'Writing text from text is what a large language model does, with no training of your own.' },
    { id: 'remote-llm-photos', from: 'nell', report: 'Mechanics have coded 6,000 photos of damaged bikes with our own 14 repair codes. I want new photos coded the same way. Nobody here writes code.',
      ask: 'What do you use?',
      before: only([table('damage_photos', ['photo', 'repair_code'], [['p_0412.jpg', 'R07 rear fork'], ['p_0413.jpg', 'R02 brake cable'], ['p_9001.jpg', null]], { cellTone: { '2,1': 'warn' } })]),
      options: [
        { id: 'remote', label: 'Ask Gemini through the remote model', consequence: 'Gemini has never seen Tycho\'s 14 codes. It describes the damage in its own words.', sim: only([tile('p_9001.jpg', 'a bent part', { tone: 'bad', sub: 'not a code' })]) },
        { id: 'automl', label: 'AutoML image classification on Agent Platform, trained on the 6,000 coded photos', consequence: 'It learns Tycho\'s own codes from the mechanics\' examples, with no code written.', sim: only([tile('p_9001.jpg', 'R07 rear fork', { tone: 'good' })]) },
        { id: 'logreg', label: 'LOGISTIC_REG in BigQuery ML', consequence: 'It works on columns of numbers and text, not on photos.', sim: only([tile('p_9001.jpg', 'cannot read images', { tone: 'bad' })]) },
      ],
      correct: 'automl', why: 'Here the labels exist and they are Tycho\'s own. A model trained on them beats a general one, and AutoML trains it without code.' },
    { id: 'remote-llm-denied', from: 'depot', report: 'The new remote model fails on its first query: permission denied when the connection\'s service account calls Gemini.',
      ask: 'What fixes it?',
      before: only([query('SELECT * FROM AI.GENERATE_TEXT(MODEL depot.gemini, ...)', 'Permission denied', { tone: 'bad' })]),
      options: [
        { id: 'conn-role', label: 'Grant the connection\'s service account the Agent Platform User role', consequence: 'The connection can call Gemini. The query runs.', sim: only([query('SELECT * FROM AI.GENERATE_TEXT(MODEL depot.gemini, ...)', 'Read 1 MB', { tone: 'good' })]) },
        { id: 'grant-table', label: 'Grant Kofi read access to the emails table', consequence: 'Kofi can read the table. The connection still cannot call Gemini.', sim: only([query('...', 'Permission denied', { tone: 'bad' })]) },
        { id: 'logreg', label: 'Switch to a LOGISTIC_REG model', consequence: 'No labels, so nothing to train.', sim: only([query('CREATE MODEL ...', 'Failed: no label', { tone: 'bad' })]) },
      ],
      correct: 'conn-role', why: 'A remote model calls Gemini as the connection\'s service account, and that account needs the Agent Platform User role.' },
    { id: 'remote-llm-flags', from: 'gus', report: 'The workshop model is trained and checked. I want this week\'s flag for all 900 bikes in a table by 5:00, so the vans take them in.',
      ask: 'What do you run?',
      before: only([table('Workshop model', ['step', 'status'], [['train', 'done'], ['evaluate', 'done'], ['this week', 'not run']], { cellTone: { '2,1': 'warn' } })]),
      options: [
        { id: 'evaluate', label: 'ML.EVALUATE', consequence: 'Metrics again. No flags.', sim: only([tile('Bikes flagged', 'none', { tone: 'bad' })]) },
        { id: 'remote', label: 'Ask Gemini which bikes look tired', consequence: 'Gemini never saw the workshop data. Guesses, not flags.', sim: only([tile('Bikes flagged', 'guesses', { tone: 'bad' })]) },
        { id: 'predict', label: 'ML.PREDICT on this week\'s bike rows', consequence: 'Each bike gets predicted_workshop: yes or no. 37 say yes.', sim: only([table('ML.PREDICT', ['bike', 'predicted_workshop'], [[414, 'yes'], [415, 'no'], [602, 'yes']], { rowTone: { 0: 'good', 2: 'good' } })]) },
      ],
      correct: 'predict', why: 'Prediction runs a trained, evaluated model on new rows. That is the last step of the project.' },
    { id: 'remote-llm-lang', from: 'kofi', report: 'A fifth of rider emails now arrive in Portuguese. I read English. I want every email with an English summary beside it.',
      ask: 'What do you use?',
      before: only([table('rider_emails', ['email', 'text'], [[9220, 'A bicicleta 88 está sem travão'], [9221, 'Dock at Quay Rd is jammed']])]),
      options: [
        { id: 'automl', label: 'An AutoML model', consequence: 'AutoML here trains on images and tables, not text, and it does not translate.', sim: only([tile('9220', 'no model', { tone: 'bad' })]) },
        { id: 'logreg', label: 'A LOGISTIC_REG model', consequence: 'A classifier cannot write a summary in any language.', sim: only([tile('9220', 'class 2', { tone: 'bad' })]) },
        { id: 'remote', label: 'The Gemini remote model: summarize in English', consequence: 'Every email gets one English line beside it.', sim: only([table('rider_emails', ['email', 'summary'], [[9220, 'Bike 88 has no brake.'], [9221, 'Dock at Quay Rd is jammed.']], { rowTone: { 0: 'good' } })]) },
      ],
      correct: 'remote', why: 'Translating and summarizing are language tasks a pretrained model already does. Nothing to label, nothing to train.' },
  ],
  clue: {
    scenario: 'The help inbox gets [[count]] a week. [[nolabels]]. They must be sorted by topic [[monday]]. The emails arrive [[form]].',
    phrases: [
      { id: 'nolabels', text: 'Nobody has ever marked a topic', owner: 'nell', alt: 'kofi', why: 'No labels means nothing to train a classifier on. A pretrained model needs none.' },
      { id: 'monday', text: 'from this Monday', owner: 'gus', alt: 'kofi', why: 'No weeks of hand marking first: a model that is already trained, called from SQL.' },
      { id: 'count', text: 'about 400 emails', owner: null, why: 'Fine for either approach. The count does not decide.' },
      { id: 'form', text: 'through the help form', owner: null, why: 'Where they come from does not change how they are sorted.' },
    ],
    verdict: 'A remote model over Gemini, called with AI.GENERATE_TEXT and a prompt naming the topics.',
  },
};

// ---------- Peaks ----------

const peaks: Record<string, Level['peak']> = {
  'board-1': {
    by: 'bea', title: 'A month of Mondays',
    text: 'Bea\'s report runs every morning for a month on started_at and three columns. All thirty runs together read less than one run of the old query.',
    sim: only([query('SELECT start_station, started_at, minutes\nFROM bikes.rides\nWHERE DATE(started_at) = CURRENT_DATE() - 1', 'Read 0.2 MB', { tone: 'good', time: '30 mornings: 6 MB' }), tile('Old query, once', 'Read 2.1 TB', { tone: 'idle' })]),
  },
  'board-2': {
    by: 'ines', title: 'The rule changes',
    text: 'The contract moves empty to below 2 bikes. One line changes in one measure. All 14 tiles move together, and Ines\'s clipboard agrees.',
    sim: only([...eastTiles('84%', '84%', '84%', 'good'), query('sql: IF(${TABLE}.bikes >= 2, 1, 0) ;;', 'One edit', { tone: 'good' })]),
  },
  'board-3': {
    by: 'ines', title: '6:10, City Hall',
    text: 'Ines opens the board on her phone and every chart loads. She tries the rides table and is refused. She sees the board, not the riders.',
    sim: only([tile('Depot Board, 6:10', 'East 88%', { tone: 'good', fresh: 'data from 5:31', bars: [['North', 99], ['Harbour', 99], ['Center', 98], ['West', 99], ['East', 88]] }), query('SELECT * FROM bikes.rides', 'Access denied', { tone: 'good' })]),
  },
  'board-4': {
    by: 'gus', title: 'A holiday Monday',
    text: 'A public holiday. The forecast says 31 rides at Harbour St, not 210. Gus sends two vans east instead, and Mill Lane has bikes at 8:10.',
    sim: sim([n('fc', 'Forecast', 'Harbour St: 31', 'good'), n('vans', 'Vans, 5:00', '2 sent east', 'good'), n('mill', 'Mill Lane, 8:10', '9 bikes', 'good')], [e('fc', 'vans', 2, 'good'), e('vans', 'mill', 2, 'good')], 'The rush that never came was never planned for.'),
  },
  'board-5': {
    by: 'kofi', title: 'Monday inbox',
    text: '438 emails, sorted before Kofi\'s first coffee. He reads the 9 marked praise first, then the 41 about Mill Lane.',
    sim: only([tile('Rider emails, this week', '438 sorted', { tone: 'good', bars: [['broken bike', 180], ['empty dock', 96], ['billing', 153], ['praise', 9]] })]),
  },
};

const levels: Level[] = [
  { id: 'board-1', title: 'Pay for what you read', hook: 'One question about last Tuesday read three years of rides. I would rather have the bike.', hookBy: 'bea', symptom: 'A one day report that reads 2.1 TB', idea: readLess, peak: peaks['board-1'] },
  { id: 'board-2', title: 'One number, every tile', hook: 'For the record, your three dashboards give me three numbers for the east side. I will believe one.', hookBy: 'ines', symptom: 'Three tiles, three numbers', idea: oneMeasure, peak: peaks['board-2'] },
  { id: 'board-3', title: 'Who opens, whose login', hook: 'Ines needs to open the board. Once she can, who else can see this?', hookBy: 'kofi', symptom: 'A board that opens empty', idea: whoseLogin, peak: peaks['board-3'] },
  { id: 'board-4', title: 'Tomorrow at 8', hook: 'Vans leave at 5:00. I load them by gut. Tell me what 8:00 tomorrow looks like before then.', hookBy: 'gus', symptom: 'Vans loaded by gut', idea: arima, peak: peaks['board-4'] },
  { id: 'board-5', title: 'Four hundred emails', hook: 'Four hundred emails this week. Each one is a rider who took the time. I read them all by hand.', hookBy: 'kofi', symptom: '400 emails, no topics', idea: remoteLlm, peak: peaks['board-5'] },
];

// ---------- Launch: The Depot Board, half built ----------

// Game prices: monthly, scaled for Tycho Bikes. Real prices depend on seats, volume and region.
// Already built (the half that arrives solid): the rides and docks tables from The Intake, loaded by 4:30.
// Par is Data Studio on one shared view, owner's credentials, a 5:45 schedule and ARIMA_PLUS.
const launch: LaunchSpec = {
  brief: 'Already built: the rides and docks tables in BigQuery, split by day and loaded by 4:30 each morning. Ines wants the share of stations with bikes, 7 to 9, for each district, and tomorrow\'s forecast beside it. Public holidays empty the morning rush, and three years of daily rides hold them. Ines has no BigQuery access and wants none.',
  checks: {
    ines: 'For the record: each district on its own, one definition on every tile, and I see the board, not your rider table.',
    gus: 'In Ines\'s inbox by 6:00 every day, with a forecast that knows a holiday when it sees one.',
    nell: 'Nobody at Tycho touches it in the morning. I will count the parts.',
    bea: 'Under $1,000 a month, game prices. That is a bike and a quarter.',
  },
  budget: 1000,
  // Option order is fixed so the canvas does not jump, and set so no position (first, last) is a winning habit.
  // The coupling: the board decides whose login can read it (owner's for a BigQuery view, viewer's for the Looker
  // connector, Looker's own for a Looker dashboard) and which tool can send it. Three designs pass.
  columns: [
    { key: 'board', title: 'The number', options: [
      { id: 'tiles', name: 'Data Studio, each tile with its own SQL per district', short: 'Data Studio, SQL per tile', desc: 'Every tile computes the share itself.', cost: 0, managed: 1 },
      { id: 'connector', name: 'Data Studio on a Looker measure, through the Looker connector', short: 'Data Studio on Looker', desc: 'One LookML measure by district, drawn in Data Studio. Ines gets a Looker login. Looker reads BigQuery with its own connection.', cost: 900, managed: 3 },
      { id: 'avg', name: 'Data Studio, one city-wide average', short: 'Data Studio, one average', desc: 'One tile: the share for all 60 stations.', cost: 0, managed: 1 },
      { id: 'view', name: 'Data Studio, every tile reads one BigQuery view by district', short: 'Data Studio on one view', desc: 'The rule lives in one saved query. Tiles only draw it.', cost: 10, managed: 2 },
      { id: 'looker', name: 'A Looker dashboard on one LookML measure by district', short: 'Looker dashboard', desc: 'Defined once in a Looker view. Ines gets a Looker viewer seat. Looker\'s own login reads BigQuery.', cost: 900, managed: 3 } ] },
    { key: 'creds', title: 'Whose login reads it', options: [
      { id: 'viewer', name: 'Viewer\'s credentials', short: 'Viewer\'s', desc: 'Each person who opens it reads with their own login.', cost: 0, breadth: 1, managed: 1 },
      { id: 'owner', name: 'Owner\'s credentials', short: 'Owner\'s', desc: 'The report reads with your login; viewers see only the report.', cost: 0, breadth: 2, managed: 2 },
      { id: 'grant', name: 'Viewer\'s credentials, and Ines gets read access to the bikes dataset', short: 'Viewer\'s, Ines on BigQuery', desc: 'She reads the tables herself.', cost: 0, breadth: 3, managed: 1 } ] },
    { key: 'send', title: 'How it reaches Ines', options: [
      { id: 'hand', name: 'You export a PDF and email it at 5:50', short: 'Sent by hand, 5:50', desc: 'Every day, including Sundays.', cost: 0, managed: 1 },
      { id: 'schedule', name: 'Data Studio scheduled delivery, every day at 5:45', short: 'Data Studio schedule', desc: 'Data Studio emails a PDF and a link to one of its reports.', cost: 0, managed: 3 },
      { id: 'lookersched', name: 'A Looker schedule, every day at 5:45', short: 'Looker schedule', desc: 'Looker emails a PDF of one of its dashboards.', cost: 0, managed: 3 },
      { id: 'link', name: 'Ines opens the link when she likes', short: 'Ines opens the link', desc: 'Nothing is sent.', cost: 0, managed: 2 } ] },
    { key: 'plan', title: 'Tomorrow\'s forecast', options: [
      { id: 'linreg', name: 'LINEAR_REG on the date, retrained weekly', short: 'LINEAR_REG', desc: 'One trend line per station.', cost: 30, managed: 2 },
      { id: 'arima', name: 'ARIMA_PLUS per station with holidays, ML.FORECAST nightly', short: 'ARIMA_PLUS', desc: 'Retrained weekly and read each night by scheduled queries.', cost: 60, managed: 2 },
      { id: 'notebook', name: 'A forecast notebook you run at 5:00', short: 'Notebook at 5:00', desc: 'Colab Enterprise, run by hand each morning.', cost: 40, managed: 1 },
      { id: 'aiforecast', name: 'AI.FORECAST on past rides alone, nightly', short: 'AI.FORECAST', desc: 'TimesFM, built in. No model to train or keep.', cost: 25, managed: 3 } ] },
  ],
  // Unit 2 starts half built: a first draft is in place, on viewer's credentials and a quick AI.FORECAST.
  // Neither is a par part, so the draft does not hand over the answer. The player can change both.
  start: { creds: 'viewer', plan: 'aiforecast' },
  unused(p: Picks) {
    return p.board === 'looker' ? ['creds'] : [];
  },
  judge(p: Picks): Verdict {
    const off = new Set(launch.unused(p));
    const cost = (k: string) => (off.has(k) ? 0 : launch.columns.find(c => c.key === k)!.options.find(o => o.id === p[k])?.cost ?? 0);
    const bill = cost('board') + cost('creds') + cost('send') + cost('plan');
    const studio = p.board !== 'looker';
    const onLooker = p.board === 'looker' || p.board === 'connector';

    // Every reason each owner fails, joined as short sentences.
    const wrong: string[] = [];
    if (p.board === 'avg') wrong.push('96% for the city. The east side\'s empty mornings disappear into the average.');
    else if (p.board === 'tiles') wrong.push('Each tile has its own SQL. Two tiles give East 91% and 88%.');
    if (studio && p.creds === 'grant') wrong.push('Ines can now read every rides column, rider ids included.');
    else if (p.board === 'connector' && p.creds === 'owner') wrong.push('The Looker connector reads only with each viewer\'s login. Owner\'s credentials cannot be set.');
    else if (p.board !== 'connector' && studio && p.creds === 'viewer') wrong.push('Viewer\'s credentials, and Ines has no BigQuery access. Every chart says no access to data.');
    const ines: Mark = wrong.length ? { ok: false, why: wrong.join(' ') }
      : { ok: true, why: p.board === 'looker' ? 'One measure by district, and Ines sees a Looker dashboard, not the tables.'
        : p.board === 'connector' ? 'One measure by district. Ines reads it with her own Looker login, and has no BigQuery access.'
        : 'Every tile reads one view by district. Owner\'s credentials show her the board and nothing past it.' };

    const late: string[] = [];
    if (p.send === 'link') late.push('Nothing arrives at 6:00. Ines opens it when she remembers.');
    else if (p.send === 'schedule' && !studio) late.push('Data Studio sends its own reports, and this board is in Looker. Nothing is sent.');
    else if (p.send === 'lookersched' && studio) late.push('A Looker schedule sends Looker dashboards, and this board is in Data Studio. Nothing is sent.');
    if (p.plan === 'linreg') late.push('A straight line per station: Monday and Saturday get the same guess, and holidays look like any day.');
    else if (p.plan === 'aiforecast') late.push('AI.FORECAST on past rides alone is never told which days are holidays.');
    const gus: Mark = late.length ? { ok: false, why: late.join(' ') }
      : { ok: true, why: p.send === 'hand' ? 'On time, on every morning someone is up at 5:50.' : 'In her inbox at 5:45, with a forecast that knows the holidays.' };

    const chores: string[] = [];
    if (p.send === 'hand') chores.push('A person exports and sends it every day, holidays and sick days too.');
    if (p.plan === 'notebook') chores.push('Someone runs a notebook at 5:00 every morning. That someone is a part.');
    const nell: Mark = chores.length ? { ok: false, why: chores.join(' ') }
      : { ok: true, why: onLooker ? 'Looker, two scheduled queries and a schedule. More to keep, nothing to do at dawn.' : 'One view, two scheduled queries, one schedule. Nobody is up at 5:00.' };

    return { bill, marks: { ines, gus, nell } };
  },
  kicker: 'Weeks 4 to 6 · The Depot Board',
  twist: 'in Ines\'s inbox by 6:00, and no person presses send',
  diagramLabel: 'The Depot Board. Dashed parts are not built yet.',
  sim: (p, v) => boardSim(p, v),
  laneAxis: 'whether Ines gets the right number by 6:00',
  lanes: [
    { id: 'ontime', label: 'Right, by 6:00', test: v => !!v.marks.ines?.ok && !!v.marks.gus?.ok },
    { id: 'late', label: 'Right, not by 6:00', test: v => !!v.marks.ines?.ok && !v.marks.gus?.ok },
    { id: 'wrong', label: 'Wrong number', test: v => !v.marks.ines?.ok },
  ],
  outcome: v => `The Depot Board is ${v.marks.ines?.ok ? (v.marks.gus?.ok ? 'right and on time' : 'right but not on time') : 'not right'}.`,
  share: {
    headline: ['I built the board', 'a city reads at 6:00'],
    sub: ['Every district counted on its own,', 'with tomorrow\'s forecast beside it.'],
    parts: ['BigQuery', 'Data Studio', 'BigQuery ML'],
    post: 'I built a bike share\'s morning board in a study game about data: every district counted on its own, in the city\'s inbox by 6:00, with tomorrow\'s forecast.',
  },
  cheapHint(p) {
    return p.board === 'looker' || p.board === 'connector' ? 'Looker costs $900 a month here. One BigQuery view that every Data Studio tile reads is also one definition, for $10.' : null;
  },
};

function boardSim(p: Picks, v: Verdict | null): Sim {
  const opt = (k: string) => launch.columns.find(c => c.key === k)!.options.find(o => o.id === p[k]);
  const tone = (ok: boolean | undefined) => (v ? (ok ? 'good' as const : 'bad' as const) : undefined);
  const board = opt('board');
  const creds = p.board === 'looker' ? undefined : opt('creds');
  const ines = v?.marks.ines?.ok;
  const gus = v?.marks.gus?.ok;
  const nodes: SimNode[] = [
    n('tables', 'rides and docks', 'built, loaded by 4:30'),
    n('number', board?.short ?? 'The number', board ? (p.board === 'looker' ? `$${board.cost} a month` : creds ? `${creds.short} credentials` : 'pick credentials') : 'not built', tone(ines), !board),
    n('plan', opt('plan')?.short ?? 'Tomorrow', opt('plan') ? `$${opt('plan')!.cost} a month` : 'not built', tone(v ? !(p.plan === 'linreg' || p.plan === 'aiforecast') : undefined), !opt('plan')),
    n('send', opt('send')?.short ?? 'To Ines', opt('send') ? 'by 6:00?' : 'not built', tone(gus), !opt('send')),
    n('ines', 'Ines, 6:00', v ? (ines && gus ? 'right, on time' : ines ? 'right, late' : 'wrong number') : 'waiting', tone(ines && gus)),
  ];
  const flow = v ? 2 : 0;
  return {
    nodes,
    edges: [
      e('tables', 'number', flow, v ? 'good' : 'idle'),
      e('tables', 'plan', flow, v ? 'good' : 'idle'),
      e('plan', 'number', flow, tone(v ? !(p.plan === 'linreg' || p.plan === 'aiforecast') : undefined) ?? 'idle'),
      e('number', 'send', flow, tone(ines) ?? 'idle'),
      e('send', 'ines', v && p.send !== 'link' ? 2 : 0, tone(ines && gus) ?? 'idle', p.send === 'schedule' || p.send === 'lookersched' ? '5:45' : p.send === 'hand' ? '5:50' : undefined),
    ],
  };
}

// ---------- Change orders: one fact changes after the launch passes ----------

const changes: ChangeOrder[] = [
  { id: 'any-slice', by: 'ines',
    text: 'For the record, the council now picks its own slice on the day: by week, by station, by hour. Averaging your district shares is not the same number.',
    dropTips: ['Looker costs $900 a month here. One BigQuery view that every Data Studio tile reads is also one definition, for $10.'],
    brief: [['for each district, and tomorrow\'s forecast beside it.', 'for each district, and any other slice the council picks on the day, from the same definition, with tomorrow\'s forecast beside it.']],
    checks: { ines: 'For the record: any slice the council picks, from one definition, and I see the board, not your rider table.' },
    judge(p, v) {
      if (p.board !== 'view') return v;
      const why = 'The view holds one finished share per district. By week means averaging shares, a different number. A measure recomputes from the rows.';
      return { ...v, marks: { ...v.marks, ines: { ok: false, why: v.marks.ines?.ok ? why : `${v.marks.ines?.why} ${why}` } } };
    } },
];

// ---------- The unit's place at Tycho ----------

function cloud(done: string[], launched: boolean): { title: string; sim: Sim }[] {
  const has = (id: string) => done.includes(id);
  const part = (id: string, level: string, label: string, meter: string) => n(id, label, has(level) ? meter : 'not built', has(level) ? 'good' : 'idle', !has(level));
  return [{
    title: 'The Depot Board',
    sim: sim([
      n('tables', 'rides and docks', 'from The Intake'),
      part('query', 'board-1', 'Lean queries', 'read what they need'),
      part('measure', 'board-2', 'One measure', 'every tile agrees'),
      part('board', 'board-3', 'Depot Board', launched ? 'Ines, 5:45' : 'owner\'s credentials'),
      part('fc', 'board-4', 'Forecast', 'tomorrow, per station'),
      part('topics', 'board-5', 'Email topics', 'sorted by Gemini'),
    ], [
      e('tables', 'query', has('board-1') ? 2 : 0),
      e('query', 'measure', has('board-2') ? 2 : 0),
      e('measure', 'board', has('board-3') ? 2 : 0),
      e('tables', 'fc', has('board-4') ? 2 : 0),
      e('fc', 'board', has('board-4') && has('board-3') ? 2 : 0),
      e('tables', 'topics', has('board-5') ? 2 : 0),
    ], launched ? 'Built: the numbers the city reads, in its inbox by 6:00.' : undefined),
  }];
}

export const board: Unit = {
  id: 'board',
  number: 2,
  title: 'The Depot Board',
  subtitle: 'asking and showing',
  course: 'Associate Data Practitioner',
  levels,
  launch,
  changes,
  launchLine: 'For the record, I accept the plan on one condition: the numbers reach me by 6:00 every morning, without a person sending them.',
  cloud,
};
