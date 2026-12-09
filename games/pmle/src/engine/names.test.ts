import { describe, expect, it } from 'vitest';
import { course } from '../content/course';

// A business is named in full ("Tycho Market") the first time a level brief mentions it,
// so a player who skipped a level still knows "Market" is the online shop, not the word.
const BUSINESS = /\b(Market|Freight|Play|Bank|Care)\b/g;

describe('business names in briefs', () => {
  for (const u of course.units) for (const l of u.levels) {
    it(l.id, () => {
      const seen = new Set<string>();
      const bad: string[] = [];
      const brief = l.brief ?? '';
      for (const m of brief.matchAll(BUSINESS)) {
        if (seen.has(m[1])) continue;
        seen.add(m[1]);
        if (!brief.slice(0, m.index).endsWith('Tycho ')) bad.push(m[1]);
      }
      expect(bad, brief).toEqual([]);
    });
  }
});
