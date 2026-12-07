import type { ChangeOrder, Idea, Level, LaunchSpec, Picks, Sim, SimEdge, SimNode, Tone, Unit, Verdict } from '../engine/types';

// Unit 4 of the Professional Data Engineer course: preparing and using data for analysis.
// Every option is the right answer somewhere in this unit, and every claim names a row in facts.ts (F27 to F40).

const n = (id: string, label: string, meter?: string, tone?: Tone, dashed?: boolean): SimNode => ({ id, label, meter, tone, dashed });
const e = (from: string, to: string, flow = 2, tone?: Tone, label?: string): SimEdge => ({ from, to, flow, tone, label });
const sim = (nodes: SimNode[], edges: SimEdge[], log?: string): Sim => ({ nodes, edges, log });

/** Source table, what serves it, who reads it. */
const serve = (src: string, mid: string, midMeter: string, who: string, whoMeter: string, tone: Tone, log?: string): Sim =>
  sim([n('t', src), n('m', mid, midMeter, tone), n('w', who, whoMeter, tone)], [e('t', 'm', 2), e('m', 'w', 2, tone)], log);

// ---------- Level 1: the same answer, all day ----------

const matview: Idea = {
  id: 'matview',
  idea: 'A materialized view keeps an aggregate ready and folds in new rows, so a query run all day reads a small, current result.',
  runnerUp: 'A scheduled query into a table',
  facts: ['F27', 'F29', 'F30'],
  part: 'a materialized view of on-time rate per region',
  attempt: {
    setup: 'Tycho Freight\'s shipper portal shows today\'s on-time rate per region. The panel runs the same query 30,000 times a day, each reading today\'s scans, about 12 GB. New scans arrive every second. The bill is about $2,000 a day.',
    ask: 'Dana wants it current within minutes. Priya wants the bill down. What do you add?',
    before: serve('scans', 'Same query', '12 GB each run', 'On-time panel', '$2,000 a day', 'bad', '30,000 runs a day, each a full read of today.'),
    options: [
      { id: 'cache', label: 'Nothing: the query cache will serve repeats',
        consequence: 'Scans arrive every second, so the table has always changed since the last run. The cache is skipped every time.',
        sim: serve('scans', 'Query cache', 'skipped: table changed', 'On-time panel', '$2,000 a day', 'bad') },
      { id: 'matview', label: 'A materialized view of on-time rate per region',
        consequence: 'BigQuery keeps the totals ready and adds new scans to them. Each run reads a small result, and answers stay current.',
        sim: serve('scans', 'Materialized view', 'kept ready', 'On-time panel', 'current, cheap', 'good', 'Each run reads the view plus the newest scans.') },
      { id: 'scheduled', label: 'A scheduled query that writes the totals to a table every hour',
        consequence: 'Each run reads a tiny table, but the numbers can be an hour old. Dana wanted minutes.',
        sim: serve('scans', 'Hourly table', 'up to 1 h old', 'On-time panel', 'cheap, stale', 'warn') },
    ],
    correct: 'matview',
    runnerUp: 'scheduled',
    why: 'A materialized view keeps one aggregate query\'s result ready and folds in new rows, so every read is small and current. A scheduled table is small too, but only as fresh as its last run. The cache helps only while the table does not change.',
  },
  incidents: [
    { id: 'mv-monthend', from: 'priya', report: 'Freeze June\'s on-time totals on July 1. Late scans that arrive afterwards must never change them. I close the books once.',
      ask: 'What gives a frozen copy?',
      before: serve('scans', 'June totals', 'still changing', 'Finance', 'numbers move', 'warn'),
      options: [
        { id: 'matview', label: 'A materialized view of June\'s on-time totals', consequence: 'It folds in late scans, so June keeps changing.', sim: serve('scans', 'Materialized view', 'always current', 'Finance', 'numbers move', 'bad') },
        { id: 'cache', label: 'Run the query on July 1 and rely on the result cache', consequence: 'The first late scan changes the table, and the next run reads the new numbers.', sim: serve('scans', 'Query cache', 'expired', 'Finance', 'numbers move', 'bad') },
        { id: 'scheduled', label: 'A scheduled query on July 1 writing June to a table', consequence: 'The table holds June as it stood on July 1 and never changes.', sim: serve('scans', 'june_totals', 'written July 1', 'Finance', 'frozen', 'good') },
      ],
      correct: 'scheduled', why: 'A materialized view is always current. When the point is a snapshot that stops changing, write a table on a schedule.' },
    { id: 'mv-today', from: 'ops', report: 'A materialized view filtered on CURRENT_DATE() fails to create. The same SQL runs fine as a normal query.',
      ask: 'Why does it fail?',
      before: serve('scans', 'Materialized view', 'not created', 'On-time panel', 'waiting', 'bad'),
      options: [
        { id: 'perm', label: 'The account lacks the permission to create materialized views', consequence: 'Then the error would be a permission error, not about the SQL.', sim: serve('scans', 'Materialized view', 'not created', 'On-time panel', 'waiting', 'bad') },
        { id: 'nondet', label: 'It uses CURRENT_DATE(), which a materialized view cannot use', consequence: 'Aggregate per day instead, and let the panel filter to today. The view creates.', sim: serve('scans', 'Materialized view', 'per day', 'On-time panel', 'filters to today', 'good') },
        { id: 'size', label: 'The scans table is too big for a materialized view', consequence: 'Size is not a limit here. Big tables are where views pay off.', sim: serve('scans', 'Materialized view', 'not created', 'On-time panel', 'waiting', 'bad') },
      ],
      correct: 'nondet', why: 'A materialized view must give the same answer for the same data. Functions like CURRENT_DATE() and RAND() are not allowed in its SQL.' },
    { id: 'mv-cache', from: 'priya', report: 'An analyst reruns the same report on last year\'s closed books ten times a day. Nothing writes to that table anymore.',
      ask: 'What do the nine reruns after the first cost?',
      before: serve('books_2025', 'Same query', 'ten times a day', 'Analyst', '?', 'warn'),
      options: [
        { id: 'scheduled', label: 'Nothing, once a scheduled query copies the result', consequence: 'Extra work for no saving: the reruns already cost nothing.', sim: serve('books_2025', 'Scheduled table', 'not needed', 'Analyst', 'same answer', 'warn') },
        { id: 'cache', label: 'Nothing: they come from the query cache', consequence: 'The table has not changed, so BigQuery returns the cached result, at no charge.', sim: serve('books_2025', 'Query cache', 'hit', 'Analyst', '$0 a rerun', 'good') },
        { id: 'full', label: 'A full read each time', consequence: 'Only if the table changed or the cache was turned off.', sim: serve('books_2025', 'Same query', 'full read', 'Analyst', 'paid ten times', 'bad') },
      ],
      correct: 'cache', why: 'Cached results are not billed. The cache is used when the same query runs again and its tables have not changed.' },
    { id: 'mv-biengine', from: 'dana', report: 'The ops dashboard filters on many columns at once, and it has to feel instant. The data is about 20 GB.',
      ask: 'What speeds it up?',
      before: serve('ops data', 'Dashboard queries', 'seconds each', 'Ops dashboard', 'slow', 'warn'),
      options: [
        { id: 'biengine', label: 'A BI Engine reservation big enough for the data', consequence: 'The data sits in memory. Dashboard queries come back fast, and on-demand, the part BI Engine serves bills no bytes.', sim: serve('ops data', 'BI Engine', 'in memory', 'Ops dashboard', 'instant', 'good') },
        { id: 'matview', label: 'A materialized view for each filter combination', consequence: 'There are hundreds of combinations. One view each is not a plan.', sim: serve('ops data', 'Many views', 'hundreds', 'Ops dashboard', 'still slow', 'bad') },
        { id: 'scheduled', label: 'An hourly table of every combination', consequence: 'Huge, up to an hour old, and still read from disk.', sim: serve('ops data', 'Hourly table', 'stale', 'Ops dashboard', 'stale', 'bad') },
      ],
      correct: 'biengine', why: 'BI Engine holds the data in memory and speeds up most dashboard queries, whatever their shape. A materialized view helps one query shape.' },
  ],
  clue: {
    scenario: 'Tycho Play\'s live leaderboard shows the all-time top score per country. [[viewers]], and [[arrive]]. It [[fresh]]. The scores table is [[bydate]], and analysts [[lure]].',
    phrases: [
      { id: 'viewers', text: '50,000 players reload it all day', owner: 'priya', why: 'The same query runs again and again. Reading the whole scores table each time is what costs.' },
      { id: 'arrive', text: 'new scores arrive every second', owner: 'job', why: 'The table always changes, so the query cache never helps.' },
      { id: 'fresh', text: 'loses viewers once a score is 5 minutes old', owner: 'dana', why: 'That rules out a table refilled every hour.' },
      { id: 'bydate', text: 'partitioned by day', owner: null, why: 'Partitions help a query that filters on a few days. An all-time top score still reads every day.' },
      { id: 'lure', text: 'already fill a daily summary table with a scheduled query', owner: null, why: 'That suits their daily summary. A table filled on a schedule is only as fresh as its last run.' },
    ],
    verdict: 'A materialized view of the top score per country.',
  },
};

// ---------- Level 2: only your own rows ----------

const rowsec: Idea = {
  id: 'rowsec',
  idea: 'A row-level access policy filters a table for whoever runs the query, so one table serves every customer their own rows.',
  runnerUp: 'One authorized view on SESSION_USER()',
  facts: ['F32', 'F33', 'F34', 'F35', 'F36', 'F78'],
  part: 'a row-level access policy per shipper on parcels',
  attempt: {
    setup: 'The portal opens to Tycho Freight\'s 200 shippers. Each logs in with their own Google account, and Data Studio queries the parcels table with each viewer\'s own credentials. Some shippers will also query parcels with their own SQL. Each shipper must see only their own parcels.',
    ask: 'What do you set on parcels?',
    before: sim([n('t', 'parcels', '200 shippers'), n('r', 'Data Studio', 'viewer\'s credentials'), n('s', 'Each shipper', 'sees everything', 'bad')], [e('t', 'r', 2), e('r', 's', 2, 'bad')]),
    options: [
      { id: 'authview', label: 'One authorized view that filters on SESSION_USER()',
        consequence: 'It works: one view in its own dataset joins a table of shipper emails. But shippers must query the view, never parcels, even with their own SQL.',
        sim: sim([n('t', 'parcels'), n('r', 'One view', 'SESSION_USER()', 'warn'), n('s', 'Each shipper', 'own rows', 'good')], [e('t', 'r', 2), e('r', 's', 2, 'good')]) },
      { id: 'colpolicy', label: 'A policy tag on the shipper_id column',
        consequence: 'Policy tags hide columns, not rows. Every shipper still sees every parcel, just without the shipper_id.',
        sim: sim([n('t', 'parcels'), n('r', 'Column hidden', 'shipper_id'), n('s', 'Each shipper', 'sees all rows', 'bad')], [e('t', 'r', 2), e('r', 's', 2, 'bad')]) },
      { id: 'rowpolicy', label: 'A row-level access policy for each shipper: shipper_id equals theirs',
        consequence: 'Every query a shipper runs returns only their rows, whatever SQL they write. One table, one policy per shipper.',
        sim: sim([n('t', 'parcels', '200 row policies', 'good'), n('r', 'Data Studio', 'as each viewer'), n('s', 'Each shipper', 'own rows', 'good')], [e('t', 'r', 2, 'good'), e('r', 's', 2, 'good')]) },
    ],
    correct: 'rowpolicy',
    runnerUp: 'authview',
    why: 'A row-level access policy (BigQuery row-level security) filters rows for whoever runs the query, so one table serves every shipper. One authorized view on SESSION_USER() does the same job, if shippers only ever query the view. Policy tags and masking act on columns, not rows. One cost to remember: on a table with row policies, materialized views and BI Engine stop speeding queries up.',
  },
  incidents: [
    { id: 'sec-owner', from: 'theo', report: 'The portal report runs on Owner\'s Credentials, and the owner\'s row policy is TRUE. So every shipper now sees every parcel.',
      ask: 'What fixes it?',
      before: sim([n('t', 'parcels', 'row policies'), n('r', 'Data Studio', 'owner\'s credentials', 'bad'), n('s', 'Each shipper', 'sees all', 'bad')], [e('t', 'r', 2), e('r', 's', 2, 'bad')]),
      options: [
        { id: 'grantee', label: 'Add the owner to every row policy', consequence: 'The owner already sees everything. Everyone still sees what the owner sees.', sim: sim([n('t', 'parcels', 'row policies'), n('r', 'Data Studio', 'owner\'s credentials', 'bad'), n('s', 'Each shipper', 'sees all', 'bad')], [e('t', 'r', 2), e('r', 's', 2, 'bad')]) },
        { id: 'viewercreds', label: 'Switch the data source to Viewer\'s Credentials', consequence: 'Each query now runs as the shipper looking, so their row policy applies.', sim: sim([n('t', 'parcels', 'row policies', 'good'), n('r', 'Data Studio', 'viewer\'s credentials', 'good'), n('s', 'Each shipper', 'own rows', 'good')], [e('t', 'r', 2, 'good'), e('r', 's', 2, 'good')]) },
        { id: 'dashfilter', label: 'Add a shipper filter control to the report', consequence: 'A control the shipper can change is a convenience, not security.', sim: sim([n('t', 'parcels', 'row policies'), n('r', 'Data Studio', 'owner\'s credentials', 'bad'), n('s', 'Each shipper', 'can pick any', 'bad')], [e('t', 'r', 2), e('r', 's', 2, 'bad')]) },
      ],
      correct: 'viewercreds', why: 'With Owner\'s Credentials every query runs as the owner, so row policies see the owner. With Viewer\'s Credentials they see each viewer.' },
    { id: 'sec-pii', from: 'theo', report: 'Analysts need the parcels table. The recipient phone column stays hidden from everyone outside support.',
      ask: 'What do you use?',
      before: sim([n('t', 'parcels', 'phone visible', 'bad'), n('a', 'Analysts', 'see phones', 'bad')], [e('t', 'a', 2, 'bad')]),
      options: [
        { id: 'colpolicy', label: 'A policy tag on the phone column', consequence: 'Only support gets Fine-Grained Reader on the tag. Analysts query everything else.', sim: sim([n('t', 'parcels', 'phone tagged', 'good'), n('a', 'Analysts', 'no phones', 'good')], [e('t', 'a', 2, 'good')]) },
        { id: 'rowpolicy', label: 'A row-level access policy', consequence: 'Row policies remove rows, not columns. The phones stay visible.', sim: sim([n('t', 'parcels', 'phone visible', 'bad'), n('a', 'Analysts', 'see phones', 'bad')], [e('t', 'a', 2, 'bad')]) },
        { id: 'copytable', label: 'A nightly copy without the phone column', consequence: 'Analysts work on yesterday\'s data, and two tables must be kept in step.', sim: sim([n('t', 'parcels copy', 'a day old', 'warn'), n('a', 'Analysts', 'stale', 'warn')], [e('t', 'a', 2, 'warn')]) },
      ],
      correct: 'colpolicy', why: 'Column-level access control tags a column with a policy tag. Only people with Fine-Grained Reader on that tag can read it.' },
    { id: 'sec-mask', from: 'theo', report: 'Fraud analysts need to match customers across tables by email. They must never read an email address. I want both.',
      ask: 'What fits?',
      before: sim([n('t', 'customers', 'emails visible', 'bad'), n('a', 'Fraud analysts', 'read emails', 'bad')], [e('t', 'a', 2, 'bad')]),
      options: [
        { id: 'colpolicy', label: 'A policy tag on the column, with no access for the analysts', consequence: 'Their queries on the email column fail, so nothing can be matched.', sim: sim([n('t', 'customers', 'email blocked'), n('a', 'Fraud analysts', 'cannot match', 'bad')], [e('t', 'a', 0, 'bad')]) },
        { id: 'rowpolicy', label: 'A row-level access policy', consequence: 'Rows, not columns. Emails stay readable.', sim: sim([n('t', 'customers', 'emails visible', 'bad'), n('a', 'Fraud analysts', 'read emails', 'bad')], [e('t', 'a', 2, 'bad')]) },
        { id: 'mask', label: 'Dynamic data masking with the Hash rule for the analysts', consequence: 'They see the same hash for the same email everywhere, so matching still works.', sim: sim([n('t', 'customers', 'email hashed', 'good'), n('a', 'Fraud analysts', 'match on hash', 'good')], [e('t', 'a', 2, 'good')]) },
      ],
      correct: 'mask', why: 'Masking shows a stand-in value instead of blocking the column. A hash keeps equal values equal, so matching works without revealing them.' },
    { id: 'sec-authview', from: 'theo', report: 'Tycho Bank\'s marketing team may see monthly totals per branch. Never a single payment. The payments live in another dataset.',
      ask: 'What do you share?',
      before: sim([n('t', 'payments', 'single payments'), n('a', 'Marketing', 'no access', 'idle')], [e('t', 'a', 0, 'idle')]),
      options: [
        { id: 'rowpolicy', label: 'A row-level access policy on payments, per branch', consequence: 'The rows marketing sees are still single payments.', sim: sim([n('t', 'payments', 'filtered rows'), n('a', 'Marketing', 'single payments', 'bad')], [e('t', 'a', 2, 'bad')]) },
        { id: 'authview', label: 'An authorized view of monthly totals per branch', consequence: 'Marketing queries the view. The view reads payments. Marketing never gets the table.', sim: sim([n('t', 'payments'), n('v', 'Authorized view', 'monthly totals', 'good'), n('a', 'Marketing', 'totals only', 'good')], [e('t', 'v', 2), e('v', 'a', 2, 'good')]) },
        { id: 'colpolicy', label: 'Policy tags on the amount column', consequence: 'Hides amounts, and marketing still sees single payments.', sim: sim([n('t', 'payments', 'amount hidden'), n('a', 'Marketing', 'single payments', 'bad')], [e('t', 'a', 2, 'bad')]) },
      ],
      correct: 'authview', why: 'An authorized view is allowed to read the source dataset, so people can query the view without any access to the tables under it.' },
    { id: 'sec-zero', from: 'priya', report: 'We added the first row-level access policy to parcels, and now every finance query returns zero rows. My team is not amused.',
      ask: 'Why?',
      before: sim([n('t', 'parcels', '1 row policy'), n('a', 'Finance', '0 rows', 'bad')], [e('t', 'a', 0, 'bad')]),
      options: [
        { id: 'cache', label: 'A stale cached result', consequence: 'Queries on a table with row policies are never cached.', sim: sim([n('t', 'parcels', '1 row policy'), n('a', 'Finance', '0 rows', 'bad')], [e('t', 'a', 0, 'bad')]) },
        { id: 'grantee', label: 'Finance is in no policy\'s grantee list', consequence: 'Once a table has a row policy, anyone in no policy sees no rows. A policy for finance with the filter TRUE gives them everything back.', sim: sim([n('t', 'parcels', 'finance: TRUE', 'good'), n('a', 'Finance', 'all rows', 'good')], [e('t', 'a', 2, 'good')]) },
        { id: 'colpolicy', label: 'A policy tag blocks their columns', consequence: 'A blocked column makes the query fail, not return zero rows.', sim: sim([n('t', 'parcels', '1 row policy'), n('a', 'Finance', '0 rows', 'bad')], [e('t', 'a', 0, 'bad')]) },
      ],
      correct: 'grantee', why: 'Row policies are allow lists. When a table has any, users not in a grantee list see no rows at all.' },
    { id: 'sec-biglake', from: 'theo', report: 'Partner invoices stay as Parquet files in Cloud Storage. Each shipper queries only their own rows, and no shipper touches the bucket.',
      ask: 'What do you build?',
      before: sim([n('t', 'invoices bucket', 'Parquet files'), n('r', 'Nothing yet'), n('s', 'Each shipper', 'no access', 'idle')], [e('t', 'r', 0), e('r', 's', 0)]),
      options: [
        { id: 'biglake', label: 'A BigLake table over the files, with a row-level access policy per shipper', consequence: 'The table reads the bucket through a connection\'s service account. Shippers query the table, see only their rows, and never touch the bucket.', sim: sim([n('t', 'invoices bucket', 'Parquet files'), n('r', 'BigLake table', 'row policies', 'good'), n('s', 'Each shipper', 'own rows', 'good')], [e('t', 'r', 2, 'good'), e('r', 's', 2, 'good')]) },
        { id: 'external', label: 'A plain external table, with read access on the bucket for shippers', consequence: 'Bucket access lets every shipper download every file, around any table.', sim: sim([n('t', 'invoices bucket', 'open to shippers', 'bad'), n('r', 'External table'), n('s', 'Each shipper', 'every file', 'bad')], [e('t', 'r', 2), e('t', 's', 2, 'bad')]) },
        { id: 'load', label: 'Load the files into BigQuery each night, with row policies there', consequence: 'Rows are protected, but now there are two copies and a nightly job. The files were meant to stay where they are.', sim: sim([n('t', 'invoices bucket', 'Parquet files'), n('r', 'Nightly load', 'second copy', 'warn'), n('s', 'Each shipper', 'own rows, a day old', 'warn')], [e('t', 'r', 2, 'warn'), e('r', 's', 2, 'warn')]) },
      ],
      correct: 'biglake', why: 'BigLake tables delegate access through a connection, so users need rights on the table, not the bucket. That lets row-level and column-level security cover files in Cloud Storage, including Parquet and Iceberg.' },
  ],
  clue: {
    scenario: 'Tycho Travel opens its bookings table to [[count]]. Each hotel [[ownrows]]. Hotel staff [[sql]]. The data team [[lure]].',
    phrases: [
      { id: 'ownrows', text: 'signed a contract that keeps its bookings from rival hotels', owner: 'theo', why: 'Rows filtered by who is asking: a row-level access policy per hotel.' },
      { id: 'sql', text: 'write their own SQL in their own tools', owner: 'job', why: 'A filter in a view guards only queries sent through the view. Here the table itself must filter.' },
      { id: 'count', text: '300 partner hotels, and every one must get in', owner: null, why: 'A table holds up to 400 row-level access policies, and one view could serve 300 too. The count does not choose.' },
      { id: 'lure', text: 'must reload the table every hour', owner: null, why: 'How often the table loads does not change who sees which rows.' },
    ],
    verdict: 'A row-level access policy per hotel on the bookings table.',
  },
};

// ---------- Level 3: predict it where the data lives ----------

const bqml: Idea = {
  id: 'bqml',
  idea: 'When the data is in BigQuery and a built-in model fits, BigQuery ML trains and predicts with SQL where the data already is.',
  runnerUp: 'Custom training on Agent Platform',
  facts: ['F37', 'F38', 'F93'],
  part: 'a late-parcel model in BigQuery ML',
  attempt: {
    key: 'bqml-b',
    setup: 'Dana wants each parcel flagged when it is likely to be late. Two years of parcels, each marked late or on time, are already in BigQuery. The analytics team writes SQL, not Python.',
    ask: 'How do you build the model?',
    before: sim([n('t', 'parcels', 'late or on time'), n('m', 'Model', 'not built', undefined, true), n('p', 'Portal', 'no flags', 'bad')], [e('t', 'm', 0, 'idle'), e('m', 'p', 0, 'idle')]),
    options: [
      { id: 'forecast', label: 'ARIMA_PLUS in BigQuery ML',
        consequence: 'ARIMA_PLUS forecasts a number over time, like tomorrow\'s parcel count. It cannot flag single parcels.',
        sim: sim([n('t', 'parcels'), n('m', 'ARIMA_PLUS', 'a count per day', 'bad'), n('p', 'Portal', 'no flags', 'bad')], [e('t', 'm', 2), e('m', 'p', 0, 'bad')]) },
      { id: 'custom', label: 'Custom training on Agent Platform with PyTorch',
        consequence: 'It can work, but it needs training code in Python that the team does not write, and more parts to run.',
        sim: sim([n('t', 'parcels'), n('m', 'Custom training', 'Python needed', 'warn'), n('p', 'Portal', 'flags, later', 'warn')], [e('t', 'm', 2, 'warn'), e('m', 'p', 1, 'warn')]) },
      { id: 'bqml', label: 'Logistic regression in BigQuery ML',
        consequence: 'CREATE MODEL trains where the data is, in SQL, and ML.PREDICT flags each parcel. ML.EVALUATE shows how often it is right before anyone relies on it.',
        sim: sim([n('t', 'parcels'), n('m', 'BigQuery ML', 'logistic regression', 'good'), n('p', 'Portal', 'late flags', 'good')], [e('t', 'm', 2, 'good'), e('m', 'p', 2, 'good')]) },
    ],
    correct: 'bqml',
    runnerUp: 'custom',
    why: 'The data is in BigQuery, the answer is yes or no, and the team writes SQL: that is BigQuery ML with a built-in model. Custom training is for your own model code, frameworks or GPUs.',
  },
  incidents: [
    { id: 'ml-forecast', from: 'ops', report: 'Ops wants parcels per depot for each of the next 14 days, from three years of daily counts in BigQuery.',
      ask: 'Which model?',
      before: sim([n('t', 'daily counts', '3 years'), n('m', 'Model', 'not built', undefined, true)], [e('t', 'm', 0, 'idle')]),
      options: [
        { id: 'bqml', label: 'Logistic regression in BigQuery ML', consequence: 'It predicts yes or no, not a count over time.', sim: sim([n('t', 'daily counts'), n('m', 'Logistic regression', 'wrong shape', 'bad')], [e('t', 'm', 2, 'bad')]) },
        { id: 'custom', label: 'A custom PyTorch model on Agent Platform', consequence: 'It works, for far more effort than a built-in time series model.', sim: sim([n('t', 'daily counts'), n('m', 'Custom training', 'weeks of work', 'warn')], [e('t', 'm', 2, 'warn')]) },
        { id: 'forecast', label: 'A built-in time series forecast in BigQuery', consequence: 'AI.FORECAST with the TimesFM model needs no training; ARIMA_PLUS trains one model per depot. Both give 14 days with ranges.', sim: sim([n('t', 'daily counts'), n('m', 'ARIMA_PLUS', '14 day forecast', 'good')], [e('t', 'm', 2, 'good')]) },
      ],
      correct: 'forecast', why: 'Forecasting a number over time is a time series job. In BigQuery, AI.FORECAST runs the built-in TimesFM model with no training, or ARIMA_PLUS trains on the data and ML.FORECAST reads the future.' },
    { id: 'ml-custom', from: 'ops', report: 'Tycho Play\'s team wants to train its own PyTorch model on match replays, on GPUs.',
      ask: 'Where does it train?',
      before: sim([n('t', 'match replays'), n('m', 'Training', 'not set', undefined, true)], [e('t', 'm', 0, 'idle')]),
      options: [
        { id: 'custom', label: 'Custom training on Agent Platform', consequence: 'Their own code, their framework, on GPUs.', sim: sim([n('t', 'match replays'), n('m', 'Agent Platform', 'PyTorch on GPUs', 'good')], [e('t', 'm', 2, 'good')]) },
        { id: 'bqml', label: 'BigQuery ML, a model trained in SQL', consequence: 'BigQuery ML offers its own model types in SQL. It does not run your PyTorch code.', sim: sim([n('t', 'match replays'), n('m', 'BigQuery ML', 'no PyTorch', 'bad')], [e('t', 'm', 0, 'bad')]) },
        { id: 'forecast', label: 'ARIMA_PLUS', consequence: 'A time series model, not their model.', sim: sim([n('t', 'match replays'), n('m', 'ARIMA_PLUS', 'wrong tool', 'bad')], [e('t', 'm', 0, 'bad')]) },
      ],
      correct: 'custom', why: 'Your own code, frameworks like PyTorch, and GPUs or TPUs are what custom training on Agent Platform is for.' },
    { id: 'ml-evaluate', from: 'dana', report: 'The new late-parcel model is trained. Before a single shipper sees its flags, I want to know how often it is right.',
      ask: 'What answers her?',
      before: sim([n('m', 'Late model', 'trained'), n('d', 'Dana', 'how good?', 'warn')], [e('m', 'd', 0, 'idle')]),
      options: [
        { id: 'predict', label: 'ML.PREDICT on tomorrow\'s parcels', consequence: 'It gives flags, not how often they are right.', sim: sim([n('m', 'Late model'), n('d', 'Dana', 'flags, no score', 'bad')], [e('m', 'd', 2, 'bad')]) },
        { id: 'evaluate', label: 'ML.EVALUATE', consequence: 'Precision, recall and accuracy on data the model did not train on.', sim: sim([n('m', 'Late model'), n('d', 'Dana', 'right 87% of the time', 'good')], [e('m', 'd', 2, 'good')]) },
        { id: 'retrain', label: 'Train again with more data', consequence: 'Maybe better, still unmeasured.', sim: sim([n('m', 'Late model', 'retrained'), n('d', 'Dana', 'still no score', 'bad')], [e('m', 'd', 0, 'bad')]) },
      ],
      correct: 'evaluate', why: 'ML.EVALUATE scores a model before you trust it. ML.PREDICT uses it.' },
    { id: 'ml-rag', from: 'dana', report: 'Tycho Freight\'s support bot should answer from 40,000 past tickets in BigQuery. A customer writing "box crushed" must reach tickets that said "parcel arrived damaged".',
      ask: 'What finds the right tickets?',
      before: sim([n('q', 'Customer', '"box crushed"'), n('t', 'Past tickets', '40,000'), n('b', 'Support bot', 'no match', 'bad')], [e('q', 'b', 2), e('t', 'b', 0, 'idle')]),
      options: [
        { id: 'custom', label: 'Custom training on Agent Platform', consequence: 'A model of their own: weeks of Python, when BigQuery can make embeddings and compare them in SQL.', sim: sim([n('q', 'Customer'), n('t', 'Past tickets'), n('b', 'Custom model', 'weeks away', 'warn')], [e('q', 'b', 2), e('t', 'b', 1, 'warn')]) },
        { id: 'bqml', label: 'Logistic regression in BigQuery ML', consequence: 'It predicts yes or no for each row. It cannot say which old tickets mean the same thing.', sim: sim([n('q', 'Customer'), n('t', 'Past tickets'), n('b', 'Logistic regression', 'yes or no only', 'bad')], [e('q', 'b', 2), e('t', 'b', 0, 'bad')]) },
        { id: 'vector', label: 'Embeddings of each ticket, then VECTOR_SEARCH', consequence: 'Each ticket becomes a list of numbers for its meaning. "Box crushed" lands near "arrived damaged", and Gemini writes the reply from the tickets found.', sim: sim([n('q', 'Customer', '"box crushed"'), n('t', 'Past tickets', 'embedded'), n('b', 'Support bot', '5 close tickets', 'good')], [e('q', 'b', 2, 'good'), e('t', 'b', 2, 'good')]) },
      ],
      correct: 'vector', why: 'Matching by meaning is a job for embeddings: AI.GENERATE_EMBEDDING turns each ticket into a vector, and VECTOR_SEARCH finds the closest. Handing those tickets to Gemini to write the reply is retrieval-augmented generation.' },
  ],
  clue: {
    scenario: 'Tycho Media wants to flag subscribers likely to cancel within 30 days. [[history]], each marked stayed or cancelled, and [[rare]]. The analysts [[sql]], and the head of retention [[friday]]. The data science team [[lure]].',
    phrases: [
      { id: 'history', text: 'Three years of subscribers already sit in BigQuery', owner: 'job', why: 'Labelled data already in BigQuery: train where it lives, with no export.' },
      { id: 'sql', text: 'write SQL, not Python', owner: 'job', why: 'BigQuery ML trains and predicts in SQL. Custom training needs code.' },
      { id: 'friday', text: 'wants the first flags by Friday', owner: 'dana', why: 'A built-in model trains in SQL within hours. Exporting the data and writing training code takes far longer.' },
      { id: 'rare', text: 'only 1 in 20 cancels', owner: null, why: 'BigQuery ML can give the rare class more weight with one training option. No custom code needed.' },
      { id: 'lure', text: 'trains its own PyTorch models on Agent Platform', owner: null, why: 'Their tools suit their work. This model\'s data and its analysts both live in SQL.' },
    ],
    verdict: 'Logistic regression in BigQuery ML. ML.PREDICT flags each subscriber.',
  },
};

// ---------- Level 4: sharing outside the walls ----------

const sharing: Idea = {
  id: 'sharing',
  idea: 'To share live data with another organization, publish a BigQuery sharing listing: no copy, always current, and data egress restrictions can block copy and export.',
  runnerUp: 'Grant BigQuery Data Viewer on the dataset',
  facts: ['F39', 'F40'],
  part: 'a BigQuery sharing listing for Kestrel Retail',
  attempt: {
    key: 'sharing-b',
    setup: 'Kestrel Retail, a big shipper in another organization, wants its delivery stats in its own BigQuery project. Tycho keeps Kestrel\'s stats in a dataset of their own. The stats must stay current, and Kestrel must not copy them out.',
    ask: 'How do you share them?',
    before: sim([n('o', 'kestrel_stats', 'Tycho project'), n('k', 'Kestrel project', 'nothing yet', undefined, true)], [e('o', 'k', 0, 'idle')]),
    options: [
      { id: 'copy', label: 'Copy the dataset to Kestrel\'s project every night',
        consequence: 'Current only as of last night, a second copy to store, and once it is theirs nothing stops them copying it on.',
        sim: sim([n('o', 'kestrel_stats'), n('k', 'Kestrel copy', 'a day old', 'warn')], [e('o', 'k', 1, 'warn', 'nightly copy')]) },
      { id: 'sharing', label: 'A BigQuery sharing listing',
        consequence: 'Kestrel subscribes and gets a read-only linked dataset. No copy is made, it is always current, Kestrel pays for its own queries, and data egress restrictions block copy and export.',
        sim: sim([n('o', 'kestrel_stats', 'listing'), n('k', 'Linked dataset', 'live, read only', 'good')], [e('o', 'k', 2, 'good', 'no copy')]) },
      { id: 'grant', label: 'Grant Kestrel\'s group BigQuery Data Viewer on the dataset',
        consequence: 'They can query it live. But it is just a grant: nothing stops them copying or exporting it.',
        sim: sim([n('o', 'kestrel_stats'), n('k', 'Kestrel analysts', 'can export', 'warn')], [e('o', 'k', 2, 'warn')]) },
    ],
    correct: 'sharing',
    runnerUp: 'grant',
    why: 'BigQuery sharing gives the subscriber a read-only linked dataset: no copy, always current, the subscriber pays for its queries, and the publisher can block copy and export. A plain grant is live too, but cannot stop copies. A nightly copy is stale and out of your hands.',
  },
  incidents: [
    { id: 'share-internal', from: 'theo', report: 'Our own finance team, in the same organization, needs to read the freight_stats dataset. Read it. Nothing more.',
      ask: 'What do you grant?',
      before: sim([n('o', 'freight_stats'), n('f', 'Finance', 'no access', 'idle')], [e('o', 'f', 0, 'idle')]),
      options: [
        { id: 'sharing', label: 'A BigQuery sharing listing for finance', consequence: 'It works, but it is machinery built for subscribers. A role on the dataset is enough here.', sim: sim([n('o', 'freight_stats', 'listing'), n('f', 'Finance', 'linked dataset', 'warn')], [e('o', 'f', 2, 'warn')]) },
        { id: 'grant', label: 'BigQuery Data Viewer on freight_stats', consequence: 'Finance reads the dataset live, and only that dataset.', sim: sim([n('o', 'freight_stats'), n('f', 'Finance', 'Data Viewer', 'good')], [e('o', 'f', 2, 'good')]) },
        { id: 'copy', label: 'A nightly copy into finance\'s project', consequence: 'Stale by morning, and twice the storage.', sim: sim([n('o', 'freight_stats'), n('f', 'Finance copy', 'a day old', 'bad')], [e('o', 'f', 1, 'bad')]) },
      ],
      correct: 'grant', why: 'Inside your own organization, a read role on the one dataset is the least privilege that works.' },
    { id: 'share-snapshot', from: 'theo', report: 'An auditor needs today\'s payments table kept exactly as it is for a year, in the audit project.',
      ask: 'What do you give them?',
      before: sim([n('o', 'payments', 'changes daily'), n('a', 'Audit project', 'empty', undefined, true)], [e('o', 'a', 0, 'idle')]),
      options: [
        { id: 'sharing', label: 'A BigQuery sharing listing', consequence: 'A linked dataset is live. Tomorrow it shows tomorrow.', sim: sim([n('o', 'payments'), n('a', 'Linked dataset', 'keeps changing', 'bad')], [e('o', 'a', 2, 'bad')]) },
        { id: 'copy', label: 'A table snapshot in the audit project, expiring in a year', consequence: 'Read-only, holds today\'s rows, and bills only for rows that later change in payments.', sim: sim([n('o', 'payments'), n('a', 'payments snapshot', 'today, read only', 'good')], [e('o', 'a', 1, 'good', 'snapshot')]) },
        { id: 'grant', label: 'Data Viewer for the auditor, on the live payments dataset', consequence: 'Live as well, so not today\'s state for long.', sim: sim([n('o', 'payments'), n('a', 'Auditor', 'keeps changing', 'bad')], [e('o', 'a', 2, 'bad')]) },
      ],
      correct: 'copy', why: 'Sharing and grants are live. When the point is a frozen state, take a table snapshot.' },
    { id: 'share-cleanroom', from: 'theo', report: 'Tycho Market and a bank want to count the customers they have in common. Neither sees the other\'s customer list. Not one name.',
      ask: 'What fits?',
      before: sim([n('o', 'Market customers'), n('b', 'Bank customers'), n('c', 'Common count', 'unknown', undefined, true)], [e('o', 'c', 0, 'idle'), e('b', 'c', 0, 'idle')]),
      options: [
        { id: 'sharing', label: 'A plain listing of Market\'s customers', consequence: 'The bank can read every row of the list.', sim: sim([n('o', 'Market customers'), n('b', 'Bank', 'reads whole list', 'bad'), n('c', 'Common count')], [e('o', 'b', 2, 'bad')]) },
        { id: 'copy', label: 'Copy both lists into one project', consequence: 'Whoever owns that project sees both lists.', sim: sim([n('o', 'Market customers'), n('b', 'Bank customers'), n('c', 'Shared project', 'sees both', 'bad')], [e('o', 'c', 2, 'bad'), e('b', 'c', 2, 'bad')]) },
        { id: 'cleanroom', label: 'A data clean room in BigQuery sharing', consequence: 'Each side adds its data. Only the agreed counts come out.', sim: sim([n('o', 'Market customers'), n('b', 'Bank customers'), n('c', 'Clean room', 'counts only', 'good')], [e('o', 'c', 2, 'good'), e('b', 'c', 2, 'good')]) },
      ],
      correct: 'cleanroom', why: 'A data clean room lets parties combine data and get agreed results, without either reading the other\'s rows.' },
    { id: 'share-cost', from: 'priya', report: 'Kestrel asks who pays when its analysts query the linked dataset we shared. I would also like to know.',
      ask: 'Who pays for what?',
      before: sim([n('o', 'kestrel_stats', 'Tycho'), n('k', 'Linked dataset', 'Kestrel')], [e('o', 'k', 2)]),
      options: [
        { id: 'pubpays', label: 'Tycho pays for everything, storage and all queries', consequence: 'Tycho pays storage, but not Kestrel\'s queries.', sim: sim([n('o', 'Tycho', 'storage'), n('k', 'Kestrel', 'queries?')], [e('o', 'k', 2, 'warn')]) },
        { id: 'subpays', label: 'Tycho pays storage; Kestrel pays its own queries', consequence: 'That is the split. Kestrel\'s project runs and pays for the queries.', sim: sim([n('o', 'Tycho', 'pays storage', 'good'), n('k', 'Kestrel', 'pays queries', 'good')], [e('o', 'k', 2, 'good')]) },
        { id: 'free', label: 'Nobody: shared data is free', consequence: 'Storage and queries are billed as usual, to different sides.', sim: sim([n('o', 'Tycho', 'storage'), n('k', 'Kestrel', 'queries')], [e('o', 'k', 2, 'warn')]) },
      ],
      correct: 'subpays', why: 'In BigQuery sharing the publisher pays to store the data and the subscriber pays for the queries it runs.' },
  ],
  clue: {
    scenario: 'Tycho Market shares sales stats with [[outside]]. The stats [[current]], and [[noexport]]. Each brand\'s analysts [[lure]], and each brand [[pay]].',
    phrases: [
      { id: 'outside', text: '12 supplier brands, each in its own organization', owner: 'job', why: 'The data goes to other organizations, so the controls must hold inside projects Tycho does not run.' },
      { id: 'current', text: 'must be current to the minute', owner: 'dana', why: 'That rules out a copy on any schedule. A listing\'s linked dataset is always current.' },
      { id: 'noexport', text: 'no brand may copy or export them', owner: 'theo', why: 'A listing can set data egress restrictions that block copy and export. A plain grant cannot.' },
      { id: 'lure', text: 'already have Google accounts Tycho could grant roles to', owner: null, why: 'A grant of BigQuery Data Viewer would be live too, but nothing in it stops a brand copying the data out.' },
      { id: 'pay', text: 'must pay for its own queries', owner: null, why: 'True of a listing and of a grant: queries bill the project that runs them. It does not choose.' },
    ],
    verdict: 'A BigQuery sharing listing with data egress restrictions.',
  },
};

// ---------- Launch: the shipper portal ----------

const opt = (k: string, id: string | null | undefined) => launch.columns.find(c => c.key === k)!.options.find(o => o.id === id);
const RAW = 6000;

function portalSim(p: Picks, v: Verdict | null): Sim {
  const sv = opt('serve', p.serve), ac = opt('access', p.access), cr = opt('creds', p.creds), fl = opt('flags', p.flags);
  const ok = (b: boolean | undefined): Tone | undefined => (v ? (b ? 'good' : 'bad') : undefined);
  const flow = (on: boolean) => (v ? (on ? 2 : 0) : 0);
  const slowed = p.access === 'rowpolicy' && (p.serve === 'matview' || p.serve === 'biengine');
  return {
    nodes: [
      n('t', 'parcels', 'scans every second'),
      n('s', sv?.short ?? 'Dashboard data', sv ? (v && slowed ? 'speedup off: full reads' : `$${sv.cost.toLocaleString('en-US')} a month`) : 'not built', v ? (slowed || p.serve === 'scheduled' ? 'warn' : 'good') : undefined, !sv),
      n('a', ac?.short ?? 'Who sees what', ac ? (cr ? cr.short : 'credentials?') : 'not set', ok(v?.safe), !ac),
      n('m', fl?.short ?? 'Late flags', fl ? `$${fl.cost} a month` : 'not built', ok(v ? v.job : undefined), !fl),
      n('r', 'Portal', v ? (v.lane === 'ok' ? 'own rows, live' : v.lane === 'leak' ? 'shows others\' rows' : v.lane === 'empty' ? 'shows nothing' : v.lane === 'stale' ? 'up to 1 h old' : 'no late flags') : 'waiting', ok(v ? v.lane === 'ok' : undefined)),
    ],
    edges: [
      e('t', 's', flow(true), v ? 'good' : 'idle'),
      // Speedup off costs money, not correctness: amber, so red stays for a failed check.
      e('s', 'a', flow(true), v ? (slowed ? 'warn' : 'good') : 'idle'),
      e('a', 'r', flow(true), v ? (v.safe ? 'good' : 'bad') : 'idle'),
      e('t', 'm', flow(!!v?.job), v ? (v.job ? 'good' : 'bad') : 'idle'),
      e('m', 'r', flow(!!v?.job), v ? (v.job ? 'good' : 'bad') : 'idle'),
    ],
  };
}

// Game prices: monthly, scaled for 3,000 portal loads a day. Their order follows the price pages; the amounts are not quotes.
// Twist over the levels: row-level access policies turn off materialized view and BI Engine speedups, so the level 2 answer is not par.
const launch: LaunchSpec = {
  brief: 'Tycho Freight opens a portal to its 200 shippers: 3,000 loads a day. One Data Studio report serves them all, and each shipper logs in with their own Google account. Each sees, for their own parcels only, today\'s on-time rate and a flag on parcels likely to be late. Some shippers also query the data with their own SQL.',
  checks: {
    job: 'Today\'s on-time rate, and a late flag on each parcel at risk.',
    dana: 'The on-time rate is never more than a few minutes old.',
    priya: 'Under $1,000 a month.',
    theo: 'No shipper can see another shipper\'s parcels, even with their own SQL.',
  },
  budget: 1000,
  // First and last options fail in every column, so no position is a winning habit.
  columns: [
    { key: 'serve', title: 'Dashboard data', ideas: ['matview'], options: [
      { id: 'raw', name: 'Query the parcels table on every load', short: 'Query parcels', desc: 'Each load reads today\'s scans.', cost: RAW, managed: 1 },
      { id: 'matview', name: 'A materialized view of on-time rate per shipper', short: 'Materialized view', desc: 'Kept ready, folds in new scans.', cost: 120, managed: 2 },
      { id: 'biengine', name: 'A BI Engine reservation on parcels', short: 'BI Engine', desc: 'Today\'s data in memory. On-demand, the part it serves bills no bytes.', cost: 760, managed: 2 },
      { id: 'scheduled', name: 'A scheduled query writing totals every hour', short: 'Hourly table', desc: 'A tiny table, rewritten each hour.', cost: 40, managed: 3 } ] },
    { key: 'access', title: 'Who sees what', ideas: ['rowsec'], options: [
      { id: 'rowpolicy', name: 'A row-level access policy per shipper on the data', short: 'Row policies', desc: '200 policies, shipper_id equals theirs.', cost: 0, breadth: 1, managed: 2 },
      { id: 'authview', name: 'One authorized view: rows where shipper matches SESSION_USER()', short: 'Authorized view', desc: 'Sits in its own dataset and joins a table of shipper emails. Shippers get BigQuery Job User and the view, never the data under it.', cost: 0, breadth: 1, managed: 1 },
      { id: 'dashfilter', name: 'Data Viewer for every shipper, and a shipper filter on the report', short: 'Report filter', desc: 'The report starts filtered to the shipper.', cost: 0, breadth: 3, managed: 3 } ] },
    { key: 'creds', title: 'Report credentials', ideas: ['rowsec'], options: [
      { id: 'owner', name: 'Owner\'s Credentials', short: 'as the owner', desc: 'Every query runs as the report\'s owner.', cost: 0, managed: 3 },
      { id: 'viewer', name: 'Viewer\'s Credentials', short: 'as each viewer', desc: 'Every query runs as the shipper looking.', cost: 0, managed: 1 } ] },
    { key: 'flags', title: 'Late flags', ideas: ['bqml'], options: [
      { id: 'custom', name: 'Custom training on Agent Platform, with an always-on endpoint', short: 'Custom model', desc: 'Your own PyTorch model, served all day.', cost: 600, managed: 1 },
      { id: 'bqml', name: 'BigQuery ML logistic regression, retrained monthly', short: 'BigQuery ML', desc: 'CREATE MODEL and ML.PREDICT in SQL.', cost: 80, managed: 2 },
      { id: 'forecast', name: 'BigQuery ML ARIMA_PLUS forecast', short: 'ARIMA_PLUS', desc: 'Forecasts daily parcel counts.', cost: 40, managed: 3 } ] },
  ],
  unused: () => [],
  judge(p: Picks): Verdict {
    const slowed = p.access === 'rowpolicy' && (p.serve === 'matview' || p.serve === 'biengine');
    const serveCost = (opt('serve', p.serve)?.cost ?? 0) + (slowed ? RAW : 0);
    const bill = serveCost + (opt('flags', p.flags)?.cost ?? 0);
    let job = true;
    let jobWhy = 'Each shipper sees today\'s on-time rate, and each parcel at risk carries a late flag.';
    if (p.flags === 'forecast') { job = false; jobWhy = 'ARIMA_PLUS forecasts counts per day. Nothing flags a single parcel.'; }
    else if (p.flags === 'custom') jobWhy = 'The custom model flags each parcel. BigQuery ML would too, for less.';
    let fast = true;
    let fastWhy = 'The rate includes scans from the last few minutes.';
    if (p.serve === 'scheduled') { fast = false; fastWhy = 'The hourly table can be up to an hour old.'; }
    else if (p.serve === 'matview') fastWhy = 'The view folds in new scans, so every read is current.';
    else if (p.serve === 'biengine') fastWhy = 'BI Engine reads today\'s scans in memory, current to the second.';
    else if (p.serve === 'raw') fastWhy = 'Every load reads the table itself, so it is current.';
    let safe = true;
    let safeWhy = 'Each shipper\'s queries return only their rows, in the report and in their own SQL.';
    // With Owner's Credentials every query runs as the owner. Row policies and the SESSION_USER() view then filter for the owner,
    // who is no shipper, so nothing leaks but nobody sees anything. The report filter leaks: the owner sees all, and the filter can be changed.
    const empty = p.creds === 'owner' && (p.access === 'rowpolicy' || p.access === 'authview');
    if (empty) {
      job = false;
      jobWhy = p.access === 'authview'
        ? 'Every query runs as the owner, so SESSION_USER() is the owner, who is in no shipper row: every shipper sees an empty report.'
        : 'Every query runs as the owner, and the owner is in no shipper\'s policy: every shipper sees an empty report.';
      safeWhy = 'No shipper sees another\'s rows, because nobody sees any.';
    } else if (p.creds === 'owner') {
      safe = false;
      safeWhy = 'Every query runs as the owner, so every shipper sees what the owner sees, and the report filter can be changed.';
    } else if (p.access === 'dashfilter') { safe = false; safeWhy = 'Data Viewer on the dataset lets any shipper query every row with their own SQL. The filter is only on the report.'; }
    else if (p.access === 'authview') safeWhy = 'Shippers can query only the view, and the view returns only their rows.';
    if (slowed) fastWhy += ' But row policies turn off its speedup: every load reads the parcels table.';
    const lane = empty ? 'empty' : !job ? 'noflags' : !fast ? 'stale' : safe ? 'ok' : 'leak';
    return { bill, job, jobWhy, fast, fastWhy, lagSeconds: 0, lag: '', safe, safeWhy, lane };
  },
  kicker: 'New brief · Tycho Freight shipper portal',
  twist: 'row-level access policies switch off materialized view and BI Engine speedups',
  diagramLabel: "Tycho Freight's shipper portal. Dashed parts are not built yet.",
  sim: (p, v) => portalSim(p, v),
  laneAxis: 'what each shipper actually gets',
  lanes: [
    { id: 'ok', label: 'Own rows, live', test: v => v.lane === 'ok' },
    { id: 'leak', label: 'Sees others\' rows', test: v => v.lane === 'leak' },
    { id: 'empty', label: 'Shows nothing', test: v => v.lane === 'empty' },
    { id: 'stale', label: 'Up to an hour old', test: v => v.lane === 'stale' },
    { id: 'noflags', label: 'No late flags', test: v => v.lane === 'noflags' },
  ],
  outcome: v => (v.lane === 'ok' ? 'Each shipper sees only their own parcels, live.' : v.lane === 'leak' ? 'Shippers can see each other\'s parcels.' : v.lane === 'empty' ? 'Every shipper opens an empty report.' : v.lane === 'stale' ? 'The on-time rate runs up to an hour late.' : 'No parcel is flagged.'),
  share: {
    headline: ['I launched a portal', 'for 200 shippers'],
    sub: ['Each sees only their own parcels,', 'live, with a late flag from BigQuery ML.'],
    parts: ['BigQuery', 'BigQuery ML', 'Data Studio'],
    post: 'I launched a shipper portal in a study game about data engineering: 200 shippers, each seeing only their own parcels, live, with late flags from a model trained in SQL.',
  },
  cheapHint(p) {
    const tips: string[] = [];
    if (p.flags === 'custom') tips.push('A built-in BigQuery ML model flags parcels for a fraction of a custom model and its endpoint.');
    if (p.serve === 'biengine') tips.push('A materialized view keeps this one aggregate current for much less than a BI Engine reservation.');
    return tips.length ? tips.join(' ') : null;
  },
};

// ---------- Peaks ----------

const peaks: Record<string, Level['peak']> = {
  'analyze-1': {
    by: 'priya', title: 'Peak season',
    text: 'Peak season: portal loads triple to 90,000 a day. Each load still reads the small, current result in the materialized view, and the bill barely moves.',
    sim: serve('scans', 'Materialized view', 'kept ready', 'On-time panel', '90,000 loads', 'good', 'Three times the loads, same small reads.'),
  },
  'analyze-2': {
    by: 'theo', title: 'The curious shipper',
    text: 'A shipper\'s analyst runs SELECT * on parcels, hoping to see a rival\'s volumes. The query returns their own 40,000 rows and nothing else.',
    sim: sim([n('t', 'parcels', 'row policies', 'good'), n('a', 'Shipper\'s SQL', 'SELECT *'), n('s', 'Result', 'own rows only', 'good')], [e('t', 'a', 2, 'good'), e('a', 's', 2, 'good')], 'Rows returned: 40,000 of 9 million.'),
  },
  'analyze-3': {
    by: 'dana', title: 'Snow in the north',
    text: 'Snow closes two depots. The model flags 3,100 parcels as likely late before the trucks stall, and shippers warn their customers early.',
    sim: sim([n('t', 'parcels'), n('m', 'BigQuery ML', 'ML.PREDICT', 'good'), n('p', 'Portal', '3,100 flags', 'good')], [e('t', 'm', 3, 'good'), e('m', 'p', 3, 'good')], 'Flags out before the first late delivery.'),
  },
  'analyze-4': {
    by: 'theo', title: 'Kestrel tries an export',
    text: 'A Kestrel analyst tries to export the linked dataset to a bucket. Blocked: the listing does not allow export. Their dashboards keep running on live data.',
    sim: sim([n('o', 'kestrel_stats', 'listing'), n('k', 'Linked dataset', 'live', 'good'), n('x', 'Export', 'blocked', 'bad')], [e('o', 'k', 2, 'good'), e('k', 'x', 0, 'bad', 'denied')], 'Export blocked by the listing.'),
  },
};

const levels: Level[] = [
  { id: 'analyze-1', title: 'Same answer, all day', hook: 'Thirty thousand runs of the same query, every day. Tell me we are not paying for the same answer thirty thousand times.', hookBy: 'priya', symptom: 'One dashboard, a $2,000 daily bill', idea: matview, peak: peaks['analyze-1'] },
  { id: 'analyze-2', title: 'Only your own parcels', hook: 'Two hundred shippers are about to log in. Not one of them sees a single parcel that is not theirs.', hookBy: 'theo', symptom: 'Every shipper can see every parcel', idea: rowsec, peak: peaks['analyze-2'] },
  { id: 'analyze-3', title: 'Who will be late?', hook: 'I want shippers warned before a parcel is late, not after. We have two years of history. Use it.', hookBy: 'dana', symptom: 'Late parcels nobody saw coming', idea: bqml, peak: peaks['analyze-3'] },
  { id: 'analyze-4', title: 'Outside the walls', hook: 'Kestrel wants its numbers in its own project. Live is fine. Loose copies are not.', hookBy: 'theo', symptom: 'A customer asking for your data', idea: sharing, peak: peaks['analyze-4'] },
];

function analyzeCloud(done: string[], _launched: boolean): { title: string; sim: Sim }[] {
  const has = (id: string) => done.includes(id);
  const l1 = has('analyze-1'), l2 = has('analyze-2'), l3 = has('analyze-3'), l4 = has('analyze-4');
  const portal: Sim = {
    nodes: [
      n('t', 'parcels', 'scans every second'),
      n('mv', 'Materialized view', l1 ? (l2 ? 'speedup off: row policies' : 'on-time rate') : 'not built', l1 ? (l2 ? 'warn' : 'good') : undefined, !l1),
      n('rp', 'Row policies', l2 ? 'one per shipper' : 'not set', l2 ? 'good' : undefined, !l2),
      n('ml', 'BigQuery ML', l3 ? 'late flags' : 'not built', l3 ? 'good' : undefined, !l3),
      n('p', 'Shipper portal', l1 && l2 && l3 ? 'live, own rows' : 'not ready', l1 && l2 && l3 ? 'good' : undefined),
    ],
    edges: [
      e('t', 'mv', l1 ? 2 : 0, l1 ? 'good' : 'idle'),
      e('mv', 'rp', l1 && l2 ? 2 : 0, l1 && l2 ? 'warn' : 'idle'),
      e('rp', 'p', l2 ? 2 : 0, l2 ? 'good' : 'idle'),
      e('t', 'ml', l3 ? 2 : 0, l3 ? 'good' : 'idle'),
      e('ml', 'p', l3 ? 2 : 0, l3 ? 'good' : 'idle'),
    ],
    log: undefined,
  };
  const kestrel: Sim = {
    nodes: [
      n('o', 'kestrel_stats', 'Tycho project'),
      n('k', 'Kestrel Retail', l4 ? 'linked dataset, live' : 'waiting', l4 ? 'good' : undefined, !l4),
    ],
    edges: [e('o', 'k', l4 ? 2 : 0, l4 ? 'good' : 'idle', l4 ? 'no copy' : undefined)],
  };
  return [{ title: 'Tycho Freight, shipper portal', sim: portal }, { title: 'Kestrel Retail', sim: kestrel }];
}

// ---------- Change orders: one fact changes after the launch passes ----------

const laneOf = (v: Verdict) => (v.lane === 'empty' ? 'empty' : !v.job ? 'noflags' : !v.fast ? 'stale' : v.safe ? 'ok' : 'leak');
const changes: ChangeOrder[] = [
  { id: 'hourly', by: 'priya', text: 'Shippers say an on-time rate up to an hour old is fine.',
    checks: { dana: 'The on-time rate is never more than an hour old.' },
    judge(p, v) {
      if (p.serve !== 'scheduled') return v;
      const next = { ...v, fast: true, fastWhy: 'The hourly table is never more than an hour old, which is now enough.' };
      return { ...next, lane: laneOf(next) };
    } },
  { id: 'ownsql', by: 'theo', text: 'Shippers will now query the parcels table directly from their own tools. Priya raised the budget to $6,500 for it.',
    brief: [['Some shippers also query the data with their own SQL.', 'Shippers now query the parcels table directly from their own tools.']],
    budget: 6500,
    checks: { priya: 'Under $6,500 a month.', theo: 'No shipper can see another shipper\'s parcels, even querying the parcels table directly.' },
    judge(p, v) {
      if (p.access !== 'authview' || v.lane === 'empty') return v;
      const next = { ...v, safe: false, safeWhy: 'A view cannot filter a table that shippers query directly. To reach parcels they need read access on it, and then they see every row.' };
      return { ...next, lane: laneOf(next) };
    } },
];

export const analyze: Unit = {
  id: 'analyze',
  number: 4,
  title: 'Analyze',
  subtitle: 'putting it to use',
  course: 'Professional Data Engineer',
  levels,
  launch,
  changes,
  launchLine: 'Tycho Freight is opening a portal to its shippers. They want live numbers and warnings about late parcels. Theo wants nobody seeing anybody else\'s. I want the bill.',
  cloud: analyzeCloud,
};
