// @vitest-environment node

import * as fs from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getPreviewId } from './common/previewId.mjs';
import { extractFirstPlayground, generateShowcaseData } from './generate-showcase';

describe(extractFirstPlayground, () => {
  it('does not rewrite unchanged data during dev compilation', async () => {
    await generateShowcaseData({ silent: true });
    const filename = new URL('../generated/showcase-data.json', import.meta.url);
    const before = fs.statSync(filename).mtimeMs;
    await generateShowcaseData({ silent: true });
    expect(fs.statSync(filename).mtimeMs).toBe(before);
  });
  it('uses the same Markdown fence indentation as documentation previews', () => {
    const result = extractFirstPlayground(
      '<Playground direction="column">\n  ```jsx\n  <Box>\n    <Button>Hello</Button>\n  </Box>\n  ```\n</Playground>',
    );
    expect(result?.code).toBe('<Box>\n  <Button>Hello</Button>\n</Box>');
    expect(result?.direction).toBe('column');
    expect(getPreviewId(result?.code || '')).toBe(
      getPreviewId('<Box>\n  <Button>Hello</Button>\n</Box>'),
    );
  });

  it('preserves multiline string whitespace after removing the fence indent', () => {
    const result = extractFirstPlayground(
      '<Playground>\n\n```jsx\nconst text = `a\n    b`;\nreturn <Text>{text}</Text>;\n```\n</Playground>',
    );
    expect(result?.code).toContain('`a\n    b`');
  });
});

it('resolves nested examples from the same snapshot as the preview registry', () => {
  const directory = import.meta.dirname;
  const sources = new Map([
    [join(directory, 'example.mdx'), "import Inner from './inner.mdx';\n\n<Inner />"],
    [join(directory, 'inner.mdx'), '<Playground>\n```jsx\n<Button />\n```\n</Playground>'],
  ]);
  const resolved = extractFirstPlayground(
    "import Example from './example.mdx';\n\n<Example />",
    join(directory, 'page.mdx'),
    sources,
  );
  expect(resolved?.code).toBe('<Button />');
});

it('skips a commented Playground and reads attributes from the first live example', () => {
  const body = [
    '{/* <Playground>',
    '```jsx',
    '<Button>Old</Button>',
    '```',
    '</Playground> */}',
    '',
    '<Playground direction="column" Wrapper={BlockWrapper}>',
    '```jsx',
    '<Button>New</Button>',
    '```',
    '</Playground>',
  ].join('\n');
  expect(extractFirstPlayground(body)).toEqual({
    code: '<Button>New</Button>',
    direction: 'column',
    wrapper: 'BlockWrapper',
  });
});
