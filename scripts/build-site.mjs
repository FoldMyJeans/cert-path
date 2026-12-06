// Copies the landing page (site/) to the dist root, next to dist/pde and dist/adp.
import { cpSync, mkdirSync } from 'node:fs';
mkdirSync('dist', { recursive: true });
cpSync('site', 'dist', { recursive: true });
cpSync('games/pde/public/favicon.svg', 'dist/favicon.svg');
console.log('site copied to dist/');
