import { CHECK_ORDER, type ChangeOrder, type LaunchEvent, type LaunchSpec, type Owner, type Picks, type Sim, type Verdict } from './types';

/** Dollars with thousands separators: $6,200. */
export const usd = (n: number) => `$${n.toLocaleString('en-US')}`;



/** Owners this launch scores, in check order. Cost is always one of them. */
export const ownersOf = (spec: LaunchSpec): Owner[] => CHECK_ORDER.filter(o => o === 'cost' || !!spec.checks[o]);

const ok = (v: Verdict, o: Owner) => v.marks[o]?.ok ?? true;

/** What a design really costs a month: the bill plus the expected loss the brief prices. Par is the lowest of these. */
export const total = (v: Verdict) => v.bill + (v.loss ?? 0);

/** Does the job and passes every check that is not money or risk: quality and speed. */
export function works(v: Verdict): boolean {
  return ok(v, 'job') && ok(v, 'quality') && ok(v, 'speed');
}

export interface Design {
  p: Picks;
  v: Verdict;
  /** Does the job, right enough and fast enough. */
  works: boolean;
  /** Works and fits the budget. */
  within: boolean;
  /** Passes every check. */
  all: boolean;
}

export interface Space {
  all: Design[];
  /** Every design that passes every check. Several, by design: the brief is a choice, not a lookup. */
  best: Design[];
  /** The bill of par: the passing design with the lowest bill plus expected loss, the lower bill on a tie. */
  par: number;
  /** The par design itself, when any design passes. */
  parDesign: Design | null;
  /** The passing design with the lowest bill. Par unless a loss the brief prices outweighs the saving. */
  cheapest: Design | null;
}

/** The launch with one change order applied: same columns and prices, new facts, re-judged. */
function retarget(sim: Sim, was: number, c: ChangeOrder, v: Verdict | null): Sim {
  if (!c.budget && !c.targets?.length) return sim;
  const money = (n: number) => usd(n);
  const fix = (t: string) => {
    let out = t;
    for (const [from, to] of c.targets ?? []) out = out.replace(from, to);
    return c.budget ? out.replace(money(was), money(c.budget)) : out;
  };
  return {
    ...sim,
    art: sim.art?.map(a => (a.kind !== 'tiles' ? a : {
      ...a,
      tiles: a.tiles.map(t => {
        const target = t.target === undefined ? undefined : fix(t.target);
        const bill = c.budget && v && t.label === 'Bill' && t.tone !== 'idle' ? (v.bill <= c.budget ? 'good' as const : 'bad' as const) : t.tone;
        return { ...t, target, tone: bill };
      }),
    })),
  };
}

export function withChange(spec: LaunchSpec, c: ChangeOrder): LaunchSpec {
  return {
    ...spec,
    budget: c.budget ?? spec.budget,
    cheapHint: spec.cheapHint && ((p, par) => {
      const h = (c.dropTips ?? []).reduce((t, d) => t.replace(d, ''), spec.cheapHint!(p, par) ?? '').replace(/\s+/g, ' ').trim();
      return h || null;
    }),
    brief: (c.brief ?? []).reduce((b, [from, to]) => b.replace(from, to), spec.brief),
    lossWhat: c.lossWhat ?? spec.lossWhat,
    baseline: c.baseline ?? spec.baseline,
    checks: { ...spec.checks, ...c.checks } as LaunchSpec['checks'],
    twist: c.text,
    judge: p => c.judge(p, spec.judge(p)),
    // The picture's tiles were written for the launch as briefed. A change that moves the budget or a bar moves the
    // tile's target and the bill's colour with it (round 2: the bill read red against $2,500 after the budget rose).
    sim: (p, v) => retarget(spec.sim(p, v), spec.budget, c, v),
  };
}

/** What a design is worth to the business a month, all from the brief's own figures. */
export interface Impact {
  /** How the loss is counted before the launch: "with no model". */
  without: string;
  /** The loss a month before the launch. */
  none: number;
  /** The loss a month with this design. */
  withModel: number;
  /** none less withModel. */
  saved: number;
  /** The cloud bill. */
  bill: number;
  /** saved less bill: what the design earns once its bill is paid. Negative when it costs more than it saves. */
  net: number;
}

/** The business impact of a judged design, or null when the brief puts no price on a loss. */
export function impact(spec: LaunchSpec, v: Verdict): Impact | null {
  if (!spec.baseline) return null;
  const withModel = v.loss ?? 0;
  const saved = spec.baseline.loss - withModel;
  return { without: spec.baseline.label, none: spec.baseline.loss, withModel, saved, bill: v.bill, net: saved - v.bill };
}

/** How many parts differ between two designs: the size of a change. */
export function swaps(spec: LaunchSpec, a: Picks, b: Picks): number {
  const x = normalize(spec, a), y = normalize(spec, b);
  return spec.columns.filter(c => (x[c.key] ?? null) !== (y[c.key] ?? null)).length;
}

/** Normalize picks: unused columns become null so two equal designs compare equal. */
export function normalize(spec: LaunchSpec, p: Picks): Picks {
  const off = new Set(spec.unused(p));
  const out: Picks = {};
  for (const c of spec.columns) out[c.key] = off.has(c.key) ? null : (p[c.key] ?? null);
  return out;
}

export function needed(spec: LaunchSpec, p: Picks): string[] {
  const off = new Set(spec.unused(p));
  return spec.columns.map(c => c.key).filter(k => !off.has(k));
}

export function complete(spec: LaunchSpec, p: Picks): boolean {
  return needed(spec, p).every(k => !!p[k]);
}

export function sameDesign(a: Picks, b: Picks): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) if ((a[k] ?? null) !== (b[k] ?? null)) return false;
  return true;
}

function rate(spec: LaunchSpec, p: Picks): Design {
  const v = spec.judge(p);
  const w = works(v);
  const within = w && v.bill <= spec.budget;
  return { p, v, works: w, within, all: within && ok(v, 'risk') };
}

/** Every buildable design: the product of columns, skipping columns the picks leave unused. */
export function enumerate(spec: LaunchSpec): Design[] {
  const out: Picks[] = [];
  const walk = (i: number, p: Picks) => {
    if (i === spec.columns.length) {
      const n = normalize(spec, p);
      if (!out.some(q => sameDesign(q, n))) out.push(n);
      return;
    }
    const col = spec.columns[i];
    for (const o of col.options) walk(i + 1, { ...p, [col.key]: o.id });
  };
  walk(0, {});
  return out.map(p => rate(spec, p));
}

export function space(spec: LaunchSpec): Space {
  const all = enumerate(spec);
  const best = all.filter(d => d.all);
  const pick = (key: (d: Design) => number[]) => best.reduce<Design | null>((m, d) => {
    if (!m) return d;
    const a = key(d), b = key(m);
    return a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]) ? d : m;
  }, null);
  const parDesign = pick(d => [total(d.v), d.v.bill]);
  const cheapest = pick(d => [d.v.bill, total(d.v)]);
  return { all, best, par: parDesign ? parDesign.v.bill : Infinity, parDesign, cheapest };
}

/** Is this the par design? */
export const isPar = (sp: Space, d: Design) => !!sp.parDesign && sameDesign(d.p, sp.parDesign.p);

const fewer = (n: number) => (n < 0 ? 'more' : 'less');

/**
 * Where a passing design stands against par, in one sentence, from the same numbers that pick par:
 * "Par passes every check for $190, $60 less." Null when the design is par.
 */
export function againstPar(spec: LaunchSpec, sp: Space, d: Design): string | null {
  const par = sp.parDesign;
  if (!par || isPar(sp, d)) return null;
  const save = d.v.bill - par.v.bill;
  const loss = (d.v.loss ?? 0) - (par.v.loss ?? 0);
  const bill = `Par passes every check for ${usd(par.v.bill)}${save ? `, ${usd(Math.abs(save))} ${fewer(save)}` : ''}`;
  return loss > 0 && spec.lossWhat ? `${bill}, and loses ${usd(loss)} a month less to ${spec.lossWhat}.` : `${bill}.`;
}

/**
 * Why par is par when it is not the passing design with the lowest bill, in one plain line:
 * the parts it keeps, what they add to the bill, and the loss they save. Null when par is also the cheapest bill.
 */
export function parWhy(spec: LaunchSpec, sp: Space): string | null {
  const par = sp.parDesign, low = sp.cheapest;
  if (!par || !low || isPar(sp, low)) return null;
  const parts = spec.columns.filter(c => (par.p[c.key] ?? null) !== (low.p[c.key] ?? null) && par.p[c.key])
    .map(c => c.options.find(o => o.id === par.p[c.key])!.short);
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0];
  const loss = (low.v.loss ?? 0) - (par.v.loss ?? 0);
  return `Par keeps ${list}: ${usd(par.v.bill - low.v.bill)} more ${per(spec)} than the lowest passing bill, and ${usd(loss)} a month less lost to ${spec.lossWhat ?? 'what the brief prices'}.`;
}

export interface CheckResult { owner: Owner; ok: boolean; why: string; scored: boolean }

export interface Score {
  v: Verdict;
  /** One result per owner the launch scores, in check order. */
  checks: CheckResult[];
  passed: number;
  total: number;
  /** Passes every check at the lowest bill plus expected loss: the par design. */
  par: boolean;
  /** Share of all designs that cost more than this one, 0 to 100. */
  cheaperThan: number;
  /** Where the money goes, shown only when the player asks. */
  hint: string | null;
  /** The cost check counts only once the design works. */
  costScored: boolean;
}

/** How a bill reads in a sentence: "a month", or "in the first month" when it holds one-off costs. */
export const per = (spec: LaunchSpec) => (spec.oneOff ? 'in the first month' : 'a month');

export function score(spec: LaunchSpec, sp: Space, raw: Picks): Score {
  const p = normalize(spec, raw);
  const d = rate(spec, p);
  const v = d.v;
  let cheapWhy: string;
  if (!d.works) cheapWhy = `${usd(v.bill)} ${per(spec)}. Not scored until it does the job, right enough and fast enough.`;
  else if (!d.within) cheapWhy = `${usd(v.bill)} ${per(spec)}, over the ${usd(spec.budget)} budget.`;
  else if (isPar(sp, d)) cheapWhy = `${usd(v.bill)} ${per(spec)}, under ${usd(spec.budget)}. Par: nothing that passes every check costs less${sp.cheapest && !isPar(sp, sp.cheapest) ? `, counting ${spec.lossWhat}` : ''}.`;
  else cheapWhy = `${usd(v.bill)} ${per(spec)}, under ${usd(spec.budget)}.${sp.parDesign ? ` ${againstPar(spec, sp, d)}` : ''}`;
  const checks: CheckResult[] = ownersOf(spec).map(o => o === 'cost'
    ? { owner: o, ok: d.within, why: cheapWhy, scored: d.works }
    : { owner: o, ok: ok(v, o), why: v.marks[o]?.why ?? '', scored: true });
  const passed = checks.filter(c => c.ok).length;
  const more = sp.all.filter(x => x.v.bill > v.bill).length;
  return {
    v,
    checks,
    passed,
    total: checks.length,
    par: d.all && isPar(sp, d),
    cheaperThan: Math.round((more / sp.all.length) * 100),
    hint: d.works ? spec.cheapHint?.(p, sp.par) ?? null : null,
    costScored: d.works,
  };
}

// ---------- Mid-month events ----------

/** One part swapped: the column and the option it takes. */
export interface Swap { key: string; id: string }

export interface EventMonth {
  /** The design that runs the rest of the month: the launched one, or it with one part swapped. */
  picks: Picks;
  score: Score;
  /** The one-off swap fee, 0 when nothing was swapped. */
  fee: number;
  /** What the month costs: the bill, the swap fee and the loss the brief prices. */
  month: number;
}

/** Owners whose scored check a design passed before the event and fails under it. */
export function broken(spec: LaunchSpec, ev: LaunchEvent, p: Picks): Owner[] {
  const before = score(spec, space(spec), p), after = score(withChange(spec, ev), space(withChange(spec, ev)), p);
  // A check that is not scored under the event (cost, once the design stops working) is not a break of its own.
  return after.checks.filter((c, i) => before.checks[i].ok && c.scored && !c.ok).map(c => c.owner);
}

/**
 * The rest of the month under the event. With no swap the design runs as launched. A swap changes exactly one part
 * and pays the event's fee once. A swap that changes nothing is no swap and costs nothing.
 */
export function eventMonth(spec: LaunchSpec, ev: LaunchEvent, launched: Picks, swap?: Swap | null): EventMonth {
  const es = withChange(spec, ev);
  if (swap && !spec.columns.find(c => c.key === swap.key)?.options.some(o => o.id === swap.id)) throw new Error(`No part ${swap.key}=${swap.id}`);
  const base = normalize(spec, launched);
  const picks = swap ? normalize(spec, { ...launched, [swap.key]: swap.id }) : base;
  const fee = sameDesign(picks, base) ? 0 : ev.fee;
  const sc = score(es, space(es), picks);
  return { picks, score: sc, fee, month: sc.v.bill + fee + (sc.v.loss ?? 0) };
}

/**
 * The order the launch screen shows its slots in. The columns follow the unit's levels, so shown as written a launch
 * read as a recap, top to bottom. A fixed shuffle per unit, never the written order. Display only: scoring and par
 * walk spec.columns as written.
 */
export function slotOrder<T>(unitId: string, cols: T[]): T[] {
  const out = orderFor(`slots-${unitId}`, cols);
  return cols.length > 1 && out.every((c, i) => c === cols[i]) ? [...out.slice(1), out[0]] : out;
}

/** The best answer to an event: keep the build or swap one used part. More checks passed wins, then the lower month. */
export function bestEventMove(spec: LaunchSpec, ev: LaunchEvent, launched: Picks): { swap: Swap | null; m: EventMonth } {
  let best = { swap: null as Swap | null, m: eventMonth(spec, ev, launched) };
  for (const key of needed(spec, launched)) {
    for (const o of spec.columns.find(c => c.key === key)!.options) {
      if (o.id === launched[key]) continue;
      const m = eventMonth(spec, ev, launched, { key, id: o.id });
      if (m.score.passed > best.m.score.passed || (m.score.passed === best.m.score.passed && m.month < best.m.month)) best = { swap: { key, id: o.id }, m };
    }
  }
  return best;
}

/** One plain line after an event: was the player's move the better one, and by how much. */
export function eventVerdict(spec: LaunchSpec, ev: LaunchEvent, launched: Picks, mine: EventMonth): string {
  const best = bestEventMove(spec, ev, launched);
  const keep = eventMonth(spec, ev, launched);
  const name = (s: Swap | null) => {
    if (!s) return 'keeping your build';
    const c = spec.columns.find(x => x.key === s.key)!;
    return `swapping ${c.title.toLowerCase()} to ${c.options.find(o => o.id === s.id)!.short}`;
  };
  const by = (a: EventMonth, b: EventMonth) => (a.score.passed !== b.score.passed
    ? `${b.score.passed - a.score.passed} more ${b.score.passed - a.score.passed === 1 ? 'check' : 'checks'} passed`
    : `${usd(a.month - b.month)} less this month`);
  const beats = (a: EventMonth, b: EventMonth) => a.score.passed > b.score.passed || (a.score.passed === b.score.passed && a.month < b.month);
  if (!beats(best.m, mine)) {
    const other = sameDesign(mine.picks, keep.picks) ? null : keep;
    return other && beats(mine, other) ? `Your move was the better one: ${by(other, mine)} than keeping your build. A failed check counts first, then money.`
      : 'Your move was the best one: no single swap does better this month. A failed check counts first, then money.';
  }
  return `Better was ${name(best.swap)}: ${by(mine, best.m)}. A failed check counts first, then money.`;
}

// Bots. None may pass all four checks: if one does, the brief can be solved by a habit instead of a decision.

export type Bot = (spec: LaunchSpec, rng: () => number) => Picks;

function pickBy(spec: LaunchSpec, f: (key: string, opts: LaunchSpec['columns'][number]['options']) => string): Picks {
  const p: Picks = {};
  for (const c of spec.columns) p[c.key] = f(c.key, c.options);
  return normalize(spec, p);
}

export const bots: Record<string, Bot> = {
  cheapestEverywhere: spec => pickBy(spec, (_, o) => [...o].sort((a, b) => a.cost - b.cost)[0].id),
  priciestEverywhere: spec => pickBy(spec, (_, o) => [...o].sort((a, b) => b.cost - a.cost)[0].id),
  mostManaged: spec => pickBy(spec, (_, o) => [...o].sort((a, b) => (b.managed ?? 0) - (a.managed ?? 0))[0].id),
  firstOption: spec => pickBy(spec, (_, o) => o[0].id),
  lastOption: spec => pickBy(spec, (_, o) => o[o.length - 1].id),
  mostCareful: spec => pickBy(spec, (_, o) => [...o].sort((a, b) => (b.care ?? 0) - (a.care ?? 0) || a.cost - b.cost)[0].id),
};

/** Mulberry32: small seeded random for repeatable tests. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomDesign(spec: LaunchSpec, rng: () => number): Picks {
  return pickBy(spec, (_, o) => o[Math.floor(rng() * o.length)].id);
}

/** Chance that a random clicker passes all four checks. */
export function guessRate(spec: LaunchSpec): number {
  const sp = space(spec);
  return sp.best.length / sp.all.length;
}

/** Stable shuffle keyed by a string, so a question always shows the same order but no slot is a habit. */
export function orderFor<T>(key: string, items: T[]): T[] {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  const rng = seeded(h >>> 0);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
