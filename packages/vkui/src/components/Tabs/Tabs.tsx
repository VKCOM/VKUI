'use client';

import * as React from 'react';
import { classNames } from '@vkontakte/vkjs';
import { useConfigDirection } from '../../hooks/useConfigDirection';
import { usePlatform } from '../../hooks/usePlatform';
import { useTabsNavigation } from '../../hooks/useTabsNavigation';
import type { HTMLAttributesWithRootRef } from '../../types';
import { RootComponent } from '../RootComponent/RootComponent';
import { useTabsController } from './TabsController';
import { TabsControllerContext } from './TabsControllerContext';
import { TabsModeContext } from './TabsModeContext';
import stylesGlobal from './Tabs.global.module.css';
import styles from './Tabs.module.css';
import fixedLayoutStylesGlobal from '../FixedLayout/FixedLayout.global.module.css';
import groupStylesGlobal from '../Group/Group.global.module.css';
import panelHeaderStylesGlobal from '../PanelHeader/PanelHeader.global.module.css';

export interface TabsProps extends HTMLAttributesWithRootRef<HTMLDivElement> {
  /**
   * Режим отображения компонента.
   */
  mode?: 'default' | 'accent' | 'secondary' | undefined;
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
   * При `auto` вкладки равномерно занимают всю доступную ширину в двух случаях:
   *  - внутри `HorizontalScroll`,
   *  - при `mode="default"` и `platform !== 'VKCOM'`.
   * При `stretched` вкладки равномерно занимают всю ширину,
   * а при `shrinked` ширина каждой вкладки зависит от её содержимого.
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
  mode = 'default',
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
  const platform = usePlatform();
  const direction = useConfigDirection();
  const isTabFlow = role === 'tablist';
  const withGaps = mode === 'accent' || mode === 'secondary';

  const { tabsRef } = useTabsNavigation(isTabFlow, direction === 'rtl');

  const tabsModeContext = React.useMemo(
    () => ({
      mode,
      withGaps,
      layoutFillMode,
      withScrollToSelectedTab,
      scrollBehaviorToSelectedTab,
    }),
    [mode, withGaps, layoutFillMode, withScrollToSelectedTab, scrollBehaviorToSelectedTab],
  );

  return (
    <RootComponent
      {...restProps}
      baseClassName={classNames(
        groupStylesGlobal.groupTabsHost,
        mode === 'default' && groupStylesGlobal.groupTabsModeDefault,
        panelHeaderStylesGlobal.panelHeaderTabsContent,
        fixedLayoutStylesGlobal.tabsHost,
        stylesGlobal.vkuiInternalTabs,
        platform === 'vkcom' && stylesGlobal.vkuiInternalTabsVkcom,
        withGaps && classNames(styles.withGaps, stylesGlobal.vkuiInternalTabsWithGaps),
      )}
      role={role}
    >
      <div className={classNames(styles.in, fixedLayoutStylesGlobal.tabsIn)} ref={tabsRef}>
        <TabsModeContext.Provider value={tabsModeContext}>
          <TabsControllerContext.Provider value={controller}>
            {children}
          </TabsControllerContext.Provider>
        </TabsModeContext.Provider>
      </div>
    </RootComponent>
  );
};
