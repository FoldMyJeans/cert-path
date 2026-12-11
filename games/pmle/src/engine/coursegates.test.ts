import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { allStrings, badCopy, hyphenated } from './gates';

// The unit test files run contentGates on each unit module as written. The course the player gets is merged later
// (content/course.ts adds story, looks, reflections and the Done checks from checks.ts), so the copy gates run again
// here on the merged course, Done checks included.
describe('copy gates on the merged course', () => {
  it('no string the player can see has a dash or a retired product name outside a "was ..." note', () => {
    expect(allStrings(course.units).filter(badCopy)).toEqual([]);
  });

  it('the Done exam checks and true or false statements write no hyphenated words', () => {
    const done = course.units.flatMap(u => u.levels.map(l => [l.id, allStrings([l.idea.check ?? [], l.idea.tf ?? []]).join(' ')] as const));
    expect(done.flatMap(([id, copy]) => hyphenated(copy).map(w => `${id}: ${w}`))).toEqual([]);
  });
});
