import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: '.',
  resolve: {
    alias: {
      '@core': path.resolve(import.meta.dirname, 'core'),
      '@systems': path.resolve(import.meta.dirname, 'systems'),
    },
  },
  test: {
    environment: 'node',
    setupFiles: ['scripts/vitest.setup.ts'],
    include: ['scripts/**/*.test.ts', 'core/**/*.test.{ts,tsx}', 'systems/**/*.test.{ts,tsx}'],
    exclude: ['**/node_modules/**', 'scripts/fixtures/**', 'dist/**'],
  },
});
