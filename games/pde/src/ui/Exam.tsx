import { useEffect, useRef, useState } from 'react';
import type { GameState } from '../engine/game';
import { localDay } from '../engine/game';
import type { Course } from '../engine/types';
import { levelsOf } from '../engine/course';
import { minutesLeft, paceMinutes } from '../engine/oncall';
import { dayOf, pace, parseDay, type PacePlan } from '../engine/exam';
import { useMotion } from './motion';

/** "Sat 30 Jan" for a YYYY-MM-DD day, read as a calendar day (no time zone drift). */
export function fmtDay(day: string): string {
  const t = parseDay(day);
  return t === null ? day : new Date(t).toLocaleDateString(undefined, { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' });
}

const mins = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ''}`.trim() : `${m} min`);

/** One sentence for a plan. "On pace" never means ready; behind is amber, never a threat. */
export function verdict(p: PacePlan, left: number, perDay: number): { text: string; tone: 'good' | 'warn' | 'plain' } {
  if (p.status === 'none') return { text: 'Pick a date to see your pace.', tone: 'plain' };
  if (p.status === 'after') return { text: 'That date has passed.', tone: 'plain' };
  if (p.status === 'final') return { text: 'Final review is on. Every idea you built comes back once in On call, weakest last.', tone: 'plain' };
  if (left === 0) return { text: 'You have played every level. Until the exam, On call brings each idea back just before you would forget it, and final review covers them all in the last days.', tone: 'good' };
  if (p.status === 'nopace') return { text: `No pace yet. Play a few more days and a pace check shows here. ${p.need} min a day finishes in time.`, tone: 'plain' };
  if (p.status === 'ontrack') return { text: `On pace. At your ${perDay} min a day you finish the path before final review starts.`, tone: 'good' };
  return (p.need ?? 0) > 45
    ? { text: 'Play what you can. Levels you do not reach stay open after the exam.', tone: 'warn' }
    : { text: `Behind pace. ${p.need} min a day finishes in time. Levels you do not reach stay open after.`, tone: 'warn' };
}

export function ExamDialog({ s, course, now, onSave, onClose }: {
  s: GameState;
  course: Course;
  now: Date;
  onSave: (day: string | null) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<Element | null>(document.activeElement);
  const { announce } = useMotion();
  const [day, setDay] = useState(s.examDay ?? '');
  useEffect(() => {
    ref.current?.showModal();
    const back = opener.current as HTMLElement | null;
    return () => back?.focus?.();
  }, []);
  const left = minutesLeft(s, course);
  const ideas = levelsOf(course).length;
  const perDay = paceMinutes(s, now);
  const p = pace(day || null, dayOf(now), left, ideas, perDay);
  const v = verdict(p, left, perDay);
  const change = (d: string) => {
    setDay(d);
    const np = pace(d || null, dayOf(now), left, ideas, perDay);
    if (d) announce(verdict(np, left, perDay).text);
  };
  const save = () => {
    onSave(day || null);
    announce(day ? `Exam date saved: ${fmtDay(day)}.` : 'Exam date removed.');
    ref.current?.close();
  };
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="exam-title">
      <div className="stack" style={{ padding: 24, maxWidth: 520 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2 className="h2" id="exam-title">Exam plan</h2>
          <button type="button" className="iconbtn" aria-label="Close" onClick={() => ref.current?.close()}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <label className="stack" style={{ gap: 6 }}>
          <span style={{ fontWeight: 800 }}>Exam day</span>
          <input type="date" className="date" value={day} min={localDay(now)} onChange={e => change(e.target.value)} />
          <span className="small">Optional. Kept on this device only, never on a share card. The review schedule does not change; a date adds a pace check and a final review.</span>
        </label>
        {day && p.status !== 'none' && (
          <div className="stats">
            <div><b>{p.daysLeft}</b><span>day{p.daysLeft === 1 ? '' : 's'} until the exam</span></div>
            {left === 0
              ? <div><b>Every level</b><span>played; On call from here</span></div>
              : <>
                <div><b>{mins(left)}</b><span>left to play on this path</span></div>
                <div><b>{p.status === 'final' ? '0 min' : `${p.need} min`}</b><span>a day to finish in time</span></div>
              </>}
          </div>
        )}
        <div className={`panel ${v.tone === 'good' ? 'panel-good' : v.tone === 'warn' ? 'panel-warn' : 'panel-plain'}`} role="status">{v.text}</div>
        <div className="row">
          <button type="button" className="btn btn-primary" onClick={save} disabled={day === (s.examDay ?? '')}>Save</button>
          <button type="button" className="btn btn-quiet" onClick={() => ref.current?.close()}>Cancel</button>
          {s.examDay && <button type="button" className="linkbtn" onClick={() => { setDay(''); onSave(null); announce('Exam date removed.'); ref.current?.close(); }}>Remove date</button>}
        </div>
      </div>
    </dialog>
  );
}
