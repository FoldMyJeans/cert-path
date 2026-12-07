import type { Course, Idea, IncidentVariant, Level, Unit } from './types';

// A course is units in order. Level ids and idea ids are unique across the whole course.

export const levelsOf = (c: Course): Level[] => c.units.flatMap(u => u.levels);
export const unitOfLevel = (c: Course, levelId: string): Unit | undefined => c.units.find(u => u.levels.some(l => l.id === levelId));
/** The level an idea belongs to, the tour included, so the tutorial's idea can come back as an incident. */
export const levelOfIdea = (c: Course, ideaId: string): Level | undefined => [...(c.tour ? [c.tour] : []), ...levelsOf(c)].find(l => l.idea.id === ideaId);
/**
 * Two new cases of a level's own idea, played right after Try it: variants whose answer differs from Try it's,
 * so the player meets the idea's reach (a new product, a reversal) in the level itself, not only by luck in recall.
 */
export function newCases(idea: Idea, n = 2): IncidentVariant[] {
  // The idea's own must-meet cases first, then cases whose answer differs from Try it, up to at least n.
  const must = (idea.cases ?? []).map(id => idea.incidents.find(v => v.id === id)!).filter(Boolean);
  const other = idea.incidents.filter(v => v.correct !== idea.attempt.correct && !must.includes(v));
  const rest = idea.incidents.filter(v => !must.includes(v) && !other.includes(v));
  return [...must, ...other, ...rest].slice(0, Math.max(n, must.length));
}
export const unitById = (c: Course, id: string): Unit | undefined => c.units.find(u => u.id === id);
