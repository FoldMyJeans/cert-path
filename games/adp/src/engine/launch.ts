import { CHECK_ORDER, type ChangeOrder, type LaunchSpec, type Owner, type Picks, type Verdict } from './types';

/** Choose a part. Choosing the part already picked keeps it: only an explicit remove clears a slot. */
export const place = (p: Picks, key: string, id: string): Picks => ({ ...p, [key]: id });

/** Dollars with thousands separators: $6,200. */
export const usd = (n: number) => `$${n.toLocaleString('en-US')}`;

export interface Design {
  p: Picks;
  v: Verdict;
  /** Right for Ines and on time for Gus (when Gus has a check here). */
  works: boolean;
  /** Works and fits Bea's budget. */
  within: boolean;
  /** Passes every check this launch has. */
  all4: boolean;
}

/** The owners this launch scores, in display order. */
export const ownersOf = (spec: LaunchSpec): Owner[] => CHECK_ORDER.filter(o => spec.checks[o] !== undefined);

/** Right, and on time where time is checked. Bea scores cost only once this holds. */
export const worksOf = (v: Verdict) => !!v.marks.ines?.ok && (v.marks.gus?.ok ?? true);

/** Every check passes except Bea's, which needs the bill. */
const othersPass = (spec: LaunchSpec, v: Verdict) => ownersOf(spec).every(o => o === 'bea' || !!v.marks[o]?.ok);

export interface Space {
  all: Design[];
  /** Every design that passes all four checks. Several, by design: the brief is a choice, not a lookup. */
  best: Design[];
  /** The lowest bill among the designs that pass all four. */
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
    checks: { ...spec.checks, ...c.checks },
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
  const designs = out.map(p => {
    const v = spec.judge(p);
    const works = worksOf(v);
    const within = works && v.bill <= spec.budget;
    const cheapOk = spec.checks.bea === undefined || within;
    return { p, v, works, within, all4: works && cheapOk && othersPass(spec, v) };
  });
  return designs;
}

export function space(spec: LaunchSpec): Space {
  const all = enumerate(spec);
  const best = all.filter(d => d.all4);
  const par = best.length ? Math.min(...best.map(d => d.v.bill)) : Infinity;
  return { all, best, par };
}

export interface Score {
  v: Verdict;
  /** The owners scored, in order; marks and whys line up with them. */
  owners: Owner[];
  marks: boolean[];
  whys: string[];
  /** How many checks this launch has. */
  total: number;
  passed: number;
  /** Passes all four at the lowest bill that can. */
  par: boolean;
  /** Share of all designs that cost more than this one, 0 to 100. Only meaningful once it works. */
  cheaperThan: number;
  /** Where the money goes, shown only when the player asks. */
  hint: string | null;
  /** Priya's check counts only once the design works. */
  costScored: boolean;
}

/** How a bill reads in a sentence: "a month", or "in the first month" when it holds one-off costs. */
export const per = (spec: LaunchSpec) => (spec.oneOff ? 'in the first month' : 'a month');

export function score(spec: LaunchSpec, sp: Space, raw: Picks): Score {
  const p = normalise(spec, raw);
  const v = spec.judge(p);
  const works = worksOf(v);
  const within = works && v.bill <= spec.budget;
  const hint = spec.cheapHint?.(p, sp.par) ?? null;
  let cheapWhy: string;
  const gate = v.marks.gus ? 'Ines and Gus pass' : 'Ines passes';
  if (!works) cheapWhy = `${usd(v.bill)} ${per(spec)}. Not scored until ${gate}.`;
  else if (!within) cheapWhy = `${usd(v.bill)} ${per(spec)}, over the ${usd(spec.budget)} budget.`;
  else if (v.bill <= sp.par) cheapWhy = `${usd(v.bill)} ${per(spec)}, under ${usd(spec.budget)}. Nothing that passes every check costs less.`;
  else cheapWhy = `${usd(v.bill)} ${per(spec)}, under ${usd(spec.budget)}. A design that passes every check costs ${usd(v.bill - sp.par)} less.`;
  const owners = ownersOf(spec);
  const marks = owners.map(o => (o === 'bea' ? within : !!v.marks[o]?.ok));
  const whys = owners.map(o => (o === 'bea' ? cheapWhy : v.marks[o]?.why ?? ''));
  const passed = marks.filter(Boolean).length;
  const more = sp.all.filter(d => d.v.bill > v.bill).length;
  return {
    v,
    owners,
    marks,
    whys,
    total: owners.length,
    passed,
    par: passed === owners.length && v.bill === sp.par,
    cheaperThan: Math.round((more / sp.all.length) * 100),
    hint: works ? hint : null,
    costScored: works,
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
  leastAccessEverywhere: spec => pickBy(spec, (_, o) => [...o].sort((a, b) => (a.breadth ?? 0) - (b.breadth ?? 0) || a.cost - b.cost)[0].id),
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
