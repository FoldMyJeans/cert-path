import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { guide } from '../content/coverage';
import { fresh, finishLevel, answerIncident, noLaunch } from './game';
import { nextFocus, recordText, SECTION_UNITS, SECTIONS, sectionRecords } from './record';

const now = new Date('2026-12-07T10:00:00');

describe('record by exam section', () => {
  it('follows the exam guide: one section per unit, in unit order, with the guide\'s weights', () => {
    expect(SECTION_UNITS).toEqual(course.units.map(u => u.id));
    expect(course.units.map(u => SECTIONS[u.id].weight)).toEqual(guide.map(g => g.weight));
    expect(course.units.map(u => SECTIONS[u.id].weight)).toEqual([13, 16, 21, 20, 18, 13]);
    expect(course.units.map(u => u.number)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(SECTIONS.lowcode.name).toBe('Low code AI');
  });
  it('starts with every section not started, and points at the heaviest one open now', () => {
    const rs = sectionRecords(fresh(), course, now);
    expect(rs.map(r => r.unitId)).toEqual(course.units.map(u => u.id));
    expect(rs.every(r => r.status === 'not started' && r.recall === null)).toBe(true);
    // Scaling prototypes weighs most, but it is locked: the next hour goes where the player can play.
    expect(nextFocus(rs)?.unitId).toBe('lowcode');
    expect(nextFocus(rs.map(r => ({ ...r, open: true })))?.unitId).toBe('train');
    const tried = { ...fresh(), launches: { lowcode: { ...noLaunch(), tries: 1 } } };
    expect(nextFocus(sectionRecords(tried, course, now))?.unitId).toBe('data');
  });
  it('counts a level, its first run and its incidents in its own section only', () => {
    const l = course.units[0].levels[0];
    let s = finishLevel(fresh(), now, l.id, l.idea.id, true, 3, 3, 6);
    s = answerIncident(s, new Date('2026-12-09T10:00:00'), l.idea.id, l.idea.incidents[0].id, true, 'sure');
    const [lowcode, data] = sectionRecords(s, course, new Date('2026-12-09T11:00:00'));
    expect(lowcode).toMatchObject({ levelsDone: 1, firstRight: 1, incidents: 1, incidentsRight: 1, status: 'learning', launchPassed: false });
    expect(lowcode.recall).toBeGreaterThan(0.5);
    expect(data.status).toBe('not started');
  });
  it('says plainly it is not an exam score, with no dashes', () => {
    const text = recordText(sectionRecords(fresh(), course, now), now, { right: 9, total: 15, minutes: 24 });
    expect(text).toContain('Not an exam score.');
    expect(text).not.toMatch(/[–—]| - /);
  });
});
