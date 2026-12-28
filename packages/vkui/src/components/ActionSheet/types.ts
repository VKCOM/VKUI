import type * as React from 'react';
import type { PlacementWithAuto } from '../../lib/floating/types/common';
import type { HasComponent, HasRender, HasRootRef } from '../../types';

export type ToggleRef = Element | null | undefined | React.RefObject<Element | null>;

type UseFocusTrapProps = {
  /**
   * Принудительно отключает захват фокуса.
   *
   * @default false
   */
  disabled?: boolean | undefined;
  /**
   * Управляет автофокусом при открытии всплывающего окна.
   * При `true` фокус переходит на первый элемент.
   * При `root` фокус переходит на корневой элемент.
   * @default true
   */
  autoFocus?: boolean | 'root' | undefined;
  /**
   * Управляет возвратом фокуса при закрытии всплывающего окна.
   * @default true
   */
  restoreFocus?: boolean | (() => boolean | HTMLElement) | undefined;
  /**
   * Задержка автофокуса в миллисекундах после открытия всплывающего окна.
   * @default 0
   */
  timeout?: number | undefined;
};

export interface SharedDropdownProps
  extends UseFocusTrapProps,
    Omit<React.AllHTMLAttributes<HTMLElement>, keyof UseFocusTrapProps>,
    HasRootRef<HTMLElement>,
    HasComponent,
    HasRender<HTMLElement> {
  /**
   * Состояние закрытия всплывающего окна.
   */
  closing: boolean;
  /**
   * Элемент, рядом с которым открывается всплывающее окно на компьютере.
   * Рекомендуем передавать `RefObject` с заданным `current`.
   */
  toggleRef: ToggleRef;
  /**
   * Положение всплывающего окна на компьютере.
   * Компонент сам выбирает положение окна. Это свойство задаёт предпочтительное направление.
   */
  placement?: PlacementWithAuto | undefined;
  /**
   * Отступ в пикселях.
   * */
  popupOffsetDistance?: number | undefined;
  /**
   * По умолчанию событие `onClick` не всплывает.
   */
  allowClickPropagation?: boolean | undefined;
  /**
   * Вызывается при нажатии клавиши `Escape`.
   */
  onClose?: VoidFunction | undefined;
}
