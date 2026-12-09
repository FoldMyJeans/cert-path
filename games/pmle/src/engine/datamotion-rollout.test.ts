import { describe, expect, it } from 'vitest';
import { lowcode } from '../content/lowcode';
import { data } from '../content/data';
import { pipeline } from '../content/pipeline';

// Data in motion in units 1, 2 and 5: every motion must fit the rows it animates.
const units = [lowcode, data, pipeline];
const tries = units.flatMap(u => u.levels.map(l => [l.id, l.idea.attempt] as const));

describe('data in motion, lowcode, data and pipeline', () => {
  it('reaches the data shaped levels', () => {
    const withStory = tries.filter(([, a]) => a.story).map(([id]) => id);
    expect(withStory).toEqual(expect.arrayContaining(['lowcode-2', 'lowcode-3', 'data-1', 'data-2', 'data-4', 'pipeline-4']));
  });

  it('a motion only appears with a story, and names real columns and rows', () => {
    const bad: string[] = [];
    for (const [id, a] of tries) for (const o of a.options) {
      const m = o.motion; if (!m) continue;
      const s = a.story; if (!s) { bad.push(`${id}/${o.id}: motion with no story`); continue; }
      const cols = new Set(s.columns);
      const named = [...(m.kind === 'drop' || m.kind === 'transform' ? m.columns : []), ...(m.kind === 'split' && m.column ? [m.column] : []),
        ...(m.kind === 'skew' ? m.diff : []), ...('still' in m ? m.still ?? [] : [])];
      for (const c of named) if (!cols.has(c)) bad.push(`${id}/${o.id}: no column ${c}`);
      if (m.kind === 'weight') for (const r of m.rows) if (r < 0 || r >= s.rows.length) bad.push(`${id}/${o.id}: no row ${r}`);
      if (m.kind === 'split' && (m.test < 1 || m.test >= s.rows.length)) bad.push(`${id}/${o.id}: test ${m.test}`);
      if (m.kind === 'transform' && (m.to.length !== s.rows.length || m.to.some(r => r.length !== m.columns.length))) bad.push(`${id}/${o.id}: to shape`);
      if (m.kind === 'skew' && m.live.length !== s.columns.length) bad.push(`${id}/${o.id}: live row length`);
      if (s.rows.some(r => r.length !== s.columns.length)) bad.push(`${id}: story row length`);
      if (s.rows.length < 3 || s.rows.length > 5) bad.push(`${id}: ${s.rows.length} story rows`);
    }
    expect(bad).toEqual([]);
  });

  it('every note is 1 sentence, says still when the pick is wrong, and keeps the house style', () => {
    const bad: string[] = [];
    for (const [id, a] of tries) for (const o of a.options) {
      const m = o.motion; if (!m) continue;
      const words = `${m.term} ${m.note}`.replace(/\b[A-Z]{1,3}-[\w]+\b/g, '').replace(/-\d/g, '');
      if (/[-–—]/.test(words)) bad.push(`${id}/${o.id}: dash or hyphen`);
      if (id !== 'data-1' && (m.note.match(/[.!?](\s|$)/g) ?? []).length !== 1) bad.push(`${id}/${o.id}: not 1 sentence`);
      if (o.id !== a.correct && !/\bstill\b/.test(m.note)) bad.push(`${id}/${o.id}: wrong pick note lacks still`);
      if (/\b(one|two|three|four|five|six|seven|eight|nine|ten)\b/i.test(m.note.replace(/\bone (hot|copy|feature)\b/gi, ''))) bad.push(`${id}/${o.id}: count in words`);
    }
    expect(bad).toEqual([]);
  });
});
