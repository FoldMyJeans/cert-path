import type { Level, Line, Owner, Scene, Story, Team, Unit } from '../engine/types';

// The story of the Machine Learning Engineer game, in one place so it can be read start to end.
// The arc: Tycho has twenty years of data and no model in production. The board gives Kepler, the new ML team,
// thirteen weeks to put six models live that earn their keep and harm nobody. At the end of unit 3 Market finds
// the unit 1 model has been wrong for 3 weeks, and the counter changes from "Models live" to "Models you can vouch for".
// Rules: every beat sits beside the action. A beat says what is true at Tycho now, never the answer.
// One want each: Mirae right on new data, Tobi fast, Oskar cheap, Yara nobody harmed.

export const story: Story = {
  premise: 'Tycho runs an online shop, a delivery service, clinics, a bank and a games studio. It has 20 years of data and not one prediction model in daily use. Its board has given Kepler, the new machine learning team, 13 weeks to put 6 models live. You are Kepler\'s engineer.',
  ending: {
    stamp: 'Week 13, Friday. The board review.',
    title: '6 models live, and Kepler can vouch for them.',
    lines: [
      { by: 'quality', text: 'Every number on that grid came from rows the model never saw. Where we missed, we said so first.' },
      { by: 'speed', text: '6 models, and every answer landed before anyone was waiting on it. I timed them all.' },
      { by: 'cost', text: '{par}' },
      { by: 'risk', text: 'Who got a worse answer this quarter? On the models I checked, the grid shows it. The ones I did not check, I can name. That is new.' },
    ],
    close: 'The board funds a second quarter and attaches a list of 9 more models. The reward for a model that works is another model.',
  },
};

/** Oskar's line in the ending depends on the player's own launches. */
export function costEnding(atPar: number, total: number): string {
  if (atPar === total) return `${total} launches, all at par. Monitoring was the line I wanted to cut. I would not cut it now.`;
  if (atPar === 0) return 'Every model passes. None at par. I am still reading your bills, and so is the board.';
  return `${total} launches, ${atPar} at par. I am still reading your bills. Fewer of them.`;
}

const L = (by: Owner | 'ops', text: string): Line => ({ by, text });

interface UnitStory { clock: string; opening: Line; kicker: string; condition: string; closing?: Line; recap: string }

const units: Record<string, UnitStory> = {
  lowcode: {
    clock: 'Weeks 1 to 2 of 13.',
    opening: L('cost', 'Tycho Market is our online shop. Each order a customer returns costs it $11 in shipping and handling. A model that sees one coming saves $11 a time.'),
    kicker: 'Model 1 of 6 · Tycho Market',
    condition: 'A model that answers the question it was asked, right on rows it never saw.',
    closing: L('speed', 'The returns model is live. Every order gets a score within 15 minutes, before it is packed. Market asked for an assistant by Friday. I said yes.'),
    recap: 'Over 6 levels you chose the kind of model for Market\'s returns, set where it flags, kept its features working on new orders and put Gemini to work for support. Now Market wants the whole returns model at once, built from blank on one screen. Each person on the team checks one thing, and one fact in this brief changes an answer from the levels.',
  },
  data: {
    clock: 'Weeks 3 to 4 of 13.',
    opening: L('quality', 'Tycho Freight, our delivery service, sent a notebook that scores 99% on late parcels. Nothing scores 99%. Where did that number come from?'),
    kicker: 'Model 2 of 6 · Tycho Freight',
    condition: 'Data the model will really have, split so the test is honest, with nobody\'s name in it.',
    closing: L('quality', 'Late parcels, 78 in 100 caught, on rows from after the training data ended. Lower than 99. Real.'),
    recap: 'In this unit you found where Freight\'s 99% came from, tested on the future instead of random days, moved a 6 TB log off a single notebook and took drivers\' names out of the table. Now build Freight\'s late parcel warning whole, from blank. Read the brief closely: one fact here changes an answer from the levels.',
  },
  train: {
    clock: 'Weeks 5 to 7 of 13.',
    opening: L('cost', 'Tycho Play, our games studio, wants a model that picks the next level for each player. The first quote to train it was more than Kepler costs in a month.'),
    kicker: 'Model 3 of 6 · Tycho Play',
    condition: 'The best model the budget buys, trained in time.',
    closing: L('quality', 'Market, week 7: the returns model has been wrong for 3 weeks. Holiday shoppers do not look like October shoppers, and nobody was watching.'),
    recap: 'You have picked the right kind of model for Play, closed the gap between 2 curves, tuned it within budget and moved its training to machines that finish before the morning refresh. Now build the whole level picker from blank. One fact in this brief changes an answer from the levels.',
  },
  serve: {
    clock: 'Weeks 8 to 9 of 13.',
    opening: L('speed', 'Tycho Bank runs our cards. A card swipe at checkout gives a model 100 milliseconds. A model that answers in 101 did not answer.'),
    kicker: 'Model 4 of 6 · Tycho Bank',
    condition: 'Answers in time, rolled out so a bad version touches a few customers, not all of them.',
    closing: L('risk', 'Fraud is caught at checkout, and every new version meets 5% of swipes for a day before the rest. If one misbehaves, we see it first.'),
    recap: 'Over this unit the fraud model got a server, a version history, a rollout that starts with 5% of customers, the spending history checkout cannot carry, enough machines for payday noon and a smaller, faster shape. Now build the whole fraud check from blank, inside 100 milliseconds a swipe. One fact in this brief changes an answer from the levels.',
  },
  pipeline: {
    clock: 'Weeks 10 to 11 of 13.',
    opening: L('quality', 'The returns model was trained once, by hand, in week 1. Nobody could retrain it the same way twice. Can we?'),
    kicker: 'Model 5 of 6 · Kepler',
    condition: 'A model that retrains, checks itself and ships only when it beats the one in production.',
    closing: L('cost', 'The returns model retrained itself on Sunday and refused to ship a worse version on Tuesday. That refusal is worth more than the training run.'),
    recap: 'You turned a model trained once by hand into steps that run the same way every week, skip work already done, check the rows and the model, and know when to start. Now build the whole retraining pipeline for the returns model from blank. One fact in this brief changes an answer from the levels.',
  },
  monitor: {
    clock: 'Weeks 12 to 13 of 13.',
    opening: L('risk', 'Tycho Care, our clinics, wants a model to order the refill and triage queue. If it is wrong for one group of patients, how would we know?'),
    kicker: 'Model 6 of 6 · Tycho Care',
    condition: 'Watched: drift, quality and every group of patients, with alerts a person reads.',
    recap: 'In this last unit you watched Care\'s triage model for drift, found who gets the worse answer, gave each flag a reason and checked what a cheaper model loses. Now build the whole watch from blank, so Care hears about a problem before its patients do. One fact in this brief changes an answer from the levels.',
  },
};

// ---------- Continuity: one scene per level, the teams, and what happened off screen ----------

/** One line per business, shown the first time a player meets it in the course. */
export const TEAM_INTRO: Record<Team, string> = {
  Market: 'Tycho Market is the online shop. Every order a customer sends back costs it $11.',
  Freight: 'Tycho Freight is the delivery service. It ships the shop\'s parcels, and other people\'s.',
  Play: 'Tycho Play is the games studio. Millions of players, a new level for each one every day.',
  Bank: 'Tycho Bank runs Tycho\'s cards. Every swipe at a till passes through it.',
  Care: 'Tycho Care runs the clinics and pharmacies. Its models reach patients.',
};
export const TEAMS = Object.keys(TEAM_INTRO) as Team[];

/** The businesses a text names, in the order it names them. A name at the start of a sentence counts only after "Tycho". */
export function teamsIn(text: string): Team[] {
  const out: Team[] = [];
  for (const m of text.matchAll(/(Tycho |[a-z0-9,;:)] )(Market|Freight|Play|Bank|Care)\b|^(Market|Freight|Play|Bank|Care)'s\b|[.?!] (Market|Freight|Play|Bank|Care)'s\b/g)) {
    const t = (m[2] ?? m[3] ?? m[4]) as Team;
    if (!out.includes(t)) out.push(t);
  }
  return out;
}

const sc = (team: Team, model: string, ...words: string[]): Scene => ({ team, model, words });
const RETURNS = sc('Market', 'the returns model', 'return');
const PICKER = sc('Play', 'the level picker', 'level');
const FRAUD = sc('Bank', 'the fraud model', 'fraud', 'swipe');
const PIPE = sc('Market', 'the returns pipeline', 'return');
export const SCENES: Record<string, Scene> = {
  'lowcode-1': RETURNS, 'lowcode-2': RETURNS, 'lowcode-3': RETURNS,
  'lowcode-4': sc('Market', 'the return photo sorter', 'photo'),
  'lowcode-5': sc('Market', 'the support assistant', 'assistant'),
  'lowcode-6': sc('Market', 'the support assistant', 'assistant', 'answer'),
  'data-1': sc('Freight', 'the late parcel model', 'late', 'parcel'),
  'data-2': sc('Freight', 'the late parcel model', 'late', 'parcel'),
  'data-3': sc('Freight', 'the scan log features', 'scan'),
  'data-4': sc('Freight', 'the training table', 'table', 'driver'),
  'data-5': sc('Freight', 'the team\'s notebooks', 'notebook'),
  'data-6': sc('Freight', 'the late model\'s runs', 'run', 'late'),
  'train-1': sc('Play', 'the list of players about to stop', 'stop playing', 'stayers'),
  'train-2': PICKER, 'train-3': PICKER, 'train-4': PICKER, 'train-5': PICKER, 'train-6': PICKER,
  'train-7': sc('Play', 'the season model', 'season'),
  'train-8': sc('Play', 'the support helper', 'helper'),
  'serve-1': FRAUD, 'serve-2': FRAUD, 'serve-3': FRAUD, 'serve-4': FRAUD, 'serve-5': FRAUD, 'serve-6': FRAUD, 'serve-7': FRAUD,
  'pipeline-1': PIPE, 'pipeline-2': PIPE, 'pipeline-3': PIPE, 'pipeline-4': PIPE, 'pipeline-5': PIPE, 'pipeline-6': PIPE,
  'monitor-1': sc('Care', 'the refill model', 'refill'),
  'monitor-2': sc('Care', 'the triage model', 'triage', 'message', 'urgent'),
  'monitor-3': sc('Care', 'the triage model', 'triage', 'message', 'urgent'),
  'monitor-4': sc('Care', 'the refill model', 'refill'),
  'monitor-5': sc('Care', 'the patient assistant', 'assistant'),
  'monitor-6': sc('Care', 'the patient assistant', 'assistant'),
};

/** "Say it at work": one sentence per level, after the reveal, in the voice of whoever cares most. */
export const SAY_IT: Record<string, Line> = {
  'lowcode-1': L('quality', 'First ask what the answer looks like. A yes or no for each row is classification.'),
  'lowcode-2': L('quality', 'Accuracy hides rare cases. Set the threshold from what a miss and a false alarm each cost.'),
  'lowcode-3': L('quality', 'Put the feature steps in TRANSFORM, so new rows get the same bands training used.'),
  'lowcode-4': L('speed', 'Our own labels need AutoML. A ready made API only knows its own labels.'),
  'lowcode-5': L('speed', 'If the answer lives in our pages, ground the model on them. Tuning will not keep it current.'),
  'lowcode-6': L('cost', 'The same long start on every prompt? Cache it, and pay a tenth for the part that repeats.'),
  'data-1': L('quality', 'If a column is only known after the moment of prediction, it gives the answer away. Drop it.'),
  'data-2': L('quality', 'Test on the future. A random split lets next month sneak into training.'),
  'data-3': L('speed', 'Data too big for a notebook? Build the features where the data already sits.'),
  'data-4': L('risk', 'Keep the key that joins, swap the names for tokens. The model never needs to know who.'),
  'data-5': L('cost', 'Shared notebooks that shut down when idle. One login for 5 people tells nobody who did what.'),
  'data-6': L('quality', 'Log every run with its data and settings. A best score nobody can rebuild is a rumour.'),
  'train-1': L('quality', 'Start with the simplest model that fits the table. A deep network is not the default.'),
  'train-2': L('quality', 'Training loss falls while validation loss climbs: it is memorizing. Keep the best epoch.'),
  'train-3': L('cost', 'Tune with a search that learns from earlier trials. A grid spends the budget on dead ends.'),
  'train-4': L('speed', 'If the GPUs sit idle, fix the input. Read many files at once and keep the next batch ready.'),
  'train-5': L('quality', 'Needs a library nobody else has? Ship it in a custom container, so any night can be rerun.'),
  'train-6': L('cost', 'Mostly big matrix math and standard operations: a TPU. Custom operations: a GPU.'),
  'train-7': L('speed', 'If the model fits on one chip, copy it to each and split the batch. Split the model only when it does not fit.'),
  'train-8': L('speed', 'Prompt first, ground the facts, then tune for the voice. Tuning is for style, not facts.'),
  'serve-1': L('speed', 'Someone waiting means score each request as it comes. Nobody waiting means score them in bulk overnight.'),
  'serve-2': L('speed', 'A standard model file runs in a prebuilt container. Write your own server only when you must.'),
  'serve-3': L('quality', 'Keep every version in the registry and deploy by alias. A rollback is one alias move.'),
  'serve-4': L('risk', 'Give the new version a small share first. If it misbehaves, few customers see it.'),
  'serve-5': L('quality', 'Serve the same feature numbers training used, or live results slide away from the test set.'),
  'serve-6': L('speed', 'Keep enough replicas warm for the first rush, and let autoscaling cover the peak.'),
  'serve-7': L('cost', 'Too slow on the machines you have? Make the model smaller before you buy faster chips.'),
  'pipeline-1': L('quality', 'Put the steps in a pipeline, so every model names the data and settings that made it.'),
  'pipeline-2': L('cost', 'Turn caching on. A step whose inputs did not change should not run twice.'),
  'pipeline-3': L('quality', 'Check the rows before training and the model before deploy. Ship only if it beats the champion.'),
  'pipeline-4': L('quality', 'Define a feature once and read it from one place, in training and at serving.'),
  'pipeline-5': L('quality', 'Labels arrive a month late, so let drift in the inputs start the retrain.'),
  'pipeline-6': L('speed', 'Test pipeline code on every commit. Sunday should never be the first run of a change.'),
  'monitor-1': L('cost', 'Labels a month late? Watch the inputs for drift, and get the email on day 3.'),
  'monitor-2': L('quality', 'Inputs steady and quality down means the right answer changed. Retrain on fresh labels.'),
  'monitor-3': L('risk', 'A good overall score can hide a group. Measure each slice, with a floor for each.'),
  'monitor-4': L('risk', 'Give each flag its top reasons, so the person acting on it can check them.'),
  'monitor-5': L('risk', 'Guard both sides: screen what goes in and what comes out, and let the tool read only the signed in patient.'),
  'monitor-6': L('cost', 'Before a cheaper model goes live, grade its answers against the same pages, old and new side by side.'),
};

/** Something that happened while the player was elsewhere. Levels that mention it show it as an incident to tap open. */
export interface StoryEvent { id: string; when: string; by: Owner | 'ops'; title: string; text: string; numbers: { label: string; value: string }[] }
export const EVENTS: Record<string, StoryEvent> = {
  'wrong-weeks': {
    id: 'wrong-weeks', when: 'Week 7', by: 'ops', title: 'Paged while you were at Play: Market\'s returns model',
    text: 'In week 4 holiday shoppers arrived with bigger baskets. The returns model kept scoring them like October shoppers, and nobody watched its inputs. The returns came in 3 weeks later and showed it.',
    numbers: [{ label: 'Returns caught', value: '72 to 41 in 100' }, { label: 'Unseen for', value: '3 weeks' }, { label: 'Cost to Market', value: '$38,000' }],
  },
};
/** The levels whose text refers to an off screen event. */
const LEVEL_EVENTS: Record<string, string> = { 'serve-1': 'wrong-weeks', 'pipeline-1': 'wrong-weeks', 'pipeline-5': 'wrong-weeks', 'monitor-1': 'wrong-weeks' };

/** "Previously at Tycho", one line per unit after the first: what the player has built so far. */
const PREVIOUSLY: Record<string, string> = {
  data: 'You built Market a returns model that flags orders before packing, a photo sorter and an assistant that answers for 0.6 cents.',
  train: 'Market\'s models are live, and Freight now warns dispatch about late parcels, with a test that matches live.',
  serve: 'Freight\'s warning is live, and Play\'s level picker trains in under 4 hours each night on a TPU slice.',
  pipeline: 'Bank\'s fraud model answers each swipe at checkout in time, and every new version meets 5% of swipes first.',
  monitor: 'Market\'s returns model now retrains itself each week, checks its rows and refuses to ship a worse version.',
};

/** Adds the story to a unit. Levels carry their own after lines. */
export function withStory(u: Unit): Unit {
  const st = units[u.id];
  const levels: Level[] = u.levels.map(l => ({ ...l, scene: SCENES[l.id], sayIt: SAY_IT[l.id], event: LEVEL_EVENTS[l.id] }));
  if (!st) return { ...u, levels };
  return { ...u, levels, clock: st.clock, opening: st.opening, condition: st.condition, closing: st.closing, previously: PREVIOUSLY[u.id], launch: { ...u.launch, kicker: st.kicker, recap: st.recap } };
}
