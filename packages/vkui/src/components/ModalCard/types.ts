import type { UIEvent } from 'react';
import type { NavIdProps } from '../../lib/getNavId';
import type { UseBottomSheetHandlers } from '../../lib/sheet';
import type { ModalCardBaseProps } from '../ModalCardBase/ModalCardBase';

export type ModalCardCloseReason =
  | 'click-overlay'
  | 'click-close-button'
  | 'escape-key'
  | 'swipe-down';

export interface ModalCardProps
  extends NavIdProps,
    Omit<ModalCardBaseProps, 'id' | 'onClose' | 'onTransitionEnd' | keyof UseBottomSheetHandlers> {
  /**
   * Состояние видимости.
   *
   * @default false
   */
  open?: boolean | undefined;
  /**
   * Сохранять ли компонент в DOM при `open={false}`.
   *
   * @default false
   */
  keepMounted?: boolean | undefined;
  /**
   * Отключает автоматический перевод фокуса на интерактивный элемент при открытии модального окна.
   *
   * > В обработчике `onOpened` переведите фокус внутрь окна, иначе клавиша `Esc` не закроет его.
   */
  noFocusToDialog?: boolean | undefined;
  /**
   * `data-testid` для оверлея.
   */
  modalOverlayTestId?: string | undefined;
  /**
   * Вызывается в начале открытия модального окна.
   */
  onOpen?: VoidFunction | undefined;
  /**
   * Вызывается после открытия модального окна.
   */
  onOpened?: VoidFunction | undefined;
  /**
   * Вызывается в начале закрытия модального окна.
   */
  onClose?: ((reason: ModalCardCloseReason, event?: UIEvent<HTMLElement>) => void) | undefined;
  /**
   * Вызывается после закрытия модального окна.
   */
  onClosed?: VoidFunction | undefined;
  /**
   * Позволяет отключить захват фокуса.
   *
   * Если поверх одного модального окна открывается другое, отключите захват фокуса, чтобы избежать конфликта двух `FocusTrap`.
   */
  disableFocusTrap?: boolean | undefined;
  /**
   * Скрывает фон модального окна и отключает взаимодействие с ним.
   */
  disableModalOverlay?: boolean | undefined;
  /**
   * Отключает анимацию открытия модального окна.
   */
  disableOpenAnimation?: boolean | undefined;
  /**
   * Отключает анимацию закрытия модального окна.
   */
  disableCloseAnimation?: boolean | undefined;
  /**
   * Управляет возвратом фокуса при закрытии всплывающего окна.
   * @default true
   */
  restoreFocus?: boolean | (() => boolean | HTMLElement) | undefined;
}
