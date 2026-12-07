// The ADP map: a bike route across Port Alder. Four stations, one per exam section, then City Hall.
// Built stops are solid, unbuilt ones dashed: the same signature as everything else in Tycho.

export interface Stop { id: string; title: string; sub: string; weight?: number }

export function Route({ stops, built, here, label, onPick, locked, hall }: {
  stops: Stop[];
  /** How many stops are solid, from the start. */
  built: number;
  /** The stop the bike stands at. */
  here?: number;
  label: string;
  onPick?: (i: number) => void;
  /** Stops that cannot be opened yet. */
  locked?: boolean[];
  /** City Hall lights up once the contract is renewed. */
  hall?: 'renewed' | 'probation';
}) {
  return (
    <nav className="route" aria-label={label}>
      <ol>
        {stops.map((s, i) => {
          const state = i < built ? 'built' : i === here ? 'here' : 'later';
          const inner = (
            <>
              <span className="route-dot" aria-hidden="true">
                {i < built
                  ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12l5 5L20 6" /></svg>
                  : <span>{i + 1}</span>}
              </span>
              <span className="route-text">
                <b>{s.title}</b>
                <span>{s.sub}{s.weight ? ` · about ${s.weight}% of the exam` : ''}</span>
              </span>
              {i === here && <span className="route-bike" aria-hidden="true"><Bike /></span>}
            </>
          );
          return (
            <li key={s.id} data-state={state}>
              {onPick
                ? <button type="button" className="route-stop" disabled={locked?.[i]} aria-current={i === here ? 'step' : undefined} onClick={() => onPick(i)}>{inner}<span className="sr">{state === 'built' ? ', built' : state === 'here' ? ', you are here' : ', ahead on the route'}</span></button>
                : <div className="route-stop" aria-current={i === here ? 'step' : undefined}>{inner}<span className="sr">{state === 'built' ? ', built' : state === 'here' ? ', you are here' : ', ahead on the route'}</span></div>}
            </li>
          );
        })}
        <li data-state="end" data-hall={hall}>
          <div className="route-stop">
            <span className="route-dot route-hall" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M3 10l9-6 9 6M5 10v9M9 10v9M15 10v9M19 10v9M3 20h18" /></svg>
            </span>
            <span className="route-text"><b>City Hall</b><span>{hall === 'renewed' ? 'Contract renewed for three years.' : hall === 'probation' ? 'Renewed for now, with conditions.' : 'Week 12. The city decides on the contract.'}</span></span>
          </div>
        </li>
      </ol>
    </nav>
  );
}

export function Bike({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.62} viewBox="0 0 42 26" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="17" r="7" /><circle cx="33" cy="17" r="7" /><path d="M9 17l7-11h11l6 11M16 6l7 11h-6M25 3h5" />
    </svg>
  );
}
