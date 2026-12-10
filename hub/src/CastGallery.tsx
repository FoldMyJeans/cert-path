// #cast: every person in every Tycho game, for design review. Loaded only on that hash.
import { useState } from 'react';
import { Portrait } from '../../shared/cast/Portrait';
import { CASTS, type GameId } from '../../shared/cast/casts';
import { MOODS, type Mood } from '../../shared/cast/types';

const GAME_NAMES: Record<GameId, string> = { pde: 'Professional Data Engineer', adp: 'Associate Data Practitioner', pmle: 'Machine Learning Engineer' };
const ROLES: Record<string, string> = {
  dana: 'CEO, wants it fast', priya: 'CFO, wants it cheap', theo: 'Security, wants it locked down',
  ines: 'Transport office, wants it right', gus: 'Operations, wants it on time', nell: 'Founder, wants it simple', bea: 'Finance, wants it cheap', kofi: 'Rider support and privacy, wants it safe',
  quality: 'Research scientist', speed: 'Product engineer', cost: 'Finance partner', risk: 'Model risk',
};
const label = (m: Mood) => m[0].toUpperCase() + m.slice(1);

export function CastGallery() {
  const [mood, setMood] = useState<Mood>('calm');
  const [still, setStill] = useState(false);
  return (
    <main className="cast-page">
      <h1 tabIndex={-1}>The Tycho cast</h1>
      <div className="cast-controls" role="group" aria-label="Mood">
        {MOODS.map((m) => <button key={m} type="button" aria-pressed={mood === m} onClick={() => setMood(m)}>{label(m)}</button>)}
        <button type="button" aria-pressed={still} onClick={() => setStill(!still)}>Hold still</button>
      </div>
      {(Object.keys(CASTS) as GameId[]).map((game) => (
        <section key={game} aria-labelledby={`cast-${game}`}>
          <h2 id={`cast-${game}`}>{GAME_NAMES[game]}</h2>
          <div className="cast-row">
            {Object.entries(CASTS[game]).map(([id, spec]) => (
              <figure key={id}>
                <Portrait spec={spec} mood={mood} variant="bust" size={168} animate={!still} />
                <figcaption><b>{spec.name}</b><span>{ROLES[id]}</span></figcaption>
                <div className="cast-badges" aria-hidden="true">
                  {[48, 32, 24].map((s) => <Portrait key={s} spec={spec} mood={mood} size={s} animate={!still} />)}
                </div>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
