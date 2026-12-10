import type { Teach, Unit } from '../engine/types';
import { teachLowcode } from './teach-lowcode';
import { teachData } from './teach-data';
import { teachTrain } from './teach-train';
import { teachServe } from './teach-serve';
import { teachPipeline } from './teach-pipeline';
import { teachMonitor } from './teach-monitor';

// "New on this page" for incidents and launch briefs: the terms a case or a brief is the first in the course to need,
// each with an everyday comparison, shown above the report. Keyed by incident id, or by unit id for a launch.
// Neutral by rule, as the Try it pictures are: a comparison never words the right option (teachorder.test.ts).

export const teach: Record<string, Teach[]> = { ...teachLowcode, ...teachData, ...teachTrain, ...teachServe, ...teachPipeline, ...teachMonitor };

/** Puts each box on its incident and on the unit's launch. */
export function withTeach(u: Unit): Unit {
  return {
    ...u,
    launch: { ...u.launch, teach: teach[u.id] ?? u.launch.teach },
    levels: u.levels.map(l => ({ ...l, idea: { ...l.idea, incidents: l.idea.incidents.map(v => ({ ...v, teach: teach[v.id] ?? v.teach })) } })),
  };
}
