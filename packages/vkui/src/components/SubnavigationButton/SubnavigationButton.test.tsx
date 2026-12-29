import { render, screen } from '@testing-library/react';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { baselineComponent } from '../../testing/utils';
import { SubnavigationButton, type SubnavigationButtonProps } from './SubnavigationButton';

describe('SubnavigationButton', () => {
  baselineComponent((props) => (
    <SubnavigationButton {...props}>Subnavigation Button</SubnavigationButton>
  ));

  it('excludes legacy props', () => {
    type LegacyProps = 'mode' | 'appearance' | 'size' | 'textLevel';
    expectTypeOf<Extract<keyof SubnavigationButtonProps, LegacyProps>>().toBeNever();
  });

  it('marks a selected link as current', () => {
    render(
      <SubnavigationButton href="/favorites" selected>
        Избранное
      </SubnavigationButton>,
    );

    const link = screen.getByRole('link', { current: true });
    expect(link).not.toHaveAttribute('aria-pressed');
    expect(link).not.toHaveAttribute('selected');
  });

  it('shows a zero counter on a pressed button', () => {
    render(
      <SubnavigationButton selected counter={0}>
        Фильтры
      </SubnavigationButton>,
    );

    expect(screen.getByRole('button', { pressed: true })).toHaveTextContent('Фильтры0');
  });
});
