import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// Separate games live in games/<id>. The Vite mode picks which one to serve or build:
//   npm run dev:pde  / build:pde   ->  games/pde,  built to dist/pde
//   npm run dev:adp  / build:adp   ->  games/adp,  built to dist/adp
//   npm run dev:pmle / build:pmle  ->  games/pmle, built to dist/pmle
//   npm run dev:hub  / build:hub   ->  hub/, the landing page, sign in and player dashboard, built to the dist root
export default defineConfig(({ mode }) => {
const GAMES = ['pde', 'adp', 'pmle'];
const hub = mode === 'hub';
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
    // Fixed file names, so a republish to the artifact host replaces files instead of piling up hashed copies.
    rollupOptions: { output: { entryFileNames: hub ? 'assets/hub.js' : 'assets/game.js', chunkFileNames: 'assets/[name].js', assetFileNames: 'assets/[name][extname]' } }
  },
  test: { root: __dirname, environment: 'node', include: ['games/*/src/**/*.test.ts', 'shared/**/*.test.{ts,tsx}', 'hub/src/**/*.test.ts'] }
};
});
