import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { EVENTS, TEAMS, TEAM_INTRO, teamsIn } from '../content/story';
import { bridge, incidentTeam, openingIntros, practiceIntros } from '../ui/continuity';
import type { Level, Team } from './types';

// One story per level: the brief, the Try it and the clue all tell the scene's story, about the scene's business.
// Review incidents keep their own business, and say why they cut in, in one line.

const levels = course.units.flatMap(u => u.levels);
const words = (t: string) => t.trim().split(/\s+/).length;
const DASH = /[‒-―]| - /;
const clueShown = (l: Level) => !l.skip?.includes('clue');
/** The brief without its recap: a sentence that starts "Last time" or "Last unit" names what the player played before. */
const briefNow = (l: Level) => (l.brief ?? '').split(/(?<=[.?!])\s+/).filter(s => !/^Last\b/.test(s)).join(' ');
const fields = (l: Level): [string, string][] => [
  ['brief', briefNow(l)],
  ['setup', l.idea.attempt.setup],
  ['ask', l.idea.attempt.ask],
  ...(clueShown(l) ? [['clue', `${l.idea.clue.question ?? ''} ${l.idea.clue.scenario}`] as [string, string]] : []),
];
const names = (l: Level, text: string) => {
  const t = text.toLowerCase();
  return t.includes(l.scene!.team.toLowerCase()) || l.scene!.words.some(w => t.includes(w.toLowerCase()));
};

describe('one story per level', () => {
  it('every level has a scene', () => {
    for (const l of levels) expect(l.scene, l.id).toBeTruthy();
  });

  it('the brief, the Try it and the clue name no business but the scene\'s', () => {
    for (const l of levels) for (const [where, text] of fields(l)) {
      const other = teamsIn(text).filter(t => t !== l.scene!.team);
      expect(other, `${l.id} ${where}: ${text}`).toEqual([]);
    }
  });

  it('the brief, the setup and the clue each name the scene\'s business or its model', () => {
    for (const l of levels) for (const [where, text] of fields(l)) {
      if (where === 'ask') continue;
      expect(names(l, where === 'brief' ? l.brief ?? '' : text), `${l.id} ${where} does not name ${l.scene!.model}: ${text}`).toBe(true);
    }
  });

  it('a clue names only model versions the level itself named', () => {
    for (const l of levels) {
      if (!clueShown(l)) continue;
      const known = `${l.hook} ${l.brief ?? ''} ${l.idea.attempt.setup}`;
      for (const v of l.idea.clue.scenario.match(/\bv\d+\b/g) ?? []) expect(known, `${l.id} clue names ${v}`).toMatch(new RegExp(`\\b${v}\\b`));
    }
  });
});

describe('review incidents inside a level', () => {
  // Any incident from an earlier level can come up in a later one: check every pair.
  const pairs = course.units.flatMap(u => u.levels).flatMap((l, i, all) => (l.skip?.includes('incident') ? [] : all.slice(0, i).flatMap(from => from.idea.incidents.map(v => ({ l, from, v })))));

  it('every one gets a one line bridge that names today\'s model, why it is here, and where it happens', () => {
    expect(pairs.length).toBeGreaterThan(1000);
    for (const { l, from, v } of pairs) {
      const b = bridge(l, v, from);
      expect(b, `${l.id} / ${v.id}`).toContain(l.scene!.model);
      expect(b).toContain(from.title);
      expect(b).toContain(incidentTeam(v, from));
      expect(b).not.toMatch(DASH);
      expect(words(b), b).toBeLessThanOrEqual(32);
    }
  });

});

describe('New team cards', () => {
  // The first level, in course order, whose opening, Try it, clue or practice case names each business.
  const surfaces = (l: Level) => `${l.hook} ${l.hookPlain ?? ''} ${l.brief ?? ''} ${l.idea.attempt.setup} ${clueShown(l) ? `${l.idea.clue.question ?? ''} ${l.idea.clue.scenario}` : ''} ${l.idea.practice?.scenario ?? ''}`;
  const firstLevel = (t: Team) => levels.findIndex(l => teamsIn(surfaces(l)).includes(t));

  it('no business is called new twice, and none is called new after the level that first names it', () => {
    const called = new Map<Team, number>();
    levels.forEach((l, i) => {
      for (const line of [...openingIntros(l), ...practiceIntros(l)]) {
        const t = TEAMS.find(x => TEAM_INTRO[x] === line)!;
        expect(called.has(t), `${l.id} calls ${t} new again (first at level ${called.get(t)})`).toBe(false);
        called.set(t, i);
        expect(i, `${t} is called new at ${l.id}, after it first appears`).toBe(firstLevel(t));
      }
    });
    expect([...called.keys()].sort()).toEqual([...TEAMS].sort());
  });
});

describe('teams, the unit cards and off screen events', () => {
  it('each business is introduced in one line the first time it appears', () => {
    const shown = new Set(levels.flatMap(l => [...openingIntros(l), ...practiceIntros(l)]));
    for (const t of TEAMS) {
      expect(shown.has(TEAM_INTRO[t]), t).toBe(true);
      expect(words(TEAM_INTRO[t])).toBeLessThanOrEqual(18);
      expect(TEAM_INTRO[t]).not.toMatch(DASH);
    }
  });

  it('every unit after the first opens with a "Previously at Tycho" line', () => {
    course.units.forEach((u, i) => {
      if (i === 0) return;
      expect(u.previously, u.id).toBeTruthy();
      expect(words(u.previously!)).toBeLessThanOrEqual(30);
      expect(u.previously).not.toMatch(DASH);
    });
  });

  it('a level that mentions the 3 wrong weeks shows them as an incident to tap, and the loss is always $38,000', () => {
    for (const l of levels) {
      const text = `${l.hook} ${l.brief ?? ''}`;
      if (/\b3 weeks|wrong weeks|\$38,000/.test(text) && /returns model|Market/.test(text)) expect(l.event, l.id).toBe('wrong-weeks');
      expect(text).not.toMatch(/week 9|\$60,000/);
      for (const m of text.matchAll(/Market lost \$([\d,]+)|cost (?:it|Market) \$([\d,]+)/g)) expect(m[1] ?? m[2]).toBe('38,000');
    }
    expect(EVENTS['wrong-weeks'].numbers.map(n => n.value)).toContain('$38,000');
  });
});

describe('say it at work', () => {
  it('every level ends its reveal with one short sentence a cast member would say', () => {
    const seen = new Set<string>();
    for (const l of levels) {
      expect(l.sayIt, l.id).toBeTruthy();
      expect(['quality', 'speed', 'cost', 'risk']).toContain(l.sayIt!.by);
      expect(words(l.sayIt!.text), l.id).toBeLessThanOrEqual(24);
      expect(l.sayIt!.text, l.id).not.toMatch(DASH);
      expect(seen.has(l.sayIt!.text), l.id).toBe(false);
      seen.add(l.sayIt!.text);
    }
  });
});

describe('what is built and what is live', () => {
  it('a unit closing never asks for, or promises, something the unit already built', () => {
    for (const u of course.units) {
      if (!u.closing) continue;
      const built = new Set(u.levels.flatMap(l => l.title.toLowerCase().match(/[a-z]{6,}/g) ?? []));
      for (const s of u.closing.text.split(/(?<=[.?!])\s+/).filter(x => /\basked for\b|\bI said yes\b|\bpromised\b/.test(x)))
        expect((s.toLowerCase().match(/[a-z]{6,}/g) ?? []).filter(w => built.has(w)), `${u.id} closing: ${s}`).toEqual([]);
    }
  });

  it('a level that says nothing is live does not follow a level that said it went live', () => {
    for (const u of course.units) u.levels.forEach((l, i) => {
      if (i === 0) return;
      const now = `${l.hook} ${l.brief ?? ''}`;
      if (!/\b(deploy blocked|not deployed|nothing is live)\b/i.test(now)) return;
      const prev = u.levels[i - 1];
      expect(`${prev.peak.text} ${prev.after?.text ?? ''}`, `${prev.id} says live, then ${l.id} says it is not`).not.toMatch(/\bis live\b|\bgoes live\b|\bnow gets an answer\b/i);
    });
  });

  it('an incident that uploads a model as vN shows v(N-1) already in its table', () => {
    for (const l of levels) for (const v of l.idea.incidents) for (const o of v.options) {
      const m = /\bas v(\d+)\b/.exec(o.label);
      if (!m || Number(m[1]) < 2) continue;
      const shown = JSON.stringify(v.before);
      expect(shown, `${l.id} / ${v.id}: "${o.label}" but v${Number(m[1]) - 1} is not in the table`).toContain(`v${Number(m[1]) - 1}`);
    }
  });
});
