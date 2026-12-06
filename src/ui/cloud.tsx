import type { Sim, Unit } from '../engine/types';
import { Diagram } from './Diagram';

export function Cloud({ unit, done, launched, compact }: { unit: Unit; done: string[]; launched: boolean; compact?: boolean }) {
  const built = (s: Sim) => s.nodes.filter(n => !n.dashed).length;
  return (
    <div className="stack" style={{ gap: 10 }}>
      {unit.cloud(done, launched).map((lane, i) => (
        <div key={lane.title} className="stack" style={{ gap: 10 }}>
          <div className="small" style={{ fontWeight: 800, marginTop: i ? 6 : 0 }}>{lane.title}</div>
          <Diagram sim={lane.sim} label={`${lane.title}: ${built(lane.sim)} of ${lane.sim.nodes.length} parts built.`} compact={compact} />
        </div>
      ))}
    </div>
  );
}
