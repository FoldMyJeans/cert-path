import { describe, expect, it } from 'vitest';
import { markSvg, MARK_ON } from './mark';

// The SVG files in design/brand and public are generated from mark.ts. Run with UPDATE_BRAND=1 to rewrite them.
const fs = async (): Promise<{ readFileSync(p: string, e: string): string; writeFileSync(p: string, s: string): void }> =>
  (await import(/* @vite-ignore */ ['node', 'fs'].join(':'))) as never;
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};
const at = (rel: string) => new URL(rel, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

const FILES: [string, string][] = [
  ['../../../../design/brand/tycho-mark.svg', markSvg(MARK_ON.light)],
  ['../../../../design/brand/tycho-mark-light.svg', markSvg(MARK_ON.dark)],
  ['../../../../design/brand/tycho-icon.svg', markSvg(MARK_ON.dark, { tile: '#16181D' })],
  ['../../../../design/brand/tycho-icon-blue.svg', markSvg(MARK_ON.blue, { tile: '#2F6FEB' })],
  ['../../public/favicon.svg', markSvg(MARK_ON.dark, { tile: '#16181D', pad: 8 })],
];

describe('brand files', () => {
  for (const [rel, svg] of FILES) {
    it(`${rel.replace(/^(\.\.\/)+/, '')} matches mark.ts`, async () => {
      const f = await fs();
      if (env.UPDATE_BRAND) f.writeFileSync(at(rel), svg);
      expect(f.readFileSync(at(rel), 'utf8').replace(/\r\n/g, '\n')).toBe(svg);
    });
  }
});
