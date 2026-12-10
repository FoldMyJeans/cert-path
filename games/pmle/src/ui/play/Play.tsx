import type { ReactElement } from 'react';
import type { Choice, Play as PlayT } from '../../engine/types';
import { Slider } from './Slider';
import { Predict } from './Predict';
import { Spot } from './Spot';
import { Order } from './Order';
import { Sort } from './Sort';

const BUILT = { slider: Slider, predict: Predict, spot: Spot, order: Order, sort: Sort };

/** Formats that only help the player think: they never pick an option, so the options stay on screen and the player picks one. */
export const picksByOptions = (play: PlayT | undefined): boolean => !!play && (play.kind === 'order' || play.kind === 'sort' || play.kind === 'spot');

/** Whether this format has a component yet. Try it shows the plain option list when it does not. */
export function hasPlay(play: PlayT | undefined): play is PlayT {
  return !!play && !!BUILT[play.kind];
}

/** The option ids a format can land on by itself. */
function reached(play: PlayT, options: Choice[]): string[] {
  switch (play.kind) {
    case 'slider': return play.stops.flatMap(s => (s.option ? [s.option] : []));
    case 'predict': return play.shapes.map(s => s.option);
    case 'spot': case 'order': case 'sort': return options.map(o => o.id);
  }
}

/**
 * The Try it input for a level that has one. Each format ends by picking 1 of the options. Options the format
 * cannot land on (a different kind of move, like retraining instead of moving a threshold) sit under it as buttons.
 */
export function PlayInput({ play, options, pick, setPick, qkey, correct }: { play: PlayT; options: Choice[]; pick: string | null; setPick: (id: string | null) => void; qkey: string; correct: string }) {
  const base = { options, pick, setPick, qkey, correct };
  const hit = reached(play, options);
  const rest = options.filter(o => !hit.includes(o.id));
  let input: ReactElement | null = null;
  switch (play.kind) {
    case 'slider': input = <Slider {...base} play={play} />; break;
    case 'predict': input = Predict && <Predict {...base} play={play} />; break;
    case 'spot': input = Spot && <Spot {...base} play={play} />; break;
    case 'order': input = Order && <Order {...base} play={play} />; break;
    case 'sort': input = Sort && <Sort {...base} play={play} />; break;
  }
  return (
    <div className="stack" style={{ gap: 12 }}>
      {input}
      {rest.length > 0 && (
        <div className="stack" style={{ gap: 6 }}>
          <span className="small">Or a different move:</span>
          <div className="opts" role="group" aria-label="Other moves">{rest.map(o => (
            <button key={o.id} type="button" className="opt" aria-pressed={pick === o.id} onClick={() => setPick(pick === o.id ? null : o.id)}>{o.label}</button>
          ))}</div>
        </div>
      )}
    </div>
  );
}
