import type { Picks } from '../engine/types';

// The launch builder's rules for taking parts in and out, kept apart from the screen so they can be tested.
// Round 3, note 6: a tap on the threshold already picked cleared a passed launch, and a stray drag could throw a part out.

/**
 * A tap on an option. A different option replaces the part in the slot. The option already there stays, and nothing
 * changes, so a launched result stays on screen: null says so.
 */
export function choose(picks: Picks, key: string, id: string): Picks | null {
  return picks[key] === id ? null : { ...picks, [key]: id };
}

/**
 * While a launch that passed every check is on screen, its parts cannot be thrown off the board: a drag is too easy to
 * make by accident. Delete on a part, or Clear all with its question, still take parts out.
 */
export const throwsLocked = (result: { passed: number; total: number } | null) => !!result && result.passed === result.total;
