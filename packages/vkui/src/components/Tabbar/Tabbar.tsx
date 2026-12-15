'use client';

import * as React from 'react';
import { classNames } from '@vkontakte/vkjs';
import { useRootRef } from '../../hooks/useExternRef';
import { usePlatform } from '../../hooks/usePlatform';
import type { HTMLAttributesWithRootRef } from '../../types';
import { EpicTabbarRefContext } from '../Epic/EpicContext';
import { RootComponent } from '../RootComponent/RootComponent';
import styles from './Tabbar.module.css';
import stylesGlobal from '../TabbarItem/TabbarItem.global.module.css';

export interface TabbarProps extends HTMLAttributesWithRootRef<HTMLDivElement> {
  /**
   * Флаг, который скрывает тень (Android) или границы (iOS).
   */
  plain?: boolean | undefined;
  /**
   * Задает расположение элементов (вертикальное/горизонтальное).
   */
  mode?: 'vertical' | 'horizontal' | 'auto' | undefined;
}

const getItemsLayoutClassName = (
  itemsLayout: TabbarProps['mode'],
  children: TabbarProps['children'],
): string => {
  switch (itemsLayout) {
    case 'horizontal':
      return stylesGlobal.vkuiInternalTabbarLayoutHorizontal;
    case 'vertical':
      return stylesGlobal.vkuiInternalTabbarLayoutVertical;
    default:
      return React.Children.count(children) > 2
        ? getItemsLayoutClassName('vertical', [])
        : getItemsLayoutClassName('horizontal', []);
  }
};

/**
 * @see https://vkui.io/components/epic#tabbar
 */
export const Tabbar = ({
  plain = false,
  mode,
  getRootRef,
  ref,
  ...restProps
}: TabbarProps): React.ReactNode => {
  const platform = usePlatform();
  const epicTabbarRef = React.useContext(EpicTabbarRefContext);
  const externalRootRef = useRootRef(getRootRef, ref);
  const rootRef = useRootRef(externalRootRef, epicTabbarRef);

  return (
    <RootComponent
      baseClassName={classNames(
        stylesGlobal.vkuiInternalTabbar,
        styles.host,
        platform === 'ios' && styles.ios,
        getItemsLayoutClassName(mode, restProps.children),
        !plain && styles.shadow,
      )}
      {...restProps}
      getRootRef={rootRef}
    />
  );
};
