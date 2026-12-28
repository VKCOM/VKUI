import * as React from 'react';
import { classNames, hasReactNode } from '@vkontakte/vkjs';
import { defineComponentDisplayNames } from '../../lib/react/defineComponentDisplayNames';
import { animationVisibilityDelayStyles } from '../../styles/animationVisibilityDelay';
import type { HTMLAttributesWithRootRef } from '../../types';
import { RootComponent } from '../RootComponent/RootComponent';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden';
import { SpinnerAnimation } from './SpinnerAnimation';
import { SpinnerIcon } from './icons';
import styles from './Spinner.module.css';
import stylesDelay from '../../styles/animationVisibilityDelay.module.css';

const spinnerDiameters = {
  12: 8,
  16: 12.5,
  20: 16,
  24: 20,
  28: 26,
  32: 32,
  36: 36,
  48: 48,
  56: 56,
};

export interface SpinnerProps extends HTMLAttributesWithRootRef<HTMLSpanElement> {
  /**
   * Размер спиннера в пикселях.
   */
  size?: keyof typeof spinnerDiameters | undefined;
  /**
   * Отключение анимации.
   */
  disableAnimation?: boolean | undefined;
  /**
   * Задать цвет можно будет через свойство color родителя.
   */
  noColor?: boolean | undefined;
  /**
   * Задерживает отрисовку элемента на заданное количество миллисекунд.
   */
  visibilityDelay?: number | undefined;
}

/**
 * @see https://vkui.io/components/spinner
 */
// eslint-disable-next-line react/display-name -- используется defineComponentDisplayNames
export const Spinner = React.memo(
  ({
    size = 24,
    children = 'Загружается...',
    disableAnimation = false,
    noColor = false,
    visibilityDelay,
    ...restProps
  }: SpinnerProps) => {
    return (
      <RootComponent
        Component="span"
        role="status"
        {...restProps}
        baseClassName={classNames(
          styles.host,
          noColor && styles.noColor,
          visibilityDelay && stylesDelay.visibilityDelay,
        )}
        baseStyle={animationVisibilityDelayStyles(visibilityDelay)}
      >
        <SpinnerIcon size={size} diameter={spinnerDiameters[size]}>
          {disableAnimation ? null : <SpinnerAnimation center={size / 2} />}
        </SpinnerIcon>
        {hasReactNode(children) && <VisuallyHidden>{children}</VisuallyHidden>}
      </RootComponent>
    );
  },
);

if (process.env.NODE_ENV !== 'production') {
  defineComponentDisplayNames(Spinner, 'Spinner');
}
