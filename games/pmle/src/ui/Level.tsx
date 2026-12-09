import { useEffect, useMemo, useRef, useState } from 'react';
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
import { facts } from '../content/facts';
import { pageTitles } from '../content/pagetitles';
import type { ClueSave, LevelProgress } from '../engine/game';
import { MicButton, addSpoken } from './Mic';

export interface LevelResult { attemptCorrect: boolean; clueRight: number; clueTotal: number; minutes: number; selfCheck?: 'yes' | 'part' | 'no' | 'testout' | null }

type Beat = 'hook' | 'testout' | 'incident' | 'attempt' | 'clue' | 'done';

/** A readable name for a Google docs link, from its path: product, then topic. "bigquery/.../bigqueryml-syntax-create-glm" reads "BigQuery: create linear and logistic regression". */
const PRODUCTS: Record<string, string> = {
  'gemini-enterprise-agent-platform': 'Agent Platform', 'vertex-ai': 'Agent Platform', bigquery: 'BigQuery', architecture: 'Architecture Center',
  dataflow: 'Dataflow', colab: 'Colab Enterprise', tpu: 'Cloud TPU', blog: 'Google Cloud blog', 'sensitive-data-protection': 'Sensitive Data Protection',
  'document-ai': 'Document AI', 'machine-learning': 'Google ML guides', translate: 'Cloud Translation', 'model-armor': 'Model Armor',
  'kubernetes-engine': 'GKE', build: 'Cloud Build', vision: 'Cloud Vision', 'speech-to-text': 'Speech to Text', run: 'Cloud Run', 'natural-language': 'Natural Language', fh: 'Google',
};
const WORDS: Record<string, string> = { ai: 'AI', ml: 'ML', bqml: 'BigQuery ML', bigqueryml: '', syntax: '', glm: 'linear and logistic regression', kmeans: 'k means', gpu: 'GPU', gpus: 'GPUs', tpu: 'TPU', tpus: 'TPUs', automl: 'AutoML', llm: 'LLM', rag: 'RAG', vpc: 'VPC', sc: 'Service Controls', api: 'API', sdk: 'SDK', xai: 'Explainable AI', pca: 'PCA', arima: 'ARIMA', tf: 'TensorFlow', tfx: 'TFX', kfp: 'Kubeflow Pipelines', mlops: 'MLOps', bigquery: 'BigQuery', vertex: 'Vertex', gemini: 'Gemini' };
export function pageName(u: string): string {
  if (pageTitles[u]) return pageTitles[u];
  let path = '';
  try { path = new URL(u).pathname; } catch { return u; }
  const parts = path.replace(/\.(md|html|txt|pdf)$/, '').split('/').filter(Boolean);
  const product = parts.map(x => PRODUCTS[x]).find(Boolean) ?? 'Google';
  const words = (seg: string) => seg.split(/[-_]+/).map(w => WORDS[w] ?? w).filter(Boolean).join(' ');
  const last = parts[parts.length - 1] ?? '';
  const generic = /^(overview|intro|introduction|docs|index)$/.test(last);
  const topic = generic && parts.length > 1 ? `${words(parts[parts.length - 2])} overview` : words(last);
  return topic && topic !== product ? `${product}: ${topic}` : product;
}
/** Words of b that are not in the longest common run of words with a, so a near miss shows exactly what it changed. */
function wordDiff(a: string, b: string): { w: string; changed: boolean }[] {
  const A = a.split(' '), B = b.split(' ');
  const L = Array.from({ length: A.length + 1 }, () => new Array<number>(B.length + 1).fill(0));
  for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--)
    L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out: { w: string; changed: boolean }[] = [];
  let i = 0, j = 0;
  while (j < B.length) {
    if (i < A.length && A[i] === B[j]) { out.push({ w: B[j], changed: false }); i++; j++; }
    else if (i < A.length && L[i + 1][j] >= L[i][j + 1]) i++;
    else { out.push({ w: B[j], changed: true }); j++; }
  }
  return out;
}

/** What this level holds, in the order it comes, from the steps it really has. */
function plan(beats: string[]): string {
  const parts = [beats.includes('incident') && 'an incident from an earlier idea', 'one new idea to try', beats.includes('clue') && 'a clue to find'].filter(Boolean) as string[];
  const s = parts.join(', then ');
  return s[0].toUpperCase() + s.slice(1) + '.';
}

export function LevelScreen({ unit, level, incident, done, resume, onStep, onIncident, onFinish, onLeave }: {
  unit: Unit;
  level: LevelT;
  incident: { variant: IncidentVariant; due: boolean; fromLevel: LevelT } | null;
  done: string[];
  /** Words this level's brief is the first to use. */
  words?: string[];
  onIncident: (ideaId: string, variantId: string, correct: boolean, conf: Confidence) => void;
  onFinish: (r: LevelResult) => void;
  onLeave: () => void;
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
  // The near miss check: the words of the near miss the player tapped as the wrong ones, and the result once checked.
  const [match, setMatch] = useState<'yes' | 'no' | null>(resume?.match ?? null);
  const [taps, setTaps] = useState<number[]>([]);
  const first = unit === course.units[0];
  const reflect = level.reflect?.trim() || 'Why did this work? Say it in one line.';
  const idea = useRef<HTMLDivElement>(null);
  useEffect(() => { if (match) idea.current?.focus(); }, [match]);
  // The near miss, word by word, with the words that differ from the idea marked. The player looks for those.
  const miss = useMemo(() => wordDiff(level.idea.idea, level.idea.nearMiss), [level]);
  const changed = miss.flatMap((p, k) => (p.changed ? [k] : []));
  // The Google pages this idea was checked against, one link each.
  const sources = useMemo(() => [...new Set(level.idea.facts.map(id => facts.find(f => f.id === id)?.source).filter((u): u is string => !!u))], [level]);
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
  // Right when the taps hit at least 1 changed word and no word the near miss shares with the idea.
  const check = () => { if (match || !taps.length) return; setMatch(taps.some(k => changed.includes(k)) && taps.every(k => changed.includes(k)) ? 'yes' : 'no'); };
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
            <Speech who={level.hookBy} text={level.hook} first={first} />
            {level.hookPlain && <p className="small" style={{ margin: 0 }}><b>What this means: </b><Gloss text={level.hookPlain} /></p>}
            <div className="panel panel-plain">
              <b>This level</b>
              {level.brief && <Gloss text={level.brief} />}
              <span className="small" style={{ display: 'block', marginTop: level.brief ? 8 : 0 }}>{plan(beats)}</span>
            </div>
            <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={next}>Start</button>
            {testOutCases(level).length > 0 && <button type="button" className="btn btn-quiet btn-wide" onClick={() => setBeat('testout')}>I know this: test out</button>}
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
        <IncidentBeat
          v={incident.variant}
          why={incident.due ? 'An idea you learned, in a new setting. Due today.' : 'An idea you learned, in a new setting. Sooner than you would expect, on purpose.'}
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
        <ClueBeat clue={level.idea.clue} practice={level.idea.practice} askOwners={!first} saved={clueSave} onSave={setClueSave} onDone={(r, t) => { setClue([r, t]); next(); }} />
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
              : <div className="panel panel-info"><b>It works, with the best pick</b>What you built is now running on Google Cloud. Your first pick missed, so this idea comes back sooner, in a new setting.</div>}
            <span className="kicker">Built</span>
            <p className="h2">{level.idea.part}</p>
            {level.proof && <div className="panel panel-plain"><b>How we know it works</b><Gloss text={level.proof} /></div>}
            <label className="stack" style={{ gap: 6 }}>
              <span style={{ fontWeight: 800 }}>{reflect}</span>
              <span className="small">Optional. If you type a line, it comes back to you the next time this idea shows up.</span>
              <span className="row" style={{ gap: 8, alignItems: 'center', flexWrap: 'nowrap' }}>
                <input type="text" className="explain" style={{ flex: 1, minWidth: 0, minHeight: 44 }} maxLength={200} spellCheck value={said} onChange={ev => setSaid(ev.target.value)} placeholder="One line, or skip it" />
                <MicButton what="your line" onText={t => setSaid(x => addSpoken(x, t))} />
              </span>
            </label>
            <div className="stack" style={{ gap: 8 }}>
              <span style={{ fontWeight: 800 }} id="miss-q">This sounds right, but some words make it wrong. Which words?</span>
              <p className="lead" role="group" aria-labelledby="miss-q" style={{ margin: 0, lineHeight: '34px' }}>
                {miss.map((p, k) => {
                  const on = taps.includes(k);
                  const state = match ? (p.changed ? 'right' : on ? 'tried' : undefined) : undefined;
                  return <span key={k}>{k ? ' ' : ''}<button type="button" disabled={!!match} aria-pressed={on} data-state={state}
                    onClick={() => setTaps(t => (on ? t.filter(x => x !== k) : [...t, k]))}
                    style={{ font: 'inherit', padding: '2px 4px', margin: '0 -2px', borderRadius: 6, cursor: match ? 'default' : 'pointer', color: 'inherit',
                      border: '1.5px solid ' + (state === 'right' ? 'var(--green)' : state === 'tried' || on ? 'var(--ink)' : 'transparent'),
                      background: state === 'right' ? 'var(--green-surface)' : on ? '#F3F5F8' : 'transparent', textDecoration: match || on ? 'none' : 'underline dotted var(--line-strong)' }}>{p.w}</button></span>;
                })}
              </p>
              {!match && <span className="small">{taps.length ? `${taps.length} ${taps.length === 1 ? 'word' : 'words'} marked. Tap again to unmark.` : 'Tap the words to mark them.'}</span>}
              {!match && <button type="button" className="btn btn-primary btn-wide" disabled={!taps.length} onClick={check}>Check</button>}
            </div>
            {match && (
              <>
                <div className={`panel ${match === 'yes' ? 'panel-good' : 'panel-plain'}`} role="status"><b>{match === 'yes' ? 'Yes, those words are the trap' : 'The words that make it wrong are marked in green above'}</b><span><strong>Why it is wrong:</strong> {level.idea.nearMissWhy}</span></div>
                <div className="panel panel-info" ref={idea} tabIndex={-1}><b>The idea, said right</b>{level.idea.idea} {match === 'yes'
                  ? 'The incidents will check it in new settings.'
                  : 'It comes back sooner as an incident, so you meet it again while it is fresh.'}
                  {sources.length > 0 && <span className="small" style={{ display: 'block', marginTop: 6 }}>Checked against Google: {sources.map((u, k) => <span key={u}>{k ? ', ' : ''}<a href={u} target="_blank" rel="noopener noreferrer" aria-label={`${pageName(u)}, Google page, opens in a new tab`}>{pageName(u)}</a></span>)}</span>}</div>
              </>
            )}
                        <ul className="row" aria-label="This level" style={{ margin: 0, padding: 0, listStyle: 'none', gap: 8, flexWrap: 'wrap' }}>
              <li className="chip" data-good={attemptCorrect || undefined}>Try it: {attemptCorrect ? 'best pick first time' : 'best pick on a second look'}</li>
              {clue[1] > 0 && <li className="chip" data-good={clue[0] === clue[1] || undefined}>Clue: {clue[0]} of {clue[1]} right</li>}
              <li className="chip">About {minutes} min</li>
            </ul>
            {match && (
              <p className="small" style={{ margin: 0 }}>
                <strong>Next:</strong> {idx < unit.levels.length ? `${unit.levels[idx].symptom}.` : `the ${unit.title.replace(/^the /i, '')} launch. Build the whole system from blank.`}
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
