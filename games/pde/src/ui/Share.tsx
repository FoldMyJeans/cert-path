import { per, usd } from '../engine/launch';
import { useEffect, useRef, useState } from 'react';
import type { Unit } from '../engine/types';
import type { Score } from '../engine/launch';
import { useMotion } from './motion';
import { drawMark, MARK_ON } from './mark';

const W = 1080, H = 1350;
/** Where the card sends people back to. */
export const PLAY_URL = 'https://foldmyjeans.github.io/tycho/pde/';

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
  g.fillText('Data engineering · a data intelligence game · fictional company', x, 270);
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

  // score: lead with the best thing that is true. Par first, then a clean first launch, then the first try.
  const missed = ['the job', 'speed', 'cost', 'access'].filter((_, i) => !first.marks[i] && (i !== 2 || first.costScored) && (i !== 3 || first.safeScored));
  const big = parHit ? 'Par' : `${first.passed} of 4`;
  const line1 = parHit ? 'the cheapest design that passes all four checks' : 'checks passed on the first launch';
  const line2 = parHit
    ? `${usd(f.par)} ${per(unit.launch)}. ${f.passing} of ${f.total} designs ${f.passing === 1 ? 'passes' : 'pass'}. First try ${first.passed} of 4.`
    : first.passed === 4 ? `${usd(bill)} ${per(unit.launch)}. ${f.passing} of ${f.total} designs ${f.passing === 1 ? 'passes' : 'pass'}; par is ${usd(f.par)}.`
    : `${missed.length ? `Missed ${missed.join(' and ')} on the first try. ` : ''}Fixed on the next.`;
  g.fillStyle = parHit || first.passed === 4 ? '#6FD39C' : '#FFFFFF'; g.font = font(800, 120);
  g.fillText(big, x, 1000);
  g.fillStyle = '#E4E8EE'; g.font = font(650, 32);
  g.fillText(line1, x, 1050, W - 2 * x);
  g.fillStyle = '#C9CFD8'; g.font = font(500, 30);
  g.fillText(line2, x, 1100, W - 2 * x);
  g.fillText('Bills from the game\'s price model, not quotes', x, 1145);

  g.fillStyle = '#2B2F37'; g.fillRect(x, 1210, W - 2 * x, 2);
  g.fillStyle = '#A3AAB5'; g.font = font(500, 26);
  g.fillText(`${unit.course} path · Unofficial, not affiliated with Google`, x, 1262);
  g.fillStyle = '#FFFFFF'; g.font = font(650, 28);
  g.fillText(`Play free: ${PLAY_URL.replace('https://', '')}`, x, 1306);
}

export function ShareDialog({ unit, first, bill, passing, total, par, parHit, seat, onClose }: { unit: Unit; first: Score; bill: number; passing: number; total: number; par: number; parHit: boolean; seat: string | null; onClose: () => void }) {
  const { announce } = useMotion();
  const ref = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const opener = useRef<Element | null>(document.activeElement);
  const [text, setText] = useState(
    `${unit.launch.share.post}\n\n` +
    `First launch: ${first.passed} of 4 checks (the job, speed, cost, least privilege).${first.par ? ' At par on the first try: the cheapest design that passes all four.' : parHit ? ' Then I found par: the cheapest design that passes all four.' : ''}${seat === 'manager' ? ' Good practice for judging the trade offs a team proposes.' : ''}\n\n` +
    `Play it free: ${PLAY_URL}
Unofficial and not affiliated with Google.`,
  );
  const alt = `Dark card. "${unit.launch.share.headline.join(' ')}." ${unit.launch.share.parts.join(', ')} in a row. ${parHit ? 'Par: the cheapest design that passes all four checks.' : `${first.passed} of 4 checks passed on the first launch.`}`;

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
