import path from 'node:path';
import postcssGlobalData from '@csstools/postcss-global-data';
import marginTrim from '@project-tools/postcss-margin-trim';
import restructureVariable from '@project-tools/postcss-restructure-variable';
import autoprefixer from 'autoprefixer';
import type { AcceptedPlugin } from 'postcss';
import postcssCustomMedia from 'postcss-custom-media';
import cssImport from 'postcss-import';

const rootDirectory = path.join(import.meta.dirname, '../../..');

// eslint-disable-next-line import/no-default-export -- требуется для PostCSS
export default {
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

    marginTrim(),

    // Автопрефиксер
    autoprefixer(),

    // Обработка CustomMedia
    postcssCustomMedia(),
  ] satisfies AcceptedPlugin[],
};
