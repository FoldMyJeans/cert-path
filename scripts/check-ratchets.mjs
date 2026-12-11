// Fails when a pull request raises a lower only limit. Each game keeps its ceilings in games/<id>/ratchets.json and its
// tests read them from there. For every such file at HEAD, every number is compared with the same file on the base
// branch: a number that went up, or a key that was removed, fails. A base with no file yet passes.
// Base: --base <ref>, else origin/$GITHUB_BASE_REF (set on pull requests). Only the owner's raise-limit label lets a
// limit go up or a key go: the workflow then passes --allow-raise, and the changes are still printed.
// No shell: git runs through execFileSync, so nothing here depends on cmd or sh quoting.
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const at = args.indexOf('--base');
const base = at >= 0 ? args[at + 1] : process.env.GITHUB_BASE_REF ? `origin/${process.env.GITHUB_BASE_REF}` : '';
const allowRaise = args.includes('--allow-raise');
const fail = (msg) => { console.error(`check-ratchets: ${msg}`); process.exit(1); };
if (!base) fail('no base branch. Pass --base <ref>, or run on a pull request (GITHUB_BASE_REF).');

const git = (...a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const show = (ref, path) => { try { return git('show', `${ref}:${path}`); } catch { return null; } };
try { git('rev-parse', '--verify', '--quiet', `${base}^{commit}`); } catch { fail(`base ${base} does not resolve. Fetch it first.`); }

const files = git('ls-tree', '-r', '--name-only', 'HEAD', '--', 'games').split('\n').filter((p) => /^games\/[^/]+\/ratchets\.json$/.test(p));
const flat = (o, pre = '') => Object.entries(o).flatMap(([k, v]) =>
  v && typeof v === 'object' && !Array.isArray(v) ? flat(v, `${pre}${k}.`) : [[`${pre}${k}`, v]]);
const parse = (text, where) => { try { return Object.fromEntries(flat(JSON.parse(text))); } catch (e) { return fail(`${where} is not valid JSON: ${e.message}`); } };

const problems = [];
const raised = [];
for (const f of files) {
  const now = parse(show('HEAD', f), `${f} at HEAD`);
  const was = show(base, f);
  if (was === null) { console.log(`${f}: new (no file on ${base}), nothing to compare.`); continue; }
  const before = parse(was, `${f} on ${base}`);
  for (const [k, v] of Object.entries(before)) {
    if (!(k in now)) raised.push(`${f}: ${k} was removed (was ${JSON.stringify(v)})`);
    else if (typeof v === 'number' && typeof now[k] !== 'number') raised.push(`${f}: ${k} is no longer a number (was ${v}, now ${JSON.stringify(now[k])})`);
    else if (typeof v === 'number' && now[k] > v) raised.push(`${f}: ${k} went up from ${v} to ${now[k]}`);
  }
  const lowered = Object.entries(before).filter(([k, v]) => typeof v === 'number' && typeof now[k] === 'number' && now[k] < v).length;
  console.log(`${f}: compared with ${base}, ${lowered} lowered, ${raised.filter((r) => r.startsWith(`${f}:`)).length} raised or removed.`);
}
if (!files.length) console.log('check-ratchets: no games/*/ratchets.json at HEAD.');
if (raised.length && allowRaise) console.log(`Allowed by the owner's raise-limit label:\n${raised.map((r) => `- ${r}`).join('\n')}`);
else problems.push(...raised);
if (problems.length) {
  console.error(`Lower only limits went up or were removed:\n${problems.map((p) => `- ${p}`).join('\n')}`);
  console.error('Lower the content instead. Only the owner can allow a raise, with the raise-limit label (docs/process.md).');
  process.exit(1);
}
