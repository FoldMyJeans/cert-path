import { useState } from 'react';
import type { IncidentVariant, Level } from '../engine/types';
import { IncidentBeat } from './Beats';
import { Gloss } from './Gloss';

/** The exam length cases a level can be tested out with: the first 2 of its idea, or none when it has fewer than 2. */
export function testOutCases(level: Level): IncidentVariant[] {
  const exam = level.idea.incidents.filter(v => v.exam);
  return exam.length >= 2 ? exam.slice(0, 2) : [];
}

/**
 * "I know this": 2 exam length cases on this idea, 1 at a time. Both right and the level counts as done; a miss
 * shows why and goes on into the level as usual. Nothing is taken away either way.
 */
export function TestOut({ level, onPass, onMiss }: { level: Level; onPass: () => void; onMiss: () => void }) {
  const cases = testOutCases(level);
  const [at, setAt] = useState(0);
  const [result, setResult] = useState<'pass' | 'miss' | null>(null);
  const v = cases[at];
  if (result === 'pass') return (
    <div className="card stack" style={{ maxWidth: 720 }}>
      <div className="panel panel-good" role="status"><b>Both right. This level counts as done.</b><Gloss text={`${level.peak.title}: ${level.idea.part}.`} /></div>
      <span className="small">The idea still comes back now and then as an incident, so it stays fresh.</span>
      <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={onPass}>Continue</button>
    </div>
  );
  if (result === 'miss') return (
    <div className="card stack" style={{ maxWidth: 720 }}>
      <div className="panel panel-info" role="status"><b>Let's do this one together</b><Gloss text={v.why} /></div>
      <span className="small">The level starts now, from its first step.</span>
      <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={onMiss}>Start the level</button>
    </div>
  );
  return (
    <IncidentBeat key={v.id} v={v} why={`Test out: case ${at + 1} of 2. Get both right and this level counts as done.`}
      onDone={c => { if (!c) setResult('miss'); else if (at === 0) setAt(1); else setResult('pass'); }} />
  );
}
