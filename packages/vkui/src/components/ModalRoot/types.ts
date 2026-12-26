/* eslint-disable jsdoc/require-jsdoc */

import type { AppRootPortalProps } from '../AppRoot/AppRootPortal';

export type ModalRootActiveModal = string | null;

export type ModalRootCallbackFunction = (modalId: string) => void;

type ModalRootBaseProps = {
  /**
   * Открывает модальное окно с указанным `id`.
   */
  activeModal?: ModalRootActiveModal | undefined;

  /**
   * `data-testid` для маски.
   */
  modalOverlayTestId?: string | undefined;

  /**
   * Отключает автоматический перевод фокуса на контейнер диалогового окна при открытии.
   *
   * > В обработчике `onOpened` переведите фокус внутрь окна, иначе клавиша `Esc` не закроет его.
   */
  noFocusToDialog?: boolean | undefined;

  usePortal?: AppRootPortalProps['usePortal'] | undefined;
  /**
   * Вызывается в начале открытия активного модального окна. Получает его `id`.
   */
  onOpen?: ModalRootCallbackFunction | undefined;

  /**
   * Вызывается после открытия активного модального окна. Получает его `id`.
   */
  onOpened?: ModalRootCallbackFunction | undefined;

  /**
   * Вызывается в начале закрытия активного модального окна. Получает его `id`.
   */
  onClose?: ModalRootCallbackFunction | undefined;

  /**
   * Вызывается после закрытия активного модального окна. Получает его `id`.
   */
  onClosed?: ModalRootCallbackFunction | undefined;

  /**
   * Скрывает фон модального окна и отключает взаимодействие с ним.
   */
  disableModalOverlay?: boolean | undefined;

  /**
   * Отключает анимацию появления.
   */
  disableOpenAnimation?: boolean | undefined;
  /**
   * Отключает анимацию закрытия модального окна.
   */
  disableCloseAnimation?: boolean | undefined;
};

export interface ModalRootProps extends ModalRootBaseProps {
  children: React.ReactElement | Iterable<React.ReactElement>;
  onOverlayClosed?: (() => void) | undefined;
  onOverlayShowed?: (() => void) | undefined;
}

type ModalRootContextBaseInterface = {
  /**
   * Указывает, находится ли компонент внутри модального окна.
   */
  isInsideModal: boolean;
};

export interface ModalRootContextInterface
  extends ModalRootContextBaseInterface,
    ModalRootBaseProps {}

export interface UseModalRootContext extends ModalRootContextBaseInterface {
  activeModal?: string | null | undefined;
  onClose?: VoidFunction | undefined;
}
