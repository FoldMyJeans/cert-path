import { useRef, type KeyboardEvent, type MouseEvent, type PointerEvent as RPointerEvent } from 'react';

/** Movement before a drag counts as a drag, in screen px. */
const SLOP = 8;
/** A throw this fast, in px per ms, removes the piece before it has gone half its width. */
const FAST = 0.5;
/** No drag shorter than this removes a piece, however fast: a stray nudge is not a throw. */
export const MIN_THROW = 64;

/**
 * Does a sideways drag remove the piece? It must travel at least MIN_THROW px, and then either half the piece's width
 * or fast in the direction it went. A short or slow drag snaps back.
 */
export function isThrow(dx: number, v: number, width: number): boolean {
  if (Math.abs(dx) < MIN_THROW) return false;
  return Math.abs(dx) > width * 0.45 || (Math.abs(v) > FAST && Math.sign(v) === Math.sign(dx));
}

interface Drag { el: HTMLElement | SVGGraphicsElement; pid: number; x0: number; y0: number; across: boolean; k: number; trail: [number, number][] }

/** Screen px per local unit: an SVG piece moves in its viewBox units. */
const scaleOf = (el: Element) => (el instanceof SVGGraphicsElement ? (el.ownerSVGElement?.getScreenCTM()?.a ?? 1) : 1);

function place(el: HTMLElement | SVGGraphicsElement, dx: number, k: number, transition: string) {
  el.style.transition = transition;
  el.style.transform = dx ? `translateX(${dx / k}px)` : '';
  el.style.opacity = dx ? String(Math.max(0.35, 1 - Math.abs(dx) / 360)) : '';
}

/**
 * Throw a placed piece left or right to remove it. Only a mostly sideways drag counts, so a phone still scrolls
 * up and down over the piece (pair with touch-action: pan-y, the .flingable class). A short or slow drag snaps back.
 * Delete or Backspace on a focused piece removes it too. Reduced motion removes it with no flight.
 */
export function useFling(onRemove: (id: string) => void, reduced: boolean) {
  const drag = useRef<Drag | null>(null);
  const dragged = useRef(false);
  const remove = useRef(onRemove);
  remove.current = onRemove;

  const end = (id: string, e: PointerEvent, cancel: boolean) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.pid) return;
    drag.current = null;
    if (!d.across) return;
    d.el.classList.remove('flinging');
    const dx = e.clientX - d.x0;
    const [t0, x0] = d.trail[0] ?? [e.timeStamp, e.clientX];
    const v = e.timeStamp > t0 ? (e.clientX - x0) / (e.timeStamp - t0) : 0;
    const w = d.el.getBoundingClientRect().width;
    const thrown = !cancel && isThrow(dx, v, w);
    if (!thrown) { place(d.el, 0, d.k, 'transform var(--t-base) var(--ease-out), opacity var(--t-base) var(--ease-out)'); return; }
    const done = () => {
      place(d.el, 0, d.k, 'none');
      remove.current(id);
      // The empty slot that takes its place fades in, so the change reads as one move.
      if (!reduced) d.el.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
    };
    if (reduced) { done(); return; }
    // Leaving motion: --ease-in at 70% of a 250 ms entrance, carried on past the edge in the direction thrown.
    place(d.el, Math.sign(dx) * (Math.abs(dx) + w + 40), d.k, 'transform 175ms var(--ease-in), opacity 175ms var(--ease-in)');
    d.el.style.opacity = '0';
    setTimeout(done, 175);
  };

  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.pid) return;
    const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
    if (!d.across) {
      if (Math.abs(dx) < SLOP && Math.abs(dy) < SLOP) return;
      // Mostly up or down: a scroll, not a throw. Let it go.
      if (Math.abs(dx) < Math.abs(dy) * 1.5) { drag.current = null; return; }
      d.across = true;
      dragged.current = true;
      d.el.classList.add('flinging');
      getSelection()?.removeAllRanges();
    }
    d.trail.push([e.timeStamp, e.clientX]);
    if (d.trail.length > 5) d.trail.shift();
    place(d.el, dx, d.k, 'none');
  };

  return (id: string) => ({
    onPointerDown(e: RPointerEvent<HTMLElement | SVGGraphicsElement>) {
      if (e.button !== 0 || drag.current) return;
      dragged.current = false;
      drag.current = { el: e.currentTarget, pid: e.pointerId, x0: e.clientX, y0: e.clientY, across: false, k: scaleOf(e.currentTarget), trail: [] };
      // The window follows the pointer, so a fast throw that leaves the piece in one frame still counts.
      const up = (ev: PointerEvent) => { off(); end(id, ev, ev.type === 'pointercancel'); };
      const off = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
      addEventListener('pointermove', move);
      addEventListener('pointerup', up);
      addEventListener('pointercancel', up);
    },
    // A drag is not a click: it must not also open the piece.
    onClickCapture(e: MouseEvent) { if (dragged.current) { dragged.current = false; e.preventDefault(); e.stopPropagation(); } },
    onKeyDown(e: KeyboardEvent) { if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove.current(id); } },
  });
}
