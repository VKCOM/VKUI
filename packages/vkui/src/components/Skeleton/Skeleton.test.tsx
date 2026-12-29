import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { baselineComponent } from '../../testing/utils';
import { Skeleton, type SkeletonProps } from './Skeleton';
import styles from './Skeleton.module.css';
import stylesDelay from '../../styles/animationVisibilityDelay.module.css';

describe('Skeleton', () => {
  baselineComponent(Skeleton);

  it.each<{
    props: Partial<SkeletonProps>;
    cssVariable?: string | undefined;
    expectedValue?: string | undefined;
    className?: string | undefined;
  }>([
    {
      props: {
        colorFrom: '#000',
      },
      cssVariable: '--vkui_internal--skeleton_color_from',
      expectedValue: '#000',
    },
    {
      props: {
        colorTo: '#fff',
      },
      cssVariable: '--vkui_internal--skeleton_color_to',
      expectedValue: '#fff',
    },
    {
      props: {
        duration: 100,
      },
      cssVariable: '--vkui_internal--skeleton_animation_duration',
      expectedValue: '100s',
    },
    {
      props: {
        noAnimation: true,
      },
      className: styles.disableAnimation,
    },
  ])(
    'should have $cssVariable = $expectedValue with props $props',
    ({ props, expectedValue, cssVariable, className }) => {
      render(<Skeleton {...props} data-testid="skeleton" />);
      expectedValue &&
        cssVariable &&
        expect(getComputedStyle(screen.getByTestId('skeleton')).getPropertyValue(cssVariable)).toBe(
          `${expectedValue}`,
        );
      className && expect(screen.getByTestId('skeleton')).toHaveClass(className);
    },
  );

  it('should delay visibility', () => {
    render(<Skeleton visibilityDelay={200} />);

    expect(document.querySelector(`.${stylesDelay.visibilityDelay}`)).not.toBeNull();
  });

  it('should update the gradient offset when a scroll container moves the skeleton', () => {
    render(
      <div data-testid="scroller">
        <Skeleton data-testid="skeleton" />
      </div>,
    );

    const scroller = screen.getByTestId('scroller');
    const skeleton = screen.getByTestId('skeleton');
    const getRect = vi.spyOn(skeleton, 'getBoundingClientRect');
    const property = '--vkui_internal--skeleton_gradient_offset';

    getRect.mockReturnValue(new DOMRect(2024, 0, 96, 96));
    fireEvent.scroll(scroller);
    expect(skeleton.style.getPropertyValue(property)).toBe('-2024px');

    getRect.mockReturnValue(new DOMRect(652, 0, 96, 96));
    fireEvent.scroll(scroller);
    expect(skeleton.style.getPropertyValue(property)).toBe('-652px');
  });
});
