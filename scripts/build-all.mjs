// Builds the game(s) this branch owns (scripts/own-game.mjs), then the hub (landing page, sign in, dashboard) into the dist root.
// A games/<id> copy on a branch that does not own it is never built.
import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { ownGames } from './own-game.mjs';
const run = (cmd) => execSync(cmd, { stdio: 'inherit' });
for (const g of ownGames()) if (existsSync(`games/${g}/index.html`)) run(`npm run build:${g}`);
run('npm run build:hub');
