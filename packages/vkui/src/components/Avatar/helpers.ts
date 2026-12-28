import type { ImageBaseSize } from '../ImageBase/ImageBase';

const MAX_FONT_SIZE = 30;
const MAX_IMAGE_BASE_SIZE: ImageBaseSize = 96;
const RELATIVE_SIZE = MAX_FONT_SIZE / MAX_IMAGE_BASE_SIZE;

export type GetInitialsFontSizeType = (avatarSize: number) => number;

/**
 * По возможности выставляем размеры по дизайн-системе. Иначе высчитываем.
 */
export const getInitialsFontSize: GetInitialsFontSizeType = (avatarSize) => {
  if (avatarSize <= 16) {
    return 5;
  } else if (avatarSize <= 24) {
    return 8;
  } else if (avatarSize <= 32) {
    return 10;
  } else if (avatarSize <= 36) {
    return 13;
  } else if (avatarSize <= 44) {
    return 14;
  } else if (avatarSize <= 48) {
    return 17;
  } else if (avatarSize <= 56) {
    return 18;
  } else if (avatarSize <= 64) {
    return 21;
  } else if (avatarSize < 80) {
    return 26;
  } else if (avatarSize <= MAX_IMAGE_BASE_SIZE) {
    return MAX_FONT_SIZE;
  }

  const calculatedFontSize = Math.ceil(avatarSize * RELATIVE_SIZE);
  const evenFix = calculatedFontSize % 2;
  return calculatedFontSize + evenFix;
};

/**
 * Скругление аватара в зависимости от размера. Размеры от 72px используют радиус 21px.
 */
export const getAvatarBorderRadius = (size: number): number => {
  const radii = [
    [16, 5],
    [20, 6],
    [24, 7],
    [28, 8],
    [32, 9],
    [36, 11],
    [40, 12],
    [44, 13],
    [48, 15],
    [56, 17],
    [64, 19],
  ] as const;
  return radii.find(([maxSize]) => size <= maxSize)?.[1] ?? 21;
};

/**
 * Толщина обводки Stories и суммарный отступ изображения от края аватара.
 */
export const getAvatarStoryRingSizes = (size: number) => ({
  width: size >= 72 ? 3.6 : size >= 56 ? 2.8 : size >= 40 ? 2 : 1.6,
  gap: size >= 72 ? 6.8 : size >= 56 ? 5.2 : size >= 40 ? 3.6 : 1.2,
});
