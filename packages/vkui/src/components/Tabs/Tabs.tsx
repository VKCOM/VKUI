'use client';

import * as React from 'react';
import { classNames } from '@vkontakte/vkjs';
import { useConfigDirection } from '../../hooks/useConfigDirection';
import { useTabsNavigation } from '../../hooks/useTabsNavigation';
import type { HTMLAttributesWithRootRef } from '../../types';
import { RootComponent } from '../RootComponent/RootComponent';
import { TabsContext } from './TabsContext';
import { useTabsController } from './TabsController';
import { TabsControllerContext } from './TabsControllerContext';
import stylesGlobal from './Tabs.global.module.css';
import styles from './Tabs.module.css';
import fixedLayoutStylesGlobal from '../FixedLayout/FixedLayout.global.module.css';
import panelHeaderStylesGlobal from '../PanelHeader/PanelHeader.global.module.css';

export interface TabsProps extends HTMLAttributesWithRootRef<HTMLDivElement> {
  /**
   * Включает прокрутку контейнера до активной (`selected`) вкладки.
   * @since 5.10.0
   */
  withScrollToSelectedTab?: boolean | undefined;
  /**
   * Отвечает за горизонтальное выравнивание при прокрутке до активной вкладки.
   * @see [scrollIntoView](https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView)
   * @since 5.10.0
   */
  scrollBehaviorToSelectedTab?: ScrollIntoViewOptions['inline'] | undefined;
  /**
   * При `auto` вкладки выравниваются по содержимому и растягиваются внутри `HorizontalScroll`.
   * При `stretched` вкладки занимают всю доступную ширину, при `shrinked` сохраняют ширину по содержимому.
   */
  layoutFillMode?: 'auto' | 'stretched' | 'shrinked' | undefined;
  /**
   * Идентификатор выбранной вкладки. Задайте `id` каждому компоненту `TabsItem`.
   */
  selectedId?: string | undefined;
  /**
   * Идентификатор выбранной вкладки по умолчанию. Задайте `id` каждому компоненту `TabsItem`.
   */
  defaultSelectedId?: string | undefined;
  /**
   * Обработчик изменения выбранной вкладки. Задайте `id` каждому компоненту `TabsItem`.
   */
  onSelectedIdChange?: ((id: string) => void) | undefined;
}

/**
 * @see https://vkui.io/components/tabs
 */
export const Tabs = ({
  children,
  role = 'tablist',
  withScrollToSelectedTab,
  scrollBehaviorToSelectedTab = 'nearest',
  layoutFillMode = 'auto',
  selectedId,
  defaultSelectedId,
  onSelectedIdChange,
  ...restProps
}: TabsProps): React.ReactNode => {
  const controller = useTabsController({
    selectedId,
    defaultSelectedId,
    onSelectedIdChange,
  });
  const direction = useConfigDirection();
  const isTabFlow = role === 'tablist';

  const { tabsRef } = useTabsNavigation(isTabFlow, direction === 'rtl');

  const tabsContext = React.useMemo(
    () => ({
      layoutFillMode,
      withScrollToSelectedTab,
      scrollBehaviorToSelectedTab,
    }),
    [layoutFillMode, withScrollToSelectedTab, scrollBehaviorToSelectedTab],
  );

  return (
    <RootComponent
      {...restProps}
      baseClassName={classNames(
        panelHeaderStylesGlobal.panelHeaderTabsContent,
        fixedLayoutStylesGlobal.tabsHost,
        stylesGlobal.vkuiInternalTabs,
      )}
      role={role}
    >
      <div className={classNames(styles.in, fixedLayoutStylesGlobal.tabsIn)} ref={tabsRef}>
        <TabsContext.Provider value={tabsContext}>
          <TabsControllerContext.Provider value={controller}>
            {children}
          </TabsControllerContext.Provider>
        </TabsContext.Provider>
      </div>
    </RootComponent>
  );
};
