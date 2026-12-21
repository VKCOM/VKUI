import path from 'node:path';
import type { InlineConfig } from 'vite';
import tsconfig from './tsconfig.test.json' with { type: 'json' };

const TS_CONFIG_ALIASES = Object.entries(tsconfig.compilerOptions.paths).reduce<
  Record<string, string>
>((aliases, [name, paths]) => {
  aliases[name] = path.join(import.meta.dirname, paths[0]);
  return aliases;
}, {});

// eslint-disable-next-line import/no-default-export -- требование vitetest
export default {
  build: {
    outDir: 'playwright/.cache',
    rolldownOptions: {
      input: path.join(import.meta.dirname, 'playwright/gallery/index.html'),
      // Галерея Playwright работает в браузере и не использует React Server Components.
      checks: { moduleLevelDirective: false },
    },
    // Минификация округляет CSS-вычисления и меняет эталонные скриншоты.
    cssMinify: false,
    commonjsOptions: { include: [/node_modules/, /\.js/] },
    sourcemap: process.env.PLAYWRIGHT_COVERAGE === '1',
  },

  resolve: { alias: TS_CONFIG_ALIASES },

  css: {
    devSourcemap: process.env.PLAYWRIGHT_COVERAGE === '1',
    postcss: path.join(import.meta.dirname, 'playwright'),
  },
} satisfies InlineConfig;
