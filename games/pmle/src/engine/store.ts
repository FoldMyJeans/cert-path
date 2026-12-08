import type { GameState } from './game';
import { fresh } from './game';

/** This game's own save. The other Tycho games keep theirs under other keys on the same site. */
export const KEY = 'tycho.pmle.v1';

/** A save from JSON, through the version check. Null when it is not a usable save. */
export function parseSave(raw: string | null | undefined): GameState | null {
  if (!raw) return null;
  try {
    const s = JSON.parse(raw) as GameState;
    if (!s || s.version !== 1 || !Array.isArray(s.levelsDone)) return null;
    return repair({ ...fresh(), ...s });
  } catch {
    return null;
  }
}

const obj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const arr = <T,>(x: unknown, ok: (v: unknown) => boolean): T[] => (Array.isArray(x) ? (x.filter(ok) as T[]) : []);

/** Drops entries a partial or older save could hold in the wrong shape, so one bad row never blanks the game. */
function repair(s: GameState): GameState {
  const d = fresh();
  const launches = obj(s.launches)
    ? Object.fromEntries(Object.entries(s.launches).filter(([, r]) => obj(r) && typeof r.tries === 'number'))
    : {};
  return {
    ...s,
    seat: (['engineer', 'analyst', 'manager'] as const).includes(s.seat as never) ? s.seat : null,
    levelsDone: arr<string>(s.levelsDone, v => typeof v === 'string'),
    memories: arr<GameState['memories'][number]>(s.memories, m => obj(m) && typeof m.ideaId === 'string' && obj(m.card) && m.card.due != null)
      .map(m => ({ ...m, seen: Array.isArray(m.seen) ? m.seen : [], lapses: typeof m.lapses === 'number' ? m.lapses : 0 })),
    launches: launches as GameState['launches'],
    days: arr<string>(s.days, v => typeof v === 'string'),
    freezes: typeof s.freezes === 'number' ? s.freezes : d.freezes,
    minutes: obj(s.minutes) ? s.minutes : {},
    events: arr<GameState['events'][number]>(s.events, obj),
    mocks: s.mocks === undefined ? undefined : arr<NonNullable<GameState['mocks']>[number]>(s.mocks, obj),
  };
}

/** Progress lives in this browser only. A bad or old save starts fresh instead of crashing. */
export function load(): GameState {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    const s = parseSave(raw);
    // An unreadable save is kept aside, not overwritten, so it can still be recovered.
    if (!s && raw) globalThis.localStorage?.setItem(`${KEY}.unreadable`, raw);
    return s ?? fresh();
  } catch {
    return fresh();
  }
}

/** True when the browser kept the save. False when storage is full or blocked (private mode): play goes on, progress is not kept. */
export function save(s: GameState): boolean {
  try {
    const ls = globalThis.localStorage;
    if (!ls) return false;
    ls.setItem(KEY, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}

export function wipe(): void {
  try { globalThis.localStorage?.removeItem(KEY); } catch { /* nothing to do */ }
}

/** A save file the player can carry to another computer. Plain JSON with a marker line. */
export function exportSave(s: GameState): string {
  return JSON.stringify({ game: KEY, saved: new Date().toISOString(), state: s }, null, 1);
}

/** Reads a save file. Null when it is not a save from this game. */
export function importSave(text: string): GameState | null {
  try {
    const o = JSON.parse(text) as { game?: string; state?: unknown };
    if (o?.game !== KEY) return null;
    return parseSave(JSON.stringify(o.state));
  } catch {
    return null;
  }
}
