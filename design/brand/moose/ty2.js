// Ty moose, round 2 (after expert review): solid muzzle gives the Y its stem, ears, blunt palm tines,
// square T that closes the forehead. Right half drawn; evenodd window is the face.

export const MOOSE_HALF =
  // outer: forehead, beam, palm with four blunt tines, palm underside, cheek, muzzle, nose
  'M49.6 33L60 32.4C64 31.6 69 29 73 26.4L75.2 13.6Q76.2 10.6 78 12.4L80.4 16.4L82.4 11.6Q84 9 85.8 11.4L87.6 15.2L89.4 11Q91 8.6 92.8 10.8L94.4 14.4L96.4 10.8Q98.6 8.8 99.4 12'
  + 'L99.6 22C99.4 27.6 96.8 31 92.6 33.2C87.6 35.6 81 36.6 75.6 38.2C72.4 39.2 70.6 40.4 69.6 42'
  + 'C69.2 50 68.4 57 66.4 62.6C65.2 66.4 62.8 70.2 62.4 75C62.2 81 62.6 85 61.2 89C60 93.6 55.6 95.4 49.6 95.4Z'
  // window: the face
  + 'M49.6 40H60.6C60.8 49 60.2 57 58.6 62.6C57.6 66 55.8 67.8 53.4 68.2H49.6Z';
export const EAR_HALF = 'M68.8 41.8C72.6 39.8 77 40.2 80.4 42.8C77 46.2 72.4 47.8 68.4 47.2Z';
export const EYE_HALF = 'M55.4 52.2a1.9 1.7 0 1 0 3.8 0a1.9 1.7 0 1 0 -3.8 0Z';
export const T_PATH = 'M39.4 40H60.6V46.4H53.2V64.6H46.8V46.4H39.4Z';

export function tyMoose2(o, size = 100) {
  const m = (s) => `<g transform="translate(100 0) scale(-1 1)">${s}</g>`;
  const half = `<path d="${MOOSE_HALF}" fill-rule="evenodd"/>${o.ears !== false ? `<path d="${EAR_HALF}"/>` : ''}${o.eyes ? `<path d="${EYE_HALF}"/>` : ''}`;
  const s = `<g fill="${o.ink}">${half}${m(half)}</g><path d="${T_PATH}" fill="${o.blueT === false ? o.ink : o.blue}"/>`;
  return `<svg viewBox="0 0 100 98" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
