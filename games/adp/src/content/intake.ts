import type { ChangeOrder, Idea, LaunchSpec, Level, Mark, Picks, Sim, Unit, Verdict } from '../engine/types';
import { e, n, only, query, sim, table, tile } from './kit';

// Unit 1 of the Associate Data Practitioner course: The Intake. Weeks 1 to 3 at Tycho Bikes, Port Alder.
// Three people hand Nell three ride counts. By week 3 there is one count Ines can rerun for herself.
// Every wrong option in an attempt is the right answer somewhere in this unit; every claim names a row in facts-intake.ts.

const RIDE = ['ride_id', 'station', 'minutes'];
const rides = (title: string, rows: (string | number | null)[][], o: Parameters<typeof table>[3] = {}) => table(title, RIDE, rows, o);

// ---------- Level 1: three kinds of file ----------

const shapes: Idea = {
  id: 'three-shapes',
  idea: 'Match where data lives to its shape and how it is read: photos as files in Cloud Storage, rows you ask questions of in BigQuery, an app\'s live records in an app database.',
  runnerUp: 'Everything in BigQuery',
  facts: ['A7', 'A8', 'A9', 'A10', 'A11', 'A12', 'A13', 'A28', 'A29', 'A30'],
  part: 'Workshop photos in a Cloud Storage bucket; rides as rows in BigQuery',
  attempt: {
    setup: 'Week 1. Three things land on your desk: the docks\' ride file, the app\'s rides, each with a list of stops, and 212 photos of damaged bikes from the workshop.',
    ask: 'Where do the 212 photos go?',
    before: sim(
      [n('dock', 'Dock ride file', '1,380 rows'), n('app', 'App rides', 'a list of stops each'), n('shop', 'Workshop photos', '212 photos', 'warn')],
      [],
      'Three files, three shapes. Nothing stored yet.',
      [rides('rides.csv, first rows', [[5530, 'Mill Lane', 12], [5531, 'Harbour St', 18]]),
        table('app ride 7781', ['field', 'value'], [['ride_id', 7781], ['stops', 'Mill Lane, Harbour St, Quay']]),
        tile('Workshop photos', '212', { sub: 'bike_0412_crack.jpg, 4 MB' })]),
    options: [
      { id: 'bq', label: 'Into the BigQuery rides table, one photo per row',
        consequence: 'Each photo becomes a cell of raw bytes. No question in SQL can tell a cracked frame from a good one, and every query that touches the column reads 212 photos.',
        sim: sim([n('shop', 'Workshop photos', '212 photos'), n('bq', 'BigQuery rides table', '848 MB of photo bytes', 'bad')], [e('shop', 'bq', 2, 'bad')],
          'A table full of pictures nobody can query.',
          [table('rides, with a photo column', ['ride_id', 'station', 'photo'], [[5530, 'Mill Lane', '0x89504E47...'], [5531, 'Harbour St', '0xFFD8FFE0...']], { cellTone: { '0,2': 'bad', '1,2': 'bad' }, foot: 'Raw bytes. No query can see a crack in them.' })]) },
      { id: 'gcs', label: 'A Cloud Storage bucket, one file per photo',
        consequence: 'Each photo is stored as it is, as a file. The repairs table holds a path to it. Ride counts never touch a picture.',
        sim: sim([n('shop', 'Workshop photos', '212 photos'), n('gcs', 'Cloud Storage bucket', '212 files', 'good'), n('bq', 'BigQuery repairs table', 'photo_path column', 'good')],
          [e('shop', 'gcs', 2, 'good'), e('gcs', 'bq', 1, 'good', 'path')], 'Pictures as files, facts as rows.',
          [table('repairs', ['bike', 'station', 'photo_path'], [[412, 'Mill Lane', 'gs://tycho-workshop/bike_0412_crack.jpg']], { rowTone: { 0: 'good' } })]) },
      { id: 'cloudsql', label: 'A table in the database the app keeps its records in',
        consequence: 'That database is Cloud SQL, built for an app\'s day to day records. The photos fit, fill its disk, and nobody\'s count gets easier.',
        sim: sim([n('shop', 'Workshop photos', '212 photos'), n('sql', 'Cloud SQL', 'disk 80% full', 'warn')], [e('shop', 'sql', 2, 'warn')],
          'A database for app records, holding pictures.',
          [tile('Cloud SQL disk', '80%', { sub: 'photos: 848 MB', tone: 'warn' })]) },
    ],
    correct: 'gcs',
    runnerUp: 'bq',
    why: 'A photo has no rows or columns: it is unstructured, so it lives as a file in Cloud Storage while a table keeps the path. Everything in BigQuery feels tidy, but BigQuery is for rows you ask questions of. Later, an object table, a read only list of the files with their names and sizes, lets BigQuery query the photos while the files stay in the bucket.',
  },
  // Every player meets these as the level's new cases: they carry exam considerations no other part shows.
  cases: ['shapes-pings', 'shapes-events', 'shapes-zone', 'shapes-global'],
  incidents: [
    { id: 'shapes-members', from: 'nell', report: 'Member profiles differ: some riders have a student card, some a company plan, some neither. The phone app reads one rider at a time.',
      ask: 'Where do the profiles live?',
      before: only([table('three members', ['member', 'fields'], [['m-101', 'name, student_card'], ['m-102', 'name, company, plan'], ['m-103', 'name']], { foot: 'No two riders have the same fields.' })]),
      options: [
        { id: 'cloudsql', label: 'Cloud SQL, one column per possible field', consequence: 'Every new plan type is a new column, empty for most riders.', sim: only([table('members', ['member', 'student_card', 'company', 'plan'], [['m-101', 'S-55', null, null], ['m-103', null, null, null]], { cellTone: { '0,2': 'warn', '1,1': 'warn', '1,2': 'warn', '1,3': 'warn' } })]) },
        { id: 'firestore', label: 'Firestore, one document per rider', consequence: 'Each rider is a document with only the fields they have. The app reads one by its key.', sim: sim([n('app', 'Phone app', 'reads m-102'), n('fs', 'Firestore members', '1 document each', 'good')], [e('app', 'fs', 2, 'good')]) },
        { id: 'bq', label: 'BigQuery', consequence: 'Built for questions across millions of rows, not for one app reading one rider at a time.', sim: sim([n('app', 'Phone app', 'waits'), n('bq', 'BigQuery', 'a query per tap', 'bad')], [e('app', 'bq', 1, 'bad')]) },
      ],
      correct: 'firestore', why: 'Records whose fields vary from rider to rider, read one at a time by an app, fit Firestore: a document database with no fixed schema.' },
    { id: 'shapes-pings', from: 'depot', report: 'Each of 900 bikes sends battery and lock state every 10 seconds. The app must show one bike\'s latest state within 10 milliseconds.',
      ask: 'Where do the readings go?',
      before: only([table('bike_state, every 10 s', ['bike', 'time', 'battery', 'locked'], [[412, '07:00:00', 81, 'yes'], [412, '07:00:10', 81, 'no'], [413, '07:00:00', 64, 'yes']], { foot: '7.8 million rows a day, read one bike at a time.' })]),
      options: [
        { id: 'bq', label: 'BigQuery', consequence: 'Neat rows, so it looks right. But each tap runs a query, which takes seconds, not milliseconds.', sim: sim([n('app', 'App', 'bike 412?'), n('bq', 'BigQuery', '1.8 s per lookup', 'bad')], [e('app', 'bq', 1, 'bad')]) },
        { id: 'bigtable', label: 'Bigtable, keyed by bike and time', consequence: 'Each bike\'s latest row is read by its key in milliseconds, while 90 writes a second pour in.', sim: sim([n('bikes', '900 bikes', '90 writes a second'), n('bt', 'Bigtable', '6 ms per lookup', 'good'), n('app', 'App', 'bike 412: 81%', 'good')], [e('bikes', 'bt', 3, 'good'), e('bt', 'app', 2, 'good')]) },
        { id: 'cloudsql', label: 'Cloud SQL', consequence: 'Fine on day one. At 7.8 million new rows a day the single database falls behind.', sim: sim([n('bikes', '900 bikes', '90 writes a second'), n('sql', 'Cloud SQL', 'writes queuing', 'warn')], [e('bikes', 'sql', 3, 'warn')]) },
      ],
      correct: 'bigtable', why: 'These are tidy rows, so BigQuery tempts. The deciding fact is the read: one bike by its key, in milliseconds, under a flood of writes. That is Bigtable. BigQuery answers questions across many rows.' },
    { id: 'shapes-bookings', from: 'bea', report: 'Bookings and payments: about 1,400 a day, one city. Each payment points to its booking, and the app updates both as riders book.',
      ask: 'Where do bookings and payments live?',
      before: only([table('booking 9921', ['table', 'row'], [['bookings', '9921, m-102, Mill Lane, 07:40'], ['payments', 'p-5510, booking 9921, $2.40']])]),
      options: [
        { id: 'bigtable', label: 'Bigtable', consequence: 'Built for floods of single-key reads. Two linked records and 1,400 rows a day leave it idle and the links unchecked.', sim: sim([n('app', 'App'), n('bt', 'Bigtable', 'mostly idle', 'warn')], [e('app', 'bt', 1, 'warn')]) },
        { id: 'bq', label: 'BigQuery', consequence: 'Each booking becomes a load or a streamed row. The app waits on a warehouse built for questions, not for taking bookings.', sim: sim([n('app', 'App', 'waits'), n('bq', 'BigQuery', 'not an app database', 'bad')], [e('app', 'bq', 1, 'bad')]) },
        { id: 'cloudsql', label: 'Cloud SQL, PostgreSQL', consequence: 'A managed relational database: bookings and payments in linked tables, updated by the app as riders book.', sim: sim([n('app', 'App', '1,400 bookings a day'), n('sql', 'Cloud SQL', 'bookings, payments', 'good')], [e('app', 'sql', 2, 'good')]) },
      ],
      correct: 'cloudsql', why: 'An app\'s day to day records, linked to each other, at modest size in one city: a relational database. Cloud SQL runs MySQL, PostgreSQL or SQL Server for you.' },
    { id: 'shapes-global', from: 'nell', report: 'Tycho Bikes opens in Lisbon and Montreal. One booking database for three cities must stay correct and stay up if a whole region goes dark.',
      ask: 'Where do bookings live now?',
      before: sim([n('pa', 'Port Alder'), n('li', 'Lisbon'), n('mo', 'Montreal'), n('db', 'Bookings database', 'one region', 'warn')], [e('pa', 'db', 2), e('li', 'db', 2), e('mo', 'db', 2)]),
      options: [
        { id: 'cloudsql', label: 'Cloud SQL, as now', consequence: 'Still one region. When it goes dark, all three cities stop taking bookings.', sim: sim([n('pa', 'Port Alder', 'no bookings', 'bad'), n('li', 'Lisbon', 'no bookings', 'bad'), n('db', 'Cloud SQL', 'region down', 'bad')], [e('pa', 'db', 0, 'bad'), e('li', 'db', 0, 'bad')]) },
        { id: 'spanner', label: 'Spanner, multi-region', consequence: 'Bookings are copied across regions with strong consistency. One region goes dark and the others keep booking.', sim: sim([n('pa', 'Port Alder', 'booking', 'good'), n('li', 'Lisbon', 'booking', 'good'), n('mo', 'Montreal', 'booking', 'good'), n('db', 'Spanner', '99.999%', 'good')], [e('pa', 'db', 2, 'good'), e('li', 'db', 2, 'good'), e('mo', 'db', 2, 'good')]) },
        { id: 'firestore', label: 'Firestore', consequence: 'Flexible documents, but bookings and payments are tidy linked records. The shape no longer fits the data.', sim: sim([n('db', 'Firestore', 'linked records as documents', 'warn')], []) },
      ],
      correct: 'spanner', why: 'Bookings still look like Cloud SQL\'s job. One fact changed: several regions, and no stop when one fails. Spanner\'s multi-region setup replicates with strong consistency at 99.999% availability.' },
    { id: 'shapes-ines', recall: true, from: 'ines', report: 'For the record, I want rides per district per month for three years, and next week I will ask questions you have not thought of.',
      ask: 'Where do three years of rides go?',
      before: only([tile('Rides kept', '1.44 million', { sub: 'three years, as daily files' })]),
      options: [
        { id: 'bq', label: 'BigQuery tables', consequence: 'Ines writes a query and has her answer in seconds. Next week\'s question is just another query.', sim: only([query('SELECT district, month, COUNT(*) FROM bikes.rides GROUP BY district, month', 'Read 30 MB', { tone: 'good', result: { columns: ['district', 'month', 'rides'], rows: [['East', '2026-01', 3110], ['Harbour', '2026-01', 9840]] } })]) },
        { id: 'gcs', label: 'Leave them as files in Cloud Storage', consequence: 'Kept safely, but a file answers no question until something reads it. Ines gets 1,096 files.', sim: only([tile('Ines\'s answer', 'none', { sub: '1,096 daily files', tone: 'bad' })]) },
        { id: 'cloudsql', label: 'Cloud SQL', consequence: 'It answers, slowly, and every big question competes with the app taking bookings.', sim: only([tile('Booking app', 'slow', { sub: 'during Ines\'s query', tone: 'warn' })]) },
      ],
      correct: 'bq', why: 'Questions across millions of rows, asked in SQL by people who think of new ones, are BigQuery\'s job. Even Bigtable\'s docs point interactive analysis there.' },
    { id: 'shapes-dual', from: 'ines', report: 'For the record, the city wants the raw ride files kept in two named regions inside this country, so the files stay readable if one region goes down.',
      ask: 'Which location type for the raw files bucket?',
      before: only([tile('Raw files bucket', '1 region', { sub: 'copies: one place', tone: 'warn' })]),
      options: [
        { id: 'regional', label: 'One region', consequence: 'Cheapest, and safe within that region. Lose the region and the files are out of reach.', sim: only([tile('Copies', '1 region', { tone: 'bad' })]) },
        { id: 'dual', label: 'A dual-region: two named regions', consequence: 'Every file has a copy in each of the two regions you named, both inside the country.', sim: only([tile('Copies', '2 named regions', { sub: 'both in country', tone: 'good' })]) },
        { id: 'multi', label: 'A multi-region', consequence: 'Copies are spread across a large area, but you do not pick which regions hold them.', sim: only([tile('Copies', 'somewhere in the area', { tone: 'warn' })]) },
      ],
      correct: 'dual', why: 'A dual-region is a named pair of regions with a copy in each: redundancy with precise control of where copies live. A multi-region also keeps copies apart, without that control.' },
    { id: 'shapes-multi', from: 'depot', report: 'Station photos are shown in the app to riders in 30 cities across the US. Fast loading everywhere matters more than storage price.',
      ask: 'Which location type for the station photos?',
      before: only([tile('Photo load time, Seattle', '1.9 s', { sub: 'bucket in one eastern region', tone: 'warn' })]),
      options: [
        { id: 'multi', label: 'A multi-region: US', consequence: 'Photos are served across the whole area. Seattle and Miami both load fast.', sim: only([tile('Photo load time, Seattle', '0.3 s', { tone: 'good' })]) },
        { id: 'regional', label: 'One region', consequence: 'Cheapest, and still slow for the cities far from it.', sim: only([tile('Photo load time, Seattle', '1.9 s', { tone: 'bad' })]) },
        { id: 'dual', label: 'A dual-region', consequence: 'Two regions are safer than one, but 30 cities across a continent are still far from both.', sim: only([tile('Photo load time, Seattle', '1.2 s', { tone: 'warn' })]) },
      ],
      correct: 'multi', why: 'A multi-region spans a large area and suits content served across it. A region is cheapest; a dual-region is for choosing exactly where two copies live.' },
    { id: 'shapes-events', from: 'ines', report: 'For the record, the app logs every tap as JSON. An unlock carries a dock, a payment an amount, a fault report a note. I want counts by type.',
      ask: 'Where do the app events go?',
      before: only([table('app events, as logged', ['type', 'payload'], [['unlock', '{"dock": 14, "bike": 412}'], ['pay', '{"amount": 2.40}'], ['fault', '{"bike": 88, "note": "brake squeals"}']], { foot: 'Each type of event carries its own fields. New types arrive with app updates.' })]),
      options: [
        { id: 'cloudsql', label: 'Cloud SQL, one column for every field any event has', consequence: 'Most cells are blank, and each new kind of event needs a new column before it can be stored.', sim: only([table('events', ['type', 'dock', 'bike', 'amount', 'note'], [['unlock', 14, 412, null, null], ['pay', null, null, 2.4, null]], { cellTone: { '0,3': 'warn', '0,4': 'warn', '1,1': 'warn', '1,2': 'warn', '1,4': 'warn' }, foot: 'Mostly blanks.' })]) },
        { id: 'json-col', label: 'BigQuery, one row per event, the payload in a JSON column', consequence: 'Each event keeps exactly the fields it came with. Ines counts by type in SQL and reads payload.amount where she needs it.', sim: only([query('SELECT type, COUNT(*) AS events\nFROM app.events GROUP BY type', 'Read 4 MB', { tone: 'good', result: { columns: ['type', 'events'], rows: [['unlock', 1330], ['pay', 1330], ['fault', 41]] } })]) },
        { id: 'firestore', label: 'Firestore, one document per event', consequence: 'Each event fits as a document. But Firestore serves an app one record at a time, and Ines wants questions across every event.', sim: sim([n('fs', 'Firestore', 'one document per event'), n('ines', 'Ines', 'counts by type?', 'bad')], [e('fs', 'ines', 1, 'bad')]) },
      ],
      correct: 'json-col', why: 'Events whose fields change from one to the next are semi-structured. A JSON column in BigQuery keeps each one as it came and still lets SQL read any field. A column per field fills with blanks and needs a new column for every new kind of event.' },
    { id: 'shapes-stops', from: 'ines', report: 'For the record, every app ride has a list of stops, each with a station and a time. One ride must stay one row, and times must be real times.',
      ask: 'How does the rides table hold the stops?',
      before: only([table('app ride 7781', ['field', 'value'], [['ride_id', 7781], ['stops', 'Mill Lane 07:40, Harbour St 07:48, Quay 07:55']], { foot: 'The same two fields in every stop.' })]),
      options: [
        { id: 'bq', label: 'A flat rides table, one row per stop', consequence: 'Every stop is its own row. Ride 7781 is counted three times, and every count needs a fix.', sim: only([table('rides, flat', ['ride_id', 'station', 'time'], [[7781, 'Mill Lane', '07:40'], [7781, 'Harbour St', '07:48'], [7781, 'Quay', '07:55']], { rowTone: { 1: 'bad', 2: 'bad' }, foot: 'One ride, three rows.' })]) },
        { id: 'json-col', label: 'A JSON column holding the list of stops', consequence: 'One row per ride, but a JSON column checks no types. A stop whose time says "soon" loads without a word.', sim: only([table('rides', ['ride_id', 'stops'], [[7781, '[{"station": "Mill Lane", "time": "07:40"}, ...]'], [7782, '[{"station": "Quay", "time": "soon"}]']], { cellTone: { '1,1': 'bad' }, foot: 'Stored. Nothing checked it.' })]) },
        { id: 'nested', label: 'A repeated record column: stops, each with a station and a time', consequence: 'Ride 7781 is one row holding three stops. The load checks that every station is text and every time is a timestamp.', sim: only([table('rides', ['ride_id', 'stops (station, time)'], [[7781, 'Mill Lane 07:40; Harbour St 07:48; Quay 07:55']], { rowTone: { 0: 'good' }, foot: 'One row. Every stop typed.' })]) },
      ],
      correct: 'nested', why: 'The stops are a list, but every stop has the same two fields. Nested and repeated fields keep the list inside one row, with types BigQuery enforces. A JSON column also keeps one row but enforces nothing; it suits fields that change.' },
    { id: 'shapes-zone', from: 'nell', report: 'The bookings database is being set up in one region. Riders unlock bikes through it at 3:00 too, and nobody is awake then to fix it.',
      ask: 'Which Cloud SQL setup?',
      before: sim([n('app', 'Phone app', 'unlocks all night'), n('db', 'Cloud SQL bookings', 'not built yet', 'idle', true)], [e('app', 'db', 1)], 'A zone is one data center area inside a region. A region has several.'),
      options: [
        { id: 'zonal', label: 'One zone, a single instance', consequence: 'Half the price. When its zone fails, Cloud SQL does not bring it back by itself: someone restores it by hand, at a new address.', sim: only([tile('Unlocks at 3:00, zone down', 'none', { sub: 'until someone wakes up', tone: 'bad' })]) },
        { id: 'spanner', label: 'Spanner, multi-region', consequence: 'Copies in several regions for one city\'s bookings, and the app moves to a different database to guard against losing one zone.', sim: only([tile('Regions holding copies', '3', { sub: 'for one city', tone: 'warn' })]) },
        { id: 'ha', label: 'High availability: a standby in a second zone of the region', consequence: 'Every write lands in both zones. If one zone fails, the standby takes over in about a minute, with nobody awake. It costs twice as much.', sim: sim([n('app', 'Phone app', 'unlocking', 'good'), n('db', 'Primary', 'zone A, down', 'warn'), n('sb', 'Standby', 'zone B, now primary', 'good')], [e('app', 'sb', 2, 'good'), e('db', 'sb', 0, 'idle')]) },
      ],
      correct: 'ha', why: 'A single instance lives in one zone, and Cloud SQL does not recover it from a zone outage on its own. High availability keeps a standby in a second zone of the same region and switches over in about a minute. Spanner multi-region guards against losing a whole region, which nobody asked for.' },
    { id: 'shapes-testdb', from: 'bea', report: 'The app team wants a copy of the bookings database to try new screens on. If it is down for a morning, nobody minds. Smallest bill wins.',
      ask: 'Which Cloud SQL setup for the test copy?',
      before: only([tile('Test database', '?', { sub: 'used 9 to 5 on weekdays' })]),
      options: [
        { id: 'ha', label: 'High availability across two zones', consequence: 'A standby in a second zone, for a database nobody needs at night. The bill doubles.', sim: only([tile('Test database bill', 'twice', { sub: 'standby nobody needs', tone: 'bad' })]) },
        { id: 'replica', label: 'One instance plus a read replica in another region', consequence: 'A second instance with its own bill, kept in step for a test copy nobody reads.', sim: only([tile('Instances to pay for', '2', { tone: 'bad' })]) },
        { id: 'zonal', label: 'One zone, a single instance', consequence: 'Half the price of high availability. If its zone fails, the team restores it and loses a morning, which they said is fine.', sim: only([tile('Test database bill', 'lowest', { tone: 'good' })]) },
      ],
      correct: 'zonal', why: 'High availability costs twice a single instance and buys a switch over in about a minute. A test copy that may be down for a morning needs neither: a zonal instance, in one zone, is the cheapest right answer.' },
  ],
  clue: {
    scenario: 'The workshop takes [[photos]] of every damaged bike, about [[size]]. The photos are kept [[asis]], and the review needs [[count]] to set beside ride counts. The mechanics use [[brand]].',
    phrases: [
      { id: 'photos', text: 'three photos', owner: null, why: 'How many photos a bike gets changes the bill, not where pictures live.' },
      { id: 'size', text: '4 MB each', owner: null, why: 'Size does not change the shape: a picture has no columns at any size.' },
      { id: 'asis', text: 'exactly as taken', owner: 'nell', why: 'Pictures kept as they are, as files: a Cloud Storage bucket.' },
      { id: 'count', text: 'a repair count per station', owner: 'ines', why: 'A count is rows you ask questions of: a BigQuery table that holds each photo\'s path.' },
      { id: 'brand', text: 'two brands of phone', owner: null, why: 'The camera does not change the storage.' },
    ],
    verdict: 'Photos as files in a Cloud Storage bucket; repairs as rows in BigQuery, each pointing at its photo.',
  },
};

// ---------- Level 2: the file that knows its columns ----------

const selfSchema: Idea = {
  id: 'self-schema',
  idea: 'A file that carries its own schema, like Avro, loads without guessing; CSV cannot hold a list, and auto-detect guesses types from a sample.',
  runnerUp: 'JSON lines with schema auto-detect',
  facts: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6'],
  part: 'The app exports rides as Avro',
  attempt: {
    setup: 'The app exports last night\'s rides as CSV. A CSV line has no room for a list, so the app writes one line per stop. Ride 7781 had three stops.',
    ask: 'The app can export in any format. Which do you ask for?',
    before: only([
      rides('app rides, loaded from CSV', [[7781, 'Mill Lane', 14], [7781, 'Harbour St', 14], [7781, 'Quay', 14], [7782, 'Mill Lane', 9]], { rowTone: { 1: 'bad', 2: 'bad' }, foot: 'One ride, three rows.' }),
      tile('App rides, last night', '4,140', { sub: 'Ines counted 1,380', tone: 'bad' })]),
    options: [
      { id: 'csv', label: 'CSV with a header row',
        consequence: 'The header names the columns, but a CSV still cannot hold a list. Each stop is its own line again, and app rides stay three times too high.',
        sim: only([rides('app rides, CSV with header', [[7781, 'Mill Lane', 14], [7781, 'Harbour St', 14], [7781, 'Quay', 14]], { rowTone: { 1: 'bad', 2: 'bad' } }), tile('App rides, last night', '4,140', { tone: 'bad' })]) },
      { id: 'avro', label: 'Avro',
        consequence: 'The file carries its own schema: minutes is a number, stops is a list. BigQuery reads the types from the file, guesses nothing, and ride 7781 is one row with three stops.',
        sim: only([table('app rides, from Avro', ['ride_id', 'stops', 'minutes'], [[7781, 'Mill Lane, Harbour St, Quay', 14], [7782, 'Mill Lane', 9]], { rowTone: { 0: 'good' } }), tile('App rides, last night', '1,380', { sub: 'Ines: 1,380', tone: 'good' })]) },
      { id: 'ndjson', label: 'JSON lines, with schema auto-detect',
        consequence: 'Each ride is one line with its list of stops. BigQuery guesses each type from up to 500 sample rows: minutes, whole numbers. On night 9 a ride of 12.5 minutes arrives, and the load fails.',
        sim: only([table('app rides, night 9', ['row', 'minutes'], [[1, 14], [500, 9], [8112, '12.5']], { cellTone: { '2,1': 'bad' }, foot: 'Guessed from the sample: whole numbers.' }), tile('App rides, night 9', '0', { sub: 'load failed', tone: 'bad' })],
          'Load failed: 12.5 in minutes, a column guessed as whole numbers.') },
    ],
    correct: 'avro',
    runnerUp: 'ndjson',
    why: 'Avro is self-describing: the column types travel inside the file, so BigQuery never guesses, and it is Google\'s preferred load format. JSON lines keep the list of stops, but auto-detect guesses types from a sample of up to 500 rows, so one odd value later can stop the load. CSV cannot hold a list at all.',
  },
  incidents: [
    { id: 'schema-pay', recall: true, from: 'bea', report: 'The payments CSV loads with auto-detect. Last night no amount in the first 500 rows had cents, then 4.50 broke the load. No revenue today.',
      ask: 'What should the payments system export?',
      before: only([table('payments, guessed', ['row', 'amount'], [[1, 2], [499, 3], [612, '4.50']], { cellTone: { '2,1': 'bad' }, foot: 'amount guessed as whole numbers' }), tile('Revenue, yesterday', 'none', { sub: 'load failed', tone: 'bad' })]),
      options: [
        { id: 'csv', label: 'CSV again, and rerun the load', consequence: 'Same sample, same guess, same failure tomorrow.', sim: only([tile('Revenue, today', 'none', { sub: 'load failed again', tone: 'bad' })]) },
        { id: 'avro', label: 'Avro', consequence: 'amount arrives typed as a decimal from the first row to the last. Nothing is guessed.', sim: only([tile('Revenue, today', '$3,312.50', { tone: 'good' })]) },
        { id: 'ndjson', label: 'JSON lines, auto-detect', consequence: 'Still a guess from a sample. The next odd value breaks it again.', sim: only([tile('Revenue, next week', 'none', { sub: 'load failed', tone: 'bad' })]) },
      ],
      correct: 'avro', why: 'A file that carries its schema loads the types it was written with. No sample, no guess.' },
    { id: 'schema-weather', from: 'gus', report: 'The weather feed only sends JSON. Each reading holds a list of 24 hourly forecasts. I need the 5:00 rain chance before vans leave.',
      ask: 'How do you load the feed?',
      before: only([table('one weather reading', ['field', 'value'], [['station', 'Port Alder'], ['hourly', '24 forecasts in a list']])]),
      options: [
        { id: 'avro', label: 'Ask the feed for Avro', consequence: 'The feed cannot make Avro. Nothing arrives, and the vans leave without a forecast.', sim: only([tile('Rain at 5:00', 'unknown', { tone: 'bad' })]) },
        { id: 'csv', label: 'Flatten it to CSV first', consequence: 'The list of 24 forecasts becomes 24 lines with the station repeated, and a script must do the flattening.', sim: only([tile('Rows per reading', '24', { tone: 'warn' })]) },
        { id: 'ndjson', label: 'Load it as newline-delimited JSON', consequence: 'One reading per line, the list of 24 kept as a list. Gus has the 5:00 rain chance at 4:15.', sim: only([tile('Rain at 5:00', '70%', { fresh: 'Updated 4:15', tone: 'good' })]) },
      ],
      correct: 'ndjson', why: 'Avro is better when you can choose. Here the source can only send JSON, so load it as newline-delimited JSON, which keeps the list. CSV cannot hold a list.' },
    { id: 'schema-stations', from: 'nell', report: 'I keep our 60 stations in a spreadsheet and fix names by hand every Monday. Whatever the format, it must open in my spreadsheet.',
      ask: 'What format is the station list?',
      before: only([table('stations', ['station_id', 'name', 'district'], [[14, 'Mill Lane', 'East'], [15, 'Harbour St', 'Harbour']])]),
      options: [
        { id: 'parquet', label: 'Parquet', consequence: 'Stored column by column. Nell\'s spreadsheet cannot open it.', sim: only([tile('Nell opens stations', 'cannot read', { tone: 'bad' })]) },
        { id: 'avro', label: 'Avro', consequence: 'A binary format. Nell\'s spreadsheet shows nothing she can edit.', sim: only([tile('Nell opens stations', 'cannot read', { tone: 'bad' })]) },
        { id: 'csv', label: 'CSV, loaded with a fixed schema', consequence: 'Nell edits it like any sheet. The load uses the column list you wrote once, so nothing is guessed.', sim: only([tile('Nell opens stations', '60 rows', { tone: 'good' })]) },
      ],
      correct: 'csv', why: 'Avro is the usual answer, but this file is edited by a person in a spreadsheet. A small flat list with no nesting is what CSV is for; give the load a fixed schema so nothing is guessed.' },
    { id: 'schema-planners', from: 'ines', report: 'For the record, our planners\' Hadoop tools read one column-oriented format. Send three years of trips in it, schema included.',
      ask: 'Which format do you send?',
      before: only([tile('Trips to send', '1.44 million', { sub: 'three years' })]),
      options: [
        { id: 'parquet', label: 'Parquet', consequence: 'Column-oriented, carries its schema, and the planners\' Hadoop tools open it.', sim: only([tile('Planners open the file', 'yes', { tone: 'good' })]) },
        { id: 'avro', label: 'Avro', consequence: 'Carries its schema, but it is not the column-oriented format their tools read.', sim: only([tile('Planners open the file', 'no', { tone: 'bad' })]) },
        { id: 'csv', label: 'CSV', consequence: 'No schema inside and no column layout. They must guess every type.', sim: only([tile('Planners open the file', 'types lost', { tone: 'bad' })]) },
      ],
      correct: 'parquet', why: 'Parquet is the open, column-oriented format widely used with Hadoop tools, and it carries its own schema. Avro also carries a schema, but it is not column-oriented.' },
    { id: 'schema-dock', recall: true, from: 'gus', report: 'The dock maker\'s new export can be CSV, JSON lines or Avro. Twice this month auto-detect guessed a column wrong and my 5:00 count was missing.',
      ask: 'Which export do you ask for?',
      before: only([tile('Dock rides at 5:00', 'missing', { sub: 'twice this month', tone: 'bad' })]),
      options: [
        { id: 'ndjson', label: 'JSON lines', consequence: 'Still auto-detected from a sample. A third bad guess is a matter of time.', sim: only([tile('Dock rides at 5:00', 'missing', { sub: 'third time', tone: 'bad' })]) },
        { id: 'csv', label: 'CSV', consequence: 'The same guessing that failed twice.', sim: only([tile('Dock rides at 5:00', 'missing', { tone: 'bad' })]) },
        { id: 'avro', label: 'Avro', consequence: 'The types come inside the file. The 5:00 count is there every morning.', sim: only([tile('Dock rides at 5:00', '1,380', { fresh: 'Updated 2:20', tone: 'good' })]) },
      ],
      correct: 'avro', why: 'Auto-detection is not used for Avro: the schema is read from the file. The guess that failed twice is simply gone.' },
  ],
  clue: {
    scenario: 'The app maker offers [[formats]]. The count needs [[types]] exactly as the app stored them, and each ride\'s [[stops]] as one list. The export runs [[nightly]] and is [[size]].',
    phrases: [
      { id: 'formats', text: 'four export formats', owner: null, why: 'The menu does not decide; what you need from the file does.' },
      { id: 'types', text: 'every column type', owner: 'ines', why: 'Exact types with no guessing: a format that carries its own schema.' },
      { id: 'stops', text: 'list of stops', owner: 'ines', why: 'A list inside a ride rules out CSV, which cannot hold one.' },
      { id: 'nightly', text: 'every night at 1:00', owner: null, why: 'When it runs does not change the format.' },
      { id: 'size', text: 'about 2 MB', owner: null, why: 'Any of the formats loads 2 MB easily.' },
    ],
    verdict: 'Ask the app for Avro: the schema travels with the file and each list of stops stays one list.',
  },
};

// ---------- Level 3: name the destination ----------

const transfer: Idea = {
  id: 'name-destination',
  idea: 'Pick the transfer tool by where the data must land: files to a bucket, rows to a BigQuery table, a database to Cloud SQL, too much for the wire on a shipped device.',
  runnerUp: 'Cloud Data Fusion for a scheduled load the transfer service already does',
  facts: ['A13', 'A14', 'A15', 'A16', 'A17', 'A18', 'A19', 'A20', 'A22', 'A31', 'A32', 'A33', 'A34'],
  part: 'BigQuery Data Transfer Service loads Google Ads spend every morning',
  attempt: {
    setup: 'Bea pays for Google Ads to sell memberships. Each morning she copies yesterday\'s ad spend into a sheet by hand, then matches it to sign ups in BigQuery.',
    ask: 'What brings the ad spend into BigQuery every morning?',
    before: sim(
      [n('ads', 'Google Ads', 'yesterday\'s spend'), n('bea', 'Bea', 'types it by hand', 'warn'), n('bq', 'BigQuery sign ups', 'waiting')],
      [e('ads', 'bea', 1, 'warn'), e('bea', 'bq', 1, 'warn')], undefined,
      [table('ad_spend, typed by Bea', ['day', 'spend'], [['Jan 3', '412.00'], ['Jan 4', '4120.00'], ['Jan 5', '398.50']], { cellTone: { '1,1': 'bad' }, foot: 'Jan 4 was 412.00. One slip.' })]),
    options: [
      { id: 'sts', label: 'Storage Transfer Service',
        consequence: 'It moves files between storage systems into a bucket. Google Ads is not one of its sources, and a bucket is not a table. Nothing arrives.',
        sim: sim([n('ads', 'Google Ads'), n('sts', 'Storage Transfer Service', 'no such source', 'bad'), n('bq', 'BigQuery sign ups', 'no spend', 'bad')], [e('ads', 'sts', 0, 'bad')]) },
      { id: 'fusion', label: 'A Cloud Data Fusion pipeline, Google Ads to BigQuery, daily',
        consequence: 'It works. Someone designs the pipeline, schedules it, and pays for the instance it runs on, to do what a built in transfer already does.',
        sim: sim([n('ads', 'Google Ads'), n('df', 'Data Fusion', 'instance + pipeline', 'warn'), n('bq', 'BigQuery sign ups', 'spend by 6:00', 'good')], [e('ads', 'df', 2), e('df', 'bq', 2, 'good')], 'Works, with two more parts to run.') },
      { id: 'bqdts', label: 'BigQuery Data Transfer Service, Google Ads, daily',
        consequence: 'A managed transfer loads yesterday\'s Google Ads data into BigQuery tables every morning. Nothing to build or run. Bea stops typing.',
        sim: sim([n('ads', 'Google Ads'), n('dts', 'BigQuery Data Transfer Service', 'daily', 'good'), n('bq', 'BigQuery sign ups', 'spend by 6:00', 'good')], [e('ads', 'dts', 2, 'good'), e('dts', 'bq', 2, 'good')], undefined,
          [table('ad_spend, loaded', ['day', 'spend'], [['Jan 3', '412.00'], ['Jan 4', '412.00'], ['Jan 5', '398.50']], { rowTone: { 1: 'good' } })]) },
    ],
    correct: 'bqdts',
    runnerUp: 'fusion',
    why: 'Name the destination first: a BigQuery table, on a schedule, from a source the transfer service supports. That is BigQuery Data Transfer Service. Data Fusion can do it too, but it adds a pipeline and an instance to run for a load that already exists.',
  },
  // Every player meets these as the level's new cases: they carry exam considerations no other part shows.
  cases: ['move-members', 'move-laptop', 'move-districts'],
  incidents: [
    { id: 'move-s3', from: 'nell', report: 'The old operator left 4 TB of ride files in an Amazon S3 bucket. We keep them as files in our own Cloud Storage bucket, copied once.',
      ask: 'What copies them?',
      before: sim([n('s3', 'Amazon S3', '4 TB of files'), n('gcs', 'Our bucket', 'empty', 'idle', true)], [e('s3', 'gcs', 0)]),
      options: [
        { id: 'sts', label: 'Storage Transfer Service, run once', consequence: 'Reads S3, writes our bucket, file for file, in a few days over the network.', sim: sim([n('s3', 'Amazon S3', '4 TB'), n('gcs', 'Our bucket', '4 TB of files', 'good')], [e('s3', 'gcs', 3, 'good')]) },
        { id: 'bqdts', label: 'BigQuery Data Transfer Service', consequence: 'It lands rows in BigQuery tables. Nell wanted files in a bucket.', sim: sim([n('s3', 'Amazon S3'), n('bq', 'BigQuery tables', 'not files', 'bad')], [e('s3', 'bq', 2, 'bad')]) },
        { id: 'appliance', label: 'Transfer Appliance', consequence: 'A device ships out and back for data that uploads in under a week anyway.', sim: sim([n('s3', 'Amazon S3'), n('box', 'Appliance', 'in the post', 'warn')], [e('s3', 'box', 0, 'warn')]) },
      ],
      correct: 'sts', why: 'Files to a bucket: Storage Transfer Service reads Amazon S3 and writes Cloud Storage. 4 TB at 100 Mbps uploads in about four days, well under the week where a device pays off.' },
    { id: 'move-video', from: 'gus', report: 'The depot\'s old server holds 300 TB of dock camera video. Our line is 100 Mbps. I worked it out at 6:00: nine months to upload.',
      ask: 'How does the video get to Cloud Storage?',
      before: only([tile('Upload time at 100 Mbps', '9 months', { sub: '300 TB', tone: 'bad' })]),
      options: [
        { id: 'sts', label: 'Storage Transfer Service from the server', consequence: 'The upload starts, and saturates the depot\'s line until autumn.', sim: only([tile('Done', 'in 9 months', { tone: 'bad' })]) },
        { id: 'appliance', label: 'Transfer Appliance', consequence: 'Google ships a device, the depot fills it, ships it back, and Google uploads it to the bucket. Weeks, not months.', sim: only([tile('Done', 'in about a month', { tone: 'good' })]) },
        { id: 'dms', label: 'Database Migration Service', consequence: 'It moves databases. Video files are not one.', sim: only([tile('Done', 'never', { tone: 'bad' })]) },
      ],
      correct: 'appliance', why: 'When the network would take more than a week, ship the data. Transfer Appliance captures 300 TB in under 25 days, against about 9 months at 100 Mbps.' },
    { id: 'move-members', from: 'bea', report: 'The member database is MySQL on the office server. It moves to Cloud SQL, and riders keep booking the whole time.',
      ask: 'What moves it?',
      before: sim([n('my', 'Office MySQL', 'taking bookings'), n('sql', 'Cloud SQL', 'empty', 'idle', true)], [e('my', 'sql', 0)]),
      options: [
        { id: 'dms', label: 'Database Migration Service', consequence: 'It copies the database, then keeps sending each new booking until you switch over. Riders never notice.', sim: sim([n('my', 'Office MySQL', 'still booking'), n('sql', 'Cloud SQL', 'in sync', 'good')], [e('my', 'sql', 3, 'good', 'changes')]) },
        { id: 'sts', label: 'Storage Transfer Service', consequence: 'It copies files to a bucket, not a live database into Cloud SQL.', sim: sim([n('my', 'Office MySQL'), n('sql', 'Cloud SQL', 'empty', 'bad')], [e('my', 'sql', 0, 'bad')]) },
        { id: 'bqdts', label: 'BigQuery Data Transfer Service', consequence: 'Its destination is BigQuery, not the app\'s Cloud SQL.', sim: sim([n('my', 'Office MySQL'), n('bq', 'BigQuery', 'wrong place', 'bad')], [e('my', 'bq', 1, 'bad')]) },
      ],
      correct: 'dms', why: 'A database to Cloud SQL, while the source keeps working: Database Migration Service replicates changes until the switch, for minimal downtime.' },
    { id: 'move-s3table', from: 'gus', report: 'The dock maker keeps ride files in Amazon S3. I need them as rows in a BigQuery table by 4:30 every night, not as files.',
      ask: 'What brings them in?',
      before: sim([n('s3', 'Dock maker, S3', 'nightly files'), n('bq', 'BigQuery rides_raw', 'empty', 'idle', true)], [e('s3', 'bq', 0)]),
      options: [
        { id: 'sts', label: 'Storage Transfer Service', consequence: 'The files land in a bucket. Something else must still load them into the table every night.', sim: sim([n('s3', 'Dock maker, S3'), n('gcs', 'Bucket', 'files, not rows', 'warn'), n('bq', 'rides_raw', 'empty', 'bad')], [e('s3', 'gcs', 2), e('gcs', 'bq', 0, 'bad', 'no load')]) },
        { id: 'bqdts', label: 'BigQuery Data Transfer Service from Amazon S3', consequence: 'One scheduled transfer reads S3 and loads the rows straight into rides_raw by 2:30.', sim: sim([n('s3', 'Dock maker, S3'), n('dts', 'Data Transfer Service', 'nightly', 'good'), n('bq', 'rides_raw', '1,412 rows by 2:30', 'good')], [e('s3', 'dts', 2, 'good'), e('dts', 'bq', 2, 'good')]) },
        { id: 'appliance', label: 'Transfer Appliance', consequence: 'A device in the post every night. The rows arrive days late.', sim: sim([n('s3', 'Dock maker, S3'), n('box', 'Appliance', 'in the post', 'bad')], [e('s3', 'box', 0, 'bad')]) },
      ],
      correct: 'bqdts', why: 'Amazon S3 usually means Storage Transfer Service, but that lands files in a bucket. The destination here is a table, and BigQuery Data Transfer Service reads S3 too.' },
    { id: 'move-blend', from: 'nell', report: 'Van logs sit on a file server, in the vendor\'s database and in Gus\'s spreadsheet. Join them, clean them, every night. Nobody here writes code.',
      ask: 'What builds that?',
      before: sim([n('fs', 'File server'), n('db', 'Vendor database'), n('sheet', 'Gus\'s sheet'), n('bq', 'van_trips', 'empty', 'idle', true)], []),
      options: [
        { id: 'fusion', label: 'Cloud Data Fusion', consequence: 'Point and click: three sources, a join, cleaning steps, one table, on a schedule. No code.', sim: sim([n('fs', 'File server'), n('db', 'Vendor database'), n('sheet', 'Gus\'s sheet'), n('df', 'Data Fusion', 'visual pipeline', 'good'), n('bq', 'van_trips', 'nightly', 'good')], [e('fs', 'df', 2, 'good'), e('db', 'df', 2, 'good'), e('sheet', 'df', 2, 'good'), e('df', 'bq', 2, 'good')]) },
        { id: 'dataflow', label: 'A Dataflow job', consequence: 'It can do all of it, in Java or Python. Nobody at Tycho writes either.', sim: sim([n('df', 'Dataflow', 'needs code', 'bad'), n('bq', 'van_trips', 'empty', 'bad')], [e('df', 'bq', 0, 'bad')]) },
        { id: 'bqdts', label: 'BigQuery Data Transfer Service', consequence: 'It loads supported sources on a schedule. It does not join three of them or clean.', sim: sim([n('dts', 'Data Transfer Service', 'one source each'), n('bq', 'van_trips', 'unjoined', 'warn')], [e('dts', 'bq', 1, 'warn')]) },
      ],
      correct: 'fusion', why: 'Many sources joined and cleaned by people who do not code: Cloud Data Fusion, with visual pipelines and 150+ connectors. Here its instance earns its keep.' },
    { id: 'move-stream', from: 'depot', report: 'From May, every bike streams each ride event as it happens, about one a second. Each must be checked and written within 5 seconds.',
      ask: 'What carries the stream?',
      before: only([tile('Ride events', '1 a second', { sub: 'deadline: 5 s each' })]),
      options: [
        { id: 'bqdts', label: 'BigQuery Data Transfer Service', consequence: 'It runs on a schedule. Events wait for the next run, hours, not seconds.', sim: only([tile('Event to table', 'up to 24 h', { tone: 'bad' })]) },
        { id: 'dataflow', label: 'A Dataflow streaming job', consequence: 'Each event is checked and written as it arrives, a second or two later.', sim: only([tile('Event to table', '2 s', { tone: 'good' })]) },
        { id: 'fusion', label: 'A Cloud Data Fusion batch pipeline', consequence: 'Each run first starts a fresh cluster. By then dozens of events are late.', sim: only([tile('Event to table', 'minutes', { tone: 'bad' })]) },
      ],
      correct: 'dataflow', why: 'Data in motion, handled within seconds: Dataflow, Google\'s managed stream and batch processing. A scheduled transfer waits for its next run.' },
    { id: 'move-regional', from: 'bea', report: 'Ride files land in a bucket that only BigQuery reads, in the same region. The city has no rule about copies. Smallest bill wins.',
      ask: 'Which location type for that bucket?',
      before: only([tile('Landing bucket', '?', { sub: 'read by BigQuery, same region' })]),
      options: [
        { id: 'multi', label: 'A multi-region', consequence: 'Copies across a large area that nobody reads from, at a higher price.', sim: only([tile('Storage price', 'higher', { tone: 'bad' })]) },
        { id: 'dual', label: 'A dual-region', consequence: 'Two copies and a replication charge on every write, for a rule nobody made.', sim: only([tile('Storage price', 'highest', { tone: 'bad' })]) },
        { id: 'regional', label: 'One region, next to BigQuery', consequence: 'The lowest storage price, no replication charge, and right next to its only reader.', sim: only([tile('Storage price', 'lowest', { tone: 'good' })]) },
      ],
      correct: 'regional', why: 'A region has the lowest storage price and no replication charge. Dual and multi regions pay for copies nobody asked for.' },
    { id: 'move-laptop', from: 'kofi', report: 'The city sent 40 rider survey files, 30 MB, to my laptop. They belong in our private bucket, as files, today. Once only.',
      ask: 'What copies them?',
      before: sim([n('pc', 'Kofi\'s laptop', '40 files, 30 MB', 'warn'), n('gcs', 'Private bucket', 'empty', 'idle', true)], [e('pc', 'gcs', 0)]),
      options: [
        { id: 'sts', label: 'A Storage Transfer Service job', consequence: 'It is built for more than a terabyte. Reading a laptop needs its agent software installed there first, all for 30 MB.', sim: sim([n('pc', 'Kofi\'s laptop', '40 files'), n('sts', 'Storage Transfer Service', 'agent not installed', 'warn'), n('gcs', 'Private bucket', 'empty', 'bad')], [e('pc', 'sts', 0, 'warn')]) },
        { id: 'gcloud-cp', label: 'One command: gcloud storage cp, from the laptop to the bucket', consequence: 'Kofi types one line. The 40 files are in the bucket a minute later, and nothing is left running.', sim: only([query('gcloud storage cp --recursive ./surveys gs://tycho-private/', 'Copied 40 files, 30 MB', { tone: 'good' })]) },
        { id: 'bqload', label: 'One command: bq load, from the laptop', consequence: 'It loads files as rows into a BigQuery table. Kofi wanted the files themselves, in a bucket.', sim: sim([n('pc', 'Kofi\'s laptop'), n('bq', 'BigQuery table', 'rows, not files', 'bad')], [e('pc', 'bq', 2, 'bad')]) },
      ],
      correct: 'gcloud-cp', why: 'A one-off copy of a few files from your own machine to a bucket is one command at the command line: gcloud storage cp. Google points transfers under 1 TB from your own site to gcloud storage, and Storage Transfer Service at more.' },
    { id: 'move-districts', from: 'ines', report: 'For the record, I keep a CSV on my laptop of which district each of the 60 stations sits in. I need it as a table, once.',
      ask: 'What gets it into BigQuery?',
      before: only([table('districts.csv', ['station', 'district'], [['Mill Lane', 'East'], ['Harbour St', 'Harbour']], { foot: '60 rows, on Ines\'s laptop.' })]),
      options: [
        { id: 'gcloud-cp', label: 'One command: gcloud storage cp, from the laptop', consequence: 'The file lands in a bucket, still a file. Ines asked for a table.', sim: only([tile('bikes.districts', 'no table', { sub: 'a file in a bucket', tone: 'bad' })]) },
        { id: 'bqdts', label: 'BigQuery Data Transfer Service', consequence: 'It runs scheduled loads from sources such as Cloud Storage or Google Ads. A file on a laptop is not one of them, and this load runs once.', sim: only([tile('Transfer source', 'not supported', { sub: 'a laptop', tone: 'bad' })]) },
        { id: 'bqload', label: 'One command: bq load, from the laptop into a table', consequence: 'One line names the file and its two columns. 60 rows land in bikes.districts, and nothing is left to run.', sim: only([query('bq load --source_format=CSV --skip_leading_rows=1 \\\n  bikes.districts ./districts.csv station:STRING,district:STRING', 'Loaded 60 rows', { tone: 'good' })]) },
      ],
      correct: 'bqload', why: 'A one-off file into a table is one command: bq load, which reads a local file or a gs:// path and loads it with the schema you give. A scheduled transfer is for loads that repeat from a supported source.' },
  ],
  clue: {
    scenario: 'Tycho needs [[ads]] spend [[into]] every morning, next to sign ups. The account is [[years]] and runs [[campaigns]]. [[nobody]] has time to build or run a pipeline.',
    phrases: [
      { id: 'ads', text: 'Google Ads', owner: 'bea', why: 'A source BigQuery Data Transfer Service already supports.' },
      { id: 'into', text: 'in a BigQuery table', owner: 'bea', alt: 'ines', why: 'The destination is a table, not a bucket: that rules out Storage Transfer Service.' },
      { id: 'years', text: 'three years old', owner: null, why: 'The account\'s age changes nothing about the move.' },
      { id: 'campaigns', text: '12 campaigns', owner: null, why: 'All campaigns come through one transfer.' },
      { id: 'nobody', text: 'Nobody at Tycho', owner: 'nell', why: 'No pipeline to build or run: the built in transfer, not Data Fusion.' },
    ],
    verdict: 'BigQuery Data Transfer Service for Google Ads, every morning.',
  },
};

// ---------- Level 4: load first, clean inside ----------

const CLEAN_SQL = 'SELECT DISTINCT ride_id, station, SAFE_CAST(minutes AS INT64) AS minutes FROM bikes.rides_raw';

const eltFirst: Idea = {
  id: 'elt-first',
  idea: 'ELT: load the raw rows, then clean with SQL inside BigQuery, so the evidence stays and anyone can rerun the cleaning. Clean before loading (ETL) only when something must never be stored.',
  runnerUp: 'Clean with Dataflow before loading',
  facts: ['A19', 'A21', 'A22', 'A23', 'A24', 'A27'],
  part: 'rides_raw kept as it came; a saved SQL query writes the clean rides table',
  attempt: {
    setup: 'Week 2. Last night\'s dock file has 1,412 rows: 32 sent twice after a signal drop, and 9 with N/A for minutes. Ines will rerun your count herself.',
    ask: 'Where does the cleaning happen?',
    before: only([rides('last night, as it came', [[5530, 'Mill Lane', 12], [5531, 'Harbour St', 18], [5531, 'Harbour St', 18], [5536, 'Quay', 'N/A']], { rowTone: { 2: 'bad' }, cellTone: { '3,2': 'bad' }, foot: '1,412 rows: 32 sent twice, 9 with N/A.' })]),
    options: [
      { id: 'dataflow', label: 'A Dataflow job cleans each file, then loads only clean rows',
        consequence: 'The table holds 1,380 clean rows. The 32 repeats and the N/A fixes happened inside Java code nobody at Tycho reads. Ines asks what was dropped; nobody can show her.',
        sim: sim([n('dock', 'Dock file', '1,412 rows'), n('df', 'Dataflow job', 'Java', 'warn'), n('bq', 'rides', '1,380 rows')], [e('dock', 'df', 2), e('df', 'bq', 2, 'warn')], 'Raw rows: not kept.',
          [tile('Rows Ines can check', '0 of 32 dropped', { tone: 'bad' })]) },
      { id: 'fusion', label: 'Cloud Data Fusion\'s Wrangler cleans on the way in',
        consequence: 'Click steps, no code, and only clean rows land. Ines can read the steps but not the 32 rows they removed, and an instance runs every night for one file.',
        sim: sim([n('dock', 'Dock file', '1,412 rows'), n('wr', 'Data Fusion Wrangler', 'instance', 'warn'), n('bq', 'rides', '1,380 rows')], [e('dock', 'wr', 2), e('wr', 'bq', 2, 'warn')], 'Raw rows: not kept.',
          [tile('Rows Ines can check', '0 of 32 dropped', { tone: 'bad' })]) },
      { id: 'elt', label: 'Load the raw rows into BigQuery, then clean with SQL',
        consequence: 'rides_raw keeps all 1,412 rows. A saved query drops the 32 repeats and leaves N/A blank. Ines reads the SQL, reruns it, and gets 1,380.',
        sim: sim([n('dock', 'Dock file', '1,412 rows'), n('raw', 'rides_raw', '1,412 rows, kept', 'good'), n('bq', 'rides', '1,380 rows', 'good')], [e('dock', 'raw', 2, 'good', 'load'), e('raw', 'bq', 2, 'good', 'SQL')], undefined,
          [query(CLEAN_SQL, 'Read 41 KB', { tone: 'good', result: { columns: ['rides'], rows: [[1380]] } })]) },
    ],
    correct: 'elt',
    runnerUp: 'dataflow',
    why: 'Load first, clean inside: the raw rows stay, and the cleaning is SQL anyone can read and rerun. That is ELT, which Google recommends for most teams. Cleaning before loading throws away the evidence Ines needs, and a Dataflow job adds code someone must keep running.',
  },
  incidents: [
    { id: 'elt-vans', recall: true, from: 'gus', report: 'Van logs spell one station three ways: Mill Ln, Mill Lane, MILL LANE. The spelling list changes weekly. I want last month refixed by 6:00.',
      ask: 'How do you set up the cleaning?',
      before: only([table('van logs', ['van', 'station'], [[3, 'Mill Ln'], [3, 'Mill Lane'], [5, 'MILL LANE']], { cellTone: { '0,1': 'warn', '2,1': 'warn' } })]),
      options: [
        { id: 'elt', label: 'Load raw, fix spellings with SQL in BigQuery', consequence: 'A new spelling is one more line of SQL, rerun over last month\'s raw rows. Done by 5:10.', sim: only([query('SELECT van, CASE WHEN UPPER(station) IN (\'MILL LN\', \'MILL LANE\') THEN \'Mill Lane\' ELSE station END AS station FROM vans.logs_raw', 'Read 2 MB', { tone: 'good', time: '5:10' })]) },
        { id: 'dataflow', label: 'Fix spellings in a Dataflow job before loading', consequence: 'Each new spelling is a code change, and last month must be fetched from the vans again.', sim: only([tile('Last month refixed', 'not by 6:00', { tone: 'bad' })]) },
        { id: 'etl', label: 'Fix spellings before loading, keep only clean rows', consequence: 'The raw spellings are gone. Next week\'s new rule has nothing to run on.', sim: only([tile('Raw rows kept', 'none', { tone: 'bad' })]) },
      ],
      correct: 'elt', why: 'When the rules change, rerun the SQL on raw rows already loaded. Nothing is fetched again.' },
    { id: 'elt-routes', from: 'kofi', report: 'The city\'s survey vendor sends each rider\'s full GPS route. We may keep only totals per district. A full route must never be stored, anywhere.',
      ask: 'How do the routes come in?',
      before: only([table('one route', ['rider', 'points'], [['r-2291', '412 GPS points, home to work']], { cellTone: { '0,1': 'bad' } })]),
      options: [
        { id: 'elt', label: 'Load raw, total by district with SQL', consequence: 'For a while, every full route sits in rides_raw. That breaks the one rule.', sim: only([tile('Full routes stored', '8,200', { tone: 'bad' })]) },
        { id: 'etlt', label: 'Drop the rider column first, then load and clean', consequence: 'The routes themselves still land. A route home is personal with or without a name.', sim: only([tile('Full routes stored', '8,200, no names', { tone: 'bad' })]) },
        { id: 'etl', label: 'Total by district on the way in, load only the totals', consequence: 'Routes are counted in flight and never written. Only district totals land.', sim: only([table('route_totals', ['district', 'trips'], [['East', 1210], ['Harbour', 3380]], { rowTone: { 0: 'good', 1: 'good' } })]) },
      ],
      correct: 'etl', why: 'Load first is the default, but here loading raw stores what must never be stored. Transform first, load only the result: ETL.' },
    { id: 'elt-cards', from: 'bea', report: 'The payment export carries full card numbers, which must never be stored. Everything else needs the usual cleaning: repeats out, N/A left blank.',
      ask: 'How does it come in?',
      before: only([table('payments, as exported', ['payment', 'card', 'amount'], [['p-5510', '4111 1111 1111 1111', '2.40'], ['p-5510', '4111 1111 1111 1111', '2.40']], { cellTone: { '0,1': 'bad', '1,1': 'bad' }, rowTone: { 1: 'warn' } })]),
      options: [
        { id: 'etl', label: 'Do all the cleaning before loading', consequence: 'The cards never land, but neither do the raw rows. Repeats vanish with no trace.', sim: only([tile('Raw rows to check', 'none', { tone: 'warn' })]) },
        { id: 'elt', label: 'Load everything raw, clean with SQL', consequence: 'Card numbers sit in the raw table. That is the one thing that must not happen.', sim: only([tile('Card numbers stored', '1,400', { tone: 'bad' })]) },
        { id: 'etlt', label: 'Drop the card column on the way in, load the rest raw, clean with SQL', consequence: 'No card number ever lands. The raw rows are kept, and the SQL removes repeats where anyone can see it.', sim: only([table('payments_raw', ['payment', 'amount'], [['p-5510', '2.40'], ['p-5510', '2.40']], { rowTone: { 1: 'warn' }, foot: 'Card column dropped in flight. Repeat removed later, in SQL.' })]) },
      ],
      correct: 'etlt', why: 'Only one column must go before loading. Drop it in flight, load the rest raw, then clean inside: ETLT, a light transform, a load, then the real transform.' },
    { id: 'elt-office', from: 'nell', report: 'Bea\'s office team will own cleaning the van contractor\'s invoices. Nobody there writes SQL or code. They want to click each step and see a preview.',
      ask: 'What do they use?',
      before: only([table('invoice', ['van', 'amount'], [[3, '$ 1,200.00 '], [5, '980']], { cellTone: { '0,1': 'warn' } })]),
      options: [
        { id: 'fusion', label: 'Cloud Data Fusion\'s Wrangler', consequence: 'They click a step on each column and watch a preview change. No code, no SQL.', sim: only([table('invoice, cleaned', ['van', 'amount'], [[3, 1200], [5, 980]], { rowTone: { 0: 'good' } })]) },
        { id: 'elt', label: 'SQL in BigQuery', consequence: 'Clear to anyone who writes SQL. Nobody on the office team does.', sim: only([tile('Office team', 'stuck', { tone: 'bad' })]) },
        { id: 'dataflow', label: 'A Dataflow job', consequence: 'Code, and nobody there writes it.', sim: only([tile('Office team', 'stuck', { tone: 'bad' })]) },
      ],
      correct: 'fusion', why: 'Wrangler is Data Fusion\'s visual tool: click cleaning steps on a preview sample, no code. When the people cleaning do not write SQL, it fits.' },
    { id: 'elt-live', from: 'gus', report: 'From May, rides stream in one a second. The live station map at the depot must show cleaned counts within 5 seconds of each ride ending.',
      ask: 'Where does the cleaning happen?',
      before: only([tile('Mill Lane, live', '7 bikes', { fresh: '5 s target' })]),
      options: [
        { id: 'elt', label: 'Load raw, clean with SQL each night', consequence: 'Clean by morning. The live map is a day behind.', sim: only([tile('Mill Lane, live', '7 bikes', { fresh: 'data from yesterday', tone: 'bad' })]) },
        { id: 'dataflow', label: 'A Dataflow streaming job cleans in flight', consequence: 'Each ride is checked and counted as it streams. The map is 2 seconds behind.', sim: only([tile('Mill Lane, live', '4 bikes', { fresh: '2 s ago', tone: 'good' })]) },
        { id: 'fusion', label: 'A Cloud Data Fusion batch run every hour', consequence: 'Each run starts a cluster first. The map is up to an hour behind.', sim: only([tile('Mill Lane, live', '9 bikes', { fresh: '58 min ago', tone: 'bad' })]) },
      ],
      correct: 'dataflow', why: 'Cleaning that must happen within seconds, on data in motion, is Dataflow\'s job. Load first wins when the answer can wait for the load.' },
    { id: 'elt-na', from: 'ines', report: 'For the record, your cleaning SQL turns N/A minutes into 0. My average ride is 13.2 minutes. Yours is 11.3.',
      ask: 'What should the SQL do with N/A?',
      before: only([query('SELECT AVG(IFNULL(SAFE_CAST(minutes AS INT64), 0)) FROM bikes.rides_raw', 'Read 12 KB', { tone: 'bad', result: { columns: ['avg_minutes'], rows: [[11.3]] } })]),
      options: [
        { id: 'zero', label: 'Keep turning N/A into 0', consequence: 'A 0 is a real ride length. The average stays wrong.', sim: only([tile('Average ride', '11.3 min', { tone: 'bad' })]) },
        { id: 'safecast', label: 'SAFE_CAST alone: N/A becomes blank', consequence: 'N/A becomes NULL, an unknown, and the average skips it.', sim: only([query('SELECT AVG(SAFE_CAST(minutes AS INT64)) FROM bikes.rides_raw', 'Read 12 KB', { tone: 'good', result: { columns: ['avg_minutes'], rows: [[13.2]] } })]) },
        { id: 'cast', label: 'CAST, so bad values stop the query', consequence: 'The first N/A stops the query with an error. No average at all.', sim: only([tile('Average ride', 'error', { tone: 'bad' })]) },
      ],
      correct: 'safecast', why: 'SAFE_CAST returns NULL when a value will not convert, and an unknown stays blank, never 0. Ines\'s 13.2 and yours now match.' },
  ],
  clue: {
    scenario: 'The count will be [[rerun]] from scratch, and every dropped row must be there to [[see]]. The dock file has [[rows]], lands [[time]], and holds [[nothing]].',
    phrases: [
      { id: 'rerun', text: 'rerun', owner: 'ines', why: 'The cleaning must be something she can run: SQL inside BigQuery.' },
      { id: 'see', text: 'see', owner: 'ines', why: 'Dropped rows must still exist somewhere: the raw rows are loaded and kept.' },
      { id: 'rows', text: '1,412 rows', owner: null, why: 'Any of the methods copes with 1,412 rows.' },
      { id: 'time', text: 'at 2:00', owner: null, why: 'When it lands does not decide where cleaning happens.' },
      { id: 'nothing', text: 'nothing private', owner: 'kofi', why: 'Nothing must be kept out, so loading everything raw is safe. No ETL step needed.' },
    ],
    verdict: 'ELT: load the raw rows, clean with SQL in BigQuery, keep both tables.',
  },
};

// ---------- Level 5: rules that check for you ----------

const qualityRules: Idea = {
  id: 'quality-rules',
  idea: 'Check data quality without code: a data quality scan runs your rules on a schedule and tells someone when one fails.',
  runnerUp: 'A Dataflow job that checks rows',
  facts: ['A22', 'A25', 'A26'],
  part: 'A data quality scan checks the clean rides table after every load',
  attempt: {
    setup: 'Week 3. Last Tuesday a dock update wrote no station for 212 rides, and nobody noticed for two days. Ines wants three things true every night: ride_id unique, minutes 0 to 600, a station on every ride.',
    ask: 'What checks it every night, without Nell?',
    before: only([
      rides('Tuesday\'s rides', [[6120, 'Mill Lane', 11], [6121, null, 15], [6122, null, 8]], { cellTone: { '1,1': 'bad', '2,1': 'bad' } }),
      tile('Rides with no station', '212', { fresh: 'found 2 days late', tone: 'bad' })]),
    options: [
      { id: 'profile', label: 'A data profile scan',
        consequence: 'It reports what the data looks like: station 15% null today. It holds no rule, so it never says that is wrong, and nobody is told.',
        sim: only([table('profile: rides', ['column', 'null %', 'min', 'max'], [['station', '15%', null, null], ['minutes', '0%', 1, 94]], { cellTone: { '0,1': 'warn' }, foot: 'A description, not a verdict.' })]) },
      { id: 'scan', label: 'A data quality scan in Knowledge Catalog (was Dataplex), with three rules',
        consequence: 'You pick a uniqueness rule, a range rule and a null check from a list. The scan runs on a schedule after the nightly load and emails Nell when a rule fails. No code.',
        sim: only([table('quality scan: rides, Tuesday', ['rule', 'passing', 'result'], [['ride_id unique', '100%', 'pass'], ['minutes 0 to 600', '100%', 'pass'], ['station not null', '85%', 'FAIL']], { rowTone: { 0: 'good', 1: 'good', 2: 'bad' }, foot: 'Email to Nell at 2:14.' })]) },
      { id: 'dataflow', label: 'A Dataflow job that checks each row',
        consequence: 'It works, once someone writes it in Java or Python. Every new rule is a code change, and the job is one more thing to keep running.',
        sim: sim([n('bq', 'rides'), n('df', 'Dataflow check job', 'code to maintain', 'warn'), n('nell', 'Nell', 'on call for it', 'warn')], [e('bq', 'df', 2), e('df', 'nell', 1, 'warn')]) },
    ],
    correct: 'scan',
    runnerUp: 'dataflow',
    why: 'Rules you pick, run on a schedule, with an email when one fails: a data quality scan, with no code. A Dataflow job can check rows too, but someone writes and keeps it. A profile describes the data; it does not judge it.',
  },
  incidents: [
    { id: 'dq-payments', recall: true, from: 'bea', report: 'Two payments of minus $4.50 slipped into last week\'s revenue. Amounts must be above zero and each payment_id must appear once. Tell me that morning.',
      ask: 'What catches it next time?',
      before: only([table('payments', ['payment_id', 'amount'], [['p-7001', '4.50'], ['p-7002', '-4.50']], { cellTone: { '1,1': 'bad' } })]),
      options: [
        { id: 'scan', label: 'A quality scan: a range rule and a uniqueness rule, daily', consequence: 'The morning a negative amount lands, the range rule fails and Bea gets the email.', sim: only([table('quality scan: payments', ['rule', 'result'], [['amount above 0', 'FAIL'], ['payment_id unique', 'pass']], { rowTone: { 0: 'bad', 1: 'good' } })]) },
        { id: 'profile', label: 'A profile scan', consequence: 'It shows a minimum of minus 4.50, to anyone who looks. Nobody is told.', sim: only([tile('Min amount', '-4.50', { tone: 'warn' })]) },
        { id: 'dataflow', label: 'A Dataflow job that checks payments', consequence: 'It works after someone writes it. Two rules do not need code.', sim: only([tile('Code to maintain', '1 job', { tone: 'warn' })]) },
      ],
      correct: 'scan', why: 'Two plain rules, every morning, with an alert: a range check and a uniqueness check in a scheduled data quality scan.' },
    { id: 'dq-weather', from: 'gus', report: 'The new weather table landed at 4:00. Nobody knows yet which columns are often empty or what a normal wind speed is. Rules come later.',
      ask: 'What do you run first?',
      before: only([table('weather', ['hour', 'wind', 'rain'], [['04:00', null, '10%'], ['05:00', 22, null]], { cellTone: { '0,1': 'warn', '1,2': 'warn' } })]),
      options: [
        { id: 'profile', label: 'A data profile scan', consequence: 'Null shares, ranges and common values for every column, plus suggested rules to start from.', sim: only([table('profile: weather', ['column', 'null %', 'max'], [['wind', '4%', 61], ['rain', '0.5%', '90%']], { rowTone: { 0: 'good', 1: 'good' } })]) },
        { id: 'scan', label: 'A quality scan', consequence: 'A scan needs rules, and nobody knows yet what the rules should be.', sim: only([tile('Rules written', '0', { tone: 'warn' })]) },
        { id: 'dataflow', label: 'A Dataflow job that checks rows', consequence: 'Code for rules nobody has decided yet.', sim: only([tile('Rules written', '0', { tone: 'bad' })]) },
      ],
      correct: 'profile', why: 'First learn what normal looks like. A profile scan describes the table and can recommend rules; the quality scan comes after.' },
    { id: 'dq-stream', from: 'depot', report: 'Ride events now stream in, one a second. A bad event must be set aside before it reaches the live map, within 5 seconds.',
      ask: 'What checks them?',
      before: only([tile('Bad events on the live map', '3 today', { tone: 'bad' })]),
      options: [
        { id: 'scan', label: 'A quality scan on the table', consequence: 'It checks the table after events land. The bad ones are already on the map.', sim: only([tile('Bad events on the map', 'still shown', { tone: 'bad' })]) },
        { id: 'dataflow', label: 'A Dataflow streaming job that checks each event in flight', consequence: 'Each event is tested as it streams. Bad ones go to a side table; the map never sees them.', sim: only([tile('Bad events on the map', '0', { sub: '3 set aside', tone: 'good' })]) },
        { id: 'profile', label: 'A profile scan', consequence: 'A description of yesterday. The map is wrong today.', sim: only([tile('Bad events on the map', 'still shown', { tone: 'bad' })]) },
      ],
      correct: 'dataflow', why: 'A scan checks a table after the data lands. When the check must happen on data in motion, before it lands, that is a Dataflow job.' },
    { id: 'dq-threshold', from: 'ines', report: 'For the record, 3 of 9,000 nightly rides come from the test dock with no station. I accept up to 1%. Your station rule fails every night.',
      ask: 'What do you change?',
      before: only([table('station not null', ['night', 'passing', 'result'], [['Mon', '99.97%', 'FAIL'], ['Tue', '99.97%', 'FAIL']], { rowTone: { 0: 'bad', 1: 'bad' }, foot: 'threshold: 100%' })]),
      options: [
        { id: 'remove', label: 'Delete the station rule', consequence: 'No more false alarms, and no alarm when 212 rides lose their station again.', sim: only([tile('Station rule', 'gone', { tone: 'bad' })]) },
        { id: 'threshold', label: 'Set the rule\'s threshold to 99%', consequence: '99.97% passing is above 99%, so the rule passes. A real failure still trips it.', sim: only([table('station not null', ['night', 'passing', 'result'], [['Wed', '99.97%', 'pass']], { rowTone: { 0: 'good' }, foot: 'threshold: 99%' })]) },
        { id: 'profile', label: 'Swap the rule for a profile scan', consequence: 'A profile reports, never fails. Ines loses the check she asked for.', sim: only([tile('Station check', 'none', { tone: 'bad' })]) },
      ],
      correct: 'threshold', why: 'A row rule fails only when the share of passing rows falls below its threshold. Set it to what Ines accepts and the rule keeps its teeth.' },
    { id: 'dq-fix', from: 'nell', report: 'The uniqueness rule failed: 32 ride_ids appear twice in the clean table. The scan told me at 2:14. What actually removes them?',
      ask: 'What fixes the table?',
      before: only([rides('rides, clean table', [[5531, 'Harbour St', 18], [5531, 'Harbour St', 18]], { rowTone: { 1: 'bad' } })]),
      options: [
        { id: 'rerun', label: 'Run the scan again', consequence: 'Same table, same 32 repeats, same failure.', sim: only([tile('ride_id unique', 'FAIL', { tone: 'bad' })]) },
        { id: 'sql', label: 'Fix the cleaning SQL to drop repeats, and rerun it', consequence: 'The clean table is rebuilt from rides_raw with SELECT DISTINCT. The next scan passes.', sim: only([query(CLEAN_SQL, 'Read 41 KB', { tone: 'good', result: { columns: ['rides'], rows: [[1380]] } })]) },
        { id: 'threshold', label: 'Lower the threshold so it passes', consequence: 'The rule goes quiet. The 32 repeats stay in Ines\'s count.', sim: only([tile('Ride count', '1,412', { sub: 'Ines: 1,380', tone: 'bad' })]) },
      ],
      correct: 'sql', why: 'A scan reports; it never changes data. The fix belongs in the cleaning step, which you can rerun on the raw rows.' },
    { id: 'dq-email', from: 'nell', report: 'I will not open a console every morning. If a rule fails at night, tell me by 6:00, by email. How many parts is that?',
      ask: 'What do you set up?',
      before: only([tile('Nell checks the scan', 'by hand', { tone: 'warn' })]),
      options: [
        { id: 'dashboard', label: 'A tile Gus checks at 5:00', consequence: 'A person is the alarm, every day.', sim: only([tile('Parts', '1 person', { tone: 'bad' })]) },
        { id: 'notify', label: 'Turn on the scan\'s email report for failures', consequence: 'A failed rule sends Nell an email. Zero new parts.', sim: only([tile('Parts', '0 new', { sub: 'email at 2:14', tone: 'good' })]) },
        { id: 'dataflow', label: 'A Dataflow job that emails on failure', consequence: 'A whole new job to send one email.', sim: only([tile('Parts', '1 new job', { tone: 'bad' })]) },
      ],
      correct: 'notify', why: 'Data quality scans can email a report when a score falls below a target or a job fails. The cheapest part is the one you do not add.' },
  ],
  clue: {
    scenario: 'Every night the checks must hold [[unique]], with [[nocode]]. The rides table [[size]], and the dock maker [[vendor]].',
    phrases: [
      { id: 'unique', text: 'ride_id unique and a station on every ride', owner: 'ines', why: 'Two plain rules: a uniqueness check and a null check.' },
      { id: 'nocode', text: 'no code, and an email if a rule fails', owner: 'nell', why: 'Rules picked from a list, with an email: a data quality scan, not a Dataflow job.' },
      { id: 'size', text: 'grows by 1,400 rows a night', owner: null, why: 'Size does not change which tool checks it.' },
      { id: 'vendor', text: 'is in Denmark', owner: null, why: 'Where the dock maker sits changes nothing about the check.' },
    ],
    verdict: 'A data quality scan with a uniqueness rule and a null check, scheduled after the nightly load, emailing Nell.',
  },
};

// ---------- Launch: The Intake, one count Ines can rerun ----------

// Game prices: monthly, scaled for Tycho Bikes' 60 docks and one app. Real prices depend on volume and region.

// The coupling: each way in leaves the dock rides in one place, and each cleaning step reads from one place.
// BigQuery Data Transfer Service and the office script leave rows in a table; Storage Transfer Service and the
// appliance leave files in a bucket. A cleaning step that reads the other place has nothing to work on.
const LANDS: Record<string, 'table' | 'bucket'> = { script: 'table', bqdts: 'table', sts: 'bucket', appliance: 'bucket' };
const READS: Record<string, 'table' | 'bucket'> = { sql: 'table', loadsql: 'bucket', fusion: 'bucket', dataflow: 'bucket' };
const READER: Record<string, string> = { loadsql: 'the nightly load', fusion: 'Data Fusion', dataflow: 'the Dataflow job' };
/** The cleaning step reads what the way in leaves behind. */
const joined = (p: Picks) => !p.move || !p.clean || LANDS[p.move] === READS[p.clean];

/** What the count looks like for these picks, for the result tile. */
function countOf(p: Picks): { ours: string; ines: string; ok: boolean } {
  if (p.move === 'appliance') return { ours: '31,060', ines: '40,880', ok: false };
  if (!joined(p)) return { ours: 'no rows', ines: '40,880', ok: false };
  if (p.format === 'csv') return { ours: '44,010', ines: '40,880', ok: false };
  if (p.format === 'ndjson') return { ours: '39,500', ines: '40,880', ok: false };
  if (p.clean === 'dataflow') return { ours: '40,880', ines: 'cannot check', ok: false };
  if (p.check === 'none' || p.check === 'eyes') return { ours: '40,880', ines: '900 in no district', ok: false };
  return { ours: '40,880', ines: '40,880', ok: true };
}

const NAMES: Record<string, string> = {
  bqdts: 'BigQuery Data Transfer Service', sts: 'Storage Transfer Service', sql: 'SQL in BigQuery', loadsql: 'a nightly load and SQL',
  scan: 'a quality scan',
};

const STS_TIP = 'Storage Transfer Service keeps the files, so a second step must read them. BigQuery Data Transfer Service reads S3 and writes the raw table in one.';
const FUSION_TIP = 'Data Fusion runs an instance for one nightly file. A nightly load and saved SQL clean the same rows for $25.';

function intakeSim(spec: LaunchSpec, p: Picks, v: Verdict | null): Sim {
  const opt = (k: string) => spec.columns.find(c => c.key === k)!.options.find(o => o.id === p[k]);
  const tone = (ok: boolean | undefined) => (v ? (ok ? 'good' as const : 'bad' as const) : undefined);
  const c = countOf(p);
  const ok = v ? !!v.marks.ines?.ok : undefined;
  const flow = v ? 2 : 0;
  const node = (id: string, key: string, blank: string) => {
    const o = opt(key);
    return n(id, o?.short ?? blank, o ? `$${o.cost} a month` : 'not picked', undefined, !o);
  };
  return {
    nodes: [
      n('docks', 'Dock files', 'Amazon S3, nightly CSV'),
      { ...node('app', 'format', 'App export'), meter: opt('format') ? 'nightly' : 'pick a format' },
      node('move', 'move', 'Dock files in'),
      node('clean', 'clean', 'Clean'),
      node('check', 'check', 'Check'),
      n('rides', 'rides table', v ? c.ours : 'waiting', tone(ok)),
    ],
    edges: [
      e('docks', 'move', flow, v ? 'good' : 'idle'),
      e('move', 'clean', flow, v ? (p.move === 'appliance' || !joined(p) ? 'bad' : 'good') : 'idle'),
      e('app', 'clean', flow, v ? (p.format === 'avro' ? 'good' : 'bad') : 'idle'),
      e('clean', 'rides', flow, tone(ok) ?? 'idle'),
      e('check', 'rides', v ? 1 : 0, v ? (p.check === 'scan' || p.check === 'dfcheck' ? 'good' : 'bad') : 'idle', 'checks'),
    ],
    art: v ? [tile('Rides, last month', c.ours, { sub: `Ines: ${c.ines}`, tone: c.ok ? 'good' : 'bad' })] : undefined,
  };
}

const launch: LaunchSpec = {
  brief: 'Ines will count last month\'s rides herself. Each night the 60 docks write the day\'s rides as CSV files to the dock maker\'s Amazon S3 bucket, and some files arrive twice. The app exports its rides in whatever format you ask for; each ride carries a list of stops. Nobody at Tycho writes code, and nobody is up at 2:00.',
  checks: {
    ines: 'For the record: I rerun your count from the raw rows and get the same number, district by district.',
    nell: 'We can run it ourselves. No code to babysit, no person up at 2:00.',
    bea: 'Under $150 a month, at game prices. A bike costs $800; I would rather buy bikes.',
  },
  budget: 150,
  // Option order is fixed so the canvas does not jump, and set so neither first nor last is a winning habit.
  // Three designs pass: the transfer to a table with SQL (par), or files kept in a bucket and read by a nightly load or by Data Fusion.
  columns: [
    { key: 'move', title: 'Bring the dock files in', options: [
      { id: 'script', name: 'A copy script on the office PC', short: 'Office PC script', desc: 'A script on the office PC copies the night\'s files from S3 at 2:00 and loads their rows into a raw table. Free, as long as the PC is on and someone fixes the script when it stops.', cost: 0, managed: 1 },
      { id: 'bqdts', name: 'BigQuery Data Transfer Service from Amazon S3', short: 'BigQuery Data Transfer', desc: 'A managed transfer reads the night\'s files from S3 and loads the rows straight into a raw table in BigQuery, on a schedule. The destination is a table. No copy of the files is kept in Google Cloud.', cost: 20, managed: 3 },
      { id: 'appliance', name: 'Transfer Appliance', short: 'Transfer Appliance', desc: 'Google ships a storage device; you copy files onto it and post it back, and Google puts them in your bucket. Built for hundreds of terabytes over a slow line, not for one night of rides.', cost: 600, managed: 1 },
      { id: 'sts', name: 'Storage Transfer Service to your bucket', short: 'Storage Transfer', desc: 'Copies the night\'s files from S3 into your Cloud Storage bucket on a schedule, and keeps them exactly as they came. It loads nothing into a table.', cost: 35, managed: 2 },
    ] },
    { key: 'format', title: 'App export format', options: [
      { id: 'csv', name: 'CSV', short: 'CSV', desc: 'Plain text, one line per record. It has no way to hold a list, so the app writes one line per stop.', cost: 0, managed: 1 },
      { id: 'avro', name: 'Avro', short: 'Avro', desc: 'A binary file that carries its own schema. BigQuery reads the column types from the file and guesses nothing. Each list of stops stays one list.', cost: 0, managed: 2 },
      { id: 'ndjson', name: 'JSON lines, schema auto-detect', short: 'JSON lines', desc: 'One ride per line, with its list of stops. BigQuery guesses each column\'s type from a sample of up to 500 rows.', cost: 0, managed: 2 },
    ] },
    { key: 'clean', title: 'Clean the rows', options: [
      { id: 'dataflow', name: 'A Dataflow job reads the bucket and cleans', short: 'Dataflow job', desc: 'Code someone writes in Java or Python. It reads the night\'s files from your bucket, drops repeats, fixes N/A and loads only clean rows.', cost: 60, managed: 1 },
      { id: 'sql', name: 'SQL on a raw table in BigQuery', short: 'SQL on the raw table', desc: 'A saved SQL query reads the raw table and writes the clean one: repeats out, N/A left blank. The raw table stays. Anyone can read and rerun the SQL.', cost: 25, managed: 2 },
      { id: 'fusion', name: 'Cloud Data Fusion reads the bucket, Wrangler cleans', short: 'Data Fusion', desc: 'Click cleaning steps in a visual tool, no code. The pipeline reads the night\'s files from your bucket and loads only clean rows. Its instance bills by the hour all month.', cost: 1100, managed: 3 },
      { id: 'loadsql', name: 'A nightly load from the bucket, then SQL', short: 'Bucket load, then SQL', desc: 'A scheduled load copies the night\'s files from your bucket into a raw table, free. Then the same saved SQL writes the clean table.', cost: 25, managed: 2 },
    ] },
    { key: 'check', title: 'Check every night', options: [
      { id: 'none', name: 'No checks', short: 'No checks', desc: 'Trust the files. Whatever arrives goes into the count.', cost: 0, managed: 0 },
      { id: 'scan', name: 'Data quality scan in Knowledge Catalog (was Dataplex)', short: 'Quality scan', desc: 'Rules you pick from a list: ride_id unique, minutes 0 to 600, a station on every ride. Runs on a schedule after the nightly load and emails Nell if a rule fails. No code.', cost: 30, managed: 3 },
      { id: 'dfcheck', name: 'A Dataflow job that checks each row', short: 'Dataflow checks', desc: 'Code that tests every row and writes failures to a table. Someone keeps it running and changes it when a rule changes.', cost: 140, managed: 1 },
      { id: 'eyes', name: 'Gus checks the dashboard at 5:00', short: 'Gus looks at 5:00', desc: 'Gus looks at the ride count tile before the vans leave and says if it looks wrong.', cost: 0, managed: 0 },
    ] },
  ],
  // Unit 1 is the first launch: each column asks what to weigh, never the answer.
  asks: {
    move: 'Does this leave the night\'s rides as files in a bucket, or as rows in a table? And who fixes it if it stops at 2:00?',
    format: 'Each app ride carries a list of stops. At 2:00, with nobody awake, would BigQuery have to guess any column\'s type?',
    clean: 'What does this step read, and does your first step leave it there? If Ines doubts a dropped row, can she see the rule and the row?',
    check: 'A dock update can blank a column on any night. Who hears about it, and does a person have to look?',
  },
  unused: () => [],
  judge(p: Picks): Verdict {
    const cost = (k: string) => launch.columns.find(c => c.key === k)!.options.find(o => o.id === p[k])?.cost ?? 0;
    const bill = cost('move') + cost('format') + cost('clean') + cost('check');

    // Every reason Ines fails, in order; the lane is the worst of them.
    const rank: Record<string, number> = { same: 0, blind: 1, off: 2, none: 3, late: 4 };
    const fails: string[] = [];
    let lane = 'same';
    const fail = (why: string, l: string) => { fails.push(why); if (rank[l] > rank[lane]) lane = l; };
    const linked = joined(p);
    if (p.move === 'appliance') fail('Files come by post, weeks late.', 'late');
    if (!linked && READS[p.clean ?? ''] === 'table') fail('Files sit in a bucket, and nothing loads them for the SQL.', 'none');
    else if (!linked) fail(`${p.move === 'script' ? 'The office script' : 'The transfer'} writes rows, so ${READER[p.clean ?? '']} finds no files to read.`, 'none');
    if (p.format === 'csv') fail('CSV has no lists, so each app ride counts once per stop.', 'off');
    else if (p.format === 'ndjson') fail('A guessed JSON type broke night 9, and its app rides are missing.', 'off');
    if (linked && p.clean === 'dataflow') fail('Its rules are code nobody here reads, so Ines cannot see why rows went.', 'blind');
    if (p.check === 'none' || p.check === 'eyes') fail('Night 12 lost the station on 900 rides, and nothing caught it.', 'off');

    const kept = p.clean === 'fusion' ? 'Dock files kept in your bucket, Wrangler steps she can read and rerun on them'
      : p.clean === 'loadsql' ? 'Dock files kept in your bucket, loaded raw, cleaned in SQL she can rerun'
      : 'Raw rows kept in a table, cleaned in SQL she can rerun';
    const caught = p.check === 'dfcheck' ? 'the Dataflow checks stop' : 'a scan stops';
    const ines: Mark = fails.length ? { ok: false, why: fails.join(' ') } : { ok: true, why: `${kept}, and ${caught} a bad night. Her 40,880 matches ours.` };

    // Every reason Nell fails.
    const chores: string[] = [];
    if (p.move === 'script') chores.push('The office PC must stay on, and someone fixes the script when it stops.');
    if (p.move === 'appliance') chores.push('Someone copies files onto a device and posts it, every time.');
    if (p.clean === 'dataflow') chores.push('The Dataflow cleaning job is code, and nobody at Tycho writes code.');
    if (p.check === 'dfcheck') chores.push('The Dataflow check job is more code to run and change.');
    if (p.check === 'eyes') chores.push('Gus checks a tile at 5:00 every day. A person is the check.');
    const parts = [NAMES[p.move ?? ''], NAMES[p.clean ?? ''], NAMES[p.check ?? '']].filter(Boolean).join(', ');
    const nell: Mark = chores.length ? { ok: false, why: chores.join(' ') }
      : p.check === 'none' ? { ok: true, why: 'Nothing to run, because nothing checks. Simple, if the count can be wrong.' }
      : p.clean === 'fusion' ? { ok: true, why: 'No code: Data Fusion is point and click. Its instance is one more thing to pay for, not to babysit.' }
      : { ok: true, why: `Managed parts, no code: ${parts}. Nobody is up at 2:00.` };

    return { bill, marks: { ines, nell }, lane };
  },
  kicker: 'Week 3 · The Intake',
  twist: 'some dock files arrive twice, and Ines reruns the count herself',
  diagramLabel: 'The Intake. Dashed parts are not picked yet.',
  sim: (p, v) => intakeSim(launch, p, v),
  laneAxis: 'whether Ines gets the same count',
  lanes: [
    { id: 'same', label: 'Ines gets the same count', test: v => v.lane === 'same' },
    { id: 'off', label: 'Her count differs', test: v => v.lane === 'off' },
    { id: 'blind', label: 'She cannot rerun it', test: v => v.lane === 'blind' },
    { id: 'none', label: 'Parts do not connect', test: v => v.lane === 'none' },
    { id: 'late', label: 'Weeks of rides missing', test: v => v.lane === 'late' },
  ],
  outcome: v => (v.marks.ines?.ok ? 'Ines gets the same count.' : 'Ines does not get the same count.'),
  share: {
    headline: ['I built one ride count', 'the city can rerun'],
    sub: ['Three counts that never agreed,', 'now one, checked every night.'],
    parts: ['BigQuery Data Transfer Service', 'Avro', 'BigQuery', 'Knowledge Catalog'],
    post: 'I built one ride count the city can rerun for itself in a study game about Google Cloud data: raw rows kept, cleaned in SQL, checked every night.',
  },
  cheapHint(p) {
    const tips = [p.move === 'sts' ? STS_TIP : '', p.clean === 'fusion' ? FUSION_TIP : ''].filter(Boolean);
    return tips.length ? tips.join(' ') : null;
  },
};

// ---------- Peaks: each level ends with the part it built, under load ----------

const peaks: Record<string, Level['peak']> = {
  'intake-1': {
    by: 'gus', title: 'Monday, 5:00',
    text: 'Overnight the workshop uploads 212 photos and the docks send 1,380 rides. Photos land as files in the bucket, rides as rows. My 5:00 count never waits on a picture.',
    sim: sim([n('shop', 'Workshop', '212 photos'), n('gcs', 'Cloud Storage', '212 files', 'good'), n('dock', 'Docks', '1,380 rides'), n('bq', 'BigQuery rides', '1,380 rows', 'good')],
      [e('shop', 'gcs', 3, 'good'), e('dock', 'bq', 3, 'good')], undefined, [tile('Rides by 5:00', '1,380', { fresh: 'Updated 4:12', tone: 'good' })]),
  },
  'intake-2': {
    by: 'ines', title: 'Night 9',
    text: 'Night 9: a 12.5 minute ride, a promo code nobody has used before, 1,412 app rides. The Avro file says exactly what each column is. The load does not blink.',
    sim: only([table('app rides, night 9', ['ride_id', 'minutes', 'promo'], [[8112, 12.5, 'SPRING'], [8113, 7, null]], { rowTone: { 0: 'good' } }), tile('App rides, night 9', '1,412', { sub: 'loaded, nothing guessed', tone: 'good' })]),
  },
  'intake-3': {
    by: 'bea', title: 'Holiday weekend',
    text: 'Bea runs 12 ad campaigns over a holiday weekend. Each morning by 6:00 the spend is in BigQuery next to the sign ups. Not one number typed by hand.',
    sim: sim([n('ads', 'Google Ads', '12 campaigns'), n('dts', 'Data Transfer Service', 'daily', 'good'), n('bq', 'BigQuery', 'spend + sign ups', 'good')],
      [e('ads', 'dts', 3, 'good'), e('dts', 'bq', 3, 'good')], undefined, [tile('Cost per sign up', '$20', { sub: 'a fortieth of a bike', fresh: 'Updated 5:40', tone: 'good' })]),
  },
  'intake-4': {
    by: 'ines', title: 'Week 2, Friday',
    text: 'Ines reruns the cleaning SQL on rides_raw from her own laptop: 1,412 rows in, 32 repeats out, 9 unknowns left blank. Her count is 1,380, and so is ours.',
    sim: only([query(CLEAN_SQL, 'Read 41 KB', { tone: 'good', result: { columns: ['rides'], rows: [[1380]] } }), tile('Ines\'s count', '1,380', { sub: 'ours: 1,380', tone: 'good' })]),
  },
  'intake-5': {
    by: 'nell', title: 'Wednesday, 2:14',
    text: 'A dock update writes no station for 140 rides. At 2:14 the null check fails and Nell gets the email. The dock maker resends the files by 4:00, and the vans leave at 5:00.',
    sim: only([table('quality scan: rides, Wednesday', ['rule', 'result'], [['ride_id unique', 'pass'], ['minutes 0 to 600', 'pass'], ['station not null', 'FAIL, then pass at 4:05']], { rowTone: { 0: 'good', 1: 'good', 2: 'warn' } })]),
  },
};

const levels: Level[] = [
  { id: 'intake-1', title: 'Three kinds of file', hook: 'Three kinds of file came in overnight: dock rides, app rides and workshop photos. Vans leave at 5:00. Where does each one go?', hookBy: 'gus', symptom: 'Three files, three shapes, nowhere to put them', idea: shapes, peak: peaks['intake-1'] },
  { id: 'intake-2', title: 'The file that knows its columns', hook: 'For the record, I counted 1,380 app rides last night. Your table says 4,140. Every ride is there three times.', hookBy: 'ines', symptom: 'App rides counted three times', idea: selfSchema, peak: peaks['intake-2'] },
  { id: 'intake-3', title: 'Name the destination', hook: 'I type yesterday\'s ad spend in by hand every morning. One slip and a sign up costs five bikes.', hookBy: 'bea', symptom: 'Ad spend typed in by hand', idea: transfer, peak: peaks['intake-3'] },
  { id: 'intake-4', title: 'Load first, clean inside', hook: 'For the record, I will rerun your count myself. Show me every row you dropped, and why.', hookBy: 'ines', symptom: '32 rides sent twice, 9 with N/A', idea: eltFirst, peak: peaks['intake-4'] },
  { id: 'intake-5', title: 'Rules that check for you', hook: 'Three checks every morning, done by me? That is three parts with my name on them. Build zero.', hookBy: 'nell', symptom: '212 rides with no station, found two days late', idea: qualityRules, peak: peaks['intake-5'] },
];

// ---------- Change order: one fact changes after the launch passes ----------

const changes: ChangeOrder[] = [
  { id: 'auditor', by: 'ines', text: 'For the record, the city auditor wants the dock files kept exactly as they arrived, as files, for the life of the contract.',
    dropTips: [STS_TIP],
    checks: { ines: 'For the record: I rerun your count from the raw rows and get the same number, and the original dock files are kept as files.' },
    judge(p, v) {
      const ines = v.marks.ines!;
      if (p.move === 'bqdts') {
        const why = 'No copy of the dock files was kept in Google Cloud for the auditor.';
        return { ...v, lane: v.lane === 'same' ? 'blind' : v.lane, marks: { ...v.marks, ines: { ok: false, why: ines.ok ? 'The count matches, but the transfer kept rows, not files. No copy of the dock files is kept in Google Cloud for the auditor.' : `${ines.why} ${why}` } } };
      }
      return v;
    } },
];

// ---------- Tycho's map: The Intake, parts dashed until their level is done ----------

function intakeCloud(done: string[], launched: boolean): { title: string; sim: Sim }[] {
  const has = (id: string) => done.includes(id);
  const part = (id: string, level: string, label: string, built: string) =>
    n(id, label, has(level) ? built : 'not built', has(level) ? 'good' : undefined, !has(level));
  const live = has('intake-3') && has('intake-4');
  return [{
    title: 'The Intake',
    sim: {
      nodes: [
        n('docks', 'Docks and app', '60 stations, 900 bikes'),
        part('photos', 'intake-1', 'Cloud Storage', 'workshop photos'),
        part('app', 'intake-2', 'App export', 'Avro'),
        part('move', 'intake-3', 'Data Transfer Service', 'nightly'),
        part('clean', 'intake-4', 'rides_raw to rides', 'SQL'),
        part('scan', 'intake-5', 'Quality scan', 'after the nightly load'),
      ],
      edges: [
        e('docks', 'photos', has('intake-1') ? 1 : 0, has('intake-1') ? 'good' : 'idle'),
        e('docks', 'move', has('intake-3') ? 2 : 0, has('intake-3') ? 'good' : 'idle'),
        e('app', 'clean', has('intake-2') && has('intake-4') ? 2 : 0, has('intake-2') && has('intake-4') ? 'good' : 'idle'),
        e('move', 'clean', live ? 2 : 0, live ? 'good' : 'idle'),
        e('scan', 'clean', has('intake-5') ? 1 : 0, has('intake-5') ? 'good' : 'idle', 'checks'),
      ],
      log: launched ? 'One count, 40,880. Ines gets the same.' : undefined,
    },
  }];
}

export const intake: Unit = {
  id: 'intake',
  number: 1,
  title: 'The Intake',
  subtitle: 'getting data in clean',
  course: 'Associate Data Practitioner',
  levels,
  launch,
  changes,
  launchLine: 'For the record, in three weeks I count last month\'s rides myself. If my number matches yours, we talk renewal.',
  cloud: intakeCloud,
};
