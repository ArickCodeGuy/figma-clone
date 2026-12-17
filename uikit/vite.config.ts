/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';

// https://vite.dev/config/
import path, { resolve } from 'node:path';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  server: {
    port: 3100,
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  plugins: [
    dts({ rollupTypes: true, tsconfigPath: './tsconfig.app.json' }),
    react(),
  ],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      fileName: 'index',
      // ESM only: `package.json` points at `dist/index.js`, nothing used the UMD build
      formats: ['es'],
    },
    rollupOptions: {
      // Font Awesome stays a dependency: its CSS and font are bundled by the app.
      // In a library build Vite would inline the font into `index.css` as base64
      // `react/jsx-runtime` too: without it both its production and development builds were
      // copied into `dist/index.js`
      external: [
        /^react($|\/)/,
        /^react-dom($|\/)/,
        /^@fortawesome\/fontawesome-free\//,
      ],
      output: {
        dir: 'dist',
      },
    },
  },
  test: {
    projects: [
      {
        extends: true,
        plugins: [
          // The plugin will run tests for the stories defined in your Storybook config
          // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
          storybookTest({
            configDir: path.join(__dirname, '.storybook'),
          }),
        ],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: 'playwright',
            instances: [
              {
                browser: 'chromium',
              },
            ],
          },
          setupFiles: ['.storybook/vitest.setup.ts'],
        },
      },
    ],
  },
});
