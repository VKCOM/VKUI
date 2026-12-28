'use client';

import * as React from 'react';
import { useRootRef } from '../../hooks/useExternRef';
import { warnOnce } from '../../lib/warnOnce';
import type {
  AlignType,
  AnchorHTMLAttributesOnly,
  HasDataAttribute,
  HasRootRef,
} from '../../types';
import type { AppRootPortalProps } from '../AppRoot/AppRootPortal';
import { AppRootPortal } from '../AppRoot/AppRootPortal';
import { useScrollLock } from '../AppRoot/ScrollContext';
import type { ButtonProps } from '../Button/Button';
import { PopoutWrapper } from '../PopoutWrapper/PopoutWrapper';
import type { AlertActionProps } from './AlertAction';
import { AlertBase } from './AlertBase';

type AlertActionMode = 'cancel' | 'destructive' | 'default';

export type { AlertActionProps };

export type AlertCloseReason = 'click-overlay' | 'click-item' | 'escape-key' | 'click-close-button';

export interface AlertActionInterface
  extends Pick<ButtonProps, 'Component'>,
    AnchorHTMLAttributesOnly,
    HasDataAttribute {
  /**
   * Текст опции.
   */
  title: string;
  /**
   * Обработчик выбора опции. Если включено свойство `autoCloseDisabled`,
   * `action` получает объект с функцией `close`.
   * Вызовите её, чтобы закрыть окно вручную.
   */
  action?: ((args?: { close?: VoidFunction }) => void) | undefined;
  /**
   * По умолчанию при выборе опции `Alert` вызывает `onClose`.
   * Это свойство отключает автоматическое закрытие.
   */
  autoCloseDisabled?: boolean | undefined;
  /**
   * Режим отображения опции.
   */
  mode: AlertActionMode;
}

export interface AlertProps
  extends Omit<React.HTMLAttributes<HTMLElement>, 'title' | 'autoFocus'>,
    Pick<AppRootPortalProps, 'usePortal'>,
    HasRootRef<HTMLDivElement> {
  /**
   * Расположение действий по вертикали или горизонтали.
   */
  actionsLayout?: 'vertical' | 'horizontal' | undefined;
  /**
   * Тип выравнивания действий.
   */
  actionsAlign?: AlignType | undefined;
  /**
   * Список действий.
   */
  actions?: AlertActionInterface[] | undefined;
  /**
   * Функция для отрисовки действия.
   */
  renderAction?: ((props: AlertActionProps) => React.ReactNode) | undefined;
  /**
   * Заголовок модального окна.
   */
  title?: React.ReactNode | undefined;
  /**
   * Описание модального окна.
   */
  description?: React.ReactNode | undefined;
  /**
   * Обработчик закрытия модального окна.
   */
  onClose?: ((reason: AlertCloseReason) => void) | undefined;
  /**
   * Обработчик закрытия модального окна, срабатывающий после окончания анимации.
   */
  onClosed: VoidFunction;
  /**
   * Текст кнопки закрытия для ассистивных технологий.
   */
  dismissLabel?: string | undefined;
  /**
   * Расположение кнопки закрытия внутри или снаружи всплывающего окна.
   * Доступно только в режиме `compact`. На iOS кнопка не отображается.
   *
   * ⚠️ Значение `none` скрывает кнопку закрытия. Пользователю будет сложнее закрыть окно.
   */
  dismissButtonMode?: 'inside' | 'outside' | 'none' | undefined;
  /**
   * Передаёт атрибут `data-testid` для кнопки закрытия.
   */
  dismissButtonTestId?: string | undefined;
  /**
   * Передаёт атрибут `data-testid` для заголовка.
   */
  titleTestId?: string | undefined;
  /**
   * Передаёт атрибут `data-testid` для описания.
   */
  descriptionTestId?: string | undefined;
  /**
   * По умолчанию событие `onClick` не всплывает.
   */
  allowClickPropagation?: boolean | undefined;
  /**
   * Управляет возвратом фокуса при закрытии всплывающего окна.
   * @default true
   */
  restoreFocus?: boolean | (() => boolean | HTMLElement) | undefined;
  /**
   * Управляет автофокусом при открытии всплывающего окна.
   * При `true` фокус переходит на первый элемент.
   * При `root` фокус переходит на корневой элемент.
   * @default true
   */
  autoFocus?: boolean | 'root' | undefined;
}

const warn = warnOnce('Alert');

/**
 * @see https://vkui.io/components/alert
 */
export const Alert = ({
  usePortal,
  style,
  className,
  getRootRef: getRootRefProp,
  ref: refProp,
  onClose,
  ...restProps
}: AlertProps): React.ReactNode => {
  const getRootRef = useRootRef(getRootRefProp, refProp);
  const [closing, setClosing] = React.useState(false);

  const close = React.useCallback(() => {
    onClose?.('click-overlay');
    setClosing(true);
  }, [onClose]);

  useScrollLock();

  if (
    process.env.NODE_ENV === 'development' &&
    !restProps.title &&
    !restProps['aria-label'] &&
    !restProps['aria-labelledby']
  ) {
    warn(
      'Если "title" не используется, то необходимо задать либо "aria-label", либо "aria-labelledby" (см. правило axe aria-dialog-name)',
    );
  }

  return (
    <AppRootPortal usePortal={usePortal}>
      <PopoutWrapper
        className={className}
        closing={closing}
        style={style}
        onClick={close}
        getRootRef={getRootRef}
      >
        <AlertBase {...restProps} onClose={onClose} closing={closing} setClosing={setClosing} />
      </PopoutWrapper>
    </AppRootPortal>
  );
};
