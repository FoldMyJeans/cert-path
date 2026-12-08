import { describe, expect, it } from 'vitest';
import { facts } from '../content/facts';
import { pageName } from '../ui/Level';

describe('source link names', () => {
  it('name every fact page by its own title, in plain words', () => {
    const names = [...new Set(facts.map(f => f.source).filter(Boolean))].map(u => [u, pageName(u!)] as const);
    for (const [u, n] of names) {
      expect(n, u).not.toMatch(/-/);
      expect(n.length, u).toBeGreaterThan(8);
      expect(n, u).not.toMatch(/^https?:/);
    }
  });
});
