import type { ChangeOrder, Idea, Level, LaunchSpec, Picks, Sim, SimEdge, SimNode, Tone, Unit, Verdict } from '../engine/types';

// Unit 3 of the Professional Data Engineer course: keeping data.
// Every option is the right answer somewhere in this unit, and every claim names a row in facts.ts (F15 to F26).

const n = (id: string, label: string, meter?: string, tone?: Tone, dashed?: boolean): SimNode => ({ id, label, meter, tone, dashed });
const e = (from: string, to: string, flow = 2, tone?: Tone, label?: string): SimEdge => ({ from, to, flow, tone, label });
const sim = (nodes: SimNode[], edges: SimEdge[], log?: string): Sim => ({ nodes, edges, log });

/** A query reading a table: who asks, the table, what one run reads. */
const scan = (who: string, table: string, tableMeter: string, read: string, tone: Tone, log?: string, flow = 2): Sim =>
  sim([n('q', who, read, tone), n('t', table, tableMeter)], [e('t', 'q', flow, tone)], log);

// ---------- Level 1: partition by date ----------

const partition: Idea = {
  id: 'partition',
  idea: 'Partition a table by the date your queries filter on, and each query reads only the days it asks for.',
  runnerUp: 'Cluster by truck_id',
  facts: ['F15', 'F16', 'F18', 'F19'],
  part: 'pings, partitioned by ping date',
  attempt: {
    setup: 'Tycho Freight keeps every truck ping in one BigQuery table, pings: 2 years, 18 TB, about 25 GB a day. The morning report reads only yesterday, yet each run scans all 18 TB and costs about $100.',
    ask: 'Priya wants the morning report cheap. What do you change on pings?',
    before: scan('Morning report', 'pings', '18 TB, no partitions', 'reads 18 TB', 'bad', 'Bytes billed: 18 TB. About $100 a run.', 3),
    options: [
      { id: 'cluster', label: 'Cluster pings by truck_id',
        consequence: 'Each truck\'s rows now sit together. The report wants every truck for yesterday, so it still reads almost all 18 TB.',
        sim: scan('Morning report', 'pings', '18 TB, by truck', 'reads ~18 TB', 'bad', 'Sorted by truck. The filter is on date.', 3) },
      { id: 'partdate', label: 'Partition pings by ping date',
        consequence: 'The report\'s filter on yesterday now reads one partition: 25 GB, about 15 cents a run.',
        sim: scan('Morning report', 'pings', '730 daily partitions', 'reads 25 GB', 'good', 'Bytes billed: 25 GB. One day.', 1) },
      { id: 'leave', label: 'Leave it: days older than 90 days already cost half',
        consequence: 'pings has no partitions and gains rows every day, so it never goes 90 days unchanged and never reaches the long-term price. The report still reads all 18 TB.',
        sim: scan('Morning report', 'pings', 'changed daily, no discount', 'reads 18 TB', 'bad', 'Storage no cheaper. Every query just as costly.', 3) },
    ],
    correct: 'partdate',
    runnerUp: 'cluster',
    why: 'Partitioning splits the table by date, so a filter on that date skips every other day before the query starts. Clustering sorts rows by truck: it helps a filter on truck, not on date. A storage discount never makes a query read less.',
  },
  incidents: [
    { id: 'part-require', from: 'priya', report: 'An analyst ran SELECT * on pings with no date filter. One query, all 18 TB, about $100. I would like that to be the last time.',
      ask: 'What stops it happening again?',
      before: scan('Analyst query', 'pings', 'by ping date', 'read 18 TB', 'bad', 'No filter on ping date.', 3),
      options: [
        { id: 'requirefilter', label: 'Require a partition filter on pings', consequence: 'A query with no filter on ping date now fails before it runs, and costs nothing.', sim: scan('Analyst query', 'pings', 'filter required', 'rejected, $0', 'good', 'Cannot query pings without a filter on ping date.', 0) },
        { id: 'limit', label: 'Ask analysts to end with LIMIT 100', consequence: 'On a table that is not clustered, LIMIT trims what is shown, not what is read. Still 18 TB.', sim: scan('Analyst query', 'pings', 'by ping date', 'read 18 TB', 'bad', 'LIMIT 100. Bytes billed: 18 TB.', 3) },
        { id: 'cluster', label: 'Cluster pings by truck_id', consequence: 'A query with no filter at all still reads every block.', sim: scan('Analyst query', 'pings', 'by date and truck', 'read 18 TB', 'bad', 'No filter, no pruning.', 3) },
      ],
      correct: 'requirefilter', why: 'With a partition filter required, BigQuery rejects any query on the table that does not filter on the partition column.' },
    { id: 'part-small', from: 'ops', report: 'Tycho Market partitioned its orders table by day. Each day holds about 300 MB, and queries got slower, not faster.',
      ask: 'What layout fits a table this small?',
      before: scan('Order queries', 'orders', '3,000 tiny partitions', 'slower', 'warn'),
      options: [
        { id: 'parthour', label: 'Partition by the hour instead of by the day', consequence: 'Partitions get 24 times smaller and there are 24 times more of them. Worse.', sim: scan('Order queries', 'orders', '72,000 partitions', 'slower still', 'bad') },
        { id: 'partdate', label: 'Keep the daily partitions', consequence: 'Still thousands of 300 MB partitions, each one more piece to track.', sim: scan('Order queries', 'orders', '3,000 tiny partitions', 'slower', 'warn') },
        { id: 'cluster', label: 'No partitions, cluster by order date', consequence: 'Rows sort by date in larger blocks. Date filters still skip blocks, without thousands of tiny partitions.', sim: scan('Order queries', 'orders', 'clustered by date', 'faster', 'good') },
      ],
      correct: 'cluster', why: 'Google suggests clustering instead of partitioning when each partition would hold under about 10 GB.' },
    { id: 'part-limit', from: 'priya', report: 'A dashboard reads the last 7 days of pings and ends in LIMIT 100. pings has no partitions. Every refresh still reads 18 TB.',
      ask: 'What cuts what each refresh reads?',
      before: scan('Dashboard', 'pings', 'no partitions', 'reads 18 TB', 'bad', 'LIMIT 100. Bytes billed: 18 TB.', 3),
      options: [
        { id: 'limit', label: 'LIMIT 10 instead of 100', consequence: 'Ten rows shown, 18 TB read.', sim: scan('Dashboard', 'pings', 'no partitions', 'reads 18 TB', 'bad', 'LIMIT 10. Bytes billed: 18 TB.', 3) },
        { id: 'cluster', label: 'Cluster pings by truck_id', consequence: 'The dashboard filters on date, not truck, so each refresh still reads about 18 TB.', sim: scan('Dashboard', 'pings', 'by truck, no partitions', 'reads 18 TB', 'bad', undefined, 3) },
        { id: 'partdate', label: 'Partition pings by ping date', consequence: 'Each refresh reads 7 days: about 175 GB.', sim: scan('Dashboard', 'pings', 'by ping date', 'reads 175 GB', 'good', 'Bytes billed: 7 partitions.', 1) },
      ],
      correct: 'partdate', why: 'On a table that is not clustered, LIMIT trims what is shown, not what is read. A date filter on a table partitioned by that date reads only those days.' },
    { id: 'part-hourly', from: 'ops', report: 'Tycho Play wants 3 years of match events partitioned by hour. That comes to about 26,000 partitions.',
      ask: 'Which layout fits BigQuery\'s limit?',
      before: scan('Match reports', 'match events', '26,000 partitions?', 'not built', 'warn'),
      options: [
        { id: 'partdate', label: 'Partition by day', consequence: 'Three years is about 1,100 daily partitions, well under the 10,000 limit.', sim: scan('Match reports', 'match events', '1,100 partitions', 'reads its days', 'good') },
        { id: 'parthour', label: 'Partition by hour anyway', consequence: 'About 26,000 partitions. A table holds at most 10,000.', sim: scan('Match reports', 'match events', 'over the limit', 'fails', 'bad', undefined, 0) },
        { id: 'intrange', label: 'Integer ranges on match_id', consequence: 'Reports filter on time, not match id, so nothing is skipped.', sim: scan('Match reports', 'match events', 'by match_id', 'reads it all', 'bad') },
      ],
      correct: 'partdate', why: 'A table can have up to 10,000 partitions. Daily partitions cover over 27 years; hourly ones run out in about 14 months.' },
  ],
  clue: {
    scenario: 'Tycho Bank keeps 3 years of card payments in BigQuery, about [[size]]. Every morning the fraud report [[yesterday]] and [[sorts]]. The table [[nopart]]. The report returns [[rows]].',
    phrases: [
      { id: 'yesterday', text: 'reads only yesterday\'s payments', owner: 'priya', alt: 'job', why: 'A filter on one date can skip every other day, once the table is split by date.' },
      { id: 'nopart', text: 'has no partitions', owner: 'priya', why: 'With no partitions, every run reads all 3 years.' },
      { id: 'size', text: '40 GB a day', owner: 'job', why: 'Each day is big enough to be its own partition. Under about 10 GB a day, clustering would fit better.' },
      { id: 'sorts', text: 'sorts them by card number', owner: null, why: 'Sorting happens after the rows are read. Only a filter lets a layout skip data, and this filter is on date.' },
      { id: 'rows', text: 'about 2,000 rows', owner: null, why: 'BigQuery bills the bytes a query reads, not the rows it returns.' },
    ],
    verdict: 'Partition the payments table by payment date.',
  },
};

// ---------- Level 2: cluster inside the partitions ----------

const cluster: Idea = {
  id: 'cluster',
  idea: 'Clustering by the column you filter on lets a query skip blocks inside each partition.',
  runnerUp: 'Partition by truck_id instead of date',
  facts: ['F15', 'F17', 'F18'],
  part: 'pings, clustered by truck_id',
  attempt: {
    setup: 'pings is now partitioned by ping date. Support looks up one truck on one day, 3,000 times a day. Every lookup reads that whole day: 25 GB.',
    ask: 'How do you make each lookup read less, without hurting the morning report?',
    before: scan('Support lookup', 'pings', 'by ping date', 'reads 25 GB', 'warn', 'One truck wanted. One whole day read.', 2),
    options: [
      { id: 'intrange', label: 'Partition by truck_id ranges instead of date',
        consequence: 'Lookups read less, but a table has one partition column. The morning report loses its date filter and reads all 18 TB again.',
        sim: sim([n('s', 'Support lookup', 'reads less', 'good'), n('t', 'pings', 'by truck_id'), n('r', 'Morning report', 'reads 18 TB', 'bad')], [e('t', 's', 1, 'good'), e('t', 'r', 3, 'bad')], 'One partition column. Date lost it.') },
      { id: 'bigtable', label: 'Copy pings into Bigtable for support',
        consequence: 'Lookups are quick, but now you run and pay for a second database of 18 TB to answer a query BigQuery could answer cheaply.',
        sim: sim([n('s', 'Support lookup', 'fast', 'good'), n('t', 'pings', 'by ping date'), n('b', 'Bigtable copy', '18 TB more', 'bad')], [e('t', 'b', 3, 'warn', 'copy'), e('b', 's', 2, 'good')], 'Two copies of every ping.') },
      { id: 'cluster', label: 'Cluster pings by truck_id',
        consequence: 'Each day\'s rows now sort by truck. A lookup reads a few blocks of one day, not 25 GB. The morning report is unchanged.',
        sim: sim([n('s', 'Support lookup', 'reads a few blocks', 'good'), n('t', 'pings', 'by date, then truck'), n('r', 'Morning report', 'reads 25 GB', 'good')], [e('t', 's', 1, 'good'), e('t', 'r', 2, 'good')], 'Partitions skip days. Clusters skip blocks.') },
    ],
    correct: 'cluster',
    runnerUp: 'intrange',
    why: 'A table gets one partition column, and date already has the job. Clustering adds a second way to skip data inside each partition, on up to four columns.',
  },
  incidents: [
    { id: 'clust-dryrun', from: 'priya', report: 'The dry run said the support lookup would read 25 GB. The bill says 300 MB. I like the bill better, but I want to know which is right.',
      ask: 'Which number is right, and why?',
      before: scan('Support lookup', 'pings', 'by date, then truck', 'estimate 25 GB', 'warn', 'Dry run: 25 GB. Billed: 300 MB.'),
      options: [
        { id: 'ticket', label: 'The dry run: the bill is wrong, so open a ticket', consequence: 'No error. The bill counts what the query read.', sim: scan('Support lookup', 'pings', 'by date, then truck', 'billed 300 MB', 'warn') },
        { id: 'upper', label: 'The bill: on clustered tables, the estimate is a ceiling', consequence: 'Blocks are skipped while the query runs, so the dry run cannot count them. The bill can come in lower.', sim: scan('Support lookup', 'pings', 'by date, then truck', 'billed 300 MB', 'good', 'Estimate: at most 25 GB. Read: 300 MB.', 1) },
        { id: 'cache', label: 'The bill: the result came from the cache', consequence: 'A result served from the cache bills nothing at all, not 300 MB.', sim: scan('Support lookup', 'pings', 'by date, then truck', 'billed 300 MB', 'warn') },
      ],
      correct: 'upper', why: 'Partition pruning is known before a query runs. Block pruning on a clustered table happens while it runs, so the estimate is an upper bound.' },
    { id: 'clust-exact', from: 'priya', report: 'Tycho Play\'s finance team wants to know what a query costs before it runs. Every query filters on tournament_id, across about 3,000 tournaments.',
      ask: 'Which layout gives a firm estimate before the query runs?',
      before: scan('Finance query', 'match results', 'one table', 'estimate unknown', 'warn'),
      options: [
        { id: 'cluster', label: 'Cluster by tournament_id', consequence: 'Blocks are skipped at run time, so the dry run shows an upper bound, not the cost.', sim: scan('Finance query', 'match results', 'by tournament', 'estimate: upper bound', 'warn') },
        { id: 'intrange', label: 'Partition by tournament_id ranges', consequence: 'Each query\'s partitions are known before it runs, so the dry run gives a firm estimate.', sim: scan('Finance query', 'match results', '3,000 partitions', 'firm estimate', 'good') },
        { id: 'partdate', label: 'Partition by match date', consequence: 'Queries filter on tournament, not date, so nothing is skipped.', sim: scan('Finance query', 'match results', 'by match date', 'reads it all', 'bad') },
      ],
      correct: 'intrange', why: 'Partitioning prunes before the query runs, so the estimate is firm. Clustering prunes while it runs. An integer column can be partitioned by ranges.' },
    { id: 'clust-five', from: 'ops', report: 'Tycho Market tries to cluster orders by store, product, customer, weekday and channel. CREATE TABLE fails.',
      ask: 'What fixes it?',
      before: scan('Order queries', 'orders', 'not created', 'waiting', 'bad', 'Too many clustering columns.', 0),
      options: [
        { id: 'partchannel', label: 'Partition by channel, then cluster by the other four columns', consequence: 'Channel is text. Partitions take a date, a timestamp or an integer column.', sim: scan('Order queries', 'orders', 'not created', 'waiting', 'bad', 'Cannot partition on a string.', 0) },
        { id: 'twotables', label: 'Split orders into two tables, clustered differently', consequence: 'Every order is now written twice, and every query has to pick a table.', sim: scan('Order queries', 'orders x2', 'two copies', 'pick one', 'warn') },
        { id: 'cluster', label: 'Cluster by the four most filtered columns, most used first', consequence: 'The table is created. Up to four clustering columns are allowed, and the first one sorts first.', sim: scan('Order queries', 'orders', 'clustered on 4', 'skips blocks', 'good') },
      ],
      correct: 'cluster', why: 'A table takes up to four clustering columns. Order matters: put the column queries filter on most first.' },
  ],
  clue: {
    scenario: 'Tycho Bank\'s payments table is [[bydate]] and [[size]]. Card numbers [[integers]]. Fraud analysts [[onecard]], thousands of times a day, and their project [[ondemand]].',
    phrases: [
      { id: 'bydate', text: 'already partitioned by payment date', owner: 'job', why: 'Date holds the one partition column. Any more skipping has to happen inside each day.' },
      { id: 'onecard', text: 'look up one card number on one day', owner: 'priya', alt: 'dana', why: 'Clustering on card number lets BigQuery skip blocks inside each day.' },
      { id: 'size', text: 'gains 40 GB a day', owner: null, why: 'Size says partitioning was worth it. That is already done.' },
      { id: 'integers', text: 'are stored as integers', owner: null, why: 'An integer column can be partitioned by ranges, but a table gets one partition column, and date already has it.' },
      { id: 'ondemand', text: 'pays on-demand prices', owner: null, why: 'Clustering cuts what each lookup reads under any pricing. On-demand only makes the saving show on the bill.' },
    ],
    verdict: 'Keep the date partitions and cluster by card number.',
  },
};

// ---------- Level 3: the right database ----------

const lookups: Idea = {
  id: 'lookups',
  idea: 'Match the database to the access pattern: one key in, one row out, at huge volume in milliseconds, is Bigtable.',
  runnerUp: 'Spanner',
  facts: ['F21', 'F22', 'F23', 'F24', 'F72', 'F83', 'F84', 'F85', 'F86', 'F87', 'F64'],
  part: 'parcel lookups on Bigtable, keyed by parcel id',
  attempt: {
    key: 'lookups-c',
    setup: 'Tycho Freight now tracks parcels. Scanners write 40 million scans an hour. The "where is my parcel" page reads one parcel\'s latest scan, up to 30,000 times a second, and must answer in under 10 ms.',
    ask: 'Where do the latest scans live?',
    before: sim([n('sc', 'Scanners', '40M scans an hour'), n('db', 'Latest scans', 'not built', undefined, true), n('pg', 'Parcel page', 'no answers', 'bad')], [e('sc', 'db', 0, 'idle'), e('db', 'pg', 0, 'idle')]),
    options: [
      { id: 'bigquery', label: 'BigQuery, the scans history table',
        consequence: 'Every check runs as a query job. BigQuery is built to scan a lot of data, not to return one row in 10 ms.',
        sim: sim([n('sc', 'Scanners', '40M scans an hour'), n('db', 'BigQuery', 'a query per check'), n('pg', 'Parcel page', 'far over 10 ms', 'bad')], [e('sc', 'db', 3), e('db', 'pg', 1, 'bad')]) },
      { id: 'spanner', label: 'Spanner',
        consequence: 'Checks are fast and it scales out. You pay for relational tables, joins and transactions that this page never uses.',
        sim: sim([n('sc', 'Scanners', '40M scans an hour'), n('db', 'Spanner', 'relational, unused', 'warn'), n('pg', 'Parcel page', 'under 10 ms', 'good')], [e('sc', 'db', 3), e('db', 'pg', 3, 'good')]) },
      { id: 'cloudsql', label: 'Cloud SQL for PostgreSQL',
        consequence: 'One primary takes every write and grows only by getting a bigger machine. At 40 million scans an hour it is near its limit.',
        sim: sim([n('sc', 'Scanners', '40M scans an hour'), n('db', 'Cloud SQL', 'one primary, near limit', 'bad'), n('pg', 'Parcel page', 'at risk at peak', 'warn')], [e('sc', 'db', 3, 'bad'), e('db', 'pg', 2, 'warn')]) },
      { id: 'bigtable', label: 'Bigtable, row key starting with the parcel id',
        consequence: 'Each check reads the newest row under that parcel id in a few milliseconds. Adding nodes adds capacity for reads and writes.',
        sim: sim([n('sc', 'Scanners', '40M scans an hour'), n('db', 'Bigtable', 'key: parcel id', 'good'), n('pg', 'Parcel page', 'under 10 ms', 'good')], [e('sc', 'db', 3, 'good'), e('db', 'pg', 3, 'good')]) },
    ],
    correct: 'bigtable',
    runnerUp: 'spanner',
    why: 'One key in, one row out, at huge volume, is Bigtable\'s job. Spanner would also answer in time, but it is for relational data that needs transactions; here nothing joins and nothing moves between accounts.',
  },
  incidents: [
    { id: 'store-bank', from: 'theo', report: 'Tycho Bank moves money between Toronto and Frankfurt, and both cities take transfers. A regional outage must not stop them. A transfer on one side only is a headline.',
      ask: 'Which database holds the accounts?',
      before: sim([n('to', 'Toronto'), n('db', 'Accounts', 'not chosen', undefined, true), n('fr', 'Frankfurt')], [e('to', 'db', 0, 'idle'), e('fr', 'db', 0, 'idle')]),
      options: [
        { id: 'bigtable', label: 'Bigtable', consequence: 'Bigtable changes one row at a time as a unit. A transfer touches two accounts, so it can half happen.', sim: sim([n('to', 'Toronto'), n('db', 'Bigtable', 'one row at a time', 'bad'), n('fr', 'Frankfurt')], [e('to', 'db', 2, 'bad'), e('fr', 'db', 2, 'bad')]) },
        { id: 'spanner', label: 'Spanner, multi-region', consequence: 'Both sides of a transfer commit together, and every region reads the same balance.', sim: sim([n('to', 'Toronto'), n('db', 'Spanner', 'one transaction', 'good'), n('fr', 'Frankfurt')], [e('to', 'db', 2, 'good'), e('fr', 'db', 2, 'good')]) },
        { id: 'cloudsql', label: 'Cloud SQL with a replica in Frankfurt', consequence: 'Writes go to one primary in one region, and the replica only serves reads. A regional outage stops transfers until someone promotes the replica.', sim: sim([n('to', 'Toronto'), n('db', 'Cloud SQL', 'one primary', 'warn'), n('fr', 'Frankfurt', 'read only', 'warn')], [e('to', 'db', 2), e('db', 'fr', 1, 'warn')]) },
      ],
      correct: 'spanner', why: 'Relational data, transactions and strong consistency across regions all point one way. Spanner.' },
    { id: 'store-catalog', from: 'ops', report: 'Tycho Market\'s catalog app runs on PostgreSQL in one region: 50,000 products, with joins between products and prices.',
      ask: 'Where should it run on Google Cloud?',
      before: sim([n('app', 'Catalog app', 'PostgreSQL'), n('db', 'Catalog database', 'moving', undefined, true)], [e('app', 'db', 0, 'idle')]),
      options: [
        { id: 'cloudsql', label: 'Cloud SQL for PostgreSQL', consequence: 'Managed PostgreSQL. The app moves with its joins as they are.', sim: sim([n('app', 'Catalog app', 'unchanged', 'good'), n('db', 'Cloud SQL', 'PostgreSQL', 'good')], [e('app', 'db', 2, 'good')]) },
        { id: 'bigtable', label: 'Bigtable', consequence: 'No joins and no relational tables. The app would need a rewrite.', sim: sim([n('app', 'Catalog app', 'rewrite needed', 'bad'), n('db', 'Bigtable', 'no joins', 'bad')], [e('app', 'db', 0, 'bad')]) },
        { id: 'spanner', label: 'Spanner, one regional instance', consequence: 'It would work after a migration, at a price built for scale and regions the catalog does not need.', sim: sim([n('app', 'Catalog app'), n('db', 'Spanner', 'more than needed', 'warn')], [e('app', 'db', 2, 'warn')]) },
      ],
      correct: 'cloudsql', why: 'A regular relational app in one region fits Cloud SQL: MySQL, PostgreSQL or SQL Server, managed.' },
    { id: 'store-sums', from: 'priya', report: 'Finance wants revenue per region per month for the last two years. That is a sum across 18 TB of orders.',
      ask: 'Where does that query run?',
      before: sim([n('fin', 'Finance'), n('db', '18 TB of orders', 'where?', undefined, true)], [e('db', 'fin', 0, 'idle')]),
      options: [
        { id: 'bigquery', label: 'BigQuery', consequence: 'BigQuery scans and sums terabytes by column. The answer is back in seconds to minutes.', sim: sim([n('fin', 'Finance', 'answer', 'good'), n('db', 'BigQuery', '18 TB', 'good')], [e('db', 'fin', 3, 'good')]) },
        { id: 'bigtable', label: 'Bigtable', consequence: 'Bigtable reads by row key. Summing everything means reading every row, with no joins to help.', sim: sim([n('fin', 'Finance', 'waiting', 'bad'), n('db', 'Bigtable', 'every row', 'bad')], [e('db', 'fin', 1, 'bad')]) },
        { id: 'cloudsql', label: 'Cloud SQL', consequence: 'One machine scanning 18 TB. Finance waits for hours.', sim: sim([n('fin', 'Finance', 'waiting', 'bad'), n('db', 'Cloud SQL', 'one machine', 'bad')], [e('db', 'fin', 1, 'bad')]) },
      ],
      correct: 'bigquery', why: 'Big sums over years of data are analytics, and analytics is BigQuery\'s job.' },
    { id: 'store-rowkey', from: 'dana', report: 'Parcel checks on Bigtable crawl at 9:00. One node sits at 100% while the rest do nothing. The row key starts with the scan time.',
      ask: 'What fixes it?',
      before: sim([n('sc', 'Scanners', 'peak'), n('n1', 'Node 1', '100%', 'bad'), n('n2', 'Nodes 2 to 6', 'idle', 'idle')], [e('sc', 'n1', 4, 'bad'), e('sc', 'n2', 0, 'idle')]),
      options: [
        { id: 'nodes', label: 'Add six more nodes', consequence: 'New scans still sort to the end of the key range, so they still land on one node.', sim: sim([n('sc', 'Scanners', 'peak'), n('n1', 'Node 1', '100%', 'bad'), n('n2', 'Nodes 2 to 12', 'idle', 'idle')], [e('sc', 'n1', 4, 'bad'), e('sc', 'n2', 0, 'idle')]) },
        { id: 'keyid', label: 'Start the row key with the parcel id', consequence: 'Writes spread across the key range, so every node takes a share.', sim: sim([n('sc', 'Scanners', 'peak'), n('n1', 'Node 1', '20%', 'good'), n('n2', 'Nodes 2 to 6', '20% each', 'good')], [e('sc', 'n1', 2, 'good'), e('sc', 'n2', 3, 'good')]) },
        { id: 'bigquery', label: 'Serve the checks from BigQuery', consequence: 'No hot node, and no answer in 10 ms either.', sim: sim([n('sc', 'Scanners', 'peak'), n('n1', 'BigQuery', 'a query per check', 'bad'), n('n2', 'Parcel page', 'slow', 'bad')], [e('sc', 'n1', 3), e('n1', 'n2', 1, 'bad')]) },
      ],
      correct: 'keyid', why: 'Bigtable stores rows sorted by key. A key that starts with time sends every new write to the same place. Put an id first.' },
    { id: 'look-spanner', from: 'dana', report: 'Our new Spanner orders table uses an order ID that counts up by one. At peak, every insert queues on one server, and checkout waits.',
      ask: 'What fixes the key?',
      before: sim([n('w', 'Inserts', 'peak'), n('t', 'Spanner orders', 'one hot split', 'bad')], [e('w', 't', 3, 'bad')]),
      options: [
        { id: 'nodes', label: 'Add nodes', consequence: 'New rows still land at the end of the key range, on one split.', sim: sim([n('w', 'Inserts', 'peak'), n('t', 'Spanner orders', 'still one hot split', 'bad')], [e('w', 't', 3, 'bad')]) },
        { id: 'timefirst', label: 'Start the key with the timestamp', consequence: 'Time counts up too. Same hotspot.', sim: sim([n('w', 'Inserts', 'peak'), n('t', 'Spanner orders', 'one hot split', 'bad')], [e('w', 't', 3, 'bad')]) },
        { id: 'uuid', label: 'A UUID version 4 as the key', consequence: 'Keys spread across the key range, so inserts spread across servers.', sim: sim([n('w', 'Inserts', 'peak'), n('t', 'Spanner orders', 'writes spread', 'good')], [e('w', 't', 3, 'good')]) },
      ],
      correct: 'uuid', why: 'Spanner splits rows by key range. A key that only ever grows sends every insert to the last split. Google suggests UUID version 4 or a bit-reversed sequence.' },
    { id: 'look-firestore', from: 'dana', report: 'Tycho Play\'s mobile game saves each player\'s progress. Players keep playing on trains with no signal, and saves must catch up when the phone reconnects. No servers to run.',
      ask: 'Where do the saves live?',
      before: sim([n('ph', 'Phones', 'offline on trains', 'warn'), n('db', 'Saves', 'not chosen', undefined, true)], [e('ph', 'db', 0, 'idle')]),
      options: [
        { id: 'bigtable', label: 'Bigtable, keyed by player id', consequence: 'Fast once a phone is online. Nothing keeps a copy on the phone, so offline saves wait on sync code you write and run.', sim: sim([n('ph', 'Phones', 'saves stuck offline', 'bad'), n('db', 'Bigtable', 'online only', 'warn')], [e('ph', 'db', 0, 'bad')]) },
        { id: 'firestore', label: 'Firestore', consequence: 'The phone keeps a copy of the save and plays on offline. Changes sync to Firestore when the signal returns, with no servers to size.', sim: sim([n('ph', 'Phones', 'playing offline', 'good'), n('db', 'Firestore', 'syncs on reconnect', 'good')], [e('ph', 'db', 2, 'good')]) },
        { id: 'memorystore', label: 'Memorystore, for speed', consequence: 'Fast, but a phone with no signal cannot reach it either, and nothing syncs the saves later.', sim: sim([n('ph', 'Phones', 'saves lost offline', 'bad'), n('db', 'Memorystore', 'unreachable', 'bad')], [e('ph', 'db', 0, 'bad')]) },
      ],
      correct: 'firestore', why: 'Firestore is a document database with no servers to provision, and its Android, Apple and web libraries keep working offline, then sync. Bigtable serves huge volumes to your own servers; phone sync would be yours to build.' },
    { id: 'look-memorystore', from: 'ops', report: 'Tycho Play\'s live leaderboard ranks 2 million players by score. Every new score changes it, and every lobby screen reads the top 100 in under a millisecond.',
      ask: 'What holds the leaderboard?',
      before: sim([n('g', 'Matches', 'new scores'), n('db', 'Leaderboard', 'not built', undefined, true), n('l', 'Lobby screens', 'top 100?', 'warn')], [e('g', 'db', 0, 'idle'), e('db', 'l', 0, 'idle')]),
      options: [
        { id: 'bigtable', label: 'Bigtable, player id first in the row key', consequence: 'Rows sort by player id, not by score. Finding the top 100 means reading all 2 million rows.', sim: sim([n('g', 'Matches', 'new scores'), n('db', 'Bigtable', 'sorted by player', 'bad'), n('l', 'Lobby screens', 'slow', 'bad')], [e('g', 'db', 2), e('db', 'l', 1, 'bad')]) },
        { id: 'memorystore', label: 'Memorystore, a sorted set of scores', consequence: 'Scores stay in memory, ranked as they change. The top 100 comes back in under a millisecond.', sim: sim([n('g', 'Matches', 'new scores'), n('db', 'Memorystore', 'ranked in memory', 'good'), n('l', 'Lobby screens', 'under 1 ms', 'good')], [e('g', 'db', 2, 'good'), e('db', 'l', 3, 'good')]) },
        { id: 'bigquery', label: 'BigQuery, ORDER BY score LIMIT 100', consequence: 'Every lobby screen starts a query job. Right answers, in seconds, not under a millisecond.', sim: sim([n('g', 'Matches', 'new scores'), n('db', 'BigQuery', 'a query per screen', 'bad'), n('l', 'Lobby screens', 'seconds', 'bad')], [e('g', 'db', 2), e('db', 'l', 1, 'bad')]) },
      ],
      correct: 'memorystore', why: 'A ranked list read all the time in under a millisecond belongs in memory. Memorystore keeps it there and sorted sets rank it. Bigtable sorts only by row key.' },
    { id: 'look-alloydb', from: 'priya', report: 'Store managers want live sales reports straight from Tycho Market\'s PostgreSQL orders database. Those big scans slow checkout. They want no second system to run or keep in step.',
      ask: 'Where should the orders live?',
      before: sim([n('app', 'Checkout', 'slowed', 'warn'), n('db', 'PostgreSQL orders', 'scans and sales', 'warn'), n('r', 'Sales reports', 'slow', 'warn')], [e('app', 'db', 2, 'warn'), e('db', 'r', 1, 'warn')]),
      options: [
        { id: 'cloudsql', label: 'A bigger Cloud SQL machine', consequence: 'Checkout and the big scans still share one database built for transactions. The reports still slow checkout, now at a higher price.', sim: sim([n('app', 'Checkout', 'still slowed', 'bad'), n('db', 'Cloud SQL', 'bigger, same fight', 'warn'), n('r', 'Sales reports', 'slow', 'warn')], [e('app', 'db', 2, 'bad'), e('db', 'r', 1, 'warn')]) },
        { id: 'alloydb', label: 'AlloyDB for PostgreSQL, columnar engine on', consequence: 'The app moves as it is. The columnar engine answers the reports from memory on live orders, without slowing checkout.', sim: sim([n('app', 'Checkout', 'fast', 'good'), n('db', 'AlloyDB', 'columnar engine', 'good'), n('r', 'Sales reports', 'live, fast', 'good')], [e('app', 'db', 2, 'good'), e('db', 'r', 2, 'good')]) },
        { id: 'datastream', label: 'Datastream into BigQuery, reports run there', consequence: 'Fast reports, on a second copy fed by a second service. That is the system they did not want.', sim: sim([n('app', 'Checkout', 'fast', 'good'), n('db', 'Datastream to BigQuery', 'a second system', 'warn'), n('r', 'Sales reports', 'fast', 'good')], [e('app', 'db', 2), e('db', 'r', 2, 'warn')]) },
      ],
      correct: 'alloydb', why: 'AlloyDB is PostgreSQL-compatible, and its columnar engine runs analytics on live transactional data. Datastream into BigQuery fits when a second system is welcome.' },
    { id: 'look-acid', from: 'dana', report: 'Launch day for Tycho Play\'s shop: 50,000 purchases a second worldwide. Each takes coins from a wallet row and adds an item row. Both happen, or neither does.',
      ask: 'Which database keeps the shop honest?',
      before: sim([n('p', 'Purchases', '50,000 a second'), n('db', 'Wallets and items', 'not chosen', undefined, true)], [e('p', 'db', 0, 'idle')]),
      options: [
        { id: 'cloudsql', label: 'Cloud SQL for MySQL, one large primary', consequence: 'One primary takes every write and grows only by a bigger machine. Launch day traffic queues behind it.', sim: sim([n('p', 'Purchases', '50,000 a second'), n('db', 'Cloud SQL', 'one primary, queued', 'bad')], [e('p', 'db', 3, 'bad')]) },
        { id: 'bigtable', label: 'Bigtable, wallets and items as rows', consequence: 'Each row changes as a unit, but a purchase touches two. A crash between them leaves coins gone and no item.', sim: sim([n('p', 'Purchases', '50,000 a second'), n('db', 'Bigtable', 'coins gone, no item', 'bad')], [e('p', 'db', 3, 'bad')]) },
        { id: 'spanner', label: 'Spanner, wallets and items as tables', consequence: 'Both rows commit in one ACID transaction, even on different servers, and Spanner scales out for launch day.', sim: sim([n('p', 'Purchases', '50,000 a second'), n('db', 'Spanner', 'one transaction each', 'good')], [e('p', 'db', 3, 'good')]) },
      ],
      correct: 'spanner', why: 'ACID means all or nothing: the coins leave only if the item arrives. Bigtable is atomic for one row only. Spanner keeps ACID across rows and servers, and scales out.' },
  ],
  clue: {
    scenario: 'Tycho Play shows each player\'s latest score [[fast]] on their profile, to players [[countries]]. Scores arrive [[rate]]. [[nojoin]]. Season totals [[nightly]].',
    phrases: [
      { id: 'fast', text: 'in under 10 ms', owner: 'dana', why: 'Single-digit milliseconds rules out BigQuery.' },
      { id: 'rate', text: '200,000 a second', owner: 'job', why: 'Writes this fast need a store that scales out, not one primary.' },
      { id: 'nojoin', text: 'Nothing is ever joined', owner: 'job', alt: 'priya', why: 'No relational queries, so Spanner\'s strengths would go unused.' },
      { id: 'countries', text: 'in 40 countries', owner: null, why: 'Bigtable can replicate across regions too. Reach alone is no reason to pay for Spanner\'s transactions.' },
      { id: 'nightly', text: 'are summed in BigQuery each night', owner: null, why: 'That nightly sum is a separate analytics job. The profile still needs one row back in milliseconds.' },
    ],
    verdict: 'Bigtable, with the player id first in the row key.',
  },
};

// ---------- Level 4: keep it as long as the policy says ----------

const lifecycle: Idea = {
  id: 'lifecycle',
  idea: 'Set partition expiration to the retention policy: BigQuery deletes each day when it reaches that age, with no job to run.',
  runnerUp: 'Export old days to Coldline',
  facts: ['F19', 'F20', 'F25', 'F26', 'F77'],
  part: '730 day partition expiration on pings',
  attempt: {
    key: 'lifecycle-d',
    setup: 'Theo\'s policy: keep pings exactly 2 years, then delete them. pings is partitioned by day, and its oldest days are now 26 months old. The quarterly report reads the last 12 months.',
    ask: 'What do you set on pings?',
    before: sim([n('t', 'pings', 'oldest: 26 months', 'warn'), n('r', 'Quarterly report', 'last 12 months'), n('o', 'Days past 2 years', 'still here', 'bad')], [e('t', 'r', 2), e('t', 'o', 1, 'bad')], 'Policy: 2 years. Oldest day: 26 months.'),
    options: [
      { id: 'coldline', label: 'Move days older than 90 days to Coldline files',
        consequence: 'Storage gets cheaper, but the quarterly report now reads files from Coldline and pays to retrieve them. And nothing deletes them at 2 years.',
        sim: sim([n('t', 'pings', 'last 90 days'), n('r', 'Quarterly report', 'reads files', 'warn'), n('o', 'Coldline files', 'never deleted', 'bad')], [e('t', 'r', 1, 'warn'), e('o', 'r', 1, 'warn', 'retrieval'), e('t', 'o', 1)]) },
      { id: 'expire', label: 'Partition expiration of 730 days',
        consequence: 'Each day is deleted when it turns 2 years old. The last 12 months stay in place, and days unchanged for 90 days are billed at the long-term storage price.',
        sim: sim([n('t', 'pings', 'exactly 2 years', 'good'), n('r', 'Quarterly report', 'last 12 months', 'good'), n('o', 'Days past 2 years', 'deleted', 'good')], [e('t', 'r', 2, 'good'), e('t', 'o', 0, 'idle')], 'Oldest day: 730 days.') },
      { id: 'tableexp', label: 'Set pings to expire in 730 days',
        consequence: 'In 2 years the whole table is deleted, today\'s pings included. Table expiration beats partition expiration.',
        sim: sim([n('t', 'pings', 'whole table expires', 'bad'), n('r', 'Quarterly report', 'loses it all', 'bad'), n('o', 'Days past 2 years', 'still here', 'bad')], [e('t', 'r', 2, 'bad'), e('t', 'o', 1, 'bad')]) },
      { id: 'leave', label: 'Leave it: old days already cost half',
        consequence: 'Long-term storage pricing makes old days cheaper to keep. It never deletes them, so 26-month-old pings break Theo\'s policy.',
        sim: sim([n('t', 'pings', 'long-term storage'), n('r', 'Quarterly report', 'last 12 months', 'good'), n('o', 'Days past 2 years', 'kept forever', 'bad')], [e('t', 'r', 2, 'good'), e('t', 'o', 1, 'bad')]) },
    ],
    correct: 'expire',
    runnerUp: 'coldline',
    why: 'Partition expiration deletes each day as it reaches the age you set, and keeps the rest queryable. Table expiration deletes the whole table. The long-term storage price is automatic and deletes nothing.',
  },
  incidents: [
    { id: 'life-update', from: 'priya', report: 'The storage bill on pings doubled this month. The only change is a new monthly job that runs UPDATE across every partition to fix one column.',
      ask: 'Why did the bill double?',
      before: sim([n('job', 'Monthly UPDATE', 'all partitions'), n('t', 'pings', '2x storage', 'bad')], [e('job', 't', 3, 'bad')]),
      options: [
        { id: 'growth', label: 'A month of new pings added to the table', consequence: 'A month adds about 750 GB to 18 TB: around 4%, not double.', sim: sim([n('job', 'New pings', '+750 GB'), n('t', 'pings', '+4%')], [e('job', 't', 2)]) },
        { id: 'reset', label: 'The UPDATE reset every partition to the active rate', consequence: 'A partition changed in the last 90 days is billed as active again, at about twice the long-term storage price. Limit the job to recent days.', sim: sim([n('job', 'Monthly UPDATE', 'recent days only', 'good'), n('t', 'pings', 'old days: long-term', 'good')], [e('job', 't', 1, 'good')]) },
        { id: 'expire', label: 'Partition expiration stopped deleting old partitions', consequence: 'Expiration only deletes old days. It does not change the rate of the rest.', sim: sim([n('job', 'Monthly UPDATE', 'all partitions'), n('t', 'pings', '2x storage', 'bad')], [e('job', 't', 3, 'bad')]) },
      ],
      correct: 'reset', why: 'Long-term storage pricing applies to a partition left unchanged for 90 days in a row. Changing it starts the 90 days again.' },
    { id: 'life-archive', from: 'theo', report: 'Tycho Bank must keep database backups for 7 years. Someone reads them only if an auditor asks. Maybe once in those 7 years.',
      ask: 'Which storage class?',
      before: sim([n('b', 'Backups', '7 years'), n('g', 'Cloud Storage', 'class?', undefined, true)], [e('b', 'g', 2)]),
      options: [
        { id: 'nearline', label: 'Nearline', consequence: 'Built for data read about once a month. Storage costs several times more than needed.', sim: sim([n('b', 'Backups', '7 years'), n('g', 'Nearline', 'paying for access', 'warn')], [e('b', 'g', 2, 'warn')]) },
        { id: 'coldline', label: 'Coldline', consequence: 'Built for about once a quarter. Cheaper than Nearline, still dearer than needed.', sim: sim([n('b', 'Backups', '7 years'), n('g', 'Coldline', 'more than needed', 'warn')], [e('b', 'g', 2, 'warn')]) },
        { id: 'archive', label: 'Archive', consequence: 'The cheapest class to keep data in. Its 365 day minimum never bites a 7 year backup, and the rare read still takes milliseconds.', sim: sim([n('b', 'Backups', '7 years'), n('g', 'Archive', 'cheapest', 'good')], [e('b', 'g', 2, 'good')]) },
      ],
      correct: 'archive', why: 'Archive is for data read less than once a year. It costs least to keep, and reads are still immediate, just dearer.' },
    { id: 'life-nearline', from: 'priya', report: 'Raw truck files sit in Coldline, and a lifecycle rule deletes them at 30 days, as Theo requires. Every one of those files pays me an early deletion fee.',
      ask: 'What fixes the fee?',
      before: sim([n('f', 'Raw files', 'deleted at 30 days'), n('g', 'Coldline', 'early deletion fee', 'bad')], [e('f', 'g', 2, 'bad')]),
      options: [
        { id: 'keep90', label: 'Keep the files 90 days instead', consequence: 'No fee, and Theo\'s 30 day rule is broken.', sim: sim([n('f', 'Raw files', 'kept 90 days', 'bad'), n('g', 'Coldline', 'no fee')], [e('f', 'g', 2, 'bad')]) },
        { id: 'archive', label: 'Store them in Archive', consequence: 'Archive\'s minimum is 365 days. The fee gets bigger.', sim: sim([n('f', 'Raw files', 'deleted at 30 days'), n('g', 'Archive', 'bigger fee', 'bad')], [e('f', 'g', 2, 'bad')]) },
        { id: 'nearline', label: 'Store them in Nearline', consequence: 'Nearline\'s minimum is 30 days. Files deleted at 30 days pay no early fee.', sim: sim([n('f', 'Raw files', 'deleted at 30 days', 'good'), n('g', 'Nearline', 'no fee', 'good')], [e('f', 'g', 2, 'good')]) },
      ],
      correct: 'nearline', why: 'Each class has a minimum: Nearline 30 days, Coldline 90, Archive 365. Deleting sooner pays as if kept the minimum.' },
    { id: 'life-scratch', from: 'ops', report: 'Analysts create scratch tables in the sandbox dataset and forget them. Some are two years old.',
      ask: 'What stops it happening again?',
      before: sim([n('a', 'Analysts'), n('d', 'sandbox', '300 old tables', 'warn')], [e('a', 'd', 2)]),
      options: [
        { id: 'tableexp', label: 'A default table expiration of 7 days on sandbox', consequence: 'Every new table in sandbox deletes itself after 7 days. The 300 old ones need one cleanup.', sim: sim([n('a', 'Analysts'), n('d', 'sandbox', 'tables last 7 days', 'good')], [e('a', 'd', 2, 'good')]) },
        { id: 'expire', label: 'Partition expiration on sandbox', consequence: 'Scratch tables have no partitions, so nothing expires.', sim: sim([n('a', 'Analysts'), n('d', 'sandbox', 'nothing expires', 'bad')], [e('a', 'd', 2, 'bad')]) },
        { id: 'lifecycle', label: 'An Object Lifecycle rule that deletes after 7 days', consequence: 'Lifecycle rules act on Cloud Storage objects. sandbox is a BigQuery dataset, so nothing is deleted.', sim: sim([n('a', 'Analysts'), n('d', 'sandbox', 'kept forever', 'bad')], [e('a', 'd', 2, 'bad')]) },
      ],
      correct: 'tableexp', why: 'A dataset\'s default table expiration applies to every table created in it after it is set.' },
    { id: 'life-leave', from: 'priya', report: 'Our 2 year archive table in BigQuery should cost less. Nobody has touched it since it was loaded, and it has no retention rule.',
      ask: 'What does it take?',
      before: sim([n('t', 'pings archive', 'unchanged since load'), n('p', 'Storage bill', '?')], [e('t', 'p', 1)]),
      options: [
        { id: 'tableexp', label: 'Set the table to expire', consequence: 'The table is deleted. Priya wanted it cheaper, not gone.', sim: sim([n('t', 'pings archive', 'deleted', 'bad'), n('p', 'Storage bill', '$0, no data', 'bad')], [e('t', 'p', 0, 'bad')]) },
        { id: 'coldline', label: 'Export it to Coldline in Cloud Storage and drop it', consequence: 'Cheaper per GB, but every query now goes through files and pays to retrieve them.', sim: sim([n('t', 'Coldline files', 'retrieval fees', 'warn'), n('p', 'Storage bill', 'lower', 'warn')], [e('t', 'p', 1, 'warn')]) },
        { id: 'leave', label: 'Nothing: it is already long-term storage', consequence: 'After 90 days unchanged, storage drops to about half on its own. Queries are just as fast.', sim: sim([n('t', 'pings archive', 'long-term storage price', 'good'), n('p', 'Storage bill', 'about half', 'good')], [e('t', 'p', 1, 'good')]) },
      ],
      correct: 'leave', why: 'Long-term storage needs no setting: a table or partition unchanged for 90 days is billed at about half, with the same speed.' },
    { id: 'life-coldline', from: 'theo', report: 'We keep monthly CSV exports 3 years for audits. The auditors pull a few of them each quarter.',
      ask: 'Which storage class?',
      before: sim([n('f', 'CSV exports', '3 years'), n('g', 'Cloud Storage', 'class?', undefined, true)], [e('f', 'g', 2)]),
      options: [
        { id: 'archive', label: 'Archive', consequence: 'Cheapest to keep, but each quarterly read pays the highest retrieval fee.', sim: sim([n('f', 'CSV exports'), n('g', 'Archive', 'costly reads', 'warn')], [e('f', 'g', 2, 'warn')]) },
        { id: 'nearline', label: 'Nearline', consequence: 'Built for monthly reads. Storage costs more than the audits need.', sim: sim([n('f', 'CSV exports'), n('g', 'Nearline', 'more than needed', 'warn')], [e('f', 'g', 2, 'warn')]) },
        { id: 'coldline', label: 'Coldline', consequence: 'Built for data read about once a quarter. Its 90 day minimum is no problem for 3 years.', sim: sim([n('f', 'CSV exports'), n('g', 'Coldline', 'fits', 'good')], [e('f', 'g', 2, 'good')]) },
      ],
      correct: 'coldline', why: 'Read about once a quarter is Coldline. Less than once a year is Archive. About once a month is Nearline.' },
    { id: 'life-lock', from: 'theo', report: 'Regulators want Tycho Bank\'s trade records in Cloud Storage kept 7 years. Nobody deletes or replaces one early. Not an admin. Not me.',
      ask: 'What enforces it?',
      before: sim([n('b', 'trade-records bucket', 'no rule'), n('a', 'Admins', 'can delete', 'bad')], [e('a', 'b', 1, 'bad')]),
      options: [
        { id: 'lock', label: 'A 7 year retention policy on the bucket, then lock it', consequence: 'Objects cannot be deleted or replaced before they are 7 years old. Once locked, the policy cannot be removed or shortened, even by an admin.', sim: sim([n('b', 'trade-records bucket', 'locked, 7 years', 'good'), n('a', 'Admins', 'cannot delete', 'good')], [e('a', 'b', 0, 'good')]) },
        { id: 'versioning', label: 'Object Versioning on the bucket', consequence: 'Overwritten files stay as older versions, but an admin can still delete every version.', sim: sim([n('b', 'trade-records bucket', 'versions kept', 'warn'), n('a', 'Admins', 'can still delete', 'bad')], [e('a', 'b', 1, 'bad')]) },
        { id: 'archive', label: 'A lifecycle rule that moves files to Archive storage after 30 days', consequence: 'Cheaper to keep. Anyone with delete rights can still delete them.', sim: sim([n('b', 'trade-records bucket', 'Archive class'), n('a', 'Admins', 'can delete', 'bad')], [e('a', 'b', 1, 'bad')]) },
      ],
      correct: 'lock', why: 'A bucket retention policy blocks deleting or replacing objects until they reach the retention period. Bucket Lock makes the policy permanent: it can be lengthened, never shortened or removed.' },
  ],
  clue: {
    scenario: 'Tycho Market keeps orders in BigQuery, [[bydate]]. [[policy]]. The [[yearly]] compares this year with last. Old days [[longterm]], and [[region]].',
    phrases: [
      { id: 'policy', text: 'Legal says delete orders after 3 years', owner: 'theo', why: 'Partition expiration drops each partition at a set age. A fixed age limit enforces itself.' },
      { id: 'bydate', text: 'partitioned by order date', owner: 'job', alt: 'theo', why: 'Daily partitions can each expire on their own date.' },
      { id: 'yearly', text: 'yearly report', owner: 'job', why: 'Last year must stay queryable in BigQuery, so moving it out to files hurts.' },
      { id: 'longterm', text: 'already bill at the long-term storage price', owner: null, why: 'Long-term storage makes old days cheaper to keep. It never deletes them.' },
      { id: 'region', text: 'the dataset is in the EU', owner: null, why: 'Location does not change how expiration works.' },
    ],
    verdict: 'Partition expiration of 1,095 days on orders.',
  },
};

// ---------- Launch: parcel tracking, from blank ----------

const label = (k: string, id: string | null) => launch.columns.find(c => c.key === k)!.options.find(o => o.id === id);

function parcelSim(p: Picks, v: Verdict | null): Sim {
  const lay = label('layout', p.layout);
  const st = label('store', p.store);
  const old = label('old', p.old);
  const tone = (ok: boolean | undefined) => (v ? (ok ? 'good' as const : 'bad' as const) : undefined);
  const lookupOk = v ? !['bq', 'bthot'].includes(p.store ?? '') : undefined;
  const reportOk = v ? ['date', 'dateclust'].includes(p.layout ?? '') : undefined;
  const flow = (on: boolean) => (v ? (on ? 2 : 0) : 0);
  return {
    nodes: [
      n('sc', 'Scanners', '40M scans an hour'),
      n('live', st?.short ?? 'Latest scans', st ? `$${st.cost} a month` : 'not built', undefined, !st),
      n('page', 'Parcel page', v ? (lookupOk ? 'under 10 ms' : p.store === 'bq' ? 'far over 10 ms' : 'slow at peak') : 'waiting', tone(lookupOk)),
      n('hist', lay?.short ?? 'Scan history', lay ? `$${lay.cost} in queries` : 'not built', undefined, !lay),
      n('rep', 'Reports', v ? (!v.job ? 'missing months' : reportOk ? 'seconds' : 'minutes') : 'waiting', tone(v ? v.job && reportOk : undefined)),
      n('old', old?.short ?? 'Old scans', old ? `$${old.cost} a month` : 'not set', v ? (v.safe ? 'good' : 'bad') : undefined, !old),
    ],
    edges: [
      e('sc', 'live', flow(true), v ? 'good' : 'idle'),
      e('live', 'page', flow(!!lookupOk), v ? (lookupOk ? 'good' : 'bad') : 'idle'),
      e('sc', 'hist', flow(true), v ? 'good' : 'idle'),
      e('hist', 'rep', flow(!!v?.job), v ? (v.job && reportOk ? 'good' : 'bad') : 'idle'),
      e('hist', 'old', flow(true), v ? (v.safe ? 'good' : 'bad') : 'idle'),
    ],
  };
}

// Game prices: monthly, scaled for Tycho's parcel network. Their order follows the price pages; the amounts are not quotes.
// Twist over the levels: reports now read only the last 12 months, so the year before can leave BigQuery.
// Several designs pass; the cheapest is par. Spanner and Cloud SQL work but cannot fit the budget.
const launch: LaunchSpec = {
  brief: 'Tycho Freight\'s parcel network writes 40 million scans an hour. Customers check "where is my parcel" up to 30,000 times a second; each check needs only that parcel\'s latest scan. Every scan also lands in a BigQuery history table. The morning report reads yesterday, support looks up one parcel, and the quarterly report reads the last 12 months. Nothing reads further back.',
  checks: {
    job: 'Each parcel\'s latest scan is on the page, and every report finds its data.',
    dana: 'Parcel checks answer in under 10 ms. The morning report runs in seconds.',
    priya: 'Under $950 a month.',
    theo: 'Scans are kept exactly 2 years, then deleted.',
  },
  budget: 950,
  // First and last options fail in every column, so no position is a winning habit.
  columns: [
    { key: 'layout', title: 'History table', options: [
      { id: 'parcel', name: 'Partition by parcel id ranges', short: 'By parcel id', desc: 'Support lookups read one range. Anything by date reads the whole table.', cost: 700, managed: 1 },
      { id: 'date', name: 'Partition by scan date', short: 'By scan date', desc: 'Reports read only their days. A parcel lookup reads whole days.', cost: 160, managed: 2 },
      { id: 'dateclust', name: 'Partition by scan date, cluster by parcel id', short: 'By date, then parcel', desc: 'Reports read their days; a parcel lookup reads a few blocks of each.', cost: 60, managed: 2 },
      { id: 'none', name: 'One table, no partitions', short: 'No partitions', desc: 'Every query reads all of it.', cost: 900, managed: 3 } ] },
    { key: 'store', title: 'Latest scans', options: [
      { id: 'bq', name: 'BigQuery: query the history table', short: 'BigQuery', desc: 'No second database. Each check is a query job.', cost: 0, managed: 3 },
      { id: 'btgood', name: 'Bigtable, row key: parcel id, then reversed scan time', short: 'Bigtable, id first', desc: 'The newest scan sorts first: one short read per check. Six nodes.', cost: 600, managed: 2 },
      { id: 'spanner', name: 'Spanner, one region', short: 'Spanner', desc: 'Relational, strongly consistent, scales out.', cost: 900, managed: 2 },
      { id: 'bthot', name: 'Bigtable, row key: scan time, then parcel id', short: 'Bigtable, time first', desc: 'Rows sort by time. Six nodes.', cost: 600, managed: 2 },
      { id: 'sql', name: 'Cloud SQL for PostgreSQL, with an HA standby', short: 'Cloud SQL', desc: 'The largest machine, plus read replicas.', cost: 850, managed: 1 } ] },
    { key: 'old', title: 'Old scans', options: [
      { id: 'keep', name: 'Keep everything in BigQuery', short: 'Keep all', desc: 'Days unchanged for 90 days drop to long-term storage pricing.', cost: 260, managed: 3 },
      { id: 'expire', name: 'Partition expiration: 730 days', short: 'Expire at 2 years', desc: 'Each day is deleted at 2 years old. Year two stays in BigQuery at the long-term storage price.', cost: 200, managed: 2 },
      { id: 'export', name: 'Move each day to Coldline at 1 year old', short: 'Coldline after 1 year', desc: 'A daily export job. A lifecycle rule deletes each file a year later. Year two is never read.', cost: 170, managed: 1 },
      { id: 'delete90', name: 'Partition expiration: 90 days', short: 'Expire at 90 days', desc: 'Only the last 90 days are kept.', cost: 90, managed: 2 } ] },
  ],
  unused: () => [],
  judge(p: Picks): Verdict {
    const cost = (k: string) => label(k, p[k])?.cost ?? 0;
    const bill = cost('layout') + cost('store') + cost('old');
    const byDate = p.layout === 'date' || p.layout === 'dateclust';
    let job = true;
    let jobWhy = 'Each parcel\'s latest scan is on the page, and every report finds its 12 months.';
    if (p.old === 'delete90') { job = false; jobWhy = 'Scans vanish at 90 days, so the quarterly report and support lookups miss nine of their 12 months.'; }
    else if (p.old === 'export') jobWhy = 'Every report reads the last 12 months, all still in BigQuery. Year two is never read.';
    let fast = true;
    let fastWhy = 'Each check reads the newest scan under that parcel id. The morning report reads one day.';
    let lane = 'ok';
    const reportSlow = !byDate;
    const lookupSlow = p.store === 'bq' || p.store === 'bthot';
    if (p.store === 'bq') fastWhy = 'Each check runs as a BigQuery query job: far over 10 ms, at 30,000 a second.';
    else if (p.store === 'bthot') fastWhy = 'With time first, finding one parcel means scanning the whole table, and every new scan lands on one node.';
    else if (p.store === 'spanner') fastWhy = 'Checks are under 10 ms. Spanner does it with relational power the page never uses.';
    else if (p.store === 'sql') fastWhy = 'Reads come in under 10 ms from replicas. The one primary only just keeps up with writes, and replicas can lag behind the latest scan.';
    if (reportSlow) fastWhy = `${lookupSlow ? fastWhy + ' And the' : 'Checks are quick, but the'} morning report reads every scan ever kept: minutes, not seconds.`;
    if (lookupSlow || reportSlow) fast = false;
    lane = lookupSlow && reportSlow ? 'both' : lookupSlow ? 'lookup' : reportSlow ? 'report' : 'ok';
    let safe = true;
    let safeWhy = 'Each day is deleted when it turns 2 years old.';
    if (p.old === 'keep') { safe = false; safeWhy = 'Nothing is ever deleted. Year three breaks the policy.'; }
    else if (p.old === 'delete90') { safe = false; safeWhy = 'Scans are gone at 90 days. The policy says keep 2 years.'; }
    else if ((p.old === 'expire') && !byDate) { safe = false; safeWhy = 'Partition expiration works on date partitions. With this layout nothing expires.'; }
    else if (p.old === 'export') safeWhy = 'Each day leaves BigQuery at 1 year, and its file is deleted at 2.';
    return { bill, job, jobWhy, fast, fastWhy, lagSeconds: 0, lag: '', safe, safeWhy, lane };
  },
  kicker: 'New brief · Tycho Freight parcels',
  twist: 'reports read only the last 12 months, and customers check 30,000 times a second',
  diagramLabel: "Tycho Freight's parcel tracking. Dashed parts are not built yet.",
  sim: (p, v) => parcelSim(p, v),
  laneAxis: 'whether parcel checks and the morning report are fast',
  lanes: [
    { id: 'ok', label: 'All fast', test: v => v.lane === 'ok' },
    { id: 'report', label: 'Report slow', test: v => v.lane === 'report' },
    { id: 'lookup', label: 'Checks slow', test: v => v.lane === 'lookup' },
    { id: 'both', label: 'Both slow', test: v => v.lane === 'both' },
  ],
  outcome: v => `Parcel page is ${v.lane === 'ok' || v.lane === 'report' ? 'answering in time' : 'too slow'}.`,
  share: {
    headline: ['I launched parcel tracking', 'for 40 million scans an hour'],
    sub: ['Checks answer in under 10 ms, and', 'history deletes itself at 2 years.'],
    parts: ['Bigtable', 'BigQuery'],
    post: 'I launched parcel tracking in a study game about data engineering: 40 million scans an hour, parcel checks under 10 ms, and two years of history that deletes itself on time.',
  },
  cheapHint(p) {
    const tips: string[] = [];
    if (p.layout === 'date') tips.push('Without clustering, every support lookup reads whole days.');
    if (p.old === 'expire') tips.push('Nothing reads year two, and Coldline keeps it for less than BigQuery\'s long-term storage price.');
    return tips.length ? tips.join(' ') : null;
  },
};

// ---------- Peaks ----------

const peaks: Record<string, Level['peak']> = {
  'store-1': {
    by: 'priya', title: 'Month end',
    text: 'Month end: finance runs the morning report 40 times. Each run reads one day, 25 GB. All 40 runs together cost less than one run used to.',
    sim: scan('Morning report x40', 'pings', 'by ping date', '40 x 25 GB', 'good', 'Bytes billed: 1 TB for the month. One old run: 18 TB.', 3),
  },
  'store-2': {
    by: 'dana', title: 'Storm day',
    text: 'Storm day: support runs 9,000 truck lookups, three times a normal day. Each one reads a few blocks of one day, so the bill barely moves.',
    sim: sim([n('s', 'Support x3', '9,000 lookups', 'good'), n('t', 'pings', 'by date, then truck'), n('r', 'Morning report', 'reads 25 GB', 'good')], [e('t', 's', 4, 'good'), e('t', 'r', 2, 'good')], 'Three times the lookups, a few blocks each.'),
  },
  'store-3': {
    by: 'dana', title: 'December',
    text: 'December: checks jump to 90,000 a second. Ops adds Bigtable nodes, keys stay spread by parcel id, and every check still answers in under 10 ms.',
    sim: sim([n('sc', 'Scanners', 'holiday peak'), n('db', 'Bigtable', 'more nodes', 'good'), n('pg', 'Parcel page', 'under 10 ms', 'good')], [e('sc', 'db', 4, 'good'), e('db', 'pg', 4, 'good')], 'Three times the checks. Same answer time.'),
  },
  'store-4': {
    by: 'theo', title: 'The audit',
    text: 'An auditor asks for the oldest ping. It is exactly 2 years old. Every older day expired on schedule, and nobody ran a job.',
    sim: sim([n('t', 'pings', 'oldest: 730 days', 'good'), n('a', 'Auditor', 'policy met', 'good'), n('o', 'Days past 2 years', 'deleted', 'good')], [e('t', 'a', 2, 'good'), e('t', 'o', 0, 'idle')], 'Partition expiration: 730 days.'),
  },
};

const levels: Level[] = [
  { id: 'store-1', title: 'Yesterday, not forever', hook: 'The morning report costs $100 a run, and it only reads yesterday. Explain that to me.', hookBy: 'priya', symptom: 'A report that reads all of history', idea: partition, peak: peaks['store-1'] },
  { id: 'store-2', title: 'One truck, one day', hook: 'Support looks up one truck at a time and waits every time. Make it quick, and keep it cheap.', hookBy: 'dana', symptom: 'Every lookup reads a whole day', idea: cluster, peak: peaks['store-2'] },
  { id: 'store-3', title: 'Ten milliseconds', hook: 'Customers will check their parcels all day long. The page has to answer before they blink.', hookBy: 'dana', symptom: 'A parcel page with nowhere to read from', idea: lookups, peak: peaks['store-3'] },
  { id: 'store-4', title: 'Two years, then gone', hook: 'Our policy says two years. We still have pings from 26 months ago. Fix it, and do not lose last year.', hookBy: 'theo', symptom: 'Data kept past its policy', idea: lifecycle, peak: peaks['store-4'] },
];

/** Tycho's cloud for this unit: the ping history and the parcel page, dashed until built. */
function storeCloud(done: string[], _launched: boolean): { title: string; sim: Sim }[] {
  const has = (id: string) => done.includes(id);
  const l1 = has('store-1'), l2 = has('store-2'), l3 = has('store-3'), l4 = has('store-4');
  const history: Sim = {
    nodes: [
      n('t', 'pings', l1 ? (l2 ? 'by date, then truck' : 'by ping date') : 'one big table', l1 ? 'good' : undefined, !l1),
      n('r', 'Morning report', l1 ? 'reads 25 GB' : 'reads 18 TB', l1 ? 'good' : 'bad'),
      n('s', 'Support', l2 ? 'a few blocks' : 'whole days', l2 ? 'good' : undefined, !l2),
      n('o', 'Past 2 years', l4 ? 'expire' : 'kept', l4 ? 'good' : undefined, !l4),
    ],
    edges: [
      e('t', 'r', 2, l1 ? 'good' : 'bad'),
      e('t', 's', l2 ? 2 : 0, l2 ? 'good' : 'idle'),
      e('t', 'o', l4 ? 0 : 1, l4 ? 'idle' : 'warn'),
    ],
  };
  const parcels: Sim = {
    nodes: [
      n('sc', 'Scanners', '40M scans an hour'),
      n('db', 'Bigtable', l3 ? 'key: parcel id' : 'not built', l3 ? 'good' : undefined, !l3),
      n('pg', 'Parcel page', l3 ? 'under 10 ms' : 'no answers', l3 ? 'good' : undefined, !l3),
    ],
    edges: [
      e('sc', 'db', l3 ? 2 : 0, l3 ? 'good' : 'idle'),
      e('db', 'pg', l3 ? 2 : 0, l3 ? 'good' : 'idle'),
    ],
    log: undefined,
  };
  return [{ title: 'Tycho Freight, ping history', sim: history }, { title: 'Tycho Freight, parcels', sim: parcels }];
}

// ---------- Change orders: one fact changes after the launch passes ----------

// Coldline suits data read about once a quarter; reading it every week adds retrieval charges. Game amount, not a quote.
const WEEKLY_COLDLINE = 420;
const changes: ChangeOrder[] = [
  { id: 'weekly', by: 'dana', text: 'Finance now reads all two years of scans, every Monday.',
    dropTips: ['Nothing reads year two, and Coldline keeps it for less than BigQuery\'s long-term storage price.'],
    brief: [['Nothing reads further back.', 'Every Monday, finance reads all two years.']],
    checks: { job: 'Each parcel\'s latest scan is on the page, and every report, the Monday two-year one included, finds its data.' },
    judge(p, v) {
      if (p.old !== 'export') return v;
      return { ...v, bill: v.bill + WEEKLY_COLDLINE, jobWhy: 'Year two now sits in Coldline and is read every Monday. Coldline suits data read about once a quarter, so every Monday adds retrieval charges.' };
    } },
  { id: 'support', by: 'priya', text: 'The public parcel page is gone. Only support staff look parcels up now, a few a minute, and a few seconds is fine.',
    brief: [['Customers check "where is my parcel" up to 30,000 times a second; each check needs only that parcel\'s latest scan.', 'Support staff check one parcel\'s latest scan a few times a minute.']],
    checks: { dana: 'A support lookup answers within a few seconds. The morning report runs in seconds.' },
    judge(p, v) {
      const byDate = p.layout === 'date' || p.layout === 'dateclust';
      const reportSlow = !byDate;
      const bqQuick = p.store === 'bq' && (p.layout === 'dateclust' || p.layout === 'parcel');
      const lookupSlow = p.store === 'bthot' || (p.store === 'bq' && !bqQuick);
      let fastWhy = v.fastWhy;
      if (p.store === 'bq') fastWhy = bqQuick ? 'A query on the history table, clustered or split by parcel id, answers in a few seconds. No second database.' : 'Each lookup reads every day of scans for one parcel: far too slow.';
      else if (p.store === 'btgood' || p.store === 'spanner' || p.store === 'sql') fastWhy = 'Lookups are quick, on a database the page no longer needs at a few a minute.';
      if (reportSlow) fastWhy += ' And the morning report reads every scan ever kept.';
      const fast = !lookupSlow && !reportSlow;
      const lane = lookupSlow && reportSlow ? 'both' : lookupSlow ? 'lookup' : reportSlow ? 'report' : 'ok';
      return { ...v, fast, fastWhy, lane };
    } },
];

export const store: Unit = {
  id: 'store',
  number: 3,
  title: 'Store',
  subtitle: 'keeping it',
  course: 'Professional Data Engineer',
  levels,
  launch,
  changes,
  launchLine: 'Tycho Freight is adding parcels. Customers will check them every second, and Theo has a policy on how long we keep them. Build it. I will price it.',
  cloud: storeCloud,
};
