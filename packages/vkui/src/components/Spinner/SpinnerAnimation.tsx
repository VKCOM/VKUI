'use client';
/* eslint-disable jsdoc/require-jsdoc */

import { useReducedMotion } from '../../lib/animation';

interface SpinnerAnimationProps {
  center: number;
}

export function SpinnerAnimation({ center }: SpinnerAnimationProps) {
  const isReducedMotion = useReducedMotion();

  if (isReducedMotion === undefined) {
    return null;
  }

  if (isReducedMotion) {
    return (
      <animate
        attributeName="opacity"
        keyTimes="0; 0.5; 1"
        values="1; 0.1; 1"
        begin="0s"
        dur="2s"
        repeatCount="indefinite"
      />
    );
  }

  return (
    <animateTransform
      attributeType="XML"
      attributeName="transform"
      type="rotate"
      from={`0 ${center} ${center}`}
      to={`360 ${center} ${center}`}
      dur="1s"
      repeatCount="indefinite"
    />
  );
}
