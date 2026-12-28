import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { baselineComponent } from '../../testing/utils';
import { Badge } from './Badge';

describe('Badge', () => {
  baselineComponent(Badge);

  it('applies the custom color by default and only for the custom priority', () => {
    const color = '#a020f0';
    const { rerender } = render(<Badge data-testid="badge" priorityCustomColor={color} />);
    const badge = screen.getByTestId('badge');

    expect(badge).toHaveStyle({ backgroundColor: color });
    expect(badge).not.toHaveAttribute('priorityCustomColor');

    rerender(<Badge data-testid="badge" priority="high" priorityCustomColor={color} />);

    expect(badge.style.backgroundColor).toBe('');
    expect(badge).not.toHaveAttribute('priority');
  });

  it('preserves a background color set through style', () => {
    render(
      <Badge
        data-testid="badge"
        priority="custom"
        priorityCustomColor="#a020f0"
        style={{ backgroundColor: '#ff0000' }}
      />,
    );

    expect(screen.getByTestId('badge')).toHaveStyle({ backgroundColor: '#ff0000' });
  });
});
