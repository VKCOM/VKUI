'use client';

import type * as React from 'react';
import { Icon24Cancel } from '@vkontakte/icons';
import { classNames } from '@vkontakte/vkjs';
import { usePlatform } from '../../hooks/usePlatform';
import { getTextFromChildren } from '../../lib/children';
import type { HTMLAttributesWithRootRef } from '../../types';
import { IconButton } from '../IconButton/IconButton';
import { RootComponent } from '../RootComponent/RootComponent';
import { RemovableIos } from './RemovableIos';
import styles from './Removable.module.css';
import stylesFormItemGlobal from '../FormItem/FormItem.global.module.css';
import stylesIconButtonGlobal from '../IconButton/IconButton.global.module.css';

export interface RemovableProps {
  /**
   * Текст кнопки удаления ячейки. Только на iOS он виден на выезжающей кнопке.
   */
  removePlaceholder?: React.ReactNode | undefined;
  /**
   * Обработчик, срабатывающий при нажатии на контрол удаления.
   */
  onRemove?: ((e: React.MouseEvent, rootEl?: HTMLElement | null) => void) | undefined;
  /**
   * Атрибут `data-testid` кнопки, которая открывает кнопку удаления. Только для iOS.
   */
  toggleButtonTestId?: string | undefined;
  /**
   * Передаёт атрибут `data-testid` для кнопки удаления.
   */
  removeButtonTestId?: string | undefined;
  /**
   * Блокирует взаимодействие с компонентом.
   */
  disabled?: boolean | undefined;
}
/* eslint-disable jsdoc/require-jsdoc */
interface RemovableCommonOwnProps
  extends Pick<
    RemovableOwnProps,
    'noPadding' | 'children' | 'removeButtonTestId' | 'disabled' | 'indent'
  > {
  removePlaceholderString?: string | undefined;
  onRemoveClick: (e: React.MouseEvent) => void;
}
/* eslint-enable jsdoc/require-jsdoc */

const RemovableCommon = ({
  noPadding,
  children,
  removePlaceholderString,
  onRemoveClick,
  removeButtonTestId,
  disabled,
  indent,
}: RemovableCommonOwnProps) => {
  return (
    <div
      className={classNames(
        styles.content,
        stylesFormItemGlobal.removableContent,
        stylesIconButtonGlobal.iconButtonRemovableContent,
        !noPadding && styles.withPadding,
      )}
    >
      {typeof children === 'function' ? children({ isRemoving: false }) : children}

      {indent ? (
        <div className={classNames(styles.action, styles.indentation)} />
      ) : (
        <IconButton
          activeMode="opacity"
          hoverMode="opacity"
          className={classNames(styles.action, stylesFormItemGlobal.removableAction)}
          onClick={onRemoveClick}
          label={removePlaceholderString}
          data-testid={removeButtonTestId}
          disabled={disabled}
        >
          <Icon24Cancel role="presentation" />
        </IconButton>
      )}
      <span
        className={classNames(styles.offset, stylesFormItemGlobal.removableOffset)}
        aria-hidden
      />
    </div>
  );
};

export interface RemovableIosRenderProps {
  /**
   * Показывает, в каком состоянии находится `Removable` на iOS после нажатия на иконку удаления.
   * Нажатие на иконку не удаляет элемент сразу.
   * Содержимое сдвигается влево, а справа появляется кнопка «Удалить».
   * Пока содержимое сдвинуто, `isRemoving` равно `true`.
   */
  isRemoving: boolean;
}

interface RemovableOwnProps
  extends Omit<HTMLAttributesWithRootRef<HTMLDivElement>, 'children'>,
    RemovableProps {
  /**
   * Расположение кнопки удаления.
   */
  align?: 'start' | 'center' | undefined;
  /**
   * Скрывает кнопку, но оставляет отступ.
   * @since 5.4.0
   */
  indent?: boolean | undefined;
  /**
   * Убирает базовые отступы для базовой платформы.
   */
  noPadding?: boolean | undefined;
  /**
   * Содержимое. Можно передать функцию для отрисовки.
   */
  children?:
    | React.ReactNode
    | ((renderProps: RemovableIosRenderProps) => React.ReactNode)
    | undefined;
}

export const Removable = ({
  children,
  onRemove,
  removePlaceholder = 'Удалить',
  align = 'center',
  indent = false,
  toggleButtonTestId,
  removeButtonTestId,
  disabled,
  noPadding,
  ...restProps
}: RemovableOwnProps): React.ReactNode => {
  const platform = usePlatform();

  const onRemoveClick = (e: React.MouseEvent) => {
    e.preventDefault();
    onRemove?.(e);
  };

  const removePlaceholderString: string = getTextFromChildren(removePlaceholder);

  return (
    <RootComponent
      {...restProps}
      baseClassName={classNames(
        platform === 'ios' && styles.ios,
        align === 'start' && styles.alignStart,
        indent && styles.indent,
      )}
    >
      {platform === 'ios' ? (
        <RemovableIos
          onRemove={onRemoveClick}
          removePlaceholder={removePlaceholder}
          removePlaceholderString={removePlaceholderString}
          toggleButtonTestId={toggleButtonTestId}
          removeButtonTestId={removeButtonTestId}
          disabled={disabled}
          indent={indent}
        >
          {children}
        </RemovableIos>
      ) : (
        <RemovableCommon
          onRemoveClick={onRemoveClick}
          noPadding={noPadding}
          removeButtonTestId={removeButtonTestId}
          removePlaceholderString={removePlaceholderString}
          disabled={disabled}
          indent={indent}
        >
          {children}
        </RemovableCommon>
      )}
    </RootComponent>
  );
};
