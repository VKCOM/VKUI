import { createHash } from 'node:crypto';
import { globSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

function hash(content: string) {
  return createHash('sha256').update(content).digest('hex').slice(0, 16);
}

function getStyleId(css: string, ids: Set<number>) {
  for (const match of css.matchAll(/(?:^|[{}])\.([\w-]+)/g)) {
    const id = Number.parseInt(hash(match[1]).slice(0, 8), 16);
    if (!ids.has(id)) {
      return id;
    }
  }
  // У двух :root могут совпасть селекторы. Учитываем имена свойств без значений.
  const properties = Array.from(css.matchAll(/[;{]\s*([\w-]+)\s*:/g), (match) => match[1]);
  const key = JSON.stringify([css.split('{', 1)[0], ...properties.sort()]);
  let id = Number.parseInt(hash(key).slice(0, 8), 16);
  while (ids.has(id)) {
    id++;
  }
  return id;
}

// Шлюз сопоставляет версии CSS в latest по ID перед хешем.
// Первый уникальный класс даёт один ID при изменении деклараций и порядка загрузки.
export function prepareCss(root: string) {
  const next = join(root, '_next');
  const paths = new Map<string, string>();
  const read = (file: string) => readFileSync(join(next, file), 'utf8');
  const ids = new Set<number>();
  mkdirSync(join(next, 'static/css'), { recursive: true });
  // При совпадении ключей используем порядок подключения на главной странице.
  const styles = new Set(globSync('static/chunks/*.css', { cwd: next }));
  const page = readFileSync(join(root, 'index.html'), 'utf8');
  const initial = page.match(/static\/chunks\/[\w-]+\.css/g) ?? [];
  for (const file of new Set([...initial, ...styles])) {
    if (!styles.has(file)) {
      continue;
    }
    const css = read(file);
    const id = getStyleId(css, ids);
    ids.add(id);
    const target = `static/css/${id}-${hash(css)}.css`;
    renameSync(join(next, file), join(next, target));
    paths.set(file, target);
  }

  // Чанки с динамическими импортами могут ссылаться и на CSS, и друг на друга.
  // Сначала вычисляем все новые URL, затем переписываем ссылки за один проход.
  const references = /static\/chunks\/[\w-]+\.(?:css|js)\b/g;
  const scripts = new Map<string, string>();
  const dependencies = new Map<string, string[]>();
  for (const file of globSync('static/chunks/*.js', { cwd: next })) {
    const source = read(file);
    if (source.includes('static/chunks/')) {
      scripts.set(file, source);
      dependencies.set(file, source.match(references) ?? []);
    }
  }

  // Ключ зависит только от стилей, достижимых из конкретного JS-чанка.
  for (const file of scripts.keys()) {
    const reachable = new Set([file]);
    const styles: string[] = [];
    for (const dependency of reachable) {
      for (const ref of dependencies.get(dependency) ?? []) {
        reachable.add(ref);
      }
      const target = paths.get(dependency);
      if (target?.endsWith('.css')) {
        styles.push(target);
      }
    }
    if (styles.length) {
      paths.set(file, `static/chunks/${hash(JSON.stringify([file, ...styles]))}.js`);
    }
  }

  const rewrite = (source: string) => source.replace(references, (path) => paths.get(path) ?? path);
  for (const [file, source] of scripts) {
    const target = paths.get(file);
    if (target) {
      renameSync(join(next, file), join(next, target));
      writeFileSync(join(next, target), rewrite(source));
    }
  }

  for (const file of globSync('**/{*.html,index.txt,__next*.txt,404.txt}', {
    cwd: root,
    exclude: ['playground/**'],
  })) {
    const filename = join(root, file);
    const source = readFileSync(filename, 'utf8');
    const updated = rewrite(source);
    if (source !== updated) {
      writeFileSync(filename, updated);
    }
  }
}
