import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import type { Clue, IncidentVariant, Level } from './types';

// Writes every question screen of every level as plain text, one level per section, for the reading loop in
// docs/qa-map.md: the question as shown, then the options as shown. Only writes when QA_DUMP names a file:
//   QA_DUMP=C:/path/out.md npx vitest run games/pmle/src/engine/qadump.test.ts
// A level id in QA_LEVEL limits it to that level.

const fs = async (): Promise<{ writeFileSync(p: string, s: string): void }> =>
  (await import(/* @vite-ignore */ ['node', 'fs'].join(':'))) as never;
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};

const clueText = (c: Clue, head: string): string[] => [
  `### ${head}`,
  `Q: ${c.question ?? '(no question line)'}`,
  `Case: ${c.scenario.replace(/\[\[(\w+)\]\]/g, (_, id) => `[${c.phrases.find(p => p.id === id)?.text ?? '?'}]`)}`,
  ...c.phrases.map(p => `- "${p.text}": ${p.owner ? `decides (${p.owner}${p.alt ? `/${p.alt}` : ''})` : 'decoy'}${p.either ? ', either' : ''}. ${p.why}`),
  `Verdict: ${c.verdict}`,
];

const incText = (v: IncidentVariant): string[] => [
  `### Incident ${v.id}${v.exam ? ' (exam)' : ''}`,
  `Report: ${v.report}`,
  `Q: ${v.ask}`,
  ...v.options.map(o => `- ${o.id === v.correct || o.id === v.also ? '[R] ' : ''}${o.label}`),
];

export function levelScreens(l: Level): string {
  const a = l.idea.attempt;
  const r = l.reflectOptions;
  return [
    `## ${l.id}: ${l.title}`,
    `### Try it`,
    `Setup: ${a.setup}`,
    `Q: ${a.ask}`,
    ...a.options.map(o => `- ${o.id === a.correct ? '[R] ' : ''}${o.label}`),
    ...clueText(l.idea.clue, 'Find the clue'),
    ...(l.idea.practice ? clueText(l.idea.practice, 'Practice clue') : []),
    `### The question (reflect)`,
    `Q: ${l.reflect ?? '(default)'}`,
    ...(r ? [`- [R] ${r.right}`, ...r.wrong.map(w => `- ${w.text}`)] : ['(no own options)']),
    ...l.idea.incidents.flatMap(incText),
    '',
  ].join('\n');
}

describe('qa dump', () => {
  it('writes the question screens when asked', async () => {
    const out = env.QA_DUMP;
    const only = env.QA_LEVEL;
    const levels = course.units.flatMap(u => u.levels).filter(l => !only || l.id === only);
    expect(levels.length).toBeGreaterThan(0);
    if (!out) return;
    (await fs()).writeFileSync(out, levels.map(levelScreens).join('\n'));
  });
});
