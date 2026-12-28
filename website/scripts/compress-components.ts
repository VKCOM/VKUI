import { createHash } from 'node:crypto';
import { globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { promisify } from 'node:util';
import { brotliCompress, constants } from 'node:zlib';
import { runIfMain } from './common/runIfMain.ts';
import { prepareCss } from './prepare-css.ts';

const compress = promisify(brotliCompress);
const magic = Buffer.from('ff444342', 'hex'); // RFC 9842 §4

export async function compressComponents(root: string) {
  // HTML содержит общую разметку, а index.txt — данные Next.js для переходов.
  const simpleCell = join(root, 'components/simple-cell');
  let dictionary = Buffer.concat(
    ['index.html', 'index.txt'].map((file) => readFileSync(join(simpleCell, file))),
  );
  let hash = createHash('sha256').update(dictionary).digest();
  // В пути nginx одинарный слэш допустим, а два подряд сливаются.
  while (hash.toString('base64').includes('//')) {
    dictionary = Buffer.concat([dictionary, Buffer.from('\n')]);
    hash = createHash('sha256').update(dictionary).digest();
  }
  writeFileSync(join(root, 'compression-dictionary.txt'), dictionary);

  const output = join(root, '.dcb', 'h' + hash.toString('base64'));
  const header = Buffer.concat([magic, hash]);
  const options = { dictionary, params: { [constants.BROTLI_PARAM_QUALITY]: 11 } };
  for (const file of globSync('components/*/{index.html,*.txt}', { cwd: root })) {
    const input = readFileSync(join(root, file));
    const [compressed, fallback] = await Promise.all([compress(input, options), compress(input)]);
    if (header.length + compressed.length >= fallback.length) {
      continue;
    }
    const target = join(output, file);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, Buffer.concat([header, compressed]));
  }
}

await runIfMain(import.meta.url, async () => {
  const root = 'website/tmp/latest';
  prepareCss(root);
  await compressComponents(root);
});
