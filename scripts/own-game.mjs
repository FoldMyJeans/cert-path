// Which game this branch owns. Tests, type check and build cover only that game plus shared code,
// so a stale games/<id> copy on a branch that does not own it can never break or block it.
// Order: TYCHO_GAME (an id, a comma list, "none" or "all"), then the branch mapping below, read from
// the PR target, the pushed branch, the checked out branch, then its upstream. An unknown branch gets every game present.
// `node scripts/own-game.mjs` prints the ids, one per line.
import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const GAMES = ['pde', 'adp', 'pmle'];
export const OWNER = { main: [], 'build/playable-unit': ['pde'], 'build/adp': ['adp'], 'build/pmle': ['pmle'] };

const git = (args) => {
  try { return execSync(`git ${args}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; }
};
const present = () => GAMES.filter((g) => existsSync(`games/${g}/index.html`));

export function ownGames() {
  const env = process.env.TYCHO_GAME;
  if (env) return env === 'all' ? present() : env === 'none' ? [] : env.split(',').map((s) => s.trim());
  const branches = [process.env.GITHUB_BASE_REF, process.env.GITHUB_REF_NAME, git('rev-parse --abbrev-ref HEAD'),
    git('rev-parse --abbrev-ref --symbolic-full-name @{u}').replace(/^origin\//, '')];
  for (const b of branches) if (b && Object.hasOwn(OWNER, b)) return OWNER[b];
  return present();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log(ownGames().join('\n'));
