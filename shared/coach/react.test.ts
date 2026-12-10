import { describe, expect, it } from 'vitest';
import { settle } from './react';

describe('settle', () => {
  it('turns a thrown request into a failed result, so the UI never stays on loading', async () => {
    const r = await settle<string>(() => Promise.reject(new Error('boom')));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toBe('error');
  });
  it('passes a normal result through', async () => {
    const r = await settle<string>(async () => ({ ok: true, value: 'x', cached: false }));
    expect(r).toEqual({ ok: true, value: 'x', cached: false });
  });
});
