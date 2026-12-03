import * as fs from 'node:fs';
import * as path from 'node:path';
import type { Root } from 'mdast';
import { visit } from 'unist-util-visit';
import { SITE_DESCRIPTION, SITE_URL } from '../lib/metadata.ts';
import { transformer as stripHeadingTags } from '../remark-plugins/remarkHeading.mjs';
import { transformer as slugifyHeadings } from '../remark-plugins/remarkSlugify.mjs';
import { collectMdxFiles } from './common/collectMdxFiles.ts';
import { CONTENT_DIRECTORY, readDocumentationMarkdown } from './common/documentationMarkdown.ts';
import { loadDocgen } from './common/loadDocgen.ts';
import { stringifyMarkdown } from './common/mdxToMarkdown.ts';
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
    const url =
      !isAbsolute && node.url.startsWith('/')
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

export async function copyMdxToPublic() {
  if (!fs.existsSync(CONTENT_DIRECTORY)) {
    // eslint-disable-next-line no-console
    console.warn('⚠️ Директория content не найдена, пропускаем');
    return;
  }

  const docgen = loadDocgen();
  const iconsPage = path.join(CONTENT_DIRECTORY, 'icons', 'index.mdx');
  const sectionOrder = new Map(SECTION_ORDER.map((section, index) => [section, index]));
  const getSectionOrder = (filePath: string) => {
    const [section] = path.relative(CONTENT_DIRECTORY, filePath).split(path.sep);
    return sectionOrder.get(section) ?? sectionOrder.size;
  };
  const pages = collectMdxFiles(CONTENT_DIRECTORY)
    .filter((filePath) => filePath === iconsPage || path.basename(filePath) !== 'index.mdx')
    .sort((a, b) => getSectionOrder(a) - getSectionOrder(b) || a.localeCompare(b, 'en'))
    .map((sourcePath) => {
      const relativeMdxPath =
        sourcePath === iconsPage ? 'icons.mdx' : path.relative(CONTENT_DIRECTORY, sourcePath);
      const route = relativeMdxPath
        .split(path.sep)
        .join('/')
        .replace(/\.mdx$/, '');
      return { sourcePath, relativeMdxPath, pathname: new URL(`/${route}`, SITE_URL).pathname };
    });
  const documentationRoutes = new Set(pages.map(({ pathname }) => pathname));
  const generatedPaths = new Set<string>();
  const basePath = process.env.NEXT_PUBLIC_VKUI_DOCS_BASE_PATH || '';
  const siteUrl = new URL(`${basePath}/`, SITE_URL);
  const fullDocumentation = ['# VKUI', `> ${SITE_DESCRIPTION}`];

  // eslint-disable-next-line no-console
  console.log('🔄 Преобразование MDX-файлов документации в Markdown...');

  for (const { sourcePath, relativeMdxPath, pathname } of pages) {
    const destinationPath = path.join(PUBLIC_DIRECTORY, relativeMdxPath);
    const markdown = await readDocumentationMarkdown(sourcePath, docgen);
    const publicMarkdown = basePath ? structuredClone(markdown) : markdown;
    visit(publicMarkdown, 'link', (link) => {
      if (link.url === '/llms.txt') {
        link.url = `${basePath}${link.url}`;
      }
    });

    fs.mkdirSync(path.dirname(destinationPath), { recursive: true });
    // BOM (U+FEFF) заставляет браузер распознавать кодировку UTF-8
    // независимо от Content-Type заголовка сервера
    fs.writeFileSync(destinationPath, '\uFEFF' + stringifyMarkdown(publicMarkdown), 'utf-8');
    generatedPaths.add(destinationPath);

    const pageUrl = new URL(`${pathname.slice(1)}/`, siteUrl);
    fullDocumentation.push(
      await renderFullDocumentationPage(markdown, pageUrl, siteUrl, documentationRoutes),
    );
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
