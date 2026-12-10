// Ty moose: the two-stroke silhouette is the Y; a T inside the face is the brow and nose bridge.

const STROKE = 'M51.5 94C61 87.5 68.5 75 69.4 61C69.9 53 69 48.6 71.6 45.6C78 41.4 89 38.8 96.6 30.4'
  + 'C99.2 26.4 100.4 20 99.8 13Q97.6 17 95.2 21Q95.4 14 93.4 8.4Q91.2 14.4 89 19Q88.6 12 85.6 6.6Q83.6 13.4 82 19.4Q80.6 14.4 77.2 10'
  + 'Q77.4 17.6 75.6 23.6C72.8 30.4 66.8 33.4 64.6 38.6C63 43 62.6 48 62.6 54C62.6 64 61.4 72 59.4 79C57.6 85 55 90 51.5 94Z';
const TIP = 'M89 19Q88.6 12 85.6 6.6Q83.6 13.4 82 19.4L85.6 20.6Z';

// o: { ink, bg, blue, blueTip, blueT, barW (half width), barY, barH, stemW, stemEnd, eyes }
export function tyMoose(o, size = 100) {
  const m = (s) => `<g transform="translate(100 0) scale(-1 1)">${s}</g>`;
  const by = o.barY ?? 42, bh = o.barH ?? 5, hw = o.barW ?? 9.6, sw = o.stemW ?? 5, se = o.stemEnd ?? 78;
  const tc = o.blueT ? o.blue : o.ink;
  let half = `<path d="${STROKE}" fill="${o.ink}"/>`;
  if (o.eyes !== false) half += `<path d="M54 ${by + bh + 5.6}C56 ${by + bh + 3.4} 58.4 ${by + bh + 2.6} 60.6 ${by + bh + 2.8}C59.7 ${by + bh + 5.4} 57.3 ${by + bh + 7.1} 54.7 ${by + bh + 7.3}Z" fill="${o.ink}"/>`;
  let s = half + m(half);
  // T: brow bar and nose bridge; the stem tapers to a point, echoing the chin
  s += `<path d="M${50 - hw} ${by}H${50 + hw}V${by + bh}H${50 + sw / 2}V${se - sw}L50 ${se}L${50 - sw / 2} ${se - sw}V${by + bh}H${50 - hw}Z" fill="${tc}"/>`;
  if (o.blueTip) s += `<path d="${TIP}" fill="${o.blue}"/>`;
  return `<svg viewBox="0 0 100 98" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
