import { describe, expect, it } from 'vitest';
import { facts } from '../content/facts';
import { pageName } from '../ui/Level';

describe('source link names', () => {
  it('name every fact page by product and topic, in plain words', () => {
    const names = [...new Set(facts.map(f => f.source).filter(Boolean))].map(u => [u, pageName(u!)] as const);
    for (const [u, n] of names) {
      expect(n, u).not.toMatch(/-/);
      expect(n, u).toMatch(/: \S/);
    }
  });
});
