import type { Choice, Play } from '../../engine/types';

/** What every Try it format gets. It calls setPick with an option id once the player has settled on an answer. */
export interface PlayProps<K extends Play['kind']> {
  play: Extract<Play, { kind: K }>;
  options: Choice[];
  pick: string | null;
  setPick: (id: string | null) => void;
  qkey: string;
  /** The right option's id, for formats that judge the answer themselves (order, sort). */
  correct: string;
}
