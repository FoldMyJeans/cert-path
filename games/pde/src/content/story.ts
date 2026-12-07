import type { Line, Owner, Story, Unit } from '../engine/types';

// The story of the Professional Data Engineer course, in one place so it can be read start to end.
// The arc: Tycho Bank will only move onto Google Cloud if Tycho Freight meets the bank's four conditions,
// one per Freight launch, before the bank's data centre lease ends on 31 January. The last launch is the move.
// Rules: every beat sits beside the action, never before it for more than two lines. A beat says what is true
// in Tycho now, never the answer. Each cast member keeps one want: Dana fast, Priya cheap, Theo locked down.

export const story: Story = {
  premise: 'Tycho runs a shop, a freight line, a bank, a game studio, hotels, hospitals and a media arm, all on twenty years of data nobody can read. The last data engineer left Friday. Tycho Bank moves onto Google Cloud only once Tycho Freight proves it holds up. You start Monday.',
  ending: {
    stamp: '31 January, 6:00. The bank\'s old data centre goes dark.',
    title: 'Tycho Bank is live on Google Cloud.',
    lines: [
      { by: 'dana', text: '{dana}' },
      { by: 'priya', text: '{par}' },
      { by: 'theo', text: 'No analyst saw a card number. I looked.' },
    ],
    close: 'Twenty years of data, and somebody can finally read it. The pager is yours now.',
  },
};

/** Dana's line in the ending: what the move took, and what the rework cost the calendar. */
export function danaEnding(slips: number, spare: number, longMove: boolean): string {
  const move = longMove ? 'Two months, not two weeks. The history came by truck, and the bank never asked how.' : 'Two weeks, as promised. I promised it before I knew it was possible.';
  if (slips === 0) return move;
  const weeks = slips === 1 ? 'One week' : `${['', 'One', 'Two', 'Three', 'Four', 'Five'][slips] ?? slips} weeks`;
  return spare > 0 ? `${move} ${weeks} of rework I did not promise. We still made the lease.` : `${move} ${weeks} of rework, and not one day left on the lease. Never again.`;
}

/** Priya's line in the ending depends on the player's own launches. */
export function priyaEnding(atPar: number, total: number): string {
  const w = (n: number) => ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'][n] ?? String(n);
  if (atPar === total) return `${w(total)} launches, all at par. I have no notes. Please do not get used to that.`;
  if (atPar === 0) return 'Every launch passes. None at par. I am still reading your bills, and so is the bank.';
  return `${w(total)} launches, ${w(atPar).toLowerCase()} at par. I am still reading your bills. Fewer of them.`;
}

const L = (by: Owner | 'ops', text: string): Line => ({ by, text });

interface UnitStory { clock: string; opening: Line; launchBy: Owner; launchLine: string; kicker: string; condition?: string; closing?: Line }

const units: Record<string, UnitStory> = {
  ingest: {
    clock: 'October. The bank\'s lease ends 31 January.',
    opening: L('dana', 'I told the bank we would be ready before their lease ends. Then I read their list. Start with the trucks.'),
    launchBy: 'dana',
    launchLine: 'Dispatch wants every truck on a live map. Billing already reads those pings, so do not break billing. This is the bank\'s first condition.',
    kicker: 'Bank condition 1 of 4 · Tycho Freight',
    condition: 'Data arrives on time, and nothing already running breaks.',
    closing: L('priya', 'Condition one is met. The map is live and under my budget. I checked it twice.'),
  },
  store: {
    clock: 'November. Twelve weeks to the bank\'s lease.',
    opening: L('priya', 'We keep everything forever, and we pay for it forever. The bank noticed before I did.'),
    launchBy: 'priya',
    launchLine: 'Freight is adding parcels. Forty million scans an hour, and we pay to keep each one. Theo has a policy on how long. I will price it.',
    kicker: 'Bank condition 2 of 4 · Tycho Freight parcels',
    condition: 'Data is kept as long as the policy says, and no longer.',
    closing: L('theo', 'Two years kept, the rest gone, and I can prove it. Condition two. The bank asked for the proof in writing.'),
  },
  analyze: {
    clock: 'Late November. Ten weeks to the bank\'s lease.',
    opening: L('theo', 'Two hundred shippers get a login this month. The bank will count how many see something they should not. The right number is zero.'),
    launchBy: 'theo',
    launchLine: 'Two hundred shippers, one report. Each sees their own parcels and nobody else\'s. Build it so I can prove that.',
    kicker: 'Bank condition 3 of 4 · Tycho Freight shipper portal',
    condition: 'Outsiders see their own data and nothing else.',
    closing: L('theo', 'Two hundred shippers. The bank tried to look across accounts and could not. Condition three.'),
  },
  maintain: {
    clock: 'December. Peak season, and eight weeks to the lease.',
    opening: L('dana', 'The bank\'s last condition is one line: show us a night when it breaks. So we need a bad night that ends well.'),
    launchBy: 'dana',
    launchLine: 'Freight bills every shipper overnight, out by seven. When a night goes bad, I want it undone, not explained.',
    kicker: 'Bank condition 4 of 4 · Tycho Freight nightly billing',
    condition: 'A bad night is undone by morning.',
    closing: L('dana', 'A night went bad and was undone by seven. Nobody phoned me. Condition four.'),
  },
  design: {
    clock: 'January. The lease ends on the 31st.',
    opening: L('theo', 'The bank lets the move start now and signs when all four conditions hold. Their data, their regulator, their card numbers. I would rather be slow than sorry.'),
    launchBy: 'theo',
    launchLine: 'Tycho Bank moves in now. If an analyst ever sees a card number, we start over. Dana says two weeks.',
    kicker: 'The move · Tycho Bank',
  },
};

/** What is true in Tycho after each level, in the voice of whoever asked for it. Never praise, never repeat. */
const after: Record<string, Line> = {
  'ingest-1': L('ops', 'Shipping got 801. Rewards got 801. Ticket closed.'),
  'ingest-2': L('theo', 'The job can read pings and nothing else. That is the right amount.'),
  'ingest-3': L('dana', 'Dispatch can see the trucks. They have stopped phoning me.'),
  'ingest-4': L('priya', 'Twelve rows twice, twelve dots redrawn, and a smaller bill. I can budget for that.'),
  'store-1': L('priya', 'The morning report reads yesterday and costs cents. That is the explanation I wanted.'),
  'store-2': L('dana', 'Each lookup reads a few blocks now, not a whole day. Support asked what changed.'),
  'store-3': L('dana', 'The parcel page answers in ten milliseconds. Nobody will notice, which is the point.'),
  'store-4': L('theo', 'Nothing older than two years. Last year is intact. I checked both.'),
  'analyze-1': L('priya', 'Thirty thousand runs, each reading a small result that stays current. I can live with that bill.'),
  'analyze-2': L('theo', 'Each shipper sees their own parcels. I logged in as six of them.'),
  'analyze-3': L('dana', 'Shippers hear about a late parcel before it is late. Sales wants to charge for that.'),
  'analyze-4': L('theo', 'Kestrel reads live and holds no copy. If they leave, the data does not.'),
  'maintain-1': L('dana', 'The file was late and the steps waited for it. It runs itself now.'),
  'maintain-2': L('dana', 'Invoices have their own lane. The analysts did not notice.'),
  'maintain-3': L('ops', 'Stalled 01:00. Paged 01:10. Restarted 01:25. Somebody heard.'),
  'maintain-4': L('theo', 'Three million rows restored. Next time I will not need to ask.'),
  'design-1': L('theo', 'The bank controls its keys and can turn one off. The regulator has stopped writing to me.'),
  'design-2': L('theo', 'The vendor has the chats. The card numbers stayed here.'),
  'design-3': L('dana', 'Three hundred terabytes landed, checked file by file. I have stopped asking for the date.'),
  'design-4': L('dana', 'One revenue number. The board gets that one.'),
};

/** Adds the story to a unit and its levels. */
export function withStory(u: Unit): Unit {
  const st = units[u.id];
  if (!st) return u;
  return {
    ...u,
    clock: st.clock,
    opening: st.opening,
    launchBy: st.launchBy,
    launchLine: st.launchLine,
    condition: st.condition,
    closing: st.closing,
    launch: { ...u.launch, kicker: st.kicker },
    levels: u.levels.map(l => ({ ...l, after: after[l.id] ?? l.after })),
  };
}
