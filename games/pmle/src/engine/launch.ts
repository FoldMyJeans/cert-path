import { CHECK_ORDER, type ChangeOrder, type LaunchSpec, type Owner, type Picks, type Verdict } from './types';

/** Dollars with thousands separators: $6,200. */
export const usd = (n: number) => `$${n.toLocaleString('en-US')}`;



/** Owners this launch scores, in check order. Cost is always one of them. */
export const ownersOf = (spec: LaunchSpec): Owner[] => CHECK_ORDER.filter(o => o === 'cost' || !!spec.checks[o]);

const ok = (v: Verdict, o: Owner) => v.marks[o]?.ok ?? true;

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
  /** The lowest bill among the designs that pass every check. */
  par: number;
}

/** The launch with one change order applied: same columns and prices, new facts, re-judged. */
export function withChange(spec: LaunchSpec, c: ChangeOrder): LaunchSpec {
  return {
    ...spec,
    budget: c.budget ?? spec.budget,
    cheapHint: spec.cheapHint && ((p, par) => {
      const h = (c.dropTips ?? []).reduce((t, d) => t.replace(d, ''), spec.cheapHint!(p, par) ?? '').replace(/\s+/g, ' ').trim();
      return h || null;
    }),
    brief: (c.brief ?? []).reduce((b, [from, to]) => b.replace(from, to), spec.brief),
    checks: { ...spec.checks, ...c.checks } as LaunchSpec['checks'],
    twist: c.text,
    judge: p => c.judge(p, spec.judge(p)),
  };
}

/** How many parts differ between two designs: the size of a change. */
export function swaps(spec: LaunchSpec, a: Picks, b: Picks): number {
  const x = normalise(spec, a), y = normalise(spec, b);
  return spec.columns.filter(c => (x[c.key] ?? null) !== (y[c.key] ?? null)).length;
}

/** Normalise picks: unused columns become null so two equal designs compare equal. */
export function normalise(spec: LaunchSpec, p: Picks): Picks {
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
      const n = normalise(spec, p);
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
  const par = best.length ? Math.min(...best.map(d => d.v.bill)) : Infinity;
  return { all, best, par };
}

export interface CheckResult { owner: Owner; ok: boolean; why: string; scored: boolean }

export interface Score {
  v: Verdict;
  /** One result per owner the launch scores, in check order. */
  checks: CheckResult[];
  passed: number;
  total: number;
  /** Passes every check at the lowest bill that can. */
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
  const p = normalise(spec, raw);
  const d = rate(spec, p);
  const v = d.v;
  let cheapWhy: string;
  if (!d.works) cheapWhy = `${usd(v.bill)} ${per(spec)}. Not scored until it does the job, right enough and fast enough.`;
  else if (!d.within) cheapWhy = `${usd(v.bill)} ${per(spec)}, over the ${usd(spec.budget)} budget.`;
  else if (v.bill <= sp.par) cheapWhy = `${usd(v.bill)} ${per(spec)}, under ${usd(spec.budget)}. Nothing that passes every check costs less.`;
  else cheapWhy = `${usd(v.bill)} ${per(spec)}, under ${usd(spec.budget)}. A design that passes every check costs ${usd(v.bill - sp.par)} less.`;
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
    par: d.all && v.bill === sp.par,
    cheaperThan: Math.round((more / sp.all.length) * 100),
    hint: d.works ? spec.cheapHint?.(p, sp.par) ?? null : null,
    costScored: d.works,
  };
}

// Bots. None may pass all four checks: if one does, the brief can be solved by a habit instead of a decision.

export type Bot = (spec: LaunchSpec, rng: () => number) => Picks;

function pickBy(spec: LaunchSpec, f: (key: string, opts: LaunchSpec['columns'][number]['options']) => string): Picks {
  const p: Picks = {};
  for (const c of spec.columns) p[c.key] = f(c.key, c.options);
  return normalise(spec, p);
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
