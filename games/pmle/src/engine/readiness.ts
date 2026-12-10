// Practice readiness by exam section: the game's own estimate, from practice checks and recall. It is not an
// official score and it does not predict the exam. It reads the save and changes nothing.
import type { Course } from './types';
import type { GameState } from './game';
import { SECTIONS } from './record';
import { strength } from './recall';

/** A section reads ready at this share. Every section ready offers a full practice check. */
export const READY = 0.7;
/** The newest answers in a section that count: older checks fall out as new ones come in. */
export const CHECK_WINDOW = 10;
/** Answers in a section before its check score counts in full. Fewer count for less, so one lucky pick moves little. */
export const CHECK_FULL = 5;
/** How the two parts weigh: checks show exam style answering, recall shows the ideas are still there. */
export const WEIGHT = { check: 0.6, recall: 0.4 };

export interface SectionReadiness {
  unitId: string;
  section: string;
  weight: number;
  /** 0 to 1. */
  score: number;
  /** Right and asked among the newest CHECK_WINDOW answers in this section. */
  checkRight: number;
  checkAsked: number;
  /** Ideas learned of the unit's ideas, and their mean recall now, 0 to 1 (0 before any). */
  learned: number;
  ideas: number;
  recall: number;
}

export function readiness(s: GameState, course: Course, now: Date): SectionReadiness[] {
  return course.units.filter(u => SECTIONS[u.id]).map(u => {
    // Newest checks first, until the window is full. A check that would overflow it counts in proportion.
    let checkRight = 0, checkAsked = 0;
    for (const m of [...(s.mocks ?? [])].reverse()) {
      const r = m?.bySection?.[u.id];
      if (!Array.isArray(r) || !(r[1] > 0)) continue;
      const take = Math.min(r[1], CHECK_WINDOW - checkAsked);
      checkRight += (r[0] * take) / r[1];
      checkAsked += take;
      if (checkAsked >= CHECK_WINDOW) break;
    }
    const ideaIds = new Set(u.levels.map(l => l.idea.id));
    const mems = s.memories.filter(m => ideaIds.has(m.ideaId));
    const recall = mems.length ? mems.reduce((n, m) => n + strength(m, now), 0) / mems.length : 0;
    const coverage = ideaIds.size ? mems.length / ideaIds.size : 0;
    const check = checkAsked ? (checkRight / checkAsked) * Math.min(1, checkAsked / CHECK_FULL) : 0;
    const score = WEIGHT.check * check + WEIGHT.recall * coverage * recall;
    return {
      unitId: u.id, section: SECTIONS[u.id].name, weight: SECTIONS[u.id].weight,
      score: Math.max(0, Math.min(1, score)), checkRight: Math.round(checkRight), checkAsked,
      learned: mems.length, ideas: ideaIds.size, recall,
    };
  });
}

/** Every section at READY or above. */
export const readyForFull = (rs: SectionReadiness[]) => rs.length > 0 && rs.every(r => r.score >= READY);
