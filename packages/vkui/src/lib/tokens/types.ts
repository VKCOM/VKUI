import type { PlatformType } from '../platform';

/**
 * `string` – это CSS селектор.
 *
 * @example
 * ```ts
 * const tokensClassNames = {
 *  light: 'vkui--legoAndroid--light',
 *  dark: 'vkui--legoAndroid--dark',
 * }
 * ```
 */
export type TokensClassNamesByAppearances = {
  light?: string | undefined;
  dark?: string | undefined;
};

/**
 * @example
 * ```ts
 * const tokensClassNames = {
 *  android: {
 *   light: 'vkui--legoAndroid--light',
 *   dark: 'vkui--legoAndroid--dark',
 *  },
 *  // ...
 * };
 * ```
 */
export type TokensClassNamesByPlatforms = {
  [P in PlatformType]?: TokensClassNamesByAppearances;
};

export type TokensClassNames = TokensClassNamesByPlatforms | TokensClassNamesByAppearances;
