import * as path from 'node:path';
import * as React from 'react';
import { transformSync } from '@swc/core';
import { type Identifier, type Node } from '@typescript/native/ast';
import {
  isIdentifier,
  isImportDeclaration,
  isJsxAttribute,
  isNamedImports,
  isPropertyAccessExpression,
  isPropertyAssignment,
  isShorthandPropertyAssignment,
  isStringLiteral,
} from '@typescript/native/ast/is';
import { createFileSystem } from '@typescript/native/fs';
import { API, JsxEmit } from '@typescript/native/sync';

function readVkuiNames() {
  const scopeFile = path.resolve(import.meta.dirname, '../../components/mdx/Playground/scope.ts');
  using api = new API();
  using scope = api.createSourceFileFromFile(scopeFile);
  const names = new Map<string, string>();
  for (const statement of scope.sourceFile.statements) {
    if (
      isImportDeclaration(statement) &&
      isStringLiteral(statement.moduleSpecifier) &&
      statement.moduleSpecifier.text === '@vkontakte/vkui'
    ) {
      const bindings = statement.importClause?.namedBindings;
      if (bindings && isNamedImports(bindings)) {
        for (const item of bindings.elements) {
          names.set(item.name.text, item.propertyName?.text || item.name.text);
        }
      }
    }
  }
  return names;
}

const vkuiNames = readVkuiNames();
export const vkuiExportNames = [...vkuiNames.keys()];

export function stripPreviewImports(code: string) {
  using api = new API();
  return stripImports(code, api);
}

function stripImports(code: string, api: API) {
  using parsed = api.createSourceFile('example.tsx', code);
  const { sourceFile: source } = parsed;
  for (const statement of [...source.statements].reverse()) {
    if (isImportDeclaration(statement)) {
      code = code.slice(0, statement.getStart(source)) + code.slice(statement.end);
    }
  }
  return code.trim();
}

export function compilePreview(code: string, api?: API) {
  if (api) {
    return compile(code, api);
  }
  using localApi = new API();
  return compile(code, localApi);
}

function compile(code: string, api: API) {
  const body = stripImports(code, api);
  const contents = `export default function Preview() {\n${body.startsWith('<') ? `return (<>${body}</>);` : body}\n}`;
  const filename = path.resolve('preview.tsx');
  using snapshot = api.createSnapshot({
    fileSystem: createFileSystem([[filename, contents]]),
    createPrograms: [
      {
        rootFiles: [filename],
        compilerOptions: { noLib: true, noResolve: true, jsx: JsxEmit.ReactJSX },
      },
    ],
  });
  using program = snapshot.operation.createdPrograms[0];
  const source = program.getSourceFile(filename);
  if (!source) {
    throw new Error(`TypeScript could not load ${filename}`);
  }
  const { checker } = program.getProject();
  const identifiers: Identifier[] = [];

  function visit(node: Node) {
    if (isIdentifier(node)) {
      const parent = node.parent;
      if (
        !(isPropertyAccessExpression(parent) && parent.name === node) &&
        !(isPropertyAssignment(parent) && parent.name === node) &&
        !(isJsxAttribute(parent) && parent.name === node)
      ) {
        identifiers.push(node);
      }
    }
    node.forEachChild(visit);
  }
  visit(source);

  const names = new Set<string>();
  const symbols = checker.getSymbolAtLocation(identifiers);
  for (const [index, node] of identifiers.entries()) {
    const symbol = symbols[index];
    const resolved =
      symbol && isShorthandPropertyAssignment(node.parent)
        ? checker.getShorthandAssignmentValueSymbol(node.parent)
        : symbol;
    if (!resolved) {
      names.add(node.text);
    }
  }

  const imports: string[] = [];
  const vkui = [...names].filter((name) => vkuiNames.has(name));
  const icons = [...names].filter(
    (name) => /^Icon\d/.test(name) || name === 'IconAppearanceProvider',
  );
  const react = [...names].filter((name) => name !== 'React' && name in React);
  if (names.has('React')) {
    imports.push("import * as React from 'react';");
  }
  if (react.length) {
    imports.push(`import { ${react.join(', ')} } from 'react';`);
  }
  if (vkui.length) {
    imports.push(
      `import { ${vkui.map((name) => (vkuiNames.get(name) === name ? name : `${vkuiNames.get(name)} as ${name}`)).join(', ')} } from '@vkontakte/vkui';`,
    );
  }
  if (icons.length) {
    imports.push(`import { ${icons.join(', ')} } from '@vkontakte/icons';`);
  }

  return transformSync(`'use client';\n${imports.join('\n')}\n${contents}`, {
    swcrc: false,
    filename: 'preview.tsx',
    jsc: {
      target: 'es2020',
      parser: { syntax: 'typescript', tsx: true },
      transform: { react: { runtime: 'automatic' } },
    },
    module: { type: 'es6' },
  }).code;
}
