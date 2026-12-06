import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// base './' so the built game works from any folder, including an artifact host.
export default defineConfig({
  base: './',
  plugins: [react()],
  test: { environment: 'node', include: ['src/**/*.test.ts'] }
});
