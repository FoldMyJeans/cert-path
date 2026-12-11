// The lower only ceilings live in games/pmle/ratchets.json, outside the tests, so a pull request cannot raise one by
// editing a test: scripts/check-ratchets.mjs compares that file with the target branch and fails on any rise.
import raw from '../../ratchets.json?raw';

export const RATCHETS = JSON.parse(raw) as {
  maxAnyTell: number;
  maxPickTwoAnyTell: number;
  maxSlot: number;
  plainOverTarget: number;
  newTermsPerLevel: number;
  termBaselineSum: number;
  /** Levels over newTermsPerLevel, each with the count it names today. Lowered as terms are cut; never removed: once a
   *  level fits, set its number to newTermsPerLevel or lower. */
  termBaseline: Record<string, number>;
};
