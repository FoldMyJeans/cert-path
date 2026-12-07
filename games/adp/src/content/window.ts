import type { Cell, ChangeOrder, Idea, LaunchSpec, Level, Mark, Picks, Sim, Tone, Unit, Verdict } from '../engine/types';
import { n, e, sim, only, table, query, tile } from './kit';

// Unit 4 of the Associate Data Practitioner course: The City Window, exam section 4 (data management).
// Weeks 10 to 12. The first share with the city carries names; Ines sends it back because she wants less.
// Every wrong option in an attempt is the right answer somewhere in this unit. Facts D1 to D36 are in facts-window.ts.

const who = (rows: Cell[][], o: Parameters<typeof table>[3] = {}) => table('Who has what', ['who', 'role', 'on'], rows, o);
const t = (title: string, value: string, tone: Tone, sub?: string) => tile(title, value, { tone, sub });

// ---------- Level 1: where it runs, where it lives ----------

const reach = (tone: Tone) => table('What the van contractor can reach', ['dataset', 'holds', 'he can'], [
  ['stations', 'station counts', tone === 'good' ? 'read' : 'read, change, delete'],
  ['members', 'names, emails', tone === 'good' ? 'nothing' : 'read, change, delete'],
  ['rides', 'every trip', tone === 'good' ? 'nothing' : 'read, change, delete'],
], { rowTone: tone === 'good' ? { 0: 'good', 1: 'good', 2: 'good' } : { 1: 'bad', 2: 'bad' } });

const runRead: Idea = {
  id: 'run-read',
  idea: 'A query needs two grants: BigQuery Job User on the project where it runs, and BigQuery Data Viewer on the dataset where the data lives.',
  runnerUp: 'Editor on the project',
  facts: ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7'],
  part: 'Job User on tycho-bikes and Data Viewer on stations for the van contractor',
  attempt: {
    setup: 'Gus gave the van contractor Editor on the tycho-bikes project so he could check station counts. A project is the box that holds Tycho\'s datasets, people and bill. Editor is a basic role: one bundle of thousands of permissions.',
    ask: 'He needs to run queries on the stations dataset and nothing more. What do you grant him instead?',
    before: only([who([['van contractor', 'Editor', 'project tycho-bikes']], { rowTone: { 0: 'warn' } }), reach('bad')]),
    options: [
      { id: 'editor', label: 'Keep Editor on the project',
        consequence: 'His queries run. He can also read every member\'s email and delete any table in the project.',
        sim: only([who([['van contractor', 'Editor', 'project tycho-bikes']], { rowTone: { 0: 'bad' } }), reach('bad')]) },
      { id: 'viewer-only', label: 'BigQuery Data Viewer on the stations dataset, nothing else',
        consequence: 'He can see the station tables, but every query fails. A query is a job, and he may not run jobs in tycho-bikes.',
        sim: only([query('SELECT station, bikes\nFROM stations.counts', 'Access Denied: no bigquery.jobs.create in project tycho-bikes', { tone: 'bad' })]) },
      { id: 'jobuser-viewer', label: 'BigQuery Job User on the project, BigQuery Data Viewer on the stations dataset',
        consequence: 'His queries run on stations. members and rides refuse him, and he can change or delete nothing.',
        sim: only([who([['van contractor', 'BigQuery Job User', 'project tycho-bikes'], ['van contractor', 'BigQuery Data Viewer', 'dataset stations']], { rowTone: { 0: 'good', 1: 'good' } }),
          query('SELECT station, bikes\nFROM stations.counts', 'Read 2 MB', { tone: 'good', result: { columns: ['station', 'bikes'], rows: [['Harbour St', 4], ['Mill Lane', 11]] } })]) },
    ],
    correct: 'jobuser-viewer',
    runnerUp: 'editor',
    why: 'A query needs the right to run a job where it runs and the right to read where the data lives. Job User on the project and Data Viewer on one dataset are predefined roles that give exactly that: least privilege. Editor also reads and deletes everything else, members included.',
  },
  // Every player meets these as the level's new cases: they carry exam considerations no other part shows.
  cases: ['run-read-bucket', 'run-read-uniform'],
  incidents: [
    { id: 'run-read-planner', from: 'ines', report: 'For the record, our planner Tomas runs every query in the city\'s own project, where he already holds Job User. He needs to read Tycho\'s district table.',
      ask: 'What does Tycho grant him?',
      before: only([who([['Tomas', 'BigQuery Job User', 'project portalder-city'], ['Tomas', 'nothing', 'project tycho-bikes']], { rowTone: { 1: 'warn' } })]),
      options: [
        { id: 'viewer-only', label: 'BigQuery Data Viewer on the district dataset', consequence: 'His queries start in the city\'s project and read Tycho\'s district table. Nothing else in tycho-bikes is open to him.', sim: only([query('SELECT district, trips\nFROM `tycho-bikes.district.trips`', 'Read 40 MB', { tone: 'good' })]) },
        { id: 'jobuser-viewer', label: 'Job User on tycho-bikes and Data Viewer on the dataset', consequence: 'It works, but he never runs jobs in tycho-bikes. Job User there is access he never uses.', sim: only([who([['Tomas', 'BigQuery Job User', 'project tycho-bikes']], { rowTone: { 0: 'warn' } })]) },
        { id: 'editor', label: 'Editor on tycho-bikes', consequence: 'He could now delete Tycho\'s tables.', sim: only([reach('bad')]) },
      ],
      correct: 'viewer-only', why: 'A query needs Job User in the project where it runs. His run in the city\'s project, where he has it, so Tycho grants only the read.' },
    { id: 'run-read-sandbox', from: 'nell', report: 'Our intern gets tycho-sandbox for two days. Made up rides only, deleted Friday. She must create, change and delete anything in it.',
      ask: 'What do you grant her?',
      before: only([table('tycho-sandbox', ['dataset', 'holds'], [['practice', 'made up rides'], ['scratch', 'empty']]), t('Real rider data in it', '0', 'good')]),
      options: [
        { id: 'editor', label: 'Editor on tycho-sandbox only', consequence: 'She builds and breaks whatever she likes in a project with no real data. Friday the project is deleted.', sim: only([who([['intern', 'Editor', 'project tycho-sandbox']], { rowTone: { 0: 'good' } })]) },
        { id: 'jobuser-viewer', label: 'Job User and Data Viewer on tycho-sandbox', consequence: 'She can query but cannot create or delete a single table. The workshop stalls by 10:00.', sim: only([query('CREATE TABLE scratch.test AS\nSELECT * FROM practice.rides', 'Access Denied: no bigquery.tables.create', { tone: 'bad' })]) },
        { id: 'editor-both', label: 'Editor on tycho-sandbox and tycho-bikes, to save asking later', consequence: 'She can now read real riders\' emails in tycho-bikes.', sim: only([reach('bad')]) },
      ],
      correct: 'editor', why: 'Google says not to grant basic roles in production. A throwaway project with made up data is not production, and she needs nearly everything in it. Editor on that one project, never on tycho-bikes.' },
    { id: 'run-read-bucket', from: 'kofi', report: 'The dock photo bucket was made public so the repair shop could open three photos. Some photos show riders\' faces. Who else can see this?',
      ask: 'What fixes it?',
      before: only([table('dock-photos bucket', ['who', 'role'], [['allUsers (anyone online)', 'Storage Object Viewer'], ['repair shop', 'nothing']], { rowTone: { 0: 'bad' } })]),
      options: [
        { id: 'private-bucket', label: 'Public access prevention on the bucket, Storage Object Viewer for the repair shop', consequence: 'Anyone else asking gets an error. The repair shop can list and open the photos, and change nothing.', sim: only([table('dock-photos bucket', ['who', 'role'], [['allUsers', 'blocked'], ['repair shop', 'Storage Object Viewer']], { rowTone: { 0: 'good', 1: 'good' } })]) },
        { id: 'keep-public', label: 'Keep it public, just do not share the address', consequence: 'Anyone who finds or guesses the address still opens every photo.', sim: only([t('Who can open the photos', 'anyone online', 'bad')]) },
        { id: 'editor', label: 'Editor on the project for the repair shop', consequence: 'The shop can open the photos, and delete every table in tycho-bikes.', sim: only([reach('bad')]) },
      ],
      correct: 'private-bucket', why: 'Public means anyone with the address, shared or not. Public access prevention blocks that for the bucket, and Storage Object Viewer lets the shop read photos and nothing more.' },
    { id: 'run-read-uniform', from: 'depot', report: 'The raw bucket mixes bucket roles with per file permissions set years ago. Nobody can say who reads which of its 41,000 files.',
      ask: 'What gives one place to check?',
      before: only([table('tycho-raw access', ['granted on', 'how many'], [['the bucket', 4], ['single files (ACLs)', 1260]], { rowTone: { 1: 'bad' } })]),
      options: [
        { id: 'uniform', label: 'Turn on uniform bucket-level access', consequence: 'Per file permissions stop counting. Only the bucket\'s 4 roles decide who reads what.', sim: only([table('tycho-raw access', ['granted on', 'how many'], [['the bucket', 4], ['single files (ACLs)', 'off']], { rowTone: { 0: 'good', 1: 'good' } })]) },
        { id: 'audit', label: 'Check each file\'s permissions by hand every month', consequence: '41,000 files. The check takes Nell a week and is out of date the next day.', sim: only([t('Files checked', '6,200 of 41,000', 'warn', 'week one')]) },
        { id: 'private-bucket', label: 'Turn on public access prevention', consequence: 'Nothing can be made public, but 1,260 old per file grants still decide who reads what.', sim: only([table('tycho-raw access', ['granted on', 'how many'], [['the bucket', 4], ['single files (ACLs)', 1260]], { rowTone: { 1: 'bad' } })]) },
      ],
      correct: 'uniform', why: 'Uniform bucket-level access turns off per file permissions (ACLs), so only the bucket\'s IAM roles count. One list to check.' },
    { id: 'run-read-forecast', from: 'gus', report: '4:10. The forecast job holds Data Viewer on rides, and every query fails: no permission to run jobs in tycho-bikes. Vans leave at 5:00.',
      ask: 'What do you add?',
      before: only([query('SELECT station, AVG(rides)\nFROM rides.daily', 'Access Denied: no bigquery.jobs.create in project tycho-bikes', { tone: 'bad', time: '4:10' })]),
      options: [
        { id: 'jobuser-viewer', label: 'BigQuery Job User on the project, keeping Data Viewer on rides', consequence: 'The queries run. The job still reads only rides. The plan lands at 4:40.', sim: only([query('SELECT station, AVG(rides)\nFROM rides.daily', 'Read 1.4 GB', { tone: 'good', time: '4:12' })]) },
        { id: 'editor', label: 'Editor on the project', consequence: 'It runs, and could now delete the very table it forecasts from.', sim: only([t('Tables the job could delete', 'all 23', 'bad')]) },
        { id: 'viewer-wide', label: 'Data Viewer on the whole project', consequence: 'Still fails. Reading more data is not the right to run a job.', sim: only([query('SELECT station, AVG(rides)\nFROM rides.daily', 'Access Denied: no bigquery.jobs.create', { tone: 'bad' })]) },
      ],
      correct: 'jobuser-viewer', why: 'The job can read but not run. Job User on the project adds the missing half and nothing else.' },
    { id: 'run-read-viewer', from: 'kofi', report: 'The new analyst holds Viewer, a basic role, on the whole project. She only works on rides, yet she can read every member\'s email.',
      ask: 'What do you change?',
      before: only([who([['new analyst', 'Viewer', 'project tycho-bikes']], { rowTone: { 0: 'warn' } }), t('Member emails she can read', '18,400', 'bad')]),
      options: [
        { id: 'jobuser-viewer', label: 'Swap Viewer for Job User on the project and Data Viewer on rides', consequence: 'Her ride queries run as before. members refuses her.', sim: only([t('Member emails she can read', '0', 'good')]) },
        { id: 'note', label: 'Keep Viewer, and ask her not to open members', consequence: 'She means well. A saved query of hers joins members in March.', sim: only([t('Member emails she can read', '18,400', 'bad')]) },
        { id: 'remove', label: 'Remove all her access until she asks for each table', consequence: 'She cannot run a single query. The Monday report is late.', sim: only([t('Queries she can run', '0', 'bad')]) },
      ],
      correct: 'jobuser-viewer', why: 'Basic roles cover every service. Two predefined roles, one on the project and one on the dataset, give her rides and nothing else.' },
  ],
  clue: {
    scenario: 'The city planner Tomas will [[runs]] each morning. He reads only [[district]] and must [[nothing]] in members. He works [[evenings]] on [[laptop]].',
    phrases: [
      { id: 'runs', text: 'run his queries in Tycho\'s project', owner: 'ines', why: 'His jobs start in tycho-bikes, so he needs Job User there.' },
      { id: 'district', text: 'the district dataset', owner: 'ines', alt: 'kofi', why: 'The data he needs lives in one dataset: Data Viewer there, not on the project.' },
      { id: 'nothing', text: 'never see a thing', owner: 'kofi', why: 'Least privilege: nothing on members, and no basic role that would open it.' },
      { id: 'evenings', text: 'evenings', owner: null, why: 'Roles do not change with the time of day.' },
      { id: 'laptop', text: 'a city laptop', owner: null, why: 'The device does not change which roles he needs.' },
    ],
    verdict: 'Job User on tycho-bikes, Data Viewer on the district dataset. Nothing else.',
  },
};

// ---------- Level 2: hide the column ----------

const ridesCols = ['ride_id', 'district', 'start', 'rider_name', 'rider_email'];
const ridesRows: Cell[][] = [[9101, 'East', '07:52', 'A. Osei', 'a.osei@mail.com'], [9102, 'Harbour', '08:03', 'R. Lind', 'rl@mail.com']];

const policyTag: Idea = {
  id: 'policy-tag',
  idea: 'A policy tag hides a column from everyone without access to it, on the table itself, with no views to keep in step.',
  runnerUp: 'An authorized view',
  facts: ['D8', 'D9', 'D10', 'D11', 'D12'],
  part: 'A policy tag on rider_name and rider_email, read by support only',
  attempt: {
    setup: 'The rides table has rider_name and rider_email next to every trip. Five Tycho teams query rides directly, with 40 saved queries. Only Kofi\'s support team may read names and emails.',
    ask: 'How do you keep names and emails from everyone else?',
    before: only([table('rides', ridesCols, ridesRows, { cellTone: { '0,3': 'bad', '0,4': 'bad', '1,3': 'bad', '1,4': 'bad' } }), t('Teams that read rider_email', '5', 'bad', 'should be 1')]),
    options: [
      { id: 'policy-tag', label: 'A policy tag on rider_name and rider_email, with Fine-Grained Reader for support only',
        consequence: 'Queries that skip the two columns run as before. A query that asks for them fails for everyone but support, and the error names the columns.',
        sim: only([query('SELECT ride_id, district, start\nFROM rides', 'Read 1.2 GB', { tone: 'good' }), query('SELECT *\nFROM rides', 'Denied: rider_name, rider_email need Fine-Grained Reader', { tone: 'warn' })]) },
      { id: 'auth-view', label: 'An authorized view of rides without the two columns, and move every team to it',
        consequence: 'It hides them once all 40 saved queries point at the view. Each new column means editing the view, and anyone still granted the table reads every email.',
        sim: only([t('Saved queries to repoint', '40', 'warn', 'before Monday'), t('Teams still on the table', '2', 'bad', 'emails visible')]) },
      { id: 'row-policy', label: 'A row-level access policy that lets support see rides',
        consequence: 'The other teams now see no rows at all. Support still sees every email. A row policy filters rows, not columns.',
        sim: only([t('Rides the planners see', '0', 'bad', 'was 41,880'), table('rides, as support', ridesCols, ridesRows)]) },
    ],
    correct: 'policy-tag',
    runnerUp: 'auth-view',
    why: 'A policy tag guards the column itself wherever it is queried, so no query has to move. An authorized view hides it too, but it is one more thing to keep in step, and the table under it still shows everything to anyone granted it. Reach for the view when someone must not touch the table at all.',
  },
  incidents: [
    { id: 'policy-tag-district', from: 'ines', report: 'For the record, each district office should see only its own district\'s trips in the shared table. Same columns for every office.',
      ask: 'What do you set up?',
      before: only([table('trips, as the East office sees it', ['district', 'trips'], [['East', 412], ['Harbour', 380], ['Mill', 290]], { rowTone: { 1: 'bad', 2: 'bad' } })]),
      options: [
        { id: 'row-policy', label: 'A row-level access policy per office, filtered on district', consequence: 'East sees East. Harbour sees Harbour. Every office keeps the same columns.', sim: only([table('trips, as the East office sees it', ['district', 'trips'], [['East', 412]], { rowTone: { 0: 'good' } })]) },
        { id: 'policy-tag', label: 'A policy tag on the district column', consequence: 'Offices lose the district column and still see every district\'s rows.', sim: only([table('trips, as the East office sees it', ['trips'], [[412], [380], [290]], { rowTone: { 1: 'bad', 2: 'bad' } })]) },
        { id: 'auth-view', label: 'Twelve authorized views, one per district', consequence: 'It works, with twelve views to keep in step every time a column changes.', sim: only([t('Views to keep in step', '12', 'warn')]) },
      ],
      correct: 'row-policy', why: 'Which rows a person sees is a row-level access policy: a list of who, and a filter that works like WHERE. Policy tags hide columns.' },
    { id: 'policy-tag-hash', from: 'kofi', report: 'Analysts must count repeat riders by email each month. None of them should ever read an actual email address.',
      ask: 'What do they get?',
      before: only([table('rides', ['ride_id', 'rider_email'], [[9101, 'a.osei@mail.com'], [9150, 'a.osei@mail.com']], { cellTone: { '0,1': 'bad', '1,1': 'bad' } })]),
      options: [
        { id: 'masking', label: 'Data masking with a hash rule; analysts get Masked Reader', consequence: 'Each email shows as the same scrambled string every time. Analysts count 2 rides by one rider and read no address.', sim: only([table('rides, as an analyst', ['ride_id', 'rider_email'], [[9101, '9f2c…e1'], [9150, '9f2c…e1']], { cellTone: { '0,1': 'good', '1,1': 'good' } })]) },
        { id: 'policy-tag', label: 'A policy tag, with no access for analysts', consequence: 'The column is closed to them, so they cannot count repeat riders at all.', sim: only([query('SELECT rider_email, COUNT(*)\nFROM rides', 'Denied: rider_email needs Fine-Grained Reader', { tone: 'bad' })]) },
        { id: 'row-policy', label: 'A row-level access policy', consequence: 'Rows are filtered. Every email they can see is still in plain text.', sim: only([t('Emails analysts read', '18,400', 'bad')]) },
      ],
      correct: 'masking', why: 'A hash turns each email into the same scrambled value every time, so counting still works. Masked Reader sees the mask; only Fine-Grained Reader sees the email.' },
    { id: 'policy-tag-join', from: 'ines', report: 'For the record, my office wants daily trips per district joined to station names. We should never be able to open the raw rides table.',
      ask: 'What do you give the city?',
      before: only([table('What the city needs', ['district', 'station', 'trips'], [['East', 'Mill Lane', 64], ['Harbour', 'Harbour St', 212]])]),
      options: [
        { id: 'auth-view', label: 'An authorized view that joins and counts, in its own dataset', consequence: 'The city queries the view and gets counts. Opening rides fails: the view may read it, the city may not.', sim: only([query('SELECT *\nFROM city.district_daily', 'Read 3 MB', { tone: 'good' }), query('SELECT *\nFROM bikes.rides', 'Access Denied', { tone: 'good' })]) },
        { id: 'policy-tag', label: 'Policy tags on the personal columns, and Data Viewer on rides', consequence: 'The city can open the raw rides table: every trip and time, minus two columns.', sim: only([t('Raw trips the city can read', '41,880', 'bad')]) },
        { id: 'masking', label: 'Mask the personal columns, and Data Viewer on rides', consequence: 'The city still reads every raw trip, with scrambled names.', sim: only([t('Raw trips the city can read', '41,880', 'bad')]) },
      ],
      correct: 'auth-view', why: 'When the reader must not touch the table at all, an authorized view does it: the view may read the source, the reader may read only the view. It has to sit in a different dataset.' },
    { id: 'policy-tag-notes', from: 'kofi', report: 'Support tickets have a free text note. Some riders typed their phone number into it. Nobody knows which rows.',
      ask: 'What finds and hides them?',
      before: only([table('tickets', ['ticket', 'note'], [[311, 'bike 77 brake loose'], [312, 'call me 555 0142 pls'], [313, 'dock ate my card']], { cellTone: { '1,1': 'bad' } })]),
      options: [
        { id: 'sdp', label: 'Sensitive Data Protection: inspect the notes and mask the numbers it finds', consequence: 'It finds 212 phone numbers in 9,300 notes and masks just those. The rest of each note stays readable.', sim: only([table('tickets', ['ticket', 'note'], [[311, 'bike 77 brake loose'], [312, 'call me [PHONE] pls'], [313, 'dock ate my card']], { cellTone: { '1,1': 'good' } })]) },
        { id: 'policy-tag', label: 'A policy tag on the note column', consequence: 'Nobody but support reads any note, so the 9,088 notes with no number are hidden too.', sim: only([t('Notes hidden for no reason', '9,088', 'warn')]) },
        { id: 'masking', label: 'Mask the last four characters of every note', consequence: 'A phone number in the middle of a note stays readable.', sim: only([table('tickets', ['ticket', 'note'], [[312, 'call me 555 0142 ****']], { cellTone: { '0,1': 'bad' } })]) },
      ],
      correct: 'sdp', why: 'Personal data inside free text has to be found first. Sensitive Data Protection inspects for kinds of data such as phone numbers and masks just those. Its API is called the Cloud Data Loss Prevention API, DLP for short.' },
    { id: 'policy-tag-newcol', from: 'depot', report: 'A new column, home_station, landed in rides last night. With trip times it shows where a rider lives. Five teams query rides directly.',
      ask: 'What closes it?',
      before: only([table('rides', ['ride_id', 'start', 'home_station'], [[9201, '02:10', 'Mill Lane'], [9202, '02:12', 'Mill Lane']], { cellTone: { '0,2': 'bad', '1,2': 'bad' } })]),
      options: [
        { id: 'policy-tag', label: 'Add the existing personal data policy tag to home_station', consequence: 'Closed for everyone without the role by 9:00. No saved query changes.', sim: only([query('SELECT * EXCEPT (home_station)\nFROM rides', 'Read 1.3 GB', { tone: 'good' })]) },
        { id: 'auth-view', label: 'A new authorized view without it, and repoint every query', consequence: '40 saved queries to change, and home_station is open until the last one moves.', sim: only([t('Saved queries to repoint', '40', 'warn')]) },
        { id: 'row-policy', label: 'A row-level access policy', consequence: 'It filters rows. The new column shows in every row that remains.', sim: only([t('Teams reading home_station', '5', 'bad')]) },
      ],
      correct: 'policy-tag', why: 'The tag already exists. Putting it on one more column closes that column for everyone without access, and no query has to move.' },
  ],
  clue: {
    scenario: 'Depot planners query the rides table every morning with [[saved]]. It holds [[email]], which only [[support]] may read. Rides land [[fast]], and the table is [[size]].',
    phrases: [
      { id: 'saved', text: '40 saved queries', owner: 'nell', why: 'A view means changing 40 queries and keeping them in step. A tag changes none.' },
      { id: 'email', text: 'rider_email', owner: 'kofi', why: 'One personal column to close for everyone else: a policy tag on it.' },
      { id: 'support', text: 'Kofi\'s support team', owner: 'kofi', why: 'One team reads it: they alone get Fine-Grained Reader on the tag.' },
      { id: 'fast', text: 'every few minutes', owner: null, why: 'How fast rows land does not change who may read a column.' },
      { id: 'size', text: '2 TB', owner: null, why: 'Size changes the bill, not who may read.' },
    ],
    verdict: 'A policy tag on rider_email, Fine-Grained Reader for support only.',
  },
};

// ---------- Level 3: older and colder ----------

const rawAge = (classes: [string, string, string], tones: Record<number, Tone>) => table('tycho-raw, by age', ['age', 'class', 'read'], [
  ['0 to 30 days', classes[0], 'every night'], ['1 to 24 months', classes[1], 'about once a month'], ['2 to 5 years', classes[2], 'never'],
], { rowTone: tones });

const coldClass: Idea = {
  id: 'cold-class',
  idea: 'Pick the storage class by how often a file is read. A lifecycle rule moves files colder and deletes them on time; expiration does the same for BigQuery tables and partitions.',
  runnerUp: 'Archive for files read monthly',
  facts: ['D13', 'D14', 'D15', 'D16', 'D17', 'D18'],
  part: 'A lifecycle rule on tycho-raw: Nearline at 30 days, delete at 2 years',
  attempt: {
    setup: 'The raw bucket holds 5 years of dock files, all in Standard, the storage class for files read often. The night run reads the last 30 days. Ines rereads one older month about once a month. The city\'s rule: delete raw files at 2 years.',
    ask: 'What rule do you put on the bucket?',
    before: only([rawAge(['Standard', 'Standard', 'Standard'], { 1: 'warn', 2: 'bad' }), t('Storage bill', '$118 a month', 'bad', 'game price')]),
    options: [
      { id: 'nearline-rule', label: 'A lifecycle rule: Nearline at 30 days, delete at 2 years',
        consequence: 'Month old files move to Nearline: cheaper to keep, a small fee for each read. Files past 2 years are deleted. The bill drops to $31.',
        sim: only([rawAge(['Standard', 'Nearline', 'deleted'], { 0: 'good', 1: 'good', 2: 'good' }), t('Storage bill', '$31 a month', 'good', 'reads included')]) },
      { id: 'archive-rule', label: 'A lifecycle rule: Archive at 30 days, delete at 2 years',
        consequence: 'Keeping files is cheapest, but Ines rereads a month every month, and Archive charges the most per read. The bill lands at $44.',
        sim: only([rawAge(['Standard', 'Archive', 'deleted'], { 0: 'good', 1: 'warn', 2: 'good' }), t('Storage bill', '$44 a month', 'warn', 'read fees $19')]) },
      { id: 'standard', label: 'Keep everything in Standard, delete nothing',
        consequence: 'Nothing changes. The bill grows by a month of files every month, and files past 2 years break the city\'s rule.',
        sim: only([rawAge(['Standard', 'Standard', 'Standard'], { 1: 'warn', 2: 'bad' }), t('Storage bill', '$121 a month', 'bad', 'and growing')]) },
    ],
    correct: 'nearline-rule',
    runnerUp: 'archive-rule',
    why: 'The class follows how often a file is read: Nearline about once a month, Coldline about once a quarter, Archive less than once a year. Colder classes cost less to keep and more to read, so Archive for monthly reads loses on the fees. The same rule deletes files at 2 years on its own.',
  },
  incidents: [
    { id: 'cold-class-photos', from: 'gus', report: 'The app shows each station\'s photo to every rider who opens it. Thousands of reads a day, most of them from 7:00 to 9:00.',
      ask: 'Which class do the photos belong in?',
      before: only([t('Photo reads yesterday', '38,000', 'idle', 'peak 7:00 to 9:00')]),
      options: [
        { id: 'standard', label: 'Standard', consequence: 'No fee per read, no minimum. 38,000 reads cost nothing extra.', sim: only([t('Read fees', '$0', 'good')]) },
        { id: 'nearline-rule', label: 'Nearline after 30 days', consequence: 'Every one of 38,000 daily reads pays a retrieval fee.', sim: only([t('Read fees', '$46 a month', 'bad')]) },
        { id: 'archive-rule', label: 'Archive after 30 days', consequence: 'The highest read fee, 38,000 times a day.', sim: only([t('Read fees', '$230 a month', 'bad')]) },
      ],
      correct: 'standard', why: 'Files read every day belong in Standard. Cold classes pay off only when files sit unread.' },
    { id: 'cold-class-audit', from: 'ines', report: 'For the record, my office audits one quarter of raw files each quarter, from the second year back. Nothing else reads them.',
      ask: 'Which class fits files read four times a year?',
      before: only([t('Reads a year', '4', 'idle', 'one per quarter')]),
      options: [
        { id: 'coldline', label: 'Coldline', consequence: 'Cheaper to keep than Nearline, and four reads a year cost little.', sim: only([t('Storage bill', '$14 a month', 'good')]) },
        { id: 'archive-rule', label: 'Archive', consequence: 'Cheapest to keep, but each audit pays the highest read fee.', sim: only([t('Storage bill', '$17 a month', 'warn', 'read fees high')]) },
        { id: 'standard', label: 'Standard', consequence: 'Top price to keep files read four times a year.', sim: only([t('Storage bill', '$40 a month', 'bad')]) },
      ],
      correct: 'coldline', why: 'About once a quarter is Coldline: cheaper to keep than Nearline, with a 90 day minimum.' },
    { id: 'cold-class-tax', from: 'bea', report: 'Payment exports must be kept 7 years for tax. Nobody has opened one in 4 years. I want the cheapest shelf there is.',
      ask: 'What do you set?',
      before: only([t('Payment files', '7 years', 'idle', 'opened: never')]),
      options: [
        { id: 'archive-rule', label: 'Archive after 30 days, delete at 7 years', consequence: 'The cheapest class to keep. If the tax office asks, a file still opens in milliseconds.', sim: only([t('Storage bill', '$3 a month', 'good')]) },
        { id: 'coldline', label: 'Coldline after 30 days', consequence: 'It works, and costs more to keep than Archive for files nobody reads.', sim: only([t('Storage bill', '$9 a month', 'warn')]) },
        { id: 'standard', label: 'Standard', consequence: 'Top price for files nobody opens.', sim: only([t('Storage bill', '$46 a month', 'bad')]) },
      ],
      correct: 'archive-rule', why: 'Read less than once a year and kept for years: Archive. It is still readable at once if someone asks.' },
    { id: 'cold-class-temp', from: 'nell', report: 'The night run writes scratch files and deletes them after 7 days. Someone moved them to Nearline to save money. The bill went up.',
      ask: 'Where should 7 day files live?',
      before: only([t('Scratch files bill', '$12 a month', 'bad', 'was $7 in Standard')]),
      options: [
        { id: 'standard', label: 'Standard, deleted at 7 days by a lifecycle rule', consequence: 'Each file is billed for the 7 days it lives.', sim: only([t('Scratch files bill', '$7 a month', 'good')]) },
        { id: 'nearline-rule', label: 'Nearline, deleted at 7 days', consequence: 'Each file is billed for 30 days, the Nearline minimum, though it lived 7.', sim: only([t('Scratch files bill', '$12 a month', 'bad')]) },
        { id: 'coldline', label: 'Coldline, deleted at 7 days', consequence: 'Each 7 day file is billed for 90.', sim: only([t('Scratch files bill', '$19 a month', 'bad')]) },
      ],
      correct: 'standard', why: 'Cold classes have a minimum: delete sooner and you pay as if you kept the file. Files that live 7 days stay in Standard.' },
    { id: 'cold-class-pings', from: 'depot', report: 'The dock pings table in BigQuery is split by day into partitions and grows 40 GB a day. Only the last 90 days are ever queried.',
      ask: 'What keeps it to 90 days?',
      before: only([table('dock_pings partitions', ['day', 'size'], [['today', '40 GB'], ['90 days ago', '40 GB'], ['400 days ago', '38 GB']], { rowTone: { 2: 'bad' } })]),
      options: [
        { id: 'partition-exp', label: 'Partition expiration of 90 days', consequence: 'Each day is deleted as it turns 90. Today\'s pings stay.', sim: only([table('dock_pings partitions', ['day', 'size'], [['today', '40 GB'], ['90 days ago', '40 GB'], ['400 days ago', 'deleted']], { rowTone: { 2: 'good' } })]) },
        { id: 'table-exp', label: 'Table expiration in 90 days', consequence: 'In 90 days the whole table is deleted, today\'s pings included.', sim: only([t('dock_pings', 'deleted', 'bad', 'all of it')]) },
        { id: 'export-old', label: 'Export old days to a bucket each week', consequence: 'A job to run and a second copy to pay for. The table keeps them too.', sim: only([t('Copies of old pings', '2', 'warn')]) },
      ],
      correct: 'partition-exp', why: 'Partition expiration deletes each day as it reaches the age. Table expiration deletes the whole table, and wins if both are set.' },
    { id: 'cold-class-scratch', from: 'bea', report: 'Analysts make test tables in the scratch dataset and forget them. 300 tables, some from last year. That is half a bike a month.',
      ask: 'What stops new ones piling up?',
      before: only([t('Tables in scratch', '300', 'bad', 'oldest: 14 months')]),
      options: [
        { id: 'table-exp', label: 'A default table expiration of 7 days on the scratch dataset', consequence: 'New test tables delete themselves after 7 days. The 300 old ones keep their old setting, so clear them once.', sim: only([t('Tables in scratch', '22', 'good', 'all under 7 days')]) },
        { id: 'partition-exp', label: 'Partition expiration on the dataset', consequence: 'Test tables are not split by day. Nothing expires.', sim: only([t('Tables in scratch', '330', 'bad')]) },
        { id: 'remind', label: 'A monthly reminder to delete your own', consequence: 'Two analysts clean up. The rest are busy.', sim: only([t('Tables in scratch', '290', 'bad')]) },
      ],
      correct: 'table-exp', why: 'A dataset default table expiration deletes each new table at an age. It applies to tables made after it is set.' },
    { id: 'cold-class-lock', from: 'ines', report: 'For the record, the hearing files must not be deleted by anyone, even by mistake, for 6 years.',
      ask: 'What makes that true?',
      before: only([t('Who can delete hearing files', '3 people', 'bad')]),
      options: [
        { id: 'retention-lock', label: 'A 6 year retention policy on the bucket, locked', consequence: 'Every delete fails until a file is 6 years old. Nobody can shorten or remove the policy.', sim: only([t('Who can delete hearing files', 'nobody, for 6 years', 'good')]) },
        { id: 'archive-rule', label: 'Move them to Archive', consequence: 'Cheap to keep, and anyone with delete rights can still delete them.', sim: only([t('Who can delete hearing files', '3 people', 'bad')]) },
        { id: 'versioning', label: 'Turn on object versioning', consequence: 'A delete leaves an old version, and a person can delete versions too.', sim: only([t('Who can delete hearing files', '3 people', 'bad')]) },
      ],
      correct: 'retention-lock', why: 'A retention policy blocks deletes and replacements until files reach an age. Locked, nobody can remove or shorten it.' },
  ],
  clue: {
    scenario: 'Dock files older than a month are read [[monthly]], when the city rechecks one. The [[rule]] deletes raw files at 2 years. The bucket holds [[size]] from [[docks]].',
    phrases: [
      { id: 'monthly', text: 'about once a month', owner: 'bea', why: 'Once a month is Nearline: cheaper to keep than Standard, cheaper to read than Archive.' },
      { id: 'rule', text: 'city\'s rule', owner: 'kofi', alt: 'ines', why: 'A lifecycle rule deletes at 2 years, so nothing with rider details is kept longer.' },
      { id: 'size', text: '12 TB', owner: null, why: 'Size changes the bill, not which class fits.' },
      { id: 'docks', text: '60 docks', owner: null, why: 'Where files come from does not change how often they are read.' },
    ],
    verdict: 'A lifecycle rule: Nearline at 30 days, delete at 2 years.',
  },
};

// ---------- Level 4: undo ----------

const badDelete = query('DELETE FROM bikes.rides\nWHERE district = \'East\'', 'Deleted 41,880 rows', { tone: 'bad', time: '2:00' });

const undo: Idea = {
  id: 'undo',
  idea: 'Undo inside BigQuery with time travel for the last 7 days and snapshots for longer. Copies in another zone or region are for losing a place, not for undoing a mistake.',
  runnerUp: 'Object versioning',
  facts: ['D19', 'D20', 'D21', 'D22', 'D23', 'D24', 'D25', 'D26', 'D27', 'D28'],
  part: 'Time travel on rides, and a snapshot at every month end',
  attempt: {
    setup: 'At 2:00 a cleanup step meant for test rows ran a DELETE on bikes.rides with the wrong filter. Every east side ride is gone. It is 4:05. The dataset also keeps a replica, a copy in a second region kept in step.',
    ask: 'How do you get the rides back before the vans leave at 5:00?',
    before: only([badDelete, t('East side rides, last week', '0', 'bad', 'was 41,880')]),
    options: [
      { id: 'time-travel', label: 'Restore rides as it was at 1:59, with time travel',
        consequence: 'BigQuery still holds every change from the last 7 days. A copy of rides as of 1:59 is back by 4:12, east side and all.',
        sim: only([query('SELECT COUNT(*) FROM bikes.rides\nFOR SYSTEM_TIME AS OF \'2026-11-24 01:59\'\nWHERE district = \'East\'', 'Read 3.1 GB', { tone: 'good', time: '4:12', result: { columns: ['east rides'], rows: [[41880]] } })]) },
      { id: 'versioning', label: 'Turn on object versioning and restore the last version',
        consequence: 'Object versioning is a Cloud Storage setting for files in buckets. Turned on now, it saves nothing from before, and a BigQuery table has no file versions.',
        sim: only([t('East side rides, last week', '0', 'bad', 'nothing restored'), t('Vans', 'leave at 5:00', 'bad', 'on a plan with no east side')]) },
      { id: 'replica', label: 'Copy the rows back from the replica in the second region',
        consequence: 'The replica is kept in step, so it got the DELETE too. It is missing the same 41,880 rides.',
        sim: only([table('rides replica, second region', ['district', 'rides'], [['East', 0], ['Harbour', 38120]], { rowTone: { 0: 'bad' } })]) },
    ],
    correct: 'time-travel',
    runnerUp: 'versioning',
    why: 'Undo inside BigQuery is time travel: any moment of the last 7 days, read with FOR SYSTEM_TIME AS OF or copied back. Object versioning is for files in Cloud Storage, and only from the day it is on. A replica copies every change, mistakes included; it is for losing a place, not for undoing.',
  },
  // Every player meets these as the level's new cases: losing a place, not undoing a mistake.
  cases: ['undo-testdb', 'undo-global'],
  incidents: [
    { id: 'undo-testdb', from: 'bea', report: 'The app team wants a copy of the bookings database to try new screens on. If it is down for a morning, nobody minds. Smallest bill wins.',
      ask: 'Which Cloud SQL setup for the test copy?',
      before: only([tile('Test database', '?', { sub: 'used 9 to 5 on weekdays' })]),
      options: [
        { id: 'ha', label: 'High availability across two zones', consequence: 'A standby in a second zone, for a database nobody needs at night. The bill doubles.', sim: only([tile('Test database bill', 'twice', { sub: 'standby nobody needs', tone: 'bad' })]) },
        { id: 'replica', label: 'One instance plus a read replica in another region', consequence: 'A second instance with its own bill, kept in step for a test copy nobody reads.', sim: only([tile('Instances to pay for', '2', { tone: 'bad' })]) },
        { id: 'zonal', label: 'One zone, a single instance', consequence: 'Half the price of high availability. If its zone fails, the team restores it and loses a morning, which they said is fine.', sim: only([tile('Test database bill', 'lowest', { tone: 'good' })]) },
      ],
      correct: 'zonal', why: 'High availability costs twice a single instance and buys a switch over in about a minute. A test copy that may be down for a morning needs neither: a zonal instance, in one zone, is the cheapest right answer.' },
    { id: 'undo-global', from: 'nell', report: 'Tycho Bikes opens in Lisbon and Montreal. One booking database for three cities must stay correct and stay up if a whole region goes dark.',
      ask: 'Where do bookings live now?',
      before: sim([n('pa', 'Port Alder'), n('li', 'Lisbon'), n('mo', 'Montreal'), n('db', 'Bookings database', 'one region', 'warn')], [e('pa', 'db', 2), e('li', 'db', 2), e('mo', 'db', 2)]),
      options: [
        { id: 'cloudsql', label: 'Cloud SQL, as now', consequence: 'Still one region. When it goes dark, all three cities stop taking bookings.', sim: sim([n('pa', 'Port Alder', 'no bookings', 'bad'), n('li', 'Lisbon', 'no bookings', 'bad'), n('db', 'Cloud SQL', 'region down', 'bad')], [e('pa', 'db', 0, 'bad'), e('li', 'db', 0, 'bad')]) },
        { id: 'spanner', label: 'Spanner, multi-region', consequence: 'Bookings are copied across regions with strong consistency. One region goes dark and the others keep booking.', sim: sim([n('pa', 'Port Alder', 'booking', 'good'), n('li', 'Lisbon', 'booking', 'good'), n('mo', 'Montreal', 'booking', 'good'), n('db', 'Spanner', '99.999%', 'good')], [e('pa', 'db', 2, 'good'), e('li', 'db', 2, 'good'), e('mo', 'db', 2, 'good')]) },
        { id: 'firestore', label: 'Firestore', consequence: 'Flexible documents, but bookings and payments are tidy linked records. The shape no longer fits the data.', sim: sim([n('db', 'Firestore', 'linked records as documents', 'warn')], []) },
      ],
      correct: 'spanner', why: 'Bookings still look like a fit for Cloud SQL. One fact changed: several regions, and no stop when one fails. Spanner\'s multi-region setup replicates with strong consistency at 99.999% availability.' },
    { id: 'undo-monthend', from: 'ines', report: 'For the record, the hearing may ask for the district table exactly as it stood on March 31. I may ask in June.',
      ask: 'What makes that possible?',
      before: only([t('Time travel reaches back', '7 days', 'warn', 'June minus 7 days is not March')]),
      options: [
        { id: 'snapshot', label: 'A table snapshot on March 31, kept for a year', consequence: 'A frozen copy of March 31 waits until June and beyond, billed only for rows that changed since.', sim: only([table('Snapshots', ['snapshot', 'kept until'], [['district_2026_03_31', 'March 2027']], { rowTone: { 0: 'good' } })]) },
        { id: 'time-travel', label: 'Time travel back to March 31, in June', consequence: 'In June, March 31 is far outside the 7 day window. The query fails.', sim: only([query('SELECT * FROM district.trips\nFOR SYSTEM_TIME AS OF \'2026-03-31\'', 'Invalid: outside the time travel window', { tone: 'bad' })]) },
        { id: 'replica', label: 'A replica in a second region', consequence: 'The replica holds today\'s table, not March 31.', sim: only([t('March 31 in the replica', 'no', 'bad')]) },
      ],
      correct: 'snapshot', why: 'A snapshot freezes a table at one moment and keeps it as long as you set. Time travel covers only the last 7 days.' },
    { id: 'undo-bucket', from: 'gus', report: '3:10. A script deleted yesterday\'s dock files from the raw bucket. The night run needs them by 4:30. Vans leave at 5:00.',
      ask: 'How do you get them back?',
      before: only([table('tycho-raw, yesterday', ['file', 'state'], [['docks_1123_a.csv', 'deleted 3:08'], ['docks_1123_b.csv', 'deleted 3:08']], { rowTone: { 0: 'bad', 1: 'bad' } })]),
      options: [
        { id: 'soft-delete', label: 'Restore them from soft delete', consequence: 'Deleted files are kept 7 days by default. Both are back at 3:15 and the night run finishes at 4:40.', sim: only([table('tycho-raw, yesterday', ['file', 'state'], [['docks_1123_a.csv', 'restored 3:15'], ['docks_1123_b.csv', 'restored 3:15']], { rowTone: { 0: 'good', 1: 'good' } })]) },
        { id: 'time-travel', label: 'Time travel on the bucket', consequence: 'Time travel is a BigQuery feature. Buckets do not have it.', sim: only([t('Files back', '0', 'bad')]) },
        { id: 'versioning', label: 'Turn on object versioning now', consequence: 'It keeps versions from now on. Files deleted at 3:08 are not in it.', sim: only([t('Files back', '0', 'bad')]) },
      ],
      correct: 'soft-delete', why: 'Soft delete is on for buckets by default and keeps deleted files restorable for 7 days. Versioning turned on after a delete saves nothing.' },
    { id: 'undo-versions', from: 'nell', report: 'The station list file is replaced at every upload. Twice a bad upload wiped a station. I want the last three versions kept, always.',
      ask: 'What keeps them?',
      before: only([table('stations.csv uploads', ['upload', 'stations'], [['Mon', 60], ['Tue', 59], ['Wed', 60]], { rowTone: { 1: 'bad' } })]),
      options: [
        { id: 'versioning', label: 'Object versioning, with a lifecycle rule that keeps 3 older versions', consequence: 'Each upload keeps the one before it. The rule removes anything older than the last three.', sim: only([table('stations.csv versions', ['version', 'stations'], [['live', 60], ['1 back', 59], ['2 back', 60]], { rowTone: { 0: 'good', 1: 'good', 2: 'good' } })]) },
        { id: 'soft-delete', label: 'Rely on soft delete', consequence: 'It keeps deleted files for a set number of days. Nell wants the last three versions, however old.', sim: only([t('Versions to compare', 'not kept', 'warn')]) },
        { id: 'snapshot', label: 'A BigQuery table snapshot', consequence: 'The station list is a file in a bucket, not a table.', sim: only([t('Snapshot of stations.csv', 'not possible', 'bad')]) },
      ],
      correct: 'versioning', why: 'Object versioning keeps an older version each time a file is replaced. A lifecycle rule on the number of newer versions keeps it to three.' },
    { id: 'undo-region', from: 'gus', report: '6:10. The only region holding the raw bucket went down at 4:00 for six hours. The night run could not read a file. Vans left on yesterday\'s plan.',
      ask: 'What would have kept the files readable?',
      before: sim([n('raw', 'tycho-raw', 'one region, down', 'bad'), n('run', 'Night run', 'no files', 'bad'), n('vans', 'Vans 5:00', 'yesterday\'s plan', 'bad')], [e('raw', 'run', 0, 'bad'), e('run', 'vans', 0, 'bad')]),
      options: [
        { id: 'dual-region', label: 'A dual-region bucket', consequence: 'A copy sits in a second region. When one goes dark, the night run reads from the other.', sim: sim([n('raw', 'tycho-raw', 'dual-region', 'good'), n('run', 'Night run', 'read 4:20', 'good'), n('vans', 'Vans 5:00', 'today\'s plan', 'good')], [e('raw', 'run', 2, 'good'), e('run', 'vans', 2, 'good')]) },
        { id: 'soft-delete', label: 'Longer soft delete', consequence: 'Nothing was deleted. The files were there, in a region that was down.', sim: only([t('Files readable at 4:00', 'no', 'bad')]) },
        { id: 'versioning', label: 'Object versioning', consequence: 'More versions, in the same dark region.', sim: only([t('Files readable at 4:00', 'no', 'bad')]) },
      ],
      correct: 'dual-region', why: 'A region keeps copies across its zones, so it survives losing a zone. Surviving a region needs copies in two: a dual-region or multi-region bucket.' },
    { id: 'undo-zone', from: 'depot', report: 'The member app\'s Cloud SQL database went down with its zone for 40 minutes. Riders could not unlock bikes. It must switch over by itself.',
      ask: 'What do you turn on?',
      before: sim([n('app', 'Member app', 'cannot unlock', 'bad'), n('db', 'Cloud SQL', 'zone A, down', 'bad')], [e('app', 'db', 0, 'bad')]),
      options: [
        { id: 'ha', label: 'High availability: a standby in a second zone', consequence: 'Every write lands in both zones. When zone A fails, the standby takes over in about a minute, with nobody awake.', sim: sim([n('app', 'Member app', 'unlocking', 'good'), n('db', 'Cloud SQL', 'zone A down', 'warn'), n('sb', 'Standby', 'zone B, now primary', 'good')], [e('app', 'sb', 2, 'good'), e('db', 'sb', 0, 'idle')]) },
        { id: 'replica', label: 'A read replica in the same region', consequence: 'A read replica does not take over by itself. Someone must promote it, at 4:00.', sim: only([t('Unlocks working', 'after someone wakes', 'bad')]) },
        { id: 'backup', label: 'Nightly backups', consequence: 'A backup can rebuild the data on a new instance. It does not keep this one answering.', sim: only([t('Unlocks working', 'after a restore', 'bad')]) },
      ],
      correct: 'ha', why: 'High availability keeps a standby in another zone with every write. If the zone fails, the standby becomes the primary on its own.' },
    { id: 'undo-region-sql', from: 'nell', report: 'Ines asks what happens if the whole region with our member database goes dark. High availability keeps both copies in one region.',
      ask: 'What covers a lost region?',
      before: sim([n('db', 'Cloud SQL', 'region 1, zone A'), n('sb', 'HA standby', 'region 1, zone B')], [e('db', 'sb', 2)]),
      options: [
        { id: 'replica', label: 'A cross-region read replica, promoted if region 1 fails', consequence: 'A copy runs in region 2. If region 1 goes dark, promote it and riders unlock again.', sim: sim([n('db', 'Cloud SQL', 'region 1', 'warn'), n('rep', 'Replica', 'region 2, promoted', 'good')], [e('db', 'rep', 2, 'good')]) },
        { id: 'ha', label: 'High availability, which is already on', consequence: 'Primary and standby share region 1. They go dark together.', sim: only([t('Copies outside region 1', '0', 'bad')]) },
        { id: 'backup', label: 'Backups every hour', consequence: 'A backup can rebuild in region 2 later. Nothing is running there in the meantime.', sim: only([t('Running in region 2', 'nothing', 'warn')]) },
      ],
      correct: 'replica', why: 'A cross-region replica guards against losing a region: promote it and it becomes the primary. High availability spans zones of one region only.' },
    { id: 'undo-update', from: 'kofi', report: '14:05. A bad update blanked every member\'s address in Cloud SQL. Riders are already writing in about missing receipts.',
      ask: 'How do you get the addresses back?',
      before: only([table('members', ['member', 'address'], [['M-220', null], ['M-221', null]], { cellTone: { '0,1': 'bad', '1,1': 'bad' } })]),
      options: [
        { id: 'pitr', label: 'Point-in-time recovery to 14:04, from automated backups', consequence: 'A copy of the database as it was at 14:04 comes up. The addresses are in it.', sim: only([table('members, as of 14:04', ['member', 'address'], [['M-220', '4 Mill Lane'], ['M-221', '9 Quay Rd']], { cellTone: { '0,1': 'good', '1,1': 'good' } })]) },
        { id: 'replica', label: 'Promote the read replica', consequence: 'The replica copied the update too. Blank addresses, now on a new primary.', sim: only([t('Addresses back', '0', 'bad')]) },
        { id: 'ha', label: 'Fail over to the standby', consequence: 'The standby got the same write, at the same moment.', sim: only([t('Addresses back', '0', 'bad')]) },
      ],
      correct: 'pitr', why: 'Copies kept in step copy mistakes too. Point-in-time recovery rebuilds the database as it was a moment before, from automated backups.' },
  ],
  clue: {
    scenario: 'At 2:00 a step [[deleted]] from the rides table. It is [[since]]. The city checks at noon. The table is [[size]] and lives in [[place]].',
    phrases: [
      { id: 'deleted', text: 'deleted rows by mistake', owner: 'ines', why: 'A mistake inside BigQuery, not a lost place: undo, not a replica.' },
      { id: 'since', text: 'two hours later', owner: 'gus', alt: 'ines', why: 'Well inside 7 days, so time travel still holds the table as it was.' },
      { id: 'size', text: '3 TB', owner: null, why: 'Time travel works at any size.' },
      { id: 'place', text: 'one region', owner: null, why: 'The region is fine. Nothing was lost but rows.' },
    ],
    verdict: 'Restore rides as of 1:59 with time travel.',
  },
};

// ---------- Level 5: whose keys ----------

const keyTable = (holder: string, off: string, tone: Tone) => table('members dataset', ['setting', 'now'], [
  ['encrypted at rest', 'yes, AES-256'], ['key made and held by', holder], ['Tycho can turn the key off', off],
], { cellTone: { '1,1': tone, '2,1': tone } });

const keys: Idea = {
  id: 'own-keys',
  idea: 'Data is encrypted at rest and in transit by default. Use CMEK in Cloud KMS only when the keys must be yours to rotate, disable or destroy.',
  runnerUp: 'CSEK',
  facts: ['D29', 'D30', 'D31', 'D32', 'D33', 'D34'],
  part: 'A Cloud KMS key on the members dataset',
  attempt: {
    setup: 'Everything Tycho stores is already scrambled on disk: encrypted at rest, with a key Google makes and holds. The city\'s new rule: Tycho must hold the key to rider data in BigQuery, and be able to turn it off the day the contract ends.',
    ask: 'What do you set on the members dataset?',
    before: only([keyTable('Google', 'no', 'bad')]),
    options: [
      { id: 'cmek', label: 'A customer-managed key (CMEK): a key Tycho makes in Cloud KMS, set on the dataset',
        consequence: 'Tycho owns the key, sets how often it rotates, and can disable it. Disabled, every query on members fails. The key costs a little each month.',
        sim: only([keyTable('Tycho, in Cloud KMS', 'yes', 'good'), t('Key cost', '$1 a month', 'good', 'game price')]) },
      { id: 'csek', label: 'A customer-supplied key (CSEK): Tycho sends its own key with every request',
        consequence: 'BigQuery does not take customer-supplied keys, so the setting is refused. Cloud Storage takes them, and keeps no copy of the key.',
        sim: only([t('members dataset', 'CSEK refused', 'bad', 'BigQuery does not support it'), keyTable('Google', 'no', 'bad')]) },
      { id: 'default', label: 'Keep Google\'s default encryption; it is already AES-256',
        consequence: 'The data stays encrypted, but the key is Google\'s. Tycho cannot turn it off, so the rule is not met.',
        sim: only([keyTable('Google', 'no', 'bad')]) },
    ],
    correct: 'cmek',
    runnerUp: 'csek',
    why: 'Default encryption already protects every byte at rest. When a rule says the key must be yours, CMEK puts it in Cloud KMS, where Tycho rotates, disables or destroys it. CSEK means sending the key with every request; Cloud Storage takes it, BigQuery does not.',
  },
  // Every player meets these as the level's new cases: they carry exam considerations no other part shows.
  cases: ['own-keys-transit'],
  incidents: [
    { id: 'own-keys-default', from: 'bea', report: 'A vendor wants $40 a month to encrypt our ride counts. No rule asks us to hold keys. Is our data even encrypted now?',
      ask: 'What do you tell Bea?',
      before: only([t('Vendor quote', '$40 a month', 'warn', 'half a bike a year')]),
      options: [
        { id: 'default', label: 'It is already encrypted at rest by default. Buy nothing.', consequence: 'Every table is AES-256 on disk with Google\'s keys, at no cost. Bea keeps the $40.', sim: only([t('Extra cost', '$0', 'good')]) },
        { id: 'cmek', label: 'Switch to CMEK to be sure', consequence: 'It works and adds Cloud KMS charges, for control no rule asks for.', sim: only([t('Extra cost', '$1 a month', 'warn', 'and a key to manage')]) },
        { id: 'vendor', label: 'Buy the vendor\'s encryption', consequence: '$40 a month to encrypt data that is already encrypted.', sim: only([t('Extra cost', '$40 a month', 'bad')]) },
      ],
      correct: 'default', why: 'Google encrypts content at rest by default with AES-256 and its own keys. Your own keys are for when a rule says you must control them.' },
    { id: 'own-keys-csek', from: 'kofi', report: 'A hospital partner sends ride files for a study. Its rule: the key must never be stored at Google. The files live in Cloud Storage.',
      ask: 'What do you use?',
      before: only([t('hospital-study bucket', '2,100 files', 'idle', 'Cloud Storage')]),
      options: [
        { id: 'csek', label: 'Customer-supplied keys on those files', consequence: 'Tycho sends the key with each request. Cloud Storage keeps only a hash of it, so Tycho must guard the key itself.', sim: only([t('Key stored at Google', 'no', 'good')]) },
        { id: 'cmek', label: 'A software key in Cloud KMS', consequence: 'Tycho controls it, but the key is stored in Cloud KMS, at Google. The rule fails.', sim: only([t('Key stored at Google', 'yes', 'bad')]) },
        { id: 'default', label: 'Default encryption', consequence: 'Google makes and holds the key. The rule fails.', sim: only([t('Key stored at Google', 'yes', 'bad')]) },
      ],
      correct: 'csek', why: 'Only a key sent with each request, and never kept by Google, meets that rule. Cloud Storage supports it, and losing the key is now Tycho\'s problem.' },
    { id: 'own-keys-transit', from: 'ines', report: 'For the record, my office asks: are rides encrypted on the way from the app to Google, not only once stored?',
      ask: 'What is the answer?',
      before: sim([n('app', 'Rider app'), n('net', 'Internet', 'on the move'), n('bq', 'BigQuery', 'on disk')], [e('app', 'net', 2), e('net', 'bq', 2)]),
      options: [
        { id: 'transit', label: 'Yes: requests to Google Cloud over HTTPS use TLS by default. That is encryption in transit.', consequence: 'Ines notes two answers: on the move, TLS; on disk, AES-256. Both are on without anyone setting them.', sim: sim([n('app', 'Rider app'), n('net', 'Internet', 'TLS', 'good'), n('bq', 'BigQuery', 'AES-256', 'good')], [e('app', 'net', 2, 'good'), e('net', 'bq', 2, 'good')]) },
        { id: 'cmek', label: 'Only once we switch to CMEK', consequence: 'CMEK changes who holds the key on disk. It does not touch data on the move.', sim: only([t('Answer', 'wrong layer', 'bad')]) },
        { id: 'default', label: 'Encryption at rest covers it', consequence: 'At rest means on disk. On the move is a different question.', sim: only([t('Answer', 'half of it', 'warn')]) },
      ],
      correct: 'transit', why: 'At rest is data on disk; in transit is data on the move. Google encrypts both by default: AES-256 on disk, TLS on the way in.' },
    { id: 'own-keys-offboard', from: 'kofi', report: 'The van contractor\'s route copies sit in his own dataset in our project. The day his contract ends, they must be unreadable within minutes.',
      ask: 'What makes that one switch?',
      before: only([t('contractor_routes', '1,400 tables', 'idle', 'ends Friday')]),
      options: [
        { id: 'cmek', label: 'CMEK on his dataset; disable the key the day he leaves', consequence: 'Friday 17:00 the key is disabled. Within a minute or so, every table in the dataset fails to open.', sim: only([t('contractor_routes', 'unreadable', 'good', 'key disabled 17:00')]) },
        { id: 'default', label: 'Default keys, and delete the tables Friday', consequence: 'Deleted tables stay restorable for 7 days of time travel and 7 more in fail-safe.', sim: only([t('contractor_routes', 'restorable 14 days', 'warn')]) },
        { id: 'csek', label: 'CSEK on his dataset', consequence: 'BigQuery does not take customer-supplied keys.', sim: only([t('contractor_routes', 'CSEK refused', 'bad')]) },
      ],
      correct: 'cmek', why: 'With CMEK, turning off one key makes everything it locks unreadable, usually within a minute.' },
    { id: 'own-keys-denied', from: 'depot', report: 'Members moved to a Cloud KMS key at 2:00. Since then every load fails: permission denied on the key.',
      ask: 'What is missing?',
      before: only([query('LOAD DATA INTO members.riders\nFROM FILES (...)', 'Denied: cloudkms.cryptoKeyVersions.useToEncrypt', { tone: 'bad', time: '2:05' })]),
      options: [
        { id: 'kms-role', label: 'CryptoKey Encrypter/Decrypter on the key for BigQuery\'s service account', consequence: 'BigQuery can now use the key. The 2:30 load runs.', sim: only([t('Loads since 2:30', 'all green', 'good')]) },
        { id: 'default', label: 'Switch back to default encryption', consequence: 'Loads run, and the city\'s rule fails again.', sim: only([t('City rule', 'not met', 'bad')]) },
        { id: 'editor', label: 'Editor on the project for the night job', consequence: 'Still denied. The key is checked for BigQuery\'s own service account.', sim: only([t('Loads', 'still failing', 'bad')]) },
      ],
      correct: 'kms-role', why: 'BigQuery reads and writes CMEK tables through its own service account, an account for a program, and that account needs Encrypter/Decrypter on the key.' },
    { id: 'own-keys-rotate', from: 'nell', report: 'The city\'s rule wants our key rotated every 90 days. I will not set a calendar reminder for a person to do it.',
      ask: 'What do you set?',
      before: only([t('Key rotation', 'never', 'bad', 'rule: every 90 days')]),
      options: [
        { id: 'rotate', label: 'A 90 day rotation period on the key in Cloud KMS', consequence: 'Cloud KMS makes a new key version every 90 days. Nobody presses anything.', sim: only([t('Key rotation', 'every 90 days', 'good', 'automatic')]) },
        { id: 'csek', label: 'Make a new customer-supplied key every 90 days', consequence: 'A person job every quarter, and BigQuery refuses the key anyway.', sim: only([t('Key rotation', 'by hand', 'bad')]) },
        { id: 'default', label: 'Default keys', consequence: 'The rule is about Tycho\'s own key. With default keys Tycho has none.', sim: only([t('City rule', 'not met', 'bad')]) },
      ],
      correct: 'rotate', why: 'Cloud KMS rotates a key on the period you set. That is the managed way to meet a rotation rule.' },
  ],
  clue: {
    scenario: 'The city\'s rule: Tycho must [[hold]] to rider data and [[off]] when the contract ends. The data lives in [[bq]]. Members are [[riders]], and the dataset is [[size]].',
    phrases: [
      { id: 'hold', text: 'hold the key', owner: 'kofi', why: 'Default keys are Google\'s. Holding the key means CMEK or CSEK.' },
      { id: 'off', text: 'be able to turn it off', owner: 'kofi', why: 'A key Tycho can disable: a Cloud KMS key.' },
      { id: 'bq', text: 'BigQuery', owner: 'nell', alt: 'kofi', why: 'BigQuery does not take customer-supplied keys, so it is CMEK.' },
      { id: 'riders', text: '18,400 riders', owner: null, why: 'The number of riders does not change who holds the key.' },
      { id: 'size', text: '2 TB', owner: null, why: 'Size does not change the kind of key.' },
    ],
    verdict: 'CMEK: a Cloud KMS key on the members dataset.',
  },
};

// ---------- Level 6: less, on purpose ----------

const shareAccess: Idea = {
  id: 'share-live',
  idea: 'Share live, read-only data with BigQuery sharing so the city queries it in place. Find and understand your own data with Knowledge Catalog.',
  runnerUp: 'Export a copy',
  facts: ['D35', 'D36', 'D12'],
  part: 'A private BigQuery sharing listing for district_trips',
  attempt: {
    setup: 'Each night a script exports district trips to a CSV and emails Ines a link. Ines wants to query the live table from the city\'s own Google Cloud project. Her team of 30 changes every month, and the city wants to manage its own people.',
    ask: 'How does the city get in?',
    before: sim([n('tbl', 'district_trips', 'BigQuery'), n('script', 'Export script', 'runs 4:50'), n('csv', 'CSV file', 'a copy a day', 'warn'), n('city', 'City planners', '30 inboxes', 'warn')],
      [e('tbl', 'script', 1), e('script', 'csv', 1), e('csv', 'city', 1, 'warn', 'email')], undefined,
      [t('Copies of the file out there', '30 a day', 'bad', 'forwarded, never called back')]),
    options: [
      { id: 'sharing', label: 'List district_trips in a private BigQuery sharing exchange; the city subscribes',
        consequence: 'The city gets a read-only linked dataset in its own project. No data is copied. The city pays for its own queries and adds its own people. Tycho sees who queries and how much.',
        sim: sim([n('tbl', 'district_trips', 'Tycho pays storage'), n('list', 'Listing', 'private exchange', 'good'), n('link', 'Linked dataset', 'city project, read-only', 'good'), n('city', 'City planners', 'own queries', 'good')],
          [e('tbl', 'list', 2, 'good'), e('list', 'link', 2, 'good'), e('link', 'city', 2, 'good')], 'Copies made: 0. Queries this week: 214, on the city\'s bill.') },
      { id: 'export', label: 'Export a copy of district_trips to a bucket each night for the city',
        consequence: 'A copy a day, stale by morning, and Tycho cannot see who holds which copy. Ines counts a file, not the table.',
        sim: only([t('Copies of district_trips', '30 and counting', 'bad'), t('City\'s data', 'yesterday', 'warn')]) },
      { id: 'viewer-only', label: 'Grant each city planner Data Viewer on the dataset',
        consequence: 'It works, and Tycho now adds and removes 30 city people by hand every month. When someone leaves the city, Tycho has to hear about it.',
        sim: only([who([['planner 1', 'BigQuery Data Viewer', 'dataset district'], ['planner 2', 'BigQuery Data Viewer', 'dataset district'], ['…28 more', 'changes monthly', 'by hand']], { rowTone: { 2: 'warn' } })]) },
    ],
    correct: 'sharing',
    runnerUp: 'export',
    why: 'BigQuery sharing lets the city read the live table from its own project, with nothing copied, and the city manages its own people. An export is a copy that goes stale and cannot be called back. Direct grants suit a few named people, not a team that changes every month.',
  },
  incidents: [
    { id: 'share-live-journalist', from: 'kofi', report: 'A journalist wants last year\'s total trips per district, one time. She has no Google Cloud account. Twelve numbers, no riders.',
      ask: 'How does she get them?',
      before: only([table('Trips per district, last year', ['district', 'trips'], [['East', 41200], ['Harbour', 52900], ['…10 more', null]])]),
      options: [
        { id: 'export', label: 'Export the 12 totals to a CSV and send it', consequence: 'Twelve numbers in one file, done by 11:00. Nothing in it points at a rider.', sim: only([t('Rows sent', '12', 'good', 'no rider in any')]) },
        { id: 'sharing', label: 'A BigQuery sharing listing', consequence: 'She has no Google Cloud project to subscribe from.', sim: only([t('Journalist', 'cannot subscribe', 'bad')]) },
        { id: 'viewer-only', label: 'Data Viewer on the dataset', consequence: 'She has no account to grant it to, and it would open every trip.', sim: only([t('Trips she could read', '41,880', 'bad')]) },
      ],
      correct: 'export', why: 'Twelve numbers that never change, for someone with no Google Cloud account: a file is the right size. Share live data; send a finished answer.' },
    { id: 'share-live-find', from: 'nell', report: 'Three tables: rides, rides_v2, rides_final. The new analyst cannot tell which one is current or where each comes from.',
      ask: 'Where does she look?',
      before: only([table('bikes dataset', ['table', 'last changed'], [['rides', 'today'], ['rides_v2', 'March'], ['rides_final', 'June']], { rowTone: { 1: 'warn', 2: 'warn' } })]),
      options: [
        { id: 'catalog', label: 'Knowledge Catalog: search it for descriptions, glossary terms and lineage', consequence: 'rides shows its source, the dock files, and a note: current. The other two trace back to a test from March.', sim: only([table('Knowledge Catalog', ['table', 'lineage', 'note'], [['rides', 'dock files', 'current'], ['rides_v2', 'test, March', 'old'], ['rides_final', 'rides_v2', 'old']], { rowTone: { 0: 'good' } })]) },
        { id: 'sharing', label: 'List all three in BigQuery sharing', consequence: 'Now the city is confused too.', sim: only([t('Confused readers', '31', 'bad')]) },
        { id: 'export', label: 'Export all three and compare them', consequence: 'Three more copies, and still no answer to where each came from.', sim: only([t('Tables named rides', '6', 'bad')]) },
      ],
      correct: 'catalog', why: 'Knowledge Catalog (was Dataplex) indexes what each table is and where it came from, without moving data. Sharing gives data to others; the catalog helps you find and understand your own.' },
    { id: 'share-live-egress', from: 'kofi', report: 'The city\'s consultants may query the shared trips but must not copy them into tables of their own. Who else can see this, otherwise?',
      ask: 'What do you set?',
      before: only([query('CREATE TABLE consult.trips AS\nSELECT * FROM city_link.district_trips', 'Created 41,880 rows', { tone: 'bad' })]),
      options: [
        { id: 'egress', label: 'Restrict egress on the listing', consequence: 'Queries run. Copy, export and CREATE TABLE AS SELECT are blocked.', sim: only([query('CREATE TABLE consult.trips AS\nSELECT * FROM city_link.district_trips', 'Blocked: egress restricted on this listing', { tone: 'good' })]) },
        { id: 'viewer-only', label: 'Data Viewer for each consultant instead', consequence: 'They can query, and save any result wherever they like.', sim: only([t('Copies possible', 'yes', 'bad')]) },
        { id: 'export', label: 'Send them a CSV instead', consequence: 'Now the copy is the whole point.', sim: only([t('Copies', 'one per consultant', 'bad')]) },
      ],
      correct: 'egress', why: 'A listing can restrict egress: subscribers query, but copy, export, snapshot and CREATE TABLE AS SELECT are blocked.' },
    { id: 'share-live-bill', from: 'bea', report: 'The city runs 400 queries a day on our trips, under Data Viewer grants, from our project. We pay for every one. That is a bike a month.',
      ask: 'What moves the query bill to the city?',
      before: only([t('City queries on Tycho\'s bill', '$65 a month', 'bad', 'a bike a year')]),
      options: [
        { id: 'sharing', label: 'Move the city to a BigQuery sharing listing', consequence: 'The city queries its linked dataset from its own project and pays for its queries. Tycho pays to store the data.', sim: only([t('City queries on Tycho\'s bill', '$0', 'good')]) },
        { id: 'export', label: 'Send a nightly CSV instead', consequence: 'Queries stop, and so does the live data Ines asked for.', sim: only([t('City\'s data', 'yesterday', 'bad')]) },
        { id: 'limit', label: 'Ask the city to query less', consequence: 'Ines is checking the contract. She queries more.', sim: only([t('City queries on Tycho\'s bill', '$71 a month', 'bad')]) },
      ],
      correct: 'sharing', why: 'With BigQuery sharing, subscribers pay for their own queries and the publisher pays for storage.' },
    { id: 'share-live-pii', from: 'kofi', report: 'Before we share anything else: which of our 140 tables hold rider emails or phone numbers? Nobody knows, and some columns are called notes.',
      ask: 'What finds them?',
      before: only([t('Tables checked by hand', '11 of 140', 'warn')]),
      options: [
        { id: 'sdp', label: 'A Sensitive Data Protection discovery scan of BigQuery and Cloud Storage', consequence: 'It profiles every table and flags 9 that hold emails or phone numbers, two of them in notes columns.', sim: only([table('Discovery results', ['table', 'found'], [['members', 'email'], ['tickets', 'phone, in notes'], ['refunds', 'email']], { rowTone: { 0: 'warn', 1: 'warn', 2: 'warn' } })]) },
        { id: 'catalog', label: 'Search Knowledge Catalog for columns named email', consequence: 'It finds columns named email. A phone number typed into notes has no column name to find.', sim: only([t('Tables found', '6 of 9', 'warn')]) },
        { id: 'policy-tag', label: 'Put a policy tag on every column', consequence: 'Every query breaks, and nobody yet knows which columns needed it.', sim: only([t('Queries failing', 'all', 'bad')]) },
      ],
      correct: 'sdp', why: 'Sensitive Data Protection reads the data itself, so it finds personal values wherever they sit, whatever the column is called. The catalog searches what tables say about themselves.' },
  ],
  clue: {
    scenario: 'The city\'s [[team]] want to query [[live]] from [[own]]. They brief the council [[weekly]] on a [[screen]].',
    phrases: [
      { id: 'team', text: 'team of 30, which changes monthly', owner: 'nell', why: 'Tycho should not add and remove city staff by hand. The city manages its own people.' },
      { id: 'live', text: 'the live trips table', owner: 'ines', why: 'Not a copy: a linked dataset that reads the table itself.' },
      { id: 'own', text: 'their own Google Cloud project', owner: 'ines', alt: 'nell', why: 'They have a project to subscribe from, so BigQuery sharing works.' },
      { id: 'weekly', text: 'every week', owner: null, why: 'How often they brief does not change how they get the data.' },
      { id: 'screen', text: 'a meeting room screen', owner: null, why: 'The screen does not change the access.' },
    ],
    verdict: 'A private BigQuery sharing listing; the city subscribes.',
  },
};

// ---------- Peaks ----------

const peaks: Record<string, Level['peak']> = {
  'window-1': {
    by: 'kofi', title: 'Monday, 9:16',
    text: 'The van contractor runs his station counts at 9:15, as always. At 9:16 he opens members by mistake and gets Access Denied. Kofi reads the log and goes back to his emails.',
    sim: only([query('SELECT station, bikes\nFROM stations.counts', 'Read 2 MB', { tone: 'good', time: '9:15' }), query('SELECT *\nFROM members.riders', 'Access Denied: no bigquery.tables.getData', { tone: 'good', time: '9:16' })]),
  },
  'window-2': {
    by: 'kofi', title: '7:40, out of habit',
    text: 'A planner runs SELECT * on rides at 7:40. It fails and names rider_email. He adds EXCEPT and has his counts by 7:42. Support still reads emails when a rider writes in.',
    sim: only([query('SELECT *\nFROM rides', 'Denied: rider_email needs Fine-Grained Reader', { tone: 'warn', time: '7:40' }), query('SELECT * EXCEPT (rider_name, rider_email)\nFROM rides', 'Read 1.2 GB', { tone: 'good', time: '7:42' })]),
  },
  'window-3': {
    by: 'bea', title: 'First of the month',
    text: 'The rule runs on its own. 23 months of files slide to Nearline and 3 years of files are deleted. Ines rereads March at 10:00 and it opens at once. The bill is $31, down from $118.',
    sim: only([rawAge(['Standard', 'Nearline', 'deleted'], { 0: 'good', 1: 'good', 2: 'good' }), t('Storage bill', '$31 a month', 'good', 'was $118')]),
  },
  'window-4': {
    by: 'gus', title: '4:12',
    text: 'Rides as of 1:59 are back at 4:12. The night run reruns, the plan lands at 4:40, and the vans leave at 5:00 with the east side in it. At noon Ines\'s count matches.',
    sim: sim([n('tt', 'Time travel', 'as of 1:59', 'good'), n('rides', 'bikes.rides', '41,880 east rides', 'good'), n('run', 'Night run', 'done 4:40', 'good'), n('vans', 'Vans', 'leave 5:00', 'good')],
      [e('tt', 'rides', 2, 'good'), e('rides', 'run', 2, 'good'), e('run', 'vans', 2, 'good')]),
  },
  'window-5': {
    by: 'kofi', title: 'The drill',
    text: 'Kofi asks for a drill. At 10:00 Tycho disables the key, and by 10:01 every query on members fails. At 10:05 the key is on again and queries run. The city\'s lawyer writes that down too.',
    sim: only([query('SELECT COUNT(*)\nFROM members.riders', 'Failed: key disabled', { tone: 'good', time: '10:01' }), query('SELECT COUNT(*)\nFROM members.riders', 'Read 4 MB', { tone: 'good', time: '10:05' })]),
  },
  'window-6': {
    by: 'ines', title: 'The night before',
    text: 'The night before the hearing, Ines runs her own query in the city\'s project on the linked dataset. Every district, counted on its own. Her numbers match Tycho\'s.',
    sim: only([query('SELECT district, COUNT(*) AS trips\nFROM city_link.district_trips\nGROUP BY district', 'Read 40 MB, on the city\'s bill', { tone: 'good', time: '21:30', result: { columns: ['district', 'trips'], rows: [['East', 41880], ['Harbour', 52900], ['Mill', 31400]] } })]),
  },
};

const levels: Level[] = [
  { id: 'window-1', title: 'Where it runs, where it lives', hook: 'I am Kofi. I answer every rider\'s email. Who else can see this? The van contractor can open the members table.', hookBy: 'kofi', symptom: 'A contractor who can read every member', idea: runRead, peak: peaks['window-1'] },
  { id: 'window-2', title: 'Hide the column', hook: 'For the record, I asked for trips by district. You sent names and emails. If I hold them, I must protect them.', hookBy: 'ines', symptom: 'Names and emails in the city\'s copy', idea: policyTag, peak: peaks['window-2'] },
  { id: 'window-3', title: 'Older and colder', hook: 'Five years of dock files sit on the expensive shelf. Nobody opened most of them since spring. That shelf costs a bike every four months.', hookBy: 'bea', symptom: 'Old files on the expensive shelf', idea: coldClass, peak: peaks['window-3'] },
  { id: 'window-4', title: 'Undo', hook: 'At 2:00 a cleanup step deleted every east side ride. Vans leave at 5:00. Ines checks at noon.', hookBy: 'gus', symptom: 'East side rides gone overnight', idea: undo, peak: peaks['window-4'] },
  { id: 'window-5', title: 'Whose keys', hook: 'Who else can read this? The city\'s lawyer asked who holds the key to our rider data. I said Google.', hookBy: 'kofi', symptom: 'Nobody at Tycho holds a key', idea: keys, peak: peaks['window-5'] },
  { id: 'window-6', title: 'Less, on purpose', hook: 'Ines wants to run her own queries. I count the parts: a script, a file, an email. Fewer, please.', hookBy: 'nell', symptom: 'The city gets a file a day', idea: shareAccess, peak: peaks['window-6'] },
];

// ---------- Launch: The City Window, from blank, all five checks ----------

// Game prices: monthly, scaled for Tycho Bikes. Real prices depend on volume and region.

// The coupling, two ways.
// 1. How the city gets in decides who pays for a live view. Through BigQuery sharing the city pays for its own queries
//    and Tycho pays for storage (D35), so an authorized view that scans rides on every query costs Tycho nothing. When
//    the query runs in Tycho's project or with Tycho's login (grants, a dashboard, an export script), Tycho pays the scans.
// 2. What the city reads decides how month ends are kept. A table snapshot needs a table: BigQuery cannot snapshot a
//    view or a materialized view (docs.cloud.google.com/bigquery/docs/table-snapshots-intro). A view's month ends are
//    saved by a query into new tables, each billed in full; a snapshot is billed only for data that changed (D21).
// Three designs pass: the 5:30 table with snapshots (par), or an authorized view, plain or materialized, with month end copies.
// A materialized view returns fresh data, and its automatic refresh is billed to the project where it resides
// (docs.cloud.google.com/bigquery/docs/materialized-views-intro).
const VIEWS = new Set(['authview', 'authmv']);
const SCANS = 20;
/** The live view's scans land on Tycho's bill unless the city runs its own queries through BigQuery sharing. */
const tychoScans = (p: Picks) => p.hide === 'authview' && !!p.share && p.share !== 'sharing';
/** The month end step can work on what the city reads. */
const kept = (p: Picks) => !p.hide || !p.undo || (p.undo === 'snapshot' ? !VIEWS.has(p.hide) : p.undo === 'monthcopy' ? VIEWS.has(p.hide) : true);

const MV_TIP = 'Tycho pays for the materialized view\'s refreshes. Through BigQuery sharing, a plain authorized view costs Tycho nothing, because the city pays for its own queries.';
const COPY_TIP = 'Twelve saved copies are each billed in full. A snapshot of the 5:30 table is billed only for rows that changed.';
const KEY_TIP = 'No rule asks for Tycho\'s own key yet. Default encryption is free.';

const launch: LaunchSpec = {
  brief: 'Ines wants to run her own query on trips in every district, from the city\'s own project. Rides land in the rides table all day, and the rides carry names, emails, rider ids and exact times. The city checks once, at 6:00. Her team of 30 changes every month. The hearing will ask for the district table as it stood at each month end, for a year. Raw dock files are read nightly for a month, then about once a month. The city\'s rule deletes them at 2 years. No rule asks Tycho to hold its own keys. Prices are game prices, monthly.',
  checks: {
    ines: 'For the record: I run my own query on every district, and I can see any month end from the last year.',
    gus: 'The city\'s 6:00 check has last night\'s rides in it.',
    nell: 'Fewest parts. Nothing a person must run, babysit or keep in step by hand.',
    bea: 'No more than $50 a month.',
    kofi: 'Who else can see this? No rider singled out, no copies we cannot call back, nothing kept past 2 years.',
  },
  budget: 50,
  // Option order is fixed so the canvas does not jump, and set so neither first nor last is a winning habit.
  columns: [
    { key: 'share', title: 'How the city gets in', options: [
      { id: 'export', name: 'A nightly CSV export, link emailed to the city', short: 'Nightly CSV', desc: 'A script exports after the night run and emails a link at about 6:40. The export runs in Tycho\'s project.', cost: 10, managed: 1, breadth: 1 },
      { id: 'grant', name: 'Data Viewer for each city planner, plus Job User in tycho-bikes', short: 'Direct grants', desc: 'Planners query in Tycho\'s project. Tycho pays for their queries and keeps the list of 30.', cost: 45, managed: 2, breadth: 3 },
      { id: 'sharing', name: 'A private BigQuery sharing listing the city subscribes to', short: 'BigQuery sharing', desc: 'A read-only linked dataset in the city\'s project, with copying turned off. The city pays for its own queries; Tycho pays to store the data.', cost: 5, managed: 3, breadth: 2 },
      { id: 'dashboard', name: 'A Data Studio dashboard, shared with the city', short: 'Dashboard', desc: 'Tiles by district, refreshed each morning. It reads the data with Tycho\'s login, so Tycho pays for its queries.', cost: 25, managed: 3, breadth: 2 } ] },
    { key: 'hide', title: 'What the city can see', options: [
      { id: 'full', name: 'The rides table as it is', short: 'Whole rides table', desc: 'Every column, nothing to build.', cost: 0, managed: 3, breadth: 3 },
      { id: 'tag', name: 'rides, with policy tags on rider_name and rider_email', short: 'Rides, names tagged', desc: 'The two columns are closed to the city. Rider ids and exact times stay.', cost: 4, managed: 2, breadth: 2 },
      { id: 'authmv', name: 'An authorized materialized view of trips by district and hour', short: 'Materialized view', desc: 'No rider columns at all. BigQuery keeps the result up to date in the background, and the project that holds the view pays for each refresh.', cost: 5, managed: 2, breadth: 1 },
      { id: 'agg', name: 'A table of trips by district and hour, built by a scheduled query at 5:30', short: 'Table built at 5:30', desc: 'No rider columns at all. At 5:30 a scheduled query adds last night\'s trips. Tycho pays for that query.', cost: 6, managed: 2, breadth: 1 },
      { id: 'authview', name: 'An authorized view of trips by district and hour', short: 'Authorized view', desc: 'No rider columns at all, and nothing stored. It reads rides live each time it is queried, and whoever runs the query pays for the scan.', cost: 0, managed: 1, breadth: 1 } ] },
    { key: 'old', title: 'Raw dock files', options: [
      { id: 'standard', name: 'Keep every file in Standard', short: 'All in Standard', desc: 'No rule. Nothing moves, nothing is deleted.', cost: 80, managed: 3, breadth: 2 },
      { id: 'nearline', name: 'Lifecycle rule: Nearline at 30 days, delete at 2 years', short: 'Nearline, delete at 2 y', desc: 'Cheaper to keep after a month, a small fee for each read.', cost: 30, managed: 2, breadth: 1 },
      { id: 'archive', name: 'Lifecycle rule: Archive at 30 days, delete at 2 years', short: 'Archive, delete at 2 y', desc: 'Cheapest to keep, the highest fee for each read.', cost: 42, managed: 2, breadth: 1 } ] },
    { key: 'undo', title: 'Month ends for the hearing', options: [
      { id: 'timetravel', name: 'Time travel only', short: 'Time travel', desc: 'Built in. Any moment of the last 7 days.', cost: 0, managed: 3, breadth: 1 },
      { id: 'snapshot', name: 'A table snapshot of what the city reads, at each month end, kept 12 months', short: 'Month end snapshots', desc: 'A scheduled snapshot on the last day of each month. Billed only for rows that change after it.', cost: 1, managed: 2, breadth: 1 },
      { id: 'monthcopy', name: 'A month end copy of the view, kept 12 months', short: 'Month end view copies', desc: 'On the last day of each month a scheduled query saves what the view shows into a new table. Each copy is billed in full.', cost: 9, managed: 2, breadth: 1 },
      { id: 'replica', name: 'A replica of the dataset in a second region', short: 'Second region replica', desc: 'A copy kept in step, in another region.', cost: 35, managed: 2, breadth: 2 } ] },
    { key: 'keys', title: 'Keys', options: [
      { id: 'default', name: 'Google default encryption', short: 'Default keys', desc: 'AES-256 at rest with Google\'s keys. Free.', cost: 0, managed: 3, breadth: 1 },
      { id: 'cmek', name: 'CMEK: a Tycho key in Cloud KMS on the shared data', short: 'CMEK', desc: 'Tycho rotates it and can turn it off.', cost: 10, managed: 2, breadth: 1 },
      { id: 'csek', name: 'CSEK: Tycho sends its own key with each request', short: 'CSEK', desc: 'Google keeps no copy of the key.', cost: 0, managed: 1, breadth: 1 } ] },
  ],
  unused: () => [],
  judge(p: Picks): Verdict {
    const cost = (k: string) => launch.columns.find(c => c.key === k)!.options.find(o => o.id === p[k])?.cost ?? 0;
    const bill = launch.columns.reduce((s, c) => s + cost(c.key), 0) + (tychoScans(p) ? SCANS : 0);
    const mark = (fails: string[], ok: string): Mark => (fails.length ? { ok: false, why: fails.join(' ') } : { ok: true, why: ok });
    const view = VIEWS.has(p.hide ?? '');

    // Every reason each owner fails, as short sentences.
    const ines: string[] = [];
    if (p.share === 'export') ines.push('A file is not a query. Ines counts yesterday\'s copy, not the table.');
    else if (p.share === 'dashboard') ines.push('Ines sees Tycho\'s tiles. She cannot run a query of her own.');
    if (p.undo === 'timetravel') ines.push('Time travel reaches back 7 days. The hearing asks for month ends a year back.');
    else if (p.undo === 'replica') ines.push('A replica holds today\'s table, mistakes included, not each month end.');
    else if (!kept(p) && p.undo === 'snapshot') ines.push('BigQuery cannot snapshot a view, so no month end is kept.');
    else if (!kept(p)) ines.push('The month end copy saves a view, and the city reads a table. There is no view to copy, so no month end is kept.');

    const gus: string[] = [];
    if (p.share === 'export') gus.push('The CSV goes out at about 6:40. The 6:00 check opens yesterday\'s file.');

    const nell: string[] = [];
    if (p.share === 'export') nell.push('A script exports and a mailer sends, every night. Someone babysits both.');
    else if (p.share === 'grant') nell.push('Tycho adds and removes 30 city planners by hand, every month.');
    if (p.keys === 'csek') nell.push('BigQuery does not take customer-supplied keys. The design cannot be built as drawn.');

    const kofi: string[] = [];
    if (p.hide === 'full') kofi.push('Names and emails go to the city. Ines sent that back once already.');
    else if (p.hide === 'tag') kofi.push('Names are closed, but rider ids and exact times still single out the nurse who rides home at 2:00.');
    if (p.share === 'export') kofi.push('A file in 30 inboxes is forwarded and never called back.');
    if (p.old === 'standard') kofi.push('Raw files with rider details are kept past the 2 years the city\'s rule allows.');

    const month = p.undo === 'monthcopy' ? 'a saved copy of each month end' : 'a snapshot of each month end';
    const fresh = p.hide === 'agg' ? 'The table is built at 5:30, after the night run, so 6:00 has last night\'s rides.'
      : view ? 'The view reads rides as they land, so 6:00 has last night in it.' : 'The city reads rides as they land, so 6:00 has last night in it.';
    const lane = p.hide === 'full' ? 'names' : p.hide === 'tag' ? 'traced' : p.share === 'export' ? 'copies' : p.old === 'standard' ? 'kept' : 'none';
    return {
      bill,
      marks: {
        ines: mark(ines, `Ines queries every district herself and pulls ${month}.`),
        gus: mark(gus, fresh),
        nell: mark(nell, 'Every part is managed. Nobody runs a script or keeps a list by hand.'),
        kofi: mark(kofi, 'No rider column leaves Tycho, nothing can be copied out, and raw files go at 2 years.'),
      },
      lane,
    };
  },
  cheapHint(p) {
    const tips: string[] = [];
    if (p.hide === 'authmv') tips.push(MV_TIP);
    if (p.undo === 'monthcopy') tips.push(COPY_TIP);
    if (p.old === 'archive') tips.push('Archive is cheaper to keep but dearer to read, and Ines rereads a month every month. Nearline is $12 less.');
    if (p.keys === 'cmek') tips.push(KEY_TIP);
    return tips.length ? tips.join(' ') : null;
  },
  kicker: 'Week 12 · The City Window',
  twist: 'the city wants less, and the hearing wants every month end',
  diagramLabel: 'The City Window. Dashed parts are not built yet.',
  sim: (p, v) => windowSim(p, v),
  laneAxis: 'how much of one rider could leak',
  lanes: [
    { id: 'none', label: 'No rider exposed', test: v => v.lane === 'none' },
    { id: 'kept', label: 'Rider files kept too long', test: v => v.lane === 'kept' },
    { id: 'copies', label: 'Copies leave Tycho', test: v => v.lane === 'copies' },
    { id: 'traced', label: 'A rider can be traced', test: v => v.lane === 'traced' },
    { id: 'names', label: 'Names and emails go out', test: v => v.lane === 'names' },
  ],
  outcome: v => `The City Window is ${Object.values(v.marks).every(m => m?.ok) ? 'open' : 'not ready'}.`,
  share: {
    headline: ['I opened a window', 'for the city'],
    sub: ['Every district counted, no rider', 'in sight, nothing lost.'],
    parts: ['BigQuery sharing', 'Cloud Storage', 'Cloud KMS'],
    post: 'I built The City Window in a study game about data work: the city runs its own queries on every district, no rider can be singled out, and nothing is lost.',
  },
};

function windowSim(p: Picks, v: Verdict | null): Sim {
  const opt = (k: string) => launch.columns.find(c => c.key === k)!.options.find(o => o.id === p[k]);
  const tone = (ok: boolean | undefined): Tone | undefined => (v ? (ok ? 'good' : 'bad') : undefined);
  const node = (id: string, k: string, empty: string, meter: string | undefined, ok?: boolean) =>
    n(id, opt(k)?.short ?? empty, opt(k) ? meter ?? `$${opt(k)!.cost} a month` : 'not built', tone(ok), !opt(k));
  const view = VIEWS.has(p.hide ?? '');
  const monthOk = kept(p) && (p.undo === 'snapshot' || p.undo === 'monthcopy');
  const flow = (on: boolean) => (v && on ? 2 : 0);
  const cityOk = v?.marks.ines?.ok && v?.marks.gus?.ok;
  return {
    nodes: [
      node('raw', 'old', 'Raw dock files', undefined, v?.marks.kofi?.ok || p.old !== 'standard'),
      n('rides', 'rides table', opt('keys') ? opt('keys')!.short : 'keys not set', tone(p.keys !== 'csek'), !opt('keys')),
      node('hide', 'hide', 'What the city sees', tychoScans(p) ? `$${SCANS} in scans, on Tycho` : p.hide === 'authview' ? 'scans on the city\'s bill' : undefined, p.hide === 'agg' || view),
      node('share', 'share', 'How the city gets in', undefined, p.share === 'sharing'),
      node('undo', 'undo', 'Month ends', v && !kept(p) ? 'nothing kept' : undefined, monthOk),
      n('city', 'Ines, city project', v ? (cityOk ? 'own query, every district' : 'cannot check') : 'waiting', tone(cityOk)),
    ],
    edges: [
      e('raw', 'rides', flow(true), v ? 'good' : 'idle'),
      e('rides', 'hide', flow(!!opt('hide')), v ? 'good' : 'idle'),
      e('hide', 'share', flow(!!opt('share')), tone(v?.marks.kofi?.ok) ?? 'idle'),
      e('share', 'city', flow(!!cityOk), tone(cityOk) ?? 'idle'),
      e('hide', 'undo', flow(monthOk), tone(monthOk) ?? 'idle'),
    ],
  };
}

// ---------- Change orders ----------

const changes: ChangeOrder[] = [
  { id: 'city-key', by: 'kofi', text: 'The city\'s new rule: Tycho holds the key to the shared data and can turn it off the day the contract ends.',
    brief: [['No rule asks Tycho to hold its own keys.', 'The city\'s new rule: Tycho holds the key to the shared data and can turn it off when the contract ends.']],
    budget: 60,
    checks: {
      kofi: 'Who else can see this? No rider singled out, nothing copied out, nothing kept past 2 years, and the key is ours to turn off.',
      bea: 'No more than $60 a month, key included.',
    },
    dropTips: [KEY_TIP],
    judge(p, v) {
      const kofi = v.marks.kofi!;
      if (p.keys === 'default') {
        const why = 'Google\'s default keys stay Google\'s. Tycho cannot turn them off when the contract ends.';
        return { ...v, marks: { ...v.marks, kofi: { ok: false, why: kofi.ok ? why : `${kofi.why} ${why}` } } };
      }
      if (p.keys === 'cmek' && kofi.ok) return { ...v, marks: { ...v.marks, kofi: { ok: true, why: 'Tycho\'s own key in Cloud KMS. Disable it and the shared data goes dark.' } } };
      return v;
    } },
  { id: 'rush-live', by: 'gus', text: 'From 7:00 to 9:00 the city now checks every 15 minutes, on rides as they land.',
    brief: [['The city checks once, at 6:00.', 'From 7:00 to 9:00 the city checks every 15 minutes, on rides as they land.']],
    checks: { gus: 'From 7:00 to 9:00, every 15 minute check has the rides that just landed.' },
    // The month end copy tip points at the 5:30 table, which no longer passes.
    dropTips: [COPY_TIP],
    judge(p, v) {
      const gus = v.marks.gus!;
      if (p.hide === 'agg') {
        const why = 'The table is built once, at 5:30. At 8:15 the city sees nothing since 5:30.';
        return { ...v, marks: { ...v.marks, gus: { ok: false, why: gus.ok ? why : `${gus.why} ${why}` } } };
      }
      if (gus.ok && p.hide === 'authview') return { ...v, marks: { ...v.marks, gus: { ok: true, why: 'The view reads rides each time, so 8:15 has the rides from 8:10.' } } };
      if (gus.ok && p.hide === 'authmv') return { ...v, marks: { ...v.marks, gus: { ok: true, why: 'A materialized view returns fresh data, so 8:15 has the rides from 8:10.' } } };
      return v;
    } },
];

// ---------- The unit's place at Tycho ----------

function windowCloud(done: string[], launched: boolean): { title: string; sim: Sim }[] {
  const has = (id: string) => done.includes(id);
  const part = (id: string, level: string, label: string, meter: string) =>
    n(id, label, has(level) ? meter : 'not built', has(level) ? 'good' : undefined, !has(level));
  return [{
    title: 'The City Window',
    sim: {
      nodes: [
        part('raw', 'window-3', 'tycho-raw', 'Nearline at 30 days'),
        part('rides', 'window-5', 'rides', 'Tycho\'s key'),
        part('access', 'window-1', 'Who has what', 'Job User, Data Viewer'),
        part('tag', 'window-2', 'Policy tags', 'names, emails closed'),
        part('snap', 'window-4', 'Undo', 'time travel, snapshots'),
        part('list', 'window-6', 'City listing', 'BigQuery sharing'),
        n('city', 'Ines', launched ? 'her own query' : 'waiting', launched ? 'good' : undefined),
      ],
      edges: [
        e('raw', 'rides', has('window-3') ? 2 : 0),
        e('rides', 'tag', has('window-2') ? 2 : 0),
        e('access', 'rides', has('window-1') ? 1 : 0),
        e('rides', 'snap', has('window-4') ? 1 : 0),
        e('tag', 'list', has('window-6') ? 2 : 0),
        e('list', 'city', launched ? 2 : 0, launched ? 'good' : 'idle'),
      ],
    },
  }];
}

export const window: Unit = {
  id: 'window',
  number: 4,
  title: 'The City Window',
  subtitle: 'safe and shared',
  course: 'Associate Data Practitioner',
  levels,
  launch,
  changes,
  launchLine: 'For the record, I want to run my own count, on my screen. Nothing about any one rider. Show me before the hearing.',
  cloud: windowCloud,
};
