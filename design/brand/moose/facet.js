// Faceted Tycho moose. Right half is drawn by hand on a 100 x 100 grid; the left half mirrors it.
// Each facet: [points, role]. Roles: 'f' face, 'a' antler, 'e' ear, 'cut' background-coloured cut, 'blue' highlight.

const P = {
  // head
  H0: [50, 33], H1: [60, 32], H2: [67, 38], H3: [68, 46], H4: [64, 56], H5: [61, 64], H6: [64, 73], H7: [64, 84], H8: [59, 92], H9: [50, 93],
  C1: [50, 42], C2: [50, 56], C3: [50, 68], C4: [50, 80], S1: [59, 45], S2: [57, 60], S3: [57, 74],
  // ear
  E0: [66, 39], E1: [80, 38.5], E2: [91, 45.5], E3: [80, 50], E4: [67.5, 47.5],
  // antler
  R0: [55, 33.5], I0: [61, 27], B0: [66, 31.5], B1: [75, 30.5], B2: [86, 27.5], B3: [95, 21.5], T6: [99, 14],
  Q0: [67, 24], Q1: [75, 21], Q2: [83, 18], Q3: [91, 14.5],
  T0: [58, 11], N0: [65, 18], T1: [69, 5], N1: [73, 14], T2: [79, 2], N2: [82, 11.5], T3: [88.5, 3], N3: [90.5, 10.5], T4: [97, 5.5],
};

const FACETS = [
  // face: anatomical planes
  [['H0', 'H1', 'H2', 'S1', 'C1'], 'f'], [['S1', 'H2', 'H3'], 'f'], [['S1', 'H3', 'H4', 'S2'], 'f'], [['C1', 'S1', 'S2', 'C3'], 'f'],
  [['S2', 'H4', 'H5', 'S3'], 'f'], [['C3', 'S2', 'S3', 'C4'], 'f'], [['S3', 'H5', 'H6', 'H7', 'H8', 'C4'], 'f'], [['C4', 'H8', 'H9'], 'f'],
  // ear
  [['E0', 'E1', 'E2'], 'e'], [['E0', 'E2', 'E3', 'E4'], 'e'],
  // beam and brow tine
  [['R0', 'I0', 'Q0', 'B0'], 'a'], [['I0', 'T0', 'N0', 'Q0'], 'a'],
  // palm
  [['B0', 'Q0', 'Q1', 'B1'], 'a'], [['B1', 'Q1', 'Q2', 'B2'], 'a'], [['B2', 'Q2', 'Q3', 'B3'], 'a'], [['B3', 'Q3', 'T6'], 'a'],
  [['Q0', 'N0', 'T1', 'N1', 'Q1'], 'a'], [['Q1', 'N1', 'T2', 'N2', 'Q2'], 'a'], [['Q2', 'N2', 'T3', 'N3', 'Q3'], 'a'], [['Q3', 'N3', 'T4', 'T6'], 'a'],
];

const EYE = [[56, 47.6], [66.5, 43.6], [63.4, 48.6], [59, 50]];
const NOSTRIL = [[52.5, 81], [59, 79], [58.5, 85.5], [54, 85.5]];

const mir = ([x, y]) => [100 - x, y];
const pts = (a) => a.map(([x, y]) => `${x},${y}`).join(' ');

// opts: { ink, bg, blue, gap, highlight: 'tine' | 'eye' | 'none', cuts: true }
export function facetMoose(o, size = 100) {
  const gap = o.gap ?? 0.9;
  const hiTine = o.highlight === 'tine' ? 'Q2,N2,T3,N3,Q3' : '';
  let s = '';
  for (const [side, map] of [['R', (p) => p], ['L', mir]]) {
    for (const [names, role] of FACETS) {
      const key = names.join(',');
      const fill = side === 'R' && key === hiTine ? o.blue : o.ink;
      s += `<polygon points="${pts(names.map((n) => map(P[n])))}" fill="${fill}"/>`;
    }
    if (o.cuts !== false) {
      const eyeFill = o.highlight === 'eye' ? o.blue : o.bg;
      s += `<polygon points="${pts(EYE.map(map))}" fill="${eyeFill}" stroke="${o.bg}" stroke-width="${o.highlight === 'eye' ? 0 : gap * 0.4}"/>`;
      s += `<polygon points="${pts(NOSTRIL.map(map))}" fill="${o.bg}"/>`;
    }
  }
  // gaps: redraw every edge in background colour
  let g = '';
  for (const map of [(p) => p, mir]) for (const [names] of FACETS) g += `<polygon points="${pts(names.map((n) => map(P[n])))}"/>`;
  const gaps = `<g fill="none" stroke="${o.bg}" stroke-width="${gap}" stroke-linejoin="round">${g}</g>`;
  return `<svg viewBox="0 0 100 96" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">${s}${o.solid ? '' : gaps}</svg>`;
}

// Constellation: the same mesh as stars and lines. Tycho mapped a thousand stars by eye.
export function starMoose(o, size = 100) {
  const edges = new Set();
  let lines = '', dots = '';
  for (const map of [(p) => p, mir]) {
    for (const [names] of FACETS) {
      names.forEach((n, i) => {
        const a = map(P[n]), b = map(P[names[(i + 1) % names.length]]);
        const k = [a, b].map(String).sort().join('|');
        if (edges.has(k)) return; edges.add(k);
        lines += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
      });
    }
    const seen = new Set();
    for (const [names] of FACETS) for (const n of names) {
      if (seen.has(n)) continue; seen.add(n);
      const [x, y] = map(P[n]);
      const big = ['T2', 'T4', 'E2', 'H9', 'T1'].includes(n);
      dots += `<circle cx="${x}" cy="${y}" r="${big ? 1.9 : 1.2}" fill="${map === mir || n !== 'T3' ? o.ink : o.blue}"/>`;
    }
  }
  const blue = (() => { const [x, y] = P.T3; return `<circle cx="${x}" cy="${y}" r="2.6" fill="${o.blue}"/>`; })();
  return `<svg viewBox="0 0 100 96" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"><g stroke="${o.ink}" stroke-width="${o.line ?? 0.7}" stroke-linecap="round" opacity=".75">${lines}</g>${dots}${blue}</svg>`;
}

// Minimal mesh: fewest planes that still read as a moose.
const M = {
  H0: [50, 33], H1: [60, 32], H2: [67, 38], H3: [68, 47], H4: [64, 57], H5: [61, 65], H6: [64, 74], H7: [64, 84], H8: [59, 92], H9: [50, 93],
  C2: [50, 57], C3: [50, 69],
  E0: [66, 39.5], E1: [80, 38.5], E2: [91, 45.5], E3: [80, 50], E4: [68, 48],
  R0: [55, 33.5], I0: [61, 25.5], B0: [66, 32], B1: [78, 31], B3: [94, 23], T6: [99, 15],
  Ta: [68, 4], Na: [75, 15.5], Tb: [83, 1.5], Nb: [90, 13], Tc: [98, 4.5], Qb: [82.5, 22],
};
export const MIN_FACETS = [
  [['H0', 'H1', 'H2', 'H3', 'C2'], 'f'], [['C2', 'H3', 'H4', 'H5', 'C3'], 'f'], [['C3', 'H5', 'H6', 'H7', 'H8', 'H9'], 'f'],
  [['E0', 'E1', 'E2', 'E3', 'E4'], 'e'],
  [['R0', 'I0', 'Ta', 'Na', 'Tb', 'Nb', 'Tc', 'T6', 'B3', 'B1', 'B0'], 'a'],
  [['Na', 'Tb', 'Nb', 'Qb'], 'blue'],
];
const MIN_EYE = [[56.2, 46], [64.6, 43.4], [61.4, 47.6]];
const MIN_NOSE = [[53, 82], [57.6, 80.6], [55.2, 84.6]];

// o: { ink, bg, blue, gap, solid, nose: bool, blueBoth: bool }
export function minMoose(o, size = 100) {
  const gap = o.gap ?? 1.3;
  let s = '', g = '';
  for (const [side, map] of [['R', (p) => p], ['L', mir]]) {
    for (const [names, role] of MIN_FACETS) {
      const p = pts(names.map((n) => map(M[n])));
      const isBlue = role === 'blue' && (side === 'R' || o.blueBoth);
      if (role === 'blue' && !isBlue) continue;
      s += `<polygon points="${p}" fill="${isBlue ? o.blue : o.ink}"/>`;
      g += `<polygon points="${p}"/>`;
    }
    s += `<polygon points="${pts(MIN_EYE.map(map))}" fill="${o.bg}"/>`;
    if (o.nose !== false) s += `<polygon points="${pts(MIN_NOSE.map(map))}" fill="${o.bg}"/>`;
  }
  const gaps = o.solid ? '' : `<g fill="none" stroke="${o.bg}" stroke-width="${gap}" stroke-linejoin="round">${g}</g>`;
  return `<svg viewBox="0 0 100 96" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">${s}${gaps}</svg>`;
}
