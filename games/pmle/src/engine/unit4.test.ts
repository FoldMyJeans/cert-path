import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import type { Level, Sim } from './types';

// Unit 4 (Serving, Tycho Bank), held to the owner's round 3 checks and redesign rules before he plays it.
// Each rule below failed on the build before the fix; see the PR's "Failing run:" line.

const unit = course.units.find(u => u.id === 'serve')!;
const levels = unit.levels;
const hasClue = (l: Level) => !l.skip?.includes('clue');
const fs = async (): Promise<{ readFileSync(p: string, e: string): string }> =>
  (await import(/* @vite-ignore */ ['node', 'fs'].join(':'))) as never;

/** Everything the Try it shows before the pick, as text; tiles read "value label target", so a tile's "under 100 ms" counts. */
const artText = (s: Sim): string =>
  (s.art ?? []).map(a => (a.kind === 'tiles' ? a.tiles.map(t => `${t.value} ${t.label} ${t.target ?? ''}`).join('. ') : JSON.stringify(a))).join('. ');
const tryText = (l: Level): string => {
  const a = l.idea.attempt;
  return [l.hook, l.brief ?? '', a.setup, a.ask, JSON.stringify(a.play ?? ''), artText(a.before), JSON.stringify(a.story ?? '')].join(' ');
};
const millions = (t: string) => t.replace(/(\d+(?:\.\d+)?)\s*(?:million|M)\b/g, (_, n) => String(Math.round(Number(n) * 1e6)));
const nums = (t: string, re: RegExp) => new Set([...millions(t).matchAll(re)].map(m => m[1].replace(/,/g, '')));
// A number and what it counts, with up to 2 words between ("40 swipes a second", "85 caught in 100").
const QTY: [string, RegExp][] = [
  ['ms', /(\d[\d,]*)\s?(?:ms|milliseconds)\b/g],
  ['a second', /(\d[\d,]*)\s(?:[a-z]+\s){0,1}a second\b/g],
  ['in 100', /(\d+)\s(?:[a-z]+\s){0,2}in (?:every )?100\b/g],
  ['replicas', /(\d+)\s(?:[a-z]+\s){0,1}replicas?\b/g],
  ['swipes a day', /(\d[\d,.]*(?: million)?)\sswipes a day\b/g],
  ['GB', /(\d[\d,.]*)\s?GB\b/g],
];

describe('unit 4, Serving', () => {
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



  it('a new model is named by what it does, and its rows by what one row is', () => {
    const bad: string[] = [];
    const met = new Set<string>();
    for (const l of levels) {
      const a = l.idea.attempt, m = l.scene?.model ?? '';
      const first = !met.has(m);
      met.add(m);
      if (first && !/\b(picks|predicts|forecasts|answers|suggests|finds?|ranks)\b/.test(`${a.setup} ${l.brief ?? ''}`)) bad.push(`${l.id}: what ${m} does`);
      if (/\brows\b/.test(a.setup) && !a.story && !/\b(each|one|1) row (is|per)\b/i.test(a.setup)) bad.push(`${l.id}: what one row is`);
    }
    expect(bad).toEqual([]);
  });


  // "recall" here is the metric taught in lowcode-2 ("recall falls to 85"), so only the schedule sense counts.
  it('no system talk on any screen', () => {
    const sys = /\bdue\b|review queue|final review|\brecall (?:it|this|that|the idea|what)\b|time to recall/i;
    const bad = levels.filter(l => sys.test(JSON.stringify(l).replace(/"id":"[^"]*"/g, '').replace(/\[\[\w+\]\]/g, ''))).map(l => l.id);
    expect(bad).toEqual([]);
  });

  it('the test set catch rate v4 shows is the one the next level reports', () => {
    const at = (id: string) => levels.find(l => l.id === id)!;
    const v4 = (at('serve-4').idea.attempt.before.art ?? []).flatMap(a => (a.kind === 'table' ? a.rows : [])).find(r => r[0] === 'v4')?.[1];
    const next = /[Tt]est set[^.]*?caught (\d+)/.exec(at('serve-5').proof ?? '')?.[1];
    expect(`${v4}`).toBe(next);
  });

  it('every price on screen keeps its dollar sign', () => {
    const bad = levels.flatMap(l => [...JSON.stringify(l).matchAll(/\s,\d{3}\b/g)].map(m => `${l.id}: "${m[0]}"`));
    expect(bad).toEqual([]);
  });

  // Owner rule (2026-12-12): visuals must be accurate, or the player learns wrong.
  const arts = (x: unknown): any[] => {
    const out: any[] = [];
    const walk = (v: any) => { if (v && typeof v === 'object') { if (typeof v.kind === 'string' && (v.cells || v.rows)) out.push(v); Object.values(v).forEach(walk); } };
    walk(x);
    return out;
  };
  const num = (v: unknown) => Number(String(v).replace(/[,$]/g, '').replace(/\s*million$/, 'e6'));

  it('every grid of swipes adds up to the total its title names', () => {
    const bad = levels.flatMap(l => arts(l).filter(a => a.kind === 'grid').flatMap(g => {
      const total = /(\d[\d,]*)\s/.exec(g.title)?.[1];
      const sum = (g.cells as number[]).reduce((s, c) => s + c, 0);
      return total && num(total) !== sum ? [`${l.id}: "${g.title}" cells sum to ${sum}`] : [];
    }));
    expect(bad).toEqual([]);
  });

  it('a day one traffic split adds up to the day\'s swipes', () => {
    const l = levels.find(x => x.id === 'serve-4')!;
    const day = /([\d.]+ million) swipes a day/.exec(JSON.stringify(l))?.[1];
    const splits = arts(l).filter(a => a.kind === 'table' && /day one/.test(a.title));
    expect(splits.length).toBeGreaterThan(0);
    for (const t of splits) expect((t.rows as unknown[][]).reduce((s, r) => s + num(r[1]), 0)).toBe(num(day));
  });

  const measured = /\b(ms|caught|swipes a second|swipes, last|spend|bill|fraud\?|slowest)/i;
  it('every measured number in a Brief example also appears in that level\'s own screens', () => {
    const bad: string[] = [];
    for (const l of levels) {
      const t = l.example!.table, rest = JSON.stringify({ ...l, example: undefined }) + JSON.stringify(levels.map(x => x.idea.attempt.story ?? ''));
      t.cols.forEach((c, i) => {
        if (!measured.test(c)) return;
        for (const r of t.rows) { const v = String(r[i]); if (/\d/.test(v) && !rest.includes(v.replace(/ ms$/, ''))) bad.push(`${l.id}: ${c} = ${v}`); }
      });
    }
    expect(bad).toEqual([]);
  });

  it('a Brief example names each measure with the words the level\'s screens use', () => {
    const bad: string[] = [];
    for (const l of levels) {
      const rest = JSON.stringify({ ...l, example: undefined }).toLowerCase();
      for (const c of l.example!.table.cols) if (measured.test(c) && !rest.includes(c.toLowerCase().replace(/ answers$/, ''))) bad.push(`${l.id}: "${c}"`);
    }
    expect(bad).toEqual([]);
  });

  it('a traffic split is a share of swipes, never of customers', async () => {
    const src = (await fs()).readFileSync(new URL('../content/serve.ts', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), 'utf8');
    expect(src.match(/\d+% of customers/g) ?? []).toEqual([]);
  });

  it('the endpoint does not fetch Feature Store values itself: the caller reads them, then calls the endpoint', () => {
    const bad = levels.flatMap(l => [...l.idea.attempt.options.map(o => ({ id: `${l.id}/${o.id}`, sim: o.sim, words: o.consequence })), ...l.idea.incidents.flatMap(v => v.options.map(o => ({ id: `${v.id}/${o.id}`, sim: o.sim, words: o.consequence })))])
      .filter(p => p.sim.edges?.some(e => e.from === 'ep' && e.to === 'fs') || /endpoint fetches/i.test(p.words)).map(p => p.id);
    expect(bad).toEqual([]);
  });

  it('the in level incident screen does not narrate the schedule', async () => {
    const src = (await fs()).readFileSync(new URL('../ui/Level.tsx', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), 'utf8');
    expect(src).not.toMatch(/Due today/);
  });
});
