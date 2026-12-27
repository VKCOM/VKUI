// @vitest-environment node

import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it, vi } from 'vitest';
import { getPreviewId } from './common/previewId.mjs';
import { generatePreviews } from './generate-previews';

it('keeps the registry and Showcase in sync when adding, editing and deleting a partial', async () => {
  const website = mkdtempSync(join(tmpdir(), 'vkui-previews-'));
  const components = join(website, 'content', 'components');
  const example = join(components, '_partials', 'example.mdx');
  const read = (name: string) => readFileSync(join(website, 'generated', name), 'utf8');
  try {
    mkdirSync(join(components, '_partials'), { recursive: true });
    writeFileSync(
      join(components, 'button.mdx'),
      "import Example from './_partials/example.mdx';\n\n<Example />",
    );
    for (const code of [
      '<Button>One</Button>',
      'const text = "Two";\n\n\nreturn <Button>{text}</Button>;',
    ]) {
      writeFileSync(
        example,
        '<Overview group="buttons">\n# Button\n</Overview>\n\n<Playground>\n```jsx\n' +
          code +
          '\n```\n</Playground>',
      );
      await generatePreviews({ website });
      const id = getPreviewId(code);
      expect(JSON.parse(read('preview-ids.json'))).toEqual([id]);
      expect(read('previews.ts')).toContain(id);
      expect(JSON.parse(read('showcase-data.json')).groups[0].items[0].previewId).toBe(id);
    }
    rmSync(example);
    await generatePreviews({ website });
    expect(JSON.parse(read('preview-ids.json'))).toEqual([]);
    expect(JSON.parse(read('showcase-data.json')).groups).toEqual([]);
  } finally {
    rmSync(website, { recursive: true, force: true });
  }
});

it('isolates JSX errors in dev and still fails a production build', async () => {
  const website = mkdtempSync(join(tmpdir(), 'vkui-previews-'));
  const components = join(website, 'content', 'components');
  const write = (name: string, code: string) =>
    writeFileSync(join(components, name), '<Playground>\n```jsx\n' + code + '\n```\n</Playground>');
  const registry = () => readFileSync(join(website, 'generated', 'previews.ts'), 'utf8');
  const broken = '<Button>text';
  const valid = '<Button>Other</Button>';
  try {
    mkdirSync(components, { recursive: true });
    write('button.mdx', broken);
    write('other.mdx', valid);
    await generatePreviews({ website, dev: true });
    expect(registry()).toContain(getPreviewId(valid));
    const diagnostic = join(website, 'generated', 'previews', getPreviewId(broken) + '.js');
    expect(readFileSync(diagnostic, 'utf8')).toContain('button.mdx');
    await expect(generatePreviews({ website })).rejects.toThrow('Could not compile Playground');
    const fixed = '<Button>text</Button>';
    write('button.mdx', fixed);
    await generatePreviews({ website, dev: true });
    expect(registry()).not.toContain(getPreviewId(broken));
    expect(registry()).toContain(getPreviewId(fixed));
  } finally {
    rmSync(website, { recursive: true, force: true });
  }
});

it('updates valid pages while another MDX file is incomplete in dev', async () => {
  const website = mkdtempSync(join(tmpdir(), 'vkui-previews-'));
  const directory = join(website, 'content', 'components');
  const warning = vi.spyOn(process, 'emitWarning').mockImplementation(() => undefined);
  try {
    mkdirSync(directory, { recursive: true });
    const page = (text: string) =>
      '<Overview group="buttons">\n# Button\n</Overview>\n\n<Playground>\n```jsx\n<Button>' +
      text +
      '</Button>\n```\n</Playground>';
    const draft = join(directory, 'draft.mdx');
    const items = () =>
      JSON.parse(readFileSync(join(website, 'generated', 'showcase-data.json'), 'utf8')).groups[0]
        .items;
    writeFileSync(draft, '<Overview>');
    writeFileSync(join(directory, 'button.mdx'), page('Ready'));
    await generatePreviews({ website, dev: true });
    expect(warning).toHaveBeenCalledWith(expect.stringContaining('draft.mdx'));
    expect(items()).toMatchObject([{ previewId: getPreviewId('<Button>Ready</Button>') }]);
    await expect(generatePreviews({ website })).rejects.toThrow();
    writeFileSync(draft, page('Fixed'));
    await generatePreviews({ website, dev: true });
    expect(items()).toHaveLength(2);
  } finally {
    warning.mockRestore();
    rmSync(website, { recursive: true, force: true });
  }
});
