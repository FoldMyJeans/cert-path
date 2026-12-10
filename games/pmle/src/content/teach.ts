import type { Course, Teach } from '../engine/types';
import { termsIn } from '../engine/terms';
import { definedIn, incidentScreen, launchScreen, levelScreens, stem } from '../engine/teachorder';
import { teachLowcode } from './teach-lowcode';
import { teachData } from './teach-data';
import { teachTrain } from './teach-train';
import { teachServe } from './teach-serve';
import { teachPipeline } from './teach-pipeline';
import { teachMonitor } from './teach-monitor';

// "New on this page" for incidents and launch briefs. Each term has one everyday comparison, written once and keyed
// here by the case that first needed it. A case's box holds every term it uses that no level, and no launch before
// it, has taught: which incident variant a player meets is chosen at review time, so a case never relies on another
// case's box. Neutral by rule, as the Try it pictures are: a comparison never words the right option.

const all: Teach[] = Object.values({ ...teachLowcode, ...teachData, ...teachTrain, ...teachServe, ...teachPipeline, ...teachMonitor }).flat();

/** The comparison for each term, by the term's stem: "token" and "tokens" share one. */
export const teachFor = new Map<string, Teach>();
for (const k of all) for (const term of termsIn(k.name)) if (!teachFor.has(stem(term))) teachFor.set(stem(term), k);

/** The box for a text: the comparisons for the terms it uses that are not in `taught`, in the order they appear. */
function box(text: string, taught: Set<string>): Teach[] | undefined {
  const out: Teach[] = [];
  for (const term of termsIn(text)) {
    const k = teachFor.get(stem(term));
    if (!taught.has(stem(term)) && k && !out.includes(k)) out.push(k);
  }
  return out.length ? out : undefined;
}

/** Puts a box on every incident and launch brief that needs one, walking the course in play order. */
export function withBoxes(c: Course): Course {
  const taught = new Set<string>();
  const met = new Set<string>();
  const units = c.units.map(u => {
    const levels = u.levels.map(l => {
      const fresh = (l.idea.attempt.look ?? []).filter(k => !met.has(k.name.toLowerCase()));
      for (const k of l.idea.attempt.look ?? []) met.add(k.name.toLowerCase());
      for (const s of levelScreens(l, fresh)) definedIn(s).forEach(t => taught.add(stem(t)));
      const incidents = l.idea.incidents.map(v => ({ ...v, teach: box(incidentScreen(v).use, taught) }));
      return { ...l, idea: { ...l.idea, incidents } };
    });
    const teach = box(launchScreen(u).use, taught);
    termsIn(launchScreen(u).use).forEach(t => taught.add(stem(t)));
    return { ...u, levels, launch: { ...u.launch, teach } };
  });
  return { ...c, units };
}
