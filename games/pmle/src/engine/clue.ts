import type { Clue, CluePhrase, Owner } from './types';
import type { ClueSave } from './game';

// Find the clue, scored. Each phrase is sorted as "points to the answer" or "just background": one point each.
// A phrase marked either counts as right both ways. From the second unit, each phrase that points to the answer
// also asks whose concern it is: one more point each.
// Nothing is ever taken away.

export const decides = (p: CluePhrase): boolean => p.owner !== null;
/** Whether a sort is right: the team's sort, or either sort for a phrase that reads both ways. */
export const sortOk = (p: CluePhrase, s: 'decides' | 'detail' | undefined): boolean => !!s && (!!p.either || s === (decides(p) ? 'decides' : 'detail'));
export const ownerOk = (p: CluePhrase, o: Owner | undefined): boolean => !!p.owner && !!o && (o === p.owner || o === p.alt);

export function clueScore(clue: Clue, c: Pick<ClueSave, 'sorts' | 'owners'>, askOwners: boolean): { right: number; total: number; sortRight: number; ownerRight: number; deciders: number } {
  const deciders = clue.phrases.filter(decides);
  const sortRight = clue.phrases.filter(p => sortOk(p, c.sorts[p.id])).length;
  const ownerRight = askOwners ? deciders.filter(p => ownerOk(p, c.owners[p.id])).length : 0;
  return { right: sortRight + ownerRight, total: clue.phrases.length + (askOwners ? deciders.length : 0), sortRight, ownerRight, deciders: deciders.length };
}

/** Every phrase has a place, so Check can open. */
export const allSorted = (clue: Clue, sorts: ClueSave['sorts']): boolean => clue.phrases.every(p => !!sorts[p.id]);

/** The clue is required for the first two levels of a unit (index 0 and 1) and optional after that. */
export const CLUE_REQUIRED_LEVELS = 2;
export const clueIsOptional = (levelIndexInUnit: number) => levelIndexInUnit >= CLUE_REQUIRED_LEVELS;
