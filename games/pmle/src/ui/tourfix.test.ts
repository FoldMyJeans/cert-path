import { describe, expect, it } from 'vitest';
import src from './Tutorial.tsx?raw';
import home from './Home.tsx?raw';
import { INTRO } from './Home';
import { guessParcels, machineRounds, trainParcels } from '../content/tour';

// Tour review, 2026-12-11, notes #27 to #33. Each check names its note.

describe('tour review fixes', () => {
  it('#27 no "every late parcel" claim that the next step\'s parcels break', () => {
    for (const m of src.matchAll(/every late parcel traveled more than (\d+) km/g)) {
      const km = Number(m[1]);
      expect([...guessParcels, ...trainParcels].filter(p => p.late).every(p => p.km > km), m[0]).toBe(true);
    }
  });
  it('#28 at most 2 text screens before the first tap', () => expect(INTRO.length).toBeLessThanOrEqual(2));
  it('#29 a right gut call shows the green success panel', () => expect(src).toMatch(/guesses\[gi\] === shown\.late \? 'panel-good'/));
  it('#30 the question hides once the parcel is answered', () => expect(src).toMatch(/\{!answered && <p[^>]*>Will this parcel arrive late\?/));
  it('#31 the team\'s ask stays on every parcel, not only the first', () => {
    const ask = src.indexOf('wants to warn customers whose parcel will arrive late');
    expect(ask).toBeGreaterThan(0);
    expect(src.slice(Math.max(0, ask - 320), ask)).not.toContain('gi === 0');
  });
  it('#32 Enter advances the intro when focus is on the heading', () => expect(home).toMatch(/ev\.key === 'Enter'/));
  it('#33 the machine\'s bad first try is explained', () => {
    expect(machineRounds().wrong[0]).toBeGreaterThan(25);
    expect(src).toContain('first try knows nothing yet');
  });
});
