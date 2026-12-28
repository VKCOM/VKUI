'use client';

import type * as React from 'react';
import { classNames } from '@vkontakte/vkjs';
import type { HTMLAttributesWithRootRef } from '../../types';
import { RootComponent } from '../RootComponent/RootComponent';
import styles from './PopoutWrapper.module.css';

const stylesAlignX = {
  center: styles.alignXCenter,
  left: styles.alignXLeft,
  right: styles.alignXRight,
};

const stylesAlignY = {
  center: styles.alignYCenter,
  top: styles.alignYTop,
  bottom: styles.alignYBottom,
};

const stylesStrategy = {
  fixed: styles.fixed,
  absolute: styles.absolute,
  none: undefined,
};

export interface PopoutWrapperProps extends HTMLAttributesWithRootRef<HTMLDivElement> {
  /**
   * Позволяет сделать прозрачную подложку.
   */
  noBackground?: boolean | undefined;
  /**
   * Стратегия позиционирования:
   *
   * - `fixed`: у контейнера выставлен `position: fixed`
   * - `absolute`: у контейнера выставлен `position: absolute`
   * - `none`: у контейнера не выставлен `position`.
   *
   * @default 'fixed'
   */
  strategy?: 'fixed' | 'absolute' | 'none' | undefined;
  /**
   * Выравнивает контент по горизонтали.
   */
  alignX?: 'left' | 'center' | 'right' | undefined;
  /**
   * Выравнивает контент по вертикали.
   */
  alignY?: 'top' | 'center' | 'bottom' | undefined;
  /**
   * Плавно скрывает компонент.
   */
  closing?: boolean | undefined;
  /**
   * Задаёт `z-index` с помощью токена или числа.
   */
  zIndex?: number | string | undefined;
}

/**
 * @see https://vkui.io/components/popout-wrapper
 */
export const PopoutWrapper = ({
  alignY = 'center',
  alignX = 'center',
  closing = false,
  noBackground = false,
  strategy = 'fixed',
  children,
  onClick,
  zIndex = 'var(--vkui--z_index_popout)',
  ...restProps
}: PopoutWrapperProps): React.ReactNode => (
  <RootComponent
    {...restProps}
    baseClassName={classNames(
      styles.host,
      stylesAlignY[alignY],
      stylesAlignX[alignX],
      closing ? styles.closing : styles.opened,
      strategy && stylesStrategy[strategy],
      !noBackground && styles.masked,
    )}
    baseStyle={{ zIndex }}
  >
    <div className={styles.overlay} onClick={onClick} />
    {children}
  </RootComponent>
);
