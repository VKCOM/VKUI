'use client';

import * as React from 'react';
import { classNames } from '@vkontakte/vkjs';
import { useAdaptivity } from '../../hooks/useAdaptivity';
import { useConfigDirection } from '../../hooks/useConfigDirection';
import { useCustomEnsuredControl } from '../../hooks/useEnsuredControl';
import { useTabsNavigation } from '../../hooks/useTabsNavigation';
import { useIsomorphicLayoutEffect } from '../../lib/useIsomorphicLayoutEffect';
import { warnOnce } from '../../lib/warnOnce';
import type { CSSCustomProperties, HTMLAttributesWithRootRef } from '../../types';
import { RootComponent } from '../RootComponent/RootComponent';
import {
  SegmentedControlOption,
  type SegmentedControlOptionProps,
} from './SegmentedControlOption/SegmentedControlOption';
import { useSegmentedControlMotion } from './useSegmentedControlMotion';
import styles from './SegmentedControl.module.css';

const densityClassNames = {
  none: styles.densityNone,
  regular: styles.densityRegular,
};

export type SegmentedControlValue = string | number;

export interface SegmentedControlOptionInterface<
  T extends SegmentedControlValue = SegmentedControlValue,
> extends Omit<React.HTMLAttributes<HTMLElement>, 'label'> {
  /**
   * Вставляет элемент перед основным контентом.
   * Рекомендуется использовать только иконки размером 20.
   */
  before?: React.ReactNode | undefined;
  /**
   * Текст или React-элемент, отображаемый в качестве метки опции.
   */
  label: React.ReactNode;
  /**
   * Значение опции, которое будет передано в обработчик onChange при выборе.
   */
  value: T;
}

export interface SegmentedControlProps<T extends SegmentedControlValue = SegmentedControlValue>
  extends Omit<HTMLAttributesWithRootRef<HTMLDivElement>, 'onChange'> {
  /**
   * Массив опций для отображения в компоненте.
   */
  options: Array<SegmentedControlOptionInterface<T>>;
  /**
   * Размер компонента.
   */
  size?: 'm' | 'l' | undefined;
  /**
   * Имя элементов `input` внутри компонента.
   */
  name?: string | undefined;
  /**
   * Обработчик изменения выбранного значения.
   */
  onChange?: ((value: T) => void) | undefined;
  /**
   * Текущее выбранное значение (для контролируемого компонента).
   */
  value?: T | undefined;
  /**
   * Значение по умолчанию (для неконтролируемого компонента).
   */
  defaultValue?: T | undefined;
}

const warn = warnOnce('SegmentedControl');

/**
 * @see https://vkui.io/components/segmented-control
 */
export const SegmentedControl = <T extends SegmentedControlValue = SegmentedControlValue>({
  size = 'l',
  name,
  options,
  defaultValue = options[0]?.value,
  children,
  onChange: onChangeProp,
  value: valueProp,
  role = 'radiogroup',
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  'aria-details': ariaDetails,
  'aria-roledescription': ariaRoledescription,
  'aria-required': ariaRequired,
  'aria-invalid': ariaInvalid,
  'aria-errormessage': ariaErrormessage,
  'aria-disabled': ariaDisabled,
  'aria-readonly': ariaReadonly,
  'aria-orientation': ariaOrientation,
  ...restProps
}: SegmentedControlProps<T>): React.ReactNode => {
  const id = React.useId();
  const direction = useConfigDirection();
  const isRtl = direction === 'rtl';

  const [value, onChange] = useCustomEnsuredControl({
    onChange: onChangeProp,
    value: valueProp,
    defaultValue,
  });

  const { density = 'none' } = useAdaptivity();

  const { tabsRef } = useTabsNavigation(role === 'tablist', isRtl);

  const actualIndex = options.findIndex((option) => option.value === value);
  const { sliderRef, thumbRef, selectedContentRef } = useSegmentedControlMotion(
    actualIndex,
    options.length,
    isRtl,
  );

  useIsomorphicLayoutEffect(() => {
    if (actualIndex === -1 && process.env.NODE_ENV === 'development') {
      warn('defaultValue: такого значения нет среди опций!', 'error');
    }
  }, [actualIndex]);

  const sliderStyle: CSSCustomProperties = {
    '--vkui_internal--SegmentedControl_actual_index': String(actualIndex),
    '--vkui_internal--SegmentedControl_options': String(options.length),
  };

  return (
    <RootComponent
      {...restProps}
      baseClassName={classNames(
        styles.host,
        density !== 'compact' && densityClassNames[density],
        size === 'l' && styles.sizeL,
        isRtl && styles.rtl,
      )}
    >
      <div
        role={role}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby}
        aria-details={ariaDetails}
        aria-roledescription={ariaRoledescription}
        aria-required={ariaRequired}
        aria-invalid={ariaInvalid}
        aria-errormessage={ariaErrormessage}
        aria-disabled={ariaDisabled}
        aria-readonly={ariaReadonly}
        aria-orientation={ariaOrientation}
        ref={tabsRef}
        className={styles.in}
      >
        {actualIndex > -1 && (
          <div aria-hidden className={styles.sliderTrack}>
            <div ref={sliderRef} className={styles.slider} style={sliderStyle}>
              <div ref={thumbRef} className={styles.sliderThumb} />
            </div>
          </div>
        )}
        {options.map(({ label, before, ...optionProps }) => {
          const selected = value === optionProps.value;
          const onSelect = () => onChange(optionProps.value);
          const optionRootProps: SegmentedControlOptionProps['rootProps'] =
            role === 'tablist'
              ? {
                  'role': 'tab',
                  'aria-selected': selected,
                  'onClick': onSelect,
                  'tabIndex': optionProps.tabIndex ?? (selected ? 0 : -1),
                  ...optionProps,
                }
              : undefined;

          const optionInputProps: SegmentedControlOptionProps['inputProps'] =
            role !== 'tablist'
              ? {
                  role: optionProps.role || (role === 'radiogroup' ? 'radio' : undefined),
                  checked: selected,
                  onChange: onSelect,
                  name: name ?? id,
                  ...optionProps,
                }
              : undefined;

          return (
            <SegmentedControlOption
              key={`${optionProps.value}`}
              before={before}
              selected={selected}
              contentRef={selected ? selectedContentRef : undefined}
              rootProps={optionRootProps}
              inputProps={optionInputProps}
            >
              {label}
            </SegmentedControlOption>
          );
        })}
      </div>
    </RootComponent>
  );
};
