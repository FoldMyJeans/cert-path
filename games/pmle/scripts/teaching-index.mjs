// Regenerates games/pmle/docs/teaching-index.md. Run from the repo root: node games/pmle/scripts/teaching-index.mjs
import { execSync } from 'node:child_process';

execSync('npx vitest run games/pmle/src/engine/teachingindex.test.ts', { stdio: 'inherit', env: { ...process.env, TEACHING_INDEX: '1' } });
