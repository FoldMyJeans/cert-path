// Lists fact rows by age for the game(s) this branch owns, so the 180 day warning is seen, not buried in a test log.
// Writes Markdown to $GITHUB_STEP_SUMMARY when it is set (the deploy job summary), otherwise to stdout. Never fails:
// the coverage test is what fails a row past 365 days. Rows are read from games/<id>/src/content/*.ts, one row per line.
import { appendFileSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import { ownGames } from './own-game.mjs';

const DAY = 86400000;
const now = Date.now();
// A check date is written inline ('2026-12-06') or as a file constant (const D = '2026-12-06'; ... checked: D).
const ROW = /id: '([^']+)'.*checked: (?:'(\d{4}-\d{2}-\d{2})'|([A-Za-z_]\w*))/;
const CONST = /^const ([A-Za-z_]\w*) = '(\d{4}-\d{2}-\d{2})'/;
const out = [];
const unresolved = [];
for (const g of ownGames()) {
  const dir = `games/${g}/src/content`;
  if (!existsSync(dir)) continue;
  const rows = [];
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.ts') && !n.endsWith('.test.ts'))) {
    const lines = readFileSync(`${dir}/${f}`, 'utf8').split('\n');
    const dates = Object.fromEntries(lines.map((l) => l.match(CONST)).filter(Boolean).map((m) => [m[1], m[2]]));
    for (const line of lines) {
      const m = line.match(ROW);
      const checked = m && (m[2] ?? dates[m[3]]);
      if (m && !checked) unresolved.push(`${g}/${f}: ${m[1]}`);
      if (checked) rows.push({ id: m[1], checked, file: f, age: Math.floor((now - Date.parse(checked)) / DAY) });
    }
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
if (unresolved.length) out.push('**Check date not read, look by hand:**', '', ...unresolved.map((u) => `- ${u}`), '');
const text = out.length ? out.join('\n') : 'Fact freshness: no fact rows for this branch.\n';
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
console.log(text);
