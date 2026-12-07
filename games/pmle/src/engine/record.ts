// The player's record by exam section, built only from what this browser saved: levels, the play log and
// the recall model. It says what the player did here; it is not a predicted exam score.
import type { Course } from './types';
import { unitOpen, type GameState } from './game';
import { strength } from './recall';
import { guide } from '../content/coverage';

/** The units in exam order. Each one follows the guide section at the same place. record.test.ts pins this to the course. */
export const SECTION_UNITS = ['lowcode', 'data', 'train', 'serve', 'pipeline', 'monitor'];

/** The six sections of the June 2026 exam guide, one per unit, read from the guide itself. Weights are as published (they sum to 101). */
export const SECTIONS: Record<string, { name: string; weight: number }> = Object.fromEntries(
  SECTION_UNITS.map((id, i) => [id, { name: guide[i].section.replace(/^\d+\.\s*/, ''), weight: guide[i].weight }]),
);

export type SectionStatus = 'not started' | 'learning' | 'holding';

export interface SectionRecord {
  unitId: string;
  unit: string;
  section: string;
  weight: number;
  levelsDone: number;
  levelsTotal: number;
  /** Try it right on the first run, of the levels done. */
  firstRight: number;
  /** Incidents answered on this section's ideas, and how many held. */
  incidents: number;
  incidentsRight: number;
  /** Mean chance of recalling this section's ideas now, 0 to 1. Null before any is learned. */
  recall: number | null;
  /** Right and asked on this section across every practice check so far. */
  checkRight: number;
  checkAsked: number;
  launchPassed: boolean;
  launchTried: boolean;
  /** The unit can be played now: every earlier launch has been tried. */
  open: boolean;
  status: SectionStatus;
}

/** What it takes to call a section holding: every level, its launch, steady incidents and strong recall. */
export const HOLDING = { incidentShare: 0.8, recall: 0.85 };

export function sectionRecords(s: GameState, course: Course, now: Date): SectionRecord[] {
  return course.units.map(u => {
    const ids = new Set(u.levels.map(l => l.id));
    const ideas = new Set(u.levels.map(l => l.idea.id));
    const done = u.levels.filter(l => s.levelsDone.includes(l.id)).length;
    const levelEvents = s.events.filter(e => e.kind === 'level.done' && ids.has(String(e.data?.levelId)));
    const firstRight = new Set(levelEvents.filter(e => e.data?.attemptCorrect).map(e => String(e.data?.levelId))).size;
    const inc = s.events.filter(e => e.kind === 'incident' && ideas.has(String(e.data?.ideaId)));
    const mems = s.memories.filter(m => ideas.has(m.ideaId));
    const recall = mems.length ? mems.reduce((n, m) => n + strength(m, now), 0) / mems.length : null;
    const r = s.launches[u.id];
    const launchPassed = !!r?.cleared;
    const incidentsRight = inc.filter(e => e.data?.correct).length;
    const holding = done === u.levels.length && launchPassed && inc.length >= u.levels.length
      && incidentsRight / inc.length >= HOLDING.incidentShare && (recall ?? 0) >= HOLDING.recall;
    const sec = SECTIONS[u.id] ?? { name: u.title, weight: 0 };
    const [checkRight, checkAsked] = (s.mocks ?? []).reduce(([a, b], m) => [a + (m.bySection[u.id]?.[0] ?? 0), b + (m.bySection[u.id]?.[1] ?? 0)], [0, 0]);
    return {
      unitId: u.id, unit: u.title, section: sec.name, weight: sec.weight,
      levelsDone: done, levelsTotal: u.levels.length, firstRight,
      incidents: inc.length, incidentsRight, recall, checkRight, checkAsked,
      launchPassed, launchTried: (r?.tries ?? 0) > 0, open: unitOpen(s, course, u.id),
      status: holding ? 'holding' : done || inc.length ? 'learning' : 'not started',
    };
  });
}

/** The section most worth the next hour: the heaviest one not holding that can be played now, by share of the exam. */
export function nextFocus(rs: SectionRecord[]): SectionRecord | null {
  return [...rs].filter(r => r.status !== 'holding').sort((a, b) => Number(b.open) - Number(a.open) || b.weight - a.weight)[0] ?? null;
}

/** Plain text for copying into a message or a plan. */
export function recordText(rs: SectionRecord[], now: Date, mock?: { right: number; total: number; minutes: number }): string {
  const lines = rs.map(r => `${r.section} (${r.weight}% of the exam): ${r.status}. Levels ${r.levelsDone} of ${r.levelsTotal}, `
    + `first run right ${r.firstRight}, incidents held ${r.incidentsRight} of ${r.incidents}, `
    + `recall now ${r.recall === null ? 'none yet' : `${Math.round(r.recall * 100)}%`}, `
    + `practice checks ${r.checkAsked ? `${r.checkRight} of ${r.checkAsked}` : 'none yet'}, launch ${r.launchPassed ? 'passed' : r.launchTried ? 'not passed yet' : 'not tried'}.`);
  const check = mock ? [`Last practice check: ${mock.right} of ${mock.total} right in ${mock.minutes} minutes.`] : [];
  return [`Tycho ML Engineer record, ${now.toDateString()}`, ...lines, ...check, 'Practice in a game, counted in one browser. Not an exam score.'].join('\n');
}
