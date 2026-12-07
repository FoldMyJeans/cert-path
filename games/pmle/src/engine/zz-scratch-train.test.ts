import { it } from 'vitest';
import { train } from '../content/train';
import { termsTrain } from '../content/terms-train';
import { orderFor } from './launch';
import type { Choice } from './types';

it('report', () => {
  const ideas = train.levels.map(l => l.idea);
  const spots = ideas.map(i => orderFor(i.attempt.key ?? i.id, i.attempt.options).findIndex(o => o.id === i.attempt.correct));
  console.log('attempt slots', spots.join(','));
  const items = train.levels.flatMap(l => [{ id: l.id + '/a', options: l.idea.attempt.options as Choice[], correct: l.idea.attempt.correct }, ...l.idea.incidents.map(v => ({ id: v.id, options: v.options as Choice[], correct: v.correct }))]);
  const len = (o: Choice) => o.label.length;
  const longest = items.filter(q => { const c = len(q.options.find(o => o.id === q.correct)!); return q.options.every(o => o.id === q.correct || len(o) < c); });
  const shortest = items.filter(q => { const c = len(q.options.find(o => o.id === q.correct)!); return q.options.every(o => o.id === q.correct || len(o) > c); });
  const far = items.filter(q => { const c = len(q.options.find(o => o.id === q.correct)!); return c - Math.max(...q.options.filter(o => o.id !== q.correct).map(len)) > 20; });
  console.log('items', items.length, 'longest', longest.length, (longest.length / items.length).toFixed(2), 'shortest', shortest.length, (shortest.length / items.length).toFixed(2));
  console.log('far', far.map(q => q.id).join(' '));
  console.log('longest ids', longest.map(q => q.id).join(' '));
  const stop = new Set('a an the of to on in for and or with its it is are be by from as at that this each every one no not new your their own'.split(' '));
  const words = (s: string) => new Set((s.toLowerCase().match(/[a-z0-9_]+/g) ?? []).filter(w => w.length > 2 && !stop.has(w)));
  const qs = train.levels.flatMap(l => [
    { id: l.id, text: `${l.idea.attempt.setup} ${l.idea.attempt.ask}`, idea: l.idea.idea, options: l.idea.attempt.options as Choice[], correct: l.idea.attempt.correct },
    ...l.idea.incidents.map(v => ({ id: v.id, text: `${v.report} ${v.ask}`, idea: l.idea.idea, options: v.options as Choice[], correct: v.correct })),
  ]);
  const bot = (ref: (q: typeof qs[number]) => string) => { const hits = qs.filter(q => { const r = words(ref(q)); const sc = q.options.map(o => [...words(o.label)].filter(w => r.has(w)).length); const top = q.options.filter((_, i) => sc[i] === Math.max(...sc)); return top.length === 1 && top[0].id === q.correct; }); return [hits.length / qs.length, hits.map(h => h.id)] as const; };
  const chance = qs.reduce((s, q) => s + 1 / q.options.length, 0) / qs.length;
  console.log('chance', chance.toFixed(3), 'text bot', bot(q => q.text)[0].toFixed(3), bot(q => q.text)[1].join(' '));
  console.log('idea bot', bot(q => q.idea)[0].toFixed(3), bot(q => q.idea)[1].join(' '));
  // brief terms (my terms only)
  const keys = Object.keys(termsTrain).sort((a, b) => b.length - a.length);
  const esc = (k: string) => k.replace(/[.*+?^${}()|[\]\/]/g, '\$&');
  const re = new RegExp(`(?<![\w-])(${keys.map(esc).join('|')})(?![\w-])`, 'gi');
  const seen = new Set<string>();
  for (const l of train.levels) {
    const brief = [l.hook, l.idea.attempt.setup, l.idea.attempt.ask].join(' ');
    const a = l.idea.attempt;
    const clue = l.idea.clue.scenario.replace(/\[\[(\w+)\]\]/g, (_, id) => l.idea.clue.phrases.find(p => p.id === id)?.text ?? '');
    const all = [l.hook, a.setup, a.ask, ...a.options.map(o => `${o.label}. ${o.consequence}`), a.why, clue].join(' ');
    const found = [...new Set([...brief.matchAll(re)].map(m => m[1].toLowerCase()))].filter(t => !seen.has(t));
    console.log(l.id, 'brief new terms:', found.join(', '));
    [...all.matchAll(re)].forEach(m => seen.add(m[1].toLowerCase()));
  }
});
