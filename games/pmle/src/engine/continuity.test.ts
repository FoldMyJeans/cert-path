import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { EVENTS, TEAMS, TEAM_INTRO, teamsIn } from '../content/story';
import { bridge, incidentIntros, incidentTeam, openingIntros, practiceIntros } from '../ui/continuity';
import type { Level } from './types';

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

  it('a business named for the first time gets its one line intro', () => {
    for (const { l, v } of pairs) for (const line of incidentIntros(l, v)) expect(Object.values(TEAM_INTRO)).toContain(line);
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
