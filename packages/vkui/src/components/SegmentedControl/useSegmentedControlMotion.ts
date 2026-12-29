import * as React from 'react';
import { useReducedMotion } from '../../lib/animation';
import { getWindow } from '../../lib/dom';
import { useIsomorphicLayoutEffect } from '../../lib/useIsomorphicLayoutEffect';

const easing = 'cubic-bezier(0.3, 0, 0.7, 1)';
const timing: KeyframeAnimationOptions = { duration: 330, fill: 'backwards' };

const restingThumb = { transform: 'scale(1)', opacity: 1, filter: 'blur(0px)' };

function translate(index: number, isRtl: boolean) {
  return `translateX(${index * (isRtl ? -100 : 100)}%)`;
}

export function useSegmentedControlMotion(index: number, optionCount: number, isRtl: boolean) {
  const sliderRef = React.useRef<HTMLDivElement>(null);
  const thumbRef = React.useRef<HTMLDivElement>(null);
  const selectedContentRef = React.useRef<HTMLSpanElement>(null);
  const previous = React.useRef({ index, optionCount, isRtl });
  const animations = React.useRef<Animation[]>([]);
  const reducedMotion = useReducedMotion();

  useIsomorphicLayoutEffect(() => {
    const from = previous.current;
    previous.current = { index, optionCount, isRtl };
    const slider = sliderRef.current;
    const thumb = thumbRef.current;

    if (
      reducedMotion !== false ||
      !slider ||
      !thumb ||
      typeof slider.animate !== 'function' ||
      from.index < 0 ||
      from.optionCount !== optionCount ||
      from.isRtl !== isRtl
    ) {
      animations.current.forEach((animation) => animation.cancel());
      animations.current = [];
      return;
    }

    if (from.index === index) {
      return;
    }

    let startPosition = translate(from.index, isRtl);
    let startAppearance: Keyframe = restingThumb;

    // Read the currently painted values before cancelling an interrupted transition.
    if (animations.current[0]?.playState === 'running') {
      const window = getWindow(slider);
      const { transform, opacity, filter } = window.getComputedStyle(thumb);
      startPosition = window.getComputedStyle(slider).transform;
      startAppearance = { transform, opacity, filter };
    }

    animations.current.forEach((animation) => animation.cancel());
    animations.current = [
      slider.animate([{ transform: startPosition }, { transform: translate(index, isRtl) }], {
        ...timing,
        easing,
      }),
      thumb.animate(
        [
          { ...startAppearance, easing },
          { transform: 'scale(0.5)', opacity: 0.35, filter: 'blur(15px)', offset: 0.5, easing },
          restingThumb,
        ],
        timing,
      ),
    ];

    const selectedContent = selectedContentRef.current;
    if (selectedContent) {
      animations.current.push(
        selectedContent.animate(
          [
            { filter: 'blur(0px)', easing },
            { filter: 'blur(2.6px)', offset: 0.5, easing },
            { filter: 'blur(0px)' },
          ],
          timing,
        ),
      );
    }
  }, [index, optionCount, isRtl, reducedMotion]);

  useIsomorphicLayoutEffect(
    () => () => {
      animations.current.forEach((animation) => animation.cancel());
    },
    [],
  );

  return { sliderRef, thumbRef, selectedContentRef };
}
