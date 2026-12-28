import type * as React from 'react';
import type { HasAlign, HasDataAttribute, HasRootRef } from '../../types';
import type { FormFieldProps } from '../FormField/FormField';
import type { FormFieldClearButtonProps } from '../FormFieldClearButton/FormFieldClearButton';
import type { ChipProps } from './Chip/Chip';

export type NavigateTo = 'prev' | 'next' | 'last' | 'first';

export type ChipOptionValue = string | number;

export type ChipOptionLabel = React.ReactElement | string | number;

export type ChipOption = {
  /**
   * Значение опции.
   */
  value: ChipOptionValue;
  /**
   * Отображаемый текст опции.
   */
  label: ChipOptionLabel;
  /**
   * Блокирует взаимодействие с опцией.
   */
  disabled?: boolean | undefined;
  [index: string]: any;
};

export interface RenderChipProps extends ChipProps {
  /**
   * Отображаемый текст чипа.
   */
  label: ChipOptionLabel;
}

export type RenderChip<O extends ChipOption = ChipOption> = (
  props: RenderChipProps,
  option: O,
) => React.ReactNode;

export type GetOptionValue<O extends ChipOption = ChipOption> = (option: O) => ChipOptionValue;

export type GetOptionLabel<O extends ChipOption = ChipOption> = (option: O) => ChipOptionLabel;

export type GetNewOptionData<O extends ChipOption = ChipOption> = (
  value: ChipOptionValue,
  label: ChipOptionLabel,
) => O;

export type OnChange<O extends ChipOption = ChipOption> = (value: O[]) => void;

export type OnInputChange = (event: React.ChangeEvent<HTMLInputElement>) => void;

/**
 * @public
 */
export interface UseChipsInputBaseProps<O extends ChipOption = ChipOption> {
  /**
   * Блокирует взаимодействие с компонентом.
   */
  disabled?: boolean | undefined;
  /**
   * Выбранные опции.
   */
  value?: O[] | undefined;
  /**
   * Выбранные опции по умолчанию.
   */
  defaultValue?: O[] | undefined;
  /**
   * Обработчик изменения выбранных опций.
   */
  onChange?: OnChange<O> | undefined;
  /**
   * Значение поля ввода.
   */
  inputValue?: string | undefined;
  /**
   * Значение поля ввода по умолчанию.
   */
  defaultInputValue?: string | undefined;
  /**
   * Обработчик изменения значения в поле ввода.
   */
  onInputChange?: OnInputChange | undefined;
  /**
   * Разделитель для автоматического создания опций из введённого текста.
   * Принимает:
   * - `string` — строка.
   * - `RegExp` — регулярное выражение.
   * - `string[]` — массив строк, каждая из которых служит разделителем.
   *
   * Работает в двух сценариях:
   * 1. При вводе разделителя текст перед ним превращается в новую опцию.
   *    Например, при `delimiter=","` ввод «опция1,» создаст опцию «опция1».
   *
   * 2. Если в тексте из буфера обмена есть разделители,
   *    при вставке компонент разобьёт текст на несколько опций.
   *    Например, при `delimiter=","` вставка строки «опция1,опция2,опция3» создаст
   *    три опции — «опция1», «опция2» и «опция3».
   */
  delimiter?: string | RegExp | string[] | undefined;
}

/**
 * @private
 */
type UseChipsInputBaseOnlyNeededProps<O extends ChipOption = ChipOption> = Omit<
  UseChipsInputBaseProps<O>,
  'onChange' | 'defaultValue' | 'defaultInputValue'
>;

/**
 * @public
 */
export interface ChipsInputBaseProps<O extends ChipOption = ChipOption>
  extends UseChipsInputBaseOnlyNeededProps<O>,
    Pick<
      React.InputHTMLAttributes<HTMLInputElement>,
      'readOnly' | 'onFocus' | 'onBlur' | 'placeholder'
    >,
    Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'onFocus' | 'onBlur' | 'defaultValue'>,
    HasRootRef<HTMLDivElement>,
    HasAlign {
  /**
   * @deprecated Since 7.9.0. Вместо этого используйте `slotProps={ input: { getRootRef: ... } }`.
   */
  getRef?: React.Ref<HTMLInputElement> | undefined;
  /**
   * Свойства вложенных элементов.
   * - `root` — свойства корневого элемента.
   * - `input` — свойства поля ввода.
   */
  slotProps?:
    | {
        root?:
          | (React.HTMLAttributes<HTMLDivElement> & HasRootRef<HTMLDivElement> & HasDataAttribute)
          | undefined;
        input?:
          | (React.InputHTMLAttributes<HTMLInputElement> &
              HasRootRef<HTMLInputElement> &
              HasDataAttribute)
          | undefined;
      }
    | undefined;
  /**
   * Добавляет значение в список при событии `onBlur`.
   */
  addOnBlur?: boolean | undefined;
  /**
   * Функция отрисовки собственного компонента.
   *
   * @default Используется [Chip](#/Chip)
   */
  renderChip?: RenderChip<O> | undefined;
  /**
   * Показывать ли кнопку для очистки значения.
   */
  clearButtonShown?: boolean | undefined;
  /**
   * Атрибут `data-testid` кнопки очистки для сквозных тестов.
   */
  clearButtonTestId?: string | undefined;
  /**
   * Кастомная кнопка для очистки значения.
   * Должна принимать обязательное свойство `onClick`.
   */
  ClearButton?: React.ComponentType<FormFieldClearButtonProps> | undefined;
  /**
   * `aria-label` для списка выбранных опций.
   */
  chipsListLabel?: string | undefined;
}

/**
 * @private
 */
export interface ChipsInputBasePrivateProps<O extends ChipOption = ChipOption>
  extends ChipsInputBaseProps<O>,
    Pick<FormFieldProps, 'mode' | 'status' | 'before' | 'after' | 'maxHeight'> {
  /**
   * Обработчик очистки всех выбранных опций.
   */
  onClear: () => void;
  /**
   * Обработчик добавления новой опции чипа.
   */
  onAddChipOption: (value: string) => void;
  /**
   * Обработчик удаления опции чипа.
   */
  onRemoveChipOption: (value: O | ChipOptionValue) => void;
}
