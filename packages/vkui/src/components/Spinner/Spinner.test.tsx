import { render } from '@testing-library/react';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { REDUCE_MOTION_MEDIA_QUERY } from '../../lib/animation';
import { baselineComponent, matchMediaMock } from '../../testing/utils';
import { Spinner } from './Spinner';
import stylesDelay from '../../styles/animationVisibilityDelay.module.css';

describe('Spinner', () => {
  baselineComponent(Spinner);

  it.each([12, 16, 20, 24, 28, 32, 36, 48, 56] as const)('renders a %i px icon', (size) => {
    const h = render(<Spinner size={size} disableAnimation />);
    const icon = h.getByRole('status').querySelector('svg');

    expect(icon).toHaveAttribute('width', String(size));
    expect(icon).toHaveAttribute('height', String(size));
  });

  describe.each(['reduce', 'not reduce'])('animation', (prefer) => {
    const reduced = prefer === 'reduce';
    beforeAll(() => {
      matchMediaMock(reduced ? REDUCE_MOTION_MEDIA_QUERY : undefined);
    });
    afterAll(() => {
      matchMediaMock(!reduced ? undefined : REDUCE_MOTION_MEDIA_QUERY);
    });

    it(`should ${prefer} motion`, () => {
      const h = render(<Spinner />);

      const svgEl = h.getByRole('status').querySelector('svg')!;

      if (reduced) {
        expect(svgEl.querySelector('animate')).toBeInTheDocument();
      } else {
        expect(svgEl.querySelector('animateTransform')).toBeInTheDocument();
      }
    });

    it('should disable animation', () => {
      const h = render(<Spinner disableAnimation />);

      const svgEl = h.getByRole('status').querySelector('svg')!;

      expect(svgEl.querySelector('animate')).not.toBeInTheDocument();
      expect(svgEl.querySelector('animateTransform')).not.toBeInTheDocument();
    });

    it('should delay visibility', () => {
      render(<Spinner visibilityDelay={200} />);

      expect(document.querySelector(`.${stylesDelay.visibilityDelay}`)).not.toBeNull();
    });
  });
});
