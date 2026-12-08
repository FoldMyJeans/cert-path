import type { Picks, Sim, Unit } from '../engine/types';
import { normalize } from '../engine/launch';
import { Diagram } from './Diagram';

function launchLane(unit: Unit, picks: Picks): { title: string; sim: Sim } {
  const p = normalize(unit.launch, picks);
  return { title: 'Your launch, as you built it', sim: unit.launch.sim(p, unit.launch.judge(p)) };
}

/** The parts a level builds: the nodes that change when it is done. */
export function partsOf(unit: Unit, done: string[], levelId: string): Set<string> {
  const before = unit.cloud(done, false);
  const after = unit.cloud([...done, levelId], false);
  const out = new Set<string>();
  before.forEach((lane, i) => {
    for (const n of lane.sim.nodes) {
      const m = after[i]?.sim.nodes.find(x => x.id === n.id);
      if (m && !!m.dashed !== !!n.dashed) out.add(n.id);
    }
  });
  return out;
}

export function Cloud({ unit, done, launched, compact, design, focus }: { unit: Unit; done: string[]; launched: boolean; compact?: boolean; design?: Picks | null;
  /** Inside a level: the level's id. Parts not built yet that this level does not touch are dimmed. */
  focus?: string }) {
  const mine = focus ? partsOf(unit, done, focus) : null;
  const dimOf = (s: Sim) => (mine ? s.nodes.filter(n => n.dashed && !mine.has(n.id)).map(n => n.id) : undefined);
  const built = (s: Sim) => s.nodes.filter(n => !n.dashed).length;
  // An unbuilt part names no product, so the map never gives an answer away before the level is played.
  const hide = (s: Sim): Sim => ({ ...s, nodes: s.nodes.map(n => n.dashed ? { ...n, label: 'Not built yet', meter: undefined } : n) });
  return (
    <div className="stack" style={{ gap: 10 }}>
      {/* The levels' parts, then the design the player actually launched, so the map never claims a part they did not pick. */}
      {[...unit.cloud(done, launched), ...(design ? [launchLane(unit, design)] : [])].map((lane, i) => (
        <div key={lane.title} className="stack" style={{ gap: 10 }}>
          <div className="small" style={{ fontWeight: 800, marginTop: i ? 6 : 0 }}>{lane.title}</div>
          <Diagram sim={hide(lane.sim)} dim={dimOf(lane.sim)} label={`${lane.title}: ${built(lane.sim)} of ${lane.sim.nodes.length} parts built.`} compact={compact} scale={1} />
        </div>
      ))}
    </div>
  );
}
