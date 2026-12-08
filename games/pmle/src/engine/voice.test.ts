import { beforeAll, describe, expect, it } from 'vitest';
import { course } from '../content/course';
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
});
