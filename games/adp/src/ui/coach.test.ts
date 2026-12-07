import { describe, expect, it, vi } from 'vitest';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const props = { id: 'x', facts: ['a fact'], situation: 'a case', picked: 'one', right: 'other' };

describe('coach controls', () => {
  it('render nothing while the coach is off', async () => {
    vi.resetModules();
    vi.doMock('../../../../shared/coach/config', () => ({
      coachConfig: { model: 'm', appCheck: { provider: 'v3', siteKey: '' }, dailyLimit: 60 },
      coachEnabled: false,
    }));
    const { WhyNot, CheckMine, CoachSettings } = await import('./Coach');
    expect(renderToStaticMarkup(h(WhyNot, props))).toBe('');
    expect(renderToStaticMarkup(h(CheckMine, { id: 'x', facts: [], task: 't', answer: 'a' }))).toBe('');
    expect(renderToStaticMarkup(h(CoachSettings))).toBe('');
    vi.doUnmock('../../../../shared/coach/config');
  });
  it('offer a labelled button and the consent switch once it is on', async () => {
    vi.resetModules();
    vi.doMock('../../../../shared/coach/config', () => ({
      coachConfig: { model: 'm', appCheck: { provider: 'v3', siteKey: 'k' }, dailyLimit: 60 },
      coachEnabled: true,
    }));
    const { WhyNot, CheckMine, CoachSettings } = await import('./Coach');
    expect(renderToStaticMarkup(h(WhyNot, props))).toContain('Why not that?');
    expect(renderToStaticMarkup(h(CheckMine, { id: 'x', facts: [], task: 't', answer: 'a' }))).toContain('Check mine with the coach');
    const set = renderToStaticMarkup(h(CoachSettings));
    expect(set).toContain('Coach, powered by Gemini');
    expect(set).toContain('role="switch"');
    expect(set).toContain('Google Gemini on its free plan');
    vi.doUnmock('../../../../shared/coach/config');
  });
});
