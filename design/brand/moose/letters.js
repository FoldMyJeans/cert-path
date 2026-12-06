// Letter moose: built only from the strokes of T, Y, C, H, O at one weight.
// T = antler beam + nose bridge. Y = each antler fork. C = each ear. H = cheeks + brow. O = the nose.

const line = (x1, y1, x2, y2) => `M${x1} ${y1}L${x2} ${y2}`;
// arc from angle a0 to a1 (degrees, 0 = right, clockwise in screen space)
function arc(cx, cy, r, a0, a1) {
  const p = (a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

// o: { ink, blue, bg, w, cap, v: variant, blueO, show }
export function letterMoose(o, size = 100) {
  const w = o.w ?? 6.4;
  const v = o.v ?? 1;
  const G = {
    // T: antler beam and nose bridge
    T: [line(12, 30, 88, 30), line(50, 30, 50, 52)],
    // Y: a fork at each end of the beam
    Y: [line(12, 30, 12, 21), line(12, 21, 4, 8), line(12, 21, 21, 9), line(88, 30, 88, 21), line(88, 21, 96, 8), line(88, 21, 79, 9)],
    // H: cheeks and brow
    H: [line(37, 30, 37, 72), line(63, 30, 63, 72), line(37, 52, 63, 52)],
    // C: ears, cupped outward
    C: [arc(70.5, 42, 7.5, 45, 315), arc(29.5, 42, 7.5, 225, 495)],
  };
  if (v === 2) {
    // softer: H legs taper into the O, brow sits lower
    G.H = [line(37, 30, 37, 70), line(63, 30, 63, 70), line(37, 56, 63, 56)];
    G.T = [line(12, 30, 88, 30), line(50, 30, 50, 56)];
  }
  const O = { cx: 50, cy: 79, r: 13 };
  const cap = o.cap ?? 'round';
  const show = o.show ?? 'TYCHO';
  let s = `<g fill="none" stroke="${o.ink}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="round">`;
  for (const k of 'TYHC') if (show.includes(k)) s += G[k].map((d) => `<path d="${d}"/>`).join('');
  s += '</g>';
  if (show.includes('O')) s += `<circle cx="${O.cx}" cy="${O.cy}" r="${O.r}" fill="none" stroke="${o.blueO ? o.blue : o.ink}" stroke-width="${w}"/>`;
  // eyes
  s += `<circle cx="43.6" cy="42" r="${w * 0.42}" fill="${o.ink}"/><circle cx="56.4" cy="42" r="${w * 0.42}" fill="${o.ink}"/>`;
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
