import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { ownGames } from './scripts/own-game.mjs';

// Separate games live in games/<id>. The Vite mode picks which one to serve or build:
//   npm run dev:pde  / build:pde   ->  games/pde,  built to dist/pde
//   npm run dev:adp  / build:adp   ->  games/adp,  built to dist/adp
//   npm run dev:pmle / build:pmle  ->  games/pmle, built to dist/pmle
//   npm run dev:hub  / build:hub   ->  hub/, the landing page, sign in and player dashboard, built to the dist root
export default defineConfig(({ mode }) => {
const GAMES = ['pde', 'adp', 'pmle'];
const hub = mode === 'hub';
const fixedNames = process.env.TYCHO_FIXED_NAMES === '1';
const game = GAMES.includes(mode) ? mode : 'pde';
const root = hub ? resolve(__dirname, 'hub') : resolve(__dirname, 'games', game);
return {
  root,
  // base './' so each build works from any folder, including an artifact host.
  base: './',
  publicDir: resolve(root, 'public'),
  plugins: [react()],
  build: {
    outDir: hub ? resolve(__dirname, 'dist') : resolve(__dirname, 'dist', game),
    // The hub shares the dist root with the game folders, so it must never empty it.
    emptyOutDir: !hub,
    // Hashed file names by default, so a browser never keeps running an old game after a deploy:
    // each build's index.html points at new file names. The Pages deploy replaces whole folders,
    // so old hashed copies do not pile up there. Set TYCHO_FIXED_NAMES=1 for a republish to the
    // artifact host, where fixed names replace files instead of adding hashed copies.
    rollupOptions: { output: fixedNames
      ? { entryFileNames: hub ? 'assets/hub.js' : 'assets/game.js', chunkFileNames: 'assets/[name].js', assetFileNames: 'assets/[name][extname]' }
      : { entryFileNames: hub ? 'assets/hub-[hash].js' : 'assets/game-[hash].js', chunkFileNames: 'assets/[name]-[hash].js', assetFileNames: 'assets/[name]-[hash][extname]' } }
  },
  // Tests cover shared code, the hub and only the game(s) this branch owns (scripts/own-game.mjs, TYCHO_GAME to override).
  test: { root: __dirname, environment: 'node', include: [...ownGames().map((g) => `games/${g}/src/**/*.test.ts`), 'shared/**/*.test.{ts,tsx}', 'hub/src/**/*.test.ts'] }
};
});
