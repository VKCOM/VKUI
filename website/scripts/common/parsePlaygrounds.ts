import remarkFrontmatter from 'remark-frontmatter';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';

const parser = unified().use(remarkParse).use(remarkFrontmatter).use(remarkMdx);

interface Playground {
  code: string;
  language: string | null | undefined;
  direction: string | undefined;
  wrapper: string | undefined;
}

export interface Overview {
  group: string | undefined;
  type: string | undefined;
}

type Entry = Playground | Overview | string;

// Реестр и витрина должны выбирать одни и те же блоки кода, включая отступы.
const cache = new Map<string, { body: string; examples: Entry[] }>();

export function parsePlaygrounds(body: string, filename: string) {
  const cached = cache.get(filename);
  if (cached?.body === body) {
    return cached.examples;
  }

  const examples: Entry[] = [];
  const tree = parser.parse(body);
  const imports = new Map<string, string>();
  visit(tree, 'mdxjsEsm', (node) => {
    for (const statement of node.data?.estree?.body ?? []) {
      if (statement.type !== 'ImportDeclaration') {
        continue;
      }
      const source = statement.source.value;
      const binding = statement.specifiers.find((item) => item.type === 'ImportDefaultSpecifier');
      if (binding && typeof source === 'string' && source.endsWith('.mdx')) {
        imports.set(binding.local.name, source);
      }
    }
  });
  visit(tree, 'mdxJsxFlowElement', (node) => {
    if (node.name === 'Overview') {
      const overview: Overview = { group: undefined, type: undefined };
      for (const attr of node.attributes) {
        if (
          attr.type === 'mdxJsxAttribute' &&
          typeof attr.value === 'string' &&
          (attr.name === 'group' || attr.name === 'type')
        ) {
          overview[attr.name] = attr.value;
        }
      }
      examples.push(overview);
      return;
    }
    if (node.name !== 'Playground') {
      const partial = node.name && imports.get(node.name);
      if (partial) {
        examples.push(partial);
      }
      return;
    }
    let direction: string | undefined;
    let wrapper: string | undefined;
    for (const attr of node.attributes) {
      if (attr.type === 'mdxJsxAttribute') {
        if (attr.name === 'direction' && typeof attr.value === 'string') {
          direction = attr.value;
        }
        if (attr.name === 'Wrapper' && attr.value && typeof attr.value === 'object') {
          wrapper = attr.value.value.trim();
        }
      }
    }
    visit(node, 'code', (code) => {
      examples.push({ code: code.value, language: code.lang, direction, wrapper });
    });
  });
  cache.set(filename, { body, examples });
  return examples;
}
