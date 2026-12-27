import { createRequire } from 'node:module';
import * as path from 'node:path';
import { transformerNotationDiff } from '@shikijs/transformers';
import browserslistGrammar from 'browserslist-vscode/syntaxes/browserslist.tmLanguage.json' with {
  type: 'json',
};
import { bundledLanguages, createHighlighter } from 'shiki';
import { transformer as codeImportTransformer } from './remark-plugins/remarkCodeImport.mts';
import { transformer as headingTransformer } from './remark-plugins/remarkHeading.mjs';
import { transformer as playgroundTransformer } from './remark-plugins/remarkPlayground.mjs';
import { transformer as slugifyTransformer } from './remark-plugins/remarkSlugify.mjs';
import { codeLanguageClass } from './remark-plugins/shikiCodeLanguageClass.mjs';

const require = createRequire(import.meta.url);
const nextraLoader = require(
  path.join(path.dirname(require.resolve('nextra/package.json')), 'loader.cjs'),
);

const mdxOptions = {
  remarkPlugins: [
    [codeImportTransformer, { rootDir: path.resolve(import.meta.dirname, '..') }],
    playgroundTransformer,
    headingTransformer,
    slugifyTransformer,
  ],
  rehypePrettyCodeOptions: {
    transformers: [
      transformerNotationDiff(),
      codeLanguageClass,
      {
        name: 'code-wrap',
        pre(node) {
          if (this.options.meta?.__raw?.split(/\s+/).includes('wrap')) {
            node.properties['data-wrap'] = '';
          }
        },
      },
    ],
    getHighlighter(opts) {
      const langs = Object.keys(bundledLanguages).filter((l) => l !== 'mermaid');

      langs.push(browserslistGrammar);

      return createHighlighter({
        ...opts,
        langs,
      });
    },
  },
};

// Turbopack принимает только сериализуемые параметры. Подключаем плагины внутри загрузчика.
export default function loader(source) {
  const options = this.getOptions();
  return nextraLoader.call(
    {
      ...this,
      getOptions: () => ({ ...options, mdxOptions: { ...options.mdxOptions, ...mdxOptions } }),
    },
    source,
  );
}
