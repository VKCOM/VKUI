import * as React from 'react';
import type { ActionSheetOnCloseReason } from './ActionSheet';

export type ActionType<T> = (event: React.MouseEvent<T>) => void;

export type ItemClickHandler<T extends Element = Element> = (options: {
  /**
   * Действие, которое выполняется после завершения анимации скрытия и вызова `onClose`.
   * К этому моменту значения некоторых полей объекта события, например `currentTarget`, уже не определены.
   * Если нужен объект события на момент нажатия, используйте `immediateAction`.
   */
  action: ActionType<T> | undefined;
  /**
   * В отличие от `action`, выполняется в момент нажатия.
   */
  immediateAction: ActionType<T> | undefined;
  /**
   * Закрывать ли `ActionSheet` автоматически.
   */
  autoClose: boolean;
  /**
   * Является ли элемент кнопкой отмены.
   */
  isCancelItem: boolean;
}) => (event: React.MouseEvent) => void;

export type ActionSheetContextType<T extends Element = Element> = {
  /**
   * Обработчик нажатия на элемент.
   */
  onItemClick?: ItemClickHandler<T> | undefined;
  /**
   * Обработчик закрытия `ActionSheet`.
   */
  onClose?: ((onCloseReason: ActionSheetOnCloseReason) => void) | undefined;
  /**
   * Режим отображения `ActionSheet`.
   */
  mode?: 'sheet' | 'menu' | undefined;
};

export const ActionSheetContext: React.Context<ActionSheetContextType<any>> = React.createContext(
  {},
);
