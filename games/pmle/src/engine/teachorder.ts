import type { Artefact, Course, IncidentVariant, LaunchSpec, Level, Look, Sim, Teach, Unit } from './types';
import { namedAt } from '../content/glossary';
import { TOUR_TERMS, termsIn } from './terms';

// Teach before ask, in play order. The course is walked screen by screen as a player meets it: the tour, then each
// unit's levels (Try it, its reveal, Find the clue, the practice clue, Done), the spaced review incidents of a level
// once that level is learned, and the unit's launch. A screen teaches a term in its scene (hook, brief, setup) or in its
// "New on this page" box; every other surface only uses terms. A term used before any screen taught it is a leak.

export interface Screen {
  id: string;
  /** Text that teaches: the scene before the question, and the "New on this page" box. */
  teach: string;
  /** The box alone: the looks this screen shows first, so a term named only in a box counts too. */
  box: Teach[];
  /** Text the player reads while answering or right after: asks, options, feedback, checks. */
  use: string;
  /** Text read before the first tap on a Try it, for the reading budget. */
  beforeTap?: string;
  /** What this screen teaches holds for this screen only: an incident is one of several variants, so a player may never meet it. */
  local?: boolean;
}

const clueText = (c: Level['idea']['clue']) => {
  const s = c.scenario.replace(/\[\[(\w+)\]\]/g, (_, id) => c.phrases.find(p => p.id === id)?.text ?? '');
  return [c.question ?? '', s, ...c.phrases.map(p => p.why), c.verdict].join(' ');
};
/** The plain line some artefacts carry beside them, read with the picture before the ask. */
const artPlain = (a: Artefact): string => ("plain" in a && a.plain) || "";
const artText = (a: Artefact): string => {
  switch (a.kind) {
    case 'table': return [a.title, ...a.cols, ...a.rows.flat().map(String), a.note ?? '', a.plain ?? ''].join(' ');
    case 'curve': return [a.title, a.x, a.y, ...a.series.map(x => x.name), a.mark?.label ?? '', a.target?.label ?? '', a.says].join(' ');
    case 'tiles': return a.tiles.map(t => `${t.label} ${t.value} ${t.target ?? ''}`).join(' ');
    case 'hist': return [a.title, ...a.bins, a.a.name, a.b?.name ?? '', a.says].join(' ');
    case 'grid': return [a.title, a.pos, a.neg].join(' ');
    case 'text': return [a.title, ...a.lines.map(l => `${l.k ?? ''} ${l.v}`), a.plain ?? ''].join(' ');
  }
};
/** What a diagram shows: its parts, their captions, the log line and the artefacts beside it. */
export const simText = (s: Sim) => [...s.nodes.map(n => `${n.label} ${n.meter ?? ''}`), ...s.edges.map(e => e.label ?? ''), s.log ?? '', ...(s.art ?? []).map(artText)].join(' ');
const lookText = (k: Teach) => `${k.name}. Like ${k.like}`;
export const boxText = (box: Teach[]) => box.map(lookText).join(' ');

export function incidentScreen(v: IncidentVariant): Screen {
  return {
    id: `incident ${v.id}`,
    local: true,
    teach: boxText(v.teach ?? []),
    box: v.teach ?? [],
    use: [v.report, v.plain ?? '', simText(v.before), v.ask, v.nudge ?? '', ...v.options.map(o => `${o.label}. ${o.consequence}`), v.why].join(' '),
  };
}

export function launchScreen(u: Unit): Screen {
  const s: LaunchSpec = u.launch;
  const opts = s.columns.flatMap(c => [c.title, ...c.options.map(o => `${o.name}. ${o.short}. ${o.desc}`)]);
  // The mid-month event is read on the launch screen too, so its words count like a change order's.
  const changes = [...(u.changes ?? []), ...(u.event ? [u.event] : [])].flatMap(c => [c.text, c.still ?? '', ...(c.brief ?? []).flat(), ...Object.values(c.checks ?? {}), u.event === c ? u.event.feeWhy : '']);
  return {
    id: `launch ${u.id}`,
    teach: boxText(s.teach ?? []),
    box: s.teach ?? [],
    use: [s.recap ?? '', s.brief, ...Object.values(s.checks), ...opts, ...changes].join(' '),
  };
}

/** A level's screens in the order they play. Its incidents come later, once the level is learned. */
export function levelScreens(l: Level, fresh: Look[]): Screen[] {
  const a = l.idea.attempt, i = l.idea;
  const play = a.play;
  const playText = !play ? '' : [play.prompt, ...('items' in play ? play.items.map(x => x.text) : []), ...('blocks' in play ? play.blocks.map(x => x.text) : []), ...('buckets' in play ? play.buckets : [])].join(' ');
  const early = fresh.filter(k => k.brief), late = fresh.filter(k => !k.brief);
  const box = boxText(late);
  return [
    // The Brief is its own page, with its own Start tap: the path's symptom, the hook and the brief teach there.
    // A level with many new terms names some in the Brief's own "New on this page" box.
    { id: `${l.id} brief`, teach: [l.brief ?? '', l.symptom, l.hook, l.hookPlain ?? '', boxText(early)].join(' '), box: early, use: '' },
    // Try it: what is read before the first tap is the box, the setup, the ask and a play's prompt.
    { id: `${l.id} try it`, teach: [a.setup, box, ...(a.before.art ?? []).map(artPlain)].join(' '), box: late,
      use: [simText(a.before), a.ask, a.nudge ?? '', playText, ...a.options.map(o => o.label)].join(' '),
      beforeTap: [box, a.setup, a.ask, play?.prompt ?? ''].join(' ') },
    // After Run it: the pictures show what goes in and comes out, and a data move names its exam term as it happens.
    { id: `${l.id} reveal`, teach: [...(a.look ?? []).map(k => `${k.gives.text} ${k.gets.text}`), ...a.options.map(o => (o.motion ? `${o.motion.term}: ${o.motion.note}` : ''))].join(' '), box: [],
      use: [...a.options.map(o => o.consequence), a.why].join(' ') },
    ...(l.skip?.includes('clue') ? [] : [{ id: `${l.id} clue`, teach: '', box: [], use: clueText(i.clue) }]),
    ...(i.practice ? [{ id: `${l.id} practice`, teach: '', box: [], use: clueText(i.practice) }] : []),
    { id: `${l.id} done`, teach: '', box: [], use: [i.idea, i.nearMiss, i.nearMissWhy, ...(i.foils ?? []).flatMap(f => [f.text, f.why]),
      i.check?.ask ?? '', ...(i.check?.options ?? []).flatMap(o => [o.text, o.why]), ...(i.tf ?? []).flatMap(c => [c.text, c.why]),
      l.reflect ?? '', l.reflectOptions?.right ?? '', ...(l.reflectOptions?.wrong ?? []).flatMap(w => [w.text, w.why]), l.proof ?? '', l.sayIt?.text ?? ''].join(' ') },
  ];
}

/** Every screen of the course, in play order. */
export function playOrder(course: Course): Screen[] {
  const met = new Set<string>();
  const out: Screen[] = [];
  for (const u of course.units) {
    // The unit's diagram on the path names every part from the start, dashed until its level is done.
    out.push({ id: `${u.id} path diagram`, teach: '', box: [], use: [u.previously ?? '', ...u.cloud([], false).map(c => `${c.title} ${simText(c.sim)}`)].join(' ') });
    for (const l of u.levels) {
      const fresh = (l.idea.attempt.look ?? []).filter(k => !met.has(k.name.toLowerCase()));
      for (const k of l.idea.attempt.look ?? []) met.add(k.name.toLowerCase());
      out.push(...levelScreens(l, fresh));
      // A level's incidents come back as spaced review, from the next level on, and in the practice check.
      out.push(...l.idea.incidents.map(incidentScreen));
    }
    out.push(launchScreen(u));
  }
  return out;
}

/** A term and its plural are one term: "token" taught covers "tokens". */
export const stem = (t: string) => t.toLowerCase().replace(/s$/, '');
const tourTaught = () => new Set([...TOUR_TERMS, ...Object.keys(namedAt).filter(k => namedAt[k] === 'tour')].map(stem));

/** Terms each screen is the first to teach, in play order. */
export function firstTaught(course: Course): Map<string, string[]> {
  const taught = tourTaught();
  const out = new Map<string, string[]>();
  for (const s of playOrder(course)) {
    const fresh = definedIn(s).filter(t => !taught.has(stem(t)));
    if (!s.local) fresh.forEach(t => taught.add(stem(t)));
    out.set(s.id, oneEach(fresh));
  }
  return out;
}

/** A term and its variants in one list count once: "tokens" with "token", "custom container" with "container", the SQL
 *  option L1_REG with L1, and "quantize" and "quantized" with "quantization". */
const variantKey = (t: string) => stem(t).replace(/_/g, ' ').replace(/s\b/g, '').replace(/(ation|ed|e)$/, '');
export function oneEach(ts: string[]): string[] {
  const has = (a: string, b: string) => a !== b && new RegExp(`(^|[ .])${b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}( |$)`).test(a);
  const keys = [...new Set(ts.map(variantKey))];
  return ts.filter((t, i) => ts.findIndex(o => variantKey(o) === variantKey(t)) === i && !keys.some(k => has(variantKey(t), k)));
}

/**
 * The new terms a player meets on each level: every glossary term named anywhere on the level's own screens (Brief,
 * Try it, reveal, clue, practice, Done) or on any of its incident variants, that no earlier screen named (the tour, an
 * earlier level and its incidents, an earlier launch). Named, not defined: a bare mention counts, so moving a word into an
 * incident does not hide it. All incident variants count, though a player meets some of them. Variants count once (oneEach).
 */
export function newTermsPerLevel(course: Course): Map<string, string[]> {
  const seen = tourTaught();
  const out = new Map<string, string[]>();
  let level = '';
  for (const s of playOrder(course)) {
    if (s.id.startsWith('launch ') || s.id.endsWith(' path diagram')) level = '';
    else if (!s.id.startsWith('incident ')) level = s.id.split(' ')[0];
    for (const t of termsIn(`${s.teach} ${s.use}`)) {
      if (seen.has(stem(t))) continue;
      seen.add(stem(t));
      if (level) out.set(level, [...(out.get(level) ?? []), t]);
    }
  }
  return new Map([...out].map(([l, ts]) => [l, oneEach(ts)]));
}

/**
 * The terms a screen really defines, which is stricter than naming them. A term counts when a teach card in the box is
 * named for it, or a sentence of the scene defines it: "X is ...", "X are ...", "X means ...", "X stands for ...",
 * "called X", "X: ..." (a data move naming its term), "X, the share of ...", a sentence that starts "A X ...", "X (the text you send it)" or "(X)" after its spelled
 * out name. A bare mention does not count. A reveal page is not asked, and a Done page opens with its idea, so their own text can define too.
 */
export function definedIn(s: Screen): string[] {
  const out = new Set<string>(s.box.flatMap(k => termsIn(k.name)));
  const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
  // After Run it the player is told what happened, not asked: a reveal may define a term in its own words as it first uses it.
  const text = s.id.endsWith(' reveal') || s.id.endsWith(' done') ? `${s.teach} ${s.use}` : s.teach;
  for (const t of termsIn(text)) {
    const e = esc(t), tail = '(?:s|es)?';
    const gloss = '(?:the|a|an|what|when|where|which|how|one|your|its) ';
    if (new RegExp(`(?<![\\w-])${e}${tail}(?: is | are | means | stands for |: |, ${gloss}| \\(${gloss})|(?:called|known as|short for) (?:its |the |a )?${e}\\b|\\(${e}\\)|(?:^|[.!?] )(?:A|An) ${e}\\b`, 'i').test(text)) out.add(t);
  }
  return [...out];
}

/**
 * Each term a screen uses that no earlier screen defined and this screen does not define. A glossary term only named in
 * a brief is a leak: the player met it without a definition. An incident's box defines for that incident only: which
 * variant a player meets is chosen at review time, so later screens cannot rely on it.
 */
export function leaks(course: Course): string[] {
  const taught = tourTaught();
  const out: string[] = [];
  for (const s of playOrder(course)) {
    const here = s.local ? new Set(taught) : taught;
    definedIn(s).forEach(t => here.add(stem(t)));
    for (const t of termsIn(s.use)) if (!here.has(stem(t))) { out.push(`${s.id}: ${t}`); here.add(stem(t)); }
  }
  return out;
}

export const words = (s: string) => s.split(/\s+/).filter(w => /\w/.test(w)).length;
