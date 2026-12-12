// Content types for the Professional Machine Learning Engineer game. One idea per level.

/**
 * Who owns a concern. Checks at a launch and phrases in Find the clue belong to one of these.
 * The ids are roles, so the cast can be renamed without touching content: see ui/Cast.tsx.
 */
export type Owner = 'job' | 'quality' | 'speed' | 'cost' | 'risk';

/** Launch checks are scored in this order. Cost is computed by the engine from the bill and the budget. */
export const CHECK_ORDER: Owner[] = ['job', 'quality', 'speed', 'cost', 'risk'];

/** One story beat: who says it, and the line. Short, beside the action, never the answer. */
export interface Line { by: Owner | 'ops'; text: string }

export type Tone = 'good' | 'bad' | 'warn' | 'idle';

// ---------- Artefacts: what an ML engineer looks at besides the system diagram ----------

/** A small data table. The label column (the answer the model learns) is marked. */
export interface TableArt {
  kind: 'table';
  title: string;
  cols: string[];
  /** Index of the label column, drawn apart from the feature columns. */
  label?: number;
  /** Index of a column the model wrote (a prediction, a score, a cluster), marked so it is never mistaken for the label. */
  pred?: number;
  rows: (string | number)[][];
  /** Per row tone, for a row that matters (a leak, a duplicate, a wrong prediction). */
  rowTones?: (Tone | null)[];
  /** Per cell tone, keyed "row,col". */
  cellTones?: Record<string, Tone>;
  note?: string;
  /** What the table shows, in plain words: what each column holds and why the marked rows matter. Never the fix. */
  plain?: string;
}

/** A line chart: training curves, a metric over time, latency over load. */
export interface CurveArt {
  kind: 'curve';
  title: string;
  x: string;
  y: string;
  series: { name: string; pts: number[]; tone?: Tone; dashed?: boolean }[];
  /** A vertical marker, for example "best epoch" or "deploy". Index into pts. */
  mark?: { at: number; label: string };
  /** A horizontal target line, in y units. */
  target?: { y: number; label: string };
  /** One sentence for screen readers: what the chart shows. */
  says: string;
}

/** A row of numbers with targets: precision, recall, p95 latency, the bill. */
export interface TilesArt {
  kind: 'tiles';
  tiles: { label: string; value: string; tone?: Tone; target?: string }[];
}

/** Two distributions side by side: training data against what the model sees now. */
export interface HistArt {
  kind: 'hist';
  title: string;
  bins: string[];
  a: { name: string; v: number[] };
  b?: { name: string; v: number[]; tone?: Tone };
  says: string;
}

/** A two by two confusion grid: what the model said against what was true. */
export interface GridArt {
  kind: 'grid';
  title: string;
  /** The positive class, for example "fraud". */
  pos: string;
  neg: string;
  /** [true positive, false negative, false positive, true negative] */
  cells: [number, number, number, number];
  tones?: [Tone?, Tone?, Tone?, Tone?];
}

/** A short text artefact: a prompt and a reply, a log, a config, a model card line. */
export interface TextArt {
  kind: 'text';
  title: string;
  lines: { k?: string; v: string; tone?: Tone }[];
  /** The log, config or code in plain words: what happened, and what each field name, error or status word means. Never the fix. */
  plain?: string;
}

export type Artefact = TableArt | CurveArt | TilesArt | HistArt | GridArt | TextArt;

/** A picture of Tycho's ML systems at one moment: the diagram, plus the artefacts beside it. */
export interface Sim {
  nodes: SimNode[];
  edges: SimEdge[];
  /** One line under the diagram, in the voice of a log or a dashboard. Optional. */
  log?: string;
  art?: Artefact[];
}

export interface SimNode {
  id: string;
  label: string;
  /** Small caption under the label, for example "AUC 0.91" or "$320 a month". */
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

export interface Choice {
  id: string;
  label: string;
  /** Shown after the pick: what happened in the system. Present tense, one or two sentences. */
  consequence: string;
  sim: Sim;
  /** What this pick does to the rows, animated over the attempt's `story` after the run. */
  motion?: Motion;
}

/**
 * A few real rows of the data, shown moving through a fix after the run, so the player sees what happened to the
 * data rather than reading it. `after` lists the columns that only exist later than the moment of prediction.
 */
export interface DataStory {
  title: string;
  columns: string[];
  rows: (string | number)[][];
  /** The column the model learns to predict, tagged "label". */
  label?: string;
  /** The moment of prediction and the columns not known yet at that moment. */
  known?: { at: string; after: string[] };
}

/**
 * One data move, each with its exam term, shown once at the moment it happens:
 * - drop: the named columns slide out.
 * - split: rows sort by `column` (or shuffle), a line cuts them, and the last `test` rows become the test set.
 * - weight: the named rows grow, counting more in training.
 * - transform: the named columns' values turn into `to` (one array per row, in the columns' order), as scaling or bands do.
 * - skew: a live row joins under the first row; the `diff` columns flash where training and serving disagree (empty: they match).
 * In every kind, `still` marks columns that stay and still matter (a leak the move did not remove).
 */
export type Motion =
  | { kind: 'drop'; columns: string[]; term: string; note: string }
  | { kind: 'split'; column?: string; test: number; term: string; note: string; still?: string[] }
  | { kind: 'weight'; rows: number[]; term: string; note: string; still?: string[] }
  | { kind: 'transform'; columns: string[]; to: (string | number)[][]; term: string; note: string; still?: string[] }
  | { kind: 'skew'; live: (string | number)[]; diff: string[]; term: string; note: string };

/** Recall, shown as an incident. Several surface variants per idea so wording cannot be memorised. */
export interface IncidentVariant {
  id: string;
  /** What is going wrong, as a report from the cast or a dashboard. */
  report: string;
  /** The report in plain words, shown under it: who noticed, what broke, why it matters, and what each field or status word means. Never the fix. */
  plain?: string;
  from: Owner | 'ops';
  ask: string;
  before: Sim;
  options: Choice[];
  correct: string;
  /** A second right option. The case then asks for two, as some exam questions do, and has four options. */
  also?: string;
  /** One optional hint, 1 sentence: points at the key ingredient in the report, never names or rules out an option. Costs nothing. */
  nudge?: string;
  /** An exam length case: a longer report with two or more constraints and four options, as the real exam reads. Practice checks ask these first. */
  exam?: boolean;
  why: string;
  /** "New on this page": terms this case is the first to need, each with its everyday comparison, shown above the report. */
  teach?: Teach[];
}

/** The right option ids of a case: one, or two for a pick two case. */
export const rightIds = (v: { correct: string; also?: string }): string[] => (v.also ? [v.correct, v.also] : [v.correct]);
/** A pick, or two picks joined, as one answer key. Order does not matter. */
export const answerKey = (ids: string[]): string => [...ids].sort().join('+');
/** Whether the picks are exactly the right options. */
export const isRight = (v: { correct: string; also?: string }, ids: string[]): boolean => answerKey(ids) === answerKey(rightIds(v));

export interface Attempt {
  /** Shuffle key for the option order, picked so answers spread across slots (tells.test.ts). */
  key?: string;
  /** The ask comes first. The player commits before any teaching. */
  setup: string;
  ask: string;
  /** One optional hint, 1 sentence: points at the key ingredient in the setup, never names or rules out an option. Costs nothing. */
  nudge?: string;
  before: Sim;
  options: Choice[];
  correct: string;
  runnerUp: string;
  /** Why the right option beats the runner up. */
  why: string;
  /** A picture of each tool or idea on the table, for a player who has never seen one. Neutral: never hints at the answer. */
  look?: Look[];
  /** A few rows of the data, for the options' `motion`. */
  story?: DataStory;
  /**
   * Another way to make the first pick, so levels do not all read as "click 1 of 3". Whatever the input, it settles
   * on 1 of `options` by id, and the reveal, the diagram and the grading run exactly as for a clicked option.
   */
  play?: Play;
}

/**
 * The input formats Try it can use instead of the option list. Each one ends in an option id:
 * - slider: drag across stops; each stop shows its live numbers, and a stop with an option stands for it.
 * Options no input reaches are offered under it as buttons, so a different kind of move stays on the table.
 * - predict: drag where the line goes next, then the real line draws; the nearest shape stands for its option.
 * - spot: tap the broken row or step; each item stands for 1 option.
 * - order: put the steps in order; the right order is `correct`, any other is `wrong`.
 * - sort: drop each card in a bucket; all right is `correct`, any slip is `wrong`.
 */
export type Play =
  | { kind: 'slider'; prompt: string; label: string; stops: { value: string; option?: string; readout: { label: string; value: string }[] }[]; start?: number }
  | { kind: 'predict'; prompt: string; x: string; y: string; seen: number[]; shapes: { option: string; points: number[] }[] }
  | { kind: 'spot'; prompt: string; items: { id: string; text: string; option: string }[] }
  | { kind: 'order'; prompt: string; blocks: { id: string; text: string }[]; answer: string[]; wrong: string }
  | { kind: 'sort'; prompt: string; buckets: string[]; items: { id: string; text: string; bucket: string }[]; wrong: string };

/** Small drawings the picture card uses. Drawn in ui/Look.tsx. */
export const ICONS = ['table', 'photo', 'doc', 'chat', 'chip', 'box', 'gears', 'clock', 'list', 'shield', 'key', 'chart', 'server', 'person', 'people', 'lock', 'search', 'tag', 'code', 'number', 'bell', 'check', 'split', 'copies', 'flow', 'cloud', 'coin', 'tree', 'brain', 'dial', 'mail', 'card', 'sparkle', 'book', 'cart', 'truck', 'stack', 'eye', 'arrows', 'gauge', 'gamepad', 'clinic'] as const;
export type Icon = typeof ICONS[number];

/** A term in a "New on this page" box: its name, a drawing and an everyday comparison. */
export type Teach = Pick<Look, 'name' | 'icon' | 'like'>;

/** One tool or idea, drawn as a machine: what you hand it, what it is, what you get back. */
export interface Look {
  name: string;
  icon: Icon;
  gives: { icon: Icon; text: string };
  gets: { icon: Icon; text: string };
  /** An everyday comparison, one short sentence. */
  like: string;
  /** Google's own page or video about it. */
  link?: { label: string; url: string };
  /** Named in the Brief page's "New on this page" box, not the Try it one, so no page names more than two new terms. */
  brief?: true;
}

export interface CluePhrase {
  id: string;
  text: string;
  /** Also accepted as owner, when the phrase honestly fits two concerns. */
  alt?: Owner;
  /** A phrase a thoughtful player could fairly read either way: either sort counts as right, and why gives both readings. */
  either?: true;
  /** Owner when this phrase decides the design; null for a decoy. */
  owner: Owner | null;
  /** For a decider: what it rules in or out. For a decoy: why it does not decide. */
  why: string;
}

export interface Clue {
  /** What this clue decides, shown above the sorting grid: "What are we deciding? Where the price bands get worked out." */
  question?: string;
  /** The scenario with phrases marked as [[phraseId]]. Under 70 words. */
  scenario: string;
  phrases: CluePhrase[];
  /** The design these phrases point to, said in one line after the reveal. */
  verdict: string;
  /**
   * Find the clue as one pick: "Which ONE detail ...?" over the request, one decision per screen. `offer` lists the
   * phrases shown as options: the one that decides (`pick`) and phrases that do not (never another deciding or
   * either-way phrase, so only one option is defensible). Then up to 2 what-if flips, each on its own screen, where
   * one detail changes and the player picks what wins now. With `one` set, the sorting grid is not shown.
   */
  one?: {
    ask: string;
    pick: string;
    offer: string[];
    flips?: { ask: string; options: string[]; right: number; why: string }[];
  };
}

export interface Idea {
  id: string;
  /** One line: the idea itself. */
  idea: string;
  /** The idea with a few words changed so it sounds right but is wrong in one way a learner might believe. Never offered
   * as a choice at first meeting: the Done step shows it after the idea check, with the changed words marked. */
  nearMiss: string;
  /** One plain line on why the near miss is wrong. */
  nearMissWhy: string;
  /**
   * Two tempting wrong versions of the idea for the match step after the self explanation: each is the honest case
   * for another option of this level, the way a learner might really reason. Same decision, same length as the idea.
   */
  foils?: { text: string; why: string }[];
  runnerUp: string;
  facts: string[];
  /** The part added to Tycho's systems when the level is done. */
  part: string;
  incidents: IncidentVariant[];
  attempt: Attempt;
  clue: Clue;
  /** A second, shorter case of the same pattern with different phrases, offered after the clue check as practice. Not scored. */
  practice?: Clue;
  /**
   * The Done step's exam check, written as a short scenario: "A team sees X. What do you do?" The first option is
   * right, and the second is the trap the reveal explains. Each wrong option is a real decision that would be right
   * under some other constraint. Set in checks.ts; without it the check is built from the idea and its near miss.
   */
  check?: { ask: string; options: { text: string; why: string }[] };
  /** The Done step's true or false: 3 statements, one claim each. Set in checks.ts. */
  tf?: { text: string; right: boolean; why: string }[];
}

export interface Level {
  id: string;
  title: string;
  /** The cast line that opens the level. */
  hook: string;
  hookBy: Owner | 'ops';
  /** The warm opening, 2 to 4 sentences: what happened last time, where we are now, and what today is about. Never the answer. */
  brief?: string;
  /** For a hook that is a raw log line: the same news in plain words, shown under it. */
  hookPlain?: string;
  /** The tiny example the Brief opens with, before the story recap: the goal in plain words and a few rows of the data. */
  example?: { goal: string; table: TableArt };
  /** What is wrong, shown on the path before the level is played. Never the answer. */
  symptom: string;
  idea: Idea;
  /** The level ends at a peak: the part just built under real load, and holding. */
  peak: { by: Owner | 'ops'; title: string; text: string; sim: Sim };
  /** What is true at Tycho now, said on the Path after the level, in the voice of whoever asked. */
  after?: Line;
  /** The reflection question on the Done step, fitted to what this level did. */
  reflect?: string;
  /**
   * The options under the reflection question, written for that exact question: the right answer (both halves when
   * the question asks 2 things) and 2 tempting wrong answers to the same question, each with why it is wrong.
   * A player who answered right in their own words should recognize the right one as theirs. Set in reflect.ts.
   */
  reflectOptions?: { right: string; wrong: { text: string; why: string }[] };
  /** One evidence line for the Done step, from the level's own numbers: what shows the model works. */
  proof?: string;
  /** Steps this level leaves out, so the rhythm varies from level to level. A skipped clue scores 0 of 0. */
  skip?: ('incident' | 'clue')[];
  /** The one story this level tells: whose model, and the words that name it. Set in story.ts; story.test.ts checks every screen against it. */
  scene?: Scene;
  /** After the reveal: one plain sentence the player could say to a colleague, in a cast member's voice. Set in story.ts. */
  sayIt?: Line;
  /** Something that happened off screen that this level's text refers to, shown as a short incident the player can tap open. */
  event?: string;
}

/** The businesses Kepler builds for. Kepler itself is the team, never a scene's business. */
export type Team = 'Market' | 'Freight' | 'Play' | 'Bank' | 'Care';

export interface Scene {
  team: Team;
  /** The model or system the level is about, as it reads after "Before we look at": "the returns model". */
  model: string;
  /** Words that name that model: the brief, the setup and the clue each use one of them, or the team's name. */
  words: string[];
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
  /** Rough "how careful" rank used by the bots: higher means more guard rails. */
  care?: number;
}

export interface LaunchColumn {
  key: string;
  title: string;
  /** The diagram node that shows this part, when its id is not the column's key. */
  node?: string;
  options: LaunchOption[];
}

export type Picks = Record<string, string | null>;

export interface Mark { ok: boolean; why: string }

export interface Verdict {
  bill: number;
  /** One mark per owner the launch scores, except cost, which the engine works out from bill and budget. */
  marks: Partial<Record<Owner, Mark>>;
  /** Which chart row the design sits in. */
  lane?: string;
  /** Expected loss a month, in dollars, from failure costs the brief itself states. Par ranks passing designs by bill plus loss. */
  loss?: number;
}

export interface LaunchSpec {
  /** The warm opening of the launch: what the unit built, and what building it whole from blank means. Set in story.ts. */
  recap?: string;
  brief: string;
  /** "New on this page": terms the brief or its parts are the first to need, shown above the brief. */
  teach?: Teach[];
  /** What each owner checks, in their own voice. Cost is always present. */
  checks: Partial<Record<Owner, string>> & { cost: string };
  /** The monthly budget. Several designs fit under it; par is the one that passes everything at the lowest bill plus expected loss. */
  budget: number;
  /** Bills hold one-off costs (a training run), so they read as the first month, not every month. */
  oneOff?: boolean;
  columns: LaunchColumn[];
  /** Columns that are not used for these picks. */
  unused(p: Picks): string[];
  judge(p: Picks): Verdict;
  /** What the loss counts, in a few words, when the judge sets one: "missed frauds, at $400 each". */
  lossWhat?: string;
  /**
   * The loss a month before this launch, from the brief's own figures, for the business impact on the result: with no
   * model at all, or as the work is done today. Set wherever the judge prices a loss.
   */
  baseline?: { label: string; loss: number };
  /** Why a passing design is above par, for a known costly choice. Optional. */
  cheapHint?(p: Picks, par: number): string | null;
  /**
   * The rows a threshold or metric column is read from, such as ML.ROC_CURVE, shown in the builder while that column
   * is open, so the choice can be worked out before a launch. Built from the same numbers the judge uses. The table is
   * null until the picks it depends on are made; `need` then says which.
   */
  curve?: { column: string; need: string; table(p: Picks): TableArt | null };
  /** The share card and post for this launch. Two short lines each. */
  share: { headline: [string, string]; sub: [string, string]; parts: string[]; post: string };
  /** Rows of the results chart, top to bottom. Each design sits in the first row whose test it passes. */
  lanes: { id: string; label: string; test(v: Verdict): boolean }[];
  /** What the chart rows measure, for its screen-reader label. */
  laneAxis: string;
  /** One line after a launch: the outcome in the world. */
  outcome(v: Verdict): string;
  /** Above the brief: "New brief · Tycho Market". */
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
  by: Owner;
  text: string;
  checks?: Partial<LaunchSpec['checks']>;
  budget?: number;
  /** Tile targets on the launch picture that the change moves, from and to, such as ['80 or more', '85 or more']. */
  targets?: [string, string][];
  brief?: [string, string][];
  dropTips?: string[];
  /** A new description of what the loss counts, when the change order changes it. */
  lossWhat?: string;
  /** The loss before the launch under the change, when the change moves it. */
  baseline?: { label: string; loss: number };
  /** One line on the card when the change removes a cost but another check still binds: what it does not change. */
  still?: string;
  judge(p: Picks, base: Verdict): Verdict;
}

/**
 * A mid-month event after a launch: something in the world breaks part of the player's own build.
 * The same brief is re-judged, as a change order is. The player may swap one part, for a one-off fee, or take the loss.
 */
export interface LaunchEvent extends ChangeOrder {
  /** When it happens, in a few words: "Week 2, Tuesday". */
  when: string;
  /** The one-off cost of swapping a part mid-month, in dollars, and what it pays for. */
  fee: number;
  feeWhy: string;
}

export interface Unit {
  id: string;
  number: number;
  title: string;
  /** Shown after the title on the path. */
  subtitle: string;
  /** The exam guide section this unit follows, for example "Section 1". */
  section?: string;
  course: string;
  levels: Level[];
  launch: LaunchSpec;
  changes?: ChangeOrder[];
  /** The mid-month event after the launch, from Unit 2 on. */
  event?: LaunchEvent;
  launchLine: string;
  launchBy?: Owner;
  clock?: string;
  opening?: Line;
  /** The review condition this unit's launch proves. */
  condition?: string;
  closing?: Line;
  /** "Previously at Tycho": one line on what the player has built so far, shown at the start of every unit after the first. */
  previously?: string;
  /** Tycho's systems for this unit: one diagram per lane, parts dashed until their level is done. */
  cloud(done: string[], launched: boolean): { title: string; sim: Sim }[];
}

export interface Course {
  id: string;
  title: string;
  units: Unit[];
}

export interface Story {
  premise: string;
  ending: { stamp: string; title: string; lines: Line[]; close: string };
}

export interface FactRow {
  id: string;
  claim: string;
  source: string;
  checked: string;
}
