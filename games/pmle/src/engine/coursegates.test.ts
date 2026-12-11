import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { allStrings, badCopy, hyphenated } from './gates';
import { playOrder } from './teachorder';

// The unit test files run contentGates on each unit module as written. The course the player gets is merged later
// (content/course.ts adds story, looks, reflections and the Done checks from checks.ts), so the copy gates run again
// here on the merged course, Done checks included.
describe('copy gates on the merged course', () => {
  it('no string the player can see has a dash or a retired product name outside a "was ..." note', () => {
    expect(allStrings(course.units).filter(badCopy)).toEqual([]);
  });

  it('a retired name passes only as the note itself, never because "was" appears somewhere', () => {
    expect(badCopy('Use Vertex AI, which was the easy path')).toBe(true);
    expect(badCopy('It was fast on Vertex AI')).toBe(true);
    expect(badCopy('Run it on Dataproc, formerly the plan')).toBe(true);
    expect(badCopy('Agent Platform (formerly Vertex AI)')).toBe(false);
    expect(badCopy('It used to be called Dataproc.')).toBe(false);
    expect(badCopy("Watch Google's video: What is Vertex AI? (it uses the old name, Vertex AI)")).toBe(false);
    expect(badCopy("Watch Google's video: Cloud Composer basics (it uses the old name, Vertex AI)")).toBe(true);
  });

  it('each unit names Agent Platform as "Agent Platform (formerly Vertex AI)" on the first screen that names it', () => {
    const first = new Map<string, { id: string; text: string }>();
    let unit = '';
    for (const s of playOrder(course)) {
      if (s.id.endsWith(' path diagram')) unit = s.id.split(' ')[0];
      const text = `${s.teach} ${s.use}`;
      if (!first.has(unit) && /Agent Platform/.test(text)) first.set(unit, { id: s.id, text });
    }
    expect([...first.keys()]).toEqual(course.units.map(u => u.id));
    const missing = [...first].filter(([, f]) => !/Agent Platform[\w ]*\(formerly Vertex AI[\w ]*\)/.test(f.text)).map(([u, f]) => `${u}: ${f.id}`);
    expect(missing).toEqual([]);
  });

  it('the Done exam checks and true or false statements write no hyphenated words', () => {
    const done = course.units.flatMap(u => u.levels.map(l => [l.id, allStrings([l.idea.check ?? [], l.idea.tf ?? []]).join(' ')] as const));
    expect(done.flatMap(([id, copy]) => hyphenated(copy).map(w => `${id}: ${w}`))).toEqual([]);
  });
});
