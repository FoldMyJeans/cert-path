import { per, usd } from '../engine/launch';
import { useEffect, useRef, useState } from 'react';
import type { Unit } from '../engine/types';
import type { Score } from '../engine/launch';
import { useMotion } from './motion';

const W = 1080, H = 1350;

interface Field { passing: number; total: number; par: number }

function draw(c: HTMLCanvasElement, unit: Unit, first: Score, bill: number, f: Field, parHit: boolean) {
  const g = c.getContext('2d');
  if (!g) return;
  c.width = W; c.height = H;
  g.fillStyle = '#16181D'; g.fillRect(0, 0, W, H);
  const font = (w: number, s: number) => `${w} ${s}px Figtree, system-ui, sans-serif`;
  const x = 88;
  // The Tycho mark, drawn at 2x its 48 unit grid: a T of three observations, the next one dashed below.
  const m = (v: number) => v * 2, mx = x - 6, my = 70;
  g.strokeStyle = '#FFFFFF'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(mx + m(8), my + m(14)); g.lineTo(mx + m(40), my + m(14)); g.moveTo(mx + m(24), my + m(14)); g.lineTo(mx + m(24), my + m(30)); g.stroke();
  [8, 24, 40].forEach(c => { g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(mx + m(c), my + m(14), 11, 0, Math.PI * 2); g.fill(); });
  g.setLineDash([5, 3.6]); g.strokeStyle = '#6E9BF2'; g.lineWidth = 5.2;
  g.beginPath(); g.arc(mx + m(24), my + m(37), 11, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); g.lineCap = 'butt';
  g.fillStyle = '#FFFFFF'; g.font = font(800, 44); g.fillText('tycho', x + 108, 120);

  g.fillStyle = '#A3AAB5'; g.font = font(650, 30);
  g.fillText('A data engineering study game · fictional company', x, 270);
  g.fillStyle = '#FFFFFF'; g.font = font(800, 76);
  unit.launch.share.headline.forEach((l, i) => g.fillText(l, x, 370 + i * 90));
  g.fillStyle = '#C9CFD8'; g.font = font(500, 34);
  unit.launch.share.sub.forEach((l, i) => g.fillText(l, x, 570 + i * 50));

  // pipeline strip
  const parts = unit.launch.share.parts;
  parts.forEach((p, i) => {
    const bx = x + i * 310, by = 700;
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 3; g.beginPath(); g.roundRect(bx, by, 250, 96, 20); g.stroke();
    g.fillStyle = '#FFFFFF'; g.font = font(800, 34); g.fillText(p, bx + 28, by + 60);
    if (i < 2) { g.fillStyle = '#5B8EF0'; g.beginPath(); g.arc(bx + 280, by + 48, 9, 0, Math.PI * 2); g.fill(); }
  });

  // score
  g.fillStyle = first.passed === 4 ? '#6FD39C' : '#FFFFFF'; g.font = font(800, 120);
  g.fillText(`${first.passed} of 4`, x, 1000);
  g.fillStyle = '#E4E8EE'; g.font = font(650, 32);
  g.fillText('checks passed on the first launch', x, 1050);
  g.fillStyle = '#C9CFD8'; g.font = font(500, 30);
  const missed = ['the job', 'speed', 'cost', 'access'].filter((_, i) => !first.marks[i]);
  g.fillText(first.passed === 4 ? `${usd(bill)} ${per(unit.launch)}. ${f.passing} of ${f.total} designs pass; ${bill === f.par ? 'this one is par.' : `par is ${usd(f.par)}.`}` : `Missed ${missed.join(' and ')} on the first try. ${parHit ? 'Then found par.' : 'Fixed on the next.'}`, x, 1100);
  g.fillText('Bills from the game\'s price model, not quotes', x, 1145);

  g.fillStyle = '#2B2F37'; g.fillRect(x, 1210, W - 2 * x, 2);
  g.fillStyle = '#A3AAB5'; g.font = font(500, 26);
  g.fillText(`${unit.course} path · Unofficial, not affiliated with Google`, x, 1262);
}

export function ShareDialog({ unit, first, bill, passing, total, par, parHit, seat, onClose }: { unit: Unit; first: Score; bill: number; passing: number; total: number; par: number; parHit: boolean; seat: string | null; onClose: () => void }) {
  const { announce } = useMotion();
  const ref = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const opener = useRef<Element | null>(document.activeElement);
  const [text, setText] = useState(
    `${unit.launch.share.post}\n\n` +
    `First launch: ${first.passed} of 4 checks (the job, speed, cost, least privilege).${parHit ? ' Then I found par: the cheapest design that passes all four.' : ''}${seat === 'manager' ? ' Good practice for judging the trade offs a team proposes.' : ''}\n\n` +
    `Unofficial and not affiliated with Google.`,
  );
  const alt = `Dark card. "${unit.launch.share.headline.join(' ')}." ${unit.launch.share.parts.join(', ')} in a row. ${first.passed} of 4 checks passed on the first launch.`;

  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    if (canvas.current) {
      const f = document.fonts?.ready ?? Promise.resolve();
      f.then(() => draw(canvas.current!, unit, first, bill, { passing, total, par }, parHit));
    }
    const back = () => (opener.current as HTMLElement | null)?.focus?.();
    return back;
  }, [unit, first, bill, passing, total, par, parHit]);

  const [img, setImg] = useState<string | null>(null);
  const download = () => {
    const url = canvas.current!.toDataURL('image/png');
    setImg(url);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tycho-launch.png';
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
          <h2 className="h2" id="share-title">Share your launch</h2>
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
              <textarea value={text} onChange={e => setText(e.target.value)} rows={8} style={{ font: 'inherit', fontSize: 15, lineHeight: '22px', padding: 12, borderRadius: 14, border: '1px solid var(--line-strong)', resize: 'vertical' }} />
            </label>
            <div className="row">
              <button type="button" className="btn btn-quiet" onClick={() => copy(text, 'Post text')}>Copy post text</button>
              <button type="button" className="btn btn-quiet" onClick={() => copy(alt, 'Alt text')}>Copy alt text</button>
            </div>
            <a href="https://www.linkedin.com/feed/" target="_blank" rel="noreferrer" style={{ fontWeight: 650 }}>Open LinkedIn</a>
            <p className="small" style={{ margin: 0 }}>Nothing is uploaded. The image is made in your browser. Paste the text, attach the image, and add the alt text.</p>
          </div>
        </div>
      </div>
    </dialog>
  );
}
