import type { Owner, Unit } from './types';
import type { LaunchMark, LaunchRecord } from './game';

/** One launch on the share grid: the first launch only, so the card cannot be polished by retrying. */
export interface GridRow {
  unit: number;
  title: string;
  played: boolean;
  /** One mark per check the launch scores, in check order: passed on the first launch or not. */
  marks: { owner: Owner; ok: boolean }[];
  /** The first launch was the par design. */
  par: boolean;
  passed: number;
  total: number;
}

/** A first launch as it was judged when played, read from the record: never rescored, so a rebalance cannot change it. */
export interface FirstLaunch { passed: number; total: number; checks: LaunchMark[]; par: boolean }

export const firstLaunch = (r: LaunchRecord): FirstLaunch | null =>
  r.first ? { passed: r.firstPassed, total: r.firstMarks.length || r.total, checks: r.firstMarks, par: r.firstPar } : null;

export function launchGrid(units: Unit[], rec: (unitId: string) => LaunchRecord): GridRow[] {
  return [...units].sort((a, b) => a.number - b.number).map(u => {
    const f = firstLaunch(rec(u.id));
    if (!f) return { unit: u.number, title: u.title, played: false, marks: [], par: false, passed: 0, total: 0 };
    return { unit: u.number, title: u.title, played: true, marks: f.checks, par: f.par, passed: f.passed, total: f.total };
  });
}

/** The headline count: first launches at par, out of launches played. */
export const parCount = (rows: GridRow[]) => `${rows.filter(r => r.par).length} of ${rows.filter(r => r.played).length} at par`;

/** The post that goes with the card: plain, a Wordle style grid, and the study game and fictional company named. */
export function gridPost(rows: GridRow[]): string {
  const played = rows.filter(r => r.played);
  const lines = played.map(r => `${r.marks.map(m => (m.ok ? '\u{1F7E9}' : '⬜')).join('')}${r.par ? ' par' : ''}`);
  return `I designed ${played.length} machine learning ${played.length === 1 ? 'system' : 'systems'} for a fictional company in Tycho, a study game. First launches: ${parCount(rows)}.\n\n${lines.join('\n')}\n\nGreen: a check passed on the first launch. Unofficial and not affiliated with Google.`;
}
