import { describe, expect, it } from 'vitest';
import { finishLevel, fresh, levelStep, saveLevelStep, type LevelProgress } from './game';
import { exportSave, importSave, parseSave } from './store';
import { allSorted, clueIsOptional, clueScore } from './clue';
import { closest } from './match';
import { course } from '../content/course';

const now = new Date(2026, 11, 8, 10);

describe('saving inside a level', () => {
  const step: LevelProgress = { levelId: 'lowcode-1', beat: 'clue', incident: false, ms: 90_000, attemptPick: 'classify', attemptCorrect: true, clue: { sorts: { a: 'decides' }, owners: {}, step: 'sort' } };

  it('keeps the step and the answers through the save, and reads them back for that level only', () => {
    const s = saveLevelStep(fresh(), step);
    const back = parseSave(JSON.stringify(s))!;
    expect(levelStep(back, 'lowcode-1')).toEqual(step);
    expect(levelStep(back, 'lowcode-2')).toBeNull();
    expect(levelStep(importSave(exportSave(s))!, 'lowcode-1')).toEqual(step);
  });

  it('keeps a committed incident pick, so it comes back answered and locked', () => {
    const p: LevelProgress = { ...step, beat: 'incident', incident: true, incidentPick: 'b', incidentConf: 'sure' };
    expect(levelStep(parseSave(JSON.stringify(saveLevelStep(fresh(), p)))!, 'lowcode-1')).toEqual(p);
    const half = parseSave(JSON.stringify(saveLevelStep(fresh(), { ...p, incidentConf: undefined })))!;
    expect(half.inLevel?.incidentPick).toBeUndefined();
  });

  it('loads an old save that has no level in progress', () => {
    const old = fresh() as Partial<ReturnType<typeof fresh>>;
    delete old.inLevel;
    const s = parseSave(JSON.stringify(old))!;
    expect(s).not.toBeNull();
    expect(levelStep(s, 'lowcode-1')).toBeNull();
  });

  it('drops a step in the wrong shape and keeps the rest of the save', () => {
    const bad = { ...fresh(), levelsDone: ['lowcode-1'], inLevel: { levelId: 'lowcode-2', beat: 'nowhere', ms: 5 } };
    const s = parseSave(JSON.stringify(bad))!;
    expect(s.levelsDone).toEqual(['lowcode-1']);
    expect(s.inLevel).toBeNull();
    const odd = { ...fresh(), inLevel: { levelId: 'lowcode-2', beat: 'done', ms: -4, said: 7, clue: { sorts: { a: 'maybe', b: 'detail' }, owners: { b: 'nobody' }, step: 'sort' } } };
    const t = parseSave(JSON.stringify(odd))!;
    expect(t.inLevel).toEqual({ levelId: 'lowcode-2', beat: 'done', incident: false, ms: 0, clue: { sorts: { b: 'detail' }, owners: {}, step: 'sort' } });
  });

  it('clears the step when that level is finished, and keeps another level\'s step', () => {
    const s = saveLevelStep(fresh(), step);
    expect(finishLevel(s, now, 'lowcode-1', 'x', true, 3, 4, 2).inLevel).toBeNull();
    expect(finishLevel(s, now, 'lowcode-2', 'y', true, 3, 4, 2).inLevel).toEqual(step);
  });
});

describe('Find the clue scoring', () => {
  const clue = course.units[0].levels[0].idea.clue;
  const right = Object.fromEntries(clue.phrases.map(p => [p.id, p.owner ? 'decides' : 'detail'] as const));
  const owners = Object.fromEntries(clue.phrases.filter(p => p.owner).map(p => [p.id, p.owner!]));

  it('scores one point a phrase, and takes nothing away', () => {
    expect(clueScore(clue, { sorts: right, owners: {} }, false)).toMatchObject({ right: clue.phrases.length, total: clue.phrases.length });
    const allDecide = Object.fromEntries(clue.phrases.map(p => [p.id, 'decides' as const]));
    const r = clueScore(clue, { sorts: allDecide, owners: {} }, false);
    expect(r.right).toBe(clue.phrases.filter(p => p.owner).length);
    expect(r.right).toBeGreaterThanOrEqual(0);
  });

  it('adds an owner point per deciding phrase only when owners are asked', () => {
    const n = clue.phrases.filter(p => p.owner).length;
    expect(clueScore(clue, { sorts: right, owners }, true)).toMatchObject({ right: clue.phrases.length + n, total: clue.phrases.length + n });
    expect(clueScore(clue, { sorts: right, owners: {} }, true).right).toBe(clue.phrases.length);
  });

  it('opens Check only when every phrase is sorted', () => {
    expect(allSorted(clue, {})).toBe(false);
    expect(allSorted(clue, right)).toBe(true);
  });
});

describe('closest to what the player wrote', () => {
  const lines = ['Classification predicts a yes or no for each order, from past orders where the answer is known.', 'A forecast predicts one number for each future week.', 'Grouping finds customers who look alike, with no answer to learn from.'];
  it('suggests a line that clearly shares the most words', () => {
    expect(closest('it says yes or no for each order from past orders', lines)).toBe(0);
  });
  it('suggests nothing when nothing clearly wins, or nothing was written', () => {
    expect(closest('', lines)).toBeNull();
    expect(closest('no idea', lines)).toBeNull();
    expect(closest('predicts', lines)).toBeNull();
  });
});

describe('the clue is optional after the first two levels of a unit', () => {
  it('is required for levels 1 and 2 and optional from level 3', () => {
    expect([0, 1, 2, 3, 4].map(clueIsOptional)).toEqual([false, false, true, true, true]);
  });

  it('a skipped clue (0 of 0) still completes the level, records it, and does not mark the idea weak', () => {
    const s = finishLevel(fresh(), now, 'x-3', 'idea-x', true, 0, 0, 2);
    expect(s.levelsDone).toContain('x-3');
    expect(s.memories.find(m => m.ideaId === 'idea-x')).toBeTruthy();
    const ev = s.events.find(e => e.kind === 'level.done');
    expect(ev?.data).toMatchObject({ levelId: 'x-3', clueRight: 0, clueTotal: 0 });
    const strong = finishLevel(fresh(), now, 'x-3', 'idea-x', true, 4, 4, 2).memories[0];
    expect(s.memories[0]).toEqual(strong);
  });
});
