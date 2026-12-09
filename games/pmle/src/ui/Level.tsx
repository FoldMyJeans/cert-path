import { useEffect, useMemo, useRef, useState } from 'react';
import { useMotion } from './motion';
import { AskCoach } from './AskCoach';
import { TeamCard } from './Cast';
import type { Level as LevelT, Unit, IncidentVariant } from '../engine/types';
import type { Confidence } from '../engine/recall';
import { AttemptBeat, ClueBeat, IncidentBeat, Speech } from './Beats';
import { Cloud } from './cloud';
import { Diagram } from './Diagram';
import { Gloss } from './Gloss';
import { define, namedFor, termKey, termPattern } from '../content/glossary';
import { course } from '../content/course';
import { facts } from '../content/facts';
import { pageTitles } from '../content/pagetitles';
import { levelsOf } from '../engine/course';
import type { ClueSave, LevelProgress } from '../engine/game';
import { closest, words as contentWords } from '../engine/match';
import { MicButton, addSpoken } from './Mic';
import { TidyButton } from './Tidy';

export interface LevelResult { attemptCorrect: boolean; clueRight: number; clueTotal: number; minutes: number; selfCheck?: 'yes' | 'part' | 'no' | null }

type Beat = 'hook' | 'incident' | 'attempt' | 'clue' | 'done';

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
const Marked = ({ parts }: { parts: { w: string; changed: boolean }[] }) => (
  <>{parts.map((p, k) => <span key={k}>{k ? ' ' : ''}{p.changed ? <mark className="swap">{p.w}</mark> : p.w}</span>)}</>
);

export function LevelScreen({ unit, level, incident, done, words = [], resume, onStep, onIncident, onFinish, onLeave }: {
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
  const [compared, setCompared] = useState(resume?.compared ?? false);
  // The idea check result and the line picked (-1: none of these). Both are saved, so a confirmed pick stays locked.
  const [match, setMatch] = useState<'yes' | 'no' | null>(resume?.match ?? null);
  const [picked, setPicked] = useState<number | null>(resume?.match ? resume.matchPick ?? null : null);
  // The line that clearly shares the most words with what the player wrote: preselected and tagged, never confirmed for them.
  const [suggested, setSuggested] = useState<number | null>(null);
  const first = unit === course.units[0];
  const reflect = level.reflect?.trim() || 'Why did this work? Say it in one line.';
  const idea = useRef<HTMLDivElement>(null);
  const pickRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (compared) pickRef.current?.querySelector('button')?.focus(); }, [compared]);
  useEffect(() => { if (match) idea.current?.focus(); }, [match]);
  // The check on the self explanation: the idea beside 1 or 2 ideas from other levels, clearly different ones, at a
  // place set by the level id, so no slot is always the right one. The idea's own near miss is never one of the
  // choices: a line that differs by a few words is a spot the difference trap at first meeting. It is shown after
  // the pick instead, with its changed words marked and why it is wrong.
  const ideaChoices = useMemo((): { text: string; from: LevelT | null; right: boolean; why?: string }[] => {
    let h = 0; for (const c of level.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    // Options written for this level's own question: the answer and 2 tempting wrong answers to the same question.
    if (level.reflectOptions) {
      const out: { text: string; from: LevelT | null; right: boolean; why?: string }[] = level.reflectOptions.wrong.map(w => ({ text: w.text, from: null, right: false, why: w.why }));
      out.splice(h % (out.length + 1), 0, { text: level.reflectOptions.right, from: null, right: true });
      return out;
    }
    // Tempting wrong versions of this level's own decision, when the level has them: a real choice, not a lookup.
    if (level.idea.foils?.length) {
      const out: { text: string; from: LevelT | null; right: boolean; why?: string }[] = level.idea.foils.map(f => ({ text: f.text, from: null, right: false, why: f.why }));
      out.splice(h % (out.length + 1), 0, { text: level.idea.idea, from: null, right: true, why: undefined });
      return out;
    }
    const all = levelsOf(course);
    const at = all.indexOf(level);
    const met = all.slice(0, Math.max(0, at)).reverse();
    // Ideas already met come first, this unit's first, the most recent first, so a foil never uses words a later level teaches.
    const order = [...met.filter(l => unit.levels.includes(l)), ...met.filter(l => !unit.levels.includes(l)), ...all.slice(at + 1)];
    // A foil that names a term a later level teaches gives itself away, so those go last.
    const taught = (x: string) => [...x.matchAll(termPattern)].every(m => {
      const n = namedFor(m[0]); const k = n ? all.findIndex(l => l.id === n) : -1;
      return k <= at;
    });
    // A foil that shares many words with the idea reads as a near copy, so those go last too.
    const mine = new Set(contentWords(level.idea.idea));
    const close = (x: string) => { const w = contentWords(x); return w.filter(t => mine.has(t)).length / Math.max(1, Math.min(w.length, mine.size)) > 0.4; };
    const foils = order.map((l, j) => ({ l, j })).filter(({ l }) => l !== level && l.idea.idea !== level.idea.idea)
      .sort((a, b) => +(a.j >= met.length) - +(b.j >= met.length) || +!taught(a.l.idea.idea) - +!taught(b.l.idea.idea) || +close(a.l.idea.idea) - +close(b.l.idea.idea) || a.j - b.j)
      .slice(0, 2).map(({ l }) => ({ text: l.idea.idea, from: l as LevelT | null, right: false }));
    const out: { text: string; from: LevelT | null; right: boolean; why?: string }[] = [...foils];
    out.splice(h % (foils.length + 1), 0, { text: level.idea.idea, from: null, right: true });
    return out;
  }, [unit, level]);
  const lines = useMemo(() => ideaChoices.map(c => c.text), [ideaChoices]);
  const foilsFromLater = ideaChoices.some(c => c.from && levelsOf(course).indexOf(c.from) > levelsOf(course).indexOf(level));
  const ideaTerms = useMemo(() => [...new Set(lines.flatMap(t => [...t.matchAll(termPattern)].map(m => termKey(m[0]))))], [lines]);
  // The Google pages this idea was checked against, one link each.
  const sources = useMemo(() => [...new Set(level.idea.facts.map(id => facts.find(f => f.id === id)?.source).filter((u): u is string => !!u))], [level]);
  const t0 = useRef(Date.now() - (resume?.ms ?? 0));
  // Every step and answer goes into the save, so a reload opens the level here.
  const step = useRef(onStep);
  step.current = onStep;
  useEffect(() => {
    if (beat === 'hook') return;
    step.current?.({
      levelId: level.id, beat, incident: hasIncident, ms: Date.now() - t0.current,
      ...(attemptPick ? { attemptPick, attemptCorrect } : {}),
      ...(clueSave ? { clue: clueSave } : {}),
      ...(beat === 'done' ? { clueScore: clue } : {}),
      ...(said ? { said } : {}),
      ...(compared ? { compared } : {}),
      ...(incSave ? { incidentPick: incSave.pick, incidentConf: incSave.conf } : {}),
      ...(match && picked !== null ? { matchPick: picked, match } : {}),
    });
  }, [beat, level.id, hasIncident, attemptPick, attemptCorrect, clueSave, clue, said, compared, incSave, match, picked]);
  // Once the player compares, the line closest to what they wrote is picked for them to confirm, only when it clearly wins.
  useEffect(() => {
    if (!compared || match) return;
    const k = said.trim() ? closest(said, lines) : null;
    setSuggested(k);
    setPicked(p => p ?? k);
  }, [compared]);
  const h1 = useRef<HTMLHeadingElement>(null);
  const next = () => setBeat(b => beats[beats.indexOf(b) + 1]);
  const { hush } = useMotion();
  useEffect(() => { hush(); h1.current?.focus(); window.scrollTo({ top: 0 }); }, [beat, hush]);
  const idx = level ? unit.levels.indexOf(level) + 1 : 0;
  const labels: Record<Beat, string> = { hook: 'Brief', incident: 'Incident', attempt: 'Try it', clue: 'Find the clue', done: 'Done' };
  const confirm = () => { if (picked === null || match) return; setMatch(picked >= 0 && ideaChoices[picked]?.right ? 'yes' : 'no'); };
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
            {words.length > 0 && (
              <details className="panel panel-info" aria-label="New words in this level">
                <summary style={{ cursor: 'pointer' }}><b style={{ display: 'inline' }}>{words.length} new words in this level</b>{level.idea.attempt.look && <span className="small" style={{ display: 'block' }}>Tap to read them now. The main ones are pictured once you start.</span>}</summary>
                {words.map(w => <span key={w} style={{ display: 'block', marginTop: 4 }}><strong>{w}:</strong> {define(w)}</span>)}
              </details>
            )}
            <div className="panel panel-plain">
              <b>This level</b>
              {level.brief && <Gloss text={level.brief} />}
              <span className="small" style={{ display: 'block', marginTop: level.brief ? 8 : 0 }}>{incident ? 'An incident from an earlier idea, then one new idea to try, then a clue to find.' : 'One new idea to try, then a clue to find.'}</span>
            </div>
            <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={next}>Start</button>
          </div>
          <div className="stage stack" style={{ gap: 8 }}>
            <span className="small" style={{ fontWeight: 700 }}>Where this sits at Tycho</span>
            <Cloud unit={unit} done={done} launched={false} focus={level.id} />
          </div>
        </div>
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
            {!compared ? (
              <form className="stack" style={{ gap: 8 }} onSubmit={ev => { ev.preventDefault(); setCompared(true); }}>
                <label htmlFor="explain" style={{ fontWeight: 800 }}>{reflect}</label>
                <span className="small" id="explain-note">Typing is optional. The next part shows the idea, so say it first, in your own words.</span>
                <textarea id="explain" className="explain" rows={2} spellCheck value={said} aria-describedby="explain-note" onChange={ev => setSaid(ev.target.value)} placeholder="Type it, or just say it to yourself" />
                <div className="row" style={{ gap: 8, alignItems: 'flex-start' }}>
                  <MicButton what="your line" onText={t => setSaid(x => addSpoken(x, t))} />
                  <TidyButton text={said} setText={setSaid} />
                </div>
                <button type="submit" className="btn btn-primary btn-wide">{said.trim() ? 'Check it' : 'Check it without typing'}</button>
              </form>
            ) : (
              <>
                {/* The question stays on screen after the check, so an empty answer never loses it. */}
                <div className="panel panel-plain"><b>The question</b>{reflect}{said.trim() && <span style={{ display: 'block', marginTop: 6 }}><strong>You said:</strong> {said.trim()}</span>}</div>
                <div className="stack" style={{ gap: 6 }} ref={pickRef}>
                  <span style={{ fontWeight: 800 }} id="match-q">{said.trim() ? 'Which of these is closest to what you meant?' : 'Which of these is closest to what you said to yourself?'}</span>
                  <span className="small" id="match-note">{level.reflectOptions ? `One line answers the question. The other ${ideaChoices.length - 1} are tempting wrong answers to it. Read each one to the end.` : level.idea.foils?.length ? readNote(level.id) : `One line is this level's idea. ${ideaChoices.length > 2 ? `The other ${ideaChoices.length - 1} are ideas from ${foilsFromLater ? 'other' : 'earlier'} levels` : `The other is the idea from ${foilsFromLater ? 'another' : 'an earlier'} level`}, there on purpose, so you choose by meaning.`}</span>
                  <div className="stack" role="group" aria-labelledby="match-q" aria-describedby="match-note" style={{ gap: 8 }}>
                    {ideaChoices.map((c, k) => {
                      const right = c.right;
                      return (
                        <button key={k} type="button" className="opt" aria-pressed={picked === k} disabled={!!match}
                          data-state={match ? (right ? 'right' : picked === k ? 'tried' : undefined) : undefined}
                          onClick={() => setPicked(k)}>
                          <span>{c.text}{suggested === k && !match && <span className="tag">closest to what you wrote</span>}{match && c.from && <span className="tag">from “{c.from.title}”</span>}{match && c.why && <span className="small" style={{ display: 'block', marginTop: 6 }}><strong>Why not: </strong>{c.why}</span>}</span>{match && (right ? <span className="sr"> (the idea)</span> : picked === k ? <span className="sr"> (your pick)</span> : null)}
                        </button>
                      );
                    })}
                    <button type="button" className="opt" disabled={!!match} aria-pressed={picked === -1} data-state={match && picked === -1 ? 'tried' : undefined} onClick={() => setPicked(-1)}><span>None of these is what I meant</span></button>
                  </div>
                  {!match && <button type="button" className="btn btn-primary btn-wide" disabled={picked === null} onClick={confirm}>{suggested !== null && picked === suggested ? 'Yes, that is closest' : 'That is my pick'}</button>}
                  {/* A term inside a button cannot be tapped, so the terms of every line are listed once below them. */}
                  {ideaTerms.length > 0 && <p className="small" style={{ margin: '2px 4px 0' }}>Terms: <Gloss text={ideaTerms.join(', ')} /></p>}
                </div>
                {match && level.reflectOptions && <div className={`panel ${match === 'yes' ? 'panel-good' : 'panel-plain'}`} ref={idea} tabIndex={-1} role="status"><b>{match === 'yes' ? 'That is the answer' : 'The answer'}</b>{level.reflectOptions.right}</div>}
                {match && <div className="panel panel-info" ref={level.reflectOptions ? undefined : idea} tabIndex={level.reflectOptions ? undefined : -1} role={level.reflectOptions ? undefined : 'status'}><b>{level.reflectOptions ? 'The idea behind it' : match === 'yes' ? 'That is the idea' : 'This is the idea'}</b>{level.idea.idea} {match === 'yes'
                  ? 'The incidents will check it in new settings.'
                  : 'Say it once more in your own words, without looking. It comes back sooner as an incident, so you meet it again while it is fresh.'}
                  {sources.length > 0 && <span className="small" style={{ display: 'block', marginTop: 6 }}>Checked against Google: {sources.map((u, k) => <span key={u}>{k ? ', ' : ''}<a href={u} target="_blank" rel="noopener noreferrer" aria-label={`${pageName(u)}, Google page, opens in a new tab`}>{pageName(u)}</a></span>)}</span>}</div>}
                {match && <div className="panel panel-plain"><b>A close version that is wrong</b><Marked parts={wordDiff(level.idea.idea, level.idea.nearMiss)} /><span style={{ display: 'block', marginTop: 6 }}><strong>Why it is wrong:</strong> {level.idea.nearMissWhy}</span></div>}
              </>
            )}
            <ul className="row" aria-label="This level" style={{ margin: 0, padding: 0, listStyle: 'none', gap: 8, flexWrap: 'wrap' }}>
              <li className="chip" data-good={attemptCorrect || undefined}>Try it: {attemptCorrect ? 'best pick first time' : 'best pick on a second look'}</li>
              {clue[1] > 0 && <li className="chip" data-good={clue[0] === clue[1] || undefined}>Clue: {clue[0]} of {clue[1]} right</li>}
              <li className="chip">About {minutes} min</li>
            </ul>
            {compared && (
              <p className="small" style={{ margin: 0 }}>
                <strong>Next:</strong> {idx < unit.levels.length ? `${unit.levels[idx].symptom}.` : `the ${unit.title.replace(/^the /i, '')} launch. Build the whole system from blank.`}
              </p>
            )}
            {compared && match && <button type="button" className="btn btn-primary btn-wide" onClick={() => onFinish({ attemptCorrect, clueRight: clue[0], clueTotal: clue[1], minutes, selfCheck: match })}>Continue</button>}
          </div>
        </div>
      )}
    </div>
  );
}

// The match step's one line of advice, varied by level so it does not read the same every time.
const READ_NOTES = [
  'Read carefully before you pick.',
  'They differ by a few words. Read each one to the end.',
  'The wrong ones sound right too. Read slowly.',
  'Only one says it right. Read all of them first.',
  'Check every line to the end before you choose.',
];
function readNote(id: string): string {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return READ_NOTES[h % READ_NOTES.length];
}
