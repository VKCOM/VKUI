'use client';

import * as React from 'react';
import type { ColorSchemeType } from '../../lib/colorScheme';
import type { Direction } from '../../lib/direction';
import { platform, type PlatformType } from '../../lib/platform';
import { DEFAULT_TOKENS_CLASS_NAMES } from '../../lib/tokens/constants';
import type { TokensClassNames } from '../../lib/tokens/types';

export interface ConfigProviderContextInterface {
  /**
   * Указывает, где открыто приложение — в WebView или в мобильном браузере.
   *
   * При `isWebView={true}` и `platform="ios"` в компоненте `View` доступна навигация смахиванием.
   */
  isWebView: boolean;
  /**
   * При `true` компонент `PanelHeader` игнорирует содержимое слота `after` и оставляет место
   * для плавающего элемента, например панели управления WebView.
   *
   * > Это правило не распространяется на `PanelHeader` внутри модальных окон
   * > VKUI.
   */
  hasCustomPanelHeaderAfter: boolean;
  /**
   * Задаёт минимальную ширину слота `after` в `PanelHeader` для плавающего элемента,
   * например панели управления WebView.
   *
   * Учитывается только при `hasCustomPanelHeaderAfter={true}`.
   *
   * @default 90
   */
  customPanelHeaderAfterMinWidth: number | string;
  /**
   * Тип цветовой схемы – `light` или `dark`.
   */
  colorScheme: ColorSchemeType | undefined;
  /**
   * Включена ли анимация переходов между экранами в `Root` и `View`.
   */
  transitionMotionEnabled: boolean;
  /**
   * Платформа.
   */
  platform: PlatformType;
  /**
   * CSS-классы, которые определяют набор токенов.
   *
   * - Используйте `{ light?: '<css_class>', dark?: '<css_class>' }`, чтобы задать для всех платформ одинаковый набор токенов для светлой и/или тёмной тем.
   * - Используйте `{ [key in 'android' | 'ios' | 'vkcom']?: '<css_class>' }`, чтобы задать для одной или нескольких платформ свой набор токенов.
   *
   * @default
   * {
   *   android: {
   *     light: 'vkui--legoAndroid--light',
   *     dark: 'vkui--legoAndroid--dark',
   *   },
   *   ios: {
   *     light: 'vkui--legoIOS--light',
   *     dark: 'vkui--legoIOS--dark',
   *   },
   *   vkcom: {
   *     light: 'vkui--legoWeb--light',
   *     dark: 'vkui--legoWeb--dark',
   *   }
   * }
   */
  tokensClassNames: TokensClassNames;
  /**
   * Строка с языковой меткой BCP 47.
   */
  locale: string;
  /**
   * Направление контента.
   *
   * Если вы задали направление, укажите такое же значение атрибута `dir` для дочернего элемента
   * или для всей страницы.
   *
   * @default Определяется по атрибуту `dir` элемента `body`.
   */
  direction: Direction | undefined;
}

export const ConfigProviderContext: React.Context<ConfigProviderContextInterface> =
  React.createContext<ConfigProviderContextInterface>({
    hasCustomPanelHeaderAfter: false,
    customPanelHeaderAfterMinWidth: 90,
    isWebView: false,
    transitionMotionEnabled: true,
    platform: platform(),
    colorScheme: undefined, // undefined обозначает что тема должна определиться автоматически
    tokensClassNames: DEFAULT_TOKENS_CLASS_NAMES,
    locale: 'ru',
    direction: undefined,
  });

export const useConfigProvider = (): ConfigProviderContextInterface =>
  React.useContext(ConfigProviderContext);

export function useConfigProviderContextMemo(config: ConfigProviderContextInterface) {
  const {
    isWebView,
    hasCustomPanelHeaderAfter,
    customPanelHeaderAfterMinWidth,
    colorScheme,
    transitionMotionEnabled,
    platform,
    tokensClassNames,
    locale,
    direction,
  } = config;

  return React.useMemo<ConfigProviderContextInterface>(() => {
    return {
      isWebView,
      hasCustomPanelHeaderAfter,
      customPanelHeaderAfterMinWidth,
      colorScheme,
      transitionMotionEnabled,
      platform,
      tokensClassNames,
      locale,
      direction,
    };
  }, [
    isWebView,
    hasCustomPanelHeaderAfter,
    customPanelHeaderAfterMinWidth,
    colorScheme,
    transitionMotionEnabled,
    platform,
    tokensClassNames,
    locale,
    direction,
  ]);
}
