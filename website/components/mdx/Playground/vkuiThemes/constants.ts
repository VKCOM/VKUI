import { Platform, type PlatformType } from '@vkontakte/vkui';

export const VKUI_TOKENS_THEMES_BASE_URL = 'https://esm.cdn-vk.ru/@vkontakte/vkui-tokens@4/themes';
export const VKUI_TOKENS_THEMES_META_URL =
  'https://data.jsdelivr.com/v1/packages/npm/@vkontakte/vkui-tokens';

/**
 * Эти темы поддерживают только colorScheme="dark", но при этом не имеют постфикса `Dark`.
 */
export const INVERTED_THEME_NAME = new Map([
  ['workspaceLandings', 'workspaceLandingsDark'],
  ['calls', 'callsDark'],
  ['mycom', 'mycomDark'],
]);

export const IGNORE_TOKENS_WITH_PREFIX = ['octavius'];

export const DEFAULT_THEME_FOR_PLATFORM = {
  [Platform.ANDROID]: 'legoAndroid',
  [Platform.IOS]: 'legoIOS',
  [Platform.VKCOM]: 'legoWeb',
} as const;

export type DefaultThemeName = (typeof DEFAULT_THEME_FOR_PLATFORM)[PlatformType];

export const DEFAULT_THEME_NAMES: readonly string[] = Object.values(DEFAULT_THEME_FOR_PLATFORM);
