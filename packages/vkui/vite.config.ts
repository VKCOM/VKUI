import path from 'node:path';
import postcssGlobalData from '@csstools/postcss-global-data';
import layoutClasses from '@project-tools/postcss-layout-classes';
import marginTrim from '@project-tools/postcss-margin-trim';
import restructureVariable from '@project-tools/postcss-restructure-variable';
import autoprefixer from 'autoprefixer';
import postcssCustomMedia from 'postcss-custom-media';
import cssImport from 'postcss-import';
import type { InlineConfig } from 'vite';
import tsconfig from './tsconfig.test.json' with { type: 'json' };

const rootDirectory = path.join(import.meta.dirname, '../..');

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
    postcss: {
      plugins: [
        // Обработка css импортов
        cssImport(),

        restructureVariable(
          [
            './node_modules/@vkontakte/vkui-tokens/themes/legoAndroid/cssVars/declarations/onlyVariables.css',
            './node_modules/@vkontakte/vkui-tokens/themes/legoAndroid/cssVars/declarations/onlyVariablesLocal.css',
            './node_modules/@vkontakte/vkui-tokens/themes/legoAndroidDark/cssVars/declarations/onlyVariablesLocal.css',
            './node_modules/@vkontakte/vkui-tokens/themes/legoIOS/cssVars/declarations/onlyVariablesLocal.css',
            './node_modules/@vkontakte/vkui-tokens/themes/legoIOSDark/cssVars/declarations/onlyVariablesLocal.css',
            './node_modules/@vkontakte/vkui-tokens/themes/legoWeb/cssVars/declarations/onlyVariablesLocal.css',
            './node_modules/@vkontakte/vkui-tokens/themes/legoWebDark/cssVars/declarations/onlyVariablesLocal.css',
          ].map((pathSegment) => path.join(rootDirectory, pathSegment)),
        ),

        // Сбор данных для работы некоторых postcss плагинов
        postcssGlobalData({
          files: [
            './node_modules/@vkontakte/vkui-tokens/themes/legoAndroid/cssVars/declarations/onlyVariables.css',
            'packages/vkui/src/styles/dynamicTokens.css',
            'packages/vkui/src/styles/constants.css',
            'packages/vkui/src/styles/customMedias.generated.css',
          ].map((pathSegment) => path.join(rootDirectory, pathSegment)),
        }),

        layoutClasses(),
        marginTrim(),

        // Автопрефиксер
        autoprefixer(),

        // Обработка CustomMedia
        postcssCustomMedia(),
      ],
    },
  },
} satisfies InlineConfig;
