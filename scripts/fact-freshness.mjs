// Lists fact rows by age for the game(s) this branch owns, so the 180 day warning is seen, not buried in a test log.
// Writes Markdown to $GITHUB_STEP_SUMMARY when it is set (the deploy job summary), otherwise to stdout. Never fails:
// the coverage test is what fails a row past 365 days. Rows are read from games/<id>/src/content/*.ts: a row is an
// object from `id: '...'` up to the next id that has a `source:`, on one line or across several.
// Rows whose check date cannot be read are counted, listed, and reported on stderr and in the summary.
import { appendFileSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import { ownGames } from './own-game.mjs';

const DAY = 86400000;
const now = Date.now();
const ID = /[{,]\s*id: '([^']+)'/g;
// The check date is written inline (checked: '2026-12-06'), as a file constant (const D = '2026-12-06'; ... checked: D),
// or as the shorthand property `checked`, backed by const checked = '2026-12-06' (ADP).
const CHECKED = /[,{]\s*checked\s*(?::\s*(?:'(\d{4}-\d{2}-\d{2})'|([A-Za-z_]\w*)))?\s*[,}]/;
const CONST = /^(?:export )?const ([A-Za-z_]\w*) = '(\d{4}-\d{2}-\d{2})'/gm;
const out = [];
const unresolved = [];
for (const g of ownGames()) {
  const dir = `games/${g}/src/content`;
  if (!existsSync(dir)) continue;
  const rows = [];
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.ts') && !n.endsWith('.test.ts'))) {
    const text = readFileSync(`${dir}/${f}`, 'utf8');
    const dates = Object.fromEntries([...text.matchAll(CONST)].map((m) => [m[1], m[2]]));
    const ids = [...text.matchAll(ID)];
    ids.forEach((m, i) => {
      const body = text.slice(m.index, ids[i + 1]?.index ?? text.length);
      if (!/\bsource:/.test(body)) return;
      const c = body.match(CHECKED);
      const checked = c && (c[1] ?? dates[c[2] ?? 'checked']);
      if (checked) rows.push({ id: m[1], checked, file: f, age: Math.floor((now - Date.parse(checked)) / DAY) });
      else unresolved.push(`${g}/${f}: ${m[1]}`);
    });
  }
  if (!rows.length) continue;
  const over = rows.filter((r) => r.age > 180).sort((a, b) => b.age - a.age);
  const soon = rows.filter((r) => r.age > 150 && r.age <= 180).sort((a, b) => b.age - a.age);
  const oldest = rows.reduce((a, b) => (a.age > b.age ? a : b));
  out.push(`### Fact freshness: ${g}`, '',
    `${rows.length} rows. Oldest check: ${oldest.checked} (${oldest.age} days). Over 180 days: ${over.length}. Turning 180 within 30 days: ${soon.length}.`, '');
  const list = (title, rs) => { if (rs.length) out.push(`**${title}**`, '', ...rs.map((r) => `- ${r.id} (${r.file}), checked ${r.checked}, ${r.age} days`), ''); };
  list('Over 180 days, re-check now (the build fails past 365):', over);
  list('Turning 180 within 30 days:', soon);
}
if (!out.length) out.push('Fact freshness: no fact rows for this branch.', '');
const loud = unresolved.length
  ? `**WARNING: ${unresolved.length} fact row(s) with a source but no readable check date. Their age is NOT checked above. Look by hand, or fix scripts/fact-freshness.mjs:**`
  : 'Rows with no readable check date: 0.';
out.push(loud, '', ...unresolved.map((u) => `- ${u}`), '');
const text = out.join('\n');
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
console.log(text);
console.error(unresolved.length ? `fact-freshness: WARNING, ${unresolved.length} row(s) unreadable, see the list above.` : 'fact-freshness: 0 rows unreadable.');
