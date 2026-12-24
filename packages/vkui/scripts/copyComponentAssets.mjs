import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const packageDirectory = path.join(import.meta.dirname, '..');
const assets = ['components/Button/assets/neutral-primary-dark.svg'];

await Promise.all(
  assets.map(async (asset) => {
    const destination = path.join(packageDirectory, 'dist/cssm', asset);
    await mkdir(path.dirname(destination), { recursive: true });
    await copyFile(path.join(packageDirectory, 'src', asset), destination);
  }),
);
