import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { fresh, finishLevel, answerIncident } from './game';
import { nextFocus, sectionRecords } from './record';

const now = new Date('2026-12-07T10:00:00');

describe('record by exam section', () => {
  it('has one section per unit, weights summing to 100, all not started for a new player', () => {
    const rs = sectionRecords(fresh(), course, now);
    expect(rs.map(r => r.unitId)).toEqual(course.units.map(u => u.id));
    expect(rs.reduce((n, r) => n + r.weight, 0)).toBe(100);
    expect(rs.every(r => r.status === 'not started' && r.recall === null)).toBe(true);
    expect(nextFocus(rs)?.unitId).toBe('intake');
  });
  it('counts a level, its first run and its incidents in its own section only', () => {
    const l = course.units[0].levels[0];
    let s = finishLevel(fresh(), now, l.id, l.idea.id, true, 3, 3, 6, []);
    s = answerIncident(s, new Date('2026-12-09T10:00:00'), l.idea.id, l.idea.incidents[0].id, true, 'sure', false);
    const [intake, board] = sectionRecords(s, course, new Date('2026-12-09T11:00:00'));
    expect(intake).toMatchObject({ levelsDone: 1, firstRight: 1, incidents: 1, incidentsRight: 1, status: 'learning', launchPassed: false });
    expect(intake.recall).toBeGreaterThan(0.5);
    expect(board.status).toBe('not started');
  });
});
