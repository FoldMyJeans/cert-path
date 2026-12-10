import type { LaunchSpec, Picks } from './types';
import type { GameState, LaunchRecord, LaunchRecordV1 } from './game';
import { score, space, total, withChange, type Score } from './launch';
import { course } from '../content/course';

// Old saves meet every update. This file is how they come through: see docs/save-compat.md.
// Rules: ids are permanent, text is free, and a shape change bumps SAVE_VERSION and adds a step to migrate().

/** The save shape this build writes. parseSave reads this one and every older one migrate() can upgrade. */
export const SAVE_VERSION = 2;

/**
 * Change orders replaced under a new id ("unit:change"), old key to new key. Each replacement changes the fact the
 * order turns on, so the old result is not copied across: the old record is kept verbatim in `archived`, and the new
 * order gets the player's own designs and tries, judged under the new order and marked `from` the old one.
 */
export const REPLACED_CHANGE_ORDERS: Readonly<Record<string, string>> = {
  'lowcode:calls': 'lowcode:email',
  'pipeline:spring': 'pipeline:saturday',
  'pipeline:export': 'pipeline:contract',
};

type Raw = Record<string, unknown>;
const obj = (x: unknown): x is Raw => !!x && typeof x === 'object' && !Array.isArray(x);
const picks = (x: unknown): Picks | null => (obj(x) ? (x as Picks) : null);

/**
 * Upgrades a save to SAVE_VERSION, one version step at a time. Never returns null for a valid older save: what it
 * cannot place it keeps aside. A save already at SAVE_VERSION, or newer, comes back as it was.
 */
export function migrate(s: Raw): Raw {
  let out = s;
  if (out.version === 1) out = v1to2(out);
  return out;
}

/** v1 to v2: launch records gain their stored par fields (filled by settle), and replaced change orders are carried over. */
function v1to2(s: Raw): Raw {
  return { ...retire(s), version: 2 };
}

/** Moves records of replaced change orders into `archived`, carrying the player's designs to the new order. Idempotent. */
function retire<T extends Raw>(s: T): T {
  if (!obj(s.launches) || !Object.keys(REPLACED_CHANGE_ORDERS).some(k => k in (s.launches as Raw))) return s;
  const launches: Raw = { ...s.launches };
  const kept: Raw = obj(s.archived) && obj(s.archived.launches) ? { ...s.archived.launches } : {};
  for (const [old, now] of Object.entries(REPLACED_CHANGE_ORDERS)) {
    if (!(old in launches)) continue;
    const r = launches[old];
    delete launches[old];
    if (!obj(r) || typeof r.tries !== 'number') continue;
    kept[old] = r;
    const spec = specOf(now);
    // The player already played the new order: their own record stands, the old one stays archived.
    if (!launches[now] && spec) launches[now] = { ...rescore(r as unknown as LaunchRecordV1, spec), from: old };
  }
  return { ...s, launches, archived: { launches: kept } };
}

/** The launch a record key is judged against today: a unit's id, or unit:change. Null when no screen has that key. */
export function specOf(key: string): LaunchSpec | null {
  const [unitId, changeId] = key.split(':');
  const u = course.units.find(x => x.id === unitId);
  if (!u) return null;
  if (!changeId) return u.launch;
  const c = u.changes?.find(x => x.id === changeId);
  return c ? withChange(u.launch, c) : null;
}

const finite = (n: number) => (Number.isFinite(n) ? n : null);
const marks = (sc: Score) => sc.checks.map(c => ({ owner: c.owner, ok: c.ok }));

/** A record's designs judged under another launch: tries and picks kept, every result worked out anew. */
function rescore(r: LaunchRecordV1, spec: LaunchSpec): LaunchRecord {
  const sp = space(spec);
  const tried = [r.first, r.best, r.last].map(picks).filter((p): p is Picks => !!p).map(p => ({ p, sc: score(spec, sp, p) }));
  const top = [...tried].sort((a, b) => b.sc.passed - a.sc.passed || total(a.sc.v) - total(b.sc.v) || a.sc.v.bill - b.sc.v.bill)[0];
  const f = r.first ? score(spec, sp, r.first) : null;
  return {
    first: r.first, firstPassed: f?.passed ?? 0, firstBill: f?.v.bill ?? null,
    last: r.last, best: top?.p ?? null, bestPassed: top?.sc.passed ?? 0,
    tries: r.tries, total: top?.sc.total ?? r.total,
    cleared: tried.some(t => t.sc.passed === t.sc.total),
    par: tried.some(t => t.sc.par),
    parBill: finite(sp.par), firstPar: f?.par ?? false, firstMarks: f ? marks(f) : [],
  };
}

const hasStored = (r: Partial<LaunchRecord>) => Array.isArray(r.firstMarks) && typeof r.firstPar === 'boolean' && (r.parBill === null || typeof r.parBill === 'number');

/**
 * Runs on every load, after repair: retires any replaced order that is still there, and fills the stored par fields
 * of records that do not have them yet (saves from before they existed) from today's launch data. Records that have
 * them are never rescored, so a rebalance cannot change what a player already earned.
 */
export function settle(s: GameState): GameState {
  const r = retire(s as unknown as Raw) as unknown as GameState;
  const todo = Object.entries(r.launches).filter(([, x]) => !hasStored(x));
  if (!todo.length) return r;
  const launches = { ...r.launches };
  for (const [key, x] of todo) launches[key] = { ...x, ...storedPar(key, x) };
  return { ...r, launches };
}

function storedPar(key: string, r: LaunchRecordV1): Pick<LaunchRecord, 'parBill' | 'firstPar' | 'firstMarks'> {
  const spec = specOf(key);
  if (!spec) return { parBill: null, firstPar: false, firstMarks: [] };
  const sp = space(spec);
  const f = r.first ? score(spec, sp, r.first) : null;
  return { parBill: finite(sp.par), firstPar: f?.par ?? false, firstMarks: f ? marks(f) : [] };
}
