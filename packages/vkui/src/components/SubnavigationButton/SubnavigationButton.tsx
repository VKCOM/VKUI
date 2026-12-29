'use client';

import type * as React from 'react';
import { Icon16Dropdown } from '@vkontakte/icons';
import { Button, type ButtonProps, type VKUIButtonProps } from '../Button/Button';

export interface SubnavigationButtonProps
  extends Omit<ButtonProps, keyof VKUIButtonProps | 'selected'>,
    Pick<ButtonProps, 'before' | 'counter' | 'after'> {
  /**
   * Выделяет кнопку текущего раздела или включённого фильтра.
   */
  selected?: boolean | undefined;
  /**
   * Добавляет стрелку после содержимого кнопки.
   */
  chevron?: boolean | undefined;
}

/**
 * @see https://vkui.io/components/subnavigation-bar#subnavigation-button
 */
export const SubnavigationButton = ({
  selected,
  after,
  chevron,
  ...restProps
}: SubnavigationButtonProps): React.ReactNode => {
  const isLink = restProps.href !== undefined;

  return (
    <Button
      aria-pressed={isLink ? undefined : selected}
      aria-current={isLink ? selected : undefined}
      {...restProps}
      size="m"
      mode={selected ? 'secondary' : 'outline'}
      stretched
      after={
        chevron ? (
          <>
            {after}
            <Icon16Dropdown />
          </>
        ) : (
          after
        )
      }
    />
  );
};
