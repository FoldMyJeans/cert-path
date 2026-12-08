import type { Line, Owner, Story, Unit } from '../engine/types';

// The story of the Machine Learning Engineer game, in one place so it can be read start to end.
// The arc: Tycho has twenty years of data and no model in production. The board gives Kepler, the new ML team,
// thirteen weeks to put six models live that earn their keep and harm nobody. At the end of unit 3 Market finds
// the unit 1 model has been wrong for three weeks, and the counter changes from "Models live" to "Models you can vouch for".
// Rules: every beat sits beside the action. A beat says what is true at Tycho now, never the answer.
// One want each: Mirae right on new data, Tobi fast, Oskar cheap, Yara nobody harmed.

export const story: Story = {
  premise: 'Tycho has twenty years of data and not one model in production. The board has given Kepler, its new machine learning team, thirteen weeks to put six models live that earn their keep and harm nobody. You are Kepler\'s engineer.',
  ending: {
    stamp: 'Week 13, Friday. The board review.',
    title: 'Six models live, and Kepler can vouch for them.',
    lines: [
      { by: 'quality', text: 'Every number on that grid came from rows the model never saw. Where we missed, we said so first.' },
      { by: 'speed', text: 'Six models, and every answer landed before anyone was waiting on it. I timed them all.' },
      { by: 'cost', text: '{par}' },
      { by: 'risk', text: 'Who got a worse answer this quarter? I can tell you now. That is new.' },
    ],
    close: 'The board funds a second quarter and attaches a list of nine more models. The reward for a model that works is another model.',
  },
};

/** Oskar's line in the ending depends on the player's own launches. */
export function costEnding(atPar: number, total: number): string {
  const w = (n: number) => ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'][n] ?? String(n);
  if (atPar === total) return `${w(total)} launches, all at par. I cut the monitoring in week one. I would not cut it now.`;
  if (atPar === 0) return 'Every model passes. None at par. I am still reading your bills, and so is the board.';
  return `${w(total)} launches, ${w(atPar).toLowerCase()} at par. I am still reading your bills. Fewer of them.`;
}

const L = (by: Owner | 'ops', text: string): Line => ({ by, text });

interface UnitStory { clock: string; opening: Line; kicker: string; condition: string; closing?: Line }

const units: Record<string, UnitStory> = {
  lowcode: {
    clock: 'Weeks 1 to 2 of 13.',
    opening: L('cost', 'A return costs Market eleven dollars in shipping and handling. If a model can see one coming, that is eleven dollars a time.'),
    kicker: 'Model 1 of 6 · Tycho Market',
    condition: 'A model that answers the question it was asked, right on rows it never saw.',
    closing: L('speed', 'The returns model is live. Every order gets a score within fifteen minutes, before it is packed. Market asked for an assistant by Friday. I said yes.'),
  },
  data: {
    clock: 'Weeks 3 to 4 of 13.',
    opening: L('quality', 'Freight sent a notebook that scores 99 percent on late parcels. Nothing scores 99 percent. Where did that number come from?'),
    kicker: 'Model 2 of 6 · Tycho Freight',
    condition: 'Data the model will really have, split so the test is honest, with nobody\'s name in it.',
    closing: L('quality', 'Late parcels, 78 in 100 caught, on rows from after the training data ended. Lower than 99. Real.'),
  },
  train: {
    clock: 'Weeks 5 to 7 of 13.',
    opening: L('cost', 'Play wants a model that picks the next level for each player. The first quote for training it was more than Kepler costs in a month.'),
    kicker: 'Model 3 of 6 · Tycho Play',
    condition: 'The best model the budget buys, trained in time.',
    closing: L('quality', 'Market, week 7: the returns model has been wrong for three weeks. Holiday shoppers do not look like October shoppers, and nobody was watching.'),
  },
  serve: {
    clock: 'Weeks 8 to 9 of 13.',
    opening: L('speed', 'A card swipe at checkout gives us 100 milliseconds. A model that answers in 101 is a model that did not answer.'),
    kicker: 'Model 4 of 6 · Tycho Bank',
    condition: 'Answers in time, rolled out so a bad version touches a few customers, not all of them.',
    closing: L('risk', 'Fraud is caught at checkout, and every new version meets five percent of swipes for a day before the rest. If one misbehaves, we see it first.'),
  },
  pipeline: {
    clock: 'Weeks 10 to 11 of 13.',
    opening: L('quality', 'The returns model was trained once, by hand, in week 1. Nobody could retrain it the same way twice. Can we?'),
    kicker: 'Model 5 of 6 · Kepler',
    condition: 'A model that retrains, checks itself and ships only when it beats the one in production.',
    closing: L('cost', 'The returns model retrained itself on Sunday and refused to ship a worse version on Tuesday. That refusal is worth more than the training run.'),
  },
  monitor: {
    clock: 'Weeks 12 to 13 of 13.',
    opening: L('risk', 'Tycho Care wants a model to order the refill and triage queue. If it is wrong for one group of patients, how would we know?'),
    kicker: 'Model 6 of 6 · Tycho Care',
    condition: 'Watched: drift, quality and every group of patients, with alerts a person reads.',
  },
};

/** Adds the story to a unit. Levels carry their own after lines. */
export function withStory(u: Unit): Unit {
  const st = units[u.id];
  if (!st) return u;
  return { ...u, clock: st.clock, opening: st.opening, condition: st.condition, closing: st.closing, launch: { ...u.launch, kicker: st.kicker } };
}
