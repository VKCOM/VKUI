import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { baselineComponent } from '../../testing/utils';
import { Card } from './Card';

describe('Card', () => {
  baselineComponent(Card);

  it('renders a div by default', () => {
    const { container } = render(<Card />);

    expect(container.firstElementChild?.tagName).toBe('DIV');
  });
});
