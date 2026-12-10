import type { ClueSave, GameState, LaunchRecord, LevelBeat, LevelProgress } from './game';
import { fresh, LEVEL_BEATS } from './game';
import { migrate, SAVE_VERSION, settle } from './compat';

/** This game's own save. The other Tycho games keep theirs under other keys on the same site. The key never changes: the version is inside. */
export const KEY = 'tycho.pmle.v1';

/** A save from JSON, upgraded to this build's shape. Null when it is not a usable save, or is from a newer build. */
export function parseSave(raw: string | null | undefined): GameState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!obj(parsed) || !Array.isArray(parsed.levelsDone)) return null;
    const s = migrate(parsed) as unknown as GameState;
    if (s.version !== SAVE_VERSION) return null;
    return settle(repair({ ...fresh(), ...s }));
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
    ? Object.fromEntries(Object.entries(s.launches).filter(([, r]) => obj(r) && typeof r.tries === 'number').map(([k, r]) => [k, repairStored(r)]))
    : {};
  const kept = obj(s.archived) && obj(s.archived.launches)
    ? Object.fromEntries(Object.entries(s.archived.launches).filter(([, r]) => obj(r) && typeof r.tries === 'number'))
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
    mocks: s.mocks === undefined ? undefined : arr<NonNullable<GameState['mocks']>[number]>(s.mocks, m => obj(m) && obj(m.bySection))
      .map(m => (m.unit === undefined || str(m.unit) ? m : { ...m, unit: undefined })),
    mockPitched: s.mockPitched === true ? true : undefined,
    inLevel: repairStep(s.inLevel),
    archived: Object.keys(kept).length ? { launches: kept } : undefined,
  };
}

/** A stored par field in the wrong shape is dropped, so settle() works it out again instead of trusting it. */
function repairStored(r: LaunchRecord): LaunchRecord {
  const out = { ...r } as Partial<LaunchRecord>;
  if (!(Array.isArray(r.firstMarks) && r.firstMarks.every(m => obj(m) && str(m.owner) && typeof m.ok === 'boolean'))) delete out.firstMarks;
  if (typeof r.firstPar !== 'boolean') delete out.firstPar;
  if (!(r.parBill === null || typeof r.parBill === 'number')) delete out.parBill;
  if (r.from !== undefined && !str(r.from)) delete out.from;
  return out as LaunchRecord;
}

const str = (x: unknown): x is string => typeof x === 'string';
const OWNERS = ['job', 'quality', 'speed', 'cost', 'risk'];

/** A level in progress, kept only when its shape is usable. A bad field is dropped, never the whole save. */
function repairStep(x: unknown): LevelProgress | null {
  if (!obj(x) || !str(x.levelId) || !(LEVEL_BEATS as readonly unknown[]).includes(x.beat)) return null;
  const out: LevelProgress = { levelId: x.levelId, beat: x.beat as LevelBeat, incident: x.incident === true, ms: typeof x.ms === 'number' && x.ms >= 0 ? x.ms : 0 };
  if (str(x.attemptPick)) out.attemptPick = x.attemptPick;
  if (typeof x.attemptCorrect === 'boolean') out.attemptCorrect = x.attemptCorrect;
  if (obj(x.clue) && obj(x.clue.sorts) && ['sort', 'sorted', 'owners', 'done'].includes(x.clue.step as string)) {
    const sorts = Object.fromEntries(Object.entries(x.clue.sorts).filter(([, v]) => v === 'decides' || v === 'detail')) as ClueSave['sorts'];
    const owners = (obj(x.clue.owners) ? Object.fromEntries(Object.entries(x.clue.owners).filter(([, v]) => OWNERS.includes(v as string))) : {}) as ClueSave['owners'];
    out.clue = { sorts, owners, step: x.clue.step as ClueSave['step'] };
  }
  if (Array.isArray(x.clueScore) && x.clueScore.length === 2 && x.clueScore.every(n => typeof n === 'number')) out.clueScore = [x.clueScore[0], x.clueScore[1]];
  if (str(x.said)) out.said = x.said.slice(0, 2000);
  if (typeof x.compared === 'boolean') out.compared = x.compared;
  if (str(x.incidentPick) && (x.incidentConf === 'sure' || x.incidentConf === 'unsure')) { out.incidentPick = x.incidentPick; out.incidentConf = x.incidentConf; }
  if (Number.isInteger(x.matchPick) && (x.matchPick as number) >= -1 && (x.match === 'yes' || x.match === 'no')) { out.matchPick = x.matchPick as number; out.match = x.match; }
  return out;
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
