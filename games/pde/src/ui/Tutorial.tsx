import { useEffect, useRef, useState } from 'react';
import type { Sim, SimEdge, SimNode, Tone } from '../engine/types';
import { Diagram } from './Diagram';
import { Check } from './Cast';
import { Speech } from './Beats';
import { useMotion } from './motion';

// "How data moves": the tour before the first incident. It assumes the player knows nothing.
// One shop, one diagram that grows a box per step. Each word is named after the player has seen it work.
// Facts: F1 to F3 (each subscription gets every message), F2 (retention: 7 days by default, never changes the split), F10 (a BigQuery subscription writes to a table).

const n = (id: string, label: string, meter?: string, tone?: Tone, dashed?: boolean): SimNode => ({ id, label, meter, tone, dashed });
const e = (from: string, to: string, flow = 2, tone?: Tone): SimEdge => ({ from, to, flow, tone });

const checkout = (meter = 'open') => n('shop', 'Checkout', meter);
const topic = n('topic', 'orders', 'topic');
const shipLink = [e('shop', 'topic', 3), e('topic', 'shipsub', 3), e('shipsub', 'ship', 3, 'good')];
const moved: SimNode[] = [checkout('every order'), topic, n('shipsub', 'shipping-sub'), n('ship', 'Shipping', 'every order', 'good'),
  n('rewsub', 'rewards-sub'), n('rew', 'Rewards', 'every order', 'good')];
const movedEdges = [...shipLink, e('topic', 'rewsub', 3), e('rewsub', 'rew', 3, 'good')];
const stored: SimNode[] = [...moved, n('tablesub', 'table-sub'), n('table', 'orders table', 'keeping every order', 'good')];
const monthOn: SimNode[] = [...moved, n('tablesub', 'table-sub'), n('table', 'orders table', '4,870 orders', 'good')];
const storedEdges = [...movedEdges, e('topic', 'tablesub', 3), e('tablesub', 'table', 3, 'good')];

const sims = {
  source0: { nodes: [checkout(), n('ship', 'Shipping', 'waiting', 'idle', true)], edges: [] } as Sim,
  source1: { nodes: [checkout('order 1042'), n('ship', 'Shipping', 'waiting', 'idle', true)], edges: [] } as Sim,
  move0: { nodes: [checkout('every order'), n('ship', 'Shipping', 'no orders yet', 'idle', true)], edges: [] } as Sim,
  move1: { nodes: [checkout('every order'), topic, n('shipsub', 'shipping-sub'), n('ship', 'Shipping', 'every order', 'good'), n('rew', 'Rewards', 'no orders yet', 'idle', true)], edges: shipLink } as Sim,
  shared: {
    nodes: [checkout('801 orders'), topic, n('shipsub', 'shipping-sub'), n('ship', 'Shipping', '412 orders', 'warn'), n('rew', 'Rewards', '389 orders', 'warn')],
    edges: [e('shop', 'topic', 3), e('topic', 'shipsub', 3), e('shipsub', 'ship', 2, 'warn'), e('shipsub', 'rew', 2, 'warn')],
    log: 'Shipping 412 + Rewards 389 = 801. They split one copy.',
  } as Sim,
  move2: { nodes: moved, edges: movedEdges } as Sim,
  store0: { nodes: [...moved, n('table', 'orders table', 'not built', 'idle', true)], edges: movedEdges, log: 'Read orders are gone. Last month\'s orders are nowhere.' } as Sim,
  store1: { nodes: stored, edges: storedEdges } as Sim,
  use0: { nodes: monthOn, edges: storedEdges } as Sim,
  use1: { nodes: [...monthOn, n('dash', 'Dashboard', 'Dana checks it daily', 'good')], edges: [...storedEdges, e('table', 'dash', 1, 'good')] } as Sim,
};
// Frames per step: the diagram keeps one size within a step and grows between steps.
const framesFor: Record<string, Sim[]> = {
  source: [sims.source0, sims.source1],
  move: [sims.move0, sims.move1, sims.shared, sims.move2],
  store: [sims.store0, sims.store1],
  use: [sims.use0, sims.use1],
  map: [sims.use1],
};

type Q = { id: string; label: string; bars: [string, number][]; unit: string };
const questions: Q[] = [
  { id: 'week', label: 'How many orders each week?', unit: 'orders', bars: [['Week 1', 1090], ['Week 2', 1160], ['Week 3', 1240], ['Week 4', 1380]] },
  { id: 'city', label: 'Which city orders the most?', unit: 'orders', bars: [['Toronto', 1810], ['Montreal', 1270], ['Vancouver', 1150], ['Calgary', 640]] },
  { id: 'item', label: 'What sells best?', unit: 'sold', bars: [['Mugs', 1620], ['Hoodies', 1340], ['Socks', 1210], ['Posters', 700]] },
];

type Step = 'source' | 'move' | 'store' | 'use' | 'map';
const steps: [Step, string][] = [['source', 'Source'], ['move', 'Move'], ['store', 'Store'], ['use', 'Use'], ['map', 'The map']];

function Done({ items }: { items: [string, boolean][] }) {
  return (
    <div className="stack" style={{ gap: 6 }} aria-label="Done when">
      <span className="small" style={{ fontWeight: 800 }}>Done when</span>
      {items.map(([t, ok]) => (
        <span key={t} className="row" style={{ gap: 8, flexWrap: 'nowrap', color: ok ? 'var(--green-text)' : 'var(--body)', fontWeight: 650, fontSize: 15 }}>
          {ok ? <Check ok size={20} /> : <span aria-hidden="true" style={{ width: 20, height: 20, borderRadius: '50%', border: '2px solid var(--line-strong)', flex: 'none' }} />}
          {t}<span className="sr">{ok ? ', done' : ', not yet'}</span>
        </span>
      ))}
    </div>
  );
}

function Named({ terms }: { terms: [string, string][] }) {
  return (
    <div className="panel panel-info">
      {terms.map(([t, d]) => <span key={t} style={{ display: 'block', marginTop: 4 }}><strong>{t}:</strong> {d}</span>)}
    </div>
  );
}

function Bars({ q }: { q: Q }) {
  const max = Math.max(...q.bars.map(b => b[1]));
  return (
    <figure className="card" style={{ margin: 0, padding: 16 }} aria-label={`${q.label} ${q.bars.map(([k, v]) => `${k} ${v.toLocaleString()}`).join(', ')}`}>
      <span className="small" style={{ fontWeight: 800 }}>{q.label}</span>
      <div className="stack" style={{ gap: 6, marginTop: 10 }} aria-hidden="true">
        {q.bars.map(([k, v]) => (
          <div key={k} className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>
            <span style={{ width: 76, fontSize: 14, fontWeight: 650 }}>{k}</span>
            <span style={{ height: 18, borderRadius: 6, background: 'var(--blue)', width: `${(v / max) * 100}%`, maxWidth: 'calc(100% - 150px)', transition: 'width var(--t-base) var(--ease-out)' }} />
            <span style={{ fontSize: 14, color: 'var(--muted)', fontVariantNumeric: 'tabular-nums' }}>{v.toLocaleString()}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}

export function Tutorial({ onDone }: { onDone: (skipped: boolean) => void }) {
  const { announce } = useMotion();
  const [step, setStep] = useState<Step>('source');
  const [sold, setSold] = useState(false);
  const [linked, setLinked] = useState(false);
  const [rewards, setRewards] = useState<null | 'shared' | 'own'>(null);
  const [kept, setKept] = useState(false);
  const [q, setQ] = useState<Q | null>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => { h1.current?.focus(); window.scrollTo({ top: 0 }); }, [step]);

  const sim = step === 'source' ? (sold ? sims.source1 : sims.source0)
    : step === 'move' ? (!linked ? sims.move0 : rewards === 'own' ? sims.move2 : rewards === 'shared' ? sims.shared : sims.move1)
    : step === 'store' ? (kept ? sims.store1 : sims.store0)
    : step === 'use' ? (q ? sims.use1 : sims.use0)
    : sims.use1;
  const cur = steps.findIndex(s => s[0] === step);
  const next = (s: Step) => setStep(s);
  const title: Record<Step, string> = {
    source: 'Data starts somewhere',
    move: 'Get the orders to the apps that need them',
    store: 'Keep the orders so you can ask about them later',
    use: 'Answer Dana\'s question',
    map: 'That is the whole job',
  };

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <div className="small" style={{ fontWeight: 650 }}>How data moves · about 4 minutes</div>
          <h1 className="h2" ref={h1} tabIndex={-1}>{title[step]}</h1>
        </div>
        <div className="row" style={{ gap: 16 }}>
          <div className="beats" aria-label={`Step ${cur + 1} of ${steps.length}`}>
            {steps.map(([s, l], i) => <span key={s} className="beat" data-on={i < cur ? 'done' : i === cur ? 'now' : 'later'}><i /><span>{l}</span></span>)}
          </div>
          {step !== 'map' && <button type="button" className="linkbtn" onClick={() => onDone(true)}>I know the basics, skip</button>}
        </div>
      </div>

      <div className="play">
        <div className="stage">
          <Diagram sim={sim} frames={framesFor[step]} key={step} version={`${step}-${sold}-${linked}-${rewards}-${kept}-${q?.id}`}
            label={`Tycho Market. ${sim.nodes.map(x => `${x.label}${x.meter ? `: ${x.meter}` : ''}`).join('. ')}.`} />
          {step === 'source' && sold && (
            <div className="card" style={{ marginTop: 12, padding: 16 }} aria-label="Order 1042">
              <span className="small" style={{ fontWeight: 800 }}>One record</span>
              <dl style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '4px 16px', margin: '8px 0 0', fontSize: 15 }}>
                <dt style={{ color: 'var(--muted)' }}>order</dt><dd style={{ margin: 0, fontWeight: 650 }}>1042</dd>
                <dt style={{ color: 'var(--muted)' }}>time</dt><dd style={{ margin: 0, fontWeight: 650 }}>14:02</dd>
                <dt style={{ color: 'var(--muted)' }}>items</dt><dd style={{ margin: 0, fontWeight: 650 }}>2 mugs</dd>
                <dt style={{ color: 'var(--muted)' }}>total</dt><dd style={{ margin: 0, fontWeight: 650 }}>$38.00</dd>
                <dt style={{ color: 'var(--muted)' }}>city</dt><dd style={{ margin: 0, fontWeight: 650 }}>Toronto</dd>
              </dl>
            </div>
          )}
          {step === 'use' && q && <div style={{ marginTop: 12 }}><Bars q={q} /></div>}
        </div>

        <div className="card stack">
          {step === 'source' && (
            <>
              <p className="lead">Tycho owns a shop called Tycho Market. Someone just bought two mugs.</p>
              {!sold
                ? <button type="button" className="btn btn-primary btn-wide" onClick={() => { setSold(true); announce('Order 1042 recorded.'); }}>Make a sale</button>
                : <>
                  <p className="lead">Checkout wrote down the sale: what, when, how much, where. That one row of facts is the raw material for everything in this game.</p>
                  <Named terms={[['Data source', 'a place where data is made. Here, Checkout.'], ['Record', 'one row of facts about one thing. Here, order 1042.']]} />
                </>}
              <Done items={[['See one order', sold]]} />
              {sold && <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => next('move')}>Continue</button>}
            </>
          )}

          {step === 'move' && (
            <>
              {!linked && (
                <>
                  <p className="lead">Shipping packs the boxes, so it needs every order the moment it happens.</p>
                  <button type="button" className="btn btn-primary btn-wide" onClick={() => { setLinked(true); announce('Shipping now gets every order.'); }}>Connect Checkout to Shipping</button>
                </>
              )}
              {linked && rewards === null && (
                <>
                  <p className="lead">Checkout now drops each order into a feed called <strong>orders</strong>. Shipping reads its own copy of that feed.</p>
                  <Speech who="dana" text="Rewards gives points for every order. It needs every order too. Hook it up." />
                  <div className="opts" role="group" aria-label="How does Rewards get the orders?">
                    <button type="button" className="opt" onClick={() => { setRewards('shared'); announce('Shipping got 412, Rewards got 389.'); }}>
                      <span className="mark" aria-hidden="true" /><span>Rewards reads Shipping's copy, shipping-sub</span>
                    </button>
                    <button type="button" className="opt" onClick={() => { setRewards('own'); announce('Both apps get every order.'); }}>
                      <span className="mark" aria-hidden="true" /><span>Give Rewards its own copy, rewards-sub</span>
                    </button>
                  </div>
                </>
              )}
              {rewards === 'shared' && (
                <>
                  <div className="panel panel-warn"><b>Now they split the orders</b>Two apps reading one copy take turns, like two cashiers sharing one line. Shipping got 412 and Rewards got 389. Neither saw all 801.</div>
                  <p className="lead">Each app that needs every order needs its own copy.</p>
                  <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => { setRewards('own'); announce('Both apps get every order.'); }}>Give Rewards its own copy</button>
                </>
              )}
              {rewards === 'own' && (
                <>
                  <p className="lead">Every order now lands in both copies. Shipping and Rewards each see all of them.</p>
                  <Named terms={[
                    ['Message', 'one record sent from app to app. Here, one order.'],
                    ['Topic', 'the feed the messages go into. Here, orders.'],
                    ['Subscription', 'one app\'s own copy of the feed. Here, shipping-sub and rewards-sub.'],
                    ['Instances', 'copies of one app sharing its subscription. Use them when one app is too slow, never to give a second app the orders.'],
                  ]} />
                  <span className="small">Google's service for topics and subscriptions is called Pub/Sub.</span>
                </>
              )}
              <Done items={[['Shipping gets every order', linked], ['Rewards gets every order', rewards === 'own']]} />
              {rewards === 'own' && <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => next('store')}>Continue</button>}
            </>
          )}

          {step === 'store' && (
            <>
              <Speech who="dana" text="How many orders did we sell last month?" />
              {!kept
                ? <>
                  <p className="lead">Nobody can answer. Once an app reads a message and says it is done, the feed lets it go. A message nobody reads waits 7 days, then it goes too. Nothing kept last month's orders.</p>
                  <button type="button" className="btn btn-primary btn-wide" onClick={() => { setKept(true); announce('Every order is now saved in the orders table.'); }}>Save every order in a table</button>
                </>
                : <>
                  <p className="lead">A third copy, table-sub, writes each order as a new row in a table. Every order from now on is kept.</p>
                  <Named terms={[
                    ['Retention', 'how long the feed keeps an unread message waiting. 7 days unless you change it. It never makes a copy.'],
                    ['Table', 'rows and columns, like a spreadsheet. One row per order.'],
                    ['Warehouse', 'where tables live so people can ask questions of them. Google\'s is BigQuery.'],
                  ]} />
                </>}
              <Done items={[['Every order is kept', kept]]} />
              {kept && <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => next('use')}>Continue</button>}
            </>
          )}

          {step === 'use' && (
            <>
              <p className="lead">A month later, the orders table holds all 4,870 orders from that month. Pick a question to ask it.</p>
              <div className="opts" role="group" aria-label="Pick a question">
                {questions.map(x => (
                  <button key={x.id} type="button" className="opt" aria-pressed={q?.id === x.id} onClick={() => { setQ(x); announce(`Answer: ${x.bars.map(([k, v]) => `${k} ${v}`).join(', ')}.`); }}>
                    <span className="mark" aria-hidden="true" /><span>{x.label}</span>
                  </button>
                ))}
              </div>
              {q && <Named terms={[
                ['Query', 'a question asked of a table. It reads the rows and returns the answer.'],
                ['Dashboard', 'charts people check every day. Dana now has one.'],
              ]} />}
              <Done items={[['Answer one question', !!q]]} />
              {q && <button type="button" className="btn btn-primary btn-wide" onClick={() => next('map')}>Continue</button>}
            </>
          )}

          {step === 'map' && (
            <>
              <p className="lead">You just built a whole data pipeline: the path data takes from where it is made to where it is used. Every company runs on these four parts.</p>
              <ol className="stack" style={{ gap: 10, margin: 0, paddingLeft: 22, fontSize: 17, lineHeight: '25px' }}>
                <li><strong>Source:</strong> where data is made. Checkout.</li>
                <li><strong>Move:</strong> getting it to every app that needs it. The orders topic and its subscriptions.</li>
                <li><strong>Store:</strong> keeping it so it can be asked about later. The orders table.</li>
                <li><strong>Use:</strong> turning it into answers. Dana's dashboard.</li>
              </ol>
              <div className="panel panel-info"><b>How the game works</b>Every level is one of these four parts breaking at one of Tycho's companies. You find what broke, fix it, and the idea comes back later so you keep it.</div>
              <Speech who="dana" text="The bank sent us a list. Four conditions, no greeting. Tycho Freight has to meet all four before the bank moves in. First, a shop with missing orders." />
              <button type="button" className="btn btn-primary btn-wide" autoFocus onClick={() => onDone(false)}>Open your first incident</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
