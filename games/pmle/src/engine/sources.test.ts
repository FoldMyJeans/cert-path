import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { facts } from '../content/facts';
import { lookLinks } from '../content/look-links';
import { hostOwner, pageName, sourceLinks, VISIBLE_LINKS } from './sources';
import { levelsOf } from './course';

const levels = levelsOf(course);

describe('Sources on the Done screen', () => {
  it('shows at most two links outside the disclosure, each with a reason to click', () => {
    expect(VISIBLE_LINKS).toBeLessThanOrEqual(2);
    for (const l of levels) {
      const links = sourceLinks(l);
      for (const x of links.slice(0, VISIBLE_LINKS)) expect(x.why.length, `${l.id} ${x.url}`).toBeGreaterThan(20);
      expect(links.length, l.id).toBeLessThanOrEqual(new Set(l.idea.facts).size);
    }
  });

  it('links only pages that back this level\'s own facts, and only the concepts it teaches', () => {
    for (const l of levels) {
      const own = new Set(l.idea.facts.map(id => facts.find(f => f.id === id)?.source));
      for (const x of sourceLinks(l)) expect(own.has(x.url), `${l.id} ${x.url}`).toBe(true);
    }
    // lowcode-5 picks and tunes a model: the RAG, vector search, function calling and agent runtime pages it cites are left out.
    const lc5 = sourceLinks(levels.find(l => l.id === 'lowcode-5')!).map(x => x.url).join(' ');
    expect(lc5).not.toMatch(/rag-engine|vector-search|function-calling|build\/runtime/);
  });

  it('labels every link by its own host: never "Google" on another site, never a bare "docs overview"', () => {
    for (const l of levels) {
      for (const x of sourceLinks(l)) {
        const owner = hostOwner(x.url);
        if (owner !== 'google') {
          expect(x.label, x.url).not.toMatch(/google/i);
          expect(x.site, x.url).toBe(owner);
        }
        expect(x.label, x.url).not.toMatch(/docs overview/i);
        expect(x.label, x.url).not.toMatch(/-/);
      }
    }
    expect(pageName('https://kubeflow.org/docs/components/pipelines/user-guides/core-functions/control-flow/')).toMatch(/^Kubeflow/);
    expect(pageName('https://docs.cloud.google.com/secret-manager/docs/overview')).toBe('Secret Manager overview');
    // Without a stored title, a generic last segment still reads as its product.
    expect(pageName('https://docs.cloud.google.com/secret-manager/docs/overview?x=1')).not.toMatch(/docs overview/i);
    expect(pageName('https://docs.cloud.google.com/secret-manager/docs/other-thing')).toBe('Secret Manager: other thing');
  });
});

describe('look links', () => {
  it('say "Google" only on Google pages and Google videos', () => {
    for (const [name, k] of Object.entries(lookLinks)) {
      const h = new URL(k.url).hostname.replace(/^www\./, '');
      const google = /(^|\.)google\.com$/.test(h) || h === 'youtube.com';
      if (/google/i.test(k.label)) expect(google, name).toBe(true);
      if (/^Watch/.test(k.label)) expect(h, name).toBe('youtube.com');
    }
  });
});
