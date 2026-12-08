// Content types. One idea per level, written in the format the game-design skill sets out.

/**
 * The Tycho Bikes cast. Each owns one launch check and one concern in Find the clue.
 * Ines (the city): is it right. Gus: is it on time. Nell: is it simple to run. Bea: is it cheap. Kofi: is it safe.
 */
export type Owner = 'ines' | 'gus' | 'nell' | 'bea' | 'kofi';
/** The order checks are shown and scored in. */
export const CHECK_ORDER: Owner[] = ['ines', 'gus', 'nell', 'bea', 'kofi'];

/** A picture of Tycho's cloud at one moment: what the diagram draws and what its counters say. */
export interface Sim {
  nodes: SimNode[];
  edges: SimEdge[];
  /** One line under the diagram, in the voice of a log or a dashboard. Optional. */
  log?: string;
  /** The analyst's artefacts: a table, a query and its bill, a dashboard tile. Drawn under the diagram. */
  art?: Artefact[];
}

export type Cell = string | number | null;

/** A real looking slice of a table. Tones mark rows or cells; struck rows were removed. */
export interface TableArt {
  kind: 'table';
  title: string;
  columns: string[];
  rows: Cell[][];
  rowTone?: Record<number, Tone>;
  /** Keyed "row,col", both zero based. */
  cellTone?: Record<string, Tone>;
  struck?: number[];
  foot?: string;
}

/** A query as it ran: the SQL, what it read and what that cost. */
export interface QueryArt {
  kind: 'query';
  sql: string;
  /** "Read 412 GB". The number that changes with a better query. */
  scanned: string;
  cost?: string;
  time?: string;
  tone?: Tone;
  result?: { columns: string[]; rows: Cell[][] };
}

/** One dashboard tile: what a manager actually looks at. */
export interface TileArt {
  kind: 'tile';
  title: string;
  value: string;
  sub?: string;
  bars?: [string, number][];
  tone?: Tone;
  /** "Updated 6:02" or "3 days old". */
  fresh?: string;
}

export type Artefact = TableArt | QueryArt | TileArt;

export interface SimNode {
  id: string;
  label: string;
  /** Small caption under the label, for example "412 orders" or "$320 a month". */
  meter?: string;
  tone?: Tone;
  /** Dashed until built: the signature motif. */
  dashed?: boolean;
}

export interface SimEdge {
  from: string;
  to: string;
  /** Packets per tick drawn on this edge. 0 means the edge is idle. */
  flow?: number;
  tone?: Tone;
  label?: string;
}

export type Tone = 'good' | 'bad' | 'warn' | 'idle';

export interface Choice {
  id: string;
  label: string;
  /** Shown after the pick: what happened in the system. Present tense, one or two sentences. */
  consequence: string;
  sim: Sim;
}

/** Recall, shown as an incident. Several surface variants per idea so wording cannot be memorised. */
export interface IncidentVariant {
  id: string;
  /** What is going wrong, as a report from the cast or a dashboard. The deciding constraint is under 25 words. */
  report: string;
  from: Owner | 'depot';
  ask: string;
  before: Sim;
  options: Choice[];
  correct: string;
  why: string;
  /** Same answer as the level's Try it: plain recall. Untagged cases carry the idea to new ground (a new product or setting), and a first miss there is not a lapse. */
  recall?: true;
  /** An exam length case: 60 to 120 words with two or more constraints and three or four options, as the real exam reads. Practice checks ask these first. */
  exam?: true;
}

export interface Attempt {
  /** Shuffle key for the option order, picked so answers spread across slots (slots.test.ts). */
  key?: string;
  /** The ask comes first. The player commits before any teaching. */
  setup: string;
  ask: string;
  before: Sim;
  options: Choice[];
  correct: string;
  runnerUp: string;
  /** Why the right option beats the runner up. */
  why: string;
}

export interface CluePhrase {
  id: string;
  text: string;
  /** Also accepted as owner, when the phrase honestly fits two concerns. */
  alt?: Owner;
  /** Owner when this phrase decides the design; null for a decoy. */
  owner: Owner | null;
  /** For a decider: what it rules in or out. For a decoy: why it does not decide. */
  why: string;
}

export interface Clue {
  /** The scenario with phrases marked as [[phraseId]]. Under 70 words. */
  scenario: string;
  phrases: CluePhrase[];
  /** The design these phrases point to, said in one line after the reveal. */
  verdict: string;
}

export interface Idea {
  id: string;
  /** One line: the idea itself. */
  idea: string;
  runnerUp: string;
  facts: string[];
  /** The part added to Tycho's cloud when the level is done. */
  part: string;
  incidents: IncidentVariant[];
  /** Incident ids every player meets as the level's new cases, ahead of the default pick. */
  cases?: string[];
  attempt: Attempt;
  clue: Clue;
}

export interface Level {
  id: string;
  title: string;
  /** The cast line that opens the level. */
  hook: string;
  hookBy: Owner | 'depot';
  /** What is wrong, shown on the path before the level is played. Never the answer. */
  symptom: string;
  idea: Idea;
  /** The level ends at a peak: the part just built under real load, and holding. */
  peak: { by: Owner | 'depot'; title: string; text: string; sim: Sim };
}

export interface LaunchOption {
  id: string;
  name: string;
  short: string;
  desc: string;
  /** Monthly cost in dollars, shown on the running bill. */
  cost: number;
  /** Rough "how managed" rank used by the bots: higher means more managed. */
  managed?: number;
  /** Rough "how broad" rank for access options: lower means less access. */
  breadth?: number;
}

export interface LaunchColumn {
  key: string;
  title: string;
  options: LaunchOption[];
}

export type Picks = Record<string, string | null>;

export interface Mark { ok: boolean; why: string }

export interface Verdict {
  bill: number;
  /** One mark per check this launch scores, except Bea's: score() works hers out from the bill and the budget. */
  marks: Partial<Record<Owner, Mark>>;
  /** Seconds from the deadline to the answer being ready, for the chart rows. Optional. */
  lagSeconds?: number;
  /** Which chart row the design sits in. */
  lane?: string;
}

export interface LaunchSpec {
  brief: string;
  /** The checks this launch scores, each as its owner says it. A unit adds at most one new owner. */
  checks: Partial<Record<Owner, string>>;
  /** Priya's monthly budget. Several designs fit under it; the cheapest of those is par. */
  budget: number;
  /** Bills hold one-off costs (a move, a transfer), so they read as the first month, not every month. */
  oneOff?: boolean;
  columns: LaunchColumn[];
  /** Scaffold, unit 1 only: one question per column that says what to think about, never the answer. */
  asks?: Record<string, string>;
  /** Scaffold, unit 2: parts already in place when the launch opens. The player can still change them. */
  start?: Picks;
  /** Columns that are not used for these picks (for example no writer when Pub/Sub writes itself). */
  unused(p: Picks): string[];
  judge(p: Picks): Verdict;
  /** Why a passing design is above par, for a known costly choice. Optional. */
  cheapHint?(p: Picks, par: number): string | null;
  /** The share card and post for this launch. Two short lines each. */
  share: { headline: [string, string]; sub: [string, string]; parts: string[]; post: string };
  /** Rows of the results chart, top to bottom. Each design sits in the first row whose test it passes. */
  lanes: { id: string; label: string; test(v: Verdict): boolean }[];
  /** What the chart rows measure, for its screen-reader label: "how late the map is". */
  laneAxis: string;
  /** One line for screen readers after a launch: "Live map is green." */
  outcome(v: Verdict): string;
  /** Above the brief: "New brief · Tycho Freight". */
  kicker: string;
  /** The change since the levels, as one chip. */
  twist: string;
  /** Screen-reader label for the build diagram. */
  diagramLabel: string;
  /** The build diagram for these picks; v is null until launched. */
  sim(p: Picks, v: Verdict | null): Sim;
}

/** One fact changes after a passed launch. The same brief is re-judged, and par moves with it. */
export interface ChangeOrder {
  id: string;
  /** Who brings the change. */
  by: Owner;
  /** The one fact that changed, as they say it. */
  text: string;
  /** Check lines that now read differently. */
  checks?: Partial<LaunchSpec['checks']>;
  budget?: number;
  /** Brief sentences the change makes untrue, each with what replaces it. */
  brief?: [string, string][];
  /** Money tips the change makes wrong, dropped word for word. */
  dropTips?: string[];
  /** Start from the brief's own verdict and change only what the new fact touches. */
  judge(p: Picks, base: Verdict): Verdict;
}

export interface Unit {
  id: string;
  number: number;
  title: string;
  /** "getting data in": shown after the title on the path. */
  subtitle: string;
  course: string;
  levels: Level[];
  launch: LaunchSpec;
  /** Changes that come after the launch passes all four. Optional. */
  changes?: ChangeOrder[];
  /** Who opens the launch and what they say on the path before it. */
  launchLine: string;
  /** Tycho's cloud for this unit: one diagram per lane, parts dashed until their level is done. */
  cloud(done: string[], launched: boolean): { title: string; sim: Sim }[];
}

export interface Course {
  id: string;
  title: string;
  /** The tutorial's own idea. It is not a level on the map, but it comes back as incidents like one. */
  tour?: Level;
  units: Unit[];
}

export interface FactRow {
  id: string;
  claim: string;
  source: string;
  checked: string;
}
