// Two-stroke moose: each stroke is cheek, then beam, then palm. The face is the space between them.
// Right half drawn, left mirrored.

const STROKE = 'M51.5 94C61 87.5 68.5 75 69.4 61C69.9 53 69 48.6 71.6 45.6C78 41.4 89 38.8 96.6 30.4'
  + 'C99.2 26.4 100.4 20 99.8 13Q97.6 17 95.2 21Q95.4 14 93.4 8.4Q91.2 14.4 89 19Q88.6 12 85.6 6.6Q83.6 13.4 82 19.4Q80.6 14.4 77.2 10'
  + 'Q77.4 17.6 75.6 23.6C72.8 30.4 66.8 33.4 64.6 38.6C63 43 62.6 48 62.6 54C62.6 64 61.4 72 59.4 79C57.6 85 55 90 51.5 94Z';
const TIP = 'M89 19Q88.6 12 85.6 6.6Q83.6 13.4 82 19.4L85.6 20.6Z';
const EYE = 'M52 53.6C54.4 51 57.4 49.8 60 49.8C59 52.8 56.2 55 52.8 55.2Z';
const NOSTRIL = 'M52.2 77.6C54.4 77.4 55.8 79 55.2 81.2C54.8 82.6 53.4 83.2 52.2 82.6C51.2 81.4 51 78.8 52.2 77.6Z';
const NOSE = 'M50 72.4C52.6 72.4 54.4 74 54.2 76.4C54 78.6 52.4 80.6 50 82.4C47.6 80.6 46 78.6 45.8 76.4C45.6 74 47.4 72.4 50 72.4Z';

// o: { ink, bg, blue, nose: 'drop' | 'nostrils', blueTip: bool }
export function curveMoose(o, size = 100) {
  const m = (s) => `<g transform="translate(100 0) scale(-1 1)">${s}</g>`;
  const half = `<path d="${STROKE}" fill="${o.ink}"/><path d="${EYE}" fill="${o.ink}"/>`
    + (o.nose === 'nostrils' ? `<path d="${NOSTRIL}" fill="${o.ink}"/>` : '');
  let s = half + m(half);
  if (o.nose !== 'nostrils') s += `<path d="${NOSE}" fill="${o.ink}"/>`;
  if (o.blueTip) s += `<path d="${TIP}" fill="${o.blue}"/>`;
  return `<svg viewBox="0 0 100 98" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
