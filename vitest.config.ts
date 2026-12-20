import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Tests use a lean pipeline: no PWA plugin and no React Compiler pass.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: { modules: { classNameStrategy: 'non-scoped' } },
    restoreMocks: true,
  },
});
