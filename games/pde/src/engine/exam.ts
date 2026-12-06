// Exam date (design round 8). The scheduler never changes: FSRS already keeps every idea at 90% recall until it is due.
// A date adds a pace check and a final review window, weakest ideas last.

export const DAY = 86400000;

export interface PacePlan {
  status: 'none' | 'after' | 'final' | 'nopace' | 'ontrack' | 'behind';
  daysLeft?: number;
  finalDays?: number;
  learnDays?: number;
  /** Minutes a day needed to finish the path before the final review starts. */
  need?: number;
  /** Days to finish at the player's own pace. */
  projDays?: number;
}

export function parseDay(s: string | null | undefined): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? '');
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : null;
}

export function dayOf(now: Date): number {
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
}

/** Final review length: ideas divided by 15, from 1 to 5 days. */
export function finalDays(ideasTotal: number): number {
  return Math.min(5, Math.max(1, Math.ceil(ideasTotal / 15)));
}

export function pace(examDay: string | null, today: number, minutesLeft: number, ideasTotal: number, minutesPerDay: number): PacePlan {
  const t = parseDay(examDay);
  if (t === null) return { status: 'none' };
  const daysLeft = Math.round((t - today) / DAY);
  const fd = finalDays(ideasTotal);
  const base = { daysLeft, finalDays: fd, learnDays: daysLeft - fd };
  if (daysLeft < 0) return { ...base, status: 'after' };
  if (daysLeft <= fd) return { ...base, status: 'final' };
  const need = Math.ceil(minutesLeft / base.learnDays);
  if (!minutesPerDay) return { ...base, status: 'nopace', need };
  const projDays = Math.ceil(minutesLeft / minutesPerDay);
  return { ...base, need, projDays, status: projDays <= base.learnDays ? 'ontrack' : 'behind' };
}
