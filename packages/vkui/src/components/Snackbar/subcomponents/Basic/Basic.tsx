'use client';

import type * as React from 'react';
import { classNames } from '@vkontakte/vkjs';
import { useAdaptivity } from '../../../../hooks/useAdaptivity';
import type { HTMLAttributesWithRootRef } from '../../../../types';
import { ColorSchemeProvider } from '../../../ColorSchemeProvider/ColorSchemeProvider';
import { RootComponent } from '../../../RootComponent/RootComponent';
import { Paragraph } from '../../../Typography/Paragraph/Paragraph';
import { Subhead } from '../../../Typography/Subhead/Subhead';
import styles from './Basic.module.css';

const stylesLayout = {
  none: styles.layoutNone,
  vertical: styles.layoutVertical,
  horizontal: styles.layoutHorizontal,
};

const densityClassNames = {
  none: styles.densityNone,
  regular: styles.densityRegular,
};

export interface BasicProps {
  /**
   * Элемент действия.
   * Не может использоваться одновременно с `subtitle`.
   */
  action?: React.ReactNode | undefined;

  /**
   * Содержимое справа, например иконка размером 24 × 24.
   */
  after?: React.ReactNode | undefined;

  /**
   * Расположение кнопки действия.
   * По умолчанию при наличии `after` или `subtitle` используется `vertical`.
   * В остальных случаях расположение зависит от ширины окна. Начиная с `smallTablet`
   * используется `vertical`, на более узких экранах — `horizontal`.
   */
  layout?: 'vertical' | 'horizontal' | undefined;

  /**
   * Можно передать следующие элементы:
   *  - цветную иконку размером 24 × 24 или 28 × 28 пикселей,
   *  - `<Avatar size={32} />`,
   *  - `<Image size={40} />`.
   */
  before?: React.ReactNode | undefined;

  /**
   * Задаёт стиль снекбара.
   */
  mode?: 'default' | 'dark' | undefined;

  /**
   * Дополнительная строка текста под `children`.
   * Не может использоваться одновременно с `action`.
   */
  subtitle?: React.ReactNode | undefined;
}

export interface SnackbarBasicProps extends HTMLAttributesWithRootRef<HTMLDivElement>, BasicProps {}

export function Basic({
  layout: layoutProps,
  action,
  after,
  before,
  mode,
  subtitle,
  children,
  ...restProps
}: SnackbarBasicProps): React.ReactNode {
  const { density = 'none' } = useAdaptivity();
  const layout = after || subtitle ? 'vertical' : 'none';

  const snackbar = (
    <RootComponent
      {...restProps}
      baseClassName={classNames(
        styles.body,
        stylesLayout[layoutProps || layout],
        density !== 'compact' && densityClassNames[density],
      )}
    >
      {before && <div className={styles.before}>{before}</div>}

      <div className={styles.content}>
        <Paragraph className={styles.contentText}>{children}</Paragraph>
        {subtitle && !action && <Subhead className={styles.contentSubtitle}>{subtitle}</Subhead>}

        {action && !subtitle && <div className={styles.action}>{action}</div>}
      </div>

      {after && <div className={styles.after}>{after}</div>}
    </RootComponent>
  );

  if (mode === 'dark') {
    return <ColorSchemeProvider value="dark">{snackbar}</ColorSchemeProvider>;
  }

  return snackbar;
}
