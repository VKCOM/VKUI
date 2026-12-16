import { describe, expect, it } from 'vitest';
import { resolveLayoutProps } from './resolveLayoutProps';
import type { PaddingProp } from './types';
import layoutStyles from '../../styles/layout.module.css';

describe('resolveLayoutProps', () => {
  it('should work with empty values', () => {
    const props = {};
    const result = resolveLayoutProps(props);

    expect(result).toEqual({
      className: '',
      style: undefined,
    });
  });

  it('should return empty values when no layout props provided', () => {
    const props = { test: 'test' };
    const result = resolveLayoutProps(props);

    expect(result).toEqual({
      test: 'test',
      className: '',
      style: undefined,
    });
  });

  it('should preserve className and style values', () => {
    const props = { className: 'test', style: { overflow: 'hidden' } };
    const result = resolveLayoutProps(props);

    expect(result).toEqual({
      className: 'test',
      style: { overflow: 'hidden' },
    });
  });

  it('should handle string values from predefined list (padding)', () => {
    const props = { padding: 'm' };
    const result = resolveLayoutProps(props);

    expect(result).toEqual({
      className: layoutStyles.paddingM,
      style: undefined,
    });
  });

  it('should handle string values from predefined list (position)', () => {
    const props = { position: 'absolute' as const };
    const result = resolveLayoutProps(props);

    expect(result).toEqual({
      className: layoutStyles.positionAbsolute,
      style: undefined,
    });
  });

  it('should handle numeric values with variables (padding)', () => {
    const props = { padding: 16 };
    const result = resolveLayoutProps(props);

    expect(result).toEqual({
      className: layoutStyles.padding,
      style: { '--vkui_internal--padding': '16px' },
    });
  });

  it('should handle numeric values with variables (inlineSize)', () => {
    const props = { inlineSize: 200 };
    const result = resolveLayoutProps(props);

    expect(result).toEqual({
      className: layoutStyles.inlineSize,
      style: { '--vkui_internal--inline-size': '200px' },
    });
  });

  it('should handle flexGrow without px suffix', () => {
    const props = { flexGrow: 2 };
    const result = resolveLayoutProps(props);

    expect(result).toEqual({
      className: layoutStyles.flexGrow,
      style: { '--vkui_internal--flex-grow': 2 },
    });
  });

  it('should handle flexShrink without px suffix', () => {
    const props = { flexShrink: 1 };
    const result = resolveLayoutProps(props);

    expect(result).toEqual({
      className: layoutStyles.flexShrink,
      style: { '--vkui_internal--flex-shrink': 1 },
    });
  });

  it('should handle multiple layout props', () => {
    const props = { padding: 'm', inlineSize: 200, flexGrow: 1 };
    const result = resolveLayoutProps(props);

    expect(result).toEqual({
      className: `${layoutStyles.paddingM} ${layoutStyles.inlineSize} ${layoutStyles.flexGrow}`,
      style: {
        '--vkui_internal--inline-size': '200px',
        '--vkui_internal--flex-grow': 1,
      },
    });
  });

  it('should ignore undefined values', () => {
    // Тестируем что происходит когда свойство не передано (undefined)
    const props: { padding?: PaddingProp; inlineSize: number } = { inlineSize: 100 };
    const result = resolveLayoutProps(props);

    expect(result).toEqual({
      className: layoutStyles.inlineSize,
      style: { '--vkui_internal--inline-size': '100px' },
    });
  });

  it('should handle string values that are not in predefined list', () => {
    const props = { padding: 'var(--custom-value)' };
    const result = resolveLayoutProps(props);

    expect(result).toEqual({
      className: layoutStyles.padding,
      style: { '--vkui_internal--padding': 'var(--custom-value)' },
    });
  });

  it('should handle CSS global keywords (inherit)', () => {
    const props = { padding: 'inherit' };
    const result = resolveLayoutProps(props);

    expect(result).toEqual({
      className: layoutStyles.paddingInherit,
      style: undefined,
    });
  });

  it('should handle CSS intrinsic keywords (auto)', () => {
    const props = { inlineSize: 'auto' };
    const result = resolveLayoutProps(props);

    expect(result).toEqual({
      className: layoutStyles.inlineSizeAuto,
      style: undefined,
    });
  });

  it('should handle mixed regular props and layout props', () => {
    const props = {
      'className': 'custom-class',
      'padding': 'm',
      'inlineSize': 100,
      'data-testid': 'test',
    };
    const result = resolveLayoutProps(props);

    expect(result).toEqual({
      'className': `${layoutStyles.paddingM} ${layoutStyles.inlineSize} custom-class`,
      'style': { '--vkui_internal--inline-size': '100px' },
      'data-testid': 'test',
    });
  });
});
