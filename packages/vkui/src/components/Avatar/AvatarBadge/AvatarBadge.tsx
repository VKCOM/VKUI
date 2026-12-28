'use client';

import * as React from 'react';
import { classNames } from '@vkontakte/vkjs';
import { mergeStyle } from '../../../helpers/mergeStyle';
import { ImageBase, type ImageBaseBadgeProps, ImageBaseContext } from '../../ImageBase/ImageBase';
import styles from './AvatarBadge.module.css';

export interface AvatarBadgeProps extends Omit<ImageBaseBadgeProps, 'children'> {
  /**
   * Иконка или содержимое бейджа.
   */
  children?: ImageBaseBadgeProps['children'] | undefined;
  /**
   * Угол аватара, в котором отображается бейдж.
   */
  placement?: 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end' | undefined;
  /**
   * `custom` — квадратный бейдж 10px с текстурой и скруглением выбранного угла.
   */
  mode?: 'default' | 'custom' | undefined;
  /**
   * Адрес текстуры для бейджа в режиме `custom`.
   */
  src?: string | undefined;
}

const placementStyles = {
  'top-start': styles.topStart,
  'top-end': styles.topEnd,
  'bottom-start': styles.bottomStart,
  'bottom-end': styles.bottomEnd,
};

export const AvatarBadge = ({
  className,
  placement = 'bottom-end',
  mode = 'default',
  src,
  style,
  background,
  children,
  ...restProps
}: AvatarBadgeProps) => {
  const { size } = React.useContext(ImageBaseContext);
  if (mode === 'custom') {
    return (
      <ImageBase.FloatElement
        {...restProps}
        placement={placement}
        className={classNames(styles.custom, placementStyles[placement], className)}
        style={mergeStyle(
          src ? { backgroundImage: `url(${JSON.stringify(src)})` } : undefined,
          style,
        )}
      >
        {children}
      </ImageBase.FloatElement>
    );
  }
  return (
    <ImageBase.Badge
      {...restProps}
      background={background}
      style={style}
      className={classNames(
        styles.host,
        placement === 'bottom-end' ? size < 96 && styles.shifted : placementStyles[placement],
        className,
      )}
    >
      {children!}
    </ImageBase.Badge>
  );
};
