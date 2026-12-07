import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { facts } from '../content/facts';
import { coverage, coverageMarkdown, incidentCoverage, objectives } from '../content/coverage';

// No @types/node in this project: load fs at run time, untyped.
const fs = async (): Promise<{ readFileSync(p: string, e: string): string; writeFileSync(p: string, s: string): void; existsSync(p: string): boolean }> =>
  (await import(/* @vite-ignore */ ['node', 'fs'].join(':'))) as never;
const DOC = new URL('../../docs/coverage.md', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};

describe('exam guide coverage', () => {
  const ideas = [course.tour!.idea, ...course.units.flatMap(u => u.levels.map(l => l.idea))];
  const incidents = new Set(ideas.flatMap(i => i.incidents.map(x => x.id)));
  const all = new Set(objectives());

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

  it('every one of the 11 objectives is taught somewhere', () => {
    const hit = new Set([...Object.values(coverage), ...Object.values(incidentCoverage)].flat());
    expect([...all].filter(o => !hit.has(o))).toEqual([]);
    expect(all.size).toBe(11);
  });

  it('docs/coverage.md matches the map', async () => {
    const f = await fs();
    const md = coverageMarkdown(course);
    if (env.UPDATE_DOCS) f.writeFileSync(DOC, md);
    expect(f.readFileSync(DOC, 'utf8').replace(/\r\n/g, '\n')).toBe(md);
  });
});

describe('fact freshness', () => {
  it('every fact was checked against its source in the last 180 days', () => {
    // Fails on purpose once a fact goes stale: recheck the source, update the claim and the date.
    const now = Date.now();
    const old = facts.filter(f => (now - new Date(f.checked).getTime()) / 86400000 > 180).map(f => `${f.id} (${f.checked})`);
    expect(old, 'recheck these facts against their sources').toEqual([]);
  });
  it('every fact cites a Google, Beam or Airflow source', () => {
    for (const f of facts) expect(/^https:\/\/(docs\.cloud\.google\.com|cloud\.google\.com|beam\.apache\.org|airflow\.apache\.org|services\.google\.com)\//.test(f.source), `${f.id}: ${f.source}`).toBe(true);
  });
});
