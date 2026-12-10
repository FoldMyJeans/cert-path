import { per, usd } from '../engine/launch';
import { useEffect, useRef, useState } from 'react';
import type { Unit } from '../engine/types';
import type { Score } from '../engine/launch';
import { useMotion } from './motion';
import { drawMark, MARK_ON } from './mark';
import { gridPost, parCount, type GridRow } from '../engine/share';

const W = 1080, H = 1350;

interface Field { passing: number; total: number; par: number }

function draw(c: HTMLCanvasElement, unit: Unit, first: Score, bill: number, f: Field, parHit: boolean) {
  const g = c.getContext('2d');
  if (!g) return;
  c.width = W; c.height = H;
  g.fillStyle = '#16181D'; g.fillRect(0, 0, W, H);
  const font = (w: number, s: number) => `${w} ${s}px Figtree, system-ui, sans-serif`;
  const x = 88;
  // The Tycho moose, light on ink.
  drawMark(g, x - 4, 62, 92, MARK_ON.dark);
  g.fillStyle = '#FFFFFF'; g.font = font(800, 44); g.fillText('tycho', x + 108, 120);

  g.fillStyle = '#A3AAB5'; g.font = font(650, 30);
  g.fillText('A machine learning study game · fictional company', x, 270);
  g.fillStyle = '#FFFFFF'; g.font = font(800, 76);
  unit.launch.share.headline.forEach((l, i) => g.fillText(l, x, 370 + i * 90));
  g.fillStyle = '#C9CFD8'; g.font = font(500, 34);
  unit.launch.share.sub.forEach((l, i) => g.fillText(l, x, 570 + i * 50));

  // pipeline strip
  const parts = unit.launch.share.parts;
  parts.forEach((p, i) => {
    const bx = x + i * 310, by = 700;
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 3; g.beginPath(); g.roundRect(bx, by, 250, 96, 20); g.stroke();
    g.fillStyle = '#FFFFFF';
    // Fit the part name inside its box: shrink to 24 px, then wrap onto two lines.
    const room = 250 - 48;
    let size = 34;
    for (; size > 24; size -= 2) { g.font = font(800, size); if (g.measureText(p).width <= room) break; }
    g.font = font(800, size);
    if (g.measureText(p).width <= room) g.fillText(p, bx + 24, by + 48 + size / 3);
    else {
      const words = p.split(' ');
      let cut = words.length - 1;
      while (cut > 1 && g.measureText(words.slice(0, cut).join(' ')).width > room) cut--;
      g.fillText(words.slice(0, cut).join(' '), bx + 24, by + 44, room);
      g.fillText(words.slice(cut).join(' '), bx + 24, by + 44 + size + 4, room);
    }
    if (i < 2) { g.fillStyle = '#5B8EF0'; g.beginPath(); g.arc(bx + 280, by + 48, 9, 0, Math.PI * 2); g.fill(); }
  });

  // score
  g.fillStyle = first.passed === first.total ? '#6FD39C' : '#FFFFFF'; g.font = font(800, 120);
  g.fillText(`${first.passed} of ${first.total}`, x, 1000);
  g.fillStyle = '#E4E8EE'; g.font = font(650, 32);
  g.fillText('checks passed on the first launch', x, 1050);
  g.fillStyle = '#C9CFD8'; g.font = font(500, 30);
  const missed = first.checks.filter(c => !c.ok).map(c => ({ job: 'the job', quality: 'quality', speed: 'speed', cost: 'cost', risk: 'risk' } as const)[c.owner]);
  g.fillText(first.passed === first.total ? `${usd(bill)} ${per(unit.launch)}. ${f.passing} of ${f.total} designs pass; ${bill === f.par ? 'this one is par.' : `par is ${usd(f.par)}.`}` : `Missed ${missed.join(' and ')} on the first try. ${parHit ? 'Then found par.' : 'Fixed on the next.'}`, x, 1100);
  g.fillText('Bills from the game\'s price model, not quotes', x, 1145);

  g.fillStyle = '#2B2F37'; g.fillRect(x, 1210, W - 2 * x, 2);
  g.fillStyle = '#A3AAB5'; g.font = font(500, 26);
  g.fillText(`${unit.course} path · Unofficial, not affiliated with Google`, x, 1262);
}

export function ShareDialog({ unit, first, bill, passing, total, par, parHit, seat, onClose }: { unit: Unit; first: Score; bill: number; passing: number; total: number; par: number; parHit: boolean; seat: string | null; onClose: () => void }) {
  const text =
    `${unit.launch.share.post}\n\n` +
    `First launch: ${first.passed} of ${first.total} checks (the job, quality, speed, cost, risk).${parHit ? ' Then I found par: the design that passes every check at the lowest cost, losses counted.' : ''}${seat === 'manager' ? ' Good practice for judging the trade offs a team proposes.' : ''}\n\n` +
    `Unofficial and not affiliated with Google.`;
  const alt = `Dark card. "${unit.launch.share.headline.join(' ')}." ${unit.launch.share.parts.join(', ')} in a row. ${first.passed} of ${first.total} checks passed on the first launch.`;
  return <ShareShell title="Share your launch" file="tycho-launch.png" text={text} alt={alt} onClose={onClose}
    paint={c => draw(c, unit, first, bill, { passing, total, par }, parHit)} deps={[unit, first, bill, passing, total, par, parHit]} />;
}

/** Every launch on one card, one row each, like a Wordle grid: a square per check on the first launch, and par marked. */
function drawGrid(c: HTMLCanvasElement, rows: GridRow[]) {
  const g = c.getContext('2d');
  if (!g) return;
  c.width = W; c.height = H;
  g.fillStyle = '#16181D'; g.fillRect(0, 0, W, H);
  const font = (w: number, s: number) => `${w} ${s}px Figtree, system-ui, sans-serif`;
  const x = 88;
  drawMark(g, x - 4, 62, 92, MARK_ON.dark);
  g.fillStyle = '#FFFFFF'; g.font = font(800, 44); g.fillText('tycho', x + 108, 120);
  g.fillStyle = '#A3AAB5'; g.font = font(650, 30);
  g.fillText('A machine learning study game · fictional company', x, 250);
  const played = rows.filter(r => r.played);
  g.fillStyle = '#FFFFFF'; g.font = font(800, 72);
  g.fillText(`I designed ${played.length} ML ${played.length === 1 ? 'system' : 'systems'}.`, x, 350);
  g.fillStyle = '#C9CFD8'; g.font = font(500, 36);
  g.fillText(`First launches: ${parCount(rows)}.`, x, 410);
  const sq = 78, gap = 14, top = 480, rowH = 106;
  rows.forEach((r, i) => {
    const y = top + i * rowH;
    g.fillStyle = r.played ? '#E4E8EE' : '#5C6370'; g.font = font(700, 30);
    g.fillText(`Launch ${r.unit}`, x, y + sq / 2 + 10);
    const n = r.played ? r.marks.length : 4;
    for (let k = 0; k < n; k++) {
      const bx = x + 190 + k * (sq + gap);
      g.beginPath(); g.roundRect(bx, y, sq, sq, 12);
      if (!r.played) { g.strokeStyle = '#3A3F48'; g.lineWidth = 3; g.stroke(); continue; }
      g.fillStyle = r.marks[k].ok ? '#22915A' : '#3A3F48'; g.fill();
    }
    if (r.par) {
      const px = x + 190 + n * (sq + gap) + 8;
      g.strokeStyle = '#6FD39C'; g.lineWidth = 3; g.beginPath(); g.roundRect(px, y + 14, 104, sq - 28, 25); g.stroke();
      g.fillStyle = '#6FD39C'; g.font = font(800, 30); g.fillText('par', px + 30, y + sq / 2 + 10);
    }
  });
  g.fillStyle = '#C9CFD8'; g.font = font(500, 28);
  g.fillText('Green: a check passed on the first launch.', x, 1150);
  g.fillStyle = '#2B2F37'; g.fillRect(x, 1210, W - 2 * x, 2);
  g.fillStyle = '#A3AAB5'; g.font = font(500, 26);
  g.fillText('Professional Machine Learning Engineer path · Unofficial, not affiliated with Google', x, 1262, W - 2 * x);
}

export function GridShareDialog({ rows, onClose }: { rows: GridRow[]; onClose: () => void }) {
  const played = rows.filter(r => r.played);
  const alt = `Dark card. I designed ${played.length} ML systems in a study game. First launches: ${parCount(rows)}. ${played.map(r => `Launch ${r.unit}: ${r.passed} of ${r.total} checks${r.par ? ', par' : ''}`).join('. ')}.`;
  return <ShareShell title="Share your launches" file="tycho-launches.png" text={gridPost(rows)} alt={alt} onClose={onClose}
    paint={c => drawGrid(c, rows)} deps={[rows]} />;
}

function ShareShell({ title, file, text: initial, alt, paint, deps, onClose }: { title: string; file: string; text: string; alt: string; paint: (c: HTMLCanvasElement) => void; deps: unknown[]; onClose: () => void }) {
  const { announce } = useMotion();
  const ref = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const opener = useRef<Element | null>(document.activeElement);
  const [text, setText] = useState(initial);

  useEffect(() => {
    const d = ref.current!;
    if (!d.open) d.showModal();
    if (canvas.current) {
      const f = document.fonts?.ready ?? Promise.resolve();
      f.then(() => paint(canvas.current!));
    }
    const back = () => (opener.current as HTMLElement | null)?.focus?.();
    return back;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  const [img, setImg] = useState<string | null>(null);
  const download = () => {
    const url = canvas.current!.toDataURL('image/png');
    setImg(url);
    const a = document.createElement('a');
    a.href = url;
    a.download = file;
    a.click();
    announce('Image ready. If the download did not start, right-click the image and save it.');
  };
  const copy = async (s: string, what: string) => {
    try { await navigator.clipboard.writeText(s); announce(`${what} copied`); } catch { announce(`Could not copy. Select the ${what.toLowerCase()} and copy it by hand.`); }
  };

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="share-title" style={{ maxWidth: 'min(920px, calc(100vw - 32px))' }}>
      <div className="stack" style={{ padding: 24 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2 className="h2" id="share-title">{title}</h2>
          <button type="button" className="iconbtn" aria-label="Close" onClick={() => ref.current?.close()}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <div className="row" style={{ alignItems: 'flex-start', gap: 20 }}>
          <div style={{ width: 'min(324px, 100%)', flex: 'none' }}>
            <canvas ref={canvas} width={W} height={H} style={{ width: '100%', height: 'auto', borderRadius: 14, display: img ? 'none' : 'block' }} role="img" aria-label={alt} />
            {img && <img src={img} alt={alt} style={{ width: '100%', height: 'auto', borderRadius: 14, display: 'block' }} />}
            {img && <p className="small" style={{ margin: '6px 0 0' }}>If no file was saved, right-click the image and choose Save image.</p>}
          </div>
          <div className="stack" style={{ flex: '1 1 300px' }}>
            <button type="button" className="btn btn-primary" onClick={download}>Download image</button>
            <label className="stack" style={{ gap: 6 }}>
              <span style={{ fontWeight: 650 }}>Post text</span>
              <textarea spellCheck value={text} onChange={e => setText(e.target.value)} rows={8} style={{ font: 'inherit', fontSize: 15, lineHeight: '22px', padding: 12, borderRadius: 14, border: '1px solid var(--line-strong)', resize: 'vertical' }} />
            </label>
            <div className="row">
              <button type="button" className="btn btn-quiet" onClick={() => copy(text, 'Post text')}>Copy post text</button>
              <button type="button" className="btn btn-quiet" onClick={() => copy(alt, 'Alt text')}>Copy alt text</button>
            </div>
            <a href="https://www.linkedin.com/feed/" target="_blank" rel="noopener noreferrer" style={{ fontWeight: 650 }}>Open LinkedIn</a>
            <p className="small" style={{ margin: 0 }}>Nothing is uploaded. The image is made in your browser. Paste the text, attach the image, and add the alt text.</p>
          </div>
        </div>
      </div>
    </dialog>
  );
}
