// Fails when a shared file on this branch differs from main.
// main is the single source of truth for everything outside games/<id>.
// Change shared files on main first, then bring them into each build branch.
import { execSync } from 'node:child_process';

const SYNCED = ['shared', 'hub', '.github', '.claude', 'docs', 'scripts', 'firebase', 'design',
  'vite.config.ts', 'package.json', 'package-lock.json', 'tsconfig.json', 'README.md', 'LICENSE', 'CLAUDE.md'];
if (process.argv.includes('--list')) { console.log(SYNCED.join('\n')); process.exit(0); }

const sh = (c) => execSync(c, { encoding: 'utf8' }).trim();
const tree = (ref) => SYNCED.map((p) => `${p} ${sh(`git rev-parse ${ref}:${p} 2>/dev/null || echo missing`)}`);

sh('git fetch -q origin main');
const ours = tree('HEAD');
const main = tree('origin/main');
const drift = ours.filter((line, i) => line !== main[i]).map((l) => l.split(' ')[0]);
if (drift.length) {
  console.error(`These shared paths differ from main: ${drift.join(', ')}`);
  console.error('Change them on main first, then run: git checkout origin/main -- <paths>');
  process.exit(1);
}
console.log('Shared files match main.');
