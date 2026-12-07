import { it } from 'vitest';
import { monitor } from '../content/monitor';
it('lens', () => {
  for (const i of monitor.levels.map(l => l.idea)) for (const q of [{ id: i.id, ...i.attempt }, ...i.incidents]) {
    console.log(`## ${q.id}`);
    for (const o of q.options) console.log(`${o.id === q.correct ? '*' : ' '} ${String(o.label.length).padStart(3)} ${o.label}`);
  }
});
