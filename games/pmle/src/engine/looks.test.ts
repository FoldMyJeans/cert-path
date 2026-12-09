import { describe, expect, it } from 'vitest';
import { course } from '../content/course';

// Every level pictures its tools before the ask, and its match step offers 2 tempting wrong versions of its idea.
const levels = course.units.flatMap(u => u.levels);
const words = (s: string) => s.trim().split(/\s+/).length;
const LINK_HOSTS = ['www.youtube.com', 'cloud.google.com', 'developers.google.com'];

describe('Picture it and tempting wrong versions', () => {
  it('every level has 2 to 5 pictures', () => {
    const bad = levels.filter(l => { const n = l.idea.attempt.look?.length ?? 0; return n < 2 || n > 5; }).map(l => l.id);
    expect(bad).toEqual([]);
  });

  it('pictures are short and dash free, with links only to Google', () => {
    const bad: string[] = [];
    for (const l of levels) for (const k of l.idea.attempt.look ?? []) {
      const text = [k.name, k.gives.text, k.gets.text, k.like].join(' ');
      if (/[–—]| - /.test(text)) bad.push(`${l.id} ${k.name}: dash`);
      if (words(k.like) > 25) bad.push(`${l.id} ${k.name}: like is long`);
      if (k.link && !LINK_HOSTS.includes(new URL(k.link.url).host)) bad.push(`${l.id} ${k.name}: link host`);
      if (k.link && !k.link.url.startsWith('https://')) bad.push(`${l.id} ${k.name}: not https`);
    }
    expect(bad).toEqual([]);
  });

  it('every level has 2 wrong versions, each with a reason, and none much shorter than the idea', () => {
    const bad: string[] = [];
    for (const l of levels) {
      const f = l.idea.foils ?? [];
      if (f.length !== 2) { bad.push(`${l.id}: ${f.length} foils`); continue; }
      for (const x of f) {
        if (!x.why.trim()) bad.push(`${l.id}: no why`);
        if (/[–—]| - /.test(x.text + x.why)) bad.push(`${l.id}: dash`);
        if (words(x.text) < words(l.idea.idea) * 0.5) bad.push(`${l.id}: foil is under half the idea's length`);
      }
    }
    expect(bad).toEqual([]);
  });
});
