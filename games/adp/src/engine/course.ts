import type { Course, Level, Unit } from './types';

// A course is units in order. Level ids and idea ids are unique across the whole course.

export const levelsOf = (c: Course): Level[] => c.units.flatMap(u => u.levels);
export const unitOfLevel = (c: Course, levelId: string): Unit | undefined => c.units.find(u => u.levels.some(l => l.id === levelId));
/** The level an idea belongs to, the tour included, so the tutorial's idea can come back as an incident. */
export const levelOfIdea = (c: Course, ideaId: string): Level | undefined => [...(c.tour ? [c.tour] : []), ...levelsOf(c)].find(l => l.idea.id === ideaId);
export const unitById = (c: Course, id: string): Unit | undefined => c.units.find(u => u.id === id);
