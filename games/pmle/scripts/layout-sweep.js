// Layout sweep: run inside the dev page (http://localhost:5181) with the browser's javascript tool, once per viewport
// (375 by 812, 768 by 1024, 1440 by 900, 1440 by 700). Load it with `await import('/scripts/layout-sweep.js')`, then `await sweep('practice')` (or `sweepStart('levels')` and read `sweepResult` later), `await sweep('levels')`
// and `await sweep('launches')`. It returns every place where content is wider than its box (a table that scrolls or is cut,
// anything past the window edge) and every pinned launch diagram that does not fit the window. An empty list passes.
// The first call keeps a copy of the save under tycho.pmle.v1.sweepbackup and opens every unit; `sweepRestore()` puts it back.
const KEY = 'tycho.pmle.v1';
const wait = ms => new Promise(r => setTimeout(r, ms));
// Leaving a level or launch midway asks first: the sweep answers Leave.
const leave = async () => { const b = [...document.querySelectorAll('[role="dialog"] button, dialog button')].find(x => /^leave$/i.test(x.textContent.trim())); if (b) { b.click(); await wait(150); } };
const go = async (hash, ms = 350) => { location.hash = 'path'; await wait(120); await leave(); location.hash = hash; await wait(ms); };

async function courseData() {
  const m = await import('/src/content/course.ts');
  return m.course;
}

async function openAll() {
  const course = await courseData();
  const s = JSON.parse(localStorage.getItem(KEY) ?? 'null');
  if (!s) throw new Error('No save: play the tour once first.');
  if (!localStorage.getItem(KEY + '.sweepbackup')) localStorage.setItem(KEY + '.sweepbackup', JSON.stringify(s));
  const L = { first: null, firstPassed: 4, firstBill: null, last: null, best: null, bestPassed: 0, tries: 1, total: 4, cleared: true, par: false };
  s.levelsDone = course.units.flatMap(u => u.levels.map(l => l.id));
  s.launches = Object.fromEntries(course.units.map(u => [u.id, s.launches?.[u.id] ?? L]));
  s.onboarded = true;
  localStorage.setItem(KEY, JSON.stringify(s));
  return course;
}

window.sweepRestore = () => { const b = localStorage.getItem(KEY + '.sweepbackup'); if (b) { localStorage.setItem(KEY, b); localStorage.removeItem(KEY + '.sweepbackup'); } location.reload(); };

// Meant to scroll sideways or to be clipped: the chart of every design, the question number strip, screen reader text and a stacked table's hidden column names.
const meant = el => el.closest('.chartscroll, .mock-nav, .sr, table.stacked > thead');
const name = el => (el.id ? '#' + el.id : el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''));
const text = el => (el.closest('figure, .art, table, section, .card')?.querySelector('figcaption, caption, .kicker, h2, h3, b')?.textContent ?? el.textContent ?? '').trim().slice(0, 60);

function overflow(where) {
  const W = document.documentElement.clientWidth;
  const out = [];
  if (document.documentElement.scrollWidth > W + 1) out.push({ where, what: 'page', wide: document.documentElement.scrollWidth, box: W });
  for (const el of document.querySelectorAll('#root *')) {
    if (meant(el)) continue;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || el.closest('[hidden], [aria-hidden="true"] svg')) continue;
    const clips = cs.overflowX !== 'visible';
    if (clips && el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1 && el.tagName !== 'svg') {
      out.push({ where, what: name(el), about: text(el), wide: el.scrollWidth, box: el.clientWidth });
      continue;
    }
    // Something drawn past the window edge, not inside a scroller already reported.
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.right > W + 1) {
      let p = el.parentElement, inScroller = false;
      while (p && p.id !== 'root') { const o = getComputedStyle(p).overflowX; if (o !== 'visible') { inScroller = true; break; } p = p.parentElement; }
      if (!inScroller) out.push({ where, what: name(el) + ' past the edge', about: text(el), right: Math.round(r.right), box: W });
    }
  }
  // Keep one finding per box, not one per child.
  const seen = new Set();
  return out.filter(f => { const k = f.what + f.about; if (seen.has(k)) return false; seen.add(k); return true; });
}

function pinFits(where) {
  const pin = document.querySelector('.launchpin');
  if (!pin) return [];
  const H = innerHeight, h = pin.getBoundingClientRect().height;
  const split = !!pin.closest('.launchsplit') && getComputedStyle(pin.parentElement).display === 'grid';
  // Side by side the pin may take the window less a margin; stacked on a narrow screen it keeps at least 40 percent of the window for the parts and checks.
  const limit = split ? H - 16 : Math.round(H * 0.6);
  return h > limit ? [{ where, what: 'pinned diagram too tall', h: Math.round(h), limit, H }] : [];
}

window.sweep = async function sweep(part) {
  const course = await openAll();
  const found = [];
  if (part === 'practice') {
    const ids = course.units.flatMap(u => u.levels.flatMap(l => l.idea.incidents.map(v => v.id)));
    sessionStorage.setItem('tycho.pmle.mock-run', JSON.stringify({ ids, picks: ids.map(() => null), i: 0, t0: Date.now() }));
    await go('mock', 600);
    for (let i = 0; i < ids.length; i++) {
      found.push(...overflow('practice ' + ids[i]));
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      await wait(40);
    }
    sessionStorage.removeItem('tycho.pmle.mock-run');
  } else if (part === 'levels') {
    for (const u of course.units) for (const l of u.levels) {
      await go('level-' + l.id, 500);
      // Walk the level: measure, then press the main button, picking the first open option when it needs one.
      const here = location.hash, keys = new Set();
      for (let k = 0; k < 30 && location.hash === here; k++) {
        for (const f of overflow('level ' + l.id)) { const key = f.what + f.about; if (!keys.has(key)) { keys.add(key); found.push(f); } }
        const main = [...document.querySelectorAll('#root .btn-primary')].find(b => !b.disabled && b.offsetParent);
        const opt = [...document.querySelectorAll('#root .opt, #root .slot, #root .phrase')].find(b => !b.disabled && b.getAttribute('aria-pressed') !== 'true' && b.offsetParent);
        if (main && !/path|home|next level|stay/i.test(main.textContent)) main.click(); else if (opt) opt.click(); else break;
        await wait(250);
      }
    }
  } else if (part === 'launches') {
    for (const u of course.units) {
      await go('launch-' + u.id, 600);
      found.push(...overflow('launch ' + u.id), ...pinFits('launch ' + u.id));
      // Then press Launch, when the saved design has every part, and measure the pin through the build and the result.
      // A part still on Choose gets its first option, slot by slot.
      for (let k = 0; k < 12; k++) {
        const open = [...document.querySelectorAll('#root .slot')].find(s => !s.disabled && /Choose$/.test(s.textContent.trim()));
        if (!open) break;
        open.click(); await wait(120);
        document.querySelector('#root .opt')?.click(); await wait(120);
      }
      const btn = [...document.querySelectorAll('#root button')].find(b => /^Launch( again)?$/.test(b.textContent.trim()) && !b.disabled);
      if (btn) {
        btn.click();
        const keys = new Set();
        for (let k = 0; k < 14; k++) {
          await wait(500);
          for (const f of [...pinFits('launch ' + u.id + ' build'), ...overflow('launch ' + u.id + ' build')]) { const key = f.what + (f.about ?? ''); if (!keys.has(key)) { keys.add(key); found.push(f); } }
        }
      } else found.push({ where: 'launch ' + u.id, what: 'not launched: the saved design is missing a part' });
    }
  }
  location.hash = 'path';
  return { viewport: innerWidth + 'x' + innerHeight, part, count: found.length, found: found.slice(0, 40) };
};

// A long part outlasts one script call: start it, then read window.sweepResult until it is set.
window.sweepStart = part => { window.sweepResult = null; window.sweep(part).then(r => { window.sweepResult = r; }, e => { window.sweepResult = { error: String(e) }; }); return 'started ' + part; };
window.sweepAll = () => {
  window.sweepResult = null;
  (async () => { const parts = []; for (const p of ['practice', 'levels', 'launches']) parts.push(await window.sweep(p)); return parts; })()
    .then(r => { window.sweepResult = { viewport: innerWidth + 'x' + innerHeight, count: r.reduce((a, p) => a + p.count, 0), found: r.flatMap(p => p.found) }; }, e => { window.sweepResult = { error: String(e) }; });
  return 'started all';
};
