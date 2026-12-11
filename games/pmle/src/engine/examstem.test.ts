import { describe, expect, it } from 'vitest';
import { course } from '../content/course';

// Every exam style question reads like a Google Cloud exam item: a short scenario, then ONE goal sentence that says
// what you need to predict or decide (and what to optimize), then a short ask. The goal is never spread through the story ("what is the ask?").
// Covered: the Done exam checks, every incident (spaced review, the section check and the practice check pool draw from
// them), and the Try it asks that are plain multiple choice (no play).

/** The goal sentence is the player's own goal, "You need ..." or "You want ...", so it names what to predict or decide.
 *  A rule about someone else ("the bed office must book ...") or a constraint alone ("rows must not leave BigQuery")
 *  passes the old loose check but leaves the player asking what the question is (playtest round 3, note 9). */
const GOAL = /\byou (need|want)\b/i;
/** "You need nothing to ...", "You want no ...": a constraint dressed as a goal. */
const CONSTRAINT_ONLY = /\byou (need|want) (not|no|nothing|never)\b/i;
/** An evaluation number is named by its metric (AUC, recall), never as a bare "score" (playtest round 3, note 11:
 *  "what does 1 score mean?"). A model's own output per row may still be called a score. */
const BARE_SCORE = /\b(one|test|test set|live|overall|training|evaluation|honest|release|best|fold) scores?\b|\bscored? (best|well|higher|lower|\d)/i;
/** About the length of a real exam stem. */
const MAX_WORDS = 110;
/** The ask is one short line: "What should you do?", "Which model should you use?". */
const MAX_ASK_WORDS = 12;

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
/** Sentences, split after . ? or ! followed by a space. Decimals and ids such as gs://a.b do not split. */
const sentences = (s: string) => s.trim().split(/(?<=[.?!])\s+(?=[A-Z0-9"'$(])/).filter(Boolean);

interface Stem { id: string; text: string; ask: string }

function stems(): Stem[] {
  const out: Stem[] = [];
  for (const u of course.units) for (const l of u.levels) {
    const c = l.idea.check;
    if (c) {
      const parts = sentences(c.ask);
      out.push({ id: `check ${l.id}`, text: c.ask, ask: parts[parts.length - 1] ?? '' });
    }
    const a = l.idea.attempt;
    if (!a.play) out.push({ id: `try it ${l.id}`, text: `${a.setup} ${a.ask}`, ask: a.ask });
    for (const v of l.idea.incidents) out.push({ id: `incident ${v.id}`, text: `${v.report} ${v.ask}`, ask: v.ask });
  }
  return out;
}

function problems(s: Stem): string[] {
  const bad: string[] = [];
  const ask = s.ask.trim();
  if (!ask.endsWith('?')) bad.push('ask does not end in "?"');
  if (sentences(ask).length !== 1) bad.push('ask is more than one sentence');
  if (words(ask) > MAX_ASK_WORDS) bad.push(`ask is ${words(ask)} words`);
  const parts = sentences(s.text);
  const goal = parts[parts.length - 2] ?? '';
  if (!GOAL.test(goal)) bad.push(`no "You need / You want" goal sentence before the ask: "${goal}"`);
  else if (CONSTRAINT_ONLY.test(goal)) bad.push(`goal sentence states only a constraint: "${goal}"`);
  const bare = s.text.match(BARE_SCORE);
  if (bare) bad.push(`names a score without its metric: "${bare[0]}"`);
  if (words(s.text) > MAX_WORDS) bad.push(`stem is ${words(s.text)} words`);
  return bad;
}

describe('exam style stems', () => {
  const all = stems();

  it('finds the questions', () => {
    expect(all.filter(s => s.id.startsWith('check ')).length).toBeGreaterThan(20);
    expect(all.filter(s => s.id.startsWith('incident ')).length).toBeGreaterThan(300);
    expect(all.filter(s => s.id.startsWith('try it ')).length).toBeGreaterThan(5);
  });

  it('every stem is a short scenario, one goal sentence, then a short ask', () => {
    const bad = all.flatMap(s => problems(s).map(p => `${s.id}: ${p}`));
    expect(bad).toEqual([]);
  });
});
