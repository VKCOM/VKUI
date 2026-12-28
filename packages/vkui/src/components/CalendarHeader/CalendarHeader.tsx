'use client';

import type { ChangeEvent } from 'react';
import * as React from 'react';
import {
  Icon12Dropdown,
  Icon20ChevronLeftOutline,
  Icon20ChevronRightOutline,
} from '@vkontakte/icons';
import { classNames } from '@vkontakte/vkjs';
import { useConfigDirection } from '../../hooks/useConfigDirection';
import { useLocale } from '../../hooks/useLocale';
import { ViewWidth } from '../../lib/adaptivity';
import { DEFAULT_MAX_YEAR, DEFAULT_MIN_YEAR, getMonths, getYears } from '../../lib/calendar';
import { addMonths, setMonth, setYear, subMonths } from '../../lib/date';
import { cacheDateTimeFormat } from '../../lib/intlCache';
import type { HTMLAttributesWithRootRef } from '../../types';
import { AdaptivityProvider } from '../AdaptivityProvider/AdaptivityProvider';
import { CustomSelect, type SelectProps } from '../CustomSelect/CustomSelect';
import { RootComponent } from '../RootComponent/RootComponent';
import { Tappable } from '../Tappable/Tappable';
import { Paragraph } from '../Typography/Paragraph/Paragraph';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden';
import stylesGlobal from './CalendarHeader.global.module.css';
import styles from './CalendarHeader.module.css';

const formatterDateTimeFormatOptions = {
  year: 'numeric',
  month: 'long',
} as const;

const formatterDateTimeFormat = /*#__PURE__*/ cacheDateTimeFormat();

const monthDateTimeFormatOptions = {
  month: 'long',
} as const;

const monthDateTimeFormat = /*#__PURE__*/ cacheDateTimeFormat();

const yearDateTimeFormatOptions = {
  year: 'numeric',
} as const;

const yearDateTimeFormat = /*#__PURE__*/ cacheDateTimeFormat();

type ArrowMonthProps = Omit<React.AllHTMLAttributes<HTMLElement>, 'onClick' | 'aria-label'>;

export type CalendarHeaderTestsProps = {
  /**
   * Передаёт атрибут `data-testid` для списка выбора месяца в заголовке календаря.
   */
  monthDropdownTestId?: string | ((monthIndex: number) => string) | undefined;
  /**
   * Передаёт атрибут `data-testid` для списка выбора года в заголовке календаря.
   */
  yearDropdownTestId?: string | ((year: number) => string) | undefined;
  /**
   * Передаёт атрибут `data-testid` для кнопки перехода к следующему месяцу в заголовке календаря.
   */
  nextMonthButtonTestId?: string | undefined;
  /**
   * Передаёт атрибут `data-testid` для кнопки перехода к предыдущему месяцу в заголовке календаря.
   */
  prevMonthButtonTestId?: string | undefined;
};

export interface CalendarHeaderProps
  extends Omit<HTMLAttributesWithRootRef<HTMLDivElement>, 'onChange'>,
    CalendarHeaderTestsProps {
  /**
   * Отображаемая дата.
   */
  viewDate: Date;
  /**
   * Скрывает иконку для переключения на предыдущий месяц.
   */
  prevMonthHidden?: boolean | undefined;
  /**
   * Скрывает иконку для переключения на следующий месяц.
   */
  nextMonthHidden?: boolean | undefined;
  /**
   * Отключает выбор месяца и года через выпадающие списки.
   */
  disablePickers?: boolean | undefined;
  /**
   * `aria-label` для кнопки предыдущего месяца.
   */
  prevMonthLabel?: string | undefined;
  /**
   * `aria-label` для кнопки следующего месяца.
   */
  nextMonthLabel?: string | undefined;
  /**
   * `aria-label` для селектора месяца.
   */
  changeMonthLabel?: string | undefined;
  /**
   * `aria-label` для селектора года.
   */
  changeYearLabel?: string | undefined;
  /**
   * Кастомная иконка для кнопки предыдущего месяца.
   */
  prevMonthIcon?: React.ReactNode | undefined;
  /**
   * Кастомная иконка для кнопки следующего месяца.
   */
  nextMonthIcon?: React.ReactNode | undefined;
  /**
   * Дополнительные свойства для кнопки предыдущего месяца.
   */
  prevMonthProps?: ArrowMonthProps | undefined;
  /**
   * Дополнительные свойства для кнопки следующего месяца.
   */
  nextMonthProps?: ArrowMonthProps | undefined;
  /**
   * Функция для проверки блокировки месяца.
   */
  isMonthDisabled?: ((monthNumber: number, year?: number) => boolean) | undefined;
  /**
   * Функция для проверки блокировки года.
   */
  isYearDisabled?: ((yearNumber: number) => boolean) | undefined;
  /**
   * Обработчик изменения отображаемой даты.
   */
  onChange: (viewDate: Date) => void;
  /**
   * Обработчик перехода к следующему месяцу по нажатию кнопки.
   */
  onNextMonth?: (() => void) | undefined;
  /**
   * Обработчик перехода к предыдущему месяцу по нажатию кнопки.
   */
  onPrevMonth?: (() => void) | undefined;
}

export const CalendarHeader = ({
  viewDate,
  onChange,
  prevMonthHidden: prevMonthHiddenProp = false,
  nextMonthHidden: nextMonthHiddenProp = false,
  disablePickers = false,
  onNextMonth,
  onPrevMonth,
  prevMonthProps = {},
  nextMonthProps = {},
  prevMonthLabel = 'Предыдущий месяц',
  nextMonthLabel = 'Следующий месяц',
  changeMonthLabel = 'Изменить месяц',
  changeYearLabel = 'Изменить год',
  prevMonthIcon = (
    <Icon20ChevronLeftOutline className={styles.navIconAccent} width={30} height={30} />
  ),
  nextMonthIcon = (
    <Icon20ChevronRightOutline className={styles.navIconAccent} width={30} height={30} />
  ),
  isMonthDisabled,
  isYearDisabled,
  monthDropdownTestId,
  yearDropdownTestId,
  prevMonthButtonTestId,
  nextMonthButtonTestId,
  ...restProps
}: CalendarHeaderProps): React.ReactNode => {
  const locale = useLocale();
  const direction = useConfigDirection();

  const onMonthsChange = React.useCallback(
    (_: ChangeEvent<HTMLSelectElement>, newValue: SelectProps['value']) =>
      onChange(setMonth(viewDate, Number(newValue))),
    [onChange, viewDate],
  );
  const onYearChange = React.useCallback(
    (_: ChangeEvent<HTMLSelectElement>, newValue: SelectProps['value']) =>
      onChange(setYear(viewDate, Number(newValue))),
    [onChange, viewDate],
  );

  const currentYear = viewDate.getFullYear();
  const currentMonth = viewDate.getMonth();

  const months = React.useMemo(
    () =>
      getMonths(locale).map(({ value, label }) => ({
        value,
        label: <span className={styles.month}>{label}</span>,
        disabled: isMonthDisabled && isMonthDisabled(value),
      })),
    [locale, isMonthDisabled],
  );

  const years = React.useMemo(
    () =>
      getYears(currentYear, 100).map((year) => ({
        ...year,
        disabled: isYearDisabled && isYearDisabled(year.value),
      })),
    [currentYear, isYearDisabled],
  );

  const formatter = formatterDateTimeFormat(locale, formatterDateTimeFormatOptions);

  const { className: prevMonthClassName, ...restPrevMonthProps } = prevMonthProps;
  const { className: nextMonthClassName, ...restNextMonthProps } = nextMonthProps;

  let nextMonthHidden =
    nextMonthHiddenProp || (currentMonth === 11 && currentYear === DEFAULT_MAX_YEAR);
  if (isMonthDisabled && !nextMonthHidden) {
    nextMonthHidden = isMonthDisabled(
      currentMonth === 11 ? 0 : currentMonth + 1,
      currentMonth === 11 ? Math.min(currentYear + 1, DEFAULT_MAX_YEAR) : currentYear,
    );
  }

  let prevMonthHidden =
    prevMonthHiddenProp || (currentMonth === 0 && currentYear === DEFAULT_MIN_YEAR);
  if (isMonthDisabled && !prevMonthHidden) {
    prevMonthHidden = isMonthDisabled(
      currentMonth === 0 ? 11 : currentMonth - 1,
      currentMonth === 0 ? Math.max(currentYear - 1, DEFAULT_MIN_YEAR) : currentYear,
    );
  }

  const stopPropogationOfEscapeKeyboardEventWhenSelectIsOpen = React.useCallback(
    (event: React.KeyboardEvent, isOpen: boolean) => {
      if (isOpen && event.key === 'Escape') {
        event.stopPropagation();
      }
    },
    [],
  );

  return (
    <RootComponent baseClassName={styles.host} {...restProps}>
      {!prevMonthHidden && (
        <AdaptivityProvider viewWidth={ViewWidth.SMALL_TABLET}>
          <Tappable
            baseClassName={classNames(styles.navIcon, styles.navIconPrev, prevMonthClassName)}
            onClick={onPrevMonth}
            data-testid={prevMonthButtonTestId}
            {...restPrevMonthProps}
          >
            <VisuallyHidden>
              {prevMonthLabel}, {formatter.format(subMonths(viewDate, 1))}
            </VisuallyHidden>
            {direction === 'ltr' ? prevMonthIcon : nextMonthIcon}
          </Tappable>
        </AdaptivityProvider>
      )}
      {disablePickers ? (
        <Paragraph
          className={classNames(styles.pickers, stylesGlobal.vkuiInternalCalendarHeaderPickers)}
          weight="2"
        >
          <span className={styles.month}>
            {monthDateTimeFormat(locale, monthDateTimeFormatOptions).format(viewDate)}
          </span>
          &nbsp;
          {yearDateTimeFormat(locale, yearDateTimeFormatOptions).format(viewDate)}
        </Paragraph>
      ) : (
        <AdaptivityProvider density="compact">
          <div
            className={classNames(styles.pickers, stylesGlobal.vkuiInternalCalendarHeaderPickers)}
          >
            <CustomSelect
              className={classNames(styles.picker, stylesGlobal.vkuiInternalCalendarHeaderPicker)}
              value={currentMonth}
              options={months}
              dropdownOffsetDistance={4}
              dropdownAutoWidth
              icon={<Icon12Dropdown />}
              onChange={onMonthsChange}
              forceDropdownPortal={false}
              selectType="accent"
              onInputKeyDown={stopPropogationOfEscapeKeyboardEventWhenSelectIsOpen}
              slotProps={{
                input: {
                  'aria-label': changeMonthLabel,
                  'data-testid':
                    typeof monthDropdownTestId === 'string'
                      ? monthDropdownTestId
                      : monthDropdownTestId?.(currentMonth),
                },
              }}
            />
            <CustomSelect
              className={classNames(styles.picker, stylesGlobal.vkuiInternalCalendarHeaderPicker)}
              value={currentYear}
              options={years}
              dropdownOffsetDistance={4}
              dropdownAutoWidth
              icon={<Icon12Dropdown />}
              onChange={onYearChange}
              forceDropdownPortal={false}
              selectType="accent"
              onInputKeyDown={stopPropogationOfEscapeKeyboardEventWhenSelectIsOpen}
              slotProps={{
                input: {
                  'aria-label': changeYearLabel,
                  'data-testid':
                    typeof yearDropdownTestId === 'string'
                      ? yearDropdownTestId
                      : yearDropdownTestId?.(currentYear),
                },
              }}
            />
          </div>
        </AdaptivityProvider>
      )}
      {!nextMonthHidden && (
        <AdaptivityProvider viewWidth={ViewWidth.SMALL_TABLET}>
          <Tappable
            baseClassName={classNames(styles.navIcon, styles.navIconNext, nextMonthClassName)}
            onClick={onNextMonth}
            data-testid={nextMonthButtonTestId}
            {...restNextMonthProps}
          >
            <VisuallyHidden>
              {nextMonthLabel}, {formatter.format(addMonths(viewDate, 1))}
            </VisuallyHidden>
            {direction === 'ltr' ? nextMonthIcon : prevMonthIcon}
          </Tappable>
        </AdaptivityProvider>
      )}
    </RootComponent>
  );
};
