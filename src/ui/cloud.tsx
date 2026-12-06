import type { Sim } from '../engine/types';
import { Diagram } from './Diagram';

/** Ottero's cloud, one lane per business. Every part is dashed until the level that builds it is done. */
export function cloudSims(done: string[], launched: boolean): { market: Sim; freight: Sim } {
  const has = (id: string) => done.includes(id);
  const l1 = has('ingest-1'), l2 = has('ingest-2'), l3 = has('ingest-3'), l4 = has('ingest-4');
  const market: Sim = {
    nodes: [
      { id: 'shop', label: 'Checkout', meter: '801 orders an hour' },
      { id: 'orders', label: 'orders', meter: 'topic' },
      { id: 'osub', label: 'orders-sub', meter: 'Shipping' },
      { id: 'rsub', label: 'rewards-sub', meter: l1 ? 'Rewards' : 'not built', dashed: !l1, tone: l1 ? 'good' : undefined },
    ],
    edges: [
      { from: 'shop', to: 'orders', flow: 2 },
      { from: 'orders', to: 'osub', flow: 2 },
      { from: 'orders', to: 'rsub', flow: l1 ? 2 : 0, tone: l1 ? 'good' : 'idle' },
    ],
  };
  const live = l2 && l3 && l4;
  const freight: Sim = {
    nodes: [
      { id: 'trucks', label: 'Trucks', meter: '400, a ping each 5 s' },
      { id: 'pings', label: 'pings-sub', meter: l2 ? 'Subscriber only' : 'access not set', dashed: !l2, tone: l2 ? 'good' : undefined },
      { id: 'df', label: 'Dataflow', meter: l3 ? '1 minute windows' : 'windows not set', dashed: !l3, tone: l3 ? 'good' : undefined },
      { id: 'bq', label: 'Live map table', meter: l4 ? 'at-least-once' : 'not built', dashed: !l4, tone: l4 ? 'good' : undefined },
    ],
    edges: [
      { from: 'trucks', to: 'pings', flow: l2 ? 2 : 0, tone: l2 ? 'good' : 'idle' },
      { from: 'pings', to: 'df', flow: l2 && l3 ? 2 : 0, tone: l2 && l3 ? 'good' : 'idle' },
      { from: 'df', to: 'bq', flow: live ? 2 : 0, tone: live ? 'good' : 'idle' },
    ],
    log: launched ? 'Your launch runs here now. Later units break it in new ways.' : undefined,
  };
  return { market, freight };
}

export function Cloud({ done, launched, compact }: { done: string[]; launched: boolean; compact?: boolean }) {
  const { market, freight } = cloudSims(done, launched);
  const built = (s: Sim) => s.nodes.filter(n => !n.dashed).length;
  return (
    <div className="stack" style={{ gap: 10 }}>
      <div className="small" style={{ fontWeight: 800 }}>Ottero Market</div>
      <Diagram sim={market} label={`Ottero Market: ${built(market)} of ${market.nodes.length} parts built.`} compact={compact} />
      <div className="small" style={{ fontWeight: 800, marginTop: 6 }}>Ottero Freight</div>
      <Diagram sim={freight} label={`Ottero Freight: ${built(freight)} of ${freight.nodes.length} parts built.`} compact={compact} />
    </div>
  );
}
