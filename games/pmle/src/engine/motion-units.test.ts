import { describe, expect, it } from 'vitest';
import { train } from '../content/train';
import { serve } from '../content/serve';
import { monitor } from '../content/monitor';
import type { Attempt, Motion } from './types';

// Data in motion in the train, serve and monitor units: every story is a real table, and every motion only names
// columns and rows the story has, so DataMotion never draws an empty cell or a column that is not there.

const attempts = [train, serve, monitor].flatMap(u => u.levels.map(l => [l.id, l.idea.attempt] as [string, Attempt]));
const withStory = attempts.filter(([, a]) => a.story);

function problems(a: Attempt, m: Motion): string[] {
  const s = a.story!;
  const n = s.rows.length;
  const has = (c: string) => s.columns.includes(c);
  const out: string[] = [];
  const cols = m.kind === 'drop' || m.kind === 'transform' ? m.columns : [];
  const still = m.kind === 'split' || m.kind === 'weight' || m.kind === 'transform' ? m.still ?? [] : [];
  for (const c of [...cols, ...still, ...(m.kind === 'skew' ? m.diff : []), ...(m.kind === 'split' && m.column ? [m.column] : [])]) if (!has(c)) out.push(`no column ${c}`);
  if (m.kind === 'transform' && (m.to.length !== n || m.to.some(r => r.length !== m.columns.length))) out.push('to does not fit the rows');
  if (m.kind === 'weight' && m.rows.some(i => i < 0 || i >= n)) out.push('weight row out of range');
  if (m.kind === 'split' && (m.test < 1 || m.test >= n)) out.push('split test size');
  if (m.kind === 'skew' && m.live.length !== s.columns.length) out.push('live row length');
  if (/[-–—]/.test(m.note + m.term)) out.push('dash in note or term');
  if ((m.note.match(/\. /g) ?? []).length > 1) out.push('note longer than 2 sentences');
  return out;
}

describe('data in motion: train, serve, monitor', () => {
  it('covers at least 6 levels', () => {
    expect(withStory.map(([id]) => id).length).toBeGreaterThanOrEqual(6);
  });

  it('every story row fills every column', () => {
    const bad = withStory.flatMap(([id, a]) => a.story!.rows.filter(r => r.length !== a.story!.columns.length).map(() => id));
    expect(bad).toEqual([]);
  });

  it('every motion fits its story, and the right pick has one', () => {
    const bad: string[] = [];
    for (const [id, a] of attempts) {
      const moving = a.options.filter(o => o.motion);
      if (!a.story) { if (moving.length) bad.push(`${id}: motion with no story`); continue; }
      if (!a.options.find(o => o.id === a.correct)?.motion) bad.push(`${id}: right pick has no motion`);
      for (const o of moving) for (const p of problems(a, o.motion!)) bad.push(`${id}/${o.id}: ${p}`);
    }
    expect(bad).toEqual([]);
  });

  it('a wrong pick that keeps the problem says so with still', () => {
    const bad: string[] = [];
    for (const [id, a] of withStory) for (const o of a.options) {
      const m = o.motion;
      if (!m || o.id === a.correct || m.kind === 'skew' || m.kind === 'drop') continue;
      if (!/\bstill\b/.test(m.note)) bad.push(`${id}/${o.id}`);
    }
    expect(bad).toEqual([]);
  });
});
