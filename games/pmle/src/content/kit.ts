import type { Artefact, CurveArt, GridArt, HistArt, Sim, SimEdge, SimNode, TableArt, TextArt, TilesArt, Tone } from '../engine/types';

// Small builders every unit file uses, so content reads like a picture of the system and its numbers.

export const n = (id: string, label: string, meter?: string, tone?: Tone, dashed?: boolean): SimNode => ({ id, label, meter, tone, dashed });
export const e = (from: string, to: string, flow = 2, tone?: Tone, label?: string): SimEdge => ({ from, to, flow, tone, label });
export const sim = (nodes: SimNode[], edges: SimEdge[], log?: string, art?: Artefact[]): Sim => ({ nodes, edges, log, art });
/** Artefacts only: numbers with no boxes above them. */
export const only = (art: Artefact[], log?: string): Sim => ({ nodes: [], edges: [], log, art });

/** A data table. label marks the answer column; rowTones and cellTones ("row,col") mark what matters. */
export const table = (title: string, cols: string[], rows: (string | number)[][], o: Omit<TableArt, 'kind' | 'title' | 'cols' | 'rows'> = {}): TableArt =>
  ({ kind: 'table', title, cols, rows, ...o });
/** A line chart. says is the one sentence a screen reader hears. */
export const curve = (title: string, x: string, y: string, series: CurveArt['series'], says: string, o: Pick<CurveArt, 'mark' | 'target'> = {}): CurveArt =>
  ({ kind: 'curve', title, x, y, series, says, ...o });
/** Numbers in a row, each with an optional target and tone. */
export const tiles = (...t: TilesArt['tiles']): TilesArt => ({ kind: 'tiles', tiles: t });
export const tile = (label: string, value: string, tone?: Tone, target?: string): TilesArt['tiles'][number] => ({ label, value, tone, target });
/** Two distributions over the same bins: training data against now. */
export const hist = (title: string, bins: string[], a: HistArt['a'], b: HistArt['b'], says: string): HistArt => ({ kind: 'hist', title, bins, a, b, says });
/** What the model said against what was true: [caught, missed, false positives, correct rejections]. */
export const grid = (title: string, pos: string, neg: string, cells: GridArt['cells'], tones?: GridArt['tones']): GridArt => ({ kind: 'grid', title, pos, neg, cells, tones });
/** A prompt and reply, a log, a config, a SQL statement. */
export const text = (title: string, lines: TextArt['lines'], plain?: string): TextArt => (plain ? { kind: 'text', title, lines, plain } : { kind: 'text', title, lines });
