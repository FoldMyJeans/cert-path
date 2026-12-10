import type { Level } from './types';

/**
 * The last check of a level, in exam form. 2 in 3 levels ask 1 exam style question with 3 or 4 options; 1 in 3 ask
 * true or false on 3 short claims, a faster change of pace. Which one a level gets is set by its place in the course.
 * A level with its own written `check` (or `tf`) uses it. Otherwise the check is built from the idea, its near miss
 * and its foils, as before.
 */
export type TrapMode = 'exam' | 'tf';

export interface Claim { text: string; right: boolean; why?: string }

export interface DoneQuestion {
  /** Shown above the options: the scenario and its question. */
  stem: string;
  /** Shown under the stem, smaller: the shared opening of the idea and near miss. Empty for a written check. */
  setting: string;
  claims: Claim[];
  /** The trap line after an exam check: the tempting wrong option and why it is wrong. */
  trap?: { text: string; why: string };
}

/** 1 level in 3 gets true or false, the first level included, since it is the quickest win; the rest get an exam check. */
export const trapMode = (indexInCourse: number): TrapMode => (indexInCourse % 3 === 0 ? 'tf' : 'exam');

const sentences = (t: string) => t.split(/(?<=[.!?])\s+(?=[A-Z0-9(])/).map(x => x.trim()).filter(Boolean);

/**
 * The idea and its near miss usually share their opening and differ in 1 sentence. The shared opening becomes the
 * question's setting, and each option keeps only what differs. Foils keep their first sentence.
 */
function split(idea: string, near: string, foils: string[]): { setting: string; idea: string; near: string; foils: string[] } {
  const a = sentences(idea), b = sentences(near);
  let k = 0; while (k < a.length && k < b.length && a[k] === b[k]) k++;
  const sharedB = new Set(a);
  const diff = (xs: string[], other: Set<string>) => xs.slice(k).filter(x => !other.has(x)).join(' ') || xs.join(' ');
  return { setting: a.slice(0, k).join(' '), idea: diff(a, new Set(b)), near: diff(b, sharedB), foils: foils.map(f => sentences(f)[0] ?? f) };
}

/** A fixed order from the level id, so a reload shows the same order and the right one is not always first. */
export function placed<T>(items: T[], key: string): T[] {
  let h = 0; for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = h % (i + 1); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

const EXAM_STEM = 'Another team has the same problem. Which advice is right?';
const TF_STEM = 'Tap True or False for each.';

/** The Done step's last check for a level, in the order shown. */
export function doneQuestion(level: Level, mode: TrapMode): DoneQuestion {
  const idea = level.idea;
  const key = `${level.id}-${mode}`;
  if (mode === 'exam' && idea.check) {
    const [right, ...wrong] = idea.check.options;
    const trap = wrong[0];
    return {
      stem: idea.check.ask, setting: '',
      claims: placed([{ text: right.text, right: true }, ...wrong.map(w => ({ text: w.text, right: false, why: w.why }))], key),
      trap: { text: trap.text, why: trap.why },
    };
  }
  if (mode === 'tf' && idea.tf) return { stem: TF_STEM, setting: '', claims: placed(idea.tf.map(c => ({ ...c })), key) };
  const foils = idea.foils ?? [];
  const parts = split(idea.idea, idea.nearMiss, foils.map(f => f.text));
  const raw: Claim[] = [{ text: parts.idea, right: true }, { text: parts.near, right: false, why: idea.nearMissWhy },
    ...foils.slice(0, mode === 'exam' ? 2 : 1).map((f, i) => ({ text: parts.foils[i], right: false, why: f.why }))];
  return { stem: mode === 'exam' ? EXAM_STEM : TF_STEM, setting: parts.setting, claims: placed(raw, key), trap: { text: parts.near, why: idea.nearMissWhy } };
}
