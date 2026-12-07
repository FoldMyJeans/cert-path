import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Portrait } from './Portrait';
import { CASTS } from './casts';
import { MOODS } from './types';

const everyone = Object.entries(CASTS).flatMap(([game, cast]) => Object.entries(cast).map(([id, spec]) => ({ game, id, spec })));

describe('cast portraits', () => {
  it('draws every person in every game, as a bust and a badge, in every mood', () => {
    expect(everyone).toHaveLength(12);
    for (const { spec } of everyone) {
      for (const mood of MOODS) {
        for (const variant of ['bust', 'badge'] as const) {
          const svg = renderToStaticMarkup(<Portrait spec={spec} mood={mood} variant={variant} />);
          expect(svg).toContain('<svg');
          expect(svg).not.toMatch(/NaN|undefined/);
        }
      }
    }
  });

  it('shows exactly one mood at a time', () => {
    const svg = renderToStaticMarkup(<Portrait spec={CASTS.pde.priya} mood="worried" />);
    expect(svg.match(/class="tyc-m" opacity="1"/g)).toHaveLength(1);
    expect(svg.match(/class="tyc-m" opacity="0"/g)).toHaveLength(2);
  });

  it('is decorative unless labelled, and holds still when asked', () => {
    expect(renderToStaticMarkup(<Portrait spec={CASTS.adp.gus} />)).toContain('aria-hidden="true"');
    const named = renderToStaticMarkup(<Portrait spec={CASTS.adp.gus} label="Gus, operations" animate={false} />);
    expect(named).toContain('role="img"');
    expect(named).toContain('aria-label="Gus, operations"');
    expect(named).toContain('class="tyc-still"');
  });

  it('honours the system reduced motion setting', () => {
    expect(renderToStaticMarkup(<Portrait spec={CASTS.pmle.risk} variant="bust" />)).toContain('prefers-reduced-motion:reduce');
  });

  it('gives each badge its own clip path id', () => {
    const svg = renderToStaticMarkup(<><Portrait spec={CASTS.pde.dana} /><Portrait spec={CASTS.pde.theo} /></>);
    const ids = [...svg.matchAll(/clipPath id="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(2);
  });
});
