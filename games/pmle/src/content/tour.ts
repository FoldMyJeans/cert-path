// "How a model learns": the tour before level 1. Tycho Freight parcels, late or on time.
// The numbers here are real: rules are scored on these rows by code, and a test pins every count the copy quotes.

export interface Parcel { id: string; km: number; rain: boolean; late: boolean }

/** Step 1: you are the model. Six parcels, one at a time. */
export const guessParcels: Parcel[] = [
  { id: 'P-311', km: 42, rain: true, late: true },
  { id: 'P-312', km: 8, rain: false, late: false },
  { id: 'P-313', km: 35, rain: false, late: true },
  { id: 'P-314', km: 12, rain: true, late: false },
  { id: 'P-315', km: 47, rain: false, late: true },
  { id: 'P-316', km: 6, rain: true, late: false },
];

/** Step 2 and 4: the eight parcels the rules learn from. Two are odd ones out, so no straight line gets all eight. */
export const trainParcels: Parcel[] = [
  { id: 'T-1', km: 4, rain: false, late: false },
  { id: 'T-2', km: 9, rain: true, late: false },
  { id: 'T-3', km: 12, rain: true, late: true },
  { id: 'T-4', km: 15, rain: false, late: false },
  { id: 'T-5', km: 21, rain: false, late: true },
  { id: 'T-6', km: 26, rain: true, late: false },
  { id: 'T-7', km: 30, rain: false, late: true },
  { id: 'T-8', km: 38, rain: true, late: true },
];

/** Step 4: eight new parcels the rules never saw. Two are odd ones out, as real parcels are, so no rule scores better here than on the past. */
export const newParcels: Parcel[] = [
  { id: 'N-1', km: 7, rain: false, late: false },
  { id: 'N-2', km: 12, rain: false, late: false },
  { id: 'N-3', km: 12, rain: true, late: false },
  { id: 'N-4', km: 13, rain: true, late: true },
  { id: 'N-5', km: 23, rain: false, late: false },
  { id: 'N-6', km: 26, rain: false, late: true },
  { id: 'N-7', km: 27, rain: true, late: true },
  { id: 'N-8', km: 41, rain: false, late: true },
];

/** A straight rule: later than the line means late. */
export const lineRule = (cut: number) => (p: Parcel) => p.km > cut;

/**
 * The wiggly rule: it memorised the eight training parcels, odd ones included.
 * Late around 12 km, late from 20 to 25, on time from 25 to 28, late again past 28.
 */
export const wigglyZones: [number, number][] = [[11, 13], [20, 25], [28, 50]];
export const wigglyRule = (p: Parcel) => wigglyZones.some(([a, b]) => p.km > a && p.km <= b);

export function right(rule: (p: Parcel) => boolean, rows: Parcel[]): number {
  return rows.filter(p => rule(p) === p.late).length;
}

/** The best any straight line can do on the training parcels, and the lines that do it. */
export function bestLine(rows: Parcel[]): { score: number; cuts: number[] } {
  let score = 0;
  let cuts: number[] = [];
  for (let c = 0; c <= 50; c++) {
    const s = right(lineRule(c), rows);
    if (s > score) { score = s; cuts = [c]; } else if (s === score) cuts.push(c);
  }
  return { score, cuts };
}

/**
 * Step 3: the machine's turn on 10,000 parcels. A seeded synthetic set where distance mostly decides
 * and rain adds a little. Training tries lines, then a line per weather, and keeps the best.
 * Returns the share wrong after each round, so the curve on screen is computed, not drawn.
 */
export function machineRounds(): { wrong: number[]; cutDry: number; cutRain: number } {
  let a = 12345;
  const rnd = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const rows: Parcel[] = [];
  for (let i = 0; i < 10000; i++) {
    const km = Math.round(rnd() * 50);
    const rain = rnd() < 0.3;
    const edge = rain ? 18 : 24;
    // Mostly the pattern, with about one parcel in ten breaking it, as real parcels do.
    const late = rnd() < 0.1 ? km <= edge : km > edge;
    rows.push({ id: String(i), km, rain, late });
  }
  const err = (f: (p: Parcel) => boolean) => rows.filter(p => f(p) !== p.late).length / rows.length;
  const wrong: number[] = [];
  // Round 0: guess everything on time.
  wrong.push(err(() => false));
  // Rounds 1 to 4: try lines from coarse to fine, keep the best so far.
  let best = { cut: 0, e: 1 };
  for (const step of [25, 12, 6, 1]) {
    for (let c = 0; c <= 50; c += step) { const e = err(lineRule(c)); if (e < best.e) best = { cut: c, e }; }
    wrong.push(best.e);
  }
  // Round 5: one line for dry days, one for rain.
  let dry = best.cut, wet = best.cut, be = best.e;
  for (let d = 10; d <= 35; d++) for (let w = 10; w <= 35; w++) {
    const e = err(p => p.km > (p.rain ? w : d));
    if (e < be) { be = e; dry = d; wet = w; }
  }
  wrong.push(be);
  return { wrong: wrong.map(x => Math.round(x * 1000) / 10), cutDry: dry, cutRain: wet };
}
