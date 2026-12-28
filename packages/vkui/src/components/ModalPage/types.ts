import type { CSSProperties, ReactNode, Ref, UIEvent } from 'react';
import type { NavIdProps } from '../../lib/getNavId';
import type { HTMLAttributesWithRootRef, LiteralUnion } from '../../types';

export type ModalPageCloseReason =
  | 'click-overlay'
  | 'click-close-button'
  | 'escape-key'
  | 'swipe-down';

type OmittedStyleAttribute = {
  /**
   * Дополнительные стили.
   */
  style?: Omit<CSSProperties, 'height' | 'maxWidth' | 'maxHeight'> | undefined;
};

export interface ModalPageProps
  extends NavIdProps,
    Omit<HTMLAttributesWithRootRef<HTMLDivElement>, 'id' | 'style'>,
    OmittedStyleAttribute {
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
   * Шапка модальной страницы, `<ModalPageHeader />`.
   */
  header?: ReactNode | undefined;
  /**
   * Подвал модальной страницы.
   *
   * ```tsx
   * <>
   *   <Separator />
   *   <Box padding="system">
   *     <Button>Кнопка</Button>
   *   </Box>
   * </>
   * ```
   */
  footer?: ReactNode | undefined;
  /**
   * Задаёт контенту максимальную ширину на десктопе.
   */
  size?: LiteralUnion<
    's' | 'm' | 'l' | 'auto' | 'fit-content' | 'max-content' | 'min-content',
    string | number
  >;
  /**
   * Задаёт модальному окну фиксированную высоту.
   * Передайте число в пикселях или строку, например `"50%"`.
   * В мобильной версии `settlingHeight` рассчитывается относительно заданной высоты `height`.
   */
  height?: string | number | undefined;
  /**
   * Начальная высота модальной страницы в процентах.
   *
   * > ⚠️ Следует использовать следующие значения: `25`, `50`, `75`, `100`.
   * > Значения ниже `25` заменяются на `25`, а значения выше `100` — на `100`.
   *
   * Игнорируется при включении `dynamicContentHeight`.
   */
  settlingHeight?: number | undefined;
  /**
   * Включите это свойство, если высота содержимого модальной страницы может измениться.
   */
  dynamicContentHeight?: boolean | undefined;
  /**
   * Отключает автоматический перевод фокуса на интерактивный элемент при открытии модального окна.
   *
   * > В обработчике `onOpened` переведите фокус внутрь окна, иначе клавиша `Esc` не закроет его.
   */
  noFocusToDialog?: boolean | undefined;
  /**
   * Скрывает кнопку закрытия. На iOS это удобно, если кнопка уже есть внутри модального окна.
   */
  hideCloseButton?: boolean | undefined;
  /**
   * `data-testid` для содержимого модального окна.
   */
  modalContentTestId?: string | undefined;
  /**
   * Возвращает DOM-элемент содержимого модального окна.
   */
  getModalContentRef?: Ref<HTMLDivElement> | undefined;
  /**
   * `data-testid` для оверлея.
   */
  modalOverlayTestId?: string | undefined;
  /**
   * `data-testid` для кнопки закрытия.
   */
  modalDismissButtonTestId?: string | undefined;
  /**
   * Текст для скринридера.
   */
  modalDismissButtonLabel?: string | undefined;
  /**
   * Запрещает закрывать модальную страницу смахиванием, клавишей `Esc` или нажатием на подложку.
   *
   * ⚠️ Пользователю может быть сложнее закрыть окно.
   */
  preventClose?: boolean | undefined;
  /**
   * Отключает раскрытие и закрытие панели в мобильном виде.
   */
  disableContentPanningGesture?: boolean | undefined;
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
  onClose?: ((reason: ModalPageCloseReason, event?: UIEvent<HTMLElement>) => void) | undefined;
  /**
   * Вызывается после закрытия модального окна.
   */
  onClosed?: VoidFunction | undefined;
  /**
   * Управляющие элементы под кнопкой закрытия.
   *
   * Доступно только в режиме `compact`. Рекомендуем размещать иконки размером 20 внутри `ModalOutsideButton`.
   *
   */
  outsideButtons?: React.ReactNode | undefined;
  /**
   * Управляет возвратом фокуса при закрытии всплывающего окна.
   * @default true
   */
  restoreFocus?: boolean | (() => boolean | HTMLElement) | undefined;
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
}
