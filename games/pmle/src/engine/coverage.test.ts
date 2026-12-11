import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { facts } from '../content/facts';
import { bullets, coverage, coverageMarkdown, incidentCoverage, guide } from '../content/coverage';

// No @types/node in this project: load fs at run time, untyped.
const fs = async (): Promise<{ readFileSync(p: string, e: string): string; writeFileSync(p: string, s: string): void; existsSync(p: string): boolean }> =>
  (await import(/* @vite-ignore */ ['node', 'fs'].join(':'))) as never;
const DOC = new URL('../../docs/coverage.md', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};

describe('exam guide coverage', () => {
  const ideas = course.units.flatMap(u => u.levels.map(l => l.idea));
  const incidents = new Set(ideas.flatMap(i => i.incidents.map(x => x.id)));
  const all = new Set(bullets());

  it('every level maps to real objectives, and nothing in the map is stale', () => {
    for (const i of ideas) {
      expect(coverage[i.id]?.length, `map ${i.id}`).toBeGreaterThan(0);
      for (const o of coverage[i.id]) expect(all.has(o), `${i.id}: ${o}`).toBe(true);
    }
    for (const id of Object.keys(coverage)) expect(ideas.some(i => i.id === id), `stale idea ${id}`).toBe(true);
    for (const [id, os] of Object.entries(incidentCoverage)) {
      expect(incidents.has(id), `stale incident ${id}`).toBe(true);
      for (const o of os) expect(all.has(o)).toBe(true);
    }
  });

  it('every one of the 14 objectives and 52 bullets is taught by a level or an incident', () => {
    const hit = new Set([...Object.values(coverage), ...Object.values(incidentCoverage)].flat());
    expect([...all].filter(o => !hit.has(o)), 'bullets nobody teaches').toEqual([]);
    expect(all.size).toBe(52);
    expect(guide.flatMap(g => Object.keys(g.objectives)).length).toBe(14);
    expect(guide.map(g => g.weight)).toEqual([13, 16, 21, 20, 18, 13]);
  });

  it('each section gets levels in step with its weight on the exam', () => {
    const levels = course.units.map(u => u.levels.length);
    const total = levels.reduce((a, b) => a + b, 0);
    guide.forEach((g, i) => expect(Math.abs(levels[i] / total * 100 - g.weight), g.section).toBeLessThan(6));
  });

  it('docs/coverage.md matches the map', async () => {
    const f = await fs();
    const md = coverageMarkdown(course);
    if (env.UPDATE_DOCS) f.writeFileSync(DOC, md);
    expect(f.readFileSync(DOC, 'utf8').replace(/\r\n/g, '\n')).toBe(md);
  });
});

describe('fact freshness', () => {
  it('no fact is more than 365 days past its check (rows past 180 days are listed as a warning)', () => {
    // Re-check warned rows in small monthly batches so a whole branch never goes stale on one day (docs/process.md).
    const now = Date.now();
    const age = (f: { checked: string }) => (now - new Date(f.checked).getTime()) / 86400000;
    const warn = facts.filter(f => age(f) > 180 && age(f) <= 365).map(f => `${f.id} (${f.checked})`);
    if (warn.length) console.warn(`Recheck soon, over 180 days: ${warn.join(', ')}`);
    const old = facts.filter(f => age(f) > 365).map(f => `${f.id} (${f.checked})`);
    expect(old, 'recheck these facts against their sources').toEqual([]);
  });
  it('every fact cites a Google, Beam, Airflow or Kubeflow source', () => {
    for (const f of facts) expect(/^https:\/\/(docs\.cloud\.google\.com|cloud\.google\.com|developers\.google\.com|beam\.apache\.org|airflow\.apache\.org|kubeflow\.org|services\.google\.com)\//.test(f.source), `${f.id}: ${f.source}`).toBe(true);
  });
});
