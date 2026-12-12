import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import type { Level, Sim } from './types';

// Unit 3 (Bigger models, Tycho Play), held to the owner's round 3 checks and redesign rules before he plays it.
// Each rule below failed on the build before the fix; see the PR's "Failing run:" line.

const unit = course.units.find(u => u.id === 'train')!;
const levels = unit.levels;
const hasClue = (l: Level) => !l.skip?.includes('clue');
const fs = async (): Promise<{ readFileSync(p: string, e: string): string }> =>
  (await import(/* @vite-ignore */ ['node', 'fs'].join(':'))) as never;

/** Everything the Try it shows before the pick, as text; tiles read "value label" so "40 Runs paid for" reads as 40 runs. */
const artText = (s: Sim): string =>
  (s.art ?? []).map(a => (a.kind === 'tiles' ? a.tiles.map(t => `${t.value} ${t.label}`).join('. ') : JSON.stringify(a))).join('. ');
const tryText = (l: Level): string => {
  const a = l.idea.attempt;
  return [l.hook, l.brief ?? '', a.setup, a.ask, JSON.stringify(a.play ?? ''), artText(a.before), JSON.stringify(a.story ?? '')].join(' ');
};
const millions = (t: string) => t.replace(/(\d+(?:\.\d+)?)\s*(?:million|M)\b/g, (_, n) => String(Math.round(Number(n) * 1e6)));
const nums = (t: string, re: RegExp) => new Set([...millions(t).matchAll(re)].map(m => m[1].replace(/,/g, '')));
// A number and what it counts, with up to 2 words between ("40 one hour trials", "2 GB").
const QTY: [string, RegExp][] = [
  ['GB', /(\d[\d,]*)\s(?:[A-Za-z]+\s){0,2}GB\b/g],
  ['hours', /(\d[\d,]*)\s(?:[a-z]+\s){0,2}hours?\b/g],
  ['epochs', /(\d[\d,]*)\sepochs\b/g],
  ['epoch n', /\bepoch,?\s(\d+)/g],
  ['batch', /(?:batch(?:es)? of\s|(?=\d[\d,]*\sBatch))(\d[\d,]*)/gi],
  ['runs', /(\d[\d,]*)\s(?:[a-z]+\s){0,2}(?:runs|trials)\b/gi],
  ['rows', /(\d{4,})\s(?:[a-z]+\s){0,2}rows\b/gi],
  ['columns', /(\d[\d,]*)\s(?:[a-z]+\s){0,2}columns\b/gi],
  ['GPUs', /(\d+)\s(?:[a-z]+\s){0,1}GPUs\b/g],
];

describe('unit 3, Bigger models', () => {
  it('each level opens with a tiny example: the goal in plain words and 2 to 4 rows', () => {
    const bad = levels.filter(l => {
      const e = l.example;
      if (!e) return true;
      const words = e.goal.split(/\s+/).length;
      return words > 20 || !e.goal.endsWith('.') || e.table.rows.length < 2 || e.table.rows.length > 4
        || e.table.rows.some(r => r.length !== e.table.cols.length) || !e.table.plain;
    }).map(l => l.id);
    expect(bad).toEqual([]);
  });

  it('Find the clue is one pick, "Which ONE ...?", with only one defensible option', () => {
    const bad: string[] = [];
    for (const l of levels.filter(hasClue)) {
      const c = l.idea.clue, one = c.one;
      if (!one) { bad.push(`${l.id}: no one pick`); continue; }
      const ph = (id: string) => c.phrases.find(p => p.id === id);
      if (!/^Which ONE .+\?$/.test(one.ask)) bad.push(`${l.id}: ask "${one.ask}"`);
      if (!one.offer.includes(one.pick) || one.offer.length < 3 || one.offer.length > 4) bad.push(`${l.id}: offer`);
      const p = ph(one.pick);
      if (!p || !p.owner || p.either) bad.push(`${l.id}: pick does not decide`);
      for (const id of one.offer.filter(x => x !== one.pick)) {
        const d = ph(id);
        if (!d || d.owner || d.either) bad.push(`${l.id}: ${id} is defensible or missing`);
      }
      for (const f of one.flips ?? []) {
        if (!f.ask.endsWith('?') || f.options.length < 2 || f.options.length > 4 || !(f.right >= 0 && f.right < f.options.length)) bad.push(`${l.id}: flip`);
      }
      if ((one.flips?.length ?? 0) > 2) bad.push(`${l.id}: more than 2 flips`);
    }
    expect(bad).toEqual([]);
  });

  it('no two levels share a step mix (incident, warm up, clue kind)', () => {
    const mix = levels.map(l => [
      l.skip?.includes('incident') ? 'no incident' : 'incident',
      l.idea.attempt.play?.kind ?? 'plain pick',
      !hasClue(l) ? 'no clue' : l.idea.clue.one?.flips?.length ? 'one pick and flips' : l.idea.clue.one ? 'one pick' : 'sort grid',
    ].join(', '));
    const dup = mix.filter((m, i) => mix.indexOf(m) !== i);
    expect(dup).toEqual([]);
  });

  it('the Try it ask names its subject', () => {
    const bad = levels.filter(l => {
      const ask = l.idea.attempt.ask;
      const named = (l.scene?.words ?? []).some(w => ask.toLowerCase().includes(w.toLowerCase()));
      return !named || /\b(it|this|that|the above)\b/i.test(ask) || /\bthe \d+\?$/.test(ask);
    }).map(l => `${l.id}: ${l.idea.attempt.ask}`);
    expect(bad).toEqual([]);
  });

  it('a clue about the Try it\'s own model repeats the Try it\'s numbers', () => {
    const bad: string[] = [];
    for (const l of levels) {
      const c = l.idea.clue;
      const text = `${c.scenario} ${c.phrases.map(p => p.text).join(' ')}`;
      const seen = tryText(l);
      for (const [k, re] of QTY) {
        const want = nums(seen, re), got = nums(text, re);
        if (!want.size) continue;
        for (const n of got) if (!want.has(n)) bad.push(`${l.id}: ${n} ${k}, the Try it says ${[...want].join(' or ')}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('the level picker starts each level at the AUC the last level proved', () => {
    const auc = (t = '') => /AUC (?:is |was |of )?(0\.\d+)/.exec(t)?.[1];
    const bad: string[] = [];
    for (let i = 1; i < levels.length; i++) {
      const prev = levels[i - 1], l = levels[i];
      if (prev.scene?.model !== l.scene?.model) continue;
      const was = auc(prev.proof), now = auc(l.idea.attempt.setup) ?? auc(l.brief);
      if (was && now && was !== now) bad.push(`${l.id} starts at ${now}, ${prev.id} proved ${was}`);
    }
    expect(bad).toEqual([]);
  });

  it('the picture shows each step its words claim', () => {
    const bad: string[] = [];
    const pics = levels.flatMap(l => [
      ...l.idea.attempt.options.map(o => ({ id: `${l.id}/${o.id}`, words: `${o.consequence} ${o.sim.log ?? ''}`, sim: o.sim })),
      { id: `${l.id}/peak`, words: `${l.peak.text} ${l.peak.sim.log ?? ''}`, sim: l.peak.sim },
    ]);
    for (const p of pics) {
      const drawn = p.sim.nodes.map(n => `${n.label} ${n.meter ?? ''}`).join(' ');
      if (!p.sim.nodes.length) continue;
      if (/averag/i.test(p.words) && !/averag/i.test(drawn)) bad.push(`${p.id}: says the updates are averaged, no step draws it`);
      if (/layers? \d/i.test(drawn) && p.sim.nodes.filter(n => /^GPU/.test(n.label)).some(n => !/layers/.test(n.meter ?? ''))) bad.push(`${p.id}: some GPUs show no layers`);
    }
    expect(bad).toEqual([]);
  });

  it('a new model is named by what it does, and its rows by what one row is', () => {
    const bad: string[] = [];
    const met = new Set<string>();
    for (const l of levels) {
      const a = l.idea.attempt, m = l.scene?.model ?? '';
      const first = !met.has(m);
      met.add(m);
      if (first && !/\b(picks|predicts|forecasts|answers|suggests|finds|ranks)\b/.test(`${a.setup} ${l.brief ?? ''}`)) bad.push(`${l.id}: what ${m} does`);
      if (/\brows\b/.test(a.setup) && !a.story && !/\b(each|one|1) row (is|per)\b/i.test(a.setup)) bad.push(`${l.id}: what one row is`);
    }
    expect(bad).toEqual([]);
  });

  it('a model keeps one framework from level to level', () => {
    const fws = ['PyTorch', 'TensorFlow'];
    const said = new Map<string, Set<string>>();
    for (const l of levels) {
      const a = l.idea.attempt, m = l.scene?.model ?? '';
      const text = [a.setup, ...a.options.map(o => o.consequence), l.idea.clue.scenario, ...l.idea.clue.phrases.map(p => p.text)].join(' ');
      for (const f of fws) if (text.includes(f)) said.set(m, new Set([...(said.get(m) ?? []), f]));
    }
    expect([...said].filter(([, f]) => f.size > 1).map(([m, f]) => `${m}: ${[...f].join(' and ')}`)).toEqual([]);
  });

  it('no system talk on any screen', () => {
    const sys = /\bdue\b|review queue|\brecall\b|final review/i;
    const bad = levels.filter(l => sys.test(JSON.stringify(l).replace(/"id":"[^"]*"/g, ''))).map(l => l.id);
    expect(bad).toEqual([]);
  });

  it('the in level incident screen does not narrate the schedule', async () => {
    const src = (await fs()).readFileSync(new URL('../ui/Level.tsx', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), 'utf8');
    expect(src).not.toMatch(/Due today/);
  });
});
