import { describe, expect, it } from 'vitest';
import { course } from '../content/course';
import { define } from '../content/glossary';
import { firstTaught, leaks, playOrder, words } from './teachorder';

// Teach before ask. The course is walked in play order (teachorder.ts) and every surface a player reads is checked:
// the Try it ask, options and play; the reveal and why not lines; Find the clue and its practice; the Done checks
// (exam check, true or false, reflection); every incident, as spaced review and in the practice check; and each launch
// brief, its checks, its parts and its change orders. A glossary term on any of them must have been taught on an
// earlier screen, or in this screen's scene or "New on this page" box.

// Seeded from the three blind playtests' unknown-terms lists (Dec 2026): words that decided an answer before the game
// taught them. Each must be a glossary term, so the walk below sees it wherever it appears.
const SEED = ['Private Service Connect', 'recall', 'precision', 'CI', 'CD', 'continuous training', 'drift score', 'data leakage',
  'Document AI', 'Form Parser', 'Spot VMs', 'checkpoint', 'LoRA', 'LLM judge', 'class weights', 'function calling', 'ARIMA_PLUS',
  'AUTO_CLASS_WEIGHTS', 'RunInference', 'RAG', 'training-serving skew', 'feature attribution', 'upsampling', 'Spark',
  'service account', 'Pub/Sub', 'point in time lookup', 'Cloud Build', 'prompt injection', 'rubric based metrics', 'false positive',
  'matrix factorization', 'Model Garden', 'adapter', 'embedding', 'Compute Engine', 'container', 'regression', 'PR AUC', 'grounding'];

/** At most this many terms first taught on one screen, a term and its plural counted once. */
const NEW_TERMS_PER_SCREEN = 5;
/** A review case can come back from any earlier level, so its box may hold one more. */
const NEW_TERMS_PER_CASE = 6;
/** At most this many words before the first tap on a Try it: the box, the setup and the ask. */
const WORDS_BEFORE_TAP = 130;

describe('teach before ask', () => {
  it('every seed word from the playtests is a glossary term', () => {
    expect(SEED.filter(w => !define(w))).toEqual([]);
  });

  it('no screen uses a term before a screen teaches it', () => {
    expect(leaks(course)).toEqual([]);
  });

  it(`no screen teaches more than ${NEW_TERMS_PER_SCREEN} new terms, a review case ${NEW_TERMS_PER_CASE}`, () => {
    const cap = (id: string) => (id.startsWith('incident ') ? NEW_TERMS_PER_CASE : NEW_TERMS_PER_SCREEN);
    const over = [...firstTaught(course)].map(([id, t]) => [id, t] as const).filter(([id, t]) => t.length > cap(id));
    expect(over.map(([id, t]) => `${id}: ${t.join(', ')}`)).toEqual([]);
  });

  it(`no Try it has more than ${WORDS_BEFORE_TAP} words before the first tap`, () => {
    const over = playOrder(course).filter(s => s.beforeTap && words(s.beforeTap) > WORDS_BEFORE_TAP).map(s => `${s.id}: ${words(s.beforeTap!)}`);
    expect(over).toEqual([]);
  });
});
