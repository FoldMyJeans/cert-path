import { course } from '../content/course';
import type { Look } from '../engine/types';

// What a player has met by a given level, worked out from the course order, never from the save: a replay of an
// early level still pictures its tools, and a player who skipped ahead is not treated as having met them.

const norm = (s: string) => s.toLowerCase().trim();

/** For each Try it (by its shuffle key), the pictured tools it is the first level to show. */
const firstAt = new Map<string, Look[]>();
/** Every pictured tool in the course, for wrong answers in the "what comes out" tap. */
export const allLooks: Look[] = [];
/** Each incident's unit, as its place in the course: 0 is the first unit. */
const incidentUnit = new Map<string, number>();

{
  const met = new Set<string>();
  course.units.forEach((u, ui) => {
    for (const l of u.levels) {
      const a = l.idea.attempt;
      const fresh = (a.look ?? []).filter(k => !met.has(norm(k.name)));
      for (const k of a.look ?? []) { if (!met.has(norm(k.name))) allLooks.push(k); met.add(norm(k.name)); }
      firstAt.set(a.key ?? l.idea.id, fresh);
      for (const v of l.idea.incidents) if (!incidentUnit.has(v.id)) incidentUnit.set(v.id, ui);
    }
  });
}

/** The tools this Try it shows for the first time in the course. Empty when every one was met in an earlier level. */
export const newLooks = (qkey: string): Look[] => firstAt.get(qkey) ?? [];

/** The new tools the Brief page names, so the Try it box can stay at two. */
export const briefLooks = (qkey: string): Look[] => newLooks(qkey).filter(k => k.brief);
/** The new tools the Try it page names before the pick. */
export const tryLooks = (qkey: string): Look[] => newLooks(qkey).filter(k => !k.brief);

/** Units 1 and 2 tell an incident in plain words first; from unit 3 on, the raw report leads. */
export const rawReportFirst = (incidentId: string): boolean => (incidentUnit.get(incidentId) ?? 0) >= 2;

/** Whether a piece of text names this tool, so its picture can sit beside it. */
export const names = (text: string, l: Look): boolean => norm(text).includes(norm(l.name));
