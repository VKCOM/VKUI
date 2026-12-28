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

const appearanceClassNames: Record<string, string> = {
  'custom': styles.appearanceCustom,
  'accent': styles.appearanceAccent,
  'neutral': styles.appearanceNeutral,
  'accent-green': styles.appearanceAccentGreen,
  'accent-red': styles.appearanceAccentRed,
};

const sizeClassNames = {
  s: styles.sizeS,
  m: styles.sizeM,
};

export interface CounterProps extends HTMLAttributesWithRootRef<HTMLSpanElement> {
  /**
   * Режим отображения счётчика.
   */
  mode?: 'primary' | 'contrast' | 'tertiary' | 'inherit' | undefined;

  /**
   * Внешний вид счётчика.
   */
  appearance?: 'accent' | 'neutral' | 'accent-green' | 'accent-red' | 'custom' | undefined;

  /**
   * Собственный цвет. Работает только при `appearance="custom"`.
   * - При `mode="primary"` меняет цвет фона.
   * - При `mode="contrast"` меняет цвет текста.
   * - При `mode="tertiary"` меняет цвет текста.
   * - При `mode="inherit"` игнорируется.
   */
  color?: string | undefined;
  /**
   * Размер счётчика.
   */
  size?: 's' | 'm' | undefined;
}

/**
 * @see https://vkui.io/components/counter
 */
export const Counter = ({
  mode = 'inherit',
  appearance: appearanceProp,
  color,
  size = 'm',
  children,
  className,
  style: styleProp,
  ...restProps
}: CounterProps): React.ReactNode => {
  const appearance = mode === 'inherit' ? undefined : appearanceProp || 'accent';
  let style: (React.CSSProperties & CSSCustomProperties<string | undefined>) | undefined;

  if (mode !== 'inherit' && appearance === 'custom' && color) {
    style =
      mode === 'primary'
        ? { '--vkui_internal--counter_background': color }
        : { '--vkui_internal--counter_foreground': color };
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
        !!appearance && appearanceClassNames[appearance],
        sizeClassNames[size],
        className,
      )}
      level={counterLevel}
    >
      {children}
    </CounterTypography>
  );
};
