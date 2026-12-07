import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// Separate games live in games/<id>. The Vite mode picks which one to serve or build:
//   npm run dev:pde  / build:pde   ->  games/pde,  built to dist/pde
//   npm run dev:adp  / build:adp   ->  games/adp,  built to dist/adp
//   npm run dev:pmle / build:pmle  ->  games/pmle, built to dist/pmle
// The landing page (site/) is copied to the dist root by scripts/build-site.mjs.
export default defineConfig(({ mode }) => {
const GAMES = ['pde', 'adp', 'pmle'];
const game = GAMES.includes(mode) ? mode : 'pde';
return {
  root: resolve(__dirname, 'games', game),
  // base './' so each built game works from any folder, including an artifact host.
  base: './',
  publicDir: resolve(__dirname, 'games', game, 'public'),
  plugins: [react()],
  build: {
    outDir: resolve(__dirname, 'dist', game),
    emptyOutDir: true,
    // Fixed file names, so a republish to the artifact host replaces files instead of piling up hashed copies.
    rollupOptions: { output: { entryFileNames: 'assets/game.js', chunkFileNames: 'assets/[name].js', assetFileNames: 'assets/[name][extname]' } }
  },
  test: { root: __dirname, environment: 'node', include: ['games/*/src/**/*.test.ts', 'shared/**/*.test.ts'] }
};
});
