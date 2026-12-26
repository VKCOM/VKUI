import { classNames } from '@vkontakte/vkjs';
import { RootComponent, type RootComponentProps } from '../RootComponent/RootComponent';
import styles from './VisuallyHidden.module.css';

export type VisuallyHiddenProps<T> = RootComponentProps<T>;

/**
 * Визуально скрывает содержимое, но сохраняет его
 * доступным для ассистивных технологий. По умолчанию — `span`.
 *
 * @since 5.4.0
 * @see https://vkui.io/components/visually-hidden
 */
export const VisuallyHidden = <T,>({
  Component = 'span',
  ...restProps
}: VisuallyHiddenProps<T>): React.ReactNode => (
  <RootComponent
    Component={Component}
    baseClassName={classNames(styles.host, Component === 'input' && styles.focusableInput)}
    {...restProps}
  />
);
