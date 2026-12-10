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
  /**
   * The idea's second clock, for the new things it brings in (content/teaching.ts). From the idea's first
   * review on, one of them comes back every few days, whatever the idea's own schedule, until each was met and
   * got right once. Unset: the next one may come as soon as the idea has been seen once.
   */
  gapAt?: string;
  /** New things met and missed: they come back first. */
  retry?: string[];
  /** New things right once so far: each comes back once more on the gap clock, a few days later, to be right twice. */
  once?: string[];
}

/** Days between one new thing and the next, for the same idea. */
export const GAP_DAYS = 3;

/** A new thing for this idea may come back now: the idea was seen once, and its gap clock has run. */
export function gapReady(m: Memory, now: Date): boolean {
  // Never the same day the idea already came back: an idea comes back at most once a day.
  if (m.shown && new Date(m.shown).toDateString() === now.toDateString()) return false;
  return m.seen.length > 0 && (!m.gapAt || new Date(m.gapAt).getTime() <= now.getTime());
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

export const sameDay = (iso: string | Date | undefined, now: Date) => !!iso && new Date(iso).toDateString() === now.toDateString();

/** The start of the next calendar day. */
export const tomorrow = (now: Date) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

/** Shown today already: an idea comes back at most once a day. Saves from before `shown`: a second rep today. */
export const shownToday = (m: Memory, now: Date) => (m.shown ? sameDay(m.shown, now) : sameDay(m.card.last_review, now) && m.card.reps > 1);

/**
 * fresh: the variant brings in something never taught, met for the first time.
 * gap: a new thing served on its own clock while the idea itself is not due. It leaves the idea's schedule alone.
 * teaches: the variant is one of the idea's new things, so it moves the gap clock and the retry list.
 */
export function review(m: Memory, now: Date, correct: boolean, confidence: Confidence, variantId: string, fresh = false, gap = false, teaches = fresh || gap): Memory {
  // Minutes after learning, a right answer proves little about tomorrow: it keeps the schedule as it was,
  // so a missed first run is still due tomorrow. A miss the same day is still a miss.
  // A fresh variant brings in something never taught: a miss there is a first meeting, not a lapse.
  const step = gap || (sameDay(m.card.last_review, now) && correct) || (fresh && !correct);
  // A step that leaves the card due would serve the idea again today: it waits until tomorrow instead.
  const card = !step ? scheduler.next(m.card, now, grade(correct, confidence)).card
    : !gap && new Date(m.card.due).getTime() <= now.getTime() ? { ...m.card, due: tomorrow(now) } : m.card;
  const retry = (m.retry ?? []).filter(x => x !== variantId);
  const out: Memory = {
    ideaId: m.ideaId,
    card,
    shown: now.toISOString(),
    // Most recent last, so the oldest seen variant is first in line once all have been shown.
    seen: [...m.seen.filter(x => x !== variantId), variantId],
    lapses: m.lapses + (correct || fresh || gap ? 0 : 1),
  };
  // A new thing missed comes back on the gap clock until it is right; then once more, days later, to be right twice.
  if (teaches && !correct) retry.push(variantId);
  if (retry.length) out.retry = retry;
  const before = m.once ?? [];
  const once = before.filter(x => x !== variantId);
  if (teaches && correct && !before.includes(variantId)) once.push(variantId);
  if (once.length) out.once = once;
  if (teaches) out.gapAt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + GAP_DAYS).toISOString();
  else if (m.gapAt) out.gapAt = m.gapAt;
  return out;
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
export function pickIncident(memories: Memory[], now: Date, exclude: string[] = [], gapDue: (m: Memory) => boolean = () => false): { memory: Memory; due: boolean; gap: boolean } | null {
  const today = (m: Memory) => sameDay(m.card.last_review, now);
  // An idea comes back at most once a day. An idea learned today may come back once the same day.
  // The newest one waits until another level has come between, unless its first run was missed:
  // then it comes back at the start of the very next level, as the level promised.
  const missed = (m: Memory) => today(m) && m.card.reps <= 1 && m.lapses > 0;
  const newest = memories.filter(m => today(m) && m.card.reps <= 1)
    .sort((a, b) => +new Date(b.card.last_review!) - +new Date(a.card.last_review!))[0];
  const pool = memories.filter(m => !exclude.includes(m.ideaId) && !shownToday(m, now) && (m !== newest || missed(m)));
  if (!pool.length) return null;
  const miss = pool.filter(missed).sort((a, b) => +new Date(a.card.last_review!) - +new Date(b.card.last_review!));
  if (miss.length) return { memory: miss[0], due: true, gap: false };
  const due = pool.filter(m => isDue(m, now)).sort((a, b) => +new Date(a.card.due) - +new Date(b.card.due));
  if (due.length) return { memory: due[0], due: true, gap: false };
  // A new thing on its own clock comes before an early review: it is due in its own right.
  const gaps = pool.filter(gapDue).sort((a, b) => +new Date(a.gapAt ?? a.shown ?? 0) - +new Date(b.gapAt ?? b.shown ?? 0));
  if (gaps.length) return { memory: gaps[0], due: true, gap: true };
  const early = [...pool].sort((a, b) => +new Date(a.card.last_review ?? a.card.due) - +new Date(b.card.last_review ?? b.card.due));
  return { memory: early[0], due: false, gap: false };
}

/**
 * Next variant. Unseen first, and among those one whose answer differs from the last one shown,
 * so the same fix never comes back twice in a row. Once all are seen, the one shown longest ago.
 */
export function pickVariant<T extends { id: string; correct?: string }>(variants: T[], seen: string[], teaches: (id: string) => boolean = () => false, taught?: string): T {
  // Before any showing, the level's own Try it counts as the last one: the first recall should not have its answer.
  const last: { correct?: string } | undefined = variants.find(v => v.id === seen[seen.length - 1]) ?? (taught ? { correct: taught } : undefined);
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
