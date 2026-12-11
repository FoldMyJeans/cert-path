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
/** The goal sentence stands on its own: what you need is named in it, never pointed at. "You need it to reach 0.78
 *  there" passed the phrase check above with nothing in the sentence for "it" and "there" to point at (playtest round 3,
 *  note 9). So the thing needed may not open with a pronoun or a pointing word, and no it or they comes before the goal. */
const DANGLING_OBJECT = /\byou (need|want)(?: to \w+)? (it|its|them|they|this|that|these|those)\b/i;
const PRONOUN_BEFORE_GOAL = /\b(it|its|they|them)\b.*\byou (need|want)\b/i;
/** "there" as a place word ("reach 0.78 there"), not "there is" or "there are". */
const DANGLING_THERE = /\bthere\b(?! (is|are|was|were)\b)/i;
/** A target number in the goal names its metric right before it ("test set AUC raised to 0.78", "recall back at 0.70"),
 *  so a decimal never stands alone (voice.md, house style: numbers). */
const METRIC = /\b(AUC|recall|precision|F1|agreement|RMSE|MAE|accuracy|score)\b[^.?!\d]{0,30}$/i;
const unnamedDecimal = (goal: string) => [...goal.matchAll(/\b0\.\d+/g)].some(m => !METRIC.test(goal.slice(0, m.index)));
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
  else if (DANGLING_OBJECT.test(goal) || PRONOUN_BEFORE_GOAL.test(goal) || DANGLING_THERE.test(goal)) bad.push(`goal sentence points at something it does not name: "${goal}"`);
  if (unnamedDecimal(goal)) bad.push(`goal sentence has a decimal without its metric: "${goal}"`);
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

  it('the goal check catches the round 3 failures', () => {
    const goal = (g: string) => problems({ id: 't', text: `A team trains a model. ${g} What should you do?`, ask: 'What should you do?' });
    expect(goal('You need it to reach 0.78 there.')).not.toEqual([]);
    expect(goal('You need it under 3 hours by the season launch.')).not.toEqual([]);
    expect(goal('Before it ships, you need to show it works.')).not.toEqual([]);
    expect(goal('You need the network\'s test set AUC raised to 0.78.')).toEqual([]);
    expect(goal('You need every parcel scaled at scoring exactly as it was in training.')).toEqual([]);
  });

  it('every stem is a short scenario, one goal sentence, then a short ask', () => {
    const bad = all.flatMap(s => problems(s).map(p => `${s.id}: ${p}`));
    expect(bad).toEqual([]);
  });
});
