import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: '.',
  test: {
    environment: 'node',
    include: ['scripts/**/*.test.ts', 'core/**/*.test.{ts,tsx}'],
    exclude: ['**/node_modules/**', 'scripts/fixtures/**', 'dist/**'],
  },
});
