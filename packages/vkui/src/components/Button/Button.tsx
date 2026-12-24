'use client';

import * as React from 'react';
import { classNames, hasReactNode } from '@vkontakte/vkjs';
import { mergeStyle } from '../../helpers/mergeStyle';
import { useAdaptivity } from '../../hooks/useAdaptivity';
import { useColorScheme } from '../../hooks/useColorScheme';
import { useRootRef } from '../../hooks/useExternRef';
import type { CSSCustomProperties, Elevation, HasAlign } from '../../types';
import { Clickable, type ClickableProps } from '../Clickable/Clickable';
import { Spinner } from '../Spinner/Spinner';
import '../Spinner/Spinner.module.css';
import styles from './Button.module.css';

const stylesElevation = {
  '1': styles.elevation1,
  '2': styles.elevation2,
  '3': styles.elevation3,
  '4': styles.elevation4,
};

const stylesSize = {
  s: styles.sizeS,
  m: styles.sizeM,
  l: styles.sizeL,
};

const stylesMode = {
  primary: styles.modePrimary,
  secondary: styles.modeSecondary,
  outline: styles.modeOutline,
  link: styles.modeLink,
};

const stylesAppearance = {
  neutral: styles.appearanceNeutral,
  overlay: styles.appearanceOverlay,
  custom: styles.appearanceCustom,
};

const stylesAlign = {
  left: styles.alignLeft,
  right: styles.alignRight,
};

const densityClassNames = {
  none: styles.densityNone,
  regular: styles.densityRegular,
};

export interface VKUIButtonProps extends HasAlign {
  /**
   * Режим отображения кнопки.
   */
  mode?: 'primary' | 'secondary' | 'outline' | 'link' | undefined;
  /**
   * Цветовая схема кнопки.
   * @default 'neutral'
   */
  appearance?: 'neutral' | 'overlay' | 'custom' | undefined;
  /**
   * Пользовательский цвет кнопки при `appearance="custom"`.
   * @default 'var(--vkui--color_accent_purple)'
   */
  appearanceCustomColor?: string | undefined;
  /**
   * Размер кнопки.
   */
  size?: 's' | 'm' | 'l' | undefined;
  /**
   * Растягивает кнопку на всю ширину контейнера.
   * Доступно для размеров `m` и `l`.
   */
  stretched?: boolean | undefined;
  /**
   * Контент, отображаемый перед основным содержимым кнопки.
   */
  before?: React.ReactNode | undefined;
  /**
   * Контент, отображаемый после основного содержимого кнопки.
   */
  after?: React.ReactNode | undefined;
  /**
   * Счётчик между основным содержимым и `after`.
   * Значение `0` отображается.
   */
  counter?: React.ReactNode | undefined;
  /**
   * Указывает, что кнопка отображает только иконку.
   * Иконку можно передать через `children`, `before` или `after`.
   */
  onlyIcon?: boolean | undefined;
  /**
   * Показывает красную точку в верхнем углу иконки со стороны конца строки.
   * Доступно только при `onlyIcon={true}`. Скрывается во время загрузки.
   * Укажите смысл индикатора в доступном имени кнопки через `aria-label`.
   */
  indicator?: boolean | undefined;
  /**
   * Включает состояние загрузки.
   *
   * ⚠️ **Важно для доступности**: При использовании `loading={true}` компонент автоматически
   * устанавливает `aria-label` в значение `loadingLabel` (по умолчанию "Загрузка..."),
   * чтобы скринридер мог объявить контекст загрузки. Вы можете переопределить это значение,
   * передав свойство `loadingLabel`.
   *
   * @example
   * <Button loading>Сохранить</Button>
   * // Скринридер объявит: "Загрузка..., кнопка"
   *
   * @example
   * <Button loading loadingLabel="Сохранение данных...">Сохранить</Button>
   */
  loading?: boolean | undefined;
  /**
   * Текст для `aria-label` при состоянии загрузки.
   * Подменяет переданный в компонент `aria-label` только когда `loading={true}`.
   */
  loadingLabel?: string | undefined;
  /**
   * Показывает статический спиннер во время загрузки.
   */
  disableSpinnerAnimation?: boolean | undefined;
  /**
   * Добавляет скругленные углы кнопке.
   */
  rounded?: boolean | undefined;
  /**
   * Добавляет тень кнопке.
   */
  elevation?: Elevation | undefined;
}

export interface ButtonProps
  extends Omit<ClickableProps, 'DefaultComponent' | 'baseClassName' | 'baseStyle' | 'size'>,
    VKUIButtonProps {}

/**
 * @see https://vkui.io/components/button
 */
export const Button = ({
  size = 's',
  mode = 'primary',
  appearance = 'neutral',
  appearanceCustomColor,
  stretched = false,
  align = 'center',
  children,
  before,
  after,
  counter,
  onlyIcon = false,
  indicator = false,
  getRootRef: getRootRefProp,
  ref: refProp,
  loading,
  loadingLabel = 'Загрузка...',
  onClick,
  disableSpinnerAnimation,
  rounded,
  disabled,
  href,
  'aria-label': ariaLabelProp,
  elevation,
  style,
  ...restProps
}: ButtonProps): React.ReactNode => {
  const getRootRef = useRootRef(getRootRefProp, refProp);
  const isStretched = stretched && size !== 's';
  const hasNeutralBackground = mode === 'primary' && appearance === 'neutral';
  const appearanceCustomStyle: (React.CSSProperties & CSSCustomProperties) | undefined =
    appearance === 'custom' && appearanceCustomColor !== undefined
      ? { '--vkui_internal--button_custom_color': appearanceCustomColor }
      : undefined;
  const { density = 'none' } = useAdaptivity();
  const colorScheme = useColorScheme();

  const isDisabled = disabled || loading;
  const hasAnimatedLoader = loading && mode !== 'link' && !disableSpinnerAnimation;
  const hasHref = href !== undefined;

  const ariaLabel = loading ? loadingLabel : ariaLabelProp;

  const buttonProps = React.useMemo(() => {
    if (hasHref) {
      return isDisabled
        ? {
            // Для disabled/loading ссылок нужно удалить href и добавить role="link"
            // согласно https://w3c.github.io/html-aria/#example-communicate-a-disabled-link-with-aria
            'role': 'link' as const,
            'Component': 'a' as const,
            'aria-disabled': isDisabled,
          }
        : {
            href,
            'aria-disabled': isDisabled,
          };
    } else {
      return {
        Component: 'button' as const,
        disabled,
        type: 'button' as const,
      };
    }
  }, [disabled, hasHref, href, isDisabled]);

  return (
    <Clickable
      hoverClassName={styles.hover}
      activeClassName={styles.active}
      focusVisibleMode="outside"
      aria-busy={loading}
      hasHover={!loading}
      hasActive={!loading}
      {...buttonProps}
      {...restProps}
      style={mergeStyle(style, appearanceCustomStyle)}
      aria-label={ariaLabel}
      onClick={isDisabled ? undefined : onClick}
      baseClassName={classNames(
        styles.host,
        stylesSize[size],
        stylesMode[mode],
        stylesAppearance[appearance],
        colorScheme === 'dark' && styles.dark,
        align !== 'center' && stylesAlign[align],
        density !== 'compact' && densityClassNames[density],
        isStretched && styles.stretched,
        onlyIcon && !isStretched && styles.singleIcon,
        loading && styles.loading,
        hasAnimatedLoader && styles.animatedLoading,
        rounded && styles.rounded,
        disabled && styles.disabled,
        elevation && stylesElevation[elevation],
      )}
      getRootRef={getRootRef}
    >
      {hasNeutralBackground && <span className={styles.background} aria-hidden="true" />}
      {hasAnimatedLoader && (
        <span className={styles.loader} aria-hidden="true">
          <span className={styles.loaderPulse} />
        </span>
      )}
      {loading && (
        <Spinner
          size={size === 's' ? 's' : 'm'}
          className={styles.spinner}
          disableAnimation={disableSpinnerAnimation}
          noColor
          aria-hidden="true"
        />
      )}
      <span
        className={classNames(styles.in, onlyIcon && indicator && styles.indicator)}
        aria-hidden={loading || undefined}
      >
        {hasReactNode(before) && (
          <span
            className={styles.before}
            role="presentation"
            data-testid={process.env.NODE_ENV === 'test' ? 'before' : undefined}
          >
            {before}
          </span>
        )}
        {hasReactNode(children) && (
          <span
            className={styles.content}
            data-testid={process.env.NODE_ENV === 'test' ? 'children' : undefined}
          >
            {children}
          </span>
        )}
        {hasReactNode(counter) && <span className={styles.counter}>{counter}</span>}
        {hasReactNode(after) && (
          <span
            className={styles.after}
            role="presentation"
            data-testid={process.env.NODE_ENV === 'test' ? 'after' : undefined}
          >
            {after}
          </span>
        )}
      </span>
    </Clickable>
  );
};
