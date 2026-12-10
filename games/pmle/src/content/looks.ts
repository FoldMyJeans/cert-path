import type { Look, Unit } from '../engine/types';
import { looksLowcode } from './looks-lowcode';
import { foilsLowcode } from './foils-lowcode';
import { looksData } from './looks-data';
import { foilsData } from './foils-data';
import { looksTrain } from './looks-train';
import { foilsTrain } from './foils-train';
import { looksServe } from './looks-serve';
import { foilsServe } from './foils-serve';
import { looksPipeline } from './looks-pipeline';
import { foilsPipeline } from './foils-pipeline';
import { looksMonitor } from './looks-monitor';
import { foilsMonitor } from './foils-monitor';
import { lookLinks } from './look-links';
import { briefLooks } from './looks-brief';

/** Picture it, by level id. */
const withLink = (l: Look): Look => ({ ...l, link: l.link ?? lookLinks[l.name] });
export const looks: Record<string, Look[]> = Object.fromEntries(Object.entries({ ...looksLowcode, ...looksData, ...looksTrain, ...looksServe, ...looksPipeline, ...looksMonitor }).map(([k, v]) => [k, v.map(withLink)]));
/** Tempting wrong versions of each idea, by level id. */
export const foils: Record<string, { text: string; why: string }[]> = { ...foilsLowcode, ...foilsData, ...foilsTrain, ...foilsServe, ...foilsPipeline, ...foilsMonitor };

/** Puts each level's pictures on its attempt. */
export function withLooks(u: Unit): Unit {
  const early = (id: string, k: Look): Look => (briefLooks[id]?.includes(k.name) ? { ...k, brief: true } : k);
  return { ...u, levels: u.levels.map(l => ({ ...l, idea: { ...l.idea, foils: foils[l.id] ?? l.idea.foils, attempt: { ...l.idea.attempt, look: (looks[l.id] ?? l.idea.attempt.look)?.map(k => early(l.id, k)) } } })) };
}
