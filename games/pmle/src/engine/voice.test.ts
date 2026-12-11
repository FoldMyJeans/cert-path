import { beforeAll, describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { glossary, namedAt } from '../content/glossary';
import { allStrings } from './gates';
import type { Level, Unit } from './types';

// The house style in docs/voice.md, for the rules a program can check.
// Prose is every string a player reads as a sentence. Artefacts (tables, charts, code views) are exempt
// from the prose rules, since a code view may show a raw value such as 0.25 in small type.

// No @types/node in this project: load fs at run time, untyped, as coverage.test.ts does.
type Fs = { readFileSync(p: string, e: string): string; readdirSync(p: string): string[] };
const fs = async (): Promise<Fs> => (await import(/* @vite-ignore */ ['node', 'fs'].join(':'))) as never;
const path = (rel: string) => new URL(rel, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const CONTENT = path('../content/');

/** Every string in a value, skipping artefacts and diagrams. Functions are not called. */
function prose(v: unknown, out: string[] = [], key = ''): string[] {
  // runnerUp is prose, but it repeats an option label, which is checked already.
  if (['sim', 'before', 'art', 'nodes', 'edges', 'facts', 'source', 'id', 'correct', 'runnerUp', 'key', 'also', 'from', 'by', 'hookBy'].includes(key)) return out;
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach(x => prose(x, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) prose(x, out, k);
  return out;
}

const stripComments = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
/** String literals in a source file, comments removed: catches strings built inside functions too. */
const literals = (src: string): string[] => [...stripComments(src).matchAll(/'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`|"(?:[^"\\\n]|\\.)*"/g)].map(m => m[0]);

/** Content files by name, and the tour's visible text (JSX and strings, comments removed). */
let content: [string, string][] = [];
let tour = '';
beforeAll(async () => {
  const f = await fs();
  content = f.readdirSync(CONTENT).filter(n => n.endsWith('.ts')).map(n => [n, f.readFileSync(CONTENT + n, 'utf8')]);
  tour = f.readFileSync(path('../ui/Tutorial.tsx'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
});

const where = (u: Unit, l: Level) => `${u.id}/${l.id}`;

describe('voice: house style', () => {
  it('never the word "percent": always the % sign', () => {
    const bad: string[] = [];
    for (const [name, src] of content) for (const s of literals(src)) if (/\bpercent/i.test(s)) bad.push(`${name}: ${s.slice(0, 90)}`);
    for (const line of tour.split('\n')) if (/\bpercent/i.test(line)) bad.push(`Tutorial.tsx: ${line.trim().slice(0, 90)}`);
    expect(bad).toEqual([]);
  });

  it('US spelling: color, center, labeled, normalize, gray', () => {
    const uk = /\b(colour|centre|labelled\b|normalis|grey\b|travelled|honour|favour|behaviour|organis|optimis|summaris|catalogue|licence|whilst|amongst)/i;
    const bad: string[] = [];
    for (const [name, src] of content) for (const s of literals(src)) if (uk.test(s)) bad.push(`${name}: ${s.slice(0, 90)}`);
    for (const line of tour.split('\n')) if (uk.test(line)) bad.push(`Tutorial.tsx: ${line.trim().slice(0, 90)}`);
    expect(bad).toEqual([]);
  });
  it('no "40K" shorthand in prose: write 40,000', () => {
    const bad: string[] = [];
    for (const u of course.units) {
      for (const l of u.levels) for (const s of prose(l)) if (/\b\d+K\b/.test(s)) bad.push(`${where(u, l)}: ${s.slice(0, 90)}`);
      for (const s of prose(u.launch)) if (/\b\d+K\b/.test(s)) bad.push(`${u.id}/launch: ${s.slice(0, 90)}`);
    }
    for (const line of tour.split('\n')) if (/>[^<]*\b\d+K\b/.test(line)) bad.push(`Tutorial.tsx: ${line.trim().slice(0, 90)}`);
    expect(bad).toEqual([]);
  });

  it('cutoffs and chances in prose are %, not 0.x decimals (THRESHOLD in code is exempt)', () => {
    const cut = /\b(cutoffs?|thresholds?|chances?)\b[^.;:]{0,24}?(?<![\d.])0\.\d+|(?<![\d.])0\.\d+\b[^.;:]{0,12}?\b(cutoffs?|thresholds?)\b/;
    const bad: string[] = [];
    for (const u of course.units) {
      for (const l of u.levels) for (const s of prose(l)) if (cut.test(s)) bad.push(`${where(u, l)}: ${s.slice(0, 110)}`);
      for (const s of prose(u.launch)) if (cut.test(s)) bad.push(`${u.id}/launch: ${s.slice(0, 110)}`);
    }
    expect(bad).toEqual([]);
  });

  it('first unit: every cast name comes with its role first, "the research scientist (Mirae)"', () => {
    // Roles as ui/Cast.tsx names them. Kept here so this test runs without the UI.
    const roles: Record<string, RegExp> = { Mirae: /research scientist/i, Tobi: /product engineer/i, Oskar: /finance partner/i, Yara: /model risk lead/i };
    const bad: string[] = [];
    const lowcode = course.units[0];
    for (const l of lowcode.levels) for (const s of prose(l)) for (const [name, role] of Object.entries(roles)) {
      const i = s.search(new RegExp(String.raw`\b${name}\b`));
      if (i < 0) continue;
      const before = s.slice(Math.max(0, i - 40), i);
      if (!(before.endsWith('(') && role.test(before))) bad.push(`${l.id}, ${name}: ${s.slice(0, 100)}`);
    }
    expect(bad).toEqual([]);
  });

  it('every level has a reflection question', () => {
    const missing = course.units.flatMap(u => u.levels.filter(l => !l.reflect?.trim()).map(l => where(u, l)));
    expect(missing).toEqual([]);
  });

  it('every reflection asks exactly one question', () => {
    const two = course.units.flatMap(u => u.levels.filter(l => (l.reflect ?? '').split('?').length - 1 !== 1).map(l => where(u, l)));
    expect(two).toEqual([]);
  });

  it('no reflection asks why a fix worked unless the level fixed something', () => {
    const bad = course.units.flatMap(u => u.levels.filter(l => /why did the fix/i.test(l.reflect ?? '')).map(l => where(u, l)));
    expect(bad).toEqual([]);
  });

  // Rules 8 and 9: a warm opening for every level, and every report explained in plain words.
  const sentences = (t: string) => (t.match(/[.!?](?=\s|$)/g) ?? []).length;
  const hyphenOk = new Set(Object.keys(glossary).filter(k => k.includes('-')).map(k => k.toLowerCase()));
  /** Dashes and hyphenated words, except glossary terms and names the explained line itself shows. */
  const dashes = (t: string, source = '') => [...t.matchAll(/[‒–—―]| - |\b[A-Za-z]+(?:-[A-Za-z]+)+\b/g)].map(m => m[0])
    .filter(w => !hyphenOk.has(w.toLowerCase()) && !source.includes(w));
  const incidents = () => course.units.flatMap(u => u.levels.flatMap(l => l.idea.incidents.map(v => [`${where(u, l)}/${v.id}`, v] as const)));

  it('every level opens with a warm brief of 2 to 4 sentences and at most 100 words', () => {
    // The recap sits on the Brief page, which has its own Start tap, so it is outside the Try it's 80 words before the first tap.
    const n = (t: string) => t.split(/\s+/).filter(Boolean).length;
    const bad = course.units.flatMap(u => u.levels.filter(l => { const k = sentences(l.brief ?? ''); return k < 2 || k > 4 || n(l.brief ?? '') > 100; })
      .map(l => `${where(u, l)}: ${sentences(l.brief ?? '')} sentences, ${n(l.brief ?? '')} words`));
    expect(bad).toEqual([]);
  });

  it('every incident report has a plain explanation of 1 to 3 sentences', () => {
    const bad = incidents().filter(([, v]) => { const n = sentences(v.plain ?? ''); return n < 1 || n > 3; }).map(([w, v]) => `${w}: ${sentences(v.plain ?? '')}`);
    expect(bad).toEqual([]);
  });

  it('every hook that is a raw log line comes with plain words', () => {
    const bad = course.units.flatMap(u => u.levels.filter(l => l.hookBy === 'ops' && !l.hookPlain?.trim()).map(l => where(u, l)));
    expect(bad).toEqual([]);
  });

  it('counts are written as digits: 2 days, not two days', () => {
    // Idioms and vague amounts stay words. [[id]] markers and single word ids are not prose.
    const WORD = /(?<![\w[])(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fifteen|twenty|thirty|forty|fifty)(?![\w\]])/i;
    const KEEP = /two 16 GB|twenty questions|a few (hundred|thousand)|three quarters|one or two|two cents/gi;
    const bad = prose(course).filter(t => t.includes(' ') && WORD.test(t.replace(KEEP, ''))).map(t => t.slice(0, 90));
    expect(bad).toEqual([]);
  });

  it('briefs and plain explanations use no dashes or hyphenated words', () => {
    const bad: string[] = [];
    for (const u of course.units) for (const l of u.levels) {
      for (const w of dashes(l.brief ?? '')) bad.push(`${where(u, l)} brief: ${w}`);
      for (const w of dashes(l.hookPlain ?? '', l.hook)) bad.push(`${where(u, l)} hookPlain: ${w}`);
    }
    for (const [w, v] of incidents()) for (const d of dashes(v.plain ?? '', v.report)) bad.push(`${w}: ${d}`);
    for (const u of course.units) for (const d of dashes(u.launch.recap ?? '')) bad.push(`${u.id} recap: ${d}`);
    expect(bad).toEqual([]);
  });

  it('every launch opens with a recap', () => {
    expect(course.units.filter(u => !u.launch.recap?.trim()).map(u => u.id)).toEqual([]);
  });

  // Rule 10: every question has one nudge toward the key ingredient, never the answer.
  const questions = () => course.units.flatMap(u => u.levels.flatMap(l => [
    [`${where(u, l)}/attempt`, l.idea.attempt, `${l.idea.attempt.setup} ${l.idea.attempt.ask}`] as const,
    ...l.idea.incidents.map(v => [`${where(u, l)}/${v.id}`, v, `${v.report} ${v.plain ?? ''} ${v.ask}`] as const),
  ]));
  const products = Object.keys(glossary).filter(k => /^[A-Z]/.test(k));
  const lower = (t: string) => t.toLowerCase();
  const has = (text: string, w: string) => new RegExp(String.raw`(?<![\w-])` + w.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + String.raw`(?![\w-])`, 'i').test(text);

  it('every attempt and incident has a nudge of 1 sentence', () => {
    const bad = questions().filter(([, q]) => sentences(q.nudge ?? '') !== 1).map(([w]) => w);
    expect(bad).toEqual([]);
  });

  // An option is read on its own, often after the report has scrolled away: "Lower, so few are missed" or
  // "Keep it" leaves the player asking "lower what?". Every option names the thing it changes.
  it('every option names what it changes: no bare "it" or bare "Lower," to open it', () => {
    const bad: string[] = [];
    for (const [w, q] of questions()) for (const o of q.options) {
      if (/^(Keep|Lower|Raise|Leave|Move|Drop|Push|Cut|Turn|Double|Halve|Add)\s+(it|them|this|that)\b/i.test(o.label)
        || /^(Lower|Higher|Fewer|More|Less|Smaller|Bigger|Larger|Earlier|Later|Sooner|Faster|Slower|Same)\s*,/i.test(o.label)) bad.push(`${w}: "${o.label}"`);
    }
    expect(bad).toEqual([]);
  });

  // The schedule is the game's job, not the player's reading: a miss is followed by a new incident, never by a
  // line saying it will be. The world does the telling (an incident from the cast, a shift on the rota).
  it('no screen narrates the review schedule ("comes back sooner", "spaced further out")', async () => {
    const f = await fs();
    const UI = path('../ui/');
    const bad: string[] = [];
    for (const n of f.readdirSync(UI).filter(x => x.endsWith('.tsx'))) {
      const src = stripComments(f.readFileSync(UI + n, 'utf8'));
      for (const m of src.matchAll(/comes? back (sooner|soon|later|first|a little)|spaced further|brings? (ideas|this idea|it) back|first pick (is the one|missed)|on purpose/gi)) bad.push(`${n}: ${m[0]}`);
    }
    expect(bad).toEqual([]);
  });

  it('no nudge repeats an option label or names a product only the options name', () => {
    const bad: string[] = [];
    for (const [w, q, scene] of questions()) {
      const nudge = q.nudge ?? '';
      if (!nudge) continue;
      for (const o of q.options) {
        if (lower(nudge).includes(lower(o.label))) bad.push(`${w}: label "${o.label}"`);
        const named = [...products.filter(p => has(o.label, p)), ...(o.label.match(/\b[A-Z][A-Z0-9]*(?:[._][A-Z0-9_]+)+\b/g) ?? [])];
        for (const p of named) if (has(nudge, p) && !has(scene, p)) bad.push(`${w}: names ${p}`);
      }
      for (const d of dashes(nudge, scene)) bad.push(`${w}: dash ${d}`);
    }
    expect([...new Set(bad)]).toEqual([]);
  });

  // Rules 11 and 12: every clue says what is being decided, and a phrase read either way gives both readings.
  it('every clue names its question, and an either phrase explains both readings', () => {
    const bad: string[] = [];
    for (const u of course.units) for (const l of u.levels) {
      const c = l.idea.clue;
      if (!/^What are we deciding\? \S/.test(c.question ?? '')) bad.push(`${where(u, l)}: question`);
      for (const d of dashes(c.question ?? '')) bad.push(`${where(u, l)}: dash ${d}`);
      for (const p of c.phrases) if (p.either && sentences(p.why) < 2) bad.push(`${where(u, l)}/${p.id}: either why needs both readings`);
    }
    expect(bad).toEqual([]);
  });

  // Try a similar one: every level has a practice case of the same kind, with new phrases, that holds together.
  it('every level has a practice clue case that is whole and new', () => {
    const bad: string[] = [];
    for (const u of course.units) for (const l of u.levels) {
      const c = l.idea.practice;
      if (!c) { bad.push(`${where(u, l)}: no practice`); continue; }
      if (!/^What are we deciding\? \S/.test(c.question ?? '')) bad.push(`${where(u, l)}: practice question`);
      const ids = [...c.scenario.matchAll(/\[\[(\w+)\]\]/g)].map(m => m[1]);
      const phraseIds = c.phrases.map(p => p.id);
      if (ids.length !== new Set(ids).size || ids.sort().join() !== [...phraseIds].sort().join()) bad.push(`${where(u, l)}: practice markers and phrases differ`);
      if (!c.phrases.some(p => p.owner) || !c.phrases.some(p => !p.owner)) bad.push(`${where(u, l)}: practice needs a phrase each way`);
      const old = new Set(l.idea.clue.phrases.map(p => p.text.toLowerCase()));
      for (const p of c.phrases) if (old.has(p.text.toLowerCase())) bad.push(`${where(u, l)}/${p.id}: practice phrase repeats the clue`);
      for (const t of [c.scenario, c.verdict, ...c.phrases.flatMap(p => [p.text, p.why])]) for (const d of dashes(t)) bad.push(`${where(u, l)}: practice dash ${d}`);
      if (c.scenario.split(/\s+/).length > 70) bad.push(`${where(u, l)}: practice scenario over 70 words`);
    }
    expect(bad).toEqual([]);
  });
});

// Plain words first, the exam term attached (voice.md, house style: exam words). A plain stand in is fine for a player
// with no ML background, as long as the exam term sits in the same text ("false alarms (false positives)") or a level
// the player has already finished taught it.
describe('voice: plain stand ins carry their exam term', () => {
  const STAND_INS: [RegExp, RegExp, string[]][] = [
    [/\bfalse alarms?\b/i, /\bfalse positives?\b/i, ['false positive']],
    [/\bcutoffs?\b/i, /\bthresholds?\b/i, ['threshold']],
    [/\bheld back\b/i, /\b(holdout|test set|validation set)\b/i, ['holdout', 'test set', 'validation set']],
  ];
  const order = ['tour', ...course.units.flatMap(u => u.levels.map(l => l.id))];

  it('every stand in has its exam term in the same text or taught on an earlier level', () => {
    const bad: string[] = [];
    for (const u of course.units) {
      // A unit's launch and change orders play after its last level.
      const blocks: [number, unknown][] = [...u.levels.map(l => [order.indexOf(l.id), l] as [number, unknown]),
        [order.indexOf(u.levels[u.levels.length - 1].id) + 0.5, [u.launch, u.changes ?? [], u.event ?? []]]];
      for (const [at, block] of blocks) for (const s of allStrings(block)) for (const [soft, exam, terms] of STAND_INS) {
        if (!soft.test(s) || exam.test(s)) continue;
        if (terms.some(t => namedAt[t] !== undefined && order.indexOf(namedAt[t]) < at)) continue;
        bad.push(s);
      }
    }
    expect(bad).toEqual([]);
  });
});
