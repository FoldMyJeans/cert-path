import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// base './' so the built game works from any folder, including an artifact host.
export default defineConfig({
  base: './',
  plugins: [react()],
  // Fixed file names, so a republish to the artifact host replaces files instead of piling up hashed copies.
  build: { rollupOptions: { output: { entryFileNames: 'assets/game.js', assetFileNames: 'assets/[name][extname]' } } },
  test: { environment: 'node', include: ['src/**/*.test.ts'] }
});
