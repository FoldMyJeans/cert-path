import type { Artefact, Cell, QueryArt, Sim, SimEdge, SimNode, TableArt, TileArt, Tone } from '../engine/types';

// Small builders every unit file uses, so content reads like a picture of the system.

export const n = (id: string, label: string, meter?: string, tone?: Tone, dashed?: boolean): SimNode => ({ id, label, meter, tone, dashed });
export const e = (from: string, to: string, flow = 2, tone?: Tone, label?: string): SimEdge => ({ from, to, flow, tone, label });
export const sim = (nodes: SimNode[], edges: SimEdge[], log?: string, art?: Artefact[]): Sim => ({ nodes, edges, log, art });
/** Artefacts only: a table, a query or a tile with no boxes above it. */
export const only = (art: Artefact[], log?: string): Sim => ({ nodes: [], edges: [], log, art });

export const table = (title: string, columns: string[], rows: Cell[][], o: Omit<TableArt, 'kind' | 'title' | 'columns' | 'rows'> = {}): TableArt =>
  ({ kind: 'table', title, columns, rows, ...o });
export const query = (sql: string, scanned: string, o: Omit<QueryArt, 'kind' | 'sql' | 'scanned'> = {}): QueryArt =>
  ({ kind: 'query', sql, scanned, ...o });
export const tile = (title: string, value: string, o: Omit<TileArt, 'kind' | 'title' | 'value'> = {}): TileArt =>
  ({ kind: 'tile', title, value, ...o });
