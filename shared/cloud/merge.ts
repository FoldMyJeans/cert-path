/** One copy of a game's save, as the cloud sync compares them. */
export interface SaveCopy {
  /** The whole game state as JSON, exactly as the game stores it in localStorage. */
  save: string;
  /** Game supplied progress measure, higher means further along (levels done plus reviews, say). */
  score: number;
  /** When this copy was last written, in milliseconds since 1970. 0 when unknown. */
  updatedAtMs: number;
}

/**
 * Picks the copy to keep when a player signs in. Higher score wins, a tie goes to the
 * newer copy, a missing side loses. A full tie keeps the local copy, so nothing reloads.
 * Returns null only when both sides are missing.
 */
export function pickWinner(local: SaveCopy | null, cloud: SaveCopy | null): 'local' | 'cloud' | null {
  if (!local && !cloud) return null;
  if (!cloud) return 'local';
  if (!local) return 'cloud';
  if (local.score !== cloud.score) return local.score > cloud.score ? 'local' : 'cloud';
  return cloud.updatedAtMs > local.updatedAtMs ? 'cloud' : 'local';
}
