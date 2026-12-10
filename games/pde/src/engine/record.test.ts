import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { fresh, finishLevel, answerIncident, launch } from './game';
import { space } from './launch';
import { playerRecord, recordText } from './record';

describe('player record', () => {
  it('counts first runs by exam section, ignores replays, and reads launches and recall from the log', () => {
    const t = new Date('2026-12-01T10:00:00');
    let s = { ...fresh(), onboarded: true };
    s = finishLevel(s, t, 'ingest-1', 'fanout', true, 2, 2, 5);
    s = finishLevel(s, t, 'ingest-2', 'least-access', false, 1, 2, 6);
    s = finishLevel(s, t, 'ingest-1', 'fanout', false, 0, 2, 3); // a replay: does not count
    s = answerIncident(s, new Date('2026-12-03T10:00:00'), 'fanout', 'fanout-freight', true, 'sure');
    const ingest = course.units[0];
    const par = space(ingest.launch).best.find(d => d.v.bill === space(ingest.launch).par)!.p;
    s = launch(s, ingest, t, par).state;
    const r = playerRecord(s, course);
    const sec2 = r.sections[1]; // fanout teaches 2.1 first
    expect(sec2.tries).toBe(1);
    expect(sec2.firstRight).toBe(1);
    expect(sec2.recalls).toBe(1);
    const sec1 = r.sections[0]; // least access teaches 1.1
    expect(sec1.tries).toBe(1);
    expect(sec1.firstRight).toBe(0);
    expect(sec1.clueRight).toBe(1);
    const l = r.launches.find(x => x.unitId === 'ingest')!;
    expect(l.firstPassed).toBe(4);
    expect(l.par).toBe(true);
    expect(r.recallRight).toBe(1);
    const text = recordText(r, course);
    expect(text).toMatch(/Unofficial, not affiliated with Google/);
    expect(text).toMatch(/does not test running Google Cloud by hand/);
    expect(text).not.toMatch(/[\u2013\u2014]/);
  });
});

describe('record recall', () => {
  it('counts recall only on a later day than the idea was met', () => {
    const t = new Date('2026-12-01T10:00:00');
    let s = { ...fresh(), onboarded: true };
    s = finishLevel(s, t, 'ingest-1', 'fanout', true, 2, 2, 5);
    s = answerIncident(s, new Date('2026-12-01T18:00:00'), 'fanout', 'fanout-freight', true, 'sure');
    expect(playerRecord(s, course).recalls).toBe(0);
    s = answerIncident(s, new Date('2026-12-04T10:00:00'), 'fanout', 'fanout-freight', false, 'sure');
    const r = playerRecord(s, course);
    expect([r.recalls, r.recallRight]).toEqual([1, 0]);
  });
});
