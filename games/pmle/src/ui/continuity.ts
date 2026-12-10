import { course } from '../content/course';
import { TEAM_INTRO, teamsIn } from '../content/story';
import type { IncidentVariant, Level, Team } from '../engine/types';
import { cast } from './Cast';

// Story continuity worked out from the course order, never from the save, as firstMeet.ts does for tools:
// which business a player has met by a level (a practice case counts), and the line that bridges a review incident into a level.

const clueShown = (l: Level) => !l.skip?.includes('clue');
/** What a level shows before the incident: the hook and the brief. */
const opening = (l: Level) => [l.hook, l.hookPlain ?? '', l.brief ?? ''].join(' ');
/** What a level shows that every player reads: the opening, the Try it and the scored clue. */
const seen = (l: Level) => [opening(l), l.idea.attempt.setup, clueShown(l) ? `${l.idea.clue.question ?? ''} ${l.idea.clue.scenario}` : ''].join(' ');

/** Everything a level can name a business in, in the order a player meets it: the practice case comes last. */
const everything = (l: Level) => `${seen(l)} ${l.idea.practice?.scenario ?? ''}`;

const metBefore = new Map<string, Set<Team>>();
{
  const met = new Set<Team>();
  for (const u of course.units) {
    for (const l of u.levels) {
      metBefore.set(l.id, new Set(met));
      teamsIn(everything(l)).forEach(t => met.add(t));
    }
  }
}

/** The intro lines for businesses this text names that the player has not met before this point of the level. */
function fresh(level: Level, text: string, also = ''): string[] {
  const met = new Set(metBefore.get(level.id) ?? []);
  teamsIn(also).forEach(t => met.add(t));
  return teamsIn(text).filter(t => !met.has(t)).map(t => TEAM_INTRO[t]);
}

/** Businesses the level's opening is the first to name. */
export const openingIntros = (level: Level): string[] => fresh(level, opening(level));
/** Businesses the practice case is the first to name. */
export const practiceIntros = (level: Level): string[] => (level.idea.practice ? fresh(level, level.idea.practice.scenario, seen(level)) : []);
/** A review incident never carries a New team card: it can come from any earlier level, so only the opening and the practice case, which come in course order, claim a first meeting. */

/** The business an incident happens at: the first one its report names, or the business of the level it reviews. */
export function incidentTeam(v: IncidentVariant, from: Level): Team {
  return teamsIn(`${v.report} ${v.plain ?? ''}`)[0] ?? from.scene!.team;
}

/** One line that says why a review incident cuts into this level now, and where it happens. */
export function bridge(level: Level, v: IncidentVariant, from: Level): string {
  const team = incidentTeam(v, from);
  const who = v.from === 'ops' ? 'On call paged about' : v.from === 'job' ? 'A ticket came in from' : `${cast[v.from].name} raised a case at`;
  const model = level.scene?.model ?? 'today\'s model';
  return `Before we look at ${model}: ${who} ${team}. It needs what you learned in “${from.title}”.`;
}
