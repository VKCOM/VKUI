import type * as React from 'react';
import type { HTMLAttributesWithRootRef } from '../../types';
import { RootComponent } from '../RootComponent/RootComponent';
import styles from './Mark.module.css';

export type MarkProps = HTMLAttributesWithRootRef<HTMLDivElement>;

/**
 * Выделяет фрагменты текста,
 * например найденные слова или часть цитаты.
 *
 * @since 6.1.0
 * @see https://vkui.io/components/mark
 */
export const Mark = (props: MarkProps): React.ReactNode => (
  <RootComponent baseClassName={styles.host} Component="mark" {...props} />
);
