import type { Course, Level } from './types';
import { glossary, termPattern } from '../content/glossary';

/** Words the "How a model learns" tour shows before naming them, so no level needs to introduce them again. */
export const TOUR_TERMS = ['model', 'example', 'feature', 'features', 'label', 'training', 'prediction', 'overfitting', 'held back rows', 'test set', 'par'];

const canon = new Map(Object.keys(glossary).map(k => [k.toLowerCase(), k]));

/** Everything a level shows a player before its Done step, as one string. */
export function levelText(l: Level): string {
  const a = l.idea.attempt;
  const clue = l.idea.clue.scenario.replace(/\[\[(\w+)\]\]/g, (_, id) => l.idea.clue.phrases.find(p => p.id === id)?.text ?? '');
  return [l.hook, a.setup, a.ask, ...a.options.map(o => `${o.label}. ${o.consequence}`), a.why, clue].join(' ');
}

export function termsIn(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(new RegExp(termPattern.source, 'gi'))) {
    const k = canon.get(m[1].toLowerCase());
    if (k && !out.includes(k)) out.push(k);
  }
  return out;
}

/** What a level's brief and first ask show before the options. */
export function briefText(l: Level): string {
  return [l.hook, l.idea.attempt.setup, l.idea.attempt.ask].join(' ');
}

/**
 * For each level, the glossary terms its brief is the first in the course to use.
 * Words seen anywhere in an earlier level count as met. Option labels define their own terms where they appear.
 */
export function newWords(course: Course): Map<string, string[]> {
  const seen = new Set(TOUR_TERMS.map(t => t.toLowerCase()));
  const out = new Map<string, string[]>();
  for (const u of course.units) for (const l of u.levels) {
    out.set(l.id, termsIn(briefText(l)).filter(t => !seen.has(t.toLowerCase())));
    termsIn(levelText(l)).forEach(t => seen.add(t.toLowerCase()));
  }
  return out;
}
