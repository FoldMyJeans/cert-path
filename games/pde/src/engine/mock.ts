// The practice check: an exam shaped sitting drawn from what the player has learned. Mixed sections in the
// exam guide's proportions, no answers until the end, a clock that shows pace and never stops anyone.
// It reads the save but never moves the recall schedule: it is a check, not a review.
import type { Course, IncidentVariant, Level } from './types';
import type { GameState } from './game';
import { guide, coverage } from '../content/coverage';
import { teaching } from '../content/teaching';
import { seeded } from './launch';

/** Fifteen, so five sections still show their weights. */
export const MOCK_SIZE = 15;
/** A full length sitting, the size of the real exam, once enough has been learned to fill it. */
export const MOCK_FULL = 50;
/** The exam gives two hours for 50 to 60 questions: about two minutes each. */
export const MOCK_PACE_MIN = 2;
/** Learned ideas needed before a check means anything. */
export const MOCK_MIN_IDEAS = 4;

/** section: the exam guide section, 1 to 5, the case's idea counts toward. */
export interface MockQuestion { section: number; level: Level; variant: IncidentVariant }

export interface MockResult {
  at: string;
  right: number;
  total: number;
  minutes: number;
  /** Right and asked, by exam guide section number. Sections not reached yet are absent. */
  bySection: Record<string, [number, number]>;
  /** The cases asked, so the next check draws others first. */
  ids?: string[];
}

/** The exam guide section an idea counts toward: its first objective's. */
export const sectionOfIdea = (ideaId: string): number => Number((coverage[ideaId]?.[0] ?? '0').split('.')[0]);
export const sectionName = (n: number) => guide[n - 1]?.section.replace(/^\d+\.\s*/, '') ?? '';
export const sectionWeight = (n: number) => guide[n - 1]?.weight ?? 0;

/** How many of n questions each section gets: the exam weights, largest remainder, among the sections given. */
export function quotas(n: number, sections: number[]): Record<number, number> {
  const total = sections.reduce((a, k) => a + sectionWeight(k), 0);
  const raw = sections.map(k => ({ k, x: (n * sectionWeight(k)) / total }));
  const out: Record<number, number> = Object.fromEntries(raw.map(r => [r.k, Math.floor(r.x)]));
  let left = n - raw.reduce((a, r) => a + Math.floor(r.x), 0);
  for (const r of [...raw].sort((a, b) => (b.x % 1) - (a.x % 1) || sectionWeight(b.k) - sectionWeight(a.k))) {
    if (left-- <= 0) break;
    out[r.k]++;
  }
  return out;
}

/**
 * The paper. Each section's share comes from its learned ideas, exam length cases first, wording the player has
 * not seen next, cases the last check asked last. Ideas take turns so one idea never fills a section. A section with
 * too few cases passes its spare questions on. A new thing the level never taught is asked only once it was met.
 */
export function mockPaper(s: GameState, course: Course, seed: number, n = MOCK_SIZE): MockQuestion[] {
  const learned = new Map(s.memories.map(m => [m.ideaId, m.seen]));
  const lastAsked = new Set(s.mocks?.[s.mocks.length - 1]?.ids ?? []);
  const levels = course.units.flatMap(u => u.levels).filter(l => learned.has(l.idea.id) && sectionOfIdea(l.idea.id) > 0);
  const bySection = new Map<number, Level[]>();
  for (const l of levels) bySection.set(sectionOfIdea(l.idea.id), [...(bySection.get(sectionOfIdea(l.idea.id)) ?? []), l]);
  const pools = [...bySection.entries()].sort((a, b) => a[0] - b[0]).map(([section, ls]) => {
    const queues = ls.map(l => {
      const seen = learned.get(l.idea.id) ?? [];
      const rank = (v: IncidentVariant) => (lastAsked.has(v.id) ? 4 : 0) + (seen.includes(v.id) ? 2 : 0) + (v.exam ? 0 : 1);
      return l.idea.incidents
        .filter(v => !teaching.has(v.id) || seen.includes(v.id))
        .sort((a, b) => rank(a) - rank(b))
        .map(v => ({ section, level: l, variant: v }));
    });
    const pool: MockQuestion[] = [];
    for (let k = 0; queues.some(q => q.length > k); k++) for (const q of queues) if (q[k]) pool.push(q[k]);
    return { section, pool };
  }).filter(p => p.pool.length);
  if (!pools.length) return [];
  const size = Math.min(n, pools.reduce((a, p) => a + p.pool.length, 0));
  const q = quotas(size, pools.map(p => p.section));
  let spare = 0;
  for (const p of pools) if (q[p.section] > p.pool.length) { spare += q[p.section] - p.pool.length; q[p.section] = p.pool.length; }
  for (const p of [...pools].sort((a, b) => sectionWeight(b.section) - sectionWeight(a.section))) {
    const room = Math.min(spare, p.pool.length - q[p.section]);
    q[p.section] += room;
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
      if (out.length >= q[p.section]) break;
      if (out.includes(m) || !ok(m)) continue;
      out.push(m); ideas.add(m.level.idea.id); answers.add(answerOf(m));
    }
    return out;
  });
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

export function mockResult(paper: MockQuestion[], picks: (string | null)[], minutes: number, now: Date): MockResult {
  const bySection: Record<string, [number, number]> = {};
  paper.forEach((m, i) => {
    const r = (bySection[m.section] ??= [0, 0]);
    r[1]++;
    if (picks[i] === m.variant.correct) r[0]++;
  });
  const right = Object.values(bySection).reduce((a, r) => a + r[0], 0);
  return { at: now.toISOString(), right, total: paper.length, minutes, bySection, ids: paper.map(m => m.variant.id) };
}

/** Learned ideas a check can draw on. */
export const mockIdeas = (s: GameState) => s.memories.filter(m => sectionOfIdea(m.ideaId) > 0).length;

/** Whether a check can be offered yet. */
export const mockOpen = (s: GameState) => mockIdeas(s) >= MOCK_MIN_IDEAS;

/** Keep a finished check on the save: the last ten are enough for the record. */
export function finishMock(s: GameState, r: MockResult): GameState {
  return { ...s, mocks: [...(s.mocks ?? []), r].slice(-10) };
}
