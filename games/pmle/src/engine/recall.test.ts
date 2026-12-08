import { describe, expect, it } from 'vitest';
import { learn, review } from './recall';

describe('a clock set back', () => {
  it('reviews without throwing when now is before the last review', () => {
    const m = learn('leakage', new Date('2026-12-20T10:00:00Z'), true);
    expect(() => review(m, new Date('2026-12-08T10:00:00Z'), true, 'sure', 'v1')).not.toThrow();
  });
});
