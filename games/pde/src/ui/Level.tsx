import { useEffect, useMemo, useRef, useState } from 'react';
import type { Level as LevelT, Unit, IncidentVariant } from '../engine/types';
import type { Confidence } from '../engine/recall';
import { AttemptBeat, ClueBeat, IncidentBeat, Speech, whyNow } from './Beats';
import { CoachSayItBack } from './Coach';
import { Cloud } from './cloud';
import { Diagram } from './Diagram';
import { useMotion } from './motion';
import { define } from '../content/glossary';
import { pageName, sourcesOf } from './sources';

export interface LevelResult { attemptCorrect: boolean; clueRight: number; clueTotal: number; minutes: number }

type Beat = 'hook' | 'incident' | 'attempt' | 'clue' | 'done';

export function LevelScreen({ unit, level, incident, done, words = [], onIncident, onFinish, onLeave }: {
  unit: Unit;
  level: LevelT;
  incident: { variant: IncidentVariant; due: boolean; today?: boolean; fresh?: boolean; gap?: boolean; fromLevel: LevelT } | null;
  done: string[];
  /** Words this level's brief is the first to use. */
  words?: string[];
  onIncident: (ideaId: string, variantId: string, correct: boolean, conf: Confidence) => void;
  onFinish: (r: LevelResult) => void;
  onLeave: () => void;
}) {
  const beats: Beat[] = useMemo(() => (incident ? ['hook', 'incident', 'attempt', 'clue', 'done'] : ['hook', 'attempt', 'clue', 'done']), [incident]);
  const [beat, setBeat] = useState<Beat>('hook');
  const [attemptCorrect, setAttemptCorrect] = useState(false);
  const [clue, setClue] = useState<[number, number]>([0, 0]);
  // Self explanation: the player says why it worked before reading the idea, then compares.
  const [said, setSaid] = useState('');
  const [compared, setCompared] = useState(false);
  const idea = useRef<HTMLDivElement>(null);
  useEffect(() => { if (compared) idea.current?.focus(); }, [compared]);
  const t0 = useRef(Date.now());
  const h1 = useRef<HTMLHeadingElement>(null);
  const next = () => setBeat(b => beats[beats.indexOf(b) + 1]);
  // Each step starts with an empty status region, so the last step's announcement is not read again.
  const { announce } = useMotion();
  useEffect(() => { announce(''); }, [beat, announce]);
  useEffect(() => { h1.current?.focus(); window.scrollTo({ top: 0 }); }, [beat]);
  const idx = level ? unit.levels.indexOf(level) + 1 : 0;
  const labels: Record<Beat, string> = { hook: 'Brief', incident: 'Incident', attempt: 'Try it', clue: 'Find the clue', done: 'Done' };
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
            <div className="small" style={{ fontWeight: 650 }}>{unit.title} · Level {idx}{beat === 'hook' ? '' : ` · ${labels[beat]}`}</div>
            {/* The level keeps its name on every step; the step sits in the line above and in the step bar. */}
            <h1 className="h2" ref={h1} tabIndex={-1}>{level.title}</h1>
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
            {words.length > 0 && (
              <div className="panel panel-info" role="note" aria-label="New words in this level">
                <b>New words in this level</b>
                {words.map(w => <span key={w} style={{ display: 'block', marginTop: 4 }}><strong>{w}:</strong> {define(w)}</span>)}
              </div>
            )}
            <div className="panel panel-plain">
              <b>This level</b>
              {incident ? 'An incident from an earlier idea, then one new idea to try, then a clue to find.' : 'One new idea to try, then a clue to find.'}
            </div>
            <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={next}>Start</button>
          </div>
        </div>
      )}

      {beat === 'incident' && incident && (
        <IncidentBeat
          v={incident.variant}
          today={incident.today}
          fresh={incident.fresh}
          gap={incident.gap}
          why={whyNow(incident)}
          after={`From “${incident.fromLevel.title}”, ${unit.levels.includes(incident.fromLevel) ? 'earlier in this unit' : 'an earlier unit'}.`}
          onDone={(c, conf) => { onIncident(incident.fromLevel.idea.id, incident.variant.id, c, conf); next(); }}
        />
      )}

      {beat === 'attempt' && (
        <AttemptBeat a={level.idea.attempt} qkey={level.idea.attempt.key ?? level.idea.id} title="Try it first. Then see it." onDone={c => { setAttemptCorrect(c); next(); }} />
      )}

      {beat === 'clue' && (
        <ClueBeat clue={level.idea.clue} onDone={(r, t) => { setClue([r, t]); next(); }} />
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
              ? <div className="panel panel-good"><b>It held</b>Your part is running on Google Cloud now.</div>
              : <div className="panel panel-info"><b>Running now, with the fix</b>Your first run missed, so this idea comes back soon as an incident.</div>}
            <span className="kicker">Built</span>
            <p className="h2">{level.idea.part}</p>
            {!compared ? (
              <form className="stack" style={{ gap: 8 }} onSubmit={ev => { ev.preventDefault(); setCompared(true); }}>
                <label htmlFor="explain" style={{ fontWeight: 800 }}>Why did the fix work? Say it in one line, before you read the idea. Typing is optional.</label>
                <textarea id="explain" className="explain" rows={2} value={said} onChange={ev => setSaid(ev.target.value)} placeholder="Type it, or just say it to yourself" />
                <button type="submit" className="btn btn-primary btn-wide">Compare with the idea</button>
              </form>
            ) : (
              <>
                {said.trim() && <div className="panel panel-plain"><b>You said</b>{said.trim()}</div>}
                <div className="panel panel-info" ref={idea} tabIndex={-1}><b>The idea</b>{level.idea.idea}
                  <span className="small" style={{ display: 'block', marginTop: 6 }}>Checked against Google: {sourcesOf(level.idea.facts).map((u, k) => <span key={u}>{k ? ', ' : ''}<a href={u} target="_blank" rel="noreferrer" aria-label={`${pageName(u)}, Google page, opens in a new tab`}>{pageName(u)}</a></span>)}</span></div>
                <CoachSayItBack facts={[level.idea.idea, level.idea.attempt.setup, level.idea.attempt.why, ...level.idea.attempt.options.map(o => `${o.label}: ${o.consequence}`)]}
                  task={`${level.idea.attempt.ask} Why did the fix work?`} answer={said} />
              </>
            )}
            <ul className="stack" style={{ margin: 0, padding: 0, listStyle: 'none', gap: 6, fontSize: 15 }}>
              <li>Try it: {attemptCorrect ? 'right first run' : 'missed first run'}</li>
              <li>Find the clue: {clue[0]} of {clue[1]} points </li>
              <li>Time: about {minutes} min</li>
            </ul>
            {compared && (
              <p className="small" style={{ margin: 0 }}>
                <strong>Next:</strong> {idx < unit.levels.length ? `${unit.levels[idx].title}. ${unit.levels[idx].symptom}.` : `the ${unit.title} launch. Build the whole pipeline from blank.`}
              </p>
            )}
            {compared && <button type="button" className="btn btn-primary btn-wide" onClick={() => onFinish({ attemptCorrect, clueRight: clue[0], clueTotal: clue[1], minutes })}>Continue</button>}
          </div>
        </div>
      )}
    </div>
  );
}
