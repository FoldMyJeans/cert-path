// Which line is closest to what the player wrote, by shared words. Word overlap is a weak test of meaning,
// so it only suggests a line when one clearly wins; the player always confirms it.

const STOP = new Set('a an the and or but of to in on at for by with from as is are was were be been it its this that these those than then so if not no do does did can will would should could you your we our they their them he she his her i my me what which who how why when where there here more most less very just only also each every any all some one'.split(' '));

/** Content words, lower case, with a plain s ending dropped so "orders" meets "order". */
export function words(t: string): string[] {
  return [...new Set(t.toLowerCase().match(/[a-z0-9%]+/g) ?? [])]
    .filter(w => w.length > 2 && !STOP.has(w))
    .map(w => (w.length > 4 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w));
}

/** Index of the line that clearly shares the most words with what was written, or null when none clearly wins. */
export function closest(said: string, lines: string[]): number | null {
  const mine = new Set(words(said));
  if (mine.size < 2) return null;
  const scored = lines.map((l, i) => {
    const w = words(l);
    const shared = w.filter(x => mine.has(x)).length;
    return { i, shared, share: w.length ? shared / w.length : 0 };
  }).sort((a, b) => b.share - a.share || b.shared - a.shared);
  const [best, next] = scored;
  if (!best || best.shared < 2) return null;
  if (next && best.share - next.share < 0.15) return null;
  return best.i;
}
