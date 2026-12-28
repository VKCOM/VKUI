'use client';

import * as React from 'react';
import { classNames } from '@vkontakte/vkjs';
import { useSyncHTMLWithBaseVKUIClasses } from '../../hooks/useSyncHTMLWithBaseVKUIClasses';
import { useSyncHTMLWithTokens } from '../../hooks/useSyncHTMLWithTokens';
import { AppRootContext } from './AppRootContext';
import { AppRootStyleContainer } from './AppRootStyleContainer/AppRootStyleContainer';
import { ElementScrollController, GlobalScrollController } from './ScrollContext';
import { useSafeAreaInsetsMemo } from './helpers';
import type {
  AppRootLayout,
  AppRootMode,
  AppRootScroll,
  AppRootUserSelectMode,
  SafeAreaInsets,
} from './types';
import styles from './AppRoot.module.css';

const layoutClassNames = {
  card: styles.layoutCard,
  plain: styles.layoutPlain,
};

export interface AppRootProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Режим встраивания.
   */
  mode?: AppRootMode | undefined;
  /**
   * - `global` (по умолчанию) — приложение VKUI прокручивается вместе со страницей.
   * - `contain` — приложение VKUI прокручивается независимо от страницы внутри `AppRoot`, например в модальном окне.
   *
   * Полезно при использовании `mode="embedded"`.
   */
  scroll?: AppRootScroll | undefined;
  /**
   * См. [документацию MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/env#values).
   */
  safeAreaInsets?: SafeAreaInsets | undefined;
  /**
   * Собственный корневой элемент портала.
   */
  portalRoot?: HTMLElement | React.RefObject<HTMLElement | null> | null | undefined;
  /**
   * Отключает рендер всплывающих компонентов в отдельном контейнере.
   */
  disablePortal?: boolean | undefined;
  /**
   * По умолчанию в режиме `mode="embedded"` контейнер задаёт систему координат для элементов
   * с `position: fixed` с помощью `transform: translate3d(0, 0, 0)`.
   *
   * Это свойство отключает такое поведение.
   */
  disableParentTransformForPositionFixedElements?: boolean | undefined;
  /**
   * Глобально задаёт тип оформления макета для компонентов
   * [Panel](https://vkui.io/components/panel) и [Group](https://vkui.io/components/group).
   */
  layoutMode?: AppRootLayout | undefined;
  /**
   * @deprecated Используйте `layoutMode`.
   */
  layout?: AppRootLayout | undefined;
  /**
   * Задаёт режим выделения текста для всего приложения.
   * Если режим не задан, VKUI запрещает выделять текст в приложениях,
   * запущенных в WebView. VKUI определяет их по свойству `isWebView` из [ConfigProvider](https://vkui.io/components/config-provider).
   *
   * - `enabled-with-pointer` — разрешает выделять текст только на устройствах с указателем, например мышью.
   * - `disabled` — запрещает выделять текст.
   * - `enabled` — разрешает выделять текст.
   *
   * @since 6.2.0
   */
  userSelectMode?: AppRootUserSelectMode | undefined;
  /**
   * По умолчанию в режиме `mode="full"` VKUI добавляет два класса.
   * - `.vkui` — элементу `<html>`.
   * - `.vkui__root` — контейнеру, в который монтируется VKUI.
   * Это свойство отключает автоматическое добавление классов.
   *
   * При серверном рендеринге (SSR) рекомендуем задать классы самостоятельно
   * и отключить их автоматическое добавление.
   */
  disableSettingVKUIClassesInRuntime?: boolean | undefined;
}

/**
 * @see https://vkui.io/components/app-root
 */
export const AppRoot = ({
  children,
  mode = 'full',
  scroll = 'global',
  portalRoot,
  disablePortal = false,
  disableParentTransformForPositionFixedElements,
  safeAreaInsets: safeAreaInsetsProp,
  layoutMode,
  layout,
  userSelectMode,
  disableSettingVKUIClassesInRuntime,
  className,
  ...props
}: AppRootProps): React.ReactNode => {
  const appRootRef = React.useRef<HTMLDivElement | null>(null);
  const resolvedLayoutMode = layoutMode ?? layout;

  const safeAreaInsets = useSafeAreaInsetsMemo(safeAreaInsetsProp);

  const contextValue = React.useMemo(
    () => ({
      appRoot: appRootRef,
      portalRoot,
      safeAreaInsets,
      embedded: mode === 'embedded',
      mode,
      disablePortal,
      layoutMode: resolvedLayoutMode,
      userSelectMode,
    }),
    [portalRoot, disablePortal, resolvedLayoutMode, mode, safeAreaInsets, userSelectMode],
  );

  /*
   * Вешаем класс токенов на html в режиме full.
   * Это необходимо, чтобы цвета html элемента и скроллбара соответствовали текущей цветовой схеме:
   * - фон html элемента виден, если пользователь оверскролит. Тогда возникает анимация bounce-эффекта и виден фон html элемента. Без токенов в черной теме будет выглядывать белый фон.
   * - цвет системного сколлбара зависит от color-sheme свойства, значение которого задётся токенами и должно быть выставлено именно на html элементе.
   * В режме SSR пользователи сами могу задать этот класс на html-элементе. главное, чтобы он соответствовал переданным platform и appearence свойствам.
   */
  useSyncHTMLWithTokens({ appRootRef, enable: mode === 'full' });
  /*
   * По умолчанию VKUI будет выставлять .vkui на html и .vkui__root на контейнере в режиме full.
   * В режиме embedded будет выставлять только .vkui__root и .vkui__root--embedded на контейнере.
   * В режиме partial мы классы не выставляем.
   */
  useSyncHTMLWithBaseVKUIClasses({
    appRootRef,
    mode,
    layoutMode: resolvedLayoutMode,
    enable: mode !== 'partial' && !disableSettingVKUIClassesInRuntime,
  });

  const ScrollController = React.useMemo(
    () => (scroll === 'contain' ? ElementScrollController : GlobalScrollController),
    [scroll],
  );

  return mode === 'partial' ? (
    <AppRootContext.Provider value={contextValue}>
      <ScrollController elRef={appRootRef}>{children}</ScrollController>
    </AppRootContext.Provider>
  ) : (
    <AppRootContext.Provider value={contextValue}>
      <AppRootStyleContainer
        getRootRef={appRootRef}
        className={classNames(
          className,
          styles.host,
          resolvedLayoutMode && layoutClassNames[resolvedLayoutMode],
          mode === 'embedded' && !disableParentTransformForPositionFixedElements
            ? styles.transformForPositionFixedElements
            : undefined,
        )}
        {...props}
      >
        <ScrollController elRef={appRootRef}>{children}</ScrollController>
      </AppRootStyleContainer>
    </AppRootContext.Provider>
  );
};
