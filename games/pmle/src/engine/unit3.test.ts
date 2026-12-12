import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import type { Choice, Level, Sim } from './types';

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
      if (first && !/\b(picks|predicts|forecasts|answers|suggests|finds?|ranks)\b/.test(`${a.setup} ${l.brief ?? ''}`)) bad.push(`${l.id}: what ${m} does`);
      if (/\brows\b/.test(a.setup) && !a.story && !/\b(each|one|1) row (is|per)\b/i.test(a.setup)) bad.push(`${l.id}: what one row is`);
    }
    expect(bad).toEqual([]);
  });

  it('a model keeps one framework from level to level', () => {
    const fws = ['PyTorch', 'TensorFlow'];
    const said = new Map<string, Set<string>>();
    for (const l of levels) {
      const a = l.idea.attempt, m = l.scene?.model ?? '';
      const text = [a.setup, l.idea.clue.scenario, ...l.idea.clue.phrases.map(p => p.text)].join(' ');
      for (const f of fws) if (text.includes(f)) said.set(m, new Set([...(said.get(m) ?? []), f]));
    }
    expect([...said].filter(([, f]) => f.size > 1).map(([m, f]) => `${m}: ${[...f].join(' and ')}`)).toEqual([]);
  });

  it('no system talk on any screen', () => {
    const sys = /\bdue\b|review queue|\brecall\b|final review/i;
    const bad = levels.filter(l => sys.test(JSON.stringify(l).replace(/"id":"[^"]*"/g, '').replace(/\[\[\w+\]\]/g, ''))).map(l => l.id);
    expect(bad).toEqual([]);
  });

  it('the in level incident screen does not narrate the schedule', async () => {
    const src = (await fs()).readFileSync(new URL('../ui/Level.tsx', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), 'utf8');
    expect(src).not.toMatch(/Due today/);
  });
});

// Every picture and table in unit 3 is held to its own numbers: a learner reads the visuals to learn, so a ratio
// claimed in words must match the tiles, a chart must agree with the setup, and a diagram must draw what the words say.
// Each rule below failed on the build before the visual accuracy fix.

type Case = { id: string; text: string; before: Sim; options: Choice[]; correct: string };
const cases: Case[] = levels.flatMap(l => [
  { id: `${l.id}/try`, text: `${l.hook} ${l.brief ?? ''} ${l.idea.attempt.setup}`, before: l.idea.attempt.before, options: l.idea.attempt.options, correct: l.idea.attempt.correct },
  ...l.idea.incidents.map(v => ({ id: `${l.id}/${v.id}`, text: `${v.report} ${v.plain ?? ''}`, before: v.before, options: v.options, correct: v.correct })),
]);
const allSims = (): { id: string; sim: Sim }[] => [
  ...cases.flatMap(c => [{ id: `${c.id}/before`, sim: c.before }, ...c.options.map(o => ({ id: `${c.id}/${o.id}`, sim: o.sim }))]),
  ...levels.map(l => ({ id: `${l.id}/peak`, sim: l.peak.sim })),
];
const tilesOf = (s: Sim) => (s.art ?? []).flatMap(a => (a.kind === 'tiles' ? a.tiles : []));
const tileOf = (s: Sim, re: RegExp) => tilesOf(s).find(t => re.test(t.label));
const linesOf = (s: Sim) => (s.art ?? []).flatMap(a => (a.kind === 'text' ? a.lines : []));
const curvesOf = (s: Sim) => (s.art ?? []).flatMap(a => (a.kind === 'curve' ? [a] : []));
const num = (v?: string) => { const m = v && /(\d+(?:\.\d+)?)/.exec(v.replace(/,/g, '')); return m ? Number(m[1]) : undefined; };
/** "4.4 h", "2 h 40 min", "30 min" as hours. */
const hrs = (v?: string) => {
  if (!v) return undefined;
  const h = /(\d+(?:\.\d+)?)\s*h\b/.exec(v), m = /(\d+)\s*min\b/.exec(v);
  return h || m ? (h ? Number(h[1]) : 0) + (m ? Number(m[1]) / 60 : 0) : undefined;
};
const RUN = /^(Run|Run time|On 1 GPU)$/;
const near = (a: number, b: number, tol: number) => Math.abs(a / b - 1) <= tol;

describe('unit 3 pictures and numbers agree', () => {
  it('the GPU work in a run stays the same: busy share times hours holds on the same GPUs', () => {
    const bad: string[] = [];
    for (const c of cases) {
      const b0 = num(tileOf(c.before, /^GPU busy$/)?.value) ?? num(linesOf(c.before).find(l => /^GPU compute$/.test(l.k ?? ''))?.v);
      const r0 = hrs(tileOf(c.before, RUN)?.value);
      if (!b0 || !r0) continue;
      for (const o of c.options) {
        if (/\b\d+ GPUs\b/.test(o.label)) continue;
        const b = num(tileOf(o.sim, /^GPU busy$/)?.value), r = hrs(tileOf(o.sim, RUN)?.value);
        if (b && r && !near(b * r, b0 * r0, 0.15)) bad.push(`${c.id}/${o.id}: ${b}% of ${r} h against ${b0}% of ${r0} h`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('more GPUs never cut the GPU hours, and a speedup tile is old time over new time, with no target', () => {
    const bad: string[] = [];
    for (const c of cases) {
      const g0 = num(/\b(\d+) GPUs?\b/.exec(`${c.before.nodes.map(n => n.label).join(' ')} ${c.text}`)?.[1]);
      const r0 = hrs(tileOf(c.before, RUN)?.value);
      for (const o of c.options) {
        const r = hrs(tileOf(o.sim, RUN)?.value), g = num(/\b(\d+) GPUs\b/.exec(o.label)?.[1]);
        if (g0 && r0 && g && g > g0 && r && g * r < g0 * r0 * 0.98) bad.push(`${c.id}/${o.id}: ${g} GPUs x ${r} h is less GPU time than ${g0} x ${r0} h`);
        const sp = tileOf(o.sim, /^Speedup$/);
        if (!sp) continue;
        if (sp.target) bad.push(`${c.id}/${o.id}: speedup shows "${sp.target}" as a target; the ideal is a ceiling`);
        if (r0 && r && Math.abs(num(sp.value)! - r0 / r) > 0.06) bad.push(`${c.id}/${o.id}: speedup ${sp.value}, but ${r0} h / ${r} h`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('model parallel on a model that fits never beats its own 1 GPU time', () => {
    const bad: string[] = [];
    for (const c of cases) {
      const r0 = hrs(tileOf(c.before, RUN)?.value);
      const o = c.options.find(x => x.id === 'modelparallel');
      const r = o && hrs(tileOf(o.sim, RUN)?.value);
      if (r0 && r && r < r0) bad.push(`${c.id}: model parallel ${r} h, below ${r0} h`);
    }
    expect(bad).toEqual([]);
  });

  it('data parallel on one machine draws the GPUs passing gradients to each other, not a hub that reads as another machine', () => {
    // On one machine the GPUs combine gradients among themselves (all-reduce). A box that every GPU sends to and
    // hears back from reads as a parameter server or Reduction Server's reducers, which are separate machines.
    const bad: string[] = [];
    for (const { id, sim: s } of allSims()) {
      const gpus = s.nodes.filter(n => /^GPU \d+$/.test(n.label));
      if (gpus.length < 2 || gpus.some(g => /layers/.test(g.meter ?? ''))) continue;
      const isGpu = (x: string) => gpus.some(g => g.id === x);
      const hub = s.nodes.find(x => !isGpu(x.id) && gpus.every(g => s.edges.some(e => e.from === g.id && e.to === x.id) && s.edges.some(e => e.from === x.id && e.to === g.id)));
      if (hub) bad.push(`${id}: the GPUs sync through "${hub.label}", a hub that reads as a separate machine`);
      for (const g of gpus) {
        if (!s.edges.some(e => e.from === g.id && isGpu(e.to)) || !s.edges.some(e => e.to === g.id && isGpu(e.from))) bad.push(`${id}: ${g.label} does not pass gradients to and from another GPU`);
      }
      if (gpus.some(g => !/full copy/.test(g.meter ?? ''))) bad.push(`${id}: some GPUs do not show their full copy`);
    }
    expect(bad).toEqual([]);
  });

  it('a model parallel picture whose words say "and back" draws the way back', () => {
    const bad: string[] = [];
    for (const c of cases) for (const o of c.options) {
      if (!/\band back\b/.test(`${o.consequence} ${o.sim.log ?? ''}`)) continue;
      const at = new Map(o.sim.nodes.map(n => [n.id, num(/^GPU (\d+)$/.exec(n.label)?.[1])]));
      const back = o.sim.edges.some(e => (at.get(e.from) ?? 0) > (at.get(e.to) ?? Infinity) || /\bback\b/.test(e.label ?? ''));
      if (!back) bad.push(`${c.id}/${o.id}: says "and back", draws only the way out`);
    }
    expect(bad).toEqual([]);
  });

  it('a way back between GPUs never skips a GPU', () => {
    // On the backward pass each GPU sends gradients only to the GPU before it. One arc from the last GPU to the
    // first reads as a direct handoff.
    const bad: string[] = [];
    for (const { id, sim: s } of allSims()) {
      if (!s.nodes.some(n => /^GPU \d+$/.test(n.label) && /layers/.test(n.meter ?? ''))) continue; // a data parallel ring closes 4 to 1
      const at = new Map(s.nodes.map(n => [n.id, num(/^GPU (\d+)$/.exec(n.label)?.[1])]));
      for (const e of s.edges) {
        const a = at.get(e.from), b = at.get(e.to);
        if (a && b && a - b > 1) bad.push(`${id}: GPU ${a} hands straight back to GPU ${b}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('a screen that counts bytes per weight says the weights are 32 bit floats', () => {
    // 4 times the weights for gradients and optimizer state, and 28 GB for 7 billion weights, both assume 32 bit
    // floats. Open models usually ship in 16 bits, so the screen has to say which.
    const bad: string[] = [];
    for (const c of cases) {
      const uses = c.options.filter(o => /4 times (the weights|that)|GB instead of \d+/.test(o.consequence));
      if (!uses.length) continue;
      const said = [c.text, ...tilesOf(c.before).map(t => `${t.label} ${t.value}`), ...uses.map(o => o.consequence)].join(' ');
      if (!/32 bit/.test(said)) bad.push(`${c.id}: counts bytes per weight but never says 32 bit floats`);
    }
    expect(bad).toEqual([]);
  });

  it('a GPU fit tile on a right answer counts the gradients and optimizer state, not the weights alone', () => {
    const bad: string[] = [];
    for (const c of cases) {
      const o = c.options.find(x => x.id === c.correct)!;
      for (const t of tilesOf(o.sim)) if (/\bGB of \d+/.test(t.value) && !/gradients and optimizer/i.test(t.label)) bad.push(`${c.id}/${o.id}: "${t.label}: ${t.value}" fits the weights alone`);
    }
    expect(bad).toEqual([]);
  });

  it('one memory multiplier for gradients and optimizer state on each screen', () => {
    // Adam keeps a gradient and 2 numbers per weight: 4 times the weights in all. A screen that says one thing in
    // its words and another in its tiles teaches neither.
    const bad: string[] = [];
    for (const c of cases) {
      const seen = new Set<number>();
      for (const s of [c.before, ...c.options.map(o => o.sim)]) {
        const w = num(tilesOf(s).find(t => /^(Weights|Table) per GPU$/.test(t.label))?.value), all = num(tileOf(s, /gradients and optimizer/i)?.value);
        if (w && all) seen.add(Math.round(all / w));
      }
      for (const o of c.options) {
        if (/\bas much again\b/.test(o.consequence)) seen.add(2);
        const k = /(\d+) times (?:that|the weights)/.exec(o.consequence);
        if (k) seen.add(Number(k[1]));
      }
      if (seen.size > 1) bad.push(`${c.id}: ${[...seen].join('x and ')}x the weights`);
    }
    expect(bad).toEqual([]);
  });

  it('QLoRA never saves more than shrinking the base weights from 32 bits to 4', () => {
    const bad: string[] = [];
    for (const c of cases) {
      const params = num(/(\d+) billion parameter/.exec(c.text)?.[1]), was = num(tileOf(c.before, /^Peak memory/)?.value);
      const o = c.options.find(x => x.id === 'qlora'), now = o && num(tileOf(o.sim, /^Peak memory/)?.value);
      if (!params || !was || !now) continue;
      const most = params * 4 * (1 - 4 / 32);
      if (was - now > most) bad.push(`${c.id}: ${was} GB to ${now} GB saves ${was - now}, but a ${params} billion weight base saves at most ${most} GB`);
    }
    expect(bad).toEqual([]);
  });

  it('a curve that says how many hours were thrown away reaches that many before the drop', () => {
    const bad: string[] = [];
    for (const { id, sim: s } of allSims()) for (const cv of curvesOf(s)) {
      const lost = /throws away all (\d+) hours/.exec(cv.says);
      if (lost && !cv.series.some(x => Math.max(...x.pts) === Number(lost[1]))) bad.push(`${id}: says ${lost[1]} hours thrown away, the lines peak at ${cv.series.map(x => Math.max(...x.pts)).join(' and ')}`);
    }
    expect(bad).toEqual([]);
  });

  it('dated daily rows sit on the weekly curve they come from', () => {
    // A dated day, scaled by the ordinary week's shape (that weekday against the week's average), gives its week's
    // average, which must match the curve's latest week.
    const bad: string[] = [];
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (const c of cases) {
      const art = c.before.art ?? [];
      const cv = curvesOf(c.before).find(x => /weekly average/.test(x.title));
      const week = art.find(a => a.kind === 'table' && /an ordinary week, by day/.test(a.title));
      const dated = art.find(a => a.kind === 'table' && a.rows.some(r => r.some(v => /^\d{4}-\d\d-\d\d$/.test(String(v)))));
      if (!cv || !week || week.kind !== 'table' || !dated || dated.kind !== 'table') continue;
      const shape = new Map(week.rows.map(r => [String(r[0]), num(String(r[1]))!]));
      const avg = [...shape.values()].reduce((a, b) => a + b, 0) / shape.size;
      const last = cv.series[0].pts[cv.series[0].pts.length - 1] * 1000;
      for (const r of dated.rows) {
        const d = r.find(v => /^\d{4}-\d\d-\d\d$/.test(String(v))), v = num(String(r[r.length - 1]))!;
        const wd = shape.get(days[new Date(`${d}T12:00:00Z`).getUTCDay()])!;
        const implied = v * avg / wd;
        if (!near(implied, last, 0.05)) bad.push(`${c.id}: ${d} at ${v} means a week of about ${Math.round(implied)} a day, the curve ends at ${last}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('a split model puts about its weights divided by the GPUs on each GPU', () => {
    const bad: string[] = [];
    for (const c of cases) {
      const o = c.options.find(x => x.id === 'modelparallel');
      const per = o && tilesOf(o.sim).find(t => /per GPU/i.test(t.label));
      if (!per) continue;
      const w = num(tileOf(c.before, /^Weights$/)?.value) ?? num(linesOf(c.before).find(l => l.k === 'weights')?.v);
      const g = num(tileOf(c.before, /^GPUs$/)?.value) ?? num(/\b(\d+) GPUs\b/.exec(c.text)?.[1]);
      if (w && g && !near(num(per.value)!, w / g, 0.25)) bad.push(`${c.id}: ${per.label} ${per.value}, but ${w} GB / ${g} = ${(w / g).toFixed(1)} GB`);
    }
    expect(bad).toEqual([]);
  });

  it('time spent outside the exchange holds: (1 - exchange share) times hours', () => {
    const bad: string[] = [];
    for (const c of cases) {
      const x0 = num(linesOf(c.before).find(l => /^exchanging/.test(l.k ?? ''))?.v), r0 = hrs(tileOf(c.before, RUN)?.value);
      if (!x0 || !r0) continue;
      for (const o of c.options) {
        const x = num(tileOf(o.sim, /^Exchanging$/)?.value), r = hrs(tileOf(o.sim, RUN)?.value);
        if (x !== undefined && r && !near((100 - x) * r, (100 - x0) * r0, 0.05)) bad.push(`${c.id}/${o.id}: exchange ${x}% of ${r} h leaves ${((100 - x) * r / 100).toFixed(1)} h of other work, not ${((100 - x0) * r0 / 100).toFixed(1)} h`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('a bill is a rate times a time: one price an hour per machine across the unit', () => {
    const bad: string[] = [];
    const lv = (id: string) => levels.find(l => l.id === id)!;
    const inc = (lid: string, vid: string) => lv(lid).idea.incidents.find(v => v.id === vid)!;
    // train-6: the bigger CPU machine costs no less an hour than the quoted one.
    const quote = num(/\$(\d+) an hour/.exec(lv('train-6').hook)?.[1])!;
    const cpu = lv('train-6').idea.attempt.options.find(o => o.id === 'cpu')!.sim;
    const tpu = lv('train-6').idea.attempt.options.find(o => o.id === 'tpu')!.sim, gpu = lv('train-6').idea.attempt.options.find(o => o.id === 'gpu')!.sim;
    const rate = (s: Sim) => num(tileOf(s, /^Cost a run$/)?.value)! / hrs(tileOf(s, RUN)?.value)!;
    if (rate(cpu) < quote) bad.push(`train-6/cpu: $${rate(cpu).toFixed(2)} an hour for 96 cores, below the $${quote} quote`);
    // The pilot table prices the same hardware as the Try it.
    const pilot = inc('train-6', 'accelerator-exam-accounts').before.art!.find(a => a.kind === 'table')!;
    const price = (re: RegExp) => num(String(pilot.kind === 'table' && pilot.rows.find(r => re.test(String(r[0])))?.[2]));
    if (!near(price(/^TPU slice, 8 chips/)!, rate(tpu), 0.05)) bad.push(`accelerator-exam-accounts: TPU slice $${price(/^TPU slice, 8 chips/)} an hour, Try it $${rate(tpu).toFixed(2)}`);
    if (!near(price(/^4 GPUs, Mirrored/)!, rate(gpu), 0.05)) bad.push(`accelerator-exam-accounts: 4 GPUs $${price(/^4 GPUs, Mirrored/)} an hour, Try it $${rate(gpu).toFixed(2)}`);
    // distributed-notfree: each GPU hour costs the same at 8 and at 32 GPUs.
    const nf = tilesOf(inc('train-7', 'distributed-notfree').before).map(t => num(t.value.split('$')[1])! / (num(t.label)! * hrs(t.value)!));
    if (!near(nf[0], nf[1], 0.03)) bad.push(`distributed-notfree: $${nf[0].toFixed(2)} and $${nf[1].toFixed(2)} a GPU hour`);
    expect(bad).toEqual([]);
  });

  it('a curve agrees with its setup: target line, marked epoch, a NaN step, daily points for a weekly rhythm', () => {
    const bad: string[] = [];
    for (const c of cases) {
      const targets = [c.before, ...c.options.map(o => o.sim)].flatMap(s => tilesOf(s).map(t => num(t.target)).filter(x => x !== undefined));
      for (const s of [c.before, ...c.options.map(o => o.sim)]) for (const cv of curvesOf(s)) {
        if (cv.target && (!targets.includes(cv.target.y) || num(cv.target.label) !== cv.target.y)) bad.push(`${c.id}: target line ${cv.target.y} "${cv.target.label}", tiles say ${targets.join(' or ')}`);
      }
    }
    for (const { id, sim: s } of allSims()) for (const cv of curvesOf(s)) {
      const ax = /(epoch|step|iteration)s?, (\d+) to (\d+)/.exec(cv.x), len = Math.max(...cv.series.map(x => x.pts.length));
      const mk = cv.mark && /(?:epoch|step) (\d+)/.exec(cv.mark.label);
      if (ax && mk) {
        const at = Number(ax[2]) + cv.mark!.at * (Number(ax[3]) - Number(ax[2])) / (len - 1);
        if (at !== Number(mk[1])) bad.push(`${id}: mark "${cv.mark!.label}" sits at ${ax[1]} ${at}`);
      }
      const nan = /NaN at step (\d+)/.exec(cv.says);
      if (ax && nan && Number(ax[3]) >= Number(nan[1])) bad.push(`${id}: the loss is drawn to step ${ax[3]}, past the NaN at step ${nan[1]}`);
      if (/weekend|weekday/.test(cv.says) && !/day/.test(cv.x)) bad.push(`${id}: says "${cv.says}" with one point per ${cv.x}`);
    }
    expect(bad).toEqual([]);
  });

  it('tuning ranks trials on validation, never on the test set', () => {
    const l = levels.find(x => x.id === 'train-3')!;
    const bad = [
      ...l.example!.table.cols.filter(c => /test/.test(c)).map(c => `example column "${c}"`),
      ...l.idea.attempt.options.flatMap(o => curvesOf(o.sim)).filter(cv => /test/.test(`${cv.y} ${cv.title}`)).map(cv => `curve "${cv.title}" by ${cv.y}`),
    ];
    expect(bad).toEqual([]);
  });

  it('early stopping saves the share of the run its epochs say', () => {
    const l = levels.find(x => x.id === 'train-2')!, a = l.idea.attempt;
    const o = a.options.find(x => x.id === 'earlystop')!;
    const stop = num(/stops at epoch (\d+)/.exec(curvesOf(o.sim)[0].says)?.[1])!, all = num(/ran (\d+) epochs/.exec(a.setup)?.[1])!;
    const r0 = hrs(tileOf(a.before, RUN)?.value), r = hrs(tileOf(o.sim, RUN)?.value)!;
    expect(r0 ? Math.abs(r / r0 - stop / all) <= 0.05 : 'no run time before the change to compare with').toBe(true);
  });

  it('a level\'s Done peak shows the same numbers as its right option', () => {
    const bad: string[] = [];
    for (const l of levels) {
      const right = l.idea.attempt.options.find(o => o.id === l.idea.attempt.correct)!;
      for (const t of tilesOf(l.peak.sim)) {
        const same = tileOf(right.sim, new RegExp(`^${t.label}$`));
        if (same && same.value !== t.value) bad.push(`${l.id}: peak ${t.label} ${t.value}, Try it ${same.value}`);
      }
      const clock = /\b\d{1,2}:\d\d\b|midnight/.test(`${l.hook} ${l.brief ?? ''} ${l.idea.attempt.setup} ${JSON.stringify(l.example ?? '')}`);
      if (!clock && /\bdone at \d/i.test(`${l.peak.text} ${l.proof ?? ''}`)) bad.push(`${l.id}: "done at" a clock time, but no start time is given`);
    }
    expect(bad).toEqual([]);
  });

  it('a row count matches the players and weeks it holds', () => {
    const l = levels.find(x => x.id === 'train-1')!;
    const rows = tileOf(l.idea.attempt.before, /^Rows$/)!.value;
    const weeks = num(/(\d+) weeks/.exec(rows)?.[1]), players = num(/(\d[\d,]*) players/.exec(l.peak.text)?.[1]);
    expect(weeks && players ? near(num(rows)! * 1e6, players * weeks, 0.1) : `Rows "${rows}" names no weeks; 1 row per player per week`).toBe(true);
  });

  it('words and tiles of one option do not contradict, and no step marks a column as both moved and still', () => {
    const bad: string[] = [];
    for (const c of cases) for (const o of c.options) {
      for (const t of tilesOf(o.sim)) {
        if (/^Hours lost$/.test(t.label) && /^0(\s|$)/.test(t.value) && /\blos[et]\b/.test(o.consequence)) bad.push(`${c.id}/${o.id}: "${t.label} ${t.value}" but "${o.consequence}"`);
        const noun = t.label.split(' ').pop()!.toLowerCase();
        if (t.value === 'none' && new RegExp(`\\b${noun}\\b`).test(o.consequence.toLowerCase()) && !new RegExp(`\\bno ${noun}`).test(o.consequence.toLowerCase())) bad.push(`${c.id}/${o.id}: "${t.label} none" but "${o.consequence}"`);
      }
      const m = o.motion;
      if (m && m.kind === 'transform' && m.still?.some(s => m.columns.includes(s))) bad.push(`${c.id}/${o.id}: "${m.still.join(', ')}" both moved and still`);
    }
    const garbled = levels.filter(l => /\bis test set\b/.test(JSON.stringify(l))).map(l => `${l.id}: "is test set"`);
    expect([...bad, ...garbled]).toEqual([]);
  });

  it('a package count in words matches requirements.txt', () => {
    const bad: string[] = [];
    for (const c of cases) {
      const req = (c.before.art ?? []).find(a => a.kind === 'text' && a.title === 'requirements.txt');
      const plus = /scikit-learn plus (\d+)/.exec(c.text);
      if (req && req.kind === 'text' && plus && Number(plus[1]) !== req.lines.length - 1) bad.push(`${c.id}: "plus ${plus[1]}", requirements.txt lists ${req.lines.length - 1} more`);
    }
    expect(bad).toEqual([]);
  });

  it('memory claims for tuning follow from the numbers on screen', () => {
    const bad: string[] = [];
    for (const c of cases) {
      const params = num(/(\d+) billion parameter/.exec(c.text)?.[1]);
      for (const o of c.options) {
        const less = /about (\d+)% less peak memory/i.exec(o.consequence);
        const was = num(tileOf(c.before, /^Peak memory/)?.value), now = num(tileOf(o.sim, /^Peak memory/)?.value);
        if (less && !(was && now && Math.abs((1 - now / was) * 100 - Number(less[1])) <= 5)) bad.push(`${c.id}/${o.id}: "${less[0]}" with ${was ?? 'no'} GB before`);
        // Full fine tuning with Adam holds weights, gradients, 2 optimizer states and a master copy: about 16 bytes a weight.
        if (o.id === 'full' && params && now && now < params * 16) bad.push(`${c.id}/full: ${now} GB for ${params} billion weights, under ${params * 16} GB`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('temperature 0 is never the fix on a Gemini 3 model, whose guidance is to keep 1.0', () => {
    const bad = cases.filter(c => /Gemini 3/.test(c.text) && c.options.some(o => o.id === c.correct && /temperature (to )?0\b/i.test(o.label))).map(c => c.id);
    expect(bad).toEqual([]);
  });

  it('a case that teaches Reduction Server or an evaluator pool draws it', () => {
    const bad: string[] = [];
    for (const c of cases) {
      const o = c.options.find(x => x.id === c.correct)!;
      if (o.id === 'reduction' && !o.sim.nodes.some(n => /reducer/i.test(n.label) && /no model/.test(n.meter ?? ''))) bad.push(`${c.id}: no reducers drawn apart from the GPU workers`);
      if (o.id === 'evaluator' && !o.sim.nodes.some(n => /evaluator/i.test(n.label))) bad.push(`${c.id}: no evaluator pool drawn`);
    }
    expect(bad).toEqual([]);
  });
});
