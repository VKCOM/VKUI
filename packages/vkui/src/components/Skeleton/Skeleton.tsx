'use client';

import * as React from 'react';
import { classNames } from '@vkontakte/vkjs';
import { mergeStyle } from '../../helpers/mergeStyle';
import { useBooleanState } from '../../hooks/useBooleanState';
import { useConfigDirection } from '../../hooks/useConfigDirection';
import { useExternRef } from '../../hooks/useExternRef';
import { millisecondsInSecond } from '../../lib/date';
import { isElement, useDOM } from '../../lib/dom';
import { animationVisibilityDelayStyles } from '../../styles/animationVisibilityDelay';
import type { CSSCustomProperties, HTMLAttributesWithRootRef } from '../../types';
import { RootComponent } from '../RootComponent/RootComponent';
import styles from './Skeleton.module.css';
import stylesDelay from '../../styles/animationVisibilityDelay.module.css';

const CUSTOM_PROPERTY_GRADIENT_OFFSET = '--vkui_internal--skeleton_gradient_offset';

/**
 * Синхронизирует анимацию скелетонов с помощью временных отрезков.
 *
 * ## visibilitychange
 *
 * В синхронизацию не заложен механизм перехода на оптимизации браузеров при
 * переходе на другую вкладку, поскольку нет уверенности в реальности таких
 * кейсов со скелетонами. Если такой кейс принесут, необходимо обработать
 * событие `visibilitychange` используя функцию `syncAnimation`.
 *
 * Смотри https://developer.chrome.com/blog/page-lifecycle-api/.
 *
 * @param duration Длительность анимации в секундах.
 */
function useSkeletonSyncAnimation(disableAnimation: boolean, duration = 1.5) {
  const [isAnimationStarted, setIsAnimationStartedTrue, setIsAnimationStartedFalse] =
    useBooleanState();
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const syncAnimation = React.useCallback(() => {
    clearTimeout(timer.current);
    setIsAnimationStartedFalse();

    const durationInMilliseconds = duration * millisecondsInSecond;
    const delay = durationInMilliseconds - (performance.now() % durationInMilliseconds);

    timer.current = setTimeout(setIsAnimationStartedTrue, delay);

    return () => clearTimeout(timer.current);
  }, [duration, setIsAnimationStartedFalse, setIsAnimationStartedTrue]);

  React.useEffect(() => {
    if (disableAnimation) {
      setIsAnimationStartedFalse();
      return;
    }

    if (isAnimationStarted) {
      return;
    }

    return syncAnimation();
  }, [disableAnimation, isAnimationStarted, setIsAnimationStartedFalse, syncAnimation]);

  return isAnimationStarted;
}

/**
 * Привязывает градиент к видимой области окна при прокрутке.
 */
function useSkeletonGradientOffset(
  rootRef: React.RefObject<HTMLElement | null>,
  noAnimation: boolean,
  dir: SkeletonProps['dir'],
) {
  const { window } = useDOM();
  const configDirection = useConfigDirection();
  const [offset, setOffset] = React.useState('0px');

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el || !window || noAnimation) {
      return;
    }

    const updateOffset = () => {
      const { left, right } = el.getBoundingClientRect();
      const isRtl = window.getComputedStyle(el).direction === 'rtl';
      setOffset(`${isRtl ? right - window.innerWidth : -left}px`);
    };

    const { ownerDocument } = el;
    const handleScroll = ({ target }: Event) => {
      if (target === ownerDocument || (isElement(target) && target.contains(el))) {
        updateOffset();
      }
    };

    updateOffset();
    ownerDocument.addEventListener('scroll', handleScroll, { capture: true, passive: true });
    window.addEventListener('resize', updateOffset);
    return () => {
      ownerDocument.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', updateOffset);
    };
  }, [configDirection, dir, noAnimation, rootRef, window]);

  return offset;
}

export interface SkeletonProps
  extends HTMLAttributesWithRootRef<HTMLDivElement | HTMLSpanElement>,
    Pick<
      React.CSSProperties,
      | 'width'
      | 'height'
      | 'inlineSize'
      | 'blockSize'
      | 'maxWidth'
      | 'maxInlineSize'
      | 'borderRadius'
      | 'margin'
    > {
  /**
   * Начальный цвет анимации.
   */
  colorFrom?: string | undefined;

  /**
   * Финальный цвет анимации.
   */
  colorTo?: string | undefined;

  /**
   * Выключает анимацию, в результате чего показывается только один цвет.
   */
  noAnimation?: boolean | undefined;

  /**
   * Длительность анимации в секундах.
   */
  duration?: number | undefined;

  /**
   * Задерживает отрисовку элемента на заданное количество миллисекунд.
   */
  visibilityDelay?: number | undefined;
}

/**
 * > Старайтесь минимизировать количество заглушек на экране. Не каждый элемент
 * > на экране должен заменяться заглушкой.
 * >
 * > Текстовые блоки лучше сокращать до трёх строк. Ширина последней строки
 * > скелета вычисляется, как 75% от ширины текстового блока. Высота скелетона
 * > автоматически подстраивается под размер шрифта, поэтому идеально
 * > вписывается в слоты компонентов, которые обычно ожидают текст.
 *
 * @since 6.1.0
 *
 * @see https://vkui.io/components/skeleton
 *
 */
export const Skeleton = ({
  width,
  height,
  inlineSize,
  blockSize,
  maxWidth,
  maxInlineSize,
  borderRadius,
  children,
  colorFrom,
  colorTo,
  noAnimation = false,
  duration,
  margin,
  getRootRef,
  ref: refProp,
  visibilityDelay,
  ...restProps
}: SkeletonProps): React.ReactNode => {
  const rootRef = useExternRef(getRootRef, refProp);

  const disableAnimation = !useSkeletonSyncAnimation(noAnimation, duration);
  const gradientOffset = useSkeletonGradientOffset(rootRef, noAnimation, restProps.dir);

  const skeletonStyle: React.CSSProperties & CSSCustomProperties = {
    width,
    height,
    inlineSize,
    blockSize,
    maxWidth,
    maxInlineSize,
    borderRadius,
    margin,
    [CUSTOM_PROPERTY_GRADIENT_OFFSET]: gradientOffset,
  };

  if (colorFrom) {
    skeletonStyle['--vkui_internal--skeleton_color_from'] = colorFrom;
  }

  if (colorTo) {
    skeletonStyle['--vkui_internal--skeleton_color_to'] = colorTo;
  }

  if (Number.isFinite(duration)) {
    skeletonStyle['--vkui_internal--skeleton_animation_duration'] = `${duration}s`;
  }

  return (
    <RootComponent
      getRootRef={rootRef}
      Component="span"
      baseClassName={classNames(
        styles.host,
        disableAnimation && styles.disableAnimation,
        visibilityDelay && stylesDelay.visibilityDelay,
      )}
      baseStyle={mergeStyle(skeletonStyle, animationVisibilityDelayStyles(visibilityDelay))}
      {...restProps}
    >
      {children || <>&zwnj;</>}
    </RootComponent>
  );
};
