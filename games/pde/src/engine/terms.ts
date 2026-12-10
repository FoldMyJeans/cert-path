import type { Course, Level } from './types';
import { glossary, termPattern } from '../content/glossary';

/** Words the "How data moves" tour shows before naming them, so no level needs to introduce them again. */
export const TOUR_TERMS = ['topic', 'subscription', 'Pub/Sub', 'BigQuery', 'retention'];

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

/** The brief and the option labels: everything a player reads before the first pick. */
export function beforePickText(l: Level): string {
  return [briefText(l), ...l.idea.attempt.options.map(o => o.label)].join(' ');
}

/**
 * For each level, the glossary terms that its brief or its options are the first in the course to use, so the
 * level opens by saying what they mean, before the first pick. Words seen anywhere in an earlier level count as met.
 */
export function newWords(course: Course): Map<string, string[]> {
  const seen = new Set(TOUR_TERMS.map(t => t.toLowerCase()));
  const out = new Map<string, string[]>();
  for (const u of course.units) for (const l of u.levels) {
    // The brief's own words first, then the options' while there is room: four at most, so the list stays a glance.
    // An option term left out still has its Terms line under the options.
    const fresh = (ts: string[]) => ts.filter(t => !seen.has(t.toLowerCase()));
    const brief = fresh(termsIn(briefText(l)));
    const more = fresh(termsIn(beforePickText(l))).filter(t => !brief.includes(t));
    // A word comes before the longer words built on it: "windows" before "fixed windows".
    const base = (t: string) => more.filter(o => o !== t && o.toLowerCase().includes(t.toLowerCase())).length;
    more.sort((a, b) => base(b) - base(a));
    out.set(l.id, [...brief, ...more].slice(0, Math.max(4, brief.length)));
    termsIn(levelText(l)).forEach(t => seen.add(t.toLowerCase()));
  }
  return out;
}
