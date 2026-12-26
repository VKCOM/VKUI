'use client';

import * as React from 'react';
import { classNames } from '@vkontakte/vkjs';
import type { SwappedItemRange } from '../../hooks/useDraggableWithDomApi';
import { useExternRef } from '../../hooks/useExternRef';
import { usePlatform } from '../../hooks/usePlatform';
import type { HasRootRef } from '../../types';
import { Removable, type RemovableProps } from '../Removable/Removable';
import { SimpleCell, type SimpleCellProps } from '../SimpleCell/SimpleCell';
import { CellCheckbox, type CellCheckboxProps } from './CellCheckbox/CellCheckbox';
import { CellDragger } from './CellDragger/CellDragger';
import { DEFAULT_DRAGGABLE_LABEL } from './constants';
import styles from './Cell.module.css';
import stylesFormItemGlobal from '../FormItem/FormItem.global.module.css';

export interface CellProps
  extends Omit<SimpleCellProps, 'getRootRef' | 'ref'>,
    RemovableProps,
    HasRootRef<HTMLDivElement> {
  /**
   * Режим отображения ячейки:
   *
   * - `"removable"` — показывает кнопку удаления.
   * - `"selectable"` — показывает флажок для выбора.
   */
  mode?: 'removable' | 'selectable' | undefined;
  /**
   * В режиме перетаскивания нажатие на ячейку не вызывает `onClick`.
   */
  draggable?: boolean | undefined;
  /**
   * Имя для `input` в режиме `selectable`.
   */
  name?: string | undefined;
  /**
   * В режиме `selectable` определяет, выбрана ли управляемая ячейка.
   */
  checked?: boolean | undefined;
  /**
   * В режиме `selectable` определяет, выбрана ли неуправляемая ячейка по умолчанию.
   */
  defaultChecked?: boolean | undefined;
  /**
   * Обработчик, срабатывающий при завершении перетаскивания.
   * **Важно**. При перетаскивании порядок ячеек в DOM не меняется. Обработчик получает объект с полями `from` и `to`.
   * Поле `from` содержит исходный индекс ячейки, а `to` — новый.
   * В песочнице показано, как обновить список по этим индексам.
   */
  onDragFinish?: ((swappedItemRange: SwappedItemRange) => void) | undefined;
  /**
   * Текст для кнопки перетаскивания ячейки.
   */
  draggerLabel?: string | undefined;
  /**
   * Передаёт атрибут `data-testid` для кнопки перетаскивания ячейки.
   */
  draggerTestId?: string | undefined;
}

/**
 * @see https://vkui.io/components/cell
 */
export const Cell: React.FC<CellProps> & {
  Checkbox: typeof CellCheckbox;
} = ({
  mode,
  onRemove,
  removePlaceholder = 'Удалить',
  onDragFinish,
  before,
  after,
  disabled,
  draggable,
  Component: ComponentProps,
  onChange,
  name,
  value,
  checked,
  defaultChecked,
  getRootRef,
  ref: refProp,
  draggerLabel = DEFAULT_DRAGGABLE_LABEL,
  className,
  style,
  toggleButtonTestId,
  removeButtonTestId,
  draggerTestId,
  href: hrefProp,
  ...restProps
}: CellProps) => {
  const [dragging, setDragging] = React.useState(false);
  const selectable = mode === 'selectable';
  const removable = mode === 'removable';
  const Component = selectable ? 'label' : ComponentProps;
  const href = selectable ? undefined : hrefProp;

  const platform = usePlatform();

  const rootElRef = useExternRef(getRootRef, refProp);

  const dragger = draggable ? (
    <CellDragger
      elRef={rootElRef}
      className={classNames(styles.dragger, !before && !selectable && styles.controlNoBefore)}
      onDragStateChange={setDragging}
      onDragFinish={onDragFinish}
      data-testid={draggerTestId}
    >
      {draggerLabel}
    </CellDragger>
  ) : null;

  let checkbox;
  if (selectable) {
    const checkboxProps: CellCheckboxProps = {
      name,
      value,
      defaultChecked,
      checked,
      disabled,
      onChange,
    };
    checkbox = (
      <CellCheckbox
        className={classNames(styles.checkbox, !before && styles.controlNoBefore)}
        {...checkboxProps}
      />
    );
  }

  const hasActive = !disabled && !dragging;

  const cellClasses = classNames(
    styles.host,
    stylesFormItemGlobal.formItemChildHost,
    dragging && styles.dragging,
    platform === 'ios' && styles.ios,
    removable && styles.removable,
    removable && stylesFormItemGlobal.cellRemovable,
    platform === 'ios' && stylesFormItemGlobal.cellIos,
  );

  const simpleCellProps: SimpleCellProps = {
    hasActive: hasActive,
    hasHover: hasActive && !removable,
    disabled,
    href,
    ...restProps,
    className: styles.content,
    // чтобы свойство, если не определено, не присутствовало в
    // restProps явно как {'Component': undefined} и ниже не переопределяло
    // возможное значение commonProps.Component = 'a' при слиянии двух объектов, как
    // {...commonProps, ...restProps}
    ...(Component && { Component }),
    before: (
      <React.Fragment>
        {draggable && platform !== 'ios' && dragger}
        {selectable && checkbox}
        {before}
      </React.Fragment>
    ),
    after: (
      <React.Fragment>
        {draggable && platform === 'ios' && dragger}
        {after}
      </React.Fragment>
    ),
  };

  if (removable) {
    return (
      <Removable
        className={classNames(cellClasses, className)}
        style={style}
        getRootRef={rootElRef}
        removePlaceholder={removePlaceholder}
        onRemove={(e) => onRemove?.(e, rootElRef.current)}
        toggleButtonTestId={toggleButtonTestId}
        removeButtonTestId={removeButtonTestId}
        disabled={disabled}
      >
        {platform === 'ios' ? (
          ({ isRemoving }) => {
            return (
              <SimpleCell {...simpleCellProps} {...(isRemoving ? { onClick: undefined } : {})} />
            );
          }
        ) : (
          <SimpleCell {...simpleCellProps} />
        )}
      </Removable>
    );
  }

  return (
    <div className={classNames(cellClasses, className)} style={style} ref={rootElRef}>
      <SimpleCell {...simpleCellProps} />
    </div>
  );
};

Cell.Checkbox = CellCheckbox;
