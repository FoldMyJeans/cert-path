import { useEffect, useMemo, useRef, useState } from 'react';
import type { Level as LevelT, Owner, Unit, IncidentVariant } from '../engine/types';
import type { Confidence } from '../engine/recall';
import { AttemptBeat, ClueBeat, IncidentBeat, Speech } from './Beats';
import { Cloud } from './cloud';
import { Diagram } from './Diagram';
import { newCases } from '../engine/course';

export interface LevelResult { attemptCorrect: boolean; clueRight: number; clueTotal: number; minutes: number; cases: string[] }

type Beat = 'hook' | 'incident' | 'attempt' | 'cases' | 'clue' | 'done';

export function LevelScreen({ unit, level, incident, done, met, onIncident, onFinish, onLeave }: {
  unit: Unit;
  /** The cast the player has met so far: the clue only offers these. */
  met?: Owner[];
  level: LevelT;
  incident: { variant: IncidentVariant; due: boolean; fromLevel: LevelT; fresh?: boolean } | null;
  done: string[];
  onIncident: (ideaId: string, variantId: string, correct: boolean, conf: Confidence, recall: boolean) => void;
  onFinish: (r: LevelResult) => void;
  onLeave: () => void;
}) {
  const cases = useMemo(() => newCases(level.idea), [level]);
  const [caseAt, setCaseAt] = useState(0);
  const beats: Beat[] = useMemo(() => [
    'hook', ...(incident ? ['incident' as const] : []), 'attempt', ...(cases.length ? ['cases' as const] : []), 'clue', 'done',
  ], [incident, cases]);
  const [beat, setBeat] = useState<Beat>('hook');
  const [attemptCorrect, setAttemptCorrect] = useState(false);
  const [clue, setClue] = useState<[number, number]>([0, 0]);
  const t0 = useRef(Date.now());
  const h1 = useRef<HTMLHeadingElement>(null);
  const next = () => setBeat(b => beats[beats.indexOf(b) + 1]);
  useEffect(() => { h1.current?.focus(); window.scrollTo({ top: 0 }); }, [beat, caseAt]);
  const idx = level ? unit.levels.indexOf(level) + 1 : 0;
  const labels: Record<Beat, string> = { hook: 'Brief', incident: 'Incident', attempt: 'Try it', cases: 'New cases', clue: 'Find the clue', done: 'Done' };
  const shown = beats.filter((b): b is Exclude<Beat, 'hook'> => b !== 'hook');
  const minutes = Math.max(1, Math.round((Date.now() - t0.current) / 60000));

  return (
    <div className="wrap stack" style={{ gap: 20 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div className="row" style={{ gap: 8 }}>
          <button type="button" className="iconbtn" aria-label="Leave the level" onClick={onLeave}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
          <div>
            <div className="small" style={{ fontWeight: 650 }}>{unit.title} · Level {idx}</div>
            <h1 className="h2" ref={h1} tabIndex={-1}>{beat === 'hook' ? level.title : beat === 'cases' ? `New case ${caseAt + 1} of ${cases.length}` : labels[beat]}</h1>
          </div>
        </div>
        <div className="beats" aria-label={`Step ${Math.max(1, (shown as Beat[]).indexOf(beat) + 1)} of ${shown.length}`}>
          {shown.map(b => {
            const on = beats.indexOf(b) < beats.indexOf(beat) ? 'done' : b === beat ? 'now' : 'later';
            return <span key={b} className="beat" data-on={on}><i /><span>{labels[b]}</span></span>;
          })}
          <span className="beat-count" aria-hidden="true">{Math.max(1, (shown as Beat[]).indexOf(beat) + 1)} of {shown.length}</span>
        </div>
      </div>

      {beat === 'hook' && (
        <div className="play">
          <div className="stage">
            <Cloud unit={unit} done={done} launched={false} />
          </div>
          <div className="card stack">
            <Speech who={level.hookBy} text={level.hook} />
            <div className="panel panel-plain">
              <b>This level</b>
              {`${incident ? 'An incident from an earlier idea, then one' : 'One'} new idea to try, ${cases.length === 2 ? 'two' : cases.length === 3 ? 'three' : 'four'} new cases of it, then a clue to find.`}
            </div>
            <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={next}>Start</button>
          </div>
        </div>
      )}

      {beat === 'incident' && incident && (
        <IncidentBeat
          v={incident.variant} fresh={incident.fresh}
          why={incident.due ? `Back from “${incident.fromLevel.title}”, due today.` : `Back from “${incident.fromLevel.title}”. Sooner than you would expect. That is on purpose.`}
          onDone={(c, conf) => { onIncident(incident.fromLevel.idea.id, incident.variant.id, c, conf, !!incident.variant.recall); next(); }}
        />
      )}

      {beat === 'attempt' && (
        <AttemptBeat a={level.idea.attempt} qkey={level.idea.attempt.key ?? level.idea.id} title="Try it first. Then see it." onDone={c => { setAttemptCorrect(c); next(); }} />
      )}

      {beat === 'cases' && cases[caseAt] && (
        <IncidentBeat key={cases[caseAt].id} v={cases[caseAt]} practice
          why="The same idea as the one you just tried."
          onDone={() => { if (caseAt + 1 < cases.length) setCaseAt(caseAt + 1); else next(); }}
        />
      )}

      {beat === 'clue' && (
        <ClueBeat clue={level.idea.clue} met={met} onDone={(r, t) => { setClue([r, t]); next(); }} />
      )}

      {beat === 'done' && (
        <div className="play">
          <div className="stage stack">
            <span className="rush" aria-hidden="true">{level.peak.title}</span>
            <Diagram sim={level.peak.sim} label={`${level.peak.title}. ${level.peak.sim.log ?? ''}`} rush />
          </div>
          <div className="card stack">
            <Speech who={level.peak.by} text={level.peak.text} />
            {attemptCorrect
              ? <div className="panel panel-good"><b>It held</b>Your part is running at Tycho Bikes now.</div>
              : <div className="panel panel-warn"><b>Running, after a miss</b>Your part is running at Tycho Bikes now. The first run did not hold, so this idea comes back soon as an incident.</div>}
            <span className="kicker">Built</span>
            <p className="h2">{level.idea.part}</p>
            <div className="panel panel-info"><b>The idea</b>{level.idea.idea}</div>
            <ul className="stack" style={{ margin: 0, padding: 0, listStyle: 'none', gap: 6, fontSize: 15 }}>
              <li>Try it: {attemptCorrect ? 'right first run' : 'missed first run. It comes back soon as an incident.'}</li>
              <li>Find the clue: {clue[0]} of {clue[1]} points (an extra pick costs one)</li>
              <li>Time: about {minutes} min</li>
            </ul>
            <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => onFinish({ attemptCorrect, clueRight: clue[0], clueTotal: clue[1], minutes, cases: cases.map(c => c.id) })}>Continue</button>
          </div>
        </div>
      )}
    </div>
  );
}
