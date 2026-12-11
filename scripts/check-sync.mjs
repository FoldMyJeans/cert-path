// Fails when a shared file on this branch differs from main.
// main is the single source of truth for everything outside games/<id>.
// Change shared files on main first, then bring them into each build branch.
// No shell redirects: on Windows execSync runs cmd, which has no /dev/null, and that once made every path read
// "missing" on both sides, a false green. Errors are caught in code instead.
import { execSync } from 'node:child_process';

const SYNCED = ['shared', 'hub', '.github', '.claude', 'docs', 'scripts', 'firebase', 'design',
  'vite.config.ts', 'package.json', 'package-lock.json', 'tsconfig.json', 'README.md', 'LICENSE', 'CLAUDE.md'];
if (process.argv.includes('--list')) { console.log(SYNCED.join('\n')); process.exit(0); }

const quiet = { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] };
const fail = (msg) => { console.error(`check-sync: ${msg}`); process.exit(1); };
const rev = (spec) => { try { return execSync(`git rev-parse --verify --quiet ${spec}`, quiet).trim() || 'missing'; } catch { return 'missing'; } };

try { execSync('git fetch -q origin main', { stdio: ['ignore', 'ignore', 'inherit'] }); }
catch { fail('could not fetch origin main. Check the network and the remote, then run again.'); }
if (rev('origin/main') === 'missing') fail('origin/main does not resolve, so nothing can be compared.');
if (rev('HEAD') === 'missing') fail('HEAD does not resolve.');

const tree = (ref) => SYNCED.map((p) => rev(`${ref}:${p}`));
const ours = tree('HEAD');
const main = tree('origin/main');
if (main.every((h) => h === 'missing')) fail('every shared path reads as missing on origin/main, so the lookup is broken.');
if (ours.every((h) => h === 'missing')) fail('every shared path reads as missing on HEAD, so the lookup is broken.');
const drift = SYNCED.filter((_, i) => ours[i] !== main[i]);
if (drift.length) {
  console.error(`These shared paths differ from main: ${drift.join(', ')}`);
  console.error('Change them on main first, then run: git checkout origin/main -- <paths>');
  process.exit(1);
}
console.log(`Shared files match main (${SYNCED.length} paths).`);
