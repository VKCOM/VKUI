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
 * Синхронизация не учитывает оптимизации браузера
 * при переключении вкладок. Пока неизвестно, влияет ли это
 * на анимацию скелетонов. Если проблема возникнет, нужно обработать
 * событие `visibilitychange` с помощью функции `syncAnimation`.
 *
 * Подробнее о [жизненном цикле страницы](https://developer.chrome.com/blog/page-lifecycle-api/).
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
   * Отключает анимацию. Остаётся один цвет.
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
 * > Используйте как можно меньше заглушек. Необязательно заменять
 * > каждый элемент на экране заглушкой.
 * >
 * > Текстовые блоки лучше сократить до трёх строк. Ширина последней строки
 * > скелетона составляет 75% ширины текстового блока. Высота скелетона
 * > автоматически подстраивается под размер шрифта, поэтому его можно
 * > использовать в слотах для текста.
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
