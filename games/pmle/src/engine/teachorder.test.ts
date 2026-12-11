import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { define } from '../content/glossary';
import { briefLooks } from '../content/looks-brief';
import { firstTaught, leaks, newTermsPerLevel, playOrder, words } from './teachorder';
import { TERM_BASELINE } from './term-budget';

// Teach before ask. The course is walked in play order (teachorder.ts) and every surface a player reads is checked:
// the Try it ask, options and play; the reveal and why not lines; Find the clue and its practice; the Done checks
// (exam check, true or false, reflection); every incident, as spaced review and in the practice check; and each launch
// brief, its checks, its parts and its change orders. A glossary term on any of them must have been taught on an
// earlier screen, or defined on this screen. Defined is stricter than named: a teach card in the box, or a sentence that
// says what the term is ("X is ...", "X, the ...", "X (the ...)", "A X ..."). A bare mention in a brief does not count.

// Seeded from the three blind playtests' unknown-terms lists (Dec 2026): words that decided an answer before the game
// taught them. Each must be a glossary term, so the walk below sees it wherever it appears.
const SEED = ['Private Service Connect', 'recall', 'precision', 'CI', 'CD', 'continuous training', 'drift score', 'data leakage',
  'Document AI', 'Form Parser', 'Spot VMs', 'checkpoint', 'LoRA', 'LLM judge', 'class weights', 'function calling', 'ARIMA_PLUS',
  'AUTO_CLASS_WEIGHTS', 'RunInference', 'RAG', 'training-serving skew', 'feature attribution', 'upsampling', 'Spark',
  'service account', 'Pub/Sub', 'point in time lookup', 'Cloud Build', 'prompt injection', 'rubric based metrics', 'false positive',
  'matrix factorization', 'Model Garden', 'adapter', 'embedding', 'Compute Engine', 'container', 'regression', 'PR AUC', 'grounding',
  // Round 2 (Dec 2026).
  'RMSLE', 'NaN', 'regularization', 'TRANSFORM', 'Artifact Registry', 'Sensitive Data Protection'];

/** At most this many terms first taught on one screen, a term and its plural counted once. The target is 2. */
const NEW_TERMS_PER_SCREEN = 5;
/** A Brief page names at most 2, and a Try it at most 2. */
const NEW_TERMS_PER_BRIEF = 2;
const NEW_TERMS_PER_TRY = 2;
/** A review case can come back from any earlier level, so its box may hold one more. */
const NEW_TERMS_PER_CASE = 6;
/** New terms per level, as newTermsPerLevel (teachorder.ts) counts them: every glossary term named anywhere on a level's
 *  own screens or on any of its incident variants that no earlier screen named, a term and its variants once. This is
 *  stricter than the "First to teach" list in docs/teaching-index.md, which is the glossary's own label per term and can
 *  be moved without touching the content. A level takes 5 to 8 minutes, and a player with no ML background holds about
 *  7 new ideas at once, give or take 2: 9 is the top of that range. Levels still over it sit in term-budget.ts. */
const NEW_TERMS_PER_LEVEL = 9;
/** Lower only: the sum of the baseline in term-budget.ts when it was last cut (2026-12-11, 138 over 10 levels). */
const BASELINE_SUM = 138;
/** An incident shows its plain telling first in units 1 and 2 and its raw report first from unit 3 (ui/firstMeet.ts).
 *  What leads, plus the ask, is read before the first tap and must fit the exam stem budget (examstem.test.ts). */
const WORDS_BEFORE_INCIDENT_TAP = 110;
/** The plain telling is a gloss, not a second report: at most 90 words, with a target of 60. */
const PLAIN_MAX = 90;
const PLAIN_TARGET = 60;
/** Lower only. Ratchet: plain tellings over the 60 word target, 172 of 378 on 2026-12-11. Lower it as they are cut;
 *  the test below fails if it is raised. */
const PLAIN_OVER_TARGET = 172;
/** At most this many words before the first tap on a Try it: the box, the setup, the ask and a play's prompt. */
const WORDS_BEFORE_TAP = 80;

describe('teach before ask', () => {
  it('every tool a Brief page names is one of its level\'s pictured tools', () => {
    const levels = new Map(course.units.flatMap(u => u.levels).map(l => [l.id, l]));
    const miss = Object.entries(briefLooks).flatMap(([id, names]) => names.filter(n => !levels.get(id)?.idea.attempt.look?.some(k => k.name === n && k.brief)).map(n => `${id}: ${n}`));
    expect(miss).toEqual([]);
  });

  it('every seed word from the playtests is a glossary term', () => {
    expect(SEED.filter(w => !define(w))).toEqual([]);
  });

  it('no screen uses a term before a screen defines it', () => {
    expect(leaks(course)).toEqual([]);
  });

  it(`no screen teaches more than ${NEW_TERMS_PER_SCREEN} new terms, a Brief ${NEW_TERMS_PER_BRIEF}, a Try it ${NEW_TERMS_PER_TRY}, a review case ${NEW_TERMS_PER_CASE}`, () => {
    const cap = (id: string) => (id.startsWith('incident ') ? NEW_TERMS_PER_CASE : id.endsWith(' brief') ? NEW_TERMS_PER_BRIEF
      : id.endsWith(' try it') ? NEW_TERMS_PER_TRY : NEW_TERMS_PER_SCREEN);
    const over = [...firstTaught(course)].map(([id, t]) => [id, t] as const).filter(([id, t]) => t.length > cap(id));
    expect(over.map(([id, t]) => `${id}: ${t.join(', ')}`)).toEqual([]);
  });

  it(`no level names more than ${NEW_TERMS_PER_LEVEL} new terms, incidents included, or more than its baseline`, () => {
    const per = newTermsPerLevel(course);
    const over = [...per].filter(([id, t]) => t.length > (TERM_BASELINE[id] ?? NEW_TERMS_PER_LEVEL));
    expect(over.map(([id, t]) => `${id} ${t.length}: ${t.join(', ')}`)).toEqual([]);
  });

  it('the term baseline only shrinks: each entry is still over budget and equals what the level names today', () => {
    const per = newTermsPerLevel(course);
    const stale = Object.entries(TERM_BASELINE).filter(([id, n]) => n <= NEW_TERMS_PER_LEVEL || (per.get(id)?.length ?? 0) !== n)
      .map(([id, n]) => `${id}: baseline ${n}, names ${per.get(id)?.length ?? 0}`);
    expect(stale).toEqual([]);
    expect(Object.values(TERM_BASELINE).reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(BASELINE_SUM);
    expect(NEW_TERMS_PER_LEVEL).toBeLessThanOrEqual(9);
  });

  it(`no incident shows more than ${WORDS_BEFORE_INCIDENT_TAP} words before the first tap, and its plain telling stays short`, () => {
    const all = course.units.flatMap((u, i) => u.levels.flatMap(l => l.idea.incidents.map(v => ({ v, plainFirst: i < 2 && !!v.plain }))));
    const lead = ({ v, plainFirst }: (typeof all)[number]) => words(`${plainFirst ? v.plain : v.report} ${v.ask}`);
    expect(all.filter(x => lead(x) > WORDS_BEFORE_INCIDENT_TAP).map(x => `${x.v.id}: ${lead(x)}`)).toEqual([]);
    expect(all.filter(({ v }) => words(v.plain ?? '') > PLAIN_MAX).map(({ v }) => `${v.id}: ${words(v.plain!)}`)).toEqual([]);
    expect(all.filter(({ v }) => words(v.plain ?? '') > PLAIN_TARGET).length).toBeLessThanOrEqual(PLAIN_OVER_TARGET);
  });

  it('the plain telling ratchet only goes down: at or below its value on 2026-12-11', () => {
    expect(PLAIN_OVER_TARGET).toBeLessThanOrEqual(172);
  });

  it(`no Try it has more than ${WORDS_BEFORE_TAP} words before the first tap`, () => {
    const over = playOrder(course).filter(s => s.beforeTap && words(s.beforeTap) > WORDS_BEFORE_TAP).map(s => `${s.id}: ${words(s.beforeTap!)}`);
    expect(over).toEqual([]);
  });
});
