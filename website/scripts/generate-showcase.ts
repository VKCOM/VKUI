import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectMdxFiles } from './common/collectMdxFiles.ts';
import { type Overview, parsePlaygrounds } from './common/parsePlaygrounds.ts';
import { getPreviewId } from './common/previewId.mjs';
import { runIfMain } from './common/runIfMain.ts';

const SCRIPT_FILE = fileURLToPath(import.meta.url);
const SCRIPT_DIR = path.dirname(SCRIPT_FILE);
const WEBSITE_DIR = path.resolve(SCRIPT_DIR, '..');
const IGNORED_COMPONENTS = new Set(['fixed-layout', 'modal-root', 'focus-trap']);

const GROUP_TITLES: Record<string, string> = {
  'layout': 'Раскладка',
  'forms': 'Формы и поля ввода',
  'dates': 'Работа с датами',
  'buttons': 'Кнопки',
  'navigation': 'Навигация',
  'feedback': 'Обратная связь',
  'modals': 'Модальные окна',
  'data-display': 'Отображение данных',
  'typography': 'Типографика',
  'configuration': 'Конфигурация',
  'utils': 'Утилиты',
};

const GROUP_ORDER = [
  'layout',
  'forms',
  'dates',
  'buttons',
  'navigation',
  'feedback',
  'modals',
  'data-display',
  'typography',
  'configuration',
  'utils',
];

interface ShowcaseFrontmatterValue {
  [key: string]: string | boolean | undefined;
}

type ShowcaseFrontmatter = Record<string, string | ShowcaseFrontmatterValue>;

interface Playground {
  code: string;
  direction: string | undefined;
  wrapper: string | undefined;
}

interface ShowcaseItem {
  name: string;
  slug: string;
  group: string;
  direction: string | undefined;
  wrapper: string | undefined;
  description: string;
  previewId: string;
  docsUrl: string;
}

interface SkippedItem {
  slug: string;
  reason: string;
}

function ensureDir(dirPath: string) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function parseFrontmatter(content: string): ShowcaseFrontmatter {
  const match = content.match(/^---\s*\n([\s\S]*?)\n---\s*\n?/);
  if (!match) {
    return {};
  }
  const block = match[1];
  const data: ShowcaseFrontmatter = {};
  let currentParent: string | null = null;
  for (const line of block.split('\n')) {
    const nestedMatch = line.match(/^  ([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (nestedMatch && currentParent) {
      const [, key, rawValue] = nestedMatch;
      let value = rawValue.trim();
      value = value.replace(/^['"]|['"]$/g, '');
      (data[currentParent] as ShowcaseFrontmatterValue)[key] = value === '' ? true : value;
      continue;
    }
    const lineMatch = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (!lineMatch) {
      currentParent = null;
      continue;
    }
    const [, key, rawValue] = lineMatch;
    const trimmed = rawValue.trim();
    if (trimmed === '') {
      data[key] = {};
      currentParent = key;
    } else {
      const value = trimmed.replace(/^['"]|['"]$/g, '');
      data[key] = value;
      currentParent = null;
    }
  }
  return data;
}

function slugFromPath(filePath: string, componentsDir: string): string {
  const relative = path.relative(componentsDir, filePath);
  return relative.replace(/\\/g, '/').replace(/\.mdx$/, '');
}

interface ShowcaseContent {
  overview?: Overview;
  playground?: Playground;
}

function extractShowcaseContent(
  body: string,
  filename = '',
  sources?: ReadonlyMap<string, string>,
  visited = new Set<string>(),
): ShowcaseContent {
  const content: ShowcaseContent = {};
  if (visited.has(filename)) {
    return content;
  }
  visited.add(filename);
  for (const example of parsePlaygrounds(body, filename)) {
    if (typeof example === 'string') {
      // Части страницы разбираем отдельно, чтобы импорты из разных MDX не конфликтовали.
      const file = path.resolve(path.dirname(filename), example);
      const source = sources
        ? sources.get(file)
        : fs.existsSync(file)
          ? fs.readFileSync(file, 'utf8')
          : undefined;
      if (source) {
        const nested = extractShowcaseContent(source, file, sources, visited);
        if (nested.overview) {
          content.overview ??= nested.overview;
        }
        if (nested.playground) {
          content.playground ??= nested.playground;
        }
      }
    } else if ('group' in example) {
      content.overview ??= example;
    } else if (example.language === 'jsx') {
      content.playground ??= {
        code: example.code.trim(),
        direction: example.direction,
        wrapper: example.wrapper,
      };
    }
    if (content.overview && content.playground) {
      break;
    }
  }
  return content;
}

export function extractFirstPlayground(
  body: string,
  filename = '',
  sources?: ReadonlyMap<string, string>,
) {
  return extractShowcaseContent(body, filename, sources).playground ?? null;
}

function isHookSlug(slug: string): boolean {
  return (slug.split('/').pop() || slug).startsWith('use-');
}

function componentNameFromSlug(slug: string): string {
  const base = slug.split('/').pop() || slug;
  return base
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

function toKebabCase(componentName: string): string {
  return componentName
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .replace(/([a-z\d])([A-Z])/g, '$1-$2')
    .toLowerCase();
}

function buildDocsUrl(name: string, parent?: string): string {
  if (parent) {
    return `/components/${toKebabCase(parent)}#${toKebabCase(name)}`;
  }
  return `/components/${toKebabCase(name)}`;
}

export async function generateShowcaseData({
  silent = false,
  sources,
  previewIds,
  website = WEBSITE_DIR,
}: {
  website?: string;
  silent?: boolean;
  sources?: ReadonlyMap<string, string>;
  previewIds?: ReadonlySet<string>;
} = {}) {
  if (!silent) {
    // eslint-disable-next-line no-console
    console.log('🔄 Генерация данных витрины компонентов...');
  }

  const componentsDir = path.join(website, 'content', 'components');
  const output = path.join(website, 'generated');
  const outFile = path.join(output, 'showcase-data.json');
  ensureDir(output);

  const mdxFiles = sources
    ? [...sources.keys()].filter(
        (file) =>
          file.startsWith(componentsDir + path.sep) &&
          !path.relative(componentsDir, file).split(path.sep).includes('_partials'),
      )
    : collectMdxFiles(componentsDir);
  const items: ShowcaseItem[] = [];
  const skipped: SkippedItem[] = [];

  for (const filePath of mdxFiles) {
    const raw = sources ? sources.get(filePath)! : fs.readFileSync(filePath, 'utf8');
    const data = parseFrontmatter(raw);
    const slug = slugFromPath(filePath, componentsDir);

    if (IGNORED_COMPONENTS.has(slug) || isHookSlug(slug)) {
      continue;
    }

    const other = typeof data.other === 'object' ? data.other : {};

    const { overview, playground } = extractShowcaseContent(raw, filePath, sources);
    const { group, type } = overview ?? {};
    if (type === 'hook') {
      continue;
    }

    const name = componentNameFromSlug(slug);

    if (!name) {
      skipped.push({ slug, reason: 'no-name' });
      continue;
    }
    if (!playground) {
      skipped.push({ slug, reason: 'no-playground' });
      continue;
    }
    if (!group) {
      skipped.push({ slug, reason: 'no-group' });
      continue;
    }

    const description = (typeof data.description === 'string' ? data.description : '')
      .replace(/\s+/g, ' ')
      .trim();
    const docsUrl = buildDocsUrl(name, typeof other.parent === 'string' ? other.parent : undefined);

    const previewId = getPreviewId(playground.code);
    if (previewIds && !previewIds.has(previewId)) {
      throw new Error(`Missing compiled Showcase preview: ${name} (${previewId})`);
    }
    items.push({
      name,
      slug,
      group,
      direction: playground.direction,
      wrapper: playground.wrapper,
      description,
      previewId,
      docsUrl,
    });
  }

  items.sort((a, b) => a.name.localeCompare(b.name, 'ru'));

  const groups = GROUP_ORDER.map((groupKey) => ({
    key: groupKey,
    title: GROUP_TITLES[groupKey] || groupKey,
    items: items.filter((item) => item.group === groupKey),
  })).filter((group) => group.items.length > 0);

  const payload = {
    generatedAt: new Date().toISOString(),
    groups,
  };

  const previous = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, 'utf8')) : null;
  if (JSON.stringify(previous?.groups) !== JSON.stringify(groups)) {
    fs.writeFileSync(outFile, JSON.stringify(payload, null, 2));
  }

  if (!silent) {
    // eslint-disable-next-line no-console
    console.log(
      `✅ Витрина: ${items.length} компонентов, ${groups.length} групп. Пропущено: ${skipped.length}.`,
    );
  }

  if (!silent && skipped.length > 0) {
    // eslint-disable-next-line no-console
    console.log(
      `   Пропущенные: ${skipped.map((skip) => `${skip.slug} (${skip.reason})`).join(', ')}`,
    );
  }
}

void runIfMain(import.meta.url, generateShowcaseData);
