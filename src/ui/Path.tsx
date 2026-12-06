import { useEffect, useRef } from 'react';
import type { Unit } from '../engine/types';
import type { GameState } from '../engine/game';
import { streak } from '../engine/game';
import { Cloud } from './cloud';
import { Speech } from './Beats';

export function nextStep(s: GameState, unit: Unit): { kind: 'level'; id: string } | { kind: 'launch' } {
  const lv = unit.levels.find(l => !s.levelsDone.includes(l.id));
  return lv ? { kind: 'level', id: lv.id } : { kind: 'launch' };
}

export function PathScreen({ s, unit, now, onOpen }: { s: GameState; unit: Unit; now: Date; onOpen: (to: string) => void }) {
  const h1 = useRef<HTMLHeadingElement>(null);
  const cur = useRef<HTMLButtonElement>(null);
  useEffect(() => { h1.current?.focus(); cur.current?.scrollIntoView({ block: 'center' }); }, []);
  const nx = nextStep(s, unit);
  const st = streak(s, now);
  const doneCount = s.levelsDone.length;
  const launched = s.launch.tries > 0;
  const go = () => onOpen(nx.kind === 'level' ? `level/${nx.id}` : 'launch');
  // A gentle wind: nodes sway left and right of the centre line.
  const sway = [0, 60, 90, 40, -30];
  return (
    <div className="wrap stack" style={{ gap: 20 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <div className="small" style={{ fontWeight: 650 }}>{unit.course} · Preview unit · More units coming</div>
          <h1 className="h1" ref={h1} tabIndex={-1}>{unit.title}: getting data in</h1>
        </div>
        <div className="row">
          <span className="chip" title="Days in a row you played. Misses are never counted against you.">
            <svg width="14" height="16" viewBox="0 0 14 16" aria-hidden="true"><path d="M7 1c1 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3-1-3 0-6 1-8z" fill={st.today ? '#E0483B' : '#B9BFC8'} /></svg>
            {st.count} day{st.count === 1 ? '' : 's'} in a row{st.bridged ? `, ${st.bridged} bridged` : ''}
          </span>
          <span className="chip">{doneCount} of {unit.levels.length} levels{launched ? ' · launched' : ''}</span>
        </div>
      </div>
      <div className="pathwrap">
        <div className="card stack" style={{ alignItems: 'stretch' }}>
          <div className="path" role="list" aria-label="Levels in this unit">
            {unit.levels.map((l, i) => {
              const done = s.levelsDone.includes(l.id);
              const now = nx.kind === 'level' && nx.id === l.id;
              const state = done ? 'done' : now ? 'now' : 'locked';
              return (
                <div key={l.id} role="listitem" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateX(${sway[i] ?? 0}px)` }}>
                  {i > 0 && <div className="connector" data-done={done || now} />}
                  <button type="button" ref={now ? cur : undefined} className="pnode" data-state={state} disabled={state === 'locked'}
                    aria-label={`Level ${i + 1}, ${l.title}. ${done ? 'Done. Play again.' : now ? 'Next up.' : 'Opens after the level before.'}`}
                    onClick={() => onOpen(`level/${l.id}`)}>
                    <span className="disc" aria-hidden="true">
                      {done ? <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12l5 5L20 6" /></svg>
                        : <span style={{ fontWeight: 800, fontSize: 26 }}>{i + 1}</span>}
                    </span>
                    <span className="lbl">{l.title}</span>
                    <span className="sub">{done ? (i === 0 ? `Solved in your first incident` : l.idea.part) : l.symptom}</span>
                  </button>
                </div>
              );
            })}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateX(${sway[4]}px)` }}>
              <div className="connector" data-done={nx.kind === 'launch'} />
              <button type="button" ref={nx.kind === 'launch' ? cur : undefined} className="pnode" data-state={launched ? 'done' : nx.kind === 'launch' ? 'now' : 'locked'} disabled={nx.kind !== 'launch' && !launched}
                aria-label={`Launch: build the whole pipeline. ${launched ? `Launched, first score ${s.launch.firstPassed} of 4.` : nx.kind === 'launch' ? 'Next up.' : 'Opens after level 4.'}`}
                onClick={() => onOpen('launch')}>
                <span className="disc" aria-hidden="true" style={{ borderRadius: 22 }}>
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h4l3-7 4 14 3-7h2" /></svg>
                </span>
                <span className="lbl">Launch</span>
                <span className="sub">{launched ? `First launch: ${s.launch.firstPassed} of 4` : 'Build it all from blank'}</span>
              </button>
            </div>
          </div>
          <button type="button" className="btn btn-primary btn-wide" onClick={go}>
            {nx.kind === 'launch' ? (launched ? 'Improve your launch' : 'Start the launch') : doneCount ? 'Continue' : 'Start'}
          </button>
        </div>
        <div className="stack">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <h2 className="h2">Ottero's cloud</h2>
            <span className="small">Dashed until you build it</span>
          </div>
          <Cloud done={s.levelsDone} launched={launched} />
          <div className="card">
            <Speech who={nx.kind === 'launch' ? 'priya' : 'dana'} text={nx.kind === 'launch'
              ? (launched ? 'It runs. If you think it can be cheaper without being slower, show me.' : 'Ottero Freight wants the whole thing, start to finish. I will be reading the bill.')
              : doneCount === 0 ? 'Welcome to Ottero. We sell, ship, bank and play. All of it runs on data, and most of it is held together with tape.'
                : 'Good. Every part you build stays running in Ottero\'s cloud.'} />
          </div>
        </div>
      </div>
    </div>
  );
}
