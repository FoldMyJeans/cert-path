import type { Course } from './types';
import type { GameState } from './game';
import { launchKey, localDay, rec } from './game';
import { levelOfIdea, levelsOf } from './course';
import { calibration } from './oncall';
import { coverage, guide } from '../content/coverage';

// The player's record, built only from what the game saved as they played. It measures design judgement on
// scenarios (choosing and justifying Google Cloud designs), not hands-on operation, and it is not a certificate.

export interface SectionRow {
  /** "1. Designing data processing systems" */
  section: string;
  weight: number;
  /** Try its run for the first time in this section's levels, and how many were right on that first run. */
  tries: number;
  firstRight: number;
  /** Clue points found and possible, in this section's levels. */
  clueRight: number;
  clueTotal: number;
  /** Ideas from this section that came back as incidents, and how many were answered right. */
  recalls: number;
  recallRight: number;
}

export interface LaunchRow {
  unitId: string;
  title: string;
  tries: number;
  /** Checks passed on the first launch, 0 to 4. Null when never launched. */
  firstPassed: number | null;
  best: number;
  par: boolean;
  /** Change orders passed all four after the launch. */
  /** Change orders done: brought to the new par. */
  changesPassed: number;
  changes: number;
}

export interface PlayerRecord {
  sections: SectionRow[];
  launches: LaunchRow[];
  levelsDone: number;
  levelsTotal: number;
  recalls: number;
  recallRight: number;
  /** When the player said Sure, how often they were right, in percent; null under 15 Sure answers. */
  sureRate: number | null;
  daysPlayed: number;
  /** Minutes spent in levels and On call, as the game timed them. */
  minutes: number;
  firstDay: string | null;
  lastDay: string | null;
}

const sectionOf = (ideaId: string): number => Number((coverage[ideaId]?.[0] ?? '0').split('.')[0]) - 1;

export function playerRecord(s: GameState, course: Course): PlayerRecord {
  const sections: SectionRow[] = guide.map(g => ({ section: g.section, weight: g.weight, tries: 0, firstRight: 0, clueRight: 0, clueTotal: 0, recalls: 0, recallRight: 0 }));
  const levels = levelsOf(course);
  const seenLevel = new Set<string>();
  let recalls = 0, recallRight = 0;
  // Recall counts an idea only on a later day than the one it was first met: a same-day Keep it is not recall.
  const firstDay = new Map<string, string>();
  for (const e of s.events) {
    const d = e.data ?? {};
    const day = localDay(new Date(e.t));
    if (e.kind === 'level.done') {
      const id = String(d.levelId);
      const idea = levels.find(l => l.id === id)?.idea.id;
      if (idea && !firstDay.has(idea)) firstDay.set(idea, day);
      // Only the first finish counts: a replay knows the answer.
      if (seenLevel.has(id)) continue;
      seenLevel.add(id);
      const level = levels.find(l => l.id === id);
      const row = level && sections[sectionOf(level.idea.id)];
      if (!row) continue;
      row.tries += 1;
      if (d.attemptCorrect) row.firstRight += 1;
      row.clueRight += Number(d.clueRight ?? 0);
      row.clueTotal += Number(d.clueTotal ?? 0);
    } else if (e.kind === 'incident') {
      const met = firstDay.get(String(d.ideaId));
      if (!met) firstDay.set(String(d.ideaId), day);
      // A first meeting with a new thing is learning, not recall: the game says it does not count.
      if (!met || met === day || d.fresh) continue;
      recalls += 1;
      if (d.correct) recallRight += 1;
      const level = levelOfIdea(course, String(d.ideaId));
      const row = level && sections[sectionOf(level.idea.id)];
      if (!row) continue;
      row.recalls += 1;
      if (d.correct) row.recallRight += 1;
    }
  }
  const launches: LaunchRow[] = course.units.map(u => {
    const r = rec(s, u.id);
    const changes = u.changes ?? [];
    // A change order is done at its new par: an old design that still passes has not answered it.
    return { unitId: u.id, title: u.title, tries: r.tries, firstPassed: r.tries ? r.firstPassed : null, best: r.bestPassed, par: !!r.par, changesPassed: changes.filter(c => rec(s, launchKey(u.id, c)).par).length, changes: changes.length };
  });
  const days = [...s.days].sort();
  return {
    sections,
    launches,
    levelsDone: s.levelsDone.length,
    levelsTotal: levels.length,
    recalls,
    recallRight,
    sureRate: calibration(s.events).sureRate,
    daysPlayed: days.length,
    minutes: Object.values(s.minutes).reduce((a, b) => a + b, 0),
    firstDay: days[0] ?? null,
    lastDay: days[days.length - 1] ?? null,
  };
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : 'none yet');

/** The record as plain text, for pasting into a message or an application. */
export function recordText(r: PlayerRecord, course: Course): string {
  const lines = [
    `Tycho, ${course.title}: my record`,
    `Recorded by the game in my browser as I played${r.firstDay ? (r.firstDay === r.lastDay ? `, on ${r.firstDay}` : `, ${r.firstDay} to ${r.lastDay}`) : ''}: ${plural(r.daysPlayed, 'day')} played${r.minutes ? `, about ${plural(r.minutes, 'minute')} in levels and On call` : ''}. Unofficial, not affiliated with Google.`,
    `It measures design judgement on scenarios: choosing and justifying Google Cloud designs. It does not test running Google Cloud by hand. It is not a certificate or an exam score, and since it is kept in the browser it could be edited.`,
    '',
    `Levels: ${r.levelsDone} of ${r.levelsTotal}.`,
    ...r.sections.map(x => `${x.section} (${x.weight}% of the exam): ${x.tries ? `first run right ${x.firstRight} of ${x.tries}; clue ${x.clueRight} of ${x.clueTotal} points` : 'no levels played yet'}; ${x.recalls ? `recall ${x.recallRight} of ${x.recalls}` : 'no recall yet'}.`),
    '',
    ...r.launches.map(l => `${l.title} launch: ${l.firstPassed === null ? 'not launched' : `first launch ${l.firstPassed} of 4${l.par ? ', par reached' : ''}${l.changes ? `, change orders at par ${l.changesPassed} of ${l.changes}` : ''}`}.`),
    '',
    `Recall, on a later day than first met: ${r.recalls ? `${r.recallRight} of ${r.recalls} right (${pct(r.recallRight, r.recalls)})` : 'none yet'}.${r.sureRate !== null ? ` When I said Sure, I was right ${r.sureRate}% of the time.` : ''}`,
  ];
  return lines.join('\n');
}
