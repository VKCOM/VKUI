import * as React from 'react';
import { classNames } from '@vkontakte/vkjs';
import { mergeStyle } from '../../helpers/mergeStyle';
import type { CSSCustomProperties, HTMLAttributesWithRootRef } from '../../types';
import { Caption } from '../Typography/Caption/Caption';
import { Headline } from '../Typography/Headline/Headline';
import styles from './Counter.module.css';
import panelHeaderButtonStylesGlobal from '../PanelHeaderButton/PanelHeaderButton.global.module.css';
import tabbarStylesGlobal from '../TabbarItem/TabbarItem.global.module.css';

const modeClassNames = {
  primary: styles.modePrimary,
  contrast: styles.modeContrast,
  tertiary: styles.modeTertiary,
  inherit: styles.modeInherit,
};

const priorityClassNames = {
  high: styles.priorityHigh,
  medium: styles.priorityMedium,
  low: styles.priorityLow,
  custom: styles.priorityCustom,
};

const sizeClassNames = {
  s: styles.sizeS,
  m: styles.sizeM,
  l: styles.sizeL,
};

export interface CounterProps extends Omit<HTMLAttributesWithRootRef<HTMLSpanElement>, 'color'> {
  /**
   * Режим отображения счётчика.
   */
  mode?: 'primary' | 'contrast' | 'tertiary' | 'inherit' | undefined;

  /**
   * Приоритет счётчика. В режиме `inherit` цвет задаёт родительский компонент.
   */
  priority?: 'high' | 'medium' | 'low' | 'custom' | undefined;

  /**
   * Собственный цвет. Работает только при `priority="custom"`.
   * - При `mode="primary"` меняет цвет фона.
   * - При `mode="contrast"` меняет цвет текста.
   * - При `mode="tertiary"` меняет цвет текста.
   * - При `mode="inherit"` игнорируется.
   */
  priorityCustomColor?: string | undefined;
  /**
   * Размер счётчика.
   */
  size?: 's' | 'm' | 'l' | undefined;
}

/**
 * @see https://vkui.io/components/counter
 */
export const Counter = ({
  mode = 'inherit',
  priority = 'high',
  priorityCustomColor,
  size = 'm',
  children,
  className,
  style: styleProp,
  ...restProps
}: CounterProps): React.ReactNode => {
  let style: (React.CSSProperties & CSSCustomProperties<string | undefined>) | undefined;

  if (mode !== 'inherit' && priority === 'custom' && priorityCustomColor) {
    style =
      mode === 'primary'
        ? { '--vkui_internal--counter_background': priorityCustomColor }
        : { '--vkui_internal--counter_foreground': priorityCustomColor };
  }

  if (React.Children.count(children) === 0) {
    return null;
  }

  const CounterTypography = size === 's' ? Caption : Headline;
  const counterLevel = size === 's' ? '1' : '2';

  return (
    <CounterTypography
      {...restProps}
      style={mergeStyle(style, styleProp)}
      Component="span"
      className={classNames(
        tabbarStylesGlobal.tabbarItemIndicatorCounter,
        panelHeaderButtonStylesGlobal.panelHeaderButtonCounter,
        styles.host,
        modeClassNames[mode],
        mode !== 'inherit' && priorityClassNames[priority],
        sizeClassNames[size],
        className,
      )}
      level={counterLevel}
    >
      {children}
    </CounterTypography>
  );
};
