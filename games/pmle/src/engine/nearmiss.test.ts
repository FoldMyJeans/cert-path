import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { levelsOf } from './course';

describe('idea near miss decoys', () => {
  for (const l of levelsOf(course)) {
    const { idea, nearMiss, id } = l.idea;
    it(`${l.id} (${id}) has a near miss that does not give itself away`, () => {
      expect(nearMiss.trim().length).toBeGreaterThan(0);
      expect(nearMiss).not.toBe(idea);
      expect(nearMiss).not.toContain('-');
      expect(nearMiss.length).toBeGreaterThanOrEqual(idea.length * 0.7);
      expect(nearMiss.length).toBeLessThanOrEqual(idea.length * 1.35);
    });
  }
});
