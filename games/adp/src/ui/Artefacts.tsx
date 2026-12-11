import type { Artefact, Cell, QueryArt, TableArt, TileArt, Tone } from '../engine/types';

// The analyst's artefacts. They look like the real thing: a table slice, a query with its bill, a dashboard tile.
// Colour never carries meaning alone: every toned row or cell also gets a text marker for screen readers and print.

const toneWord: Record<Tone, string> = { good: 'fixed', bad: 'problem', warn: 'check', idle: '' };

/** Ids, years and codes are printed as they are; counts and money get thousands separators. */
const plain = (col = '') => /(^|_)(id|year|bike|dock|code|zip)$|^(id|ride|bike|dock|year|field)$/i.test(col);
const show = (c: Cell, col?: string) => (c === null ? 'NULL' : typeof c === 'number' ? (plain(col) ? String(c) : c.toLocaleString('en-US')) : c);

function Table({ a }: { a: TableArt }) {
  const struck = new Set(a.struck ?? []);
  return (
    <figure className="art art-table" aria-label={a.title}>
      <figcaption className="art-title"><span className="art-icon" aria-hidden="true">▦</span>{a.title}</figcaption>
      <div className="tscroll">
        <table>
          <thead><tr>{a.columns.map((c, j) => <th key={c} scope="col" data-num={a.rows.some(r => typeof r[j] === 'number') || undefined}>{c}</th>)}</tr></thead>
          <tbody>
            {a.rows.map((r, i) => {
              const rt = a.rowTone?.[i];
              return (
                <tr key={i} data-tone={rt} data-struck={struck.has(i) || undefined}>
                  {r.map((c, j) => {
                    const ct = a.cellTone?.[`${i},${j}`];
                    const word = ct ? toneWord[ct] : '';
                    return (
                      <td key={j} data-tone={ct} data-null={c === null || undefined} data-num={typeof c === 'number' || undefined}>
                        {show(c, a.columns[j])}{word && <span className="sr"> ({word})</span>}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {(a.foot || struck.size > 0) && <p className="art-foot">{struck.size ? `${struck.size} row${struck.size === 1 ? '' : 's'} removed. ` : ''}{a.foot}</p>}
    </figure>
  );
}

/** Light SQL colouring: keywords bold. Nothing else, so it stays readable in any theme. */
function Sql({ text }: { text: string }) {
  const kw = /\b(SELECT|FROM|WHERE|GROUP BY|ORDER BY|LIMIT|AND|OR|AS|COUNT|DISTINCT|SUM|AVG|JOIN|ON|CREATE|MODEL|OPTIONS|ML\.\w+|AI\.\w+|SAFE_CAST|CAST|INSERT|INTO|VALUES|PARTITION BY|CLUSTER BY|OVER|LAG|LEAD|UNNEST|DATE|TIMESTAMP|INT64|FLOAT64|STRING|NULL|IS|NOT|WITH|DELETE|UPDATE|SET|TABLE|VIEW|MATERIALIZED|SYSTEM_TIME|FOR|OF|BETWEEN|IN|CASE|WHEN|THEN|ELSE|END|DESC|ASC)\b/g;
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(kw)) {
    out.push(text.slice(last, m.index));
    out.push(<b key={m.index}>{m[0]}</b>);
    last = m.index! + m[0].length;
  }
  out.push(text.slice(last));
  return <pre className="sql mono">{out}</pre>;
}

function Query({ a }: { a: QueryArt }) {
  return (
    <figure className="art art-query" data-tone={a.tone} aria-label="Query">
      <figcaption className="art-title"><span className="art-icon" aria-hidden="true">›_</span>Query</figcaption>
      <Sql text={a.sql} />
      <div className="qstats">
        <span className="qread" data-tone={a.tone}>{a.scanned}</span>
        {a.cost && <span>{a.cost}</span>}
        {a.time && <span>{a.time}</span>}
      </div>
      {a.result && (
        <div className="tscroll">
          <table>
            <thead><tr>{a.result.columns.map((c, j) => <th key={c} scope="col" data-num={a.result!.rows.some(r => typeof r[j] === 'number') || undefined}>{c}</th>)}</tr></thead>
            <tbody>{a.result.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} data-null={c === null || undefined} data-num={typeof c === 'number' || undefined}>{show(c, a.result!.columns[j])}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
    </figure>
  );
}

function Tile({ a }: { a: TileArt }) {
  const max = Math.max(1, ...(a.bars ?? []).map(b => b[1]));
  return (
    <figure className="art art-tile" data-tone={a.tone} aria-label={`${a.title}: ${a.value}${a.sub ? `. ${a.sub}` : ''}${a.fresh ? `. ${a.fresh}` : ''}`}>
      <div className="tile-top">
        <span className="tile-title">{a.title}</span>
        {a.fresh && <span className="tile-fresh" data-tone={a.tone}>{a.fresh}</span>}
      </div>
      <span className="tile-value">{a.value}</span>
      {a.sub && <span className="tile-sub">{a.sub}</span>}
      {a.bars && (
        <div className="tile-bars" aria-hidden="true">
          {a.bars.map(([k, v]) => (
            <div key={k} className="tile-bar"><span className="tb-k">{k}</span><span className="tb-v" style={{ width: `${(v / max) * 100}%` }} /><span className="tb-n">{v.toLocaleString('en-US')}</span></div>
          ))}
        </div>
      )}
    </figure>
  );
}

export function Artefacts({ art }: { art?: Artefact[] }) {
  if (!art?.length) return null;
  return (
    <div className="arts">
      {art.map((a, i) => a.kind === 'table' ? <Table key={i} a={a} /> : a.kind === 'query' ? <Query key={i} a={a} /> : <Tile key={i} a={a} />)}
    </div>
  );
}
