// Type check shared code, the hub and only the game(s) this branch owns (scripts/own-game.mjs).
// tsconfig.json still covers every games/<id> for editors; this narrows it for checks and builds.
import { execSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { ownGames } from './own-game.mjs';

const dir = 'node_modules/.cache/tycho';
mkdirSync(dir, { recursive: true });
const include = [...ownGames().map((g) => `../../../games/${g}/src`), '../../../shared', '../../../hub/src'];
writeFileSync(`${dir}/tsconfig.own.json`, JSON.stringify({ extends: '../../../tsconfig.json', include }, null, 2));
console.log(`Type check: ${include.map((p) => p.replace('../../../', '')).join(', ')}`);
execSync(`npx tsc -p ${dir}/tsconfig.own.json --noEmit`, { stdio: 'inherit' });
