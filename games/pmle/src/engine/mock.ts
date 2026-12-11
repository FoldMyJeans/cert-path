// The practice check: an exam shaped sitting drawn from what the player has learned. Mixed sections in the
// exam guide's proportions, no answers until the end, a clock that shows pace and never stops anyone.
// It reads the save but never moves the recall schedule: it is a check, not a review.
import type { Course, IncidentVariant, Level } from './types';
import { isRight, rightIds } from './types';
import type { GameState } from './game';
import { SECTIONS } from './record';
import { seeded } from './launch';
import { namedFor } from '../content/glossary';
import { termsIn } from './terms';
import { incidentScreen } from './teachorder';

/** Fifteen, so six sections still show their weights: the three heaviest get 3, the others 2. */
export const MOCK_SIZE = 15;
/** A full length sitting, the size of the real exam, once enough has been learned to fill it. */
export const MOCK_FULL = 50;
/** The exam gives two hours for 50 to 60 questions: two minutes each at 60, a little more at 50. */
export const MOCK_PACE_MIN = 2;
/** Learned ideas needed before a check means anything. */
export const MOCK_MIN_IDEAS = 4;

export interface MockQuestion { unitId: string; level: Level; variant: IncidentVariant }

const homes = new Map<string, string[]>();
/** The levels whose terms a case uses: where the game first names each one. The tour is reached by everyone. */
function levelsUsed(v: IncidentVariant): string[] {
  let out = homes.get(v.id);
  if (!out) {
    out = [...new Set(termsIn(incidentScreen(v).use).map(t => namedFor(t)).filter((at): at is string => !!at && at !== 'tour'))];
    homes.set(v.id, out);
  }
  return out;
}

/**
 * The first level a case leans on that the player has not done, or null. A case of a learned idea can still use a
 * term the game first names later, such as an endpoint before serving: the practice check leaves it out until then,
 * as the results already say "No idea learned there yet" for a section not reached (round 3, note 12).
 */
export function notReached(v: IncidentVariant, done: ReadonlySet<string>): string | null {
  return levelsUsed(v).find(at => !done.has(at)) ?? null;
}

export interface MockResult {
  at: string;
  right: number;
  total: number;
  minutes: number;
  /** Right and asked, by unit id. Sections not reached yet are absent. */
  bySection: Record<string, [number, number]>;
  /** The cases asked, so the next check draws others first. */
  ids?: string[];
  /** Set on a section check: the one unit it drew from. Missing on a full check, and on saves from before. */
  unit?: string;
}

/** The short check offered at the end of a unit, on that unit's exam section only. */
export const UNIT_CHECK = 5;

/** How many of n questions each section gets: the exam weights, largest remainder, among the sections given. */
export function quotas(n: number, unitIds: string[]): Record<string, number> {
  const total = unitIds.reduce((a, id) => a + SECTIONS[id].weight, 0);
  const raw = unitIds.map(id => ({ id, x: (n * SECTIONS[id].weight) / total }));
  const out: Record<string, number> = Object.fromEntries(raw.map(r => [r.id, Math.floor(r.x)]));
  let left = n - raw.reduce((a, r) => a + Math.floor(r.x), 0);
  for (const r of [...raw].sort((a, b) => (b.x % 1) - (a.x % 1) || SECTIONS[b.id].weight - SECTIONS[a.id].weight)) {
    if (left-- <= 0) break;
    out[r.id]++;
  }
  return out;
}

/**
 * The paper. Each section's share comes from its learned ideas, one variant per idea per round,
 * wording the player has not seen first. A section with too few cases passes its spare questions on.
 * Sections are interleaved, as on the exam, in an order fixed by the seed.
 */
export function mockPaper(s: GameState, course: Course, seed: number, n = MOCK_SIZE, only?: string): MockQuestion[] {
  const learned = new Set(s.memories.map(m => m.ideaId));
  const done = new Set(s.levelsDone);
  const lastAsked = new Set(s.mocks?.[s.mocks.length - 1]?.ids ?? []);
  const seenOf = (ideaId: string) => s.memories.find(m => m.ideaId === ideaId)?.seen ?? [];
  const pools = course.units
    .filter(u => SECTIONS[u.id] && (!only || u.id === only))
    .map(u => {
      const levels = u.levels.filter(l => learned.has(l.idea.id));
      // Unseen wording first for every idea, then seen, and cases the last check asked go last, so another check is
      // another check. Ideas take turns so one idea never fills a section.
      const queues = levels.map(l => {
        const seen = seenOf(l.idea.id);
        // Exam length cases first among the rest: the check should read like the exam.
        const rank = (v: IncidentVariant) => (lastAsked.has(v.id) ? 4 : 0) + (seen.includes(v.id) ? 2 : 0) + (v.exam ? 0 : 1);
        return l.idea.incidents.filter(v => !notReached(v, done)).sort((a, b) => rank(a) - rank(b)).map(v => ({ unitId: u.id, level: l, variant: v }));
      });
      const pool: MockQuestion[] = [];
      for (let k = 0; queues.some(q => q.length > k); k++) for (const q of queues) if (q[k]) pool.push(q[k]);
      return { id: u.id, pool };
    })
    .filter(p => p.pool.length);
  if (!pools.length) return [];
  const size = Math.min(n, pools.reduce((a, p) => a + p.pool.length, 0));
  const q = quotas(size, pools.map(p => p.id));
  // Spare questions from a thin section go to the others, biggest weight first.
  let spare = 0;
  for (const p of pools) if (q[p.id] > p.pool.length) { spare += q[p.id] - p.pool.length; q[p.id] = p.pool.length; }
  for (const p of [...pools].sort((a, b) => SECTIONS[b.id].weight - SECTIONS[a.id].weight)) {
    const room = Math.min(spare, p.pool.length - q[p.id]);
    q[p.id] += room;
    spare -= room;
  }
  // Within a section: a new idea and a new right answer first, so no fix is asked twice while another is left.
  const answerOf = (m: MockQuestion) => m.variant.options.find(o => o.id === m.variant.correct)?.label ?? m.variant.correct;
  const picked = pools.flatMap(p => {
    const out: MockQuestion[] = [];
    const ideas = new Set<string>(), answers = new Set<string>();
    const rules: ((m: MockQuestion) => boolean)[] = [
      m => !ideas.has(m.level.idea.id) && !answers.has(answerOf(m)),
      m => !answers.has(answerOf(m)),
      () => true,
    ];
    for (const ok of rules) for (const m of p.pool) {
      if (out.length >= q[p.id]) break;
      if (out.includes(m) || !ok(m)) continue;
      out.push(m); ideas.add(m.level.idea.id); answers.add(answerOf(m));
    }
    return out;
  });
  // About one in eight asks for two answers, as part of the exam does. Swap in pick two cases from the same
  // section, on ideas the paper does not hold yet, while any are left.
  const twosWanted = Math.round(picked.length / 8);
  const spareTwos = pools.flatMap(p => p.pool).filter(m => m.variant.also && !picked.includes(m) && !lastAsked.has(m.variant.id));
  for (const t of spareTwos) {
    if (picked.filter(m => m.variant.also).length >= twosWanted) break;
    if (picked.some(m => m.level.idea.id === t.level.idea.id && m.variant.also)) continue;
    const out = picked.findIndex(m => m.unitId === t.unitId && !m.variant.also && !picked.some(o => o !== m && o.level.idea.id === t.level.idea.id));
    if (out >= 0) picked[out] = t;
  }
  const rng = seeded(seed);
  for (let i = picked.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }
  // One idea never asks twice in a row: move a repeat to the first place where it sits between two others.
  const idea = (k: number) => picked[k]?.level.idea.id;
  for (let i = 1; i < picked.length; i++) {
    if (idea(i) !== idea(i - 1)) continue;
    const j = picked.findIndex((m, k) => k > i && m.level.idea.id !== idea(i) && idea(k - 1) !== idea(i) && idea(k + 1) !== idea(i));
    if (j > 0) [picked[i], picked[j]] = [picked[j], picked[i]];
  }
  return picked;
}

export function mockResult(paper: MockQuestion[], picks: (string | null)[], minutes: number, now: Date, unit?: string): MockResult {
  const bySection: Record<string, [number, number]> = {};
  paper.forEach((m, i) => {
    const r = (bySection[m.unitId] ??= [0, 0]);
    r[1]++;
    if (picks[i] && isRight(m.variant, picks[i]!.split('+'))) r[0]++;
  });
  const right = Object.values(bySection).reduce((a, r) => a + r[0], 0);
  const r: MockResult = { at: now.toISOString(), right, total: paper.length, minutes, bySection, ids: paper.map(m => m.variant.id) };
  if (unit) r.unit = unit;
  return r;
}

/** A section check can be offered once every level of its unit is done. It never gates anything. */
export const unitCheckOpen = (s: GameState, course: Course, unitId: string) => {
  const u = course.units.find(x => x.id === unitId);
  return !!u && !!SECTIONS[u.id] && u.levels.every(l => s.levelsDone.includes(l.id));
};

/** The latest section check on a unit, if any. */
export const lastUnitCheck = (s: GameState, unitId: string) => [...(s.mocks ?? [])].reverse().find(m => m.unit === unitId);

export interface ReviewItem {
  section: string;
  right: boolean;
  /** The labels the player picked. Empty for a blank. */
  picked: string[];
  /** The labels of the right answer, two on a pick 2 case. */
  answer: string[];
  /** The trap, in the level feedback's voice: the wrong pick and what it does, or the idea's near miss. */
  trap: string;
  /** Why the right answer fixes the case. */
  why: string;
}

const sentence = (x: string) => { const t = x.trim(); return /[.!?]$/.test(t) ? t : `${t}.`; };

/**
 * One question of a finished check, ready to review. A wrong pick shows its own consequence as the trap, since
 * that is the one the player fell for. A right or blank answer shows the case's first wrong option and why it fails,
 * and the idea's near miss only if a case ever had no such option.
 */
export function reviewItem(m: MockQuestion, pick: string | null): ReviewItem {
  const ids = pick ? pick.split('+') : [];
  const label = (id: string) => m.variant.options.find(o => o.id === id)?.label ?? id;
  const answer = rightIds(m.variant);
  // The player's own wrong pick first; with none, the case's first wrong option, which is right for some other constraint.
  const wrong = ids.map(id => m.variant.options.find(o => o.id === id)).find(o => o && !answer.includes(o.id))
    ?? m.variant.options.find(o => !answer.includes(o.id) && o.consequence.trim());
  const trap = wrong
    ? `${sentence(wrong.label)} ${sentence(wrong.consequence)}`
    : `“${m.level.idea.nearMiss}” ${sentence(m.level.idea.nearMissWhy)}`;
  return {
    section: SECTIONS[m.unitId]?.name ?? m.unitId,
    right: ids.length > 0 && isRight(m.variant, ids),
    picked: ids.map(label),
    answer: answer.map(label),
    trap,
    why: m.variant.why,
  };
}

/** Learned ideas a check can draw on: those in a level of an exam section. */
export const mockIdeas = (s: GameState, course: Course) =>
  s.memories.filter(m => course.units.some(u => SECTIONS[u.id] && u.levels.some(l => l.idea.id === m.ideaId))).length;

/** Whether a check can be offered yet. */
export const mockOpen = (s: GameState, course: Course) => mockIdeas(s, course) >= MOCK_MIN_IDEAS;

/** "Practise this decision": a done level's idea, asked again as exam length cases, two at a time, with no story. */
export const DRILL_SIZE = 2;

/** One level's exam length cases, in the order the idea holds them. Empty for an unknown level. */
export function drillCases(course: Course, levelId: string): MockQuestion[] {
  for (const u of course.units) {
    const l = u.levels.find(x => x.id === levelId);
    if (l) return l.idea.incidents.filter(v => v.exam).map(v => ({ unitId: u.id, level: l, variant: v }));
  }
  return [];
}

/** Round r of a drill: the next two cases, wrapping round, so a new round starts where the last one stopped. Empty when the idea has too few. */
export function drillPaper(cases: MockQuestion[], round: number): MockQuestion[] {
  if (cases.length < DRILL_SIZE) return [];
  const at = (round * DRILL_SIZE) % cases.length;
  return Array.from({ length: DRILL_SIZE }, (_, k) => cases[(at + k) % cases.length]);
}
