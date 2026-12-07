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
  /** When it last came back as an incident (ISO). A same-day retrieval is a learning step, not a full review. */
  shown?: string;
}

export type Confidence = 'sure' | 'unsure';

/** Correct and sure is Good. Correct and unsure is Hard. Any miss is Again. */
export function grade(correct: boolean, confidence: Confidence): Grade {
  if (!correct) return Rating.Again;
  return confidence === 'sure' ? Rating.Good : Rating.Hard;
}

export function learn(ideaId: string, now: Date, firstTryCorrect: boolean, weakClue = false): Memory {
  const card = createEmptyCard(now);
  // A missed first run is a miss: Again, so the idea comes back as soon as any review can, and once more today.
  // Right but with a weak clue score is Hard: the idea was picked, not yet seen in the wild.
  const r = scheduler.next(card, now, !firstTryCorrect ? Rating.Again : weakClue ? Rating.Hard : Rating.Good);
  return { ideaId, card: r.card, seen: [], lapses: firstTryCorrect ? 0 : 1 };
}

const sameDay = (iso: string | Date | undefined, now: Date) => !!iso && new Date(iso).toDateString() === now.toDateString();

export function review(m: Memory, now: Date, correct: boolean, confidence: Confidence, variantId: string, fresh = false): Memory {
  // Minutes after learning, a right answer proves little about tomorrow: it keeps the schedule as it was,
  // so a missed first run is still due tomorrow. A miss the same day is still a miss.
  // A fresh variant brings in something never taught: a miss there is a first meeting, not a lapse.
  const step = (sameDay(m.card.last_review, now) && correct) || (fresh && !correct);
  const card = step ? m.card : scheduler.next(m.card, now, grade(correct, confidence)).card;
  return {
    ideaId: m.ideaId,
    card,
    shown: now.toISOString(),
    // Most recent last, so the oldest seen variant is first in line once all have been shown.
    seen: [...m.seen.filter(x => x !== variantId), variantId],
    lapses: m.lapses + (correct || fresh ? 0 : 1),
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
  const today = (m: Memory) => sameDay(m.card.last_review, now);
  // Saves from before `shown` existed: a second rep today meant it already came back today.
  const shownToday = (m: Memory) => (m.shown ? sameDay(m.shown, now) : today(m) && m.card.reps > 1);
  // An idea comes back at most once a day. An idea learned today may come back once the same day.
  // The newest one waits until another level has come between, unless its first run was missed:
  // then it comes back at the start of the very next level, as the level promised.
  const missed = (m: Memory) => today(m) && m.card.reps <= 1 && m.lapses > 0;
  const newest = memories.filter(m => today(m) && m.card.reps <= 1)
    .sort((a, b) => +new Date(b.card.last_review!) - +new Date(a.card.last_review!))[0];
  const pool = memories.filter(m => !exclude.includes(m.ideaId) && !shownToday(m) && (m !== newest || missed(m)));
  if (!pool.length) return null;
  const miss = pool.filter(missed).sort((a, b) => +new Date(a.card.last_review!) - +new Date(b.card.last_review!));
  if (miss.length) return { memory: miss[0], due: true };
  const due = pool.filter(m => isDue(m, now)).sort((a, b) => +new Date(a.card.due) - +new Date(b.card.due));
  if (due.length) return { memory: due[0], due: true };
  const early = [...pool].sort((a, b) => +new Date(a.card.last_review ?? a.card.due) - +new Date(b.card.last_review ?? b.card.due));
  return { memory: early[0], due: false };
}

/**
 * Next variant. Unseen first, and among those one whose answer differs from the last one shown,
 * so the same fix never comes back twice in a row. Once all are seen, the one shown longest ago.
 */
export function pickVariant<T extends { id: string; correct?: string }>(variants: T[], seen: string[], teaches: (id: string) => boolean = () => false): T {
  const last = variants.find(v => v.id === seen[seen.length - 1]);
  // The first showing tests the idea as taught. From the second on, variants that bring in something new come
  // first, so every player meets them in the few reviews before an exam instead of only the most patient ones.
  const all = variants.filter(v => !seen.includes(v.id));
  const plain = all.filter(v => !teaches(v.id));
  const fresh = all.filter(v => teaches(v.id));
  const unseen = seen.length === 0 ? (plain.length ? plain : all) : fresh.length ? fresh : all;
  if (unseen.length) return unseen.find(v => !last || v.correct !== last.correct) ?? unseen[0];
  return variants.find(v => v.id === seen[0]) ?? variants[0];
}

/** Retrievability now, 0 to 1. Used for the weakest-first final review before an exam. */
export function strength(m: Memory, now: Date): number {
  return scheduler.retrievability(m.card, now);
}
