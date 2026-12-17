import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { baselineComponent } from '../../../testing/utils';
import { FlexItem } from './FlexItem';
import layoutStyles from '../../../styles/layout.module.css';

describe(FlexItem, () => {
  baselineComponent(FlexItem);

  it('should override flex prop with flexBasis', () => {
    render(
      <FlexItem data-testid="content" flex="grow" flexBasis={0}>
        Content
      </FlexItem>,
    );
    const content = screen.getByTestId('content');
    expect(content).toHaveClass(layoutStyles.flexBasis);
    expect(content).toHaveClass(layoutStyles.flexShrink);
    expect(content).toHaveClass(layoutStyles.flexGrow);

    expect(getComputedStyle(content).getPropertyValue('--vkui_internal--flex-grow')).toBe('1');
    expect(getComputedStyle(content).getPropertyValue('--vkui_internal--flex-shrink')).toBe('0');
    expect(getComputedStyle(content).getPropertyValue('--vkui_internal--flex-basis')).toBe('0px');
  });
});
