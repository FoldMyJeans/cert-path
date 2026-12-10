import { EVENTS } from '../content/story';
import { course } from '../content/course';
import type { Line, Unit } from '../engine/types';
import { Avatar, cast } from './Cast';
import { Diagram } from './Diagram';
import { Gloss } from './Gloss';

// Small story pieces around a level: what came before, what happened off screen, who a business is, and the line to take to work.

/** "Previously at Tycho": at the start of every unit after the first, one line and a thumbnail of the last unit's systems. */
export function Previously({ unit }: { unit: Unit }) {
  const i = course.units.indexOf(unit);
  if (i < 1 || !unit.previously) return null;
  const prev = course.units[i - 1];
  const lane = prev.cloud(prev.levels.map(l => l.id), true)[0];
  return (
    <div className="panel panel-plain stack" style={{ gap: 8 }}>
      <b>Previously at Tycho</b>
      <Gloss text={unit.previously} />
      {lane && (
        <div className="stack" style={{ gap: 4, maxWidth: 420 }}>
          <span className="small" style={{ fontWeight: 700 }}>{lane.title}, as you left it</span>
          <Diagram sim={lane.sim} label={`${lane.title}, as you left it.`} compact scale={0.8} />
        </div>
      )}
    </div>
  );
}

/** Something that happened while the player was elsewhere: a short incident report to tap open, never narration. */
export function EventCard({ id }: { id?: string }) {
  const ev = id ? EVENTS[id] : undefined;
  if (!ev) return null;
  return (
    <details className="panel panel-warn">
      <summary style={{ cursor: 'pointer', minHeight: 32, fontWeight: 700 }}>{ev.when}. {ev.title} (tap to read)</summary>
      <div className="stack" style={{ gap: 8, marginTop: 8 }}>
        <span className="small" style={{ fontWeight: 700 }}>{cast[ev.by].name}</span>
        <Gloss text={ev.text} />
        <ul className="row" style={{ margin: 0, padding: 0, listStyle: 'none', gap: 8, flexWrap: 'wrap' }}>
          {ev.numbers.map(n => <li key={n.label} className="chip">{n.label}: <b>{n.value}</b></li>)}
        </ul>
      </div>
    </details>
  );
}

/** One line for each business the player meets here for the first time. */
export function TeamIntros({ lines }: { lines: string[] }) {
  if (!lines.length) return null;
  return <>{lines.map(t => <p key={t} className="small" style={{ margin: 0 }}><b>New team: </b>{t}</p>)}</>;
}

/** After the reveal: the sentence to say to a colleague, in a cast member's voice. */
export function SayIt({ line, first }: { line?: Line; first?: boolean }) {
  if (!line) return null;
  const c = cast[line.by];
  return (
    <div className="panel panel-plain row" style={{ gap: 10, alignItems: 'flex-start', flexWrap: 'nowrap' }}>
      <Avatar who={line.by} size={36} />
      <span><b>Say it at work</b>{first && line.by !== 'job' && line.by !== 'ops' ? ` (${c.title}, ${c.name})` : ` (${c.name})`}: “{line.text}”</span>
    </div>
  );
}
