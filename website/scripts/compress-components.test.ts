// @vitest-environment node

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { brotliDecompressSync } from 'node:zlib';
import { expect, it } from 'vitest';
import { compressComponents } from './compress-components';

it('shares the SimpleCell HTML and navigation data without changing the exported pages', async () => {
  const root = mkdtempSync(join(tmpdir(), 'vkui-dcb-'));
  try {
    const records = Array.from({ length: 200 }, (_, i) =>
      createHash('sha256').update(String(i)).digest('hex'),
    ).join('\n');
    const pages = ['simple-cell', 'button', 'div'];
    for (const name of pages) {
      const dir = join(root, 'components', name);
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, 'index.html'), `<html>${name}\n${records}</html>`);
      writeFileSync(join(dir, 'index.txt'), `${name}\n${records}`);
      writeFileSync(join(dir, 'tiny.txt'), 'x');
    }

    await compressComponents(root);
    const dictionary = readFileSync(join(root, 'compression-dictionary.txt'));
    expect(dictionary.toString().trimEnd()).toBe(
      `<html>simple-cell\n${records}</html>simple-cell\n${records}`,
    );
    const hash = createHash('sha256').update(dictionary).digest();
    for (const name of pages) {
      const dir = join('components', name);
      const target = join(root, '.dcb', 'h' + hash.toString('base64'), dir);
      expect(readFileSync(join(root, dir, 'index.html'), 'utf8')).toBe(
        `<html>${name}\n${records}</html>`,
      );
      for (const file of ['index.html', 'index.txt']) {
        const encoded = readFileSync(join(target, file));
        expect(encoded.subarray(0, 4).toString('hex')).toBe('ff444342');
        expect(encoded.subarray(4, 36)).toEqual(hash);
        const options = { dictionary, params: {} };
        expect(brotliDecompressSync(encoded.subarray(36), options)).toEqual(
          readFileSync(join(root, dir, file)),
        );
      }
      expect(existsSync(join(target, 'tiny.txt'))).toBe(false);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
