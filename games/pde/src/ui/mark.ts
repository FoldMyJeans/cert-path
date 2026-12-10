/**
 * The Tycho moose. The outline is a Y: two strokes rise from the chin, turn out and open into
 * moose palms. The blue T inside is the brow and the nose bridge. Y and T: the first two letters.
 * Drawn on a 100 x 98 grid; the right half is drawn and mirrored.
 * Single source for the header logo, the share card and the SVG files in design/brand and public.
 */
export const MARK_BOX = { w: 100, h: 98 };

export const MOOSE_HALF = 'M49.6 33L60 32.4C64 31.6 69 29 73 26.4L75.2 13.6Q76.2 10.6 78 12.4L80.4 16.4L82.4 11.6Q84 9 85.8 11.4L87.6 15.2L89.4 11Q91 8.6 92.8 10.8L94.4 14.4L96.4 10.8Q98.6 8.8 99.4 12'
  + 'L99.6 22C99.4 27.6 96.8 31 92.6 33.2C87.6 35.6 81 36.6 75.6 38.2C72.4 39.2 70.6 40.4 69.6 42'
  + 'C69.2 50 68.4 57 66.4 62.6C65.2 66.4 62.8 70.2 62.4 75C62.2 81 62.6 85 61.2 89C60 93.6 55.6 95.4 49.6 95.4Z'
  + 'M49.6 40H60.6C60.8 49 60.2 57 58.6 62.6C57.6 66 55.8 67.8 53.4 68.2H49.6Z';

export const EAR_HALF = 'M68.8 41.8C72.6 39.8 77 40.2 80.4 42.8C77 46.2 72.4 47.8 68.4 47.2Z';

export const T_PATH = 'M39.4 40H60.6V46.4H53.2V64.6H46.8V46.4H39.4Z';

export interface MarkColours { moose: string; t: string }
export const MARK_ON = {
  light: { moose: '#16181D', t: '#2F6FEB' },
  dark: { moose: '#F6F8FB', t: '#6E9BF2' },
  blue: { moose: '#FFFFFF', t: '#16181D' },
} satisfies Record<string, MarkColours>;

const MIRROR = `translate(${MARK_BOX.w} 0) scale(-1 1)`;

/** The mark as standalone SVG markup, optionally on a rounded tile (app icon, favicon). */
export function markSvg(c: MarkColours, opts: { tile?: string; pad?: number } = {}): string {
  const half = `<path d="${MOOSE_HALF}" fill-rule="evenodd"/><path d="${EAR_HALF}"/>`;
  const body = `<g fill="${c.moose}">${half}<g transform="${MIRROR}">${half}</g></g><path d="${T_PATH}" fill="${c.t}"/>`;
  if (!opts.tile) return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MARK_BOX.w} ${MARK_BOX.h}">${body}</svg>
`;
  // The palms carry the weight, so the mark sits a little low on the tile.
  const pad = opts.pad ?? 14, size = MARK_BOX.w + pad * 2;
  const y = (size - MARK_BOX.h) / 2 + size * 0.02;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="${(size * 0.22).toFixed(1)}" fill="${opts.tile}"/><g transform="translate(${pad} ${y.toFixed(2)})">${body}</g></svg>
`;
}

/** Draws the mark on a canvas with its top left at (x, y), `w` wide. */
export function drawMark(g: CanvasRenderingContext2D, x: number, y: number, w: number, c: MarkColours) {
  const s = w / MARK_BOX.w;
  const moose = new Path2D(MOOSE_HALF), ear = new Path2D(EAR_HALF), t = new Path2D(T_PATH);
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = c.moose;
  for (const flip of [false, true]) {
    g.save();
    if (flip) { g.translate(MARK_BOX.w, 0); g.scale(-1, 1); }
    g.fill(moose, 'evenodd'); g.fill(ear);
    g.restore();
  }
  g.fillStyle = c.t; g.fill(t);
  g.restore();
}
