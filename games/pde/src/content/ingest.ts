import { ingestCloud } from './ingest-cloud';
import type { ChangeOrder, Idea, Level, LaunchSpec, Picks, Sim, SimEdge, SimNode, Tone, Unit, Verdict } from '../engine/types';

// Unit 2 of the Professional Data Engineer course: getting data in.
// Every option is the right answer somewhere in this unit, and every claim names a row in facts.ts.

const n = (id: string, label: string, meter?: string, tone?: Tone, dashed?: boolean): SimNode => ({ id, label, meter, tone, dashed });
const e = (from: string, to: string, flow = 2, tone?: Tone, label?: string): SimEdge => ({ from, to, flow, tone, label });
const sim = (nodes: SimNode[], edges: SimEdge[], log?: string): Sim => ({ nodes, edges, log });

// ---------- Level 1: fan out ----------

const fanout: Idea = {
  id: 'fanout',
  idea: 'Two apps that each need every message need a subscription each.',
  runnerUp: 'More instances on the shared subscription',
  facts: ['F1', 'F2', 'F3', 'F74', 'F75', 'F76'],
  part: 'rewards-sub, a second subscription on orders',
  attempt: {
    setup: 'Tycho Market\'s checkout publishes every order to the topic orders. Shipping and Rewards both read one subscription, orders-sub. 801 orders came in this hour.',
    ask: 'Rewards must see all 801 orders. What do you change?',
    before: sim(
      [n('shop', 'Checkout', '801 orders'), n('topic', 'orders', 'topic'), n('sub', 'orders-sub'), n('ship', 'Shipping', '412 orders', 'warn'), n('rew', 'Rewards', '389 orders', 'warn')],
      [e('shop', 'topic', 3), e('topic', 'sub', 3), e('sub', 'ship', 2, 'warn'), e('sub', 'rew', 2, 'warn')],
      'Shipping 412 + Rewards 389 = 801. Each app sees about half.'),
    options: [
      { id: 'instances', label: 'Run a second Rewards instance on orders-sub',
        consequence: 'Three readers now share one stream. Rewards gets a bigger share and Shipping a smaller one. No app sees all 801.',
        sim: sim([n('shop', 'Checkout', '801 orders'), n('topic', 'orders', 'topic'), n('sub', 'orders-sub'), n('ship', 'Shipping', 'fewer orders', 'bad'), n('rew', 'Rewards ×2', 'more, not all', 'warn')],
          [e('shop', 'topic', 3), e('topic', 'sub', 3), e('sub', 'ship', 1, 'bad'), e('sub', 'rew', 2, 'warn')], 'Shipping + Rewards still add up to 801. Still split.') },
      { id: 'own', label: 'Give Rewards its own subscription, rewards-sub',
        consequence: 'Each subscription gets its own copy of every order. From now on Shipping sees 801 and Rewards sees 801.',
        sim: sim([n('shop', 'Checkout', '801 orders'), n('topic', 'orders', 'topic'), n('sub', 'orders-sub'), n('sub2', 'rewards-sub', 'new', 'good'), n('ship', 'Shipping', '801 orders', 'good'), n('rew', 'Rewards', '801 orders', 'good')],
          [e('shop', 'topic', 3), e('topic', 'sub', 3), e('topic', 'sub2', 3, 'good'), e('sub', 'ship', 3, 'good'), e('sub2', 'rew', 3, 'good')], 'Two subscriptions, two full copies.') },
      { id: 'retention', label: 'Raise retention on orders-sub to 31 days',
        consequence: 'Orders are kept longer, but the split does not change. Shipping still sees 412 and Rewards 389.',
        sim: sim([n('shop', 'Checkout', '801 orders'), n('topic', 'orders', 'topic'), n('sub', 'orders-sub', 'kept 31 days'), n('ship', 'Shipping', '412 orders', 'warn'), n('rew', 'Rewards', '389 orders', 'warn')],
          [e('shop', 'topic', 3), e('topic', 'sub', 3), e('sub', 'ship', 2, 'warn'), e('sub', 'rew', 2, 'warn')], 'Same split, kept longer.') },
    ],
    correct: 'own',
    runnerUp: 'instances',
    why: 'Readers on one subscription share its messages, like cashiers sharing one queue. An app that needs everything needs its own subscription. More instances help one app keep up; they never give it another app\'s share.',
  },
  incidents: [
    { id: 'fanout-bank', from: 'ops', report: 'Tycho Bank: the fraud check and the statements service read payments-sub. Each sees about half the card payments.',
      ask: 'What fixes it?',
      before: sim([n('pay', 'payments', 'topic'), n('sub', 'payments-sub'), n('fraud', 'Fraud check', '½ of payments', 'bad'), n('stmt', 'Statements', '½ of payments', 'bad')], [e('pay', 'sub', 3), e('sub', 'fraud', 2, 'bad'), e('sub', 'stmt', 2, 'bad')]),
      options: [
        { id: 'own', label: 'A second subscription for the fraud check', consequence: 'Both services now get every payment.', sim: sim([n('pay', 'payments', 'topic'), n('sub', 'payments-sub'), n('sub2', 'fraud-sub', 'new', 'good'), n('fraud', 'Fraud check', 'all payments', 'good'), n('stmt', 'Statements', 'all payments', 'good')], [e('pay', 'sub', 3), e('pay', 'sub2', 3, 'good'), e('sub', 'stmt', 3, 'good'), e('sub2', 'fraud', 3, 'good')]) },
        { id: 'instances', label: 'Two more fraud check instances on payments-sub', consequence: 'Four readers share the stream. Neither service sees every payment.', sim: sim([n('pay', 'payments', 'topic'), n('sub', 'payments-sub'), n('fraud', 'Fraud ×3', 'part of payments', 'bad'), n('stmt', 'Statements', 'part of payments', 'bad')], [e('pay', 'sub', 3), e('sub', 'fraud', 2, 'bad'), e('sub', 'stmt', 1, 'bad')]) },
        { id: 'retention', label: 'Keep messages 31 days', consequence: 'Kept longer, still split in half.', sim: sim([n('pay', 'payments', 'topic'), n('sub', 'payments-sub', 'kept 31 days'), n('fraud', 'Fraud check', '½ of payments', 'bad'), n('stmt', 'Statements', '½ of payments', 'bad')], [e('pay', 'sub', 3), e('sub', 'fraud', 2, 'bad'), e('sub', 'stmt', 2, 'bad')]) },
      ],
      correct: 'own', why: 'Two services that each need every payment need a subscription each.' },
    { id: 'fanout-freight', from: 'dana', report: 'Tracking falls 20 minutes behind at every peak. It reads truck pings on pings-sub, and no other app reads that subscription. Dispatch is watching yesterday\'s trucks.',
      ask: 'What catches it up?',
      before: sim([n('pings', 'pings', 'topic'), n('sub', 'pings-sub', '20 min backlog', 'bad'), n('track', 'Tracking', 'behind', 'bad')], [e('pings', 'sub', 3), e('sub', 'track', 1, 'bad')]),
      options: [
        { id: 'own', label: 'A second subscription for tracking', consequence: 'Tracking now has two queues and reads every ping twice. It falls further behind.', sim: sim([n('pings', 'pings', 'topic'), n('sub', 'pings-sub', 'backlog', 'bad'), n('sub2', 'pings-sub-2', 'backlog', 'bad'), n('track', 'Tracking', 'every ping twice', 'bad')], [e('pings', 'sub', 3), e('pings', 'sub2', 3), e('sub', 'track', 1, 'bad'), e('sub2', 'track', 1, 'bad')]) },
        { id: 'instances', label: 'Run more tracking instances on pings-sub', consequence: 'Three instances share the queue. The backlog clears in minutes.', sim: sim([n('pings', 'pings', 'topic'), n('sub', 'pings-sub', 'no backlog', 'good'), n('track', 'Tracking ×3', 'keeping up', 'good')], [e('pings', 'sub', 3), e('sub', 'track', 3, 'good')]) },
        { id: 'retention', label: 'Keep messages 31 days', consequence: 'Nothing is lost, but the app is still 20 minutes behind.', sim: sim([n('pings', 'pings', 'topic'), n('sub', 'pings-sub', '20 min backlog', 'bad'), n('track', 'Tracking', 'behind', 'bad')], [e('pings', 'sub', 3), e('sub', 'track', 1, 'bad')]) },
      ],
      correct: 'instances', why: 'One app that cannot keep up needs more readers on the same subscription. This time, splitting the messages is exactly what you want.' },
    { id: 'fanout-play', from: 'ops', report: 'Tycho Play is adding a moderation service that must check every chat message. The chat history service already reads chat-sub.',
      ask: 'How does moderation read the chats?',
      before: sim([n('chat', 'chats', 'topic'), n('sub', 'chat-sub'), n('hist', 'Chat history', 'all messages', 'good'), n('mod', 'Moderation', 'not built', 'idle', true)], [e('chat', 'sub', 3), e('sub', 'hist', 3, 'good')]),
      options: [
        { id: 'instances', label: 'Read chat-sub too', consequence: 'History and moderation split the messages. Half the chats are never checked, and history has gaps.', sim: sim([n('chat', 'chats', 'topic'), n('sub', 'chat-sub'), n('hist', 'Chat history', 'half the messages', 'bad'), n('mod', 'Moderation', 'checks half', 'bad')], [e('chat', 'sub', 3), e('sub', 'hist', 1, 'bad'), e('sub', 'mod', 1, 'bad')]) },
        { id: 'own', label: 'Its own subscription, moderation-sub', consequence: 'Each gets every message. History is untouched.', sim: sim([n('chat', 'chats', 'topic'), n('sub', 'chat-sub'), n('sub2', 'moderation-sub', 'new', 'good'), n('hist', 'Chat history', 'all messages', 'good'), n('mod', 'Moderation', 'checks all', 'good')], [e('chat', 'sub', 3), e('chat', 'sub2', 3, 'good'), e('sub', 'hist', 3, 'good'), e('sub2', 'mod', 3, 'good')]) },
        { id: 'retention', label: 'Keep chat-sub messages 31 days', consequence: 'Moderation still has no way to read the chats.', sim: sim([n('chat', 'chats', 'topic'), n('sub', 'chat-sub', 'kept 31 days'), n('hist', 'Chat history', 'all messages', 'good'), n('mod', 'Moderation', 'not built', 'bad', true)], [e('chat', 'sub', 3), e('sub', 'hist', 3, 'good')]) },
      ],
      correct: 'own', why: 'A new app that needs everything gets its own subscription. Joining an existing one steals half of someone else\'s messages.' },
    { id: 'fanout-retention', from: 'ops', report: 'Rewards was down for 9 days. When it came back, the orders from its first 2 days down were gone from rewards-sub.',
      ask: 'What would have kept them?',
      before: sim([n('topic', 'orders', 'topic'), n('sub', 'rewards-sub', '7 days kept', 'warn'), n('rew', 'Rewards', 'lost 2 days', 'bad')], [e('topic', 'sub', 3), e('sub', 'rew', 0, 'bad')]),
      options: [
        { id: 'retention', label: 'Retention on rewards-sub raised to 14 days', consequence: 'Unacked orders wait up to 14 days. Nothing is lost.', sim: sim([n('topic', 'orders', 'topic'), n('sub', 'rewards-sub', '14 days kept', 'good'), n('rew', 'Rewards', 'all orders', 'good')], [e('topic', 'sub', 3), e('sub', 'rew', 3, 'good')]) },
        { id: 'instances', label: 'A second Rewards instance', consequence: 'Both instances are down. Orders still expire after 7 days.', sim: sim([n('topic', 'orders', 'topic'), n('sub', 'rewards-sub', '7 days kept', 'warn'), n('rew', 'Rewards ×2', 'lost 2 days', 'bad')], [e('topic', 'sub', 3), e('sub', 'rew', 0, 'bad')]) },
        { id: 'own', label: 'A second subscription for Rewards, rewards-sub-2', consequence: 'Two subscriptions, both at the 7 day default. Both lose the same 2 days.', sim: sim([n('topic', 'orders', 'topic'), n('sub', 'rewards-sub', '7 days kept', 'warn'), n('sub2', 'rewards-sub-2', '7 days kept', 'warn'), n('rew', 'Rewards', 'lost 2 days', 'bad')], [e('topic', 'sub', 3), e('topic', 'sub2', 3), e('sub', 'rew', 0, 'bad')]) },
      ],
      correct: 'retention', why: 'Retention decides how long unacked messages wait: 7 days by default, up to 31. It is the fix for a long outage, never for a split.' },
    { id: 'fanout-deadletter', from: 'ops', report: 'One malformed order crashes Invoices every time Pub/Sub redelivers it. Invoices keeps restarting, and the orders behind it wait.',
      ask: 'What gets the bad order out of the way?',
      before: sim([n('topic', 'orders', 'topic'), n('sub', 'invoices-sub', '1 bad order', 'bad'), n('inv', 'Invoices', 'crash loop', 'bad')], [e('topic', 'sub', 3), e('sub', 'inv', 1, 'bad')]),
      options: [
        { id: 'deadletter', label: 'A dead-letter topic on invoices-sub, after 5 tries', consequence: 'After 5 failed tries, Pub/Sub moves the bad order to the dead-letter topic. The rest flow again, and someone can inspect it later.', sim: sim([n('topic', 'orders', 'topic'), n('sub', 'invoices-sub', 'flowing', 'good'), n('inv', 'Invoices', 'running', 'good'), n('dl', 'orders-dead-letter', '1 order', 'warn')], [e('topic', 'sub', 3), e('sub', 'inv', 3, 'good'), e('sub', 'dl', 1, 'warn')]) },
        { id: 'retention', label: 'Retention on invoices-sub raised from 7 days to 31', consequence: 'The bad order now has longer to keep crashing Invoices.', sim: sim([n('topic', 'orders', 'topic'), n('sub', 'invoices-sub', 'kept 31 days', 'bad'), n('inv', 'Invoices', 'crash loop', 'bad')], [e('topic', 'sub', 3), e('sub', 'inv', 1, 'bad')]) },
        { id: 'instances', label: 'A second Invoices instance', consequence: 'Both instances crash on the same order.', sim: sim([n('topic', 'orders', 'topic'), n('sub', 'invoices-sub', '1 bad order', 'bad'), n('inv', 'Invoices ×2', 'both crash', 'bad')], [e('topic', 'sub', 3), e('sub', 'inv', 1, 'bad')]) },
      ],
      correct: 'deadletter', why: 'A dead-letter topic takes a message the subscriber failed to handle after a set number of delivery attempts: 5 to 100, default 5. The Pub/Sub service agent needs publisher and subscriber roles to forward it.' },
    { id: 'fanout-order', from: 'ops', report: 'Tycho Bank\'s balance service reads account updates. A deposit and a withdrawal on one account sometimes arrive out of order, and balances dip below zero.',
      ask: 'What keeps each account\'s updates in order?',
      before: sim([n('topic', 'account-updates', 'topic'), n('sub', 'balance-sub'), n('bal', 'Balances', 'out of order', 'bad')], [e('topic', 'sub', 3), e('sub', 'bal', 2, 'bad')]),
      options: [
        { id: 'ordering', label: 'The account ID as ordering key, with message ordering on', consequence: 'Updates for one account arrive in the order they were published. Different accounts still flow in parallel.', sim: sim([n('topic', 'account-updates', 'key: account ID'), n('sub', 'balance-sub-ordered', 'ordering on', 'good'), n('bal', 'Balances', 'in order', 'good')], [e('topic', 'sub', 3, 'good'), e('sub', 'bal', 3, 'good')]) },
        { id: 'single', label: 'Run one balance service instance, so nothing runs in parallel', consequence: 'Without ordering keys Pub/Sub still does not promise order. Updates can still arrive out of order, only slower.', sim: sim([n('topic', 'account-updates', 'topic'), n('sub', 'balance-sub'), n('bal', 'Balances', '1 instance, still out of order', 'bad')], [e('topic', 'sub', 3), e('sub', 'bal', 1, 'bad')]) },
        { id: 'retention', label: 'Keep acknowledged messages on balance-sub', consequence: 'Old updates can be replayed. New ones still arrive in any order.', sim: sim([n('topic', 'account-updates', 'topic'), n('sub', 'balance-sub', 'acks kept'), n('bal', 'Balances', 'out of order', 'bad')], [e('topic', 'sub', 3), e('sub', 'bal', 2, 'bad')]) },
      ],
      correct: 'ordering', why: 'Pub/Sub delivers in order only messages that share an ordering key and were published in the same region, on a subscription with message ordering enabled. The setting is fixed when the subscription is created.' },
    { id: 'fanout-replay', from: 'ops', report: 'A bad Shipping release acked yesterday\'s orders without saving them. shipping-sub keeps acknowledged messages for 7 days. The fix is out.',
      ask: 'How does Shipping get those orders again?',
      before: sim([n('topic', 'orders', 'topic'), n('sub', 'shipping-sub', 'acked, kept 7 days'), n('ship', 'Shipping', 'missing a day', 'bad')], [e('topic', 'sub', 3), e('sub', 'ship', 2, 'bad')]),
      options: [
        { id: 'seek', label: 'Seek shipping-sub back to yesterday at 9 am', consequence: 'Everything published since 9 am is unacked again and redelivered. Shipping saves it this time.', sim: sim([n('topic', 'orders', 'topic'), n('sub', 'shipping-sub', 'seek to 9 am', 'good'), n('ship', 'Shipping', 'all orders', 'good')], [e('topic', 'sub', 3), e('sub', 'ship', 3, 'good')]) },
        { id: 'deadletter', label: 'A dead-letter topic on shipping-sub', consequence: 'It catches messages that keep failing. These were acked, so none reach it.', sim: sim([n('topic', 'orders', 'topic'), n('sub', 'shipping-sub'), n('ship', 'Shipping', 'missing a day', 'bad')], [e('topic', 'sub', 3), e('sub', 'ship', 2, 'bad')]) },
        { id: 'own', label: 'A new subscription for Shipping', consequence: 'A new subscription starts with messages published after it exists. Yesterday is not in it.', sim: sim([n('topic', 'orders', 'topic'), n('sub', 'shipping-sub-2', 'from now on'), n('ship', 'Shipping', 'missing a day', 'bad')], [e('topic', 'sub', 3), e('sub', 'ship', 2, 'bad')]) },
      ],
      correct: 'seek', why: 'Seeking a subscription to a past time marks later messages unacked, so acked ones are replayed, if the subscription keeps acked messages or the topic retains them. A snapshot saves a restore point before a risky release.' },
  ],
  clue: {
    scenario: 'Tycho Play is launching a leaderboard. [[every]] must count, and [[scores]] already reads match-sub. About [[volume]] arrive on a busy night, and the leaderboard will run on [[instances]].',
    phrases: [
      { id: 'every', text: 'Every match result', owner: 'job', why: 'The leaderboard needs all of them, not a share. That rules out reading match-sub with someone else.' },
      { id: 'scores', text: 'the scores service', owner: 'job', why: 'Another app already reads match-sub. A second reader there would split the results.' },
      { id: 'volume', text: '40,000 results', owner: null, why: 'Volume decides how many instances you run, not whether apps share a subscription.' },
      { id: 'instances', text: 'three instances', owner: null, why: 'Instances of one app split that app\'s subscription between them. That is fine inside the leaderboard, but it does not let two apps share one.' },
    ],
    verdict: 'A new subscription, leaderboard-sub, on the matches topic.',
  },
};

// ---------- Level 2: least privilege ----------

const leastAccess: Idea = {
  id: 'least-access',
  idea: 'A job that reads one subscription gets Subscriber on that subscription, nothing wider.',
  runnerUp: 'Pub/Sub Subscriber on the project',
  facts: ['F4', 'F5'],
  part: 'Subscriber on pings-sub for the Dataflow job',
  attempt: {
    setup: 'Tycho Freight\'s new Dataflow job reads truck pings from pings-sub, which already exists. It holds Dataflow Worker, like every worker account. It fails at start: permission denied on pings-sub.',
    ask: 'What do you grant the job\'s service account?',
    before: sim(
      [n('pings', 'pings', 'topic'), n('sub', 'pings-sub'), n('df', 'Dataflow job', 'denied', 'bad'), n('bill', 'billing-events', 'topic', 'idle')],
      [e('pings', 'sub', 3), e('sub', 'df', 0, 'bad', 'denied')], 'PERMISSION_DENIED: pubsub.subscriptions.consume on pings-sub'),
    options: [
      { id: 'viewer', label: 'Pub/Sub Viewer on the project',
        consequence: 'Still denied. Viewer can see pings-sub but cannot pull from it.',
        sim: sim([n('pings', 'pings', 'topic'), n('sub', 'pings-sub'), n('df', 'Dataflow job', 'denied', 'bad'), n('bill', 'billing-events', 'topic', 'idle')], [e('pings', 'sub', 3), e('sub', 'df', 0, 'bad', 'denied')], 'PERMISSION_DENIED: pubsub.subscriptions.consume') },
      { id: 'editor', label: 'Pub/Sub Editor on the project',
        consequence: 'The job runs. It could also delete any topic in the project, billing-events included. Theo flags it.',
        sim: sim([n('pings', 'pings', 'topic'), n('sub', 'pings-sub'), n('df', 'Dataflow job', 'running', 'good'), n('bill', 'billing-events', 'deletable', 'bad')], [e('pings', 'sub', 3), e('sub', 'df', 3, 'good'), e('df', 'bill', 0, 'bad', 'could delete')], 'Running. Access: every topic and subscription in the project.') },
      { id: 'sub', label: 'Pub/Sub Subscriber on pings-sub',
        consequence: 'The job pulls and acks pings. It can touch nothing else in Pub/Sub.',
        sim: sim([n('pings', 'pings', 'topic'), n('sub', 'pings-sub', 'Subscriber', 'good'), n('df', 'Dataflow job', 'running', 'good'), n('bill', 'billing-events', 'no access', 'idle')], [e('pings', 'sub', 3), e('sub', 'df', 3, 'good')], 'Running. Access: pings-sub only.') },
      { id: 'subproj', label: 'Pub/Sub Subscriber on the project',
        consequence: 'The job runs. It could also pull from every subscription in the project, billing-events-sub included. Theo sends it back.',
        sim: sim([n('pings', 'pings', 'topic'), n('sub', 'pings-sub'), n('df', 'Dataflow job', 'running', 'good'), n('bill', 'billing-events', 'readable', 'bad')], [e('pings', 'sub', 3), e('sub', 'df', 3, 'good'), e('df', 'bill', 0, 'bad', 'could read')], 'Running. Access: pull from every subscription in the project.') },
      { id: 'admin', label: 'Pub/Sub Admin on the project',
        consequence: 'The job runs. It can also change who has access to every topic. Theo is already typing.',
        sim: sim([n('pings', 'pings', 'topic'), n('sub', 'pings-sub'), n('df', 'Dataflow job', 'running', 'good'), n('bill', 'billing-events', 'access editable', 'bad')], [e('pings', 'sub', 3), e('sub', 'df', 3, 'good'), e('df', 'bill', 0, 'bad', 'could re-grant')], 'Running. Access: everything in Pub/Sub, including access itself.') },
    ],
    correct: 'sub',
    runnerUp: 'subproj',
    why: 'Reading needs pull and ack on one subscription. The same role on the project would reach every subscription. Pub/Sub Editor is for a job that must create its own subscription, for example one that reads straight from a topic.',
  },
  incidents: [
    { id: 'access-bank', from: 'theo', report: 'A ticket for the statements job, which reads payments-sub, asks for Pub/Sub Admin on the project. Reason given: "so it never breaks".',
      ask: 'What do you approve?',
      before: sim([n('sub', 'payments-sub'), n('job', 'Statements job', 'waiting', 'idle')], [e('sub', 'job', 0, 'idle')]),
      options: [
        { id: 'admin', label: 'Pub/Sub Admin on the project', consequence: 'The job could re-grant access to every topic. Theo rejects the ticket.', sim: sim([n('sub', 'payments-sub'), n('job', 'Statements job', 'too much access', 'bad')], [e('sub', 'job', 3, 'bad')]) },
        { id: 'subproj', label: 'Pub/Sub Subscriber on the project', consequence: 'The job could pull from every subscription, fraud alerts included. Theo narrows it.', sim: sim([n('sub', 'payments-sub'), n('job', 'Statements job', 'reads every subscription', 'bad')], [e('sub', 'job', 3, 'bad')]) },
        { id: 'sub', label: 'Pub/Sub Subscriber on payments-sub', consequence: 'The job reads payments and nothing else.', sim: sim([n('sub', 'payments-sub', 'Subscriber', 'good'), n('job', 'Statements job', 'running', 'good')], [e('sub', 'job', 3, 'good')]) },
        { id: 'editor', label: 'Pub/Sub Editor on the project', consequence: 'The job could delete any topic. Theo rejects the ticket.', sim: sim([n('sub', 'payments-sub'), n('job', 'Statements job', 'too much access', 'bad')], [e('sub', 'job', 3, 'bad')]) },
      ],
      correct: 'sub', why: 'Reading one existing subscription needs Subscriber on it. "So it never breaks" is not a reason to grant more.' },
    { id: 'access-topic', from: 'ops', report: 'A Dataflow job must read straight from the pings topic, with no subscription made for it. It fails: cannot create subscription.',
      ask: 'Which of these lets it run?',
      before: sim([n('pings', 'pings', 'topic'), n('df', 'Dataflow job', 'cannot create subscription', 'bad')], [e('pings', 'df', 0, 'bad')]),
      options: [
        { id: 'sub', label: 'Subscriber on the pings topic', consequence: 'Still fails. Subscriber can attach a subscription to a topic but cannot create one in the project.', sim: sim([n('pings', 'pings', 'topic'), n('df', 'Dataflow job', 'cannot create subscription', 'bad')], [e('pings', 'df', 0, 'bad')]) },
        { id: 'editor', label: 'Pub/Sub Editor on the project', consequence: 'The job creates its own subscription and runs.', sim: sim([n('pings', 'pings', 'topic'), n('tmp', 'job subscription', 'created by Dataflow', 'good'), n('df', 'Dataflow job', 'running', 'good')], [e('pings', 'tmp', 3, 'good'), e('tmp', 'df', 3, 'good')]) },
        { id: 'viewer', label: 'Pub/Sub Viewer on the project', consequence: 'Pub/Sub Viewer only reads settings. Still fails.', sim: sim([n('pings', 'pings', 'topic'), n('df', 'Dataflow job', 'cannot create subscription', 'bad')], [e('pings', 'df', 0, 'bad')]) },
      ],
      correct: 'editor', why: 'Reading a topic makes Dataflow create its own subscription, and that needs create rights. Google names Pub/Sub Editor for this. A custom role with only those rights would be narrower still.' },
    { id: 'access-play', from: 'ops', report: 'The match stats job pulls from match-sub. It holds Pub/Sub Viewer on the project and every pull is denied.',
      ask: 'What does it need?',
      before: sim([n('sub', 'match-sub'), n('job', 'Match stats', 'denied', 'bad')], [e('sub', 'job', 0, 'bad', 'denied')]),
      options: [
        { id: 'editor', label: 'Pub/Sub Editor on the project', consequence: 'It runs, and could delete any topic.', sim: sim([n('sub', 'match-sub'), n('job', 'Match stats', 'too much access', 'bad')], [e('sub', 'job', 3, 'bad')]) },
        { id: 'viewer', label: 'Viewer on match-sub too', consequence: 'Still denied. Viewing is not pulling.', sim: sim([n('sub', 'match-sub'), n('job', 'Match stats', 'denied', 'bad')], [e('sub', 'job', 0, 'bad', 'denied')]) },
        { id: 'sub', label: 'Subscriber on match-sub', consequence: 'Pulls work. Nothing else changes.', sim: sim([n('sub', 'match-sub', 'Subscriber', 'good'), n('job', 'Match stats', 'running', 'good')], [e('sub', 'job', 3, 'good')]) },
      ],
      correct: 'sub', why: 'Viewer sees settings; Subscriber pulls and acks. One subscription, one role.' },
    { id: 'access-audit', from: 'theo', report: 'An auditor needs to list every topic and subscription, with their settings. They must never read a single message.',
      ask: 'What do you grant them?',
      before: sim([n('ps', 'Pub/Sub project', '14 topics'), n('aud', 'Auditor', 'no access', 'idle')], [e('ps', 'aud', 0, 'idle')]),
      options: [
        { id: 'sub', label: 'Subscriber on every subscription', consequence: 'The auditor can now pull real messages. Theo rejects it.', sim: sim([n('ps', 'Pub/Sub project', '14 topics'), n('aud', 'Auditor', 'can read messages', 'bad')], [e('ps', 'aud', 3, 'bad')]) },
        { id: 'viewer', label: 'Pub/Sub Viewer on the project', consequence: 'The auditor lists everything and its settings. No message can be pulled.', sim: sim([n('ps', 'Pub/Sub project', '14 topics'), n('aud', 'Auditor', 'settings only', 'good')], [e('ps', 'aud', 1, 'good', 'list and get')]) },
        { id: 'editor', label: 'Pub/Sub Editor on the project', consequence: 'The auditor could delete what they are auditing.', sim: sim([n('ps', 'Pub/Sub project', '14 topics'), n('aud', 'Auditor', 'can delete topics', 'bad')], [e('ps', 'aud', 3, 'bad')]) },
      ],
      correct: 'viewer', why: 'Pub/Sub Viewer lists every setting and can never pull a message. That is the auditor\'s job, and nothing past it.' },
    { id: 'access-archive', from: 'theo', report: 'The archive job must read every subscription in the analytics project, including the ones we add next year. It never changes anything.',
      ask: 'What do you grant?',
      before: sim([n('ps', 'analytics project', '9 subscriptions'), n('arc', 'Archive job', 'no access', 'idle')], [e('ps', 'arc', 0, 'idle')]),
      options: [
        { id: 'sub', label: 'Pub/Sub Subscriber on each of the 9 subscriptions', consequence: 'It works today. Next year\'s new subscription is missed until someone remembers to grant it.', sim: sim([n('ps', 'analytics project', '10 subscriptions'), n('arc', 'Archive job', 'misses the new one', 'bad')], [e('ps', 'arc', 2, 'bad')]) },
        { id: 'subproj', label: 'Pub/Sub Subscriber on the project', consequence: 'It pulls from every subscription, new ones included, and can change nothing.', sim: sim([n('ps', 'analytics project', '10 subscriptions'), n('arc', 'Archive job', 'reads all', 'good')], [e('ps', 'arc', 3, 'good')]) },
        { id: 'editor', label: 'Pub/Sub Editor on the project', consequence: 'It reads everything and could delete it too.', sim: sim([n('ps', 'analytics project', '10 subscriptions'), n('arc', 'Archive job', 'can delete', 'bad')], [e('ps', 'arc', 3, 'bad')]) },
      ],
      correct: 'subproj', why: 'When the job really must read every subscription, now and later, Subscriber at project level is the least privilege that does it.' },
    { id: 'access-platform', from: 'theo', report: 'Mo runs our platform team. Their whole job is deciding who may publish or subscribe on each topic.',
      ask: 'Which role lets Mo do that job?',
      before: sim([n('ps', 'Pub/Sub project', '14 topics'), n('mo', 'Mo', 'cannot change access', 'bad')], [e('ps', 'mo', 0, 'bad')]),
      options: [
        { id: 'editor', label: 'Pub/Sub Editor on the project', consequence: 'Mo can create and delete topics but cannot change who has access to them.', sim: sim([n('ps', 'Pub/Sub project', '14 topics'), n('mo', 'Mo', 'cannot change access', 'bad')], [e('ps', 'mo', 2, 'bad')]) },
        { id: 'admin', label: 'Pub/Sub Admin on the project', consequence: 'Mo can set access on every topic and subscription.', sim: sim([n('ps', 'Pub/Sub project', '14 topics'), n('mo', 'Mo', 'manages access', 'good')], [e('ps', 'mo', 3, 'good', 'set access')]) },
        { id: 'sub', label: 'Subscriber on every subscription', consequence: 'Mo can read messages but change nothing.', sim: sim([n('ps', 'Pub/Sub project', '14 topics'), n('mo', 'Mo', 'reads only', 'bad')], [e('ps', 'mo', 2, 'bad')]) },
      ],
      correct: 'admin', why: 'Pub/Sub Editor has no rights over access policies. Managing who can subscribe is the one job that needs Pub/Sub Admin.' },
  ],
  clue: {
    scenario: 'Tycho Market\'s new Dataflow job [[reads]] orders from [[existing]]. It writes hourly totals to BigQuery. It is a [[streaming]] and [[workers]]. The team asks for Editor on the project to save time later.',
    phrases: [
      { id: 'reads', text: 'only reads', owner: 'theo', why: 'Reading needs pull and ack, nothing more. That is Subscriber.' },
      { id: 'existing', text: 'totals-sub, which already exists', owner: 'theo', alt: 'job', why: 'There is no subscription to create, so no create rights. Subscriber on that one subscription.' },
      { id: 'streaming', text: 'streaming job that never stops', owner: null, why: 'Batch or streaming, reading needs the same role.' },
      { id: 'workers', text: 'spreads across 20 workers', owner: null, why: 'All 20 workers run as the job\'s one service account, so one grant covers them all.' },
    ],
    verdict: 'Pub/Sub Subscriber on totals-sub, and nothing on the project.',
  },
};

// ---------- Level 3: windows ----------

const windows: Idea = {
  id: 'fixed-windows',
  idea: 'One result per minute, no overlap: fixed one-minute windows.',
  runnerUp: 'Sliding windows',
  facts: ['F7', 'F71'],
  part: 'Fixed one-minute windows, keyed by truck',
  attempt: {
    key: 'fixed-windows-b',
    setup: 'Dispatch wants each truck\'s average speed per minute on the live map. Every truck pings every 5 seconds, so 12 pings a minute.',
    ask: 'How does the Dataflow job group the pings?',
    before: sim(
      [n('pings', 'pings-sub', '12 pings a minute per truck'), n('df', 'Dataflow job', 'grouping?', 'idle', true), n('map', 'Live map', 'no dots', 'idle')],
      [e('pings', 'df', 3), e('df', 'map', 0, 'idle')]),
    options: [
      { id: 'sliding', label: 'Sliding windows: 1 minute long, a new one every 10 seconds',
        consequence: 'Each ping lands in 6 windows. Every truck gets 6 overlapping averages a minute, and the map redraws each dot 6 times.',
        sim: sim([n('pings', 'pings-sub', '12 pings a minute per truck'), n('df', 'Dataflow job', '6 averages a minute per truck', 'warn'), n('map', 'Live map', 'each dot 6 times a minute', 'warn')], [e('pings', 'df', 3), e('df', 'map', 3, 'warn')]) },
      { id: 'session', label: 'Session windows, 5 minute gap',
        consequence: 'A truck that keeps driving never goes quiet for 5 minutes, so its window never closes. No dot until it parks.',
        sim: sim([n('pings', 'pings-sub', '12 pings a minute per truck'), n('df', 'Dataflow job', 'windows still open', 'bad'), n('map', 'Live map', 'no dots', 'bad')], [e('pings', 'df', 3), e('df', 'map', 0, 'bad')]) },
      { id: 'fixed', label: 'Fixed windows, 1 minute',
        consequence: 'Each truck gets one average per minute: 12 pings in, one dot out.',
        sim: sim([n('pings', 'pings-sub', '12 pings a minute per truck'), n('df', 'Dataflow job', '1 average a minute per truck', 'good'), n('map', 'Live map', 'one dot per truck per minute', 'good')], [e('pings', 'df', 3), e('df', 'map', 2, 'good')]) },
      { id: 'global', label: 'No windows (the default global window)',
        consequence: 'The job never starts. Beam rejects grouping an endless stream in the global window without a trigger.',
        sim: sim([n('pings', 'pings-sub', 'waiting'), n('df', 'Dataflow job', 'rejected at build', 'bad'), n('map', 'Live map', 'no dots', 'bad')], [e('pings', 'df', 0, 'bad'), e('df', 'map', 0, 'bad')], 'Rejected at build: GroupByKey on an endless stream in the global window, with no trigger.') },
    ],
    correct: 'fixed',
    runnerUp: 'sliding',
    why: 'Fixed windows sit end to end, so each minute has exactly one average. Sliding windows overlap; they suit a rolling figure, like the last 10 minutes refreshed every minute. Dataflow calls fixed windows tumbling and sliding windows hopping.',
  },
  incidents: [
    { id: 'win-market', from: 'priya', report: 'I want revenue per hour on the finance board. One number an hour. If a sale is counted twice, I will find it.',
      ask: 'Which windows?',
      before: sim([n('sales', 'sales-sub'), n('df', 'Dataflow job', '?', 'idle', true), n('board', 'Finance board', 'empty', 'idle')], [e('sales', 'df', 3), e('df', 'board', 0)]),
      options: [
        { id: 'sliding', label: 'Sliding windows: 1 hour long, every 15 minutes', consequence: 'Four overlapping totals an hour. Each sale is in four of them.', sim: sim([n('sales', 'sales-sub'), n('df', 'Dataflow job', '4 totals an hour', 'warn'), n('board', 'Finance board', 'sales counted 4 times', 'bad')], [e('sales', 'df', 3), e('df', 'board', 3, 'bad')]) },
        { id: 'fixed', label: 'Fixed windows: 1 hour', consequence: 'One total per hour, each sale in exactly one.', sim: sim([n('sales', 'sales-sub'), n('df', 'Dataflow job', '1 total an hour', 'good'), n('board', 'Finance board', 'revenue per hour', 'good')], [e('sales', 'df', 3), e('df', 'board', 2, 'good')]) },
        { id: 'session', label: 'Session windows: 1 hour gap', consequence: 'Sales never stop for an hour, so the window never closes.', sim: sim([n('sales', 'sales-sub'), n('df', 'Dataflow job', 'never closes', 'bad'), n('board', 'Finance board', 'empty', 'bad')], [e('sales', 'df', 3), e('df', 'board', 0, 'bad')]) },
      ],
      correct: 'fixed', why: 'One number per period with each event counted once is the fixed window.' },
    { id: 'win-play', from: 'dana', report: 'Tycho Play wants "players in the last 10 minutes" on its lobby screen, refreshed every minute.',
      ask: 'Which windows?',
      before: sim([n('ev', 'game-events'), n('df', 'Dataflow job', '?', 'idle', true), n('gauge', 'Players gauge', 'empty', 'idle')], [e('ev', 'df', 3), e('df', 'gauge', 0)]),
      options: [
        { id: 'fixed', label: 'Fixed windows: 10 minutes', consequence: 'The figure updates every 10 minutes, not every minute.', sim: sim([n('ev', 'game-events'), n('df', 'Dataflow job', 'every 10 min', 'warn'), n('gauge', 'Players gauge', 'stale for 9 minutes', 'bad')], [e('ev', 'df', 3), e('df', 'gauge', 1, 'bad')]) },
        { id: 'session', label: 'Session windows: per player, closing after 10 quiet minutes', consequence: 'One window per player, closing when they stop. Not a total at all.', sim: sim([n('ev', 'game-events'), n('df', 'Dataflow job', 'per player', 'bad'), n('gauge', 'Players gauge', 'wrong shape', 'bad')], [e('ev', 'df', 3), e('df', 'gauge', 1, 'bad')]) },
        { id: 'sliding', label: 'Sliding windows: 10 minutes long, every minute', consequence: 'A fresh 10 minute count every minute.', sim: sim([n('ev', 'game-events'), n('df', 'Dataflow job', '10 min, every minute', 'good'), n('gauge', 'Players gauge', 'fresh each minute', 'good')], [e('ev', 'df', 3), e('df', 'gauge', 3, 'good')]) },
      ],
      correct: 'sliding', why: 'The figure covers 10 minutes but refreshes every minute, so its windows must overlap. Overlapping windows are sliding windows.' },
    { id: 'win-visit', from: 'ops', report: 'Tycho Market wants each shopper\'s visit as one record. A visit ends after 30 minutes with no clicks.',
      ask: 'Which windows?',
      before: sim([n('clicks', 'clicks-sub'), n('df', 'Dataflow job', '?', 'idle', true), n('visits', 'visits table', 'empty', 'idle')], [e('clicks', 'df', 3), e('df', 'visits', 0)]),
      options: [
        { id: 'session', label: 'Session windows: 30 minute gap, per shopper', consequence: 'One record per visit, closed after 30 quiet minutes.', sim: sim([n('clicks', 'clicks-sub'), n('df', 'Dataflow job', 'one window per visit', 'good'), n('visits', 'visits table', 'one row per visit', 'good')], [e('clicks', 'df', 3), e('df', 'visits', 2, 'good')]) },
        { id: 'fixed', label: 'Fixed windows: 30 minutes', consequence: 'A visit at 10:25 to 10:40 is cut in two at 10:30.', sim: sim([n('clicks', 'clicks-sub'), n('df', 'Dataflow job', 'cuts visits', 'bad'), n('visits', 'visits table', 'split visits', 'bad')], [e('clicks', 'df', 3), e('df', 'visits', 2, 'bad')]) },
        { id: 'sliding', label: 'Sliding windows: 30 minutes, every 5', consequence: 'Each click lands in 6 windows. Visits repeat.', sim: sim([n('clicks', 'clicks-sub'), n('df', 'Dataflow job', 'overlapping', 'bad'), n('visits', 'visits table', 'visits repeated', 'bad')], [e('clicks', 'df', 3), e('df', 'visits', 3, 'bad')]) },
      ],
      correct: 'session', why: 'A window that ends when activity stops, per key, is a session window.' },
    { id: 'win-global', from: 'ops', report: 'The new pings job will not start. The build fails at GroupByKey on the pings stream.',
      ask: 'What is the fix?',
      before: sim([n('pings', 'pings-sub'), n('df', 'Dataflow job', 'rejected at build', 'bad')], [e('pings', 'df', 0, 'bad')]),
      options: [
        { id: 'batch', label: 'Run it as a batch job instead', consequence: 'A batch job cannot read Pub/Sub. Still rejected.', sim: sim([n('pings', 'pings-sub'), n('df', 'Batch job', 'cannot read Pub/Sub', 'bad')], [e('pings', 'df', 0, 'bad')]) },
        { id: 'fixed', label: 'Fixed windows, 1 minute', consequence: 'The job builds and emits one result per truck per minute.', sim: sim([n('pings', 'pings-sub'), n('df', 'Dataflow job', 'running', 'good')], [e('pings', 'df', 3, 'good')]) },
        { id: 'workers', label: 'Add more workers', consequence: 'Workers do not change a build error.', sim: sim([n('pings', 'pings-sub'), n('df', 'Dataflow job', 'rejected at build', 'bad')], [e('pings', 'df', 0, 'bad')]) },
      ],
      correct: 'fixed', why: 'An endless stream must be cut into windows (or given a trigger) before it can be grouped.' },
    { id: 'win-late', from: 'dana', report: 'Trucks in tunnels send their pings up to 3 minutes late. The per-minute counts drop them, and our totals come up short.',
      ask: 'What keeps them?',
      before: sim([n('pings', 'pings-sub', 'some 3 min late'), n('df', 'Dataflow job', 'late pings dropped', 'bad')], [e('pings', 'df', 2, 'bad')]),
      options: [
        { id: 'longer', label: 'Make the windows 5 minutes long', consequence: 'Late pings still miss their window, and Dana loses the per-minute view.', sim: sim([n('pings', 'pings-sub'), n('df', 'Dataflow job', '5 min windows, still short', 'warn')], [e('pings', 'df', 2, 'warn')]) },
        { id: 'arrival', label: 'Count each ping in the minute it arrives', consequence: 'Totals add up, but late pings land in the wrong minute.', sim: sim([n('pings', 'pings-sub'), n('df', 'Dataflow job', 'wrong minutes', 'warn')], [e('pings', 'df', 2, 'warn')]) },
        { id: 'lateness', label: 'Allowed lateness of 5 minutes', consequence: 'A late ping still joins its own minute, and the window fires again with the corrected count.', sim: sim([n('pings', 'pings-sub'), n('df', 'Dataflow job', 'late pings kept', 'good')], [e('pings', 'df', 2, 'good')]) },
      ],
      correct: 'lateness', why: 'The watermark is the job\'s guess that a window\'s data is complete. Allowed lateness keeps the window open for data behind it, and the window fires again with the update.' },
    { id: 'win-batch', from: 'priya', report: 'Every night a batch job reads one finished file: yesterday\'s returns. I want a single total for that file. One number.',
      ask: 'How should it group the rows?',
      before: sim([n('file', 'returns file', 'finished'), n('df', 'Batch job', '?', 'idle', true), n('t', 'Returns total', 'empty', 'idle')], [e('file', 'df', 3), e('df', 't', 0)]),
      options: [
        { id: 'fixed', label: 'Fixed windows, 1 minute', consequence: 'Up to 1,440 minute totals nobody asked for. Someone still has to add them up.', sim: sim([n('file', 'returns file', 'finished'), n('df', 'Batch job', '1,440 totals', 'warn'), n('t', 'Returns total', 'wrong shape', 'bad')], [e('file', 'df', 3), e('df', 't', 3, 'bad')]) },
        { id: 'global', label: 'No windows: the default global window', consequence: 'The file has an end, so the job groups everything and writes one total.', sim: sim([n('file', 'returns file', 'finished'), n('df', 'Batch job', 'one total', 'good'), n('t', 'Returns total', '1 row', 'good')], [e('file', 'df', 3), e('df', 't', 1, 'good')]) },
        { id: 'session', label: 'Session windows, 10 minute gap', consequence: 'Totals per burst of returns, not per file.', sim: sim([n('file', 'returns file', 'finished'), n('df', 'Batch job', 'per burst', 'warn'), n('t', 'Returns total', 'wrong shape', 'bad')], [e('file', 'df', 3), e('df', 't', 2, 'bad')]) },
      ],
      correct: 'global', why: 'Finished data has an end, so one global window is fine. The global window only fails on an endless stream.' },
  ],
  clue: {
    scenario: 'Dispatch wants [[pertruck]] average speed [[perminute]] on the map, [[within10]] of the minute ending. Trucks ping [[every5]], and [[fleet]] are on the road.',
    phrases: [
      { id: 'pertruck', text: 'each truck\'s', owner: 'job', why: 'Group by truck: one result per truck, not one for the fleet.' },
      { id: 'perminute', text: 'per minute', owner: 'job', why: 'One result per minute with no overlap: fixed one-minute windows.' },
      { id: 'within10', text: 'within 10 seconds', owner: 'dana', why: 'Results must leave as each minute closes, so the job streams. An hourly batch would be an hour late.' },
      { id: 'every5', text: 'every 5 seconds', owner: null, why: 'The ping rate changes how many pings fill a window, not its shape.' },
      { id: 'fleet', text: '400 trucks', owner: null, why: 'Fleet size changes the load, not the window.' },
    ],
    verdict: 'A streaming job: key by truck, fixed one-minute windows, average.',
  },
};

// ---------- Level 4: at-least-once or exactly-once ----------

const delivery: Idea = {
  id: 'alo-vs-eo',
  idea: 'When a repeated row does no harm, write at-least-once: faster and cheaper. Pay for exactly-once only when a repeat is an error.',
  runnerUp: 'Exactly-once writes',
  facts: ['F8', 'F9', 'F13'],
  part: 'Storage Write API, at-least-once, into the map table',
  attempt: {
    setup: 'The job writes each truck\'s minute average to the map table, 400 rows a minute. Dispatch looks at the map, never the table. If a row repeats, the map redraws the same dot. Finance reviews every cloud bill each month.',
    ask: 'How does the job write to BigQuery?',
    before: sim(
      [n('df', 'Dataflow job', '400 rows a minute'), n('bq', 'map table', 'not written', 'idle', true), n('map', 'Live map', 'no dots', 'idle')],
      [e('df', 'bq', 0), e('bq', 'map', 0)]),
    options: [
      { id: 'eo', label: 'Storage Write API, exactly-once',
        consequence: 'No repeats. Dataflow does extra work to track each write, so rows land a little later and the job costs more to run. Nobody can see the difference on the map.',
        sim: sim([n('df', 'Dataflow job', '400 rows a minute'), n('bq', 'map table', 'no repeats · higher bill', 'warn'), n('map', 'Live map', 'same dots', 'good')], [e('df', 'bq', 2, 'warn'), e('bq', 'map', 2, 'good')]) },
      { id: 'alo', label: 'Storage Write API, at-least-once',
        consequence: 'Rows land sooner and the job costs less to run. Twice this week a row repeated. The same dot redrew.',
        sim: sim([n('df', 'Dataflow job', '400 rows a minute'), n('bq', 'map table', '2 repeats this week', 'good'), n('map', 'Live map', 'same dots', 'good')], [e('df', 'bq', 3, 'good'), e('bq', 'map', 3, 'good')]) },
      { id: 'rest', label: 'Storage Write API (REST), which used to be insertAll',
        consequence: 'It works, but Google recommends the Storage Write API (gRPC) for new work, and REST costs more per byte.',
        sim: sim([n('df', 'Dataflow job', '400 rows a minute'), n('bq', 'map table', 'pricier per byte', 'warn'), n('map', 'Live map', 'same dots', 'good')], [e('df', 'bq', 2, 'warn'), e('bq', 'map', 2, 'good')]) },
      { id: 'load', label: 'A load job every hour',
        consequence: 'Free on the shared slot pool, but the map is up to an hour behind. Dana flags it.',
        sim: sim([n('df', 'Dataflow job', 'rows waiting'), n('bq', 'map table', 'loads hourly', 'bad'), n('map', 'Live map', 'up to 1 h late', 'bad')], [e('df', 'bq', 1, 'bad'), e('bq', 'map', 1, 'bad')]) },
    ],
    correct: 'alo',
    runnerUp: 'eo',
    why: 'Exactly-once is for data where a repeat is a real error, like a payment. Here a repeat redraws a dot, so the faster, cheaper method wins. Google recommends at-least-once when duplicates are acceptable.',
  },
  incidents: [
    { id: 'eo-bank', from: 'priya', report: 'Tycho Bank\'s ledger table has one card payment in it twice from last night. The daily balance is off by $84, and auditors can count.',
      ask: 'How should the payments job write?',
      before: sim([n('df', 'Payments job'), n('bq', 'ledger', '1 payment twice', 'bad')], [e('df', 'bq', 3, 'bad')]),
      options: [
        { id: 'alo', label: 'At-least-once, as now', consequence: 'Repeats keep landing. The balance is wrong again.', sim: sim([n('df', 'Payments job'), n('bq', 'ledger', 'repeats possible', 'bad')], [e('df', 'bq', 3, 'bad')]) },
        { id: 'eo', label: 'Exactly-once', consequence: 'Each append is checked against its offset. A retried write never lands twice.', sim: sim([n('df', 'Payments job'), n('bq', 'ledger', 'each payment once', 'good')], [e('df', 'bq', 2, 'good')]) },
        { id: 'load', label: 'A load job every hour', consequence: 'Fewer writes, but a rerun load can still add the same file twice.', sim: sim([n('df', 'Payments job'), n('bq', 'ledger', 'repeats still possible', 'bad')], [e('df', 'bq', 1, 'bad')]) },
      ],
      correct: 'eo', why: 'A payment counted twice is a wrong balance. Here the extra cost of exactly-once is money well spent.' },
    { id: 'eo-play', from: 'priya', report: 'Tycho Play\'s "players online" gauge writes exactly-once. Nobody would notice a repeat. So why does this job cost so much?',
      ask: 'What do you change?',
      before: sim([n('df', 'Gauge job'), n('bq', 'gauge table', 'exactly-once', 'warn')], [e('df', 'bq', 2, 'warn')]),
      options: [
        { id: 'eo', label: 'Keep exactly-once', consequence: 'The bill stays high for a guarantee nobody needs.', sim: sim([n('df', 'Gauge job'), n('bq', 'gauge table', 'higher bill', 'bad')], [e('df', 'bq', 2, 'bad')]) },
        { id: 'alo', label: 'Switch to at-least-once', consequence: 'Lower latency, lower bill. A rare repeat changes nothing anyone can see.', sim: sim([n('df', 'Gauge job'), n('bq', 'gauge table', 'cheaper', 'good')], [e('df', 'bq', 3, 'good')]) },
        { id: 'load', label: 'Hourly load job', consequence: 'Free, but the gauge is no longer live.', sim: sim([n('df', 'Gauge job'), n('bq', 'gauge table', 'up to 1 h old', 'bad')], [e('df', 'bq', 1, 'bad')]) },
      ],
      correct: 'alo', why: 'When a repeat is harmless, at-least-once is the cheaper, faster default.' },
    { id: 'eo-nightly', from: 'priya', report: 'Tycho Market imports yesterday\'s orders from files every night. Nobody opens them before 8 am. I would like to pay accordingly.',
      ask: 'How should the import write to BigQuery?',
      before: sim([n('gcs', 'Order files'), n('bq', 'orders table', 'empty', 'idle', true)], [e('gcs', 'bq', 0)]),
      options: [
        { id: 'alo', label: 'Storage Write API, at-least-once', consequence: 'Works, and costs money for speed nobody needs at 3 am.', sim: sim([n('gcs', 'Order files'), n('bq', 'orders table', 'paid writes', 'warn')], [e('gcs', 'bq', 3, 'warn')]) },
        { id: 'load', label: 'A batch load job', consequence: 'Free on the shared slot pool, done long before 8 am.', sim: sim([n('gcs', 'Order files'), n('bq', 'orders table', 'loaded, free', 'good')], [e('gcs', 'bq', 2, 'good')]) },
        { id: 'eo', label: 'Storage Write API, exactly-once', consequence: 'Works, but you pay for streaming writes when a free load would do.', sim: sim([n('gcs', 'Order files'), n('bq', 'orders table', 'paid writes', 'bad')], [e('gcs', 'bq', 2, 'bad')]) },
      ],
      correct: 'load', why: 'Files on a schedule, with hours to spare. Batch loads run free on the shared slot pool.' },
    { id: 'eo-pk', from: 'ops', report: 'An engineer says: "Just add a primary key on payment_id. BigQuery will reject the repeated payment."',
      ask: 'Is that right?',
      before: sim([n('df', 'Payments job'), n('bq', 'ledger', 'primary key added', 'warn')], [e('df', 'bq', 3, 'warn')]),
      options: [
        { id: 'pk', label: 'Yes, the key blocks the repeat', consequence: 'The repeat lands anyway. BigQuery does not enforce primary keys.', sim: sim([n('df', 'Payments job'), n('bq', 'ledger', 'repeat landed', 'bad')], [e('df', 'bq', 3, 'bad')]) },
        { id: 'eo', label: 'No. Write exactly-once, or remove repeats after', consequence: 'Offsets stop the repeat at write time.', sim: sim([n('df', 'Payments job'), n('bq', 'ledger', 'each payment once', 'good')], [e('df', 'bq', 2, 'good')]) },
        { id: 'alo', label: 'No. Switch to at-least-once', consequence: 'That allows more repeats, not fewer.', sim: sim([n('df', 'Payments job'), n('bq', 'ledger', 'repeats possible', 'bad')], [e('df', 'bq', 3, 'bad')]) },
      ],
      correct: 'eo', why: 'BigQuery primary keys are not enforced. They help the planner; they never reject a row.' },
  ],
  clue: {
    scenario: 'Tycho Bank streams [[card]] into BigQuery. Finance must [[reconcile]] every night. Rows arrive [[volume]], and the fraud dashboard [[minute]].',
    phrases: [
      { id: 'card', text: 'card payments', owner: 'job', why: 'A payment counted twice is a wrong balance. Repeats are not acceptable.' },
      { id: 'reconcile', text: 'reconcile to the cent', owner: 'job', alt: 'priya', why: 'Every amount must appear exactly once. Exactly-once writes give that with no cleanup step.' },
      { id: 'volume', text: 'from 12 card networks', owner: null, why: 'The number of sources does not change the delivery guarantee.' },
      { id: 'minute', text: 'refreshes every minute', owner: null, why: 'Both methods land rows well inside a minute.' },
    ],
    verdict: 'Storage Write API, exactly-once.',
  },
};

// ---------- Launch: build Tycho Freight's pipeline from blank ----------

function pipeSim(spec: LaunchSpec, p: Picks, v: Verdict | null): Sim {
  const off = new Set(spec.unused(p));
  const opt = (k: string) => (off.has(k) ? undefined : spec.columns.find(c => c.key === k)!.options.find(o => o.id === p[k]));
  const okTone = (ok: boolean | undefined) => (v ? (ok ? 'good' : 'bad') : undefined);
  const viaPubSub = p.in === 'pubsub';
  const shared = viaPubSub && p.access === 'shared';
  const workOpt = opt('work');
  const workers = opt('workers');
  const writeOff = off.has('write');
  const workerWord: Record<string, string> = { auto: 'autoscaling', fixed2: '2 workers', fixed6: '6 workers' };
  const workMeter = workOpt ? (workers ? `${workerWord[workers.id] ?? workers.short}, $${workers.cost}` : workOpt.id === 'stream' ? 'pick workers' : `$${workOpt.cost} a month`) : 'not built';
  const nodes: Sim['nodes'] = [
    { id: 'trucks', label: 'Trucks', meter: '400, 3x at rush hour' },
    { id: 'in', label: opt('in')?.short ?? 'Messages in', meter: opt('in') ? `$${opt('in')!.cost} a month` : 'not built', dashed: !opt('in') },
    ...(viaPubSub ? [] : [{ id: 'pings', label: 'Pub/Sub pings', meter: 'already running' }]),
    { id: 'billing', label: 'Billing', meter: v && shared ? 'half the pings' : 'every ping', tone: v ? (shared ? 'bad' as const : 'good' as const) : undefined },
    { id: 'work', label: off.has('work') ? 'Nothing' : workOpt?.id === 'stream' ? 'Streaming job' : workOpt?.short ?? 'Work on it', meter: off.has('work') ? 'no job' : workMeter, dashed: !off.has('work') && !workOpt, tone: off.has('work') ? 'idle' : undefined },
    { id: 'write', label: writeOff ? 'Built in' : opt('write')?.short ?? 'Write', meter: writeOff ? (p.in === 'direct' ? 'rows land raw' : 'the subscription writes') : opt('write') ? `$${opt('write')!.cost} a month` : 'not built', dashed: !writeOff && !opt('write'), tone: writeOff ? 'idle' : undefined },
    { id: 'map', label: 'Live map', meter: v ? (v.job ? (v.fast ? `on time, ${v.lag}` : `late, ${v.lag}`) : 'empty') : 'waiting', tone: okTone(v?.job && v?.fast) },
  ];
  const flow = (on: boolean) => (v ? (on ? 2 : 0) : 0);
  const src = viaPubSub ? 'in' : 'pings';
  const readLabel = viaPubSub && !off.has('access') ? (p.access === 'shared' ? 'billing-sub' : p.access === 'sub' ? 'map-sub' : p.access === 'editor' ? 'Editor, whole project' : p.access === 'admin' ? 'Admin, whole project' : undefined) : undefined;
  return {
    nodes,
    edges: [
      { from: 'trucks', to: 'in', flow: flow(true), tone: v ? 'good' : 'idle' },
      ...(viaPubSub ? [] : [{ from: 'trucks', to: 'pings', flow: flow(true), tone: v ? 'good' as const : 'idle' as const }]),
      { from: src, to: 'billing', flow: flow(true), tone: v ? (shared ? 'bad' : 'good') : 'idle' },
      { from: 'in', to: 'work', flow: flow(!!v && p.in !== 'direct'), tone: v ? (p.in === 'direct' || (p.work === 'bqsub' && p.in === 'gcs') || (p.work === 'batch' && p.in === 'pubsub') || shared || !v.safe ? 'bad' : 'good') : 'idle', label: readLabel },
      { from: 'work', to: 'write', flow: flow(!!v?.job), tone: v ? (v.job ? 'good' : 'bad') : 'idle' },
      { from: 'write', to: 'map', flow: flow(!!v?.job), tone: okTone(v?.job && v?.fast) ?? 'idle', label: v ? v.lag : undefined },
    ],
  };
}


// Game prices: monthly, scaled for Tycho's 400 trucks. Real prices depend on volume and region.
// Twist over the levels: billing already reads billing-sub, and rush hour triples the load.
// Several designs pass; the cheapest of them is par. Joining the subscription that already exists fails (it splits billing).
const launch: LaunchSpec = {
  brief: '400 trucks each send a GPS ping every 5 seconds. Rush hour, 7 to 9, triples that. Billing already reads every ping from billing-sub. Dispatch wants each truck\'s average speed per minute on a live map. The map reads finished averages from one table and cannot run queries. A repeated row just redraws the same dot.',
  checks: {
    job: 'Average speed per truck, per minute. Billing still gets every ping.',
    dana: 'At least 99% of minutes are on the map within 10 seconds of ending.',
    priya: 'Under $500 a month.',
    theo: 'The map job gets only the access it needs.',
  },
  budget: 500,
  // Option order is fixed so the canvas does not jump, and set so no position (first, last) is a winning habit.
  columns: [
    { key: 'in', title: 'Messages in', options: [
      { id: 'gcs', name: 'Files to Cloud Storage', short: 'Cloud Storage', desc: 'Each truck uploads a file of pings every hour.', cost: 5, managed: 1 },
      { id: 'pubsub', name: 'The pings topic in Pub/Sub', short: 'Pub/Sub', desc: 'Trucks already publish here and billing reads billing-sub. A second subscription adds its delivery cost.', cost: 40, managed: 2 },
      { id: 'direct', name: 'Straight into BigQuery with the Storage Write API (REST)', short: 'Straight to BigQuery', desc: 'Each truck writes each ping to a table. The API used to be called insertAll.', cost: 60, managed: 3 } ] },
    { key: 'work', title: 'Work on it', options: [
      { id: 'batch', name: 'Dataflow, batch', short: 'Dataflow batch', desc: 'Starts every hour, reads what arrived, stops.', cost: 90, managed: 1 },
      { id: 'bqsub', name: 'BigQuery subscription', short: 'BigQuery subscription', desc: 'Pub/Sub writes each message to a table as one row. No Dataflow.', cost: 20, managed: 3 },
      { id: 'stream', name: 'Dataflow, streaming', short: 'Dataflow streaming', desc: 'Always on. One-minute windows. You pay for its workers.', cost: 0, managed: 2 } ] },
    { key: 'workers', title: 'Workers', options: [
      { id: 'auto', name: 'Horizontal Autoscaling, 2 to 6 workers', short: 'Autoscaling 2 to 6', desc: 'Adds workers when a backlog builds, removes them when it clears. The first few minutes after 7:00 run late.', cost: 240, managed: 3, breadth: 2 },
      { id: 'fixed2', name: '2 workers, always on', short: '2 workers', desc: 'Enough for normal hours.', cost: 140, managed: 1, breadth: 1 },
      { id: 'fixed6', name: '6 workers, always on', short: '6 workers', desc: 'Enough for rush hour. Mostly idle the rest of the day.', cost: 420, managed: 2, breadth: 3 } ] },
    { key: 'write', title: 'Write to BigQuery', options: [
      { id: 'eo', name: 'Storage Write API, exactly-once', short: 'Exactly-once', desc: 'Each append checked against an offset. The job does more work.', cost: 60, managed: 3 },
      { id: 'load', name: 'Load job every hour', short: 'Hourly load', desc: 'Free on the shared slot pool. One load per hour.', cost: 0, managed: 1 },
      { id: 'alo', name: 'Storage Write API, at-least-once', short: 'At-least-once', desc: 'Default stream, no offsets. A repeated row is possible.', cost: 30, managed: 2 } ] },
    { key: 'access', title: 'How the job reads pings', options: [
      { id: 'shared', name: 'Pub/Sub Subscriber on billing-sub', short: 'Subscriber, billing-sub', desc: 'The subscription billing already reads.', cost: 0, breadth: 1, managed: 1 },
      { id: 'sub', name: 'New map-sub, Pub/Sub Subscriber on it', short: 'Subscriber, new map-sub', desc: 'Theo\'s team creates map-sub on the pings topic. The job gets Subscriber on it.', cost: 0, breadth: 1, managed: 2 },
      { id: 'editor', name: 'Pub/Sub Editor on the project', short: 'Editor, whole project', desc: 'The job creates its own subscription on the pings topic.', cost: 0, breadth: 2, managed: 3 },
      { id: 'admin', name: 'Pub/Sub Admin on the project', short: 'Admin, whole project', desc: 'The job can create subscriptions and change who has access.', cost: 0, breadth: 3, managed: 3 } ] },
  ],
  unused(p: Picks) {
    if (p.in === 'direct') return ['work', 'workers', 'write', 'access'];
    if (p.work === 'bqsub') return ['workers', 'write', 'access'];
    const off: string[] = [];
    if (p.work === 'batch') off.push('workers');
    if (p.in === 'gcs') off.push('access');
    return off;
  },
  judge(p: Picks): Verdict {
    const off = new Set(launch.unused(p));
    const cost = (k: string) => (off.has(k) ? 0 : launch.columns.find(c => c.key === k)!.options.find(o => o.id === p[k])?.cost ?? 0);
    const bill = cost('in') + cost('work') + cost('workers') + cost('write');
    const raw = 'Raw pings land, one row each. Nothing writes the averages the map reads.';
    let job = true;
    let jobWhy = 'Averages land per truck, per minute, and billing keeps every ping.';
    if (p.in === 'direct') { job = false; jobWhy = raw; }
    else if (p.work === 'bqsub' && p.in === 'gcs') { job = false; jobWhy = 'A BigQuery subscription reads from Pub/Sub, not from files.'; }
    else if (p.work === 'bqsub') { job = false; jobWhy = raw; }
    else if (p.work === 'batch' && p.in === 'pubsub') { job = false; jobWhy = 'A batch job cannot read Pub/Sub. Reading a subscription needs a streaming job.'; }
    else if (p.in === 'pubsub' && p.access === 'shared') { job = false; jobWhy = 'The map job and billing now share billing-sub, so each gets about half the pings. Billing undercharges and the map has gaps.'; }
    else if (p.work === 'stream' && p.in === 'gcs') { jobWhy = 'Averages can land an hour late, and only if the job allows late data.'; }
    else if (p.in === 'pubsub' && p.access === 'editor') { jobWhy = 'The job makes its own subscription, so billing keeps every ping. Averages land per truck, per minute.'; }
    let fast = true;
    let fastWhy = 'Each average lands a few seconds after its minute ends, rush hour included.';
    let lagSeconds = 4;
    let lag = '4 s';
    if (p.in === 'gcs') { fast = false; fastWhy = 'Files arrive once an hour.'; lagSeconds = 3600; lag = 'up to 1 h'; }
    else if (p.work === 'batch') { fast = false; fastWhy = 'Batch runs once an hour.'; lagSeconds = 3600; lag = 'up to 1 h'; }
    else if (!off.has('write') && p.write === 'load') { fast = false; fastWhy = 'Rows wait for the hourly load.'; lagSeconds = 3600; lag = 'up to 1 h'; }
    else if (!off.has('workers') && p.workers === 'fixed2') { fast = false; fastWhy = 'Two workers keep up until 7:00. Then the backlog grows until 9:00, and about 1 minute in 12 is late.'; lagSeconds = 1800; lag = 'up to 30 min'; }
    else if (!off.has('workers') && p.workers === 'auto') { fastWhy = 'A few minutes after 7:00 run late while workers start, then it catches up. Well over 99% of minutes are on time.'; }
    if (fast && !off.has('write') && p.write === 'eo') { lagSeconds += 2; lag = `${lagSeconds} s`; fastWhy += ' Offset checks add a couple of seconds.'; }
    if (!job && fast && p.access === 'shared' && p.in === 'pubsub') { fast = false; fastWhy = 'Averages arrive on time, but from about half the pings. Dana sees trucks jump and vanish.'; lag = 'gaps'; }
    else if (!job && fast) { fast = false; fastWhy = 'Nothing makes the per-minute averages, so none arrive.'; lagSeconds = Infinity; lag = 'never'; }
    let safe = true;
    let safeWhy = 'Subscriber on map-sub only. billing-sub is untouched.';
    if (p.in === 'direct') safeWhy = 'No Dataflow job, so no Pub/Sub access to grant.';
    else if (p.work === 'bqsub') safeWhy = 'No Dataflow job. Pub/Sub writes to the table itself.';
    else if (p.in === 'gcs') safeWhy = 'Files in: Dataflow needs read access to the bucket, not Pub/Sub.';
    else if (p.access === 'shared') safeWhy = 'Subscriber on one subscription is narrow. The trouble is sharing it.';
    else if (p.access === 'editor') { safe = false; safeWhy = 'Editor lets the job make its own subscription, and also delete topics. A new map-sub with Subscriber on it is narrower.'; }
    else if (p.access === 'admin') { safe = false; safeWhy = 'Admin can also change who has access to every topic. Reading needs only Subscriber.'; }
    return { bill, job, jobWhy, fast, fastWhy, lagSeconds, lag, safe, safeWhy };
  },
  kicker: 'New brief · Tycho Freight',
  twist: 'billing already reads billing-sub, and rush hour triples the load',
  diagramLabel: "Tycho Freight's pipeline. Dashed parts are not built yet.",
  sim: (p, v) => pipeSim(launch, p, v),
  laneAxis: 'how late the map is',
  lanes: [
    { id: 'ontime', label: 'On time', test: v => v.lagSeconds <= 10 },
    { id: 'rush', label: 'Late at rush hour', test: v => v.lagSeconds > 10 && v.lagSeconds < 3600 },
    { id: 'late', label: 'Up to 1 h late', test: v => v.lagSeconds >= 3600 && Number.isFinite(v.lagSeconds) },
    { id: 'never', label: 'Never arrives', test: v => !Number.isFinite(v.lagSeconds) },
  ],
  outcome: v => `Live map is ${v.job && v.fast ? 'green' : 'not on time'}.`,
  share: {
    headline: ['I launched a live', 'truck tracking pipeline'],
    sub: ['400 trucks, three times the load at rush hour,', 'one average speed per truck per minute.'],
    parts: ['Pub/Sub', 'Dataflow', 'BigQuery'],
    post: 'I launched a live truck tracking pipeline in a study game about data engineering: 400 trucks, three times the load at rush hour, one average speed per truck per minute on a live map.',
  },
  cheapHint(p) {
    const tips: string[] = [];
    if (p.write === 'eo' && p.work === 'stream') tips.push('Exactly-once adds $30. A repeated row only redraws a dot.');
    if (p.workers === 'fixed6' && p.work === 'stream') tips.push('Six workers sit idle most of the day; autoscaling covers rush hour for less.');
    return tips.length ? tips.join(' ') : null;
  },
};

// ---------- Peaks: each level ends with the part it built under load ----------

const peaks: Record<string, Level['peak']> = {
  'ingest-1': {
    by: 'ops', title: 'Saturday sale',
    text: 'Saturday sale: 2,400 orders in one hour, three times a normal hour. Each subscription gets every order. Shipping counts 2,400 and Rewards counts 2,400.',
    sim: sim([n('shop', 'Checkout', '2,400 orders'), n('topic', 'orders', 'topic'), n('sub', 'orders-sub'), n('sub2', 'rewards-sub', 'yours', 'good'), n('ship', 'Shipping', '2,400 orders', 'good'), n('rew', 'Rewards', '2,400 orders', 'good')],
      [e('shop', 'topic', 4), e('topic', 'sub', 3), e('topic', 'sub2', 3, 'good'), e('sub', 'ship', 3, 'good'), e('sub2', 'rew', 3, 'good')], 'Two subscriptions, two full copies, at three times the load.'),
  },
  'ingest-2': {
    by: 'theo', title: 'Monday, 9:02',
    text: 'A cleanup script runs as the job\'s service account by mistake and tries to delete pings-sub. Denied: Subscriber can pull and ack, nothing else. The map never blinks.',
    sim: sim([n('pings', 'pings', 'topic'), n('sub', 'pings-sub', 'still here', 'good'), n('df', 'Dataflow job', 'reading', 'good'), n('script', 'Cleanup script', 'delete denied', 'bad')],
      [e('pings', 'sub', 3), e('sub', 'df', 3, 'good'), e('script', 'sub', 0, 'bad', 'denied')], 'PERMISSION_DENIED: pubsub.subscriptions.delete on pings-sub'),
  },
  'ingest-3': {
    by: 'dana', title: '7:00, rush hour',
    text: 'Rush hour: the pings triple, so each one-minute window holds 36 pings instead of 12. Still one average per truck per minute. Windows get fuller, never more frequent.',
    sim: sim([n('trucks', 'Trucks', '3x the pings'), n('sub', 'pings-sub'), n('df', 'Fixed 1-min windows', '36 pings each', 'good'), n('map', 'Live map', '1 dot a truck a min', 'good')],
      [e('trucks', 'sub', 4), e('sub', 'df', 4, 'good'), e('df', 'map', 2, 'good')], 'Fuller windows, same rhythm: one result per truck per minute.'),
  },
  'ingest-4': {
    by: 'priya', title: 'A restart at rush hour',
    text: 'Rush hour, and a worker restarts mid write. 12 rows land twice. The map redraws 12 dots in the same place. Nobody notices, and the job ran cheaper all month.',
    sim: sim([n('df', 'Dataflow job', 'worker restarted', 'warn'), n('bq', 'map table', '12 rows twice', 'warn'), n('map', 'Live map', 'same dots', 'good')],
      [e('df', 'bq', 4, 'warn', 'retry'), e('bq', 'map', 3, 'good')], 'A repeat redraws a dot. Nothing is wrong on the map.'),
  },
};

const levels: Level[] = [
  { id: 'ingest-1', title: 'Two apps, one queue', hook: 'Rewards says half the orders never reached it. Shipping says the same about the other half.', hookBy: 'ops', symptom: 'Half the orders missing', idea: fanout, peak: peaks['ingest-1'] },
  { id: 'ingest-2', title: 'Just enough access', hook: 'The new pings job is denied on its first run. I want to know what you grant it before you grant it.', hookBy: 'theo', symptom: 'A job denied on its first run', idea: leastAccess, peak: peaks['ingest-2'] },
  { id: 'ingest-3', title: 'One dot per minute', hook: 'Dispatch keeps asking where the trucks are. I promised them a live map by Friday.', hookBy: 'dana', symptom: 'A live map with no dots', idea: windows, peak: peaks['ingest-3'] },
  { id: 'ingest-4', title: 'What a repeat costs', hook: 'The map job is ready to write to BigQuery. However you write it, I will be reading the bill.', hookBy: 'priya', symptom: 'A table nobody writes to yet', idea: delivery, peak: peaks['ingest-4'] },
];

// ---------- Change orders: one fact changes after the launch passes ----------

const changes: ChangeOrder[] = [
  { id: 'norepeat', by: 'job', text: 'The averages now feed fuel-tax filings, so a ping counted twice is a filing error. No repeats, ever.',
    dropTips: ['Exactly-once adds $30. A repeated row only redraws a dot.'],
    brief: [['A repeated row just redraws the same dot.', 'The same averages feed fuel-tax filings, so a repeated row is a filing error.']],
    checks: { job: 'Average speed per truck, per minute, with no ping counted twice. Billing still gets every ping.' },
    judge(p, v) {
      const off = new Set(launch.unused(p));
      if (!v.job || off.has('write')) return v;
      if (p.write === 'alo') return { ...v, job: false, jobWhy: 'At-least-once can land a ping twice now and then. Every repeat is now a wrong filing.' };
      if (p.write === 'eo') return { ...v, jobWhy: 'Exactly-once checks each append against its offset, so no ping lands twice.' };
      return v;
    } },
  { id: 'wall', by: 'dana', text: 'The map goes on the dispatch wall. Not one minute may be late, not even at 7:00.',
    dropTips: ['Six workers sit idle most of the day; autoscaling covers rush hour for less.'],
    checks: { dana: 'Every minute on the map within 10 seconds of ending, rush hour included.' },
    judge(p, v) {
      const off = new Set(launch.unused(p));
      if (v.fast && !off.has('workers') && p.workers === 'auto')
        return { ...v, fast: false, fastWhy: 'Autoscaling adds workers after the backlog builds, so the first minutes after 7:00 are late.', lagSeconds: 120, lag: 'first minutes after 7:00' };
      if (v.fast && !off.has('workers') && p.workers === 'fixed6') return { ...v, fastWhy: 'Six workers are already running when rush hour starts, so not one minute is late.' };
      return v;
    } },
];

export const ingest: Unit = {
  id: 'ingest',
  number: 2,
  title: 'Ingest',
  subtitle: 'getting data in',
  course: 'Professional Data Engineer',
  levels,
  launch,
  changes,
  launchLine: 'Tycho Freight wants the whole thing, start to finish. Build it however you like. I will be reading the bill.',
  cloud: ingestCloud,
};
