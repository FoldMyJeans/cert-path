import type { Clue, CluePhrase, Owner } from './types';
import type { ClueSave } from './game';

// Find the clue, scored. Each phrase is sorted as "decides the model" or "just detail": one point each.
// From the second unit, each phrase that decides the model also asks whose concern it is: one more point each.
// Nothing is ever taken away.

export const decides = (p: CluePhrase): boolean => p.owner !== null;
export const ownerOk = (p: CluePhrase, o: Owner | undefined): boolean => !!p.owner && !!o && (o === p.owner || o === p.alt);

export function clueScore(clue: Clue, c: Pick<ClueSave, 'sorts' | 'owners'>, askOwners: boolean): { right: number; total: number; sortRight: number; ownerRight: number; deciders: number } {
  const deciders = clue.phrases.filter(decides);
  const sortRight = clue.phrases.filter(p => c.sorts[p.id] === (decides(p) ? 'decides' : 'detail')).length;
  const ownerRight = askOwners ? deciders.filter(p => ownerOk(p, c.owners[p.id])).length : 0;
  return { right: sortRight + ownerRight, total: clue.phrases.length + (askOwners ? deciders.length : 0), sortRight, ownerRight, deciders: deciders.length };
}

/** Every phrase has a place, so Check can open. */
export const allSorted = (clue: Clue, sorts: ClueSave['sorts']): boolean => clue.phrases.every(p => !!sorts[p.id]);
