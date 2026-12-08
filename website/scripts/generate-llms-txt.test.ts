// @vitest-environment node

import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { CONTENT_DIRECTORY } from './common/documentationMarkdown';
import { renderLlmsTxt } from './generate-llms-txt';

it('uses documentation page titles for sitemap links', () => {
  const pages = [
    ['overview/get-started', 'Первые шаги'],
    ['overview/ssr', 'Серверный рендеринг'],
    ['components/use-adaptivity-with-js-media-queries', 'useAdaptivityWithJSMediaQueries'],
    ['components/fixed-layout', 'FixedLayout'],
  ];
  const sitemap = renderLlmsTxt(
    CONTENT_DIRECTORY,
    pages.map(([route]) => resolve(CONTENT_DIRECTORY, `${route}.mdx`)),
    (relativePath) => `/${relativePath.replace(/\.mdx$/, '/')}`,
    'sitemap',
  );

  for (const [route, title] of pages) {
    expect(sitemap).toContain(`[${title}](/${route}/)`);
  }
});
