import { describe, expect, it } from 'vitest';
import { course } from '../../content/course';
import { orderPick, startOrder, stableShuffle } from './Order';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Sort, sortPick } from './Sort';

const MINE = ['lowcode', 'data', 'pipeline'];
const levels = course.units.filter(u => MINE.includes(u.id)).flatMap(u => u.levels.map(l => ({ unit: u.id, l })));
const input = (l: (typeof levels)[number]['l']) => l.idea.attempt.play?.kind ?? 'abc';

describe('order input', () => {
  it('starts shuffled the same way for the same key, and never already solved', () => {
    const ids = ['a', 'b', 'c', 'd'];
    expect(stableShuffle(ids, 'k1')).toEqual(stableShuffle(ids, 'k1'));
    for (let i = 0; i < 200; i++) expect(startOrder(ids, ids, `key-${i}`).join()).not.toBe(ids.join());
    expect(startOrder(['a', 'b'], ['a', 'b'], 'x')).toEqual(['b', 'a']);
  });
  it('lands on correct only for the exact order', () => {
    expect(orderPick(['a', 'b', 'c'], ['a', 'b', 'c'], 'ok', 'no')).toBe('ok');
    expect(orderPick(['b', 'a', 'c'], ['a', 'b', 'c'], 'ok', 'no')).toBe('no');
  });
});

describe('sort input', () => {
  const items = [{ id: 'x', bucket: 'A' }, { id: 'y', bucket: 'B' }];
  it('picks nothing until every card has a bucket, then correct or wrong', () => {
    expect(sortPick(items, ['A', 'B'], { x: 0, y: null }, 'ok', 'no')).toBeNull();
    expect(sortPick(items, ['A', 'B'], { x: 0, y: 1 }, 'ok', 'no')).toBe('ok');
    expect(sortPick(items, ['A', 'B'], { x: 1, y: 1 }, 'ok', 'no')).toBe('no');
  });
  it('puts one button per box on every card, so one tap places it', () => {
    const play = { kind: 'sort' as const, prompt: 'Sort.', buckets: ['Has it', 'Does not'], items: [{ id: 'x', text: 'Card one', bucket: 'Has it' }, { id: 'y', text: 'Card two', bucket: 'Does not' }], wrong: 'w' };
    const html = renderToStaticMarkup(createElement(Sort, { play, qkey: 'k', options: [], pick: null, setPick: () => {}, correct: 'c' }));
    expect((html.match(/data-sort-put=/g) ?? []).length).toBe(4);
    expect(html).toContain('data-sort-put="x:1"');
    expect(html).not.toContain('Press to move it to');
  });
});

describe('order and sort content', () => {
  for (const { l } of levels) {
    const a = l.idea.attempt, p = a.play;
    if (!p || (p.kind !== 'order' && p.kind !== 'sort')) continue;
    it(`${l.id}: the wrong option is the runner up, and every card or block fits`, () => {
      const ids = a.options.map(o => o.id);
      expect(ids).toContain(a.correct);
      expect(p.wrong).toBe(a.runnerUp);
      expect(p.wrong).not.toBe(a.correct);
      if (p.kind === 'order') expect([...p.answer].sort()).toEqual(p.blocks.map(b => b.id).sort());
      else {
        for (const i of p.items) expect(p.buckets).toContain(i.bucket);
        expect(new Set(p.items.map(i => i.id)).size).toBe(p.items.length);
      }
    });
  }
});

describe('rhythm in lowcode, data and pipeline', () => {
  for (const u of MINE) {
    const ls = levels.filter(x => x.unit === u).map(x => x.l);
    it(`${u}: at least 3 levels use a play, and no 2 levels in a row share an input`, () => {
      expect(ls.filter(l => l.idea.attempt.play).length).toBeGreaterThanOrEqual(3);
      for (let i = 1; i < ls.length; i++) expect(`${ls[i].id} ${input(ls[i])}`).not.toBe(`${ls[i].id} ${input(ls[i - 1])}`);
    });
    it(`${u}: about 1 level in 3 skips a step, never 2 in a row`, () => {
      const skips = ls.map(l => (l.skip ?? []).length > 0);
      expect(skips.filter(Boolean).length).toBe(Math.round(ls.length / 3));
      for (let i = 1; i < skips.length; i++) expect(skips[i] && skips[i - 1]).toBe(false);
    });
  }
});
