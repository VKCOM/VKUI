'use client';

import * as React from 'react';
import { Icon24ChevronCompactLeft, Icon24ChevronCompactRight } from '@vkontakte/icons';
import { useAdaptivity } from '../../hooks/useAdaptivity';
import { useConfigDirection } from '../../hooks/useConfigDirection';
import { type PaginationPageType, usePagination } from '../../hooks/usePagination';
import type { HasComponent, HTMLAttributesWithRootRef } from '../../types';
import { RootComponent } from '../RootComponent/RootComponent';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden';
import {
  type CustomPaginationNavigationButton,
  PaginationNavigationButton,
  type PaginationNavigationButtonProps,
} from './PaginationNavigationButton/PaginationNavigationButton';
import {
  type CustomPaginationPageButtonProps,
  PaginationPageButton,
} from './PaginationPage/PaginationPageButton';
import { PaginationPageEllipsis } from './PaginationPage/PaginationPageEllipsis';
import styles from './Pagination.module.css';

export interface PaginationProps extends Omit<HTMLAttributesWithRootRef<HTMLElement>, 'onChange'> {
  /**
   * Текущая страница.
   */
  currentPage?: number | undefined;
  /**
   * Количество страниц, которые всегда видны с каждой стороны от текущей страницы.
   */
  siblingCount?: number | undefined;
  /**
   * Количество страниц, которые всегда видны в начале и в конце списка.
   */
  boundaryCount?: number | undefined;
  /**
   * Общее количество страниц.
   */
  totalPages?: number | undefined;
  /**
   * Блокирует взаимодействие с компонентом.
   */
  disabled?: boolean | undefined;
  /**
   * Декоративный текст для кнопки навигации назад.
   *
   * > Note: Экранные дикторы будут использовать `prevButtonLabel`.
   */
  prevButtonCaption?: string | undefined;
  /**
   * Декоративный текст для кнопки навигации вперёд.
   *
   * > Note: Экранные дикторы будут использовать `nextButtonLabel`.
   */
  nextButtonCaption?: string | undefined;
  /**
   * Задаёт стиль отображения кнопок навигации.
   *
   * - `icon` — показывать только иконку;
   * - `caption` — показывать только подпись;
   * - `both` — показывать и иконку, и подпись.
   */
  navigationButtonsStyle?: PaginationNavigationButtonProps['style'] | undefined;
  /**
   * [a11y] Метка для обозначения блока навигации.
   */
  navigationLabel?: string | undefined;
  /**
   * Тип элемента отрисовки блока навигации.
   */
  navigationLabelComponent?: HasComponent['Component'] | undefined;
  /**
   * [a11y] Метка для кнопки навигации назад.
   */
  prevButtonLabel?: string | undefined;
  /**
   * [a11y] Метка для кнопки навигации вперёд.
   */
  nextButtonLabel?: string | undefined;
  /**
   * [a11y] Функция для переопределения и/или локализации метки кнопки страницы.
   *
   * > По возможности не задавайте это свойство.
   * > Компонент уже добавляет номер страницы в разметку,
   * > и этого достаточно для пользователей скринридеров.
   * > Дополнительный текст может оказаться избыточным,
   * > поскольку скринридер повторит его для каждой кнопки.
   */
  getPageLabel?: ((isCurrent: boolean) => string) | undefined;
  /**
   * Обработчик изменения выбранной страницы.
   */
  onChange?: ((page: number, event: React.MouseEvent<HTMLElement>) => void) | undefined;
  /**
   * Функция для кастомного рендера кнопок страниц.
   *
   * > Note: `CustomPaginationPageButtonProps` наследует API [Tappable](https://vkui.io/components/tappable).
   */
  renderPageButton?: ((props: CustomPaginationPageButtonProps) => React.ReactNode) | undefined;
  /**
   Функция для кастомного рендера кнопок навигации `prev` и `next`.
   *
   * > Note: `CustomPaginationNavigationButton` наследует API [Button](https://vkui.io/components/button).
   */
  renderNavigationButton?:
    | ((props: CustomPaginationNavigationButton) => React.ReactNode)
    | undefined;
  /**
   * Передаёт атрибут `data-testid` для кнопок страниц.
   */
  pageButtonTestId?: ((day: PaginationPageType | undefined, active: boolean) => string) | undefined;
  /**
   * Передаёт атрибут `data-testid` для кнопки `prev`.
   */
  prevButtonTestId?: string | undefined;
  /**
   * Передаёт атрибут `data-testid` для кнопки `next`.
   */
  nextButtonTestId?: string | undefined;
}

/**
 * @see https://vkui.io/components/pagination
 */
export const Pagination = ({
  currentPage = 1,
  siblingCount = 1,
  boundaryCount = 1,
  totalPages = 1,
  disabled,
  prevButtonCaption = 'Назад',
  nextButtonCaption = 'Вперёд',
  navigationButtonsStyle = 'icon',
  getPageLabel,
  navigationLabel = 'Страницы',
  navigationLabelComponent = 'h2',
  prevButtonLabel = 'Перейти на предыдущую страницу',
  nextButtonLabel = 'Перейти на следующую страницу',
  onChange,
  renderPageButton,
  pageButtonTestId,
  prevButtonTestId,
  nextButtonTestId,
  renderNavigationButton,
  ...resetProps
}: PaginationProps): React.ReactNode => {
  const direction = useConfigDirection();
  const isRtl = direction === 'rtl';
  const pages = usePagination({
    currentPage,
    totalPages,
    siblingCount,
    boundaryCount,
  });
  const isFirstPage = currentPage === 1;
  const isLastPage = currentPage === totalPages;
  const prevPage = isFirstPage ? undefined : currentPage - 1;
  const nextPage = isLastPage ? undefined : currentPage + 1;

  const handlePrevClick = React.useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      if (onChange && prevPage !== undefined) {
        onChange(prevPage, event);
      }
    },
    [prevPage, onChange],
  );

  const handleClick = React.useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      const page: string = event.currentTarget.dataset.page || '1';
      onChange?.(Number(page), event);
    },
    [onChange],
  );

  const handleNextClick = React.useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      if (onChange && nextPage !== undefined) {
        onChange(nextPage, event);
      }
    },
    [nextPage, onChange],
  );

  const { density } = useAdaptivity();

  const renderPages = React.useCallback(
    (page: PaginationPageType) => {
      const isCurrent = page === currentPage;
      const dataTestId = pageButtonTestId?.(page, isCurrent);

      switch (page) {
        case 'start-ellipsis':
        case 'end-ellipsis':
          return (
            <li key={page}>
              <PaginationPageEllipsis disabled={disabled} data-testid={dataTestId} />
            </li>
          );
        default: {
          return (
            <li key={page}>
              <PaginationPageButton
                getPageLabel={getPageLabel}
                isCurrent={isCurrent}
                onClick={handleClick}
                disabled={disabled}
                density={density}
                renderPageButton={renderPageButton}
                data-testid={dataTestId}
              >
                {page}
              </PaginationPageButton>
            </li>
          );
        }
      }
    },
    [currentPage, disabled, getPageLabel, handleClick, renderPageButton, density, pageButtonTestId],
  );

  const navigationLabelId = React.useId();

  return (
    <RootComponent
      Component="nav"
      role="navigation"
      aria-labelledby={navigationLabelId}
      {...resetProps}
    >
      <VisuallyHidden id={navigationLabelId} Component={navigationLabelComponent}>
        {navigationLabel}
      </VisuallyHidden>
      <ul className={styles.list}>
        <li className={styles.prevButtonContainer}>
          <PaginationNavigationButton
            type="prev"
            style={navigationButtonsStyle}
            caption={prevButtonCaption}
            Icon={isRtl ? Icon24ChevronCompactRight : Icon24ChevronCompactLeft}
            a11yLabel={prevButtonLabel}
            disabled={isFirstPage || disabled === true}
            onClick={handlePrevClick}
            data-page={prevPage}
            {...(prevButtonTestId !== undefined && { 'data-testid': prevButtonTestId })}
            {...(renderNavigationButton !== undefined && { renderNavigationButton })}
          />
        </li>
        {pages.map(renderPages)}
        <li className={styles.nextButtonContainer}>
          <PaginationNavigationButton
            type="next"
            style={navigationButtonsStyle}
            caption={nextButtonCaption}
            Icon={isRtl ? Icon24ChevronCompactLeft : Icon24ChevronCompactRight}
            a11yLabel={nextButtonLabel}
            disabled={isLastPage || disabled === true}
            onClick={handleNextClick}
            data-page={nextPage}
            {...(nextButtonTestId !== undefined && { 'data-testid': nextButtonTestId })}
            {...(renderNavigationButton !== undefined && { renderNavigationButton })}
          />
        </li>
      </ul>
    </RootComponent>
  );
};
