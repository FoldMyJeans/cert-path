// Hidden-letter moose. The anatomy carries the letters:
// Y = the whole silhouette. H = cheek strokes + brow bar. T = brow bar + nose bridge.
// O = the muzzle ring the cheeks close into. C = each cupped palm.

const STROKE = 'M58.6 79C64 74.6 68.6 68.4 69.4 61C69.9 53 69 48.6 71.6 45.6C78 41.4 89 38.8 96.6 30.4'
  + 'C99.2 26.4 100.4 20 99.8 13Q97.6 17 95.2 21Q95.4 14 93.4 8.4Q91.2 14.4 89 19Q88.6 12 85.6 6.6Q83.6 13.4 82 19.4Q80.6 14.4 77.2 10'
  + 'Q77.4 17.6 75.6 23.6C72.8 30.4 66.8 33.4 64.6 38.6C63 43 62.6 48 62.6 54C62.6 61 61.4 66.6 59.4 70.4C58.2 72.6 56.6 74 54.6 75Z';
const TIP = 'M89 19Q88.6 12 85.6 6.6Q83.6 13.4 82 19.4L85.6 20.6Z';

// o: { ink, bg, blue, blueO, blueTip, browY, stemW, ring }
export function hiddenMoose(o, size = 100) {
  const m = (s) => `<g transform="translate(100 0) scale(-1 1)">${s}</g>`;
  const by = o.browY ?? 43.5, bh = o.browH ?? 5.2, sw = o.stemW ?? 5.2;
  const ring = o.ring ?? 4.6;
  const eye = `<path d="M53.2 ${by + bh + 4.6}C55.4 ${by + bh + 2.4} 58 ${by + bh + 1.6} 60.4 ${by + bh + 1.8}C59.4 ${by + bh + 4.6} 56.8 ${by + bh + 6.4} 54 ${by + bh + 6.6}Z" fill="${o.ink}"/>`;
  let s = `<path d="${STROKE}" fill="${o.ink}"/>`;
  s = s + m(s) + eye + m(eye);
  // brow bar: H crossbar and T top
  s += `<rect x="36" y="${by}" width="28" height="${bh}" fill="${o.ink}"/>`;
  // nose bridge: T stem, down into the O
  s += `<rect x="${50 - sw / 2}" y="${by + 1}" width="${sw}" height="${(o.stemEnd ?? 69) - by}" rx="${o.stemEnd ? sw / 2 : 0}" fill="${o.ink}"/>`;
  // O: the cheeks close into a heavy rounded muzzle; the lower face outline is the O
  if (o.uMuzzle) {
    const mw = o.mw ?? 8.4;
    s += `<path d="M61.4 60C61.6 70 60 79.6 55.2 84.6C52.8 87 47.2 87 44.8 84.6C40 79.6 38.4 70 38.6 60" fill="none" stroke="${o.blueO ? o.blue : o.ink}" stroke-width="${mw}" stroke-linecap="round"/>`;
    const n = `<path d="M53.4 84.2L57.4 82.4L56.4 86.8Z" fill="${o.bg}"/>`;
    s += n + m(n);
  } else {
    const rx = o.orx ?? 12.6, ry = o.ory ?? 10.6, oy = o.oy ?? 80.4;
    s += `<ellipse cx="50" cy="${oy}" rx="${rx - ring / 2}" ry="${ry - ring / 2}" fill="none" stroke="${o.blueO ? o.blue : o.ink}" stroke-width="${ring}"/>`;
  }
  if (o.ears) {
    // C: ears cupped outward
    const r = 5.2, cx = 75.4, cy = 50.6, a0 = 52, a1 = 308;
    const P = (a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
    const [x0, y0] = P(a0), [x1, y1] = P(a1);
    const ear = `<path d="M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 1 1 ${x1.toFixed(2)} ${y1.toFixed(2)}" fill="none" stroke="${o.ink}" stroke-width="${o.earW ?? 3.8}" stroke-linecap="round"/>`;
    s += ear + m(ear);
  }
  if (o.blueTip) s += `<path d="${TIP}" fill="${o.blue}"/>`;
  return `<svg viewBox="0 0 100 96" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
