'use client';

import * as React from 'react';
import { classNames } from '@vkontakte/vkjs';
import { getNavId, type NavIdProps } from '../../lib/getNavId';
import { warnOnce } from '../../lib/warnOnce';
import type { HTMLAttributesWithRootRef } from '../../types';
import { RootComponent } from '../RootComponent/RootComponent';
import { EpicTabbarBackdropContext, EpicTabbarRefContext } from './EpicContext';
import { ScrollSaver } from './ScrollSaver';
import stylesGlobal from './Epic.global.module.css';
import styles from './Epic.module.css';

export interface EpicProps extends HTMLAttributesWithRootRef<HTMLDivElement> {
  /**
   * Компонент Tabbar, который будет отображаться снизу.
   */
  tabbar?: React.ReactNode | undefined;
  /**
   * `id` активного окна.
   */
  activeStory: string;
  /**
   * Внутри `Epic` может находиться либо коллекция `Root`,
   * либо коллекция `View`. У каждого элемента коллекции должен быть уникальный `id`.
   */
  children: React.ReactElement | Iterable<React.ReactElement>;
}

const warn = warnOnce('Epic');

/**
 * @see https://vkui.io/components/epic
 */
export const Epic = ({
  activeStory,
  tabbar,
  children,
  ...restProps
}: EpicProps): React.ReactNode => {
  const [scroll] = React.useState(() => new Map<string, number>());
  const [tabbarElements, setTabbarElements] = React.useState<HTMLDivElement[]>([]);
  const registerTabbar = React.useCallback((element: HTMLDivElement | null) => {
    if (!element) {
      return;
    }
    setTabbarElements((elements) => [...elements, element]);
    return () => {
      setTabbarElements((elements) => elements.filter((item) => item !== element));
    };
  }, []);

  const story =
    (React.Children.toArray(children).find(
      (story) =>
        React.isValidElement(story) &&
        getNavId((story as React.ReactElement<NavIdProps>).props, warn) === activeStory,
    ) as Array<React.ReactElement<NavIdProps>> | undefined) ?? null;

  return (
    <RootComponent
      {...restProps}
      baseClassName={classNames(styles.host, tabbar && stylesGlobal.vkuiInternalEpicHasTabbar)}
    >
      <EpicTabbarBackdropContext.Provider value={tabbarElements}>
        <ScrollSaver
          key={activeStory}
          initialScroll={scroll.get(activeStory) || 0}
          saveScroll={(value) => {
            scroll.set(activeStory, value);
          }}
        >
          {story}
        </ScrollSaver>
      </EpicTabbarBackdropContext.Provider>
      <EpicTabbarRefContext.Provider value={registerTabbar}>{tabbar}</EpicTabbarRefContext.Provider>
    </RootComponent>
  );
};
