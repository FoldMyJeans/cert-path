// Swept and carved Tycho moose: curved blade antlers, negative-space carving.
// Right half is drawn; the left is the same group mirrored.

const ANTLER = 'M56 40C70 40.5 86 35.5 97 23.5C99 18 100.2 11 99.6 3.6Q96.4 7.8 94.2 11.6Q93.4 6 90.6 1.2Q88.2 5.8 86.6 10.2Q84.8 5 81.4 2.2Q80 7 79 11.8Q76.2 7.6 72.6 5.4Q72.8 10.6 72.4 15.8Q69.2 12.6 65.2 11.2Q66.2 18.4 64.2 25.2C61.6 30.4 58.8 33.4 56 36Z';
const EAR = 'M65.5 42C74 37.5 84.5 37.5 93 43C86.5 47.5 78 51 67.5 51.5Z';
const HEAD = 'M50 34C56 34 62 36 66 40L69 47C67 53 64 57 62 61C61 66 63 71 64 76C65 83 62 90 56 93L50 96L44 93C38 90 35 83 36 76C37 71 39 66 38 61C36 57 33 53 31 47L34 40C38 36 44 34 50 34Z';

const CUT_R = [
  'M54.5 50.5C57.5 47.2 61.5 45.6 66 45.4C64 48.8 60.5 51.2 56 51.8Z', // eye
  'M60.5 56.5L67 62.5L65.8 64Z', // cheek
  'M57 76.5C60 78 61 81 59.5 84L58.6 83.2C59.4 81 58.8 79.2 56.6 77.6Z', // nostril line
];
const STROKE_R = [
  ['M60.5 37.2C71 35.4 83 31.4 93 22.6', 1.3], // antler streak
  ['M70 46.2C76 44.4 82 44.2 87.5 44.2', 1.1], // inner ear
];
const NOSE_PLANE = 'M50 49.5L52.6 54.5L54.2 70.2L50 72.8L45.8 70.2L47.4 54.5Z';
const MOUTH = 'M43.5 89.6C47.5 91.2 52.5 91.2 56.5 89.6';

// o: { ink, bg, blue, accent: 'eyes' | 'tip' | 'none' }
export function sweptMoose(o, size = 100) {
  const mirror = (s) => `<g transform="translate(100 0) scale(-1 1)">${s}</g>`;
  const half = `<path d="${ANTLER}" fill="${o.ink}"/><path d="${EAR}" fill="${o.ink}"/>`;
  let body = half + mirror(half) + `<path d="${HEAD}" fill="${o.ink}"/>`;
  const cutsR = CUT_R.map((d, i) => `<path d="${d}" fill="${i === 0 && o.accent === 'eyes' ? o.blue : o.bg}"/>`).join('')
    + STROKE_R.map(([d, w]) => `<path d="${d}" fill="none" stroke="${o.bg}" stroke-width="${w}" stroke-linecap="round"/>`).join('');
  body += cutsR + mirror(cutsR);
  body += `<path d="${NOSE_PLANE}" fill="${o.bg}"/><path d="${MOUTH}" fill="none" stroke="${o.bg}" stroke-width="1.3" stroke-linecap="round"/>`;
  if (o.accent === 'tip') body += `<circle cx="98.2" cy="2.2" r="0" fill="${o.blue}"/>`;
  return `<svg viewBox="0 -1 100 98" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
}
