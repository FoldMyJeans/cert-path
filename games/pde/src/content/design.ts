import type { ChangeOrder, Idea, Level, LaunchSpec, Picks, Sim, SimEdge, SimNode, Tone, Unit, Verdict } from '../engine/types';

// Exam section 1 of the Professional Data Engineer course: designing data processing systems.
// It sits last on the path, as the capstone: the launch draws on every unit before it.
// Every option is the right answer somewhere in this unit, and every claim names a row in facts.ts (F56 to F67).

const n = (id: string, label: string, meter?: string, tone?: Tone, dashed?: boolean): SimNode => ({ id, label, meter, tone, dashed });
const e = (from: string, to: string, flow = 2, tone?: Tone, label?: string): SimEdge => ({ from, to, flow, tone, label });
const sim = (nodes: SimNode[], edges: SimEdge[], log?: string): Sim => ({ nodes, edges, log });
const money = (x: number) => `$${x.toLocaleString('en-US')}`;

/** Data, what guards it, who reads it. */
const guard = (data: string, dataMeter: string, via: string, viaMeter: string, who: string, whoMeter: string, tone: Tone, log?: string): Sim =>
  sim([n('d', data, dataMeter), n('g', via, viaMeter, tone), n('w', who, whoMeter, tone)], [e('d', 'g', 2), e('g', 'w', tone === 'bad' ? 0 : 2, tone)], log);

/** A source, how it moves, where it lands. */
const move = (src: string, srcMeter: string, via: string, viaMeter: string, dst: string, dstMeter: string, tone: Tone, log?: string): Sim =>
  sim([n('s', src, srcMeter), n('v', via, viaMeter, tone), n('d', dst, dstMeter, tone)], [e('s', 'v', 2), e('v', 'd', tone === 'bad' ? 0 : 2, tone)], log);

// ---------- Level 1: whose keys ----------

const keys: Idea = {
  id: 'keys',
  idea: 'Google encrypts all data at rest by default. When a regulator wants the company to control the keys, use customer-managed encryption keys (CMEK) in Cloud KMS: the company can rotate, disable or destroy them.',
  runnerUp: 'Cloud External Key Manager',
  facts: ['F56', 'F57', 'F58', 'F73', 'F94'],
  part: 'CMEK in Cloud KMS for the bank\'s datasets',
  attempt: {
    key: 'keys-c',
    setup: 'Tycho Bank is moving card data into BigQuery. The regulator says the bank must control the encryption keys: rotate them on its own schedule, and be able to make the data unreadable by turning a key off.',
    ask: 'What meets the regulator with the least to buy and run?',
    before: guard('card data', 'BigQuery', 'Encryption', 'Google-managed keys', 'Regulator', 'not satisfied', 'warn'),
    options: [
      { id: 'default', label: 'Nothing extra: BigQuery encrypts all data at rest by default',
        consequence: 'The data is encrypted, with keys Google manages. The bank cannot rotate or turn them off itself.',
        sim: guard('card data', 'encrypted', 'Google-managed keys', 'bank has no say', 'Regulator', 'not satisfied', 'bad') },
      { id: 'cmek', label: 'Customer-managed encryption keys in Cloud KMS, set as the datasets\' default key',
        consequence: 'The bank owns the keys in Cloud KMS. It rotates them, and disabling a key makes the data unreadable.',
        sim: guard('card data', 'encrypted', 'CMEK in Cloud KMS', 'bank controls', 'Regulator', 'satisfied', 'good', 'Key rotation every 90 days, set by the bank.') },
      { id: 'ekm', label: 'Cloud External Key Manager, with keys held at a partner outside Google',
        consequence: 'It works, and adds an outside key manager to buy and run. The regulator asked for control, not for keys outside Google.',
        sim: guard('card data', 'encrypted', 'External key manager', 'outside Google', 'Regulator', 'satisfied', 'warn') },
    ],
    correct: 'cmek',
    runnerUp: 'ekm',
    why: 'CMEK puts key control with the company: rotate, disable, destroy. Cloud EKM goes one step further and keeps the key outside Google, which is only needed when the rules say so. Default encryption leaves the keys with Google.',
  },
  incidents: [
    { id: 'enc-default', from: 'priya', report: 'Tycho Play\'s game logs hold no personal data. Security asks only that the data be encrypted at rest. That is the whole request.',
      ask: 'What do you add?',
      before: guard('game logs', 'BigQuery', 'Encryption', '?', 'Security', 'asking', 'idle'),
      options: [
        { id: 'cmek', label: 'CMEK in Cloud KMS', consequence: 'It works, with keys to manage and pay for that nobody asked for.', sim: guard('game logs', 'encrypted', 'CMEK', 'extra work', 'Security', 'fine', 'warn') },
        { id: 'default', label: 'Nothing: it is encrypted at rest by default', consequence: 'Every byte is already encrypted, with no keys to look after.', sim: guard('game logs', 'encrypted', 'Default encryption', 'Google-managed', 'Security', 'satisfied', 'good') },
        { id: 'ekm', label: 'Cloud External Key Manager, with a key partner', consequence: 'A key manager outside Google for logs with nothing sensitive in them.', sim: guard('game logs', 'encrypted', 'External keys', 'costly', 'Security', 'fine', 'warn') },
      ],
      correct: 'default', why: 'Google encrypts all data at rest by default. Add your own keys only when a rule asks for control over them.' },
    { id: 'enc-ekm', from: 'theo', report: 'Tycho Bank\'s regulator has a new rule. The key material must never be stored in Google Cloud at all.',
      ask: 'What meets it?',
      before: guard('card data', 'BigQuery', 'CMEK', 'keys in Cloud KMS', 'Regulator', 'not satisfied', 'bad'),
      options: [
        { id: 'ekm', label: 'Cloud External Key Manager with a partner', consequence: 'The key material stays outside Google. BigQuery uses it through CMEK.', sim: guard('card data', 'encrypted', 'Cloud EKM', 'keys outside Google', 'Regulator', 'satisfied', 'good') },
        { id: 'cmek', label: 'Keep CMEK in Cloud KMS, with tighter access', consequence: 'Cloud KMS keys are stored in Google Cloud, which the new rule forbids.', sim: guard('card data', 'encrypted', 'Cloud KMS', 'keys in Google', 'Regulator', 'not satisfied', 'bad') },
        { id: 'default', label: 'Default encryption', consequence: 'Google holds those keys too.', sim: guard('card data', 'encrypted', 'Google-managed', 'keys in Google', 'Regulator', 'not satisfied', 'bad') },
      ],
      correct: 'ekm', why: 'With Cloud EKM the key material lives in an external key manager and is never sent to Google. BigQuery supports it.' },
    { id: 'enc-csek', from: 'theo', report: 'An auditor wants Tycho Bank to send its own raw key with every BigQuery request, the way we do for objects in Cloud Storage.',
      ask: 'What do you tell them?',
      before: guard('card data', 'BigQuery', 'Raw keys?', 'requested', 'Auditor', 'asking', 'warn'),
      options: [
        { id: 'csek', label: 'Do it: customer-supplied keys on every BigQuery table', consequence: 'BigQuery does not support customer-supplied keys.', sim: guard('card data', 'BigQuery', 'Customer-supplied keys', 'not supported', 'Auditor', 'no answer', 'bad') },
        { id: 'default', label: 'Default encryption is the same thing, so nothing changes', consequence: 'It is not: Google holds those keys.', sim: guard('card data', 'BigQuery', 'Google-managed', 'no bank control', 'Auditor', 'not satisfied', 'bad') },
        { id: 'cmek', label: 'BigQuery uses CMEK instead: the bank\'s keys in Cloud KMS', consequence: 'The bank controls the keys BigQuery uses, the way BigQuery supports.', sim: guard('card data', 'BigQuery', 'CMEK', 'bank controls', 'Auditor', 'satisfied', 'good') },
      ],
      correct: 'cmek', why: 'Customer-supplied keys work for Cloud Storage, not BigQuery. For BigQuery, key control means CMEK.' },
    { id: 'enc-revoke', from: 'theo', report: 'A partner\'s contract just ended. Their datasets were encrypted with their own CMEK key, and every copy in BigQuery must be unreadable today.',
      ask: 'What does it fastest?',
      before: guard('partner datasets', 'many copies', 'CMEK key', 'enabled', 'Anyone', 'can read', 'warn'),
      options: [
        { id: 'iam', label: 'Remove the partner\'s IAM roles on every dataset', consequence: 'They lose access, but anyone else with access still reads the data.', sim: guard('partner datasets', 'readable', 'IAM', 'partner removed', 'Others', 'still read', 'warn') },
        { id: 'disable', label: 'Disable every version of the key in Cloud KMS', consequence: 'Within minutes, every table encrypted with that key stops answering, in any project.', sim: guard('partner datasets', 'unreadable', 'Key disabled', 'all copies', 'Anyone', 'cannot read', 'good') },
        { id: 'delete', label: 'Find and delete each table by hand', consequence: 'Slow, and one missed copy stays readable.', sim: guard('partner datasets', 'some left', 'Manual deletes', 'missed one', 'Anyone', 'reads the copy', 'bad') },
      ],
      correct: 'disable', why: 'With CMEK, turning off the key turns off the data. That off switch is why you hold the key yourself.' },
    { id: 'enc-vpcsc', from: 'theo', report: 'If someone steals an account with BigQuery access, they could copy card data into a project outside Tycho Bank. I think about this a lot.',
      ask: 'What stops the copy?',
      before: guard('card data', 'BigQuery', 'Stolen account', 'has access', 'Outside project', 'copy possible', 'bad'),
      options: [
        { id: 'cmek', label: 'CMEK on the datasets', consequence: 'BigQuery decrypts for any account with access, the thief included.', sim: guard('card data', 'CMEK', 'Stolen account', 'has access', 'Outside project', 'copied', 'bad') },
        { id: 'iam', label: 'Tighter IAM roles', consequence: 'Fewer accounts can read, but a stolen one that can still copies the data out.', sim: guard('card data', 'BigQuery', 'Stolen account', 'still has access', 'Outside project', 'copied', 'warn') },
        { id: 'vpcsc', label: 'VPC Service Controls', consequence: 'A service perimeter around the bank\'s projects blocks copies to projects outside it, even with valid credentials.', sim: guard('card data', 'inside perimeter', 'Stolen account', 'blocked', 'Outside project', 'nothing copied', 'good') },
      ],
      correct: 'vpcsc', why: 'VPC Service Controls draws a perimeter around projects and services, so data cannot move to resources outside it, even by an identity that has access.' },
    { id: 'enc-residency', from: 'theo', report: 'Tycho Bank\'s regulator says customer data stays in the EU. Last month a developer created a dataset in the US. It must not happen again, in any project.',
      ask: 'What stops it?',
      before: guard('customer data', 'EU and US', 'Location rule', 'none', 'Regulator', 'not satisfied', 'bad'),
      options: [
        { id: 'vpcsc', label: 'VPC Service Controls around the bank\'s projects', consequence: 'The perimeter stops copies leaving the projects. It does not decide which region a new dataset is created in.', sim: guard('customer data', 'inside perimeter', 'Perimeter', 'no location rule', 'New US dataset', 'allowed', 'bad') },
        { id: 'cmek', label: 'CMEK, with every key kept in an EU region', consequence: 'Where the keys sit does not stop someone creating a US dataset with default encryption.', sim: guard('customer data', 'EU keys', 'CMEK', 'no location rule', 'New US dataset', 'allowed', 'bad') },
        { id: 'orgpolicy', label: 'An organization policy allowing only EU locations', consequence: 'Set once at the organization and inherited by every project. Creating a resource outside the EU is refused. Ones that already exist still need moving.', sim: guard('customer data', 'EU only', 'Organization policy', 'EU locations', 'New US dataset', 'refused', 'good', 'New dataset in US refused: outside the allowed locations.') },
      ],
      correct: 'orgpolicy', why: 'Data residency is about where resources are created. The resource locations constraint in an organization policy limits that for every project below it, for new resources. VPC Service Controls and CMEK guard other things.' },
  ],
  clue: {
    scenario: 'Tycho Health stores patient visits in BigQuery, [[default]]. Its regulator says the hospital [[control]], and [[inside]]. Finance [[cost]]. The hospital [[lure]].',
    phrases: [
      { id: 'control', text: 'must rotate and disable its own keys', owner: 'theo', why: 'Keys the hospital controls: CMEK in Cloud KMS. Disabling one makes the data unreadable.' },
      { id: 'inside', text: 'does not require the keys to sit outside Google', owner: 'theo', why: 'No rule keeps the keys outside Google, so Cloud External Key Manager is not required. Cloud KMS will do.' },
      { id: 'cost', text: 'wants no key partner to pay for or run', owner: 'priya', why: 'Cloud External Key Manager needs an outside key partner. CMEK in Cloud KMS needs no partner.' },
      { id: 'default', text: 'already encrypted at rest by Google', owner: null, why: 'True of all BigQuery data. Google holds those default keys, so the hospital cannot rotate or disable them.' },
      { id: 'lure', text: 'already keeps some keys on its own hardware', owner: null, why: 'That makes Cloud External Key Manager possible, not required. The rule asks for control, and CMEK gives it.' },
    ],
    verdict: 'CMEK: keys the hospital manages in Cloud KMS.',
  },
};

// ---------- Level 2: numbers inside the words ----------

const pii: Idea = {
  id: 'pii',
  idea: 'When sensitive values hide inside free text, Sensitive Data Protection finds them and de-identifies just those values, masking or tokenizing them, and leaves the rest of the text readable.',
  runnerUp: 'A policy tag on the whole column',
  facts: ['F59', 'F60', 'F34', 'F80', 'F81'],
  part: 'Sensitive Data Protection on the chat transcripts',
  attempt: {
    key: 'pii-f',
    setup: 'Tycho Market will share support chat transcripts with an analytics vendor. Customers sometimes type card numbers and phone numbers into the chat. The vendor needs the conversations, not the numbers.',
    ask: 'What do you apply?',
    before: guard('chats', 'card numbers inside', 'Nothing', 'raw text', 'Vendor', 'would see numbers', 'bad'),
    options: [
      { id: 'colpolicy', label: 'A policy tag on the chat column, with no access for the vendor',
        consequence: 'The numbers are hidden, and so is every word of every chat. The vendor gets nothing to analyze.',
        sim: guard('chats', 'column blocked', 'Policy tag', 'whole column', 'Vendor', 'no chats', 'warn') },
      { id: 'deid', label: 'Sensitive Data Protection de-identification of card and phone numbers in the text',
        consequence: 'Each number inside a sentence is replaced, for example with [CREDIT_CARD_NUMBER]. The rest of the chat reads as before.',
        sim: guard('chats', 'numbers inside', 'De-identify', 'numbers replaced', 'Vendor', 'reads chats', 'good', '"My card is [CREDIT_CARD_NUMBER], it was charged twice."') },
      { id: 'mask', label: 'Dynamic data masking with the Hash (SHA-256) rule on the chat column',
        consequence: 'Masking replaces the whole value. The vendor gets a hash for each chat, not words.',
        sim: guard('chats', 'masked', 'Masking rule', 'whole value', 'Vendor', 'hashes only', 'bad') },
    ],
    correct: 'deid',
    runnerUp: 'colpolicy',
    why: 'Policy tags and masking rules act on whole column values. Sensitive Data Protection inspects free text and replaces only the sensitive values inside it, for example with their infoType.',
  },
  incidents: [
    { id: 'pii-discover', from: 'theo', report: 'I need to know which BigQuery tables anywhere in the Tycho organization hold personal data. Nobody has a list.',
      ask: 'What finds them?',
      before: guard('Every project', 'tables unknown', 'Nothing', 'no list', 'Theo', 'guessing', 'warn'),
      options: [
        { id: 'colpolicy', label: 'Policy tags on every column in every table, just in case', consequence: 'Tagging needs to know where the data is first.', sim: guard('Every project', 'untagged', 'Policy tags', 'where?', 'Theo', 'guessing', 'bad') },
        { id: 'discovery', label: 'Sensitive Data Protection discovery for the organization', consequence: 'It scans every table and column and reports which hold sensitive data, and how risky they are.', sim: guard('Every project', 'scanned', 'Data profiles', 'PII found in 212', 'Theo', 'has a list', 'good') },
        { id: 'survey', label: 'Ask each table owner', consequence: 'Slow, and owners miss columns they never look at.', sim: guard('Every project', 'partly known', 'Survey', 'answers vary', 'Theo', 'gaps', 'warn') },
      ],
      correct: 'discovery', why: 'The discovery service profiles BigQuery tables across a whole organization and flags sensitive columns.' },
    { id: 'pii-column', from: 'theo', report: 'A salary column sits in 12 tables across Tycho. I want one rule, managed in one place, so only HR can read salary anywhere.',
      ask: 'What do you use?',
      before: guard('12 tables', 'salary', 'Nothing', 'open', 'Everyone', 'reads salary', 'bad'),
      options: [
        { id: 'deid', label: 'De-identify salary in all 12 tables with Sensitive Data Protection', consequence: 'Then HR loses the real salaries too.', sim: guard('12 tables', 'salaries replaced', 'De-identified', 'for everyone', 'HR', 'no salaries', 'bad') },
        { id: 'views', label: 'An authorized view on each table without salary', consequence: 'Twelve views to keep in step, and the tables themselves still need locking down.', sim: guard('12 tables', 'salary', '12 views', 'to maintain', 'Everyone', 'via views', 'warn') },
        { id: 'colpolicy', label: 'One salary policy tag on the column in all 12 tables', consequence: 'One tag, one grant. HR reads salary everywhere, and nobody else can.', sim: guard('12 tables', 'tagged', 'Policy tag', 'HR only', 'Everyone else', 'other columns', 'good') },
      ],
      correct: 'colpolicy', why: 'A policy tag is managed once in a taxonomy and applied to any number of columns. Access to every tagged column follows the one grant on the tag.' },
    { id: 'pii-lastfour', from: 'theo', report: 'Support confirms callers by the last four digits of their card. Nobody in support sees a full card number. Ever.',
      ask: 'What do you set on the card column?',
      before: guard('customers', 'card_number', 'Nothing', 'open', 'Support', 'full numbers', 'bad'),
      options: [
        { id: 'mask', label: 'Dynamic data masking with the Last four characters rule, for support', consequence: 'Support sees XXXXX and the last four digits, enough to confirm a caller.', sim: guard('customers', 'card_number', 'Masking', 'last four', 'Support', 'XXXXX4242', 'good') },
        { id: 'colpolicy', label: 'A policy tag that support cannot read', consequence: 'Support sees nothing, so cannot confirm anyone.', sim: guard('customers', 'card_number', 'Policy tag', 'blocked', 'Support', 'nothing to check', 'bad') },
        { id: 'deid', label: 'De-identify the column in place with Sensitive Data Protection', consequence: 'The real numbers are gone for everyone, billing included.', sim: guard('customers', 'numbers replaced', 'De-identified', 'for everyone', 'Billing', 'no numbers', 'bad') },
      ],
      correct: 'mask', why: 'Dynamic data masking shows Masked Readers a stand-in. The Last four characters rule keeps the last four characters of a string and puts XXXXX in front.' },
    { id: 'pii-token', from: 'dana', report: 'A research partner will study Tycho Market purchases by customer. They never see a customer ID, and we must map any customer they flag back.',
      ask: 'What do you send it?',
      before: guard('purchases', 'customer_id', 'Nothing', 'open', 'Partner', 'real IDs', 'bad'),
      options: [
        { id: 'deid', label: 'Deterministic encryption with Sensitive Data Protection', consequence: 'Each customer gets the same token every time, so purchases still group. Tycho re-identifies flagged tokens with its key.', sim: guard('purchases', 'tokens', 'Deterministic encryption', 'reversible', 'Partner', 'groups by token', 'good') },
        { id: 'hash', label: 'Customer IDs hashed with HMAC-SHA-256, key kept in Cloud KMS', consequence: 'Purchases still group, but a hash can never be turned back into the customer.', sim: guard('purchases', 'hashes', 'Hashing', 'one way', 'Tycho', 'cannot map back', 'warn') },
        { id: 'replace', label: 'Every customer ID replaced with [CUSTOMER_ID]', consequence: 'Every purchase looks like the same customer. Nothing groups.', sim: guard('purchases', 'all the same', 'Replaced', 'no key left', 'Partner', 'cannot study', 'bad') },
      ],
      correct: 'deid', why: 'Deterministic encryption and format-preserving encryption give the same token for the same input and can be reversed with the key. Cryptographic hashing keeps the grouping but can never be re-identified.' },
  ],
  clue: {
    scenario: 'Tycho Media sends listener comments to a sentiment vendor. Listeners sometimes type email addresses into them, and [[noemail]]. The vendor [[needs]]. The comments [[lure]], and [[volume]].',
    phrases: [
      { id: 'noemail', text: 'the vendor\'s contract bars it from holding personal data', owner: 'theo', why: 'Values to find and replace inside the text before it leaves.' },
      { id: 'needs', text: 'needs every word around them', owner: 'job', why: 'Blocking the column would lose the wording. De-identify just the addresses.' },
      { id: 'lure', text: 'sit in one BigQuery column', owner: null, why: 'A policy tag could lock that column, but it hides the wording along with the addresses.' },
      { id: 'volume', text: 'about 2 million arrive a month, every one to be scored', owner: null, why: 'Volume changes the inspection bill, not what to apply.' },
    ],
    verdict: 'Sensitive Data Protection de-identification of the email addresses in the text.',
  },
};

// ---------- Level 3: moving in ----------

const migrate: Idea = {
  id: 'migrate',
  idea: 'Pick the transfer by data and bandwidth: Transfer Appliance when the network would take more than a week, Storage Transfer Service when it would not, BigQuery Data Transfer Service for scheduled loads from SaaS and warehouses, Datastream for live database changes.',
  runnerUp: 'Storage Transfer Service over the network',
  facts: ['F61', 'F62', 'F63', 'F64', 'F65', 'F90', 'F91'],
  part: 'a Transfer Appliance for the archive',
  attempt: {
    key: 'migrate-b',
    setup: 'Tycho Freight is moving 300 TB of archive files from its own data centre into Cloud Storage. The data centre\'s link to the internet is 100 Mbps. The move should be done within two months.',
    ask: 'How do you move it?',
    before: move('Data centre', '300 TB', 'Transfer', 'not chosen', 'Cloud Storage', 'empty', 'idle'),
    options: [
      { id: 'sts', label: 'Storage Transfer Service for on-premises data, over the 100 Mbps link',
        consequence: 'At 100 Mbps, 300 TB takes about nine months to upload, even at full speed.',
        sim: move('Data centre', '300 TB', 'Storage Transfer Service', '100 Mbps', 'Cloud Storage', 'done in 9 months', 'bad') },
      { id: 'appliance', label: 'Transfer Appliance: copy the data onto it and ship it to Google',
        consequence: 'The data travels by courier. It lands in Cloud Storage in weeks, not months.',
        sim: move('Data centre', '300 TB', 'Transfer Appliance', 'shipped', 'Cloud Storage', 'done in weeks', 'good', 'No upload over the 100 Mbps link.') },
      { id: 'bqdts', label: 'BigQuery Data Transfer Service', consequence: 'It schedules loads into BigQuery from SaaS apps, other clouds and warehouses, not file servers in a data centre.',
        sim: move('Data centre', '300 TB', 'BigQuery DTS', 'no such source', 'Cloud Storage', 'empty', 'bad') },
    ],
    correct: 'appliance',
    runnerUp: 'sts',
    why: 'Google suggests Transfer Appliance when uploading over the network would take more than a week. With enough bandwidth, Storage Transfer Service is the network route.',
  },
  incidents: [
    { id: 'mig-s3', from: 'ops', report: 'Tycho Play keeps 80 TB in an Amazon S3 bucket. It wants it all in Cloud Storage, then new files copied every day.',
      ask: 'What moves it?',
      before: move('Amazon S3', '80 TB', 'Transfer', 'not chosen', 'Cloud Storage', 'empty', 'idle'),
      options: [
        { id: 'appliance', label: 'Transfer Appliance, then daily uploads by script', consequence: 'It is for data in your own data centre. Cloud to cloud goes over the network.', sim: move('Amazon S3', '80 TB', 'Appliance', 'wrong place', 'Cloud Storage', 'empty', 'bad') },
        { id: 'sts', label: 'Storage Transfer Service, with a daily schedule', consequence: 'It copies the bucket, then the new files each day.', sim: move('Amazon S3', '80 TB', 'Storage Transfer Service', 'daily', 'Cloud Storage', 'in sync', 'good') },
        { id: 'datastream', label: 'Datastream', consequence: 'It replicates databases, not buckets.', sim: move('Amazon S3', 'files', 'Datastream', 'databases only', 'Cloud Storage', 'empty', 'bad') },
      ],
      correct: 'sts', why: 'Storage Transfer Service moves data from other clouds and on-premises storage into Cloud Storage, once or on a schedule.' },
    { id: 'mig-ads', from: 'priya', report: 'Marketing wants yesterday\'s Google Ads data in BigQuery every morning, and nobody wants to write or run code for it.',
      ask: 'What loads it?',
      before: move('Google Ads', 'daily', 'Load', 'not set', 'BigQuery', 'empty', 'idle'),
      options: [
        { id: 'bqdts', label: 'BigQuery Data Transfer Service, Google Ads connector', consequence: 'A scheduled transfer lands each day\'s data in BigQuery. No code.', sim: move('Google Ads', 'daily', 'BigQuery DTS', 'scheduled', 'BigQuery', 'fresh each morning', 'good') },
        { id: 'sts', label: 'Storage Transfer Service', consequence: 'It moves files into Cloud Storage, not Ads reports into BigQuery.', sim: move('Google Ads', 'reports', 'Storage Transfer', 'wrong source', 'BigQuery', 'empty', 'bad') },
        { id: 'script', label: 'A script that calls the Google Ads API each night and loads BigQuery', consequence: 'It works, and it is exactly the code they wanted to avoid.', sim: move('Google Ads', 'daily', 'Your script', 'to maintain', 'BigQuery', 'loaded', 'warn') },
      ],
      correct: 'bqdts', why: 'BigQuery Data Transfer Service runs scheduled loads from sources like Google Ads into BigQuery, with no code.' },
    { id: 'mig-cdc', from: 'dana', report: 'The orders database is MySQL, in our own data centre. BigQuery needs its changes as rows change, not once a night.',
      ask: 'What carries the changes?',
      before: move('MySQL orders', 'changing', 'Feed', 'nightly dump', 'BigQuery', 'a day old', 'warn'),
      options: [
        { id: 'datastream', label: 'Datastream', consequence: 'It reads MySQL\'s binary log, and each insert, update and delete flows into BigQuery soon after it happens.', sim: move('MySQL orders', 'binary log', 'Datastream', 'change data capture', 'BigQuery', 'near real time', 'good') },
        { id: 'bqdts', label: 'BigQuery Data Transfer Service', consequence: 'It schedules batch loads. Changes still arrive in batches.', sim: move('MySQL orders', 'changing', 'Scheduled loads', 'batches', 'BigQuery', 'behind', 'warn') },
        { id: 'dms', label: 'Database Migration Service', consequence: 'It moves a database to Cloud SQL or AlloyDB, not into BigQuery.', sim: move('MySQL orders', 'changing', 'DMS', 'to Cloud SQL', 'BigQuery', 'nothing', 'bad') },
      ],
      correct: 'datastream', why: 'Datastream is serverless change data capture: it reads MySQL\'s binary log or PostgreSQL\'s logical decoding and replicates changes into BigQuery.' },
    { id: 'mig-dms', from: 'ops', report: 'Tycho is moving its own PostgreSQL orders database to Cloud SQL. Shops must stay open, so downtime must be minutes.',
      ask: 'What moves it?',
      before: move('PostgreSQL', 'live orders', 'Move', 'not chosen', 'Cloud SQL', 'empty', 'idle'),
      options: [
        { id: 'dump', label: 'Stop the shops overnight, dump the database, restore it', consequence: 'Hours of downtime while the dump and restore run.', sim: move('PostgreSQL', 'stopped', 'Dump and restore', 'hours', 'Cloud SQL', 'restored', 'bad') },
        { id: 'datastream', label: 'Datastream into BigQuery', consequence: 'That feeds analytics. The shops need a working database.', sim: move('PostgreSQL', 'live', 'Datastream', 'to BigQuery', 'Cloud SQL', 'empty', 'bad') },
        { id: 'dms', label: 'Database Migration Service, replicating, then cut over', consequence: 'Cloud SQL keeps in step while shops run. The cutover takes minutes.', sim: move('PostgreSQL', 'live', 'DMS', 'continuous', 'Cloud SQL', 'cut over', 'good') },
      ],
      correct: 'dms', why: 'Database Migration Service replicates a database to Cloud SQL continuously, so the switch at the end needs only minutes of downtime.' },
    { id: 'mig-kafka', from: 'dana', report: 'Tycho Freight\'s own data centre runs Kafka. Forty apps send and read truck events through it with Kafka clients. Move it to Google Cloud, with no app code changed.',
      ask: 'Where does the stream go?',
      before: move('Kafka', '40 apps', 'Move', 'not chosen', 'Google Cloud', 'empty', 'idle'),
      options: [
        { id: 'pubsub', label: 'Pub/Sub, a topic per Kafka topic', consequence: 'Pub/Sub is managed and scales, but it has its own clients, not Kafka\'s. Forty apps get their messaging code rewritten.', sim: move('Kafka', '40 apps', 'Pub/Sub', '40 rewrites', 'Google Cloud', 'months away', 'warn') },
        { id: 'kafka', label: 'Managed Service for Apache Kafka', consequence: 'The same open source Kafka, with brokers run by Google. The forty apps point at the new brokers and change no code.', sim: move('Kafka', '40 apps', 'Managed Kafka', 'same clients', 'Google Cloud', 'moved', 'good') },
        { id: 'datastream', label: 'Datastream, reading the Kafka logs', consequence: 'Datastream reads the change logs of databases such as MySQL, PostgreSQL, Oracle and SQL Server. Kafka is not a database.', sim: move('Kafka', 'events', 'Datastream', 'databases only', 'Google Cloud', 'nothing', 'bad') },
      ],
      correct: 'kafka', why: 'Managed Service for Apache Kafka runs the same open source Kafka, so apps move without code changes. Pub/Sub is Google\'s own messaging service, with its own clients.' },
    { id: 'mig-hadoop', from: 'theo', report: 'Tycho Bank runs 300 nightly jobs on its own Hadoop cluster. The data centre lease ends in March. The jobs must move as they are, with no rewrite.',
      ask: 'Where do the jobs run?',
      before: move('Hadoop cluster', '300 jobs', 'Move', 'not chosen', 'Google Cloud', 'by March', 'idle'),
      options: [
        { id: 'bigquery', label: 'BigQuery, the jobs turned into SQL', consequence: 'A fine home for many of them, after 300 rewrites. Not by March.', sim: move('Hadoop cluster', '300 jobs', 'Rewrite to SQL', '300 rewrites', 'BigQuery', 'late', 'warn') },
        { id: 'dataflow', label: 'Dataflow, with each job ported to Beam', consequence: 'Dataflow runs Beam pipelines. Every one of the 300 jobs gets rewritten first.', sim: move('Hadoop cluster', '300 jobs', 'Port to Beam', '300 rewrites', 'Dataflow', 'late', 'warn') },
        { id: 'spark', label: 'Managed Service for Apache Spark clusters', consequence: 'Hadoop and Spark jobs run as they are, on clusters Google manages. The 300 jobs move without redevelopment.', sim: move('Hadoop cluster', '300 jobs', 'Managed Spark', 'unchanged', 'Google Cloud', 'by March', 'good') },
      ],
      correct: 'spark', why: 'Managed Service for Apache Spark (formerly Dataproc) runs open source Hadoop and Spark, so existing jobs move in without redevelopment. Dataflow and BigQuery are good homes after a rewrite.' },
  ],
  clue: {
    scenario: 'Tycho Media is moving [[size]] of raw footage from a regional office to Cloud Storage. The office\'s [[link]], and the footage [[deadline]]. Storage Transfer Service [[lure]]. The footage is [[files]].',
    phrases: [
      { id: 'size', text: '80 TB', owner: 'job', why: 'A lot of data for a small link: bandwidth will decide.' },
      { id: 'link', text: 'only internet link is 50 Mbps', owner: 'job', why: '80 TB at 50 Mbps takes about five months at full speed, far past the one week line.' },
      { id: 'deadline', text: 'is due in 3 months', owner: 'dana', why: 'The network cannot meet it. An appliance can. Google\'s example: under 25 days to receive and fill one, then about 10 business days to land.' },
      { id: 'lure', text: 'can copy straight from the office\'s file servers', owner: null, why: 'It can, with transfer agents on the office machines, but at 50 Mbps it would still take about five months.' },
      { id: 'files', text: 'about 4 million files', owner: null, why: 'File count slows any copy a little. The link speed is what rules the network out.' },
    ],
    verdict: 'Transfer Appliance: ship the data instead of uploading it.',
  },
};

// ---------- Level 4: finding the right table ----------

const govern: Idea = {
  id: 'govern',
  idea: 'Knowledge Catalog (formerly Dataplex Universal Catalog) makes data findable and trustworthy: search across projects with a business glossary, profiles of what each table holds, data quality scans, and lineage of where data came from.',
  runnerUp: 'Data profiling',
  facts: ['F66', 'F67'],
  part: 'Knowledge Catalog across Tycho',
  attempt: {
    key: 'govern-a',
    setup: 'Tycho has 3,000 BigQuery tables across 40 projects. Analysts cannot find the trusted orders table, so they build their own copies, and three dashboards show three different revenue numbers.',
    ask: 'What helps them find the right data?',
    before: guard('3,000 tables', '40 projects', 'Nothing', 'no index', 'Analysts', 'build copies', 'bad'),
    options: [
      { id: 'profile', label: 'Data profiling scans on every table',
        consequence: 'Each table gets statistics: nulls, distinct values, ranges. Nothing says which orders table is the trusted one.',
        sim: guard('3,000 tables', 'profiled', 'Profiles', 'stats only', 'Analysts', 'still guessing', 'warn') },
      { id: 'lineage', label: 'Data lineage on the dashboards',
        consequence: 'It shows where each dashboard\'s numbers came from, after the fact. It does not help someone find the right table first.',
        sim: guard('3,000 tables', 'traced', 'Lineage', 'after the fact', 'Analysts', 'still copying', 'warn') },
      { id: 'catalog', label: 'Knowledge Catalog search and a business glossary',
        consequence: 'Analysts search "orders", see the glossary term and the table a trusted-data aspect marks as official, with its owner, and use that one.',
        sim: guard('3,000 tables', 'cataloged', 'Knowledge Catalog', 'search, glossary', 'Analysts', 'find it', 'good', 'Search "orders": 1 table marked trusted, owner Sales Ops.') },
    ],
    correct: 'catalog',
    runnerUp: 'profile',
    why: 'Finding the right data is search and shared meaning: a catalog with a business glossary. Profiles give statistics, quality scans check rules, and lineage traces a number back to its sources. None of them tells an analyst which table to use.',
  },
  incidents: [
    { id: 'gov-lineage', from: 'theo', report: 'The board dashboard shows a wrong total. I need every upstream table and job that feeds it, end to end, before the board asks.',
      ask: 'What shows it?',
      before: guard('Upstream', 'unknown', 'Nothing', '?', 'Theo', 'tracing by hand', 'warn'),
      options: [
        { id: 'catalog', label: 'Search the catalog for the dashboard\'s table', consequence: 'It finds the table, not the chain of jobs behind it.', sim: guard('Upstream', 'unknown', 'Search', 'one table', 'Theo', 'still tracing', 'warn') },
        { id: 'lineage', label: 'Data lineage in Knowledge Catalog', consequence: 'A graph of every source table and job that feeds it, back to the raw data.', sim: guard('Upstream', '14 tables, 9 jobs', 'Lineage graph', 'end to end', 'Theo', 'finds the bad join', 'good') },
        { id: 'quality', label: 'A data quality scan on the dashboard\'s table', consequence: 'It may catch the bad total, not where it came from.', sim: guard('Upstream', 'unknown', 'Quality scan', 'one table', 'Theo', 'no trail', 'warn') },
      ],
      correct: 'lineage', why: 'Data lineage records how data moves and is transformed between BigQuery tables and jobs, so you can trace a number to its sources.' },
    { id: 'gov-quality', from: 'dana', report: 'Every morning the orders table gets checked: no missing order IDs, every amount above zero. If it fails, somebody hears about it.',
      ask: 'What runs the checks?',
      before: guard('orders', 'unchecked', 'Nothing', '?', 'Dana', 'trusts blindly', 'warn'),
      options: [
        { id: 'quality', label: 'A data quality scan', consequence: 'Each morning the two rules run in Knowledge Catalog, and a low score emails the owners.', sim: guard('orders', 'scanned daily', 'Quality rules', '2 rules pass', 'Dana', 'trusts it', 'good') },
        { id: 'profile', label: 'A data profiling scan', consequence: 'It reports statistics. It does not pass or fail rules.', sim: guard('orders', 'profiled', 'Profile', 'no rules', 'Dana', 'no verdict', 'warn') },
        { id: 'lineage', label: 'Data lineage', consequence: 'Lineage shows where rows came from, not whether they are valid.', sim: guard('orders', 'traced', 'Lineage', 'no checks', 'Dana', 'no verdict', 'bad') },
      ],
      correct: 'quality', why: 'Data quality scans check data against rules you define, on a schedule, and can alert when a rule fails.' },
    { id: 'gov-profile', from: 'job', report: 'Before using a new shipments table, an analyst wants each column\'s null rate, distinct values and value ranges.',
      ask: 'What gives that?',
      before: guard('shipments', 'new', 'Nothing', '?', 'Analyst', 'unsure', 'idle'),
      options: [
        { id: 'quality', label: 'A data quality scan', consequence: 'It needs rules first, and the analyst does not know the data yet.', sim: guard('shipments', 'no rules', 'Quality scan', 'nothing to check', 'Analyst', 'unsure', 'warn') },
        { id: 'catalog', label: 'Search the catalog', consequence: 'Search finds the table and its description, not statistics on every column.', sim: guard('shipments', 'found', 'Search', 'description', 'Analyst', 'unsure', 'warn') },
        { id: 'profile', label: 'A data profiling scan', consequence: 'Null rates, distinct counts and ranges for every column, in one report.', sim: guard('shipments', 'profiled', 'Profile', 'every column', 'Analyst', 'knows the data', 'good') },
      ],
      correct: 'profile', why: 'Data profiling reports statistics such as null percentages, uniqueness and value distributions for each column.' },
  ],
  clue: {
    scenario: 'Tycho Market has 2,000 tables across 60 projects, and analysts [[find]]. They [[official]]. Three teams [[meaning]]. Every table [[lure]], and most [[nightly]].',
    phrases: [
      { id: 'find', text: 'must find any table in minutes, not days', owner: 'dana', why: 'One search across all 60 projects: Knowledge Catalog.' },
      { id: 'official', text: 'cannot tell which of five sales tables is official', owner: 'job', why: 'An aspect in the catalog marks the official table and its owner.' },
      { id: 'meaning', text: 'count an active customer three ways, and the board needs one', owner: 'job', why: 'A business glossary gives one shared definition, linked to the tables that hold it.' },
      { id: 'lure', text: 'already has data profiling: null counts and value ranges', owner: null, why: 'Profiles say what a table holds. They do not make it findable, mark the official one, or define a term.' },
      { id: 'nightly', text: 'refresh nightly', owner: null, why: 'Freshness is a quality question. The gap here is finding and trusting the right table.' },
    ],
    verdict: 'Knowledge Catalog search, an aspect marking the official table, and a business glossary.',
  },
};

// ---------- Launch: Tycho Bank moves in ----------

const opt = (k: string, id: string | null | undefined) => launch.columns.find(c => c.key === k)!.options.find(o => o.id === id);

function bankSim(p: Picks, v: Verdict | null): Sim {
  const mv = opt('move', p.move), sy = opt('sync', p.sync), ky = opt('keys', p.keys), pi = opt('pii', p.pii);
  const tone = (b: boolean | undefined): Tone | undefined => (v ? (b ? 'good' : 'bad') : undefined);
  const on = (b: boolean) => (v ? (b ? 2 : 0) : 0);
  // Each part is tinted by its own check, so a failed launch points at the part that failed.
  const part = (k: string) => v?.parts?.[k] ?? false;
  const moveOk = part('move'), syncOk = part('sync'), keyOk = part('keys'), piiOk = part('pii');
  return {
    nodes: [
      n('h', 'Card history', v && moveOk ? '300 TB, moved' : '300 TB on site'),
      n('p', 'Payments DB', 'live, on site'),
      n('m', mv?.short ?? 'Move history', !mv ? 'not set' : v && p.move === 'appliance' && !moveOk ? 'about 5 weeks' : v && p.move === 'cp' ? 'about 9 months' : mv.cost ? `${money(mv.cost)}` : 'no extra cost', tone(v ? moveOk : undefined), !mv),
      n('s', sy?.short ?? 'Feed payments', sy ? ({ nightly: 'once a night', datastream: v && !syncOk ? 'raw card numbers' : 'every change', dsflow: v && syncOk ? 'cleaned on the way' : 'every change', dms: 'a copy kept in step' } as Record<string, string>)[sy.id] : 'not set', tone(v ? syncOk : undefined), !sy),
      n('b', 'BigQuery', ky ? ky.short : 'keys?', tone(v ? keyOk : undefined), !ky),
      n('a', 'Analysts', pi ? pi.short : 'notes?', tone(v ? piiOk : undefined), !pi),
    ],
    edges: [
      e('h', 'm', on(true), v ? 'good' : 'idle'),
      e('m', 'b', on(moveOk), v ? (moveOk ? 'good' : 'bad') : 'idle'),
      e('p', 's', on(true), v ? 'good' : 'idle'),
      e('s', 'b', on(syncOk), v ? (syncOk ? 'good' : 'bad') : 'idle'),
      e('b', 'a', on(!!v), v ? (piiOk ? 'good' : 'bad') : 'idle'),
    ],
  };
}

// Game prices: first month. Storage Transfer Service bills agent transfers per GB (about $3,750 for 300 TB); a Transfer Appliance is about $2,100 with shipping.
// Twist over the levels: the appliance is cheaper, but the history is due in two weeks. Only the network over the Interconnect makes it.
const launch: LaunchSpec = {
  brief: 'Tycho Bank moves its analytics to Google Cloud. 300 TB of card history sits in its data centre, which now has a 10 Gbps Cloud Interconnect to Google. The history must be in Google Cloud within two weeks. The payments database there stays live and must feed BigQuery. The regulator wants bank-controlled keys. Customers type card numbers into free-text dispute notes, in the history and in new payments every day, and analysts read those notes.',
  checks: {
    job: 'All card history and live payments in BigQuery, and analysts can read the dispute notes.',
    dana: 'History in Google Cloud within two weeks. Each payment in BigQuery within the hour.',
    priya: 'Under $5,500 for the first month.',
    theo: 'Keys the bank controls, and no raw card number is stored where analysts query.',
  },
  budget: 5500,
  oneOff: true,
  columns: [
    { key: 'move', title: 'Move the card history to Cloud Storage, then load it', ideas: ['migrate'], options: [
      { id: 'cp', name: 'Copy with gcloud storage from one admin\'s desktop, over the office\'s 100 Mbps line', short: 'Desktop copy', desc: 'No setup. One machine, one slow line.', cost: 0, managed: 1 },
      { id: 'sts', name: 'Storage Transfer Service for on-premises data, over the Interconnect', short: 'Storage Transfer', desc: 'Agents in the data centre push over the 10 Gbps link. Billed per GB.', cost: 3750, managed: 3 },
      { id: 'appliance', name: 'Transfer Appliance, shipped to Google', short: 'Transfer Appliance', desc: 'Copy onto the appliance and courier it.', cost: 2100, managed: 2 } ] },
    { key: 'sync', title: 'Feed the live payments', ideas: ['migrate'], options: [
      { id: 'nightly', name: 'A nightly export to Cloud Storage, then a load job', short: 'Nightly load', desc: 'One batch a night.', cost: 20, managed: 1 },
      { id: 'datastream', name: 'Datastream from the payments database straight into BigQuery', short: 'Datastream', desc: 'Change data capture, continuous, straight into tables.', cost: 400, managed: 2 },
      { id: 'dsflow', name: 'Datastream into Cloud Storage, then a Dataflow job into BigQuery', short: 'Datastream and Dataflow', desc: 'Change data capture, landing as files first.', cost: 650, managed: 1 },
      { id: 'dms', name: 'Database Migration Service, continuous replication', short: 'Migration Service', desc: 'Keeps a copy of the database in step.', cost: 250, managed: 3 } ] },
    { key: 'keys', title: 'Encryption keys', ideas: ['keys'], options: [
      { id: 'default', name: 'Default encryption at rest', short: 'Google-managed keys', desc: 'Encrypted, keys held by Google.', cost: 0, managed: 3 },
      { id: 'cmek', name: 'CMEK in Cloud KMS, the datasets\' default key', short: 'CMEK', desc: 'The bank rotates and can disable them.', cost: 30, managed: 2 },
      { id: 'ekm', name: 'Cloud External Key Manager, keys at a partner', short: 'External keys', desc: 'Key material never stored in Google Cloud.', cost: 700, managed: 1 } ] },
    { key: 'pii', title: 'Card numbers in the notes', ideas: ['pii'], options: [
      { id: 'none', name: 'Trust analysts not to look', short: 'Notes as typed', desc: 'Nothing changes.', cost: 0, managed: 1 },
      { id: 'deid', name: 'Sensitive Data Protection de-identifies card numbers as the notes load', short: 'De-identified notes', desc: 'Card numbers replaced, the words kept.', cost: 300, managed: 2 },
      { id: 'remote', name: 'Sensitive Data Protection through a BigQuery remote function, at query time', short: 'De-identified at query', desc: 'Raw notes stored; every query result is cleaned.', cost: 600, managed: 1 },
      { id: 'colpolicy', name: 'A policy tag on the notes column, no access for analysts', short: 'Notes blocked', desc: 'The whole column hidden.', cost: 0, managed: 3 } ] },
  ],
  unused: () => [],
  judge(p: Picks): Verdict {
    const bill = ['move', 'sync', 'keys', 'pii'].reduce((s, k) => s + (opt(k, p[k])?.cost ?? 0), 0);
    let job = true;
    let jobWhy = 'History and payments both land in BigQuery, and analysts read the notes with card numbers replaced.';
    if (p.sync === 'dms') { job = false; jobWhy = 'Database Migration Service keeps a copy of the database in Cloud SQL. Nothing reaches BigQuery.'; }
    else if (p.pii === 'colpolicy') { job = false; jobWhy = 'The policy tag hides every word of the notes. Analysts cannot read the disputes they need.'; }
    else if (p.pii === 'none') jobWhy = 'Analysts read the notes, card numbers and all.';
    else if (p.sync === 'datastream' && p.pii === 'deid') jobWhy = 'History and payments both land in BigQuery, and analysts can read every note.';
    let fast = true;
    let fastWhy = 'Over the 10 Gbps Interconnect, 300 TB moves in three or four days, and Datastream brings each payment in minutes after it happens.';
    if (p.move === 'cp') { fast = false; fastWhy = 'At 100 Mbps, 300 TB takes about nine months, even at full speed.'; }
    else if (p.move === 'appliance') { fast = false; fastWhy = 'The appliance is the cheaper route, but it takes weeks: up to 25 days to fill and ship it, then about 10 business days to load. The deadline is two weeks.'; }
    else if (p.sync === 'nightly') { fast = false; fastWhy = 'A nightly load leaves each payment up to a day behind.'; }
    else if (p.sync === 'dms') { fast = false; fastWhy = 'History moves in days, but the payments copy is in Cloud SQL. No payment reaches BigQuery, within the hour or ever.'; }
    let safe = true;
    let safeWhy = 'The bank holds the keys, and analysts never see a card number.';
    if (p.keys === 'default') { safe = false; safeWhy = 'Default encryption leaves the keys with Google. The regulator wants the bank to control them.'; }
    else if (p.pii === 'none') { safe = false; safeWhy = 'Card numbers in the notes reach every analyst who reads them.'; }
    else if (p.pii === 'remote') { safe = false; safeWhy = 'Query results are cleaned, but the raw card numbers stay stored in the notes table, in reach of every query and export.'; }
    // The coupling: load-time de-identification cleans what loads. Datastream straight into BigQuery writes each new
    // payment's notes as typed, so the live feed must go through a job that can clean it on the way.
    else if (p.sync === 'datastream' && p.pii !== 'colpolicy') { safe = false; safeWhy = 'The history was cleaned as it loaded, but Datastream writes each new payment straight into BigQuery, card numbers as typed. Nothing cleans the live notes.'; }
    else if (p.keys === 'ekm') safeWhy = 'External keys meet the rule, and go beyond it: the regulator asked for control, which CMEK gives for far less.';
    else if (p.pii === 'colpolicy') safeWhy = 'No card number reaches an analyst, because no note does.';
    const lane = !job ? 'broken' : !fast ? 'slow' : safe ? 'ok' : 'exposed';
    const parts = { move: p.move === 'sts', sync: p.sync === 'dsflow' || (p.sync === 'datastream' && p.pii !== 'deid'), keys: p.keys === 'cmek' || p.keys === 'ekm', pii: p.pii === 'deid' };
    return { bill, job, jobWhy, fast, fastWhy, lagSeconds: 0, lag: '', safe, safeWhy, lane, parts };
  },
  kicker: 'New brief · Tycho Bank moves in',
  twist: 'the history is due in two weeks, over a live 10 Gbps Interconnect',
  diagramLabel: "Tycho Bank's move to Google Cloud. Dashed parts are not built yet.",
  sim: (p, v) => bankSim(p, v),
  laneAxis: 'what the regulator and the analysts get',
  lanes: [
    { id: 'ok', label: 'Moved, safe', test: v => v.lane === 'ok' },
    { id: 'exposed', label: 'Not protected', test: v => v.lane === 'exposed' },
    { id: 'slow', label: 'Too slow', test: v => v.lane === 'slow' },
    { id: 'broken', label: 'Missing data', test: v => v.lane === 'broken' },
  ],
  outcome: v => (v.lane === 'ok' ? 'The bank is moved, live and protected.' : v.lane === 'exposed' ? (v.parts?.keys === false ? 'The data moved, but Google still holds the keys.' : 'The data moved, but card numbers reach analysts.') : v.lane === 'slow' ? (v.parts?.move === false ? 'The 300 TB move misses the two weeks.' : 'The payments copy runs a day behind.') : 'Analysts are missing data they need.'),
  share: {
    headline: ["I designed a bank's move", 'to Google Cloud'],
    sub: ['300 TB in days, payments live,', 'its own keys, no card numbers leaked.'],
    parts: ['Storage Transfer Service', 'Datastream and Dataflow', 'Cloud KMS'],
    post: 'I designed the move of a bank\'s analytics to Google Cloud in a study game about data engineering: 300 TB in days, live payments into BigQuery, bank-controlled keys, and no card number reaching an analyst.',
  },
  cheapHint(p) {
    const tips: string[] = [];
    if (p.pii === 'remote') tips.push('De-identifying once as the notes load costs less than calling Sensitive Data Protection on every query.');
    if (p.keys === 'ekm') tips.push('The regulator asked for bank-controlled keys: CMEK in Cloud KMS is enough.');
    return tips.length ? tips.join(' ') : null;
  },
};

// ---------- Peaks ----------

const peaks: Record<string, Level['peak']> = {
  'design-1': {
    by: 'theo', title: 'The audit',
    text: 'The regulator\'s auditor asks to see key control. Theo shows the rotation schedule, then disables a test key: its table stops answering within a minute. Audit passed.',
    sim: guard('test table', 'unreadable', 'Key disabled', 'by the bank', 'Auditor', 'satisfied', 'good', 'Audit closed, no findings.'),
  },
  'design-2': {
    by: 'theo', title: 'Ten thousand chats',
    text: 'The first batch of 10,000 chats goes to the vendor. 1,340 card numbers and 2,210 phone numbers were replaced. Not one reached the vendor.',
    sim: guard('10,000 chats', '3,550 numbers', 'De-identify', 'all replaced', 'Vendor', 'reads chats', 'good', 'Sensitive values found: 3,550. Sent: 0.'),
  },
  'design-3': {
    by: 'dana', title: 'Delivery day',
    text: 'Three weeks after the order, the appliance reaches Google. Ten business days later 300 TB sit in Cloud Storage, checked file by file, months ahead of the nine-month upload estimate.',
    sim: move('Data centre', '300 TB', 'Transfer Appliance', 'arrived', 'Cloud Storage', 'all files checked', 'good', 'Transfer complete.'),
  },
  'design-4': {
    by: 'job', title: 'One number',
    text: 'Quarter close: every dashboard reads the orders table marked trusted. Three revenue numbers become one, and finance signs off in an hour.',
    sim: guard('orders', 'marked trusted', 'Knowledge Catalog', 'one source', 'Dashboards', 'one revenue number', 'good', 'Search "orders": 1 table marked trusted.'),
  },
};

const levels: Level[] = [
  { id: 'design-1', title: 'Whose keys?', hook: 'The regulator wants to know who holds our keys. "Google does" is the wrong answer.', hookBy: 'theo', symptom: 'A regulator unhappy with the keys', idea: keys, peak: peaks['design-1'] },
  { id: 'design-2', title: 'Numbers in the words', hook: 'The vendor gets the chats. Not one card number goes with them.', hookBy: 'theo', symptom: 'Card numbers hidden inside text', idea: pii, peak: peaks['design-2'] },
  { id: 'design-3', title: 'Moving in', hook: 'Three hundred terabytes, a slow line, and two months. Get it here.', hookBy: 'dana', symptom: 'An upload that would take nine months', idea: migrate, peak: peaks['design-3'] },
  { id: 'design-4', title: 'Which table?', hook: 'Three dashboards, three revenue numbers. Which one do I give the board?', hookBy: 'dana', symptom: 'Three answers to one question', idea: govern, peak: peaks['design-4'] },
];

function designCloud(done: string[], _launched: boolean): { title: string; sim: Sim }[] {
  const has = (id: string) => done.includes(id);
  const l1 = has('design-1'), l2 = has('design-2'), l3 = has('design-3'), l4 = has('design-4');
  const bank: Sim = {
    nodes: [
      n('h', 'Freight archive', '300 TB'),
      n('m', 'Transfer Appliance', l3 ? 'delivered' : 'not used', l3 ? 'good' : undefined, !l3),
      n('b', 'BigQuery', l1 ? 'CMEK, bank keys' : 'card data', l1 ? 'good' : undefined),
      n('d', 'Sensitive Data Protection', l2 ? 'numbers replaced' : 'not set', l2 ? 'good' : undefined, !l2),
      n('c', 'Knowledge Catalog', l4 ? 'one trusted table' : 'not set', l4 ? 'good' : undefined, !l4),
    ],
    edges: [
      e('h', 'm', l3 ? 2 : 0, l3 ? 'good' : 'idle'),
      e('m', 'b', l3 ? 2 : 0, l3 ? 'good' : 'idle'),
      e('b', 'd', l2 ? 2 : 0, l2 ? 'good' : 'idle'),
      e('b', 'c', l4 ? 2 : 0, l4 ? 'good' : 'idle'),
    ],
    log: undefined,
  };
  return [{ title: 'Tycho on Google Cloud', sim: bank }];
}

// ---------- Change orders: one fact changes after the launch passes ----------

const laneOf = (v: Verdict) => (!v.job ? 'broken' : !v.fast ? 'slow' : v.safe ? 'ok' : 'exposed');
const changes: ChangeOrder[] = [
  { id: 'twomonths', by: 'dana', text: 'The history deadline moves out to two months.',
    brief: [['within two weeks', 'within two months']],
    checks: { dana: 'History in Google Cloud within two months. Each payment in BigQuery within the hour.' },
    judge(p, v) {
      if (p.move !== 'appliance') return v;
      const fast = p.sync !== 'nightly';
      const next = { ...v, fast, parts: { ...v.parts, move: true }, fastWhy: fast ? 'About 25 days to fill and ship, then about 10 business days to load: inside two months, and cheaper than the network.' : 'The history arrives in time, but a nightly load leaves each payment up to a day behind.' };
      return { ...next, lane: laneOf(next) };
    } },
  { id: 'outside', by: 'theo', text: 'The regulator now says key material may never be stored inside Google Cloud.',
    dropTips: ['The regulator asked for bank-controlled keys: CMEK in Cloud KMS is enough.'],
    checks: { theo: 'Key material held outside Google Cloud, and no raw card number stored where analysts query.' },
    judge(p, v) {
      let next = v;
      if (p.keys === 'cmek') next = { ...v, safe: false, parts: { ...v.parts, keys: false }, safeWhy: 'CMEK keys live in Cloud KMS, inside Google Cloud. The new rule needs Cloud External Key Manager.' };
      else if (p.keys === 'ekm' && v.safe) next = { ...v, safeWhy: 'With Cloud EKM the key material stays at a partner outside Google Cloud, as the rule now says.' };
      return { ...next, lane: laneOf(next) };
    } },
];

export const design: Unit = {
  id: 'design',
  number: 1,
  title: 'Design',
  subtitle: 'the whole picture',
  course: 'Professional Data Engineer',
  levels,
  launch,
  changes,
  launchLine: 'Tycho Bank is moving in, and this one needs every unit you played. Get the data here and keep it locked. If an analyst ever sees a card number, we start over.',
  cloud: designCloud,
};
