import type { ReactElement } from 'react';
import { classNames } from '@vkontakte/vkjs';
import { Tappable, type TappableOmitProps } from '../Tappable/Tappable';
import styles from './Link.module.css';

export interface LinkProps extends TappableOmitProps {
  /**
   * Иконка слева.
   */
  before?: ReactElement | undefined;
  /**
   * Иконка справа.
   */
  after?: ReactElement | undefined;
  /**
   * Отключает подчёркивание ссылки при наведении.
   */
  noUnderline?: boolean | undefined;
  /**
   * Включает состояние `visited`, чтобы пользователь мог отличить посещённую ссылку.
   */
  hasVisited?: boolean | undefined;
}

/**
 * @see https://vkui.io/components/link
 */
export const Link = ({
  before: beforeProp,
  after: afterProp,
  noUnderline,
  hasVisited,
  children,
  ...restProps
}: LinkProps): React.ReactNode => {
  const before = beforeProp ? <span className={styles.before}>{beforeProp}</span> : null;
  const after = afterProp ? <span className={styles.after}>{afterProp}</span> : null;

  return (
    <Tappable
      activeMode="opacity"
      hoverMode={styles.hover}
      focusVisibleMode="outside"
      DefaultComponent="span"
      {...restProps}
      baseClassName={classNames(
        styles.host,
        hasVisited && styles.hasVisited,
        !noUnderline && styles.withUnderline,
      )}
    >
      {before}
      {children}
      {after}
    </Tappable>
  );
};
