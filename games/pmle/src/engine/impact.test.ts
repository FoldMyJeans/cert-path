import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { course } from '../content/course';
import { enumerate, impact, space, withChange } from './launch';
import { ImpactCard } from '../ui/Launch';

// Round 3, note 7: the result showed only the $110 bill beside a $402,000 loss, so the model looked pointless.
// Every launch result shows the business impact, computed from the brief's own figures, never typed by hand.

const unit = (id: string) => course.units.find(u => u.id === id)!;

describe('business impact on a launch result', () => {
  it('every launch whose judge prices a loss knows the loss before it', () => {
    const priced = course.units.filter(u => enumerate(u.launch).some(d => (d.v.loss ?? 0) > 0));
    expect(priced.length).toBeGreaterThan(0);
    expect(priced.filter(u => !u.launch.baseline).map(u => u.id)).toEqual([]);
  });

  it('adds up: saved is the loss before less the loss with the model, and net is saved less the bill', () => {
    for (const u of course.units) for (const s of [u.launch, ...(u.changes ?? []).map(c => withChange(u.launch, c))]) {
      for (const d of enumerate(s)) {
        const m = impact(s, d.v);
        if (!s.baseline) { expect(m).toBeNull(); continue; }
        expect(m!.withModel).toBe(d.v.loss ?? 0);
        expect(m!.saved).toBe(m!.none - m!.withModel);
        expect(m!.bill).toBe(d.v.bill);
        expect(m!.net).toBe(m!.saved - m!.bill);
      }
    }
  });

  it('par pays for itself on every launch that prices a loss, change orders included', () => {
    for (const u of course.units) for (const s of [u.launch, ...(u.changes ?? []).map(c => withChange(u.launch, c))]) {
      if (!s.baseline) continue;
      const par = space(s).parDesign!;
      expect(impact(s, par.v)!.net, u.id).toBeGreaterThan(0);
    }
  });

  it('U1 starts from the brief: 40,000 orders a day, 4 in 100 returned, $11 each, over 30 days', () => {
    const u = unit('lowcode');
    expect(u.launch.baseline!.loss).toBe((40000 * 4) / 100 * 30 * 11);
    // With free emails, a design catching 72 in 100 loses about $402,500, as the playtest worked out.
    const email = withChange(u.launch, u.changes!.find(c => c.id === 'email')!);
    const v = email.judge({ model: 'logreg', feat: 'transform', cut: 'curve', score: 'quarter' });
    const m = impact(email, v)!;
    expect(m.none).toBe(528000);
    expect(Math.abs(m.withModel - 402500)).toBeLessThan(100);
    expect(Math.abs(m.saved - 125500)).toBeLessThan(100);
    expect(m.bill).toBe(110);
  });

  it('shows each line, and what it leaves out', () => {
    const u = unit('lowcode');
    const v = u.launch.judge({ model: 'trees', feat: 'transform', cut: 'curve', score: 'quarter' });
    const html = renderToStaticMarkup(createElement(ImpactCard, { spec: u.launch, v }));
    for (const t of ['$528,000', 'Lost with your model', 'Saved by your model', 'Cloud bill', 'Net gain', 'Not counted: the team that builds and runs it.']) expect(html).toContain(t);
    const plain = renderToStaticMarkup(createElement(ImpactCard, { spec: unit('train').launch, v: unit('train').launch.judge({}) }));
    expect(plain).toContain('Not counted: the team that builds and runs it.');
  });
});
