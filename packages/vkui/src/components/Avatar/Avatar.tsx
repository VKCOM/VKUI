import { classNames } from '@vkontakte/vkjs';
import { mergeStyle } from '../../helpers/mergeStyle';
import { defineComponentDisplayNames } from '../../lib/react/defineComponentDisplayNames';
import type { CSSCustomProperties } from '../../types';
import { ImageBase, type ImageBaseProps } from '../ImageBase/ImageBase';
import { AvatarBadge, type AvatarBadgeProps } from './AvatarBadge/AvatarBadge';
import {
  AvatarBadgeWithPreset,
  type AvatarBadgeWithPresetProps,
} from './AvatarBadge/AvatarBadgeWithPreset';
import { AvatarIcon, type AvatarIconProps } from './AvatarIcon/AvatarIcon';
import { AvatarOverlay, type AvatarOverlayProps } from './AvatarOverlay/AvatarOverlay';
import { getAvatarBorderRadius, getAvatarStoryRingSizes, getInitialsFontSize } from './helpers';
import styles from './Avatar.module.css';

export type { AvatarBadgeProps, AvatarBadgeWithPresetProps, AvatarIconProps, AvatarOverlayProps };

const AVATAR_DEFAULT_SIZE = 96;

const storyRingStyles = {
  red: styles.storyRingRed,
  gray: styles.storyRingGray,
  blue: styles.storyRingBlue,
  green: styles.storyRingGreen,
  custom: styles.storyRingCustom,
};

export interface AvatarProps extends Omit<ImageBaseProps, 'widthSize' | 'heightSize'> {
  /**
   * Цвет обводки Stories. `custom` позволяет задать фон через `storyRingCustomBackground`.
   */
  storyRing?: keyof typeof storyRingStyles | undefined;
  /**
   * CSS-фон обводки при `storyRing="custom"`, например цвет или градиент.
   * По умолчанию используется декоративный штрихованный фон.
   */
  storyRingCustomBackground?: string | undefined;
  /**
   * Инициалы пользователя.
   *
   * > Если изображение не загрузится, вместо него появятся инициалы.
   *
   * > ⚠️ Инициалы имеют приоритет над `fallbackIcon`.
   */
  initials?: string | undefined;
}

/**
 * @see https://vkui.io/components/avatar
 */
export const Avatar: React.FC<AvatarProps> & {
  Badge: typeof AvatarBadge;
  BadgeWithPreset: typeof AvatarBadgeWithPreset;
  Icon: typeof AvatarIcon;
  Overlay: typeof AvatarOverlay;
  getInitialsFontSize: typeof getInitialsFontSize;
} = ({
  size = AVATAR_DEFAULT_SIZE,
  className,
  initials,
  fallbackIcon: fallbackIconProp,
  children,
  storyRing,
  storyRingCustomBackground,
  style,
  slotProps,
  ...restProps
}: AvatarProps) => {
  const borderRadius = getAvatarBorderRadius(size);
  const ringSizes = getAvatarStoryRingSizes(size);
  const avatarStyle: CSSCustomProperties = {
    '--vkui_internal--Avatar_border_radius': `${borderRadius}px`,
    '--vkui_internal--Avatar_story_ring_width': `${ringSizes.width}px`,
    '--vkui_internal--Avatar_story_ring_gap': `${ringSizes.gap}px`,
    '--vkui_internal--Avatar_image_inset': `${Math.max(1, ringSizes.gap - 0.8)}px`,
    '--vkui_internal--Avatar_image_radius': `${Math.max(4, borderRadius - 5)}px`,
  };
  const storyRingStyle: (React.CSSProperties & CSSCustomProperties) | undefined =
    storyRing === 'custom' && storyRingCustomBackground
      ? { '--vkui_internal--Avatar_story_ring_custom_background': storyRingCustomBackground }
      : undefined;

  const fallbackIcon = initials ? (
    <div
      className={styles.initials}
      style={{
        fontSize: getInitialsFontSize(size),
      }}
    >
      {initials}
    </div>
  ) : (
    fallbackIconProp
  );

  return (
    <ImageBase
      {...restProps}
      size={size}
      fallbackIcon={fallbackIcon}
      style={mergeStyle(avatarStyle, style)}
      slotProps={
        storyRing
          ? {
              ...slotProps,
              img: {
                ...slotProps?.img,
                className: classNames(styles.imageInset, slotProps?.img?.className),
              },
            }
          : slotProps
      }
      className={classNames(styles.host, className)}
    >
      {children}
      {storyRing && (
        <span
          aria-hidden="true"
          className={classNames(styles.storyRing, storyRingStyles[storyRing])}
          style={storyRingStyle}
        />
      )}
    </ImageBase>
  );
};

Avatar.Badge = AvatarBadge;
Avatar.BadgeWithPreset = AvatarBadgeWithPreset;
Avatar.Icon = AvatarIcon;
Avatar.Overlay = AvatarOverlay;
Avatar.getInitialsFontSize = getInitialsFontSize;

if (process.env.NODE_ENV !== 'production') {
  defineComponentDisplayNames(Avatar.Badge, 'Avatar.Badge');
  defineComponentDisplayNames(Avatar.BadgeWithPreset, 'Avatar.BadgeWithPreset');
  defineComponentDisplayNames(Avatar.Icon, 'Avatar.Icon');
  defineComponentDisplayNames(Avatar.Overlay, 'Avatar.Overlay');
}
