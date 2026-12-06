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
}

export type Confidence = 'sure' | 'unsure';

/** Correct and sure is Good. Correct and unsure is Hard. Any miss is Again. */
export function grade(correct: boolean, confidence: Confidence): Grade {
  if (!correct) return Rating.Again;
  return confidence === 'sure' ? Rating.Good : Rating.Hard;
}

export function learn(ideaId: string, now: Date, firstTryCorrect: boolean): Memory {
  const card = createEmptyCard(now);
  // A missed first run is a miss: Again, so the idea comes back as soon as any review can.
  const r = scheduler.next(card, now, firstTryCorrect ? Rating.Good : Rating.Again);
  return { ideaId, card: r.card, seen: [], lapses: 0 };
}

export function review(m: Memory, now: Date, correct: boolean, confidence: Confidence, variantId: string): Memory {
  const r = scheduler.next(m.card, now, grade(correct, confidence));
  return {
    ideaId: m.ideaId,
    card: r.card,
    // Most recent last, so the oldest seen variant is first in line once all have been shown.
    seen: [...m.seen.filter(x => x !== variantId), variantId],
    lapses: m.lapses + (correct ? 0 : 1),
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
  const today = (m: Memory) => !!m.card.last_review && new Date(m.card.last_review).toDateString() === now.toDateString();
  // An idea reviewed today waits for another day. An idea learned today may come back once the same day,
  // but never straight after it was learned: the newest one waits until another idea has come between.
  const newest = memories.filter(m => today(m) && m.card.reps <= 1)
    .sort((a, b) => +new Date(b.card.last_review!) - +new Date(a.card.last_review!))[0];
  const pool = memories.filter(m => !exclude.includes(m.ideaId) && m !== newest && !(today(m) && m.card.reps > 1));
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
