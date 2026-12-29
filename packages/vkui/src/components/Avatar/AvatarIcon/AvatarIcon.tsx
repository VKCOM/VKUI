'use client';

import * as React from 'react';
import { mergeStyle } from '../../../helpers/mergeStyle';
import type { HTMLAttributesWithRootRef } from '../../../types';
import { getFallbackIconSizeByImageBaseSize, ImageBaseContext } from '../../ImageBase/ImageBase';
import { RootComponent } from '../../RootComponent/RootComponent';
import styles from './AvatarIcon.module.css';

export interface AvatarIconProps
  extends Omit<HTMLAttributesWithRootRef<HTMLSpanElement>, 'children'> {
  /**
   * Содержимое иконки или функция, получающая её размер по дизайн-системе.
   */
  children?:
    | React.ReactNode
    | ((size: ReturnType<typeof getFallbackIconSizeByImageBaseSize>) => React.ReactNode);
}

/**
 * Центрирует содержимое иконки в области, размер которой определяется размером Avatar.
 */
export const AvatarIcon = ({ style, children, ...restProps }: AvatarIconProps) => {
  const { size } = React.useContext(ImageBaseContext);
  const iconSize = getFallbackIconSizeByImageBaseSize(size);
  return (
    <RootComponent
      Component="span"
      {...restProps}
      baseClassName={styles.host}
      style={mergeStyle({ width: iconSize, height: iconSize }, style)}
    >
      {typeof children === 'function' ? children(iconSize) : children}
    </RootComponent>
  );
};
