// Builds every game that exists under games/, then the hub (landing page, sign in, dashboard) into the dist root.
import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
const run = (cmd) => execSync(cmd, { stdio: 'inherit' });
for (const g of ['pde', 'adp', 'pmle']) if (existsSync(`games/${g}/index.html`)) run(`npm run build:${g}`);
run('npm run build:hub');
