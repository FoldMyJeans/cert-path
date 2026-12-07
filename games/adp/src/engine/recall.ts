import { createEmptyCard, fsrs, Rating, type Card, type Grade } from 'ts-fsrs';

// FSRS stays hidden. The player never sees intervals; ideas simply come back as incidents.
// Whole days only: an idea never comes back minutes after you saw it, which felt like repetition in play.
const scheduler = fsrs({ enable_fuzz: false, request_retention: 0.9, enable_short_term: false });

export interface Memory {
  ideaId: string;
  card: Card;
  /** Incident variant ids already shown, so the next one uses new wording. */
  seen: string[];
  lapses: number;
  /** When its level was finished (ISO). Lets an idea come back once later in the same sitting. */
  learned?: string;
}

export type Confidence = 'sure' | 'unsure';

/** Correct and sure is Good. Correct and unsure is Hard. Any miss is Again. */
export function grade(correct: boolean, confidence: Confidence): Grade {
  if (!correct) return Rating.Again;
  return confidence === 'sure' ? Rating.Good : Rating.Hard;
}

export function learn(ideaId: string, now: Date, firstTryCorrect: boolean): Memory {
  const card = createEmptyCard(now);
  const r = scheduler.next(card, now, firstTryCorrect ? Rating.Good : Rating.Hard);
  return { ideaId, card: r.card, seen: [], lapses: 0, learned: now.toISOString() };
}

const DAY = 24 * 60 * 60 * 1000;
/** How long after its level an idea may come back once in the same sitting. */
const SITTING_GAP = 30 * 60 * 1000;

/** A case met for the first time on new ground: a miss there shows the idea's reach, not forgetting. */
export const isFresh = (m: Memory, v: { id: string; recall?: true }) => !v.recall && !m.seen.includes(v.id);

export function review(m: Memory, now: Date, correct: boolean, confidence: Confidence, variantId: string, fresh = false): Memory {
  // A first miss on new ground is neither forgetting nor a review: the memory keeps its state, no lapse is counted,
  // and the idea comes back tomorrow in another case.
  const newGround = fresh && !correct;
  // last_review moves to now, so the idea counts as seen today and waits for another day.
  const card = newGround ? { ...m.card, due: new Date(now.getTime() + DAY), last_review: now } :scheduler.next(m.card, now, grade(correct, confidence)).card;
  return {
    ideaId: m.ideaId,
    card,
    // Most recent last, so the oldest seen variant is first in line once all have been shown.
    seen: [...m.seen.filter(x => x !== variantId), variantId],
    lapses: m.lapses + (correct || newGround ? 0 : 1),
  };
}

export function isDue(m: Memory, now: Date): boolean {
  return new Date(m.card.due).getTime() <= now.getTime();
}

/**
 * Which idea comes back at the start of a level.
 * Due ideas first, most overdue first. With nothing due, the idea learned longest ago returns early:
 * a first retrieval soon after learning is the strongest single boost (the testing effect),
 * and FSRS handles an early review correctly.
 */
export function pickIncident(memories: Memory[], now: Date, exclude: string[] = []): { memory: Memory; due: boolean } | null {
  // An idea seen today waits for another day, with one exception: an idea learned today and not met since may
  // come back once, 30 minutes or more later, so a player who plays many levels in one sitting still mixes
  // old ideas in. A first miss on new ground moves last_review, so it still waits for tomorrow.
  const today = (m: Memory) => !!m.card.last_review && new Date(m.card.last_review).toDateString() === now.toDateString();
  const onceMore = (m: Memory) => !!m.learned && +new Date(m.card.last_review!) === +new Date(m.learned) && now.getTime() - +new Date(m.learned) >= SITTING_GAP;
  const pool = memories.filter(m => !exclude.includes(m.ideaId) && (!today(m) || onceMore(m)));
  if (!pool.length) return null;
  const due = pool.filter(m => isDue(m, now)).sort((a, b) => +new Date(a.card.due) - +new Date(b.card.due));
  if (due.length) return { memory: due[0], due: true };
  const early = [...pool].sort((a, b) => +new Date(a.card.last_review ?? a.card.due) - +new Date(b.card.last_review ?? b.card.due));
  return { memory: early[0], due: false };
}

/**
 * Next variant. Unseen first, and among those one whose answer differs from the last one shown,
 * so the same fix never comes back twice in a row. Once all are seen, the one shown longest ago.
 */
export function pickVariant<T extends { id: string; correct?: string }>(variants: T[], seen: string[]): T {
  const last = variants.find(v => v.id === seen[seen.length - 1]);
  const unseen = variants.filter(v => !seen.includes(v.id));
  if (unseen.length) return unseen.find(v => !last || v.correct !== last.correct) ?? unseen[0];
  return variants.find(v => v.id === seen[0]) ?? variants[0];
}

/** Retrievability now, 0 to 1. Used for the weakest-first final review before an exam. */
export function strength(m: Memory, now: Date): number {
  return scheduler.retrievability(m.card, now);
}
