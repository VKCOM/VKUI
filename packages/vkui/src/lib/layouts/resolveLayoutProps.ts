import { classNames } from '@vkontakte/vkjs';
import { mergeStyle } from '../../helpers/mergeStyle';
import { layoutClasses } from './layoutClasses.generated';
import type { LayoutProps } from './types';

export type ComponentProps = Partial<LayoutProps> & {
  className?: string | undefined;
  style?: React.CSSProperties | undefined;
} & {
  [key: string]: unknown;
};

/**
 * Превращает layout свойства в нужные значения className/style
 * @param props - все пропы компонента
 * @returns измененные свойства
 */
export function resolveLayoutProps<T extends ComponentProps>(
  props: T & { className?: string | undefined; style?: React.CSSProperties | undefined },
) {
  const outProps = { ...props };
  let resolvedClassName: string | undefined;
  let resolvedStyle: React.CSSProperties | undefined;

  for (const key in layoutClasses) {
    if (key in outProps) {
      if (outProps[key] !== undefined) {
        const { values, variable, className } = layoutClasses[key];
        const value = outProps[key];
        if (typeof value === 'string' && Object.prototype.hasOwnProperty.call(values, value)) {
          resolvedClassName = classNames(resolvedClassName, values[value]);
        } else if (variable) {
          resolvedClassName = classNames(resolvedClassName, className);
          resolvedStyle = mergeStyle(resolvedStyle, {
            [variable]:
              typeof value === 'number' && key !== 'flexGrow' && key !== 'flexShrink'
                ? `${value}px`
                : value,
          });
        }
      }
      delete outProps[key];
    }
  }

  outProps.className = classNames(resolvedClassName, outProps.className);
  outProps.style = mergeStyle(resolvedStyle, outProps.style);

  return outProps;
}
