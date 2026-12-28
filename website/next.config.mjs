import { fileURLToPath } from 'node:url';
import nextra from 'nextra';

const basePath =
  process.env.NODE_ENV === 'production' ? process.env.NEXT_PUBLIC_VKUI_DOCS_BASE_PATH : undefined;
const distDir = process.env.NEXT_PUBLIC_VKUI_DOCS_DIST_DIR || 'out';

const withNextra = nextra({
  defaultShowCopyCode: true,
  staticImage: false,
});

const config = withNextra({
  trailingSlash: true,
  transpilePackages: ['@vkontakte/vkui-docs-theme', '@vkontakte/vkui'],
  reactCompiler: true,
  experimental: {
    turbopackRustReactCompiler: true,
    optimizePackageImports: ['@vkontakte/icons', '@vkontakte/vkui'],
  },
  turbopack: {
    resolveAlias: {
      // MDXRemote на сервере должен использовать компоненты сайта без React Context.
      'next-mdx-import-source-file': './mdx-components.ts',
      '@vkontakte/vkui': '@vkontakte/vkui/dist/cssm',
    },
  },
  basePath,
  output: 'export',
  images: { unoptimized: true },
  distDir,
});

// Nextra задаёт отдельные правила для страниц и импортируемых MDX-файлов.
for (const rule of Object.values(config.turbopack.rules)) {
  for (const item of rule.loaders) {
    if (item.options.mdxOptions) {
      item.loader = fileURLToPath(new URL('./mdx-loader.mjs', import.meta.url));
    }
  }
}

export default config;
