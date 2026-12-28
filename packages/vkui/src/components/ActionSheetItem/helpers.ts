/**
 * При нажатии на `ActionSheetItem` меню `ActionSheet` должно закрываться.
 * В режиме `selectable` используется нативный элемент `<input type="radio">`.
 * При перемещении стрелками между пунктами тоже возникает событие `click`, которое закрывает меню.
 * Поэтому нужно отличать нажатие от навигации стрелками.
 * @see https://github.com/facebook/react/issues/7407
 * @see https://github.com/VKCOM/VKUI/issues/6954
 */
export const isRealClickEvent = (event: React.MouseEvent) => {
  return event.type === 'click' && event.clientX !== 0 && event.clientY !== 0;
};
