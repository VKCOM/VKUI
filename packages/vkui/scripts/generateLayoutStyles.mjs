import { writeFile } from 'node:fs/promises';
import {
  DESIGN_SYSTEM_SIZES,
  LAYOUT_PROPS,
  SYSTEM_PADDING_HORIZONTAL,
  SYSTEM_PADDING_VERTICAL,
} from '../src/lib/layouts/layoutProps.ts';

function getDeclaration(property, value) {
  if (value === 'system') {
    if (property.startsWith('padding-block')) {
      return `${property}: ${SYSTEM_PADDING_VERTICAL};`;
    }
    if (property.startsWith('padding-inline')) {
      return `${property}: ${SYSTEM_PADDING_HORIZONTAL};`;
    }
    return `/* stylelint-disable-next-line plugin/logical-shorthands -- Системные отступы не зависят от writing-mode. */
      padding: ${SYSTEM_PADDING_VERTICAL} ${SYSTEM_PADDING_HORIZONTAL};`;
  }
  const cssValue = DESIGN_SYSTEM_SIZES.includes(value)
    ? `var(--vkui--spacing_size_${value})`
    : value;
  return `${property}: ${cssValue};`;
}

const header = '/* Файл сгенерирован командой yarn workspace @vkontakte/vkui generate:layout. */';
const css = [
  header,
  '/* stylelint-disable csstools/value-no-unknown-custom-properties -- Переменные задаются в resolveLayoutProps. */',
];
const ts = [
  header,
  "import styles from '../../styles/layout.module.css';",
  'interface LayoutClasses { values: Record<string, string>; variable?: string; className?: string }',
  'export const layoutClasses: Record<string, LayoutClasses> = {',
];

// SWC подставляет имена классов только при статическом обращении к styles.
for (const [key, values] of Object.entries(LAYOUT_PROPS)) {
  const property = key.replace(/[A-Z]/g, (letter) => '-' + letter.toLowerCase());
  ts.push(`${key}: { values: {`);
  for (const value of values) {
    const suffix = value.replace(/(^|-)([a-z])/g, (_, prefix, letter) => letter.toUpperCase());
    const name = key + suffix;
    css.push(`.${name} { ${getDeclaration(property, value)} }`);
    ts.push(`'${value}': styles.${name},`);
  }
  ts.push('},');
  if (key !== 'position' && !key.startsWith('overflow')) {
    const variable = `--vkui_internal--${property}`;
    css.push(`.${key} { ${property}: var(${variable}); }`);
    ts.push(`variable: '${variable}', className: styles.${key},`);
  }
  ts.push('},');
}
ts.push('};');

for (const [file, lines] of [
  ['../src/styles/layout.module.css', css],
  ['../src/lib/layouts/layoutClasses.generated.ts', ts],
]) {
  const url = new URL(file, import.meta.url);
  await writeFile(url, lines.join(lines === css ? '\n\n' : '\n') + '\n');
}
