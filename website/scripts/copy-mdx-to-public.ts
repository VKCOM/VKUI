import { spawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import type { Root } from 'mdast';
import { toString as markdownText } from 'mdast-util-to-string';
import { visit } from 'unist-util-visit';
import { stringify as stringifyYaml } from 'yaml';
import { SITE_DESCRIPTION, SITE_URL } from '../lib/metadata.ts';
import { transformer as stripHeadingTags } from '../remark-plugins/remarkHeading.mjs';
import { transformer as slugifyHeadings } from '../remark-plugins/remarkSlugify.mjs';
import { collectMdxFiles } from './common/collectMdxFiles.ts';
import {
  collectWebsiteDocumentationPages,
  CONTENT_DIRECTORY,
  getWebsiteMarkdownPath,
  readDocumentationMarkdown,
} from './common/documentationMarkdown.ts';
import { loadDocgen } from './common/loadDocgen.ts';
import { stringifyMarkdown } from './common/mdxToMarkdown.ts';
import { parseFrontmatterData } from './common/parseFrontmatter.ts';
import { runIfMain } from './common/runIfMain.ts';
import { SECTION_ORDER } from './generate-llms-txt.ts';

const PUBLIC_DIRECTORY = path.resolve(import.meta.dirname, '../public');

async function renderFullDocumentationPage(
  markdown: Root,
  pageUrl: URL,
  siteUrl: URL,
  documentationRoutes: ReadonlySet<string>,
) {
  await stripHeadingTags()(markdown);
  await slugifyHeadings()(markdown);
  markdown.children = markdown.children.filter((node) => node.type !== 'yaml');
  const titleIndex = markdown.children.findIndex((node) => node.type === 'heading');
  const title = titleIndex === -1 ? [] : markdown.children.splice(titleIndex, 1);
  markdown.children.unshift(...title, {
    type: 'paragraph',
    children: [
      { type: 'link', url: pageUrl.href, children: [{ type: 'text', value: 'Источник' }] },
    ],
  });

  visit(markdown, (node) => {
    if (node.type === 'heading' && node.depth < 6) {
      node.depth++;
    }
    if (!('url' in node)) {
      return;
    }

    const isAbsolute = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(node.url);
    const needsBasePath =
      !isAbsolute && node.url.startsWith('/') && !node.url.startsWith(siteUrl.pathname);
    const url = needsBasePath
      ? URL.parse(node.url.slice(1), siteUrl)
      : URL.parse(node.url, pageUrl);
    if (!url) {
      return;
    }

    if (!isAbsolute) {
      node.url = url.href;
    } else if (
      siteUrl.pathname !== '/' &&
      url.origin === siteUrl.origin &&
      documentationRoutes.has(url.pathname.replace(/\/$/, ''))
    ) {
      url.pathname = `${siteUrl.pathname}${url.pathname.slice(1)}`;
      node.url = url.href;
    }
  });

  return stringifyMarkdown(markdown).trimEnd();
}

function getLastUpdated(sourcePaths: ReadonlySet<string>) {
  // Git treats the boundary commit of a shallow checkout as a root commit.
  return spawnSync('git', ['log', '-1', '--min-parents=1', '--format=%cs', '--', ...sourcePaths], {
    cwd: CONTENT_DIRECTORY,
    encoding: 'utf8',
  }).stdout?.trim();
}

export async function copyMdxToPublic() {
  if (!fs.existsSync(CONTENT_DIRECTORY)) {
    // eslint-disable-next-line no-console
    console.warn('⚠️ Директория content не найдена, пропускаем');
    return;
  }

  const docgen = loadDocgen();
  const sectionOrder = new Map(SECTION_ORDER.map((section, index) => [section, index]));
  const getSectionOrder = (filePath: string) => {
    const [section] = path.relative(CONTENT_DIRECTORY, filePath).split(path.sep);
    return sectionOrder.get(section) ?? sectionOrder.size;
  };
  const pages = collectWebsiteDocumentationPages()
    .sort((a, b) => getSectionOrder(a) - getSectionOrder(b) || a.localeCompare(b, 'en'))
    .map((sourcePath) => {
      const relativeMdxPath = path
        .relative(CONTENT_DIRECTORY, sourcePath)
        .split(path.sep)
        .join('/');
      const markdownPath = getWebsiteMarkdownPath(relativeMdxPath);
      const route = markdownPath.replace(/\.mdx$/, '');
      return { sourcePath, markdownPath, pathname: new URL(`/${route}`, SITE_URL).pathname };
    });
  const documentationRoutes = new Set(pages.map(({ pathname }) => pathname));
  const basePath = process.env.NEXT_PUBLIC_VKUI_DOCS_BASE_PATH || '';
  const sitemapUrl = new URL(`${basePath}/sitemap.md`, SITE_URL).href;
  const generatedPaths = new Set<string>();
  const siteUrl = new URL(`${basePath}/`, SITE_URL);
  const fullDocumentation = ['# VKUI', `> ${SITE_DESCRIPTION}`];

  // eslint-disable-next-line no-console
  console.log('🔄 Преобразование MDX-файлов документации в Markdown...');

  for (const { sourcePath, markdownPath, pathname } of pages) {
    const destinationPath = path.join(PUBLIC_DIRECTORY, markdownPath);
    const { markdown, sourcePaths } = await readDocumentationMarkdown(sourcePath, docgen);
    const pageUrl = new URL(`${pathname.slice(1)}/`, siteUrl);
    fullDocumentation.push(
      await renderFullDocumentationPage(
        structuredClone(markdown),
        pageUrl,
        siteUrl,
        documentationRoutes,
      ),
    );

    if (basePath) {
      visit(markdown, 'link', (link) => {
        if (link.url === '/llms.txt') {
          link.url = `${basePath}${link.url}`;
        }
      });
    }

    const frontmatter = markdown.children[0];
    const data = frontmatter?.type === 'yaml' ? parseFrontmatterData(frontmatter.value) : {};
    if (frontmatter?.type === 'yaml') {
      markdown.children.shift();
    }
    const heading = markdown.children.find((node) => node.type === 'heading' && node.depth === 1);
    const introduction = markdown.children.find((node) => node.type === 'paragraph');
    const title =
      data.title ||
      markdownText(heading).replace(/\s*\[tag:[^\]]+\]\s*$/, '') ||
      path.basename(markdownPath, '.mdx');
    const description = data.description || markdownText(introduction) || SITE_DESCRIPTION;
    const lastUpdated =
      data.last_updated || getLastUpdated(sourcePaths) || data.date?.replace(/\//g, '-');

    // Hidden component pages are included in their parent page in HTML.
    const parentSlug =
      data.other?.hidden && data.other.parent?.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
    const pagePath = parentSlug ? `components/${parentSlug}/` : markdownPath.replace(/\.mdx$/, '/');
    const canonicalUrl = new URL(`${basePath}/${pagePath}`, SITE_URL).href;

    markdown.children.unshift({
      type: 'yaml',
      value: stringifyYaml({
        ...data,
        title,
        description,
        ...(lastUpdated && { last_updated: lastUpdated }),
        canonical_url: canonicalUrl,
      }).trimEnd(),
    });
    markdown.children.push(
      { type: 'heading', depth: 2, children: [{ type: 'text', value: 'Sitemap' }] },
      {
        type: 'paragraph',
        children: [
          {
            type: 'link',
            url: sitemapUrl,
            children: [{ type: 'text', value: 'Карта документации VKUI' }],
          },
        ],
      },
    );

    fs.mkdirSync(path.dirname(destinationPath), { recursive: true });
    // BOM (U+FEFF) заставляет браузер распознавать кодировку UTF-8
    // независимо от Content-Type заголовка сервера
    fs.writeFileSync(destinationPath, '\uFEFF' + stringifyMarkdown(markdown), 'utf-8');
    generatedPaths.add(destinationPath);
  }

  const legacyMcpPath = path.join(PUBLIC_DIRECTORY, 'overview/mcp.mdx');
  fs.copyFileSync(path.join(PUBLIC_DIRECTORY, 'overview/agents.mdx'), legacyMcpPath);
  generatedPaths.add(legacyMcpPath);

  for (const publicMdxPath of collectMdxFiles(PUBLIC_DIRECTORY)) {
    if (!generatedPaths.has(publicMdxPath)) {
      fs.rmSync(publicMdxPath, { force: true });
    }
  }

  fs.writeFileSync(
    path.join(PUBLIC_DIRECTORY, 'llms-full.txt'),
    `\uFEFF${fullDocumentation.join('\n\n')}\n`,
    'utf-8',
  );

  // eslint-disable-next-line no-console
  console.log(`✅ Скопировано ${pages.length} MDX-файлов и сгенерирован llms-full.txt`);
}

void runIfMain(import.meta.url, copyMdxToPublic);
