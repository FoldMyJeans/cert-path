import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { course } from '../content/course';
import { fresh, rec } from './game';
import { withChange } from './launch';
import { LaunchScreen } from '../ui/Launch';

// Round 3, note 3: free fit check emails made the player think a 10% threshold now wins. The cost went, but Mirae's
// 30 in 100 rule did not. A change order that takes a cost out of the loss says in one line which check still binds.

const removing = course.units.flatMap(u => (u.changes ?? []).filter(c => c.lossWhat).map(c => ({ u, c })));

describe('a change order that removes a cost names the check that still binds', () => {
  it('every change order that takes a cost out of the loss has its line', () => {
    expect(removing.length).toBeGreaterThan(0);
    expect(removing.filter(({ c }) => !c.still).map(({ u, c }) => `${u.id}/${c.id}`)).toEqual([]);
  });

  it('the line is true: under the change, the design that drops the costly part still fails that check', () => {
    // The part each cost paid for, dropped: a 10% threshold once emails are free, no checks once exports are clean.
    const dropped: Record<string, { picks: Record<string, string>; fails: 'quality' }> = {
      'lowcode/email': { picks: { model: 'logreg', feat: 'transform', cut: 'low', score: 'quarter' }, fails: 'quality' },
      'pipeline/contract': { picks: { orch: 'kfp', data: 'mature', gate: 'none', trigger: 'drift', ship: 'cloudbuild' }, fails: 'quality' },
    };
    expect(Object.keys(dropped).sort()).toEqual(removing.map(({ u, c }) => `${u.id}/${c.id}`).sort());
    for (const { u, c } of removing) {
      const d = dropped[`${u.id}/${c.id}`];
      const v = withChange(u.launch, c).judge(d.picks);
      expect(v.marks.job?.ok, `${u.id}/${c.id}`).toBe(true);
      expect(v.marks[d.fails]?.ok, `${u.id}/${c.id}`).toBe(false);
    }
  });

  it('the U1 email order says free emails do not lift the 30 in 100 rule, on the card', () => {
    const u = course.units.find(x => x.id === 'lowcode')!;
    const email = u.changes!.find(c => c.id === 'email')!;
    expect(email.still).toBe('Free emails remove the cost, not Mirae\'s 30 in 100 rule.');
    const html = renderToStaticMarkup(createElement(LaunchScreen, {
      unit: u, change: email, record: rec(fresh(), 'lowcode'), onLaunch: () => { throw new Error('not launched'); }, onLeave: () => {}, seat: null,
    }));
    expect(html).toContain('Free emails remove the cost, not Mirae&#x27;s 30 in 100 rule.');
  });
});
