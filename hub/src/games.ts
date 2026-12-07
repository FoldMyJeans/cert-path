// The games the hub lists. Each one is a separate app in games/<id>, served at ./<id>/.
// Progress comes from the summary each game writes on every save (shared/cloud summaryKey),
// and, when signed in, from the daily history in the cloud.
import { summaryKey } from '../../shared/cloud/util';

export interface GameInfo {
  id: string;
  title: string;
  short: string;
  path: string;
  tag: string;
  pitch: string;
  accent: string;
  /** The order a newcomer should see them in. */
  order: number;
}

export const GAMES: GameInfo[] = [
  {
    id: 'adp', title: 'Associate Data Practitioner', short: 'Data Practitioner', path: './adp/', order: 1,
    tag: 'New to data? Start here', accent: '#22915A',
    pitch: 'Clean, load and report on Tycho\'s data. For people who have never touched a database.',
  },
  {
    id: 'pde', title: 'Professional Data Engineer', short: 'Data Engineer', path: './pde/', order: 2,
    tag: 'For builders', accent: '#2F6FEB',
    pitch: 'Design and run Tycho\'s pipelines. Fix incidents, then build whole systems scored on speed, cost and access.',
  },
  {
    id: 'pmle', title: 'Professional Machine Learning Engineer', short: 'ML Engineer', path: './pmle/', order: 3,
    tag: 'Machine learning', accent: '#9D2E6B',
    pitch: 'Train, ship and watch Tycho\'s models. From your first prediction to a model running in production.',
  },
];

/**
 * The stats every game reports (see docs/cloud-save.md). All optional; the hub shows what it gets.
 * levelsDone / levelsTotal: the progress bar. streakDays: the streak. ideasLearned: growth over time.
 * launchesDone / launchesTotal: unit launches passed.
 */
export interface GameStats {
  levelsDone?: number; levelsTotal?: number; streakDays?: number; ideasLearned?: number;
  launchesDone?: number; launchesTotal?: number;
}

export interface LocalSummary { stats: GameStats; score: number; at: number; owner: string | null }

export function localSummary(game: string): LocalSummary | null {
  try {
    const raw = globalThis.localStorage?.getItem(summaryKey(game));
    if (!raw) return null;
    const v = JSON.parse(raw) as LocalSummary;
    return v && typeof v === 'object' && typeof v.at === 'number' ? { stats: v.stats ?? {}, score: Number(v.score) || 0, at: v.at, owner: typeof v.owner === 'string' ? v.owner : null } : null;
  } catch {
    return null;
  }
}

/** 0 to 1, or null when the game has not reported its size yet. */
export function progressOf(s: GameStats | undefined): number | null {
  if (!s || !s.levelsTotal) return null;
  return Math.max(0, Math.min(1, (s.levelsDone ?? 0) / s.levelsTotal));
}
