import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config';

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      projects: [
        {
          extends: true,
          test: {
            name: 'node',
            environment: 'node',
            include: ['tests/**/*.test.ts'],
            exclude: ['tests/**/*.vue.test.ts'],
            setupFiles: ['./tests/setup/ag-grid.ts'],
          },
        },
        {
          extends: true,
          test: {
            name: 'vue',
            environment: 'jsdom',
            include: ['tests/**/*.vue.test.ts'],
            setupFiles: ['./tests/setup/ag-grid.ts'],
          },
        },
      ],
    },
  }),
);
