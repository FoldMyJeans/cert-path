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
  const other = idea.incidents.filter(v => v.correct !== idea.attempt.correct);
  return [...other, ...idea.incidents.filter(v => !other.includes(v))].slice(0, n);
}
export const unitById = (c: Course, id: string): Unit | undefined => c.units.find(u => u.id === id);
