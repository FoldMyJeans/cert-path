// Builds the landing page and every game that exists under games/.
import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
const run = (cmd) => execSync(cmd, { stdio: 'inherit' });
run('npm run build:site');
for (const g of ['pde', 'adp', 'pmle']) if (existsSync(`games/${g}/index.html`)) run(`npm run build:${g}`);
