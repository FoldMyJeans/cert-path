import { useEffect, useMemo, useRef, useState } from 'react';
import { TrapCheck, trapMode } from './TrapCheck';
import { useMotion } from './motion';
import { AskCoach } from './AskCoach';
import { TeamCard } from './Cast';
import { TestOut, testOutCases } from './TestOut';
import type { Level as LevelT, Unit, IncidentVariant } from '../engine/types';
import type { Confidence } from '../engine/recall';
import { AttemptBeat, ClueBeat, IncidentBeat, Speech } from './Beats';
import { Cloud } from './cloud';
import { Diagram } from './Diagram';
import { Gloss } from './Gloss';
import { course } from '../content/course';
import { levelsOf } from '../engine/course';
import { clueIsOptional } from '../engine/clue';
import { pageName, sourceLinks, VISIBLE_LINKS } from '../engine/sources';
import type { ClueSave, LevelProgress } from '../engine/game';
import { MicButton, addSpoken } from './Mic';
import { EventCard, Previously, SayIt, TeamIntros } from './StoryBits';
import { bridge, incidentIntros, openingIntros, practiceIntros } from './continuity';
import { NewTerms } from './Look';
import { briefLooks } from './firstMeet';

export interface LevelResult { attemptCorrect: boolean; clueRight: number; clueTotal: number; minutes: number; selfCheck?: 'yes' | 'part' | 'no' | 'testout' | null }

type Beat = 'hook' | 'testout' | 'incident' | 'attempt' | 'clue' | 'done';

export { pageName };

/** What this level holds, in the order it comes, from the steps it really has. */
function plan(beats: string[], clueOptional = false): string {
  const parts = [beats.includes('incident') && 'an incident from an earlier idea', 'one new idea to try', beats.includes('clue') && (clueOptional ? 'a clue to find (you can skip it)' : 'a clue to find')].filter(Boolean) as string[];
  const s = parts.join(', then ');
  return s[0].toUpperCase() + s.slice(1) + '.';
}

export function LevelScreen({ unit, level, incident, done, resume, onStep, onIncident, onFinish, onLeave, onDrill }: {
  unit: Unit;
  level: LevelT;
  incident: { variant: IncidentVariant; due: boolean; fromLevel: LevelT } | null;
  done: string[];
  /** Words this level's brief is the first to use. */
  words?: string[];
  onIncident: (ideaId: string, variantId: string, correct: boolean, conf: Confidence) => void;
  onFinish: (r: LevelResult) => void;
  onLeave: () => void;
  /** A done level: replay its decision as exam style cases, with no story. */
  onDrill?: () => void;
  /** This level's saved step, when the player left it part way. The level opens there. */
  resume?: LevelProgress | null;
  /** Called at every step with the step and the answers so far, so the save carries them. */
  onStep?: (p: LevelProgress) => void;
}) {
  // A saved step past its incident keeps the incident in the step row; a saved step on an incident that is no longer due moves on to Try it.
  const skip = level.skip ?? [];
  const hasIncident = !skip.includes('incident') && (resume ? resume.incident && (resume.beat !== 'incident' || !!incident) : !!incident);
  const beats: Beat[] = useMemo(() => (['hook', 'incident', 'attempt', 'clue', 'done'] as Beat[])
    .filter(b => (b !== 'incident' || hasIncident) && (b !== 'clue' || !skip.includes('clue'))), [hasIncident, level.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // A saved step this level no longer has (a skipped incident or clue) opens the step after it.
  const [beat, setBeat] = useState<Beat>(() => (resume ? (beats.includes(resume.beat) ? resume.beat : resume.beat === 'incident' ? 'attempt' : 'done') : 'hook'));
  const [attemptCorrect, setAttemptCorrect] = useState(resume?.attemptCorrect ?? false);
  const [attemptPick, setAttemptPick] = useState<string | undefined>(resume?.attemptPick);
  const [clueSave, setClueSave] = useState<ClueSave | undefined>(resume?.clue);
  const [clue, setClue] = useState<[number, number]>(resume?.clueScore ?? [0, 0]);
  // A committed incident pick, saved so a reload or a return opens it answered and locked.
  const [incSave, setIncSave] = useState<{ pick: string; conf: Confidence } | null>(resume?.incidentPick && resume.incidentConf ? { pick: resume.incidentPick, conf: resume.incidentConf } : null);
  // Self explanation: the player says why it worked before reading the idea, then compares.
  const [said, setSaid] = useState(resume?.said ?? '');
  const [compared] = useState(resume?.compared ?? false);
  // The trap check's result: an exam check or true or false on the idea and its near miss.
  const [match, setMatch] = useState<'yes' | 'no' | null>(resume?.match ?? null);
  const first = unit === course.units[0];
  const clueOptional = clueIsOptional(unit.levels.indexOf(level));
  const reflect = level.reflect?.trim() || 'Why did this work? Say it in one line.';
  const idea = useRef<HTMLDivElement>(null);
  useEffect(() => { if (match) idea.current?.focus(); }, [match]);
  // The pages this idea was checked against, only for what this level teaches: two worth a click, the rest behind a disclosure.
  const sources = useMemo(() => sourceLinks(level), [level]);
  const t0 = useRef(Date.now() - (resume?.ms ?? 0));
  // Every step and answer goes into the save, so a reload opens the level here.
  const step = useRef(onStep);
  step.current = onStep;
  useEffect(() => {
    if (beat === 'hook' || beat === 'testout') return;
    step.current?.({
      levelId: level.id, beat, incident: hasIncident, ms: Date.now() - t0.current,
      ...(attemptPick ? { attemptPick, attemptCorrect } : {}),
      ...(clueSave ? { clue: clueSave } : {}),
      ...(beat === 'done' ? { clueScore: clue } : {}),
      ...(said ? { said } : {}),
      ...(compared ? { compared } : {}),
      ...(incSave ? { incidentPick: incSave.pick, incidentConf: incSave.conf } : {}),
      ...(match ? { matchPick: -1, match } : {}),
    });
  }, [beat, level.id, hasIncident, attemptPick, attemptCorrect, clueSave, clue, said, compared, incSave, match]);
  const h1 = useRef<HTMLHeadingElement>(null);
  const next = () => setBeat(b => beats[beats.indexOf(b) + 1]);
  const { hush } = useMotion();
  useEffect(() => { hush(); h1.current?.focus(); window.scrollTo({ top: 0 }); }, [beat, hush]);
  const idx = level ? unit.levels.indexOf(level) + 1 : 0;
  const labels: Record<Beat, string> = { hook: 'Brief', testout: 'Test out', incident: 'Incident', attempt: 'Try it', clue: 'Find the clue', done: 'Done' };
  const finish = () => { if (said.trim()) rememberSaid(level.idea.id, said.trim()); onFinish({ attemptCorrect, clueRight: clue[0], clueTotal: clue[1], minutes, selfCheck: match }); };
  const before = incident ? saidFor(incident.fromLevel.idea.id) : null;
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
            <h1 className="h2" ref={h1} tabIndex={-1}>{beat === 'hook' ? level.title : labels[beat]}</h1>
          </div>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <TeamCard />
          <AskCoach context={{ title: level.title, idea: beat === 'clue' || beat === 'done' ? level.idea.idea : undefined, screen: true }} />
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
        <div className="play hookplay">
          <div className="card stack">
            <Speech who={level.hookBy} text={level.hook} first={first} incident />
            {level.hookPlain && <p className="small" style={{ margin: 0 }}><b>What this means: </b><Gloss text={level.hookPlain} /></p>}
            <TeamIntros lines={openingIntros(level)} />
            {idx === 1 && <Previously unit={unit} />}
            <EventCard id={level.event} />
            {briefLooks(level.idea.attempt.key ?? level.idea.id).length > 0 && <NewTerms looks={briefLooks(level.idea.attempt.key ?? level.idea.id)} />}
            <div className="panel panel-plain">
              <b>This level</b>
              {level.brief && <Gloss text={level.brief} />}
              <span className="small" style={{ display: 'block', marginTop: level.brief ? 8 : 0 }}>{plan(beats, clueOptional)}</span>
            </div>
            <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={next}>Start</button>
            {testOutCases(level).length > 0 && <button type="button" className="btn btn-quiet btn-wide" onClick={() => setBeat('testout')}>I know this: test out</button>}
            {onDrill && <button type="button" className="btn btn-quiet btn-wide" onClick={onDrill}>Practise this decision: exam style cases, no story</button>}
          </div>
          <div className="stage stack" style={{ gap: 8 }}>
            <span className="small" style={{ fontWeight: 700 }}>Where this sits at Tycho</span>
            <Cloud unit={unit} done={done} launched={false} focus={level.id} />
          </div>
        </div>
      )}

      {beat === 'testout' && (
        <TestOut level={level} onMiss={() => setBeat(beats[1])}
          onPass={() => onFinish({ attemptCorrect: true, clueRight: 0, clueTotal: 0, minutes: Math.max(1, Math.round((Date.now() - t0.current) / 60000)), selfCheck: 'testout' })} />
      )}

      {beat === 'incident' && incident && before && (
        <div className="panel panel-plain"><b>Last time you said</b>“{before}”</div>
      )}
      {beat === 'incident' && incident && (
        <div className="stack" style={{ gap: 6 }}>
          <p className="lead" style={{ margin: 0 }}>{bridge(level, incident.variant, incident.fromLevel)}</p>
          <TeamIntros lines={incidentIntros(level, incident.variant)} />
        </div>
      )}
      {beat === 'incident' && incident && (
        <IncidentBeat
          v={incident.variant}
          why={incident.due ? 'An idea you learned, in a new setting. Due today.' : 'Something you built before, somewhere else at Tycho.'}
          after={`From “${incident.fromLevel.title}”, ${unit.levels.includes(incident.fromLevel) ? 'earlier in this unit' : 'an earlier unit'}.`}
          saved={incSave} onCommit={(pick, conf) => setIncSave({ pick, conf })}
          onDone={(c, conf) => { onIncident(incident.fromLevel.idea.id, incident.variant.id, c, conf); next(); }}
        />
      )}

      {beat === 'attempt' && (
        <AttemptBeat a={level.idea.attempt} qkey={level.idea.attempt.key ?? level.idea.id} title="Make your best pick. You will see what happens either way."
          first={attemptPick} onRun={(id, c) => { setAttemptPick(id); setAttemptCorrect(c); }} onDone={c => { setAttemptCorrect(c); next(); }} />
      )}

      {beat === 'clue' && (
        <ClueBeat clue={level.idea.clue} practice={level.idea.practice} practiceIntro={practiceIntros(level)} askOwners={!first} saved={clueSave} onSave={setClueSave} onDone={(r, t) => { setClue([r, t]); next(); }} />
      )}
      {beat === 'clue' && clueOptional && (
        <button type="button" className="btn btn-quiet btn-wide" onClick={() => { setClue([0, 0]); next(); }}>Skip the clue</button>
      )}

      {beat === 'done' && (
        <div className="play">
          <div className="stage stack">
            <span className="rush" aria-hidden="true">{level.peak.title}</span>
            <Diagram sim={level.peak.sim} label={`${level.peak.title}. ${level.peak.sim.log ?? ''}`} rush />
          </div>
          <div className="card stack">
            <Speech who={level.peak.by} text={level.peak.text} first={first} />
            {attemptCorrect
              ? <div className="panel panel-good"><b>It works</b>What you built is now running on Google Cloud, for real.</div>
              : <div className="panel panel-info"><b>It works, with the best pick</b>What you built is now running on Google Cloud.</div>}
            <span className="kicker">Built</span>
            <p className="h2">{level.idea.part}</p>
            {level.proof && <div className="panel panel-plain"><b>How we know it works</b><Gloss text={level.proof} /></div>}
            <label className="stack" style={{ gap: 6 }}>
              <span style={{ fontWeight: 800 }}>{reflect}</span>
              <span className="small">Optional. Your line is shown back to you the next time an incident uses this idea.</span>
              <span className="row" style={{ gap: 8, alignItems: 'center', flexWrap: 'nowrap' }}>
                <input type="text" className="explain" style={{ flex: 1, minWidth: 0, minHeight: 44 }} maxLength={200} spellCheck value={said} onChange={ev => setSaid(ev.target.value)} placeholder="One line, or skip it" />
                <MicButton what="your line" onText={t => setSaid(x => addSpoken(x, t))} />
              </span>
            </label>
            <TrapCheck level={level} mode={trapMode(levelsOf(course).indexOf(level))} index={levelsOf(course).indexOf(level)} done={match} onDone={setMatch} />
            {match && (
              <>
                <div className="panel panel-info" ref={idea} tabIndex={-1}><b>The idea, said right</b>{level.idea.idea}
                  {sources.length > 0 && (
                    <span className="sources small" style={{ display: 'block', marginTop: 6 }}>
                      <span style={{ display: 'block' }}><b>Checked against:</b></span>
                      {sources.slice(0, VISIBLE_LINKS).map(x => (
                        <span key={x.url} style={{ display: 'block', marginTop: 2 }}>
                          <a href={x.url} target="_blank" rel="noopener noreferrer" aria-label={`${x.label}, ${x.site} page, opens in a new tab`}>{x.label}</a>
                          <span> {x.why}</span>
                        </span>
                      ))}
                      {sources.length > VISIBLE_LINKS && (
                        <details style={{ marginTop: 4 }}>
                          <summary style={{ cursor: 'pointer', minHeight: 32 }}>Sources ({sources.length})</summary>
                          <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                            {sources.map(x => <li key={x.url}><a href={x.url} target="_blank" rel="noopener noreferrer" aria-label={`${x.label}, ${x.site} page, opens in a new tab`}>{x.label}</a></li>)}
                          </ul>
                        </details>
                      )}
                    </span>
                  )}
                </div>
                <SayIt line={level.sayIt} first={first} />
              </>
            )}
                        <ul className="row" aria-label="This level" style={{ margin: 0, padding: 0, listStyle: 'none', gap: 8, flexWrap: 'wrap' }}>
              <li className="chip" data-good={attemptCorrect || undefined}>Try it: {attemptCorrect ? 'best pick first time' : 'best pick on a second look'}</li>
              {clue[1] > 0 && <li className="chip" data-good={clue[0] === clue[1] || undefined}>Clue: {clue[0]} of {clue[1]} right</li>}
              <li className="chip">About {minutes} min</li>
            </ul>
            {match && (
              <p className="small" style={{ margin: 0 }}>
                <strong>{idx < unit.levels.length ? `Next level, ${unit.levels[idx].title}:` : 'Next:'}</strong> {idx < unit.levels.length ? `${unit.levels[idx].symptom}.` : `the launch. Build the whole system from blank.`}
              </p>
            )}
            {match && <button type="button" className="btn btn-primary btn-wide" onClick={finish}>Continue</button>}
          </div>
        </div>
      )}
    </div>
  );
}

// The player's own line from the Done step, kept per idea on this device, so the next incident of the idea can show it back.
const SAID_KEY = 'tycho.pmle.said.v1';
function saidMap(): Record<string, string> {
  try { const m = JSON.parse(localStorage.getItem(SAID_KEY) ?? '{}'); return m && typeof m === 'object' ? m : {}; } catch { return {}; }
}
function rememberSaid(ideaId: string, line: string) {
  try { localStorage.setItem(SAID_KEY, JSON.stringify({ ...saidMap(), [ideaId]: line.slice(0, 200) })); } catch { /* storage full or blocked: the line is a nicety */ }
}
function saidFor(ideaId: string): string | null {
  const v = saidMap()[ideaId];
  return typeof v === 'string' && v.trim() ? v : null;
}
