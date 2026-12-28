// @vitest-environment node

import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { prepareCss } from './prepare-css';

function publish(color: string, unrelated = 'green', background = 'white') {
  const root = mkdtempSync(join(tmpdir(), 'vkui-css-'));
  try {
    const write = (file: string, value: string) => writeFileSync(join(root, file), value);
    const read = (file: string) => readFileSync(join(root, file), 'utf8');
    mkdirSync(join(root, '_next/static/chunks'), { recursive: true });
    const css = `static/chunks/${color}.css`;
    const style = `.button{color:${color}}`;
    write(`_next/${css}`, style);
    write(`_next/static/chunks/${unrelated}.css`, `.other{color:${unrelated}}`);
    const lazyCss = `:root{--background:${background}}`;
    write('_next/static/chunks/lazy.css', lazyCss);
    write('_next/static/chunks/lazy.js', `["${css}","static/chunks/lazy.css"]`);
    write('_next/static/chunks/app.js', JSON.stringify(['static/chunks/lazy.js', css]));
    write('index.html', `<link rel="stylesheet" href="/_next/${css}">`);
    write('index.txt', JSON.stringify([css, 'static/chunks/app.js']));

    prepareCss(root);

    const [href, app] = JSON.parse(read('index.txt'));
    expect(href).toMatch(/^static\/css\/\d+-[a-f0-9]{16}\.css$/);
    expect(read('index.html')).toContain(`/_next/${href}`);
    expect(read(`_next/${href}`)).toBe(style);
    const [chunk, direct] = JSON.parse(read(`_next/${app}`));
    expect(direct).toBe(href);
    const [initial, lazy] = JSON.parse(read(`_next/${chunk}`));
    expect(initial).toBe(href);
    expect(lazy).toMatch(/^static\/css\/\d+-[a-f0-9]{16}\.css$/);
    expect(read(`_next/${lazy}`)).toBe(lazyCss);
    return { href, app, chunk, lazy };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

it('keeps the CSS id and updates cache keys in HTML, navigation data and JS', () => {
  const before = publish('red');
  const after = publish('blue');
  expect(after.href.split('-')[0]).toBe(before.href.split('-')[0]);
  expect(after.href).not.toBe(before.href);
  expect(after.app).not.toBe(before.app);
  expect(after.lazy).toBe(before.lazy);
});

it('keeps JS cache keys when an unrelated stylesheet changes', () => {
  expect(publish('red', 'green')).toEqual(publish('red', 'yellow'));
});

it('updates transitive JS cache keys for stylesheets without classes', () => {
  const before = publish('red', 'green', 'white');
  const after = publish('red', 'green', 'black');
  expect(after.href).toBe(before.href);
  expect(after.lazy.split('-')[0]).toBe(before.lazy.split('-')[0]);
  expect(after.lazy).not.toBe(before.lazy);
  expect(after.chunk).not.toBe(before.chunk);
  expect(after.app).not.toBe(before.app);
});

it('keeps IDs when two :root chunks change their filename order', () => {
  function publishRoots(name: string, color: string) {
    const root = mkdtempSync(join(tmpdir(), 'vkui-css-'));
    try {
      const chunks = join(root, '_next/static/chunks');
      mkdirSync(chunks, { recursive: true });
      writeFileSync(join(chunks, name), `:root{--color:${color}}`);
      writeFileSync(join(chunks, 'middle.css'), ':root{--gap:4px}');
      writeFileSync(join(root, 'index.html'), `static/chunks/${name} static/chunks/middle.css`);
      prepareCss(root);
      return readFileSync(join(root, 'index.html'), 'utf8').split(' ');
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }
  const [color, gap] = publishRoots('aaa.css', 'red');
  const [nextColor, nextGap] = publishRoots('zzz.css', 'blue');
  expect(nextGap).toBe(gap);
  expect(nextColor.split('-')[0]).toBe(color.split('-')[0]);
});
