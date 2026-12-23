'use client';

import * as React from 'react';
import type { Icon20CheckBoxOn } from '@vkontakte/icons';
import { classNames } from '@vkontakte/vkjs';
import { useAdaptivityConditionalRender } from '../../../hooks/useAdaptivityConditionalRender';
import { useExternRef } from '../../../hooks/useExternRef';
import { useMergeProps } from '../../../hooks/useMergeProps';
import { usePlatform } from '../../../hooks/usePlatform';
import { useIsomorphicLayoutEffect } from '../../../lib/useIsomorphicLayoutEffect';
import { warnOnce } from '../../../lib/warnOnce';
import type { HasDataAttribute, HasRootRef } from '../../../types';
import { RootComponent } from '../../RootComponent/RootComponent';
import { VisuallyHidden } from '../../VisuallyHidden/VisuallyHidden';
import styles from './CheckboxInput.module.css';

type VendorIconType = typeof Icon20CheckBoxOn;

export type CheckboxInputIconType =
  React.ComponentType<React.SVGProps<SVGSVGElement>> | VendorIconType;

function setIndeterminate(el: HTMLInputElement, indeterminate: boolean) {
  el.indeterminate = indeterminate;
}

export interface CheckboxInputProps
  extends Pick<
      React.ComponentProps<'input'>,
      | 'checked'
      | 'defaultChecked'
      | 'disabled'
      | 'readOnly'
      | 'required'
      | 'autoFocus'
      | 'onChange'
      | 'name'
      | 'value'
      | 'onFocus'
      | 'onBlur'
    >,
    Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'onFocus' | 'onBlur'>,
    HasRootRef<HTMLDivElement> {
  /**
   * @deprecated Since 7.9.0. Вместо этого используйте `slotProps={ input: { getRootRef: ... } }`.
   */
  getRef?: React.Ref<HTMLInputElement> | undefined;
  /**
   * Свойства, которые можно прокинуть внутрь компонента:
   * - `root`: свойства для прокидывания в корень компонента;
   * - `input`: свойства для прокидывания в скрытый `input`.
   */
  slotProps?:
    | {
        root?:
          | (Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> &
              HasRootRef<HTMLDivElement> &
              HasDataAttribute)
          | undefined;
        input?:
          | (React.ComponentProps<'input'> & HasRootRef<HTMLInputElement> & HasDataAttribute)
          | undefined;
      }
    | undefined;
  /**
   * Неопределенное состояние чекбокса.
   */
  indeterminate?: boolean | undefined;
  /**
   * Неопределенное состояние чекбокса по умолчанию.
   */
  defaultIndeterminate?: boolean | undefined;
  /**
   * Иконка для включенного состояния в компактном режиме.
   */
  IconOnCompact?: CheckboxInputIconType | undefined;
  /**
   * Иконка для включенного состояния в обычном режиме.
   */
  IconOnRegular?: CheckboxInputIconType | undefined;
  /**
   * Иконка для выключенного состояния в компактном режиме.
   */
  IconOffCompact?: CheckboxInputIconType | undefined;
  /**
   * Иконка для выключенного состояния в обычном режиме.
   */
  IconOffRegular?: CheckboxInputIconType | undefined;
  /**
   * Иконка для неопределенного состояния.
   */
  IconIndeterminate?: CheckboxInputIconType | undefined;
}

interface CheckboxIndicatorProps {
  /** Размер пользовательской иконки неопределённого состояния. */
  indeterminateIconSize?: 20 | 24;
  /** Класс, управляющий видимостью набора иконок в зависимости от плотности. */
  className?: string | undefined;
  /** Пользовательская иконка включённого состояния. */
  IconOn?: CheckboxInputIconType | undefined;
  /** Пользовательская иконка выключенного состояния. */
  IconOff?: CheckboxInputIconType | undefined;
  /** Пользовательская иконка неопределённого состояния. */
  IconIndeterminate?: CheckboxInputIconType | undefined;
}

function CheckboxIndicator({
  indeterminateIconSize = 24,
  className,
  IconOn,
  IconOff,
  IconIndeterminate,
}: CheckboxIndicatorProps) {
  return (
    <span className={classNames(styles.indicator, className)}>
      {!(IconOn && IconOff && IconIndeterminate) && (
        <svg
          aria-hidden
          className={classNames(
            styles.surface,
            IconOn && styles.customOn,
            IconOff && styles.customOff,
            IconIndeterminate && styles.customIndeterminate,
          )}
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path className={styles.check} pathLength="1" d="M7 12.44 10.53 16 17 8" />
          <path className={styles.dash} pathLength="1" d="M7 12H17" />
        </svg>
      )}
      {IconOn && <IconOn className={styles.iconOn} />}
      {IconOff && <IconOff className={styles.iconOff} />}
      {IconIndeterminate && (
        <IconIndeterminate
          className={styles.iconIndeterminate}
          width={indeterminateIconSize}
          height={indeterminateIconSize}
        />
      )}
    </span>
  );
}

const warn = warnOnce('Checkbox');

export function CheckboxInput({
  getRef,

  // Input props
  checked,
  defaultChecked,
  disabled,
  readOnly,
  required,
  autoFocus,
  id,
  name,
  value,
  onChange: onChangeProp,
  onFocus,
  onBlur,

  // CheckboxInputProps
  indeterminate,
  defaultIndeterminate,
  IconOnCompact,
  IconOnRegular,
  IconOffCompact,
  IconOffRegular,
  IconIndeterminate,

  slotProps,
  ...restProps
}: CheckboxInputProps) {
  const rootRest = useMergeProps(restProps, slotProps?.root);

  const {
    onChange,
    getRootRef: getInputRef,
    className: inputClassName,
    ...inputRest
  } = useMergeProps(
    {
      getRootRef: getRef,
      checked,
      defaultChecked,
      disabled,
      readOnly,
      required,
      autoFocus,
      id,
      name,
      value,
      onChange: onChangeProp,
      onFocus,
      onBlur,
    },
    slotProps?.input,
  );

  const inputRef = useExternRef<HTMLInputElement>(getInputRef);

  const platform = usePlatform();
  const { density: adaptiveDensity } = useAdaptivityConditionalRender();
  const hasCustomIcons =
    IconOnCompact || IconOnRegular || IconOffCompact || IconOffRegular || IconIndeterminate;

  useIsomorphicLayoutEffect(() => {
    const indeterminateValue = indeterminate === undefined ? defaultIndeterminate : indeterminate;

    if (inputRef.current) {
      setIndeterminate(inputRef.current, Boolean(indeterminateValue));
    }
  }, [defaultIndeterminate, indeterminate, inputRef]);

  const handleChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      if (
        defaultIndeterminate !== undefined &&
        indeterminate === undefined &&
        inputRest.checked === undefined &&
        inputRef.current
      ) {
        setIndeterminate(inputRef.current, false);
      }
      if (indeterminate !== undefined && inputRef.current) {
        setIndeterminate(inputRef.current, Boolean(indeterminate));
      }
      onChange && onChange(event);
    },
    [defaultIndeterminate, indeterminate, inputRest.checked, onChange, inputRef],
  );

  if (process.env.NODE_ENV === 'development') {
    /* istanbul ignore if: не проверяем в тестах */
    if (getRef) {
      warn('Свойство `getRef` устаревшее, используйте `slotProps={ input: { getRootRef: ... } }`');
    }

    if (defaultIndeterminate && inputRest.defaultChecked) {
      warn('defaultIndeterminate и defaultChecked не могут быть true одновременно', 'error');
    }

    if (indeterminate && inputRest.checked) {
      warn('indeterminate и checked не могут быть true одновременно', 'error');
    }

    if (inputRest.defaultChecked && inputRest.checked) {
      warn('defaultChecked и checked не могут быть true одновременно', 'error');
    }
  }

  return (
    <RootComponent baseClassName={styles.host} {...rootRest}>
      <VisuallyHidden
        Component="input"
        type="checkbox"
        onChange={handleChange}
        getRootRef={inputRef}
        className={classNames(inputClassName, styles.input)}
        {...inputRest}
      />
      {!hasCustomIcons ? (
        <CheckboxIndicator />
      ) : platform === 'vkcom' ? (
        <CheckboxIndicator
          indeterminateIconSize={20}
          IconOn={IconOnCompact}
          IconOff={IconOffCompact}
          IconIndeterminate={IconIndeterminate}
        />
      ) : (
        <>
          {adaptiveDensity.compact && (
            <CheckboxIndicator
              indeterminateIconSize={20}
              className={adaptiveDensity.compact.className}
              IconOn={IconOnCompact}
              IconOff={IconOffCompact}
              IconIndeterminate={IconIndeterminate}
            />
          )}
          {adaptiveDensity.regular && (
            <CheckboxIndicator
              className={adaptiveDensity.regular.className}
              IconOn={IconOnRegular}
              IconOff={IconOffRegular}
              IconIndeterminate={IconIndeterminate}
            />
          )}
        </>
      )}
    </RootComponent>
  );
}
