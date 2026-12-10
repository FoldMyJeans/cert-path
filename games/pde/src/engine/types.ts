// Content types. One idea per level, written in the format the game-design skill sets out.

export type Owner = 'job' | 'dana' | 'priya' | 'theo';

/** Story fields on units and levels are filled from content/story.ts, and a test checks none is missing. */
/** One story beat: who says it, and the line. Short, beside the action, never the answer. */
export interface Line { by: Owner | 'ops'; text: string }

/** A picture of Tycho's cloud at one moment: what the diagram draws and what its counters say. */
export interface Sim {
  nodes: SimNode[];
  edges: SimEdge[];
  /** One line under the diagram, in the voice of a log or a dashboard. Optional. */
  log?: string;
}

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
  from: Owner | 'ops';
  ask: string;
  before: Sim;
  options: Choice[];
  correct: string;
  why: string;
  /** An exam length case: 60 to 120 words with two or three constraints, three or four options, as the real exam reads. Practice checks ask these first. */
  exam?: boolean;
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
  attempt: Attempt;
  clue: Clue;
}

export interface Level {
  id: string;
  title: string;
  /** The cast line that opens the level. */
  hook: string;
  hookBy: Owner | 'ops';
  /** What is wrong, shown on the path before the level is played. Never the answer. */
  symptom: string;
  idea: Idea;
  /** The level ends at a peak: the part just built under real load, and holding. */
  peak: { by: Owner | 'ops'; title: string; text: string; sim: Sim };
  /** What is true in Tycho now, said on the Path after the level, in the voice of whoever asked. */
  after?: Line;
}

export interface LaunchOption {
  id: string;
  name: string;
  /** Shown in place of the dollar cost, when the cost sits in another part ("plus workers"). */
  price?: string;
  short: string;
  desc: string;
  /** Monthly cost in dollars, shown on the running bill. */
  cost: number;
  /** Rough "how managed" rank used by the bots: higher means more managed. */
  managed?: number;
  /** Rough "how broad" rank for access options: lower means less access. */
  breadth?: number;
  /** The ideas this wrong pick shows a gap in, when narrower than its column's. */
  ideas?: string[];
}

export interface LaunchColumn {
  key: string;
  title: string;
  /** The level ideas this slot tests. A failed first launch brings them back on call when the pick here was off. */
  ideas?: string[];
  options: LaunchOption[];
}

export type Picks = Record<string, string | null>;

export interface Verdict {
  bill: number;
  job: boolean;
  jobWhy: string;
  fast: boolean;
  fastWhy: string;
  /** Seconds from the end of the window to the result on the map. */
  lagSeconds: number;
  lag: string;
  safe: boolean;
  safeWhy: string;
  /** False when the design builds nothing Theo can judge: his check is then not scored, like Priya's before the job works. */
  safeScored?: boolean;
  /** Rows can land twice, where the brief forbids it: the job check failed on repeats, not on lateness. */
  twice?: boolean;
  /** Which chart row the design sits in, for units whose rows are not lateness. */
  lane?: string;
  /** Per part (column key): did this part hold? The map tints each part from this, so a change order can move the blame. */
  parts?: Record<string, boolean>;
}

export interface LaunchSpec {
  brief: string;
  checks: { job: string; dana: string; priya: string; theo: string };
  /** Priya's monthly budget. Several designs fit under it; the cheapest of those is par. */
  budget: number;
  /** Bills hold one-off costs (a move, a transfer), so they read as the first month, not every month. */
  oneOff?: boolean;
  columns: LaunchColumn[];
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
  /** The fact that changes an answer from the levels. Hidden until the first launch, then named in the result. */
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
  launchBy?: Owner;
  /** Where the story clock stands while this unit is played: "October. The bank's lease ends 31 January." */
  clock?: string;
  /** On the Path before the unit's first level. */
  opening?: Line;
  /** The bank's condition this unit's launch proves, if it is one of them. */
  condition?: string;
  /** After the launch passes all four. */
  closing?: Line;
  /** Tycho's cloud for this unit: one diagram per lane, parts dashed until their level is done. */
  cloud(done: string[], launched: boolean): { title: string; sim: Sim }[];
}

export interface Course {
  id: string;
  title: string;
  units: Unit[];
}

/** The story the course tells, start to end. Kept in content/story.ts so it reads in one place. */
export interface Story {
  /** Home, first visit: the stake, in two or three short sentences. */
  premise: string;
  /** The ending, after the last launch passes all four. */
  ending: { stamp: string; title: string; lines: Line[]; close: string };
}

export interface FactRow {
  id: string;
  claim: string;
  source: string;
  checked: string;
}
