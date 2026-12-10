// Moose mark explorations. Each function returns an SVG string.
// c = { ink, blue, bg } colours. Cut-outs use a mask so they work on any background.

let uid = 0;
const id = (p) => `${p}${++uid}`;
const rect = (x, y, w, h, rx, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
const svg = (vb, body, size) => `<svg viewBox="${vb}" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

// Bar-chart antlers: a blade with tines of given heights rising from it.
function antlers({ ink, blue }, { left, right, blueAt = [1, 1], y = 17, blade = 7, tw = 4.4, gap = 1.6, x0 = 3, span = 58 }) {
  let s = rect(x0, y, span, blade, blade / 2, ink);
  const step = tw + gap;
  left.forEach((h, i) => {
    s += rect(x0 + 1 + i * step, y + 2 - h, tw, h, tw / 2, blueAt[0] === 0 && blueAt[1] === i ? blue : ink);
  });
  right.forEach((h, i) => {
    const x = x0 + span - 1 - tw - (right.length - 1 - i) * step;
    s += rect(x, y + 2 - h, tw, h, tw / 2, blueAt[0] === 1 && blueAt[1] === i ? blue : ink);
  });
  return s;
}

const HEAD = 'M21 21H43Q45 21 44.6 23.5L41.6 40Q41.2 42.5 42 44.5L43.2 49Q45 58 36 58H28Q19 58 20.8 49L22 44.5Q22.8 42.5 22.4 40L19.4 23.5Q19 21 21 21Z';
const EARS = (fill) => `<ellipse cx="15.5" cy="27" rx="6" ry="2.8" transform="rotate(25 15.5 27)" fill="${fill}"/><ellipse cx="48.5" cy="27" rx="6" ry="2.8" transform="rotate(-25 48.5 27)" fill="${fill}"/>`;
const FACE_CUTS = '<circle cx="27" cy="31" r="2.3"/><circle cx="37" cy="31" r="2.3"/><ellipse cx="28.6" cy="51.5" rx="1.8" ry="2.5"/><ellipse cx="35.4" cy="51.5" rx="1.8" ry="2.5"/>';

function masked(vb, inner, cuts) {
  const m = id('m');
  const [x, y, w, h] = vb.split(' ');
  return `<mask id="${m}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/><g fill="#000">${cuts}</g></mask><g mask="url(#${m})">${inner}</g>`;
}

export const marks = {
  // A. The T: antlers are the crossbar, the face is the stem.
  tee(c, size = 64) {
    const inner = antlers(c, { left: [11, 7, 13], right: [9, 15, 10], blueAt: [1, 1] }) + EARS(c.ink) + `<path d="${HEAD}" fill="${c.ink}"/>`;
    return svg('0 0 64 64', masked('0 0 64 64', inner, FACE_CUTS), size);
  },

  // B. Growth: one continuous chart rising left to right across both antlers.
  growth(c, size = 64) {
    const inner = antlers(c, { left: [5, 7, 9], right: [11, 13, 16], blueAt: [1, 2] }) + EARS(c.ink) + `<path d="${HEAD}" fill="${c.ink}"/>`;
    return svg('0 0 64 64', masked('0 0 64 64', inner, FACE_CUTS), size);
  },

  // C. Monoline: one stroke weight, for UI and small sizes.
  line(c, size = 64) {
    const sw = 3.6;
    const tine = (x, h, col) => `<line x1="${x}" y1="19" x2="${x}" y2="${19 - h}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`;
    const body = `<g fill="none" stroke="${c.ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
      <path d="M5 19H59"/>
      <path d="M22.5 21.5L25 41Q25.4 44 24 46.5L23 49Q22 56 29 56H35Q42 56 41 49L40 46.5Q38.6 44 39 41L41.5 21.5"/>
      <path d="M21 25.5L12 29M43 25.5L52 29"/></g>
      ${tine(7, 9, c.ink)}${tine(13, 5, c.ink)}${tine(19, 11, c.ink)}${tine(45, 7, c.ink)}${tine(51, 13, c.blue)}${tine(57, 8, c.ink)}
      <circle cx="28.5" cy="31" r="2" fill="${c.ink}"/><circle cx="35.5" cy="31" r="2" fill="${c.ink}"/>`;
    return svg('0 0 64 64', body, size);
  },

  // D. Moose against the moon: Tycho the astronomer.
  moon(c, size = 64) {
    const inner = `<circle cx="32" cy="38" r="22" fill="${c.blue}"/>` + antlers({ ink: c.ink, blue: c.ink }, { left: [11, 7, 13], right: [9, 15, 10], blueAt: [9, 9] }) + EARS(c.ink) + `<path d="${HEAD}" fill="${c.ink}"/>`;
    return svg('0 0 64 64', masked('0 0 64 64', inner, FACE_CUTS), size);
  },

  // E. Pixel moose: the game version.
  pixel(c, size = 64) {
    // 16 x 15 grid. # ink, b blue, . empty, o cut (left empty).
    const g = [
      '..#........b....',
      '#.#.#......b.#..',
      '#.#.#....#.b.#.#',
      '#.#.#....#.b.#.#',
      '################',
      '.##.########.##.',
      '##..########..##',
      '....#.####.#....',
      '....########....',
      '.....######.....',
      '.....######.....',
      '....########....',
      '....#.####.#....',
      '....########....',
      '.....######.....',
    ];
    let s = '';
    g.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === '#' || ch === 'b') s += `<rect x="${x * 4}" y="${y * 4 + 2}" width="4.04" height="4.04" fill="${ch === 'b' ? c.blue : c.ink}"/>`;
    }));
    return svg('0 0 64 64', s, size);
  },

  // F. Mascot: the character for wins, streaks and incidents.
  mascot(c, size = 64, mood = 'calm') {
    const eye = (cx) => {
      if (mood === 'happy') return `<path d="M${cx - 3.4} 31.5Q${cx} 27 ${cx + 3.4} 31.5" fill="none" stroke="${c.ink}" stroke-width="2.4" stroke-linecap="round"/>`;
      const p = mood === 'alarm' ? 1.6 : 2.4;
      return `<circle cx="${cx}" cy="31" r="4.8" fill="#fff"/><circle cx="${cx + (mood === 'alarm' ? 0 : 0.6)}" cy="${mood === 'alarm' ? 31 : 31.6}" r="${p}" fill="${c.ink}"/>`;
    };
    const brows = mood === 'alarm'
      ? `<path d="M22.6 24.2L30 25.6M41.4 24.2L34 25.6" stroke="${c.ink}" stroke-width="2.2" stroke-linecap="round"/>` : '';
    const mouth = mood === 'happy'
      ? `<path d="M29 53Q32 56 35 53" fill="none" stroke="${c.ink}" stroke-width="2" stroke-linecap="round"/>`
      : mood === 'alarm' ? `<ellipse cx="32" cy="54" rx="2" ry="1.8" fill="${c.ink}"/>` : '';
    const face = 'M20 22H44Q46.5 22 46 25L43 41Q42.6 43.5 43.6 45.5L45 49.5Q46.5 59 36.5 59H27.5Q17.5 59 19 49.5L20.4 45.5Q21.4 43.5 21 41L18 25Q17.5 22 20 22Z';
    const muzzle = 'M23.5 46.5H40.5Q44 47 43.5 51Q42.5 57.5 36 57.5H28Q21.5 57.5 20.5 51Q20 47 23.5 46.5Z';
    const body = antlers({ ink: c.fur, blue: c.blue }, { left: [11, 7, 13], right: [9, 15, 10], blueAt: [1, 1] })
      + EARS(c.fur) + `<path d="${face}" fill="${c.fur}"/><path d="${muzzle}" fill="${c.snout}"/>`
      + `<ellipse cx="28.6" cy="50.2" rx="1.6" ry="2" fill="${c.ink}"/><ellipse cx="35.4" cy="50.2" rx="1.6" ry="2" fill="${c.ink}"/>`
      + eye(27) + eye(37) + brows + mouth;
    return svg('0 0 64 64', body, size);
  },

  // G. Seal: merch, certificates, the footer.
  seal(c, size = 64) {
    const p = id('p');
    const inner = `<g transform="translate(25 22) scale(.78)">${antlers(c, { left: [11, 7, 13], right: [9, 15, 10], blueAt: [1, 1] })}${EARS(c.ink)}<path d="${HEAD}" fill="${c.ink}"/></g>`;
    const cuts = `<g transform="translate(25 22) scale(.78)">${FACE_CUTS}</g>`;
    return svg('0 0 100 100', `<circle cx="50" cy="50" r="47" fill="none" stroke="${c.ink}" stroke-width="2.4"/><circle cx="50" cy="50" r="33" fill="none" stroke="${c.ink}" stroke-width="1"/>
      <path id="${p}" d="M50 50m-40 0a40 40 0 1 1 80 0a40 40 0 1 1 -80 0" fill="none"/>
      <text font-family="Figtree, sans-serif" font-weight="800" font-size="8.2" letter-spacing="2.6" fill="${c.ink}"><textPath href="#${p}" startOffset="2%">TYCHO · DATA DEPARTMENT · EST. 1572 ·</textPath></text>
      ${masked('0 0 100 100', inner, cuts)}`, size);
  },
};

// Wordmark: the t is the moose (antler crossbar, stem below).
export function wordmark(c, height = 64) {
  const t = `<g>${rect(0, 22, 30, 7, 3.5, c.ink)}${rect(1.5, 13, 4.2, 11, 2.1, c.ink)}${rect(7.4, 17, 4.2, 7, 2.1, c.ink)}${rect(18.4, 15, 4.2, 9, 2.1, c.blue)}${rect(24.3, 11, 4.2, 13, 2.1, c.ink)}
    <path d="M11 26H19V52Q19 56 23 56H27V63H21Q11 63 11 53Z" fill="${c.ink}"/></g>`;
  return `<svg viewBox="0 0 172 72" height="${height}" xmlns="http://www.w3.org/2000/svg">${t}
    <text x="31" y="63" font-family="Figtree, sans-serif" font-weight="800" font-size="56" letter-spacing="-2" fill="${c.ink}">ycho</text></svg>`;
}
