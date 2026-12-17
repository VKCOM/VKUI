'use client';

import type * as React from 'react';
import { classNames, hasReactNode, noop } from '@vkontakte/vkjs';
import { useFocusVisible } from '../../hooks/useFocusVisible';
import { useFocusVisibleClassName } from '../../hooks/useFocusVisibleClassName';
import { usePlatform } from '../../hooks/usePlatform';
import { callMultiple } from '../../lib/callMultiple';
import { COMMON_WARNINGS, warnOnce } from '../../lib/warnOnce';
import type { HasComponent, HasRender, HasRootRef } from '../../types';
import { RootComponent } from '../RootComponent/RootComponent';
import { Tappable } from '../Tappable/Tappable';
import { Footnote } from '../Typography/Footnote/Footnote';
import stylesGlobal from './TabbarItem.global.module.css';
import styles from './TabbarItem.module.css';

export interface TabbarItemProps
  extends Omit<React.AllHTMLAttributes<HTMLElement>, 'label'>,
    HasRootRef<HTMLElement>,
    HasComponent,
    HasRender<HTMLElement> {
  /**
   * Выбранное состояние компонента.
   */
  selected?: boolean | undefined;
  /**
   * Текст рядом с иконкой.
   */
  label?: React.ReactNode | undefined;
  /**
   * Индикатор над иконкой. Принимает `<Badge mode="prominent" />` или `<Counter size="s" mode="prominent" />`.
   */
  indicator?: React.ReactNode | undefined;
}

const warn = warnOnce('TabbarItem');

/**
 * @see https://vkui.io/components/epic#tabbar-item
 */
export const TabbarItem = ({
  children,
  selected,
  indicator,
  label,
  href,
  Component = href ? 'a' : 'button',
  disabled,
  onFocus: onFocusProp,
  onBlur: onBlurProp,
  ...restProps
}: TabbarItemProps): React.ReactNode => {
  const platform = usePlatform();

  if (process.env.NODE_ENV === 'development') {
    const hasAccessibleName = label || restProps['aria-label'] || restProps['aria-labelledby'];

    if (!hasAccessibleName) {
      warn(COMMON_WARNINGS.a11y[Component === 'a' ? 'link-name' : 'button-name'], 'error');
    }
  }

  const {
    focusVisible,
    onFocus: handleFocusVisibleOnFocus,
    onBlur: handleFocusVisibleOnBlur,
  } = useFocusVisible();
  const focusVisibleClassNames = useFocusVisibleClassName({
    focusVisible,
  });

  return (
    <RootComponent
      Component={Component}
      disabled={disabled}
      onFocus={callMultiple(handleFocusVisibleOnFocus, onFocusProp)}
      onBlur={callMultiple(handleFocusVisibleOnBlur, onBlurProp)}
      href={href}
      baseClassName={classNames(
        styles.host,
        stylesGlobal.tabbarItemHost,
        platform === 'ios' && styles.ios,
        platform === 'android' && classNames(styles.android, stylesGlobal.tabbarItemAndroid),
        selected && styles.selected,
      )}
      {...restProps}
    >
      <Tappable
        role="presentation"
        disabled={disabled}
        activeMode={platform === 'ios' ? styles.tappableActive : 'background'}
        activeEffectDelay={platform === 'ios' ? 0 : 300}
        hasHover={false}
        className={classNames(styles.tappable, focusVisibleClassNames)}
        onClick={noop}
        tabIndex={-1}
      />
      <div className={classNames(styles.in, stylesGlobal.tabbarItemIn)}>
        <div className={styles.icon}>
          {children}
          <div className={stylesGlobal.tabbarItemLabel}>{hasReactNode(indicator) && indicator}</div>
        </div>
        {label && (
          <Footnote
            Component="div"
            className={classNames(styles.label, stylesGlobal.tabbarItemTextLabel)}
            weight="2"
          >
            {label}
          </Footnote>
        )}
      </div>
    </RootComponent>
  );
};
