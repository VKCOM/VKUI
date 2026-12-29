'use client';

import type * as React from 'react';
import { classNames, hasReactNode } from '@vkontakte/vkjs';
import { useAdaptivity } from '../../hooks/useAdaptivity';
import type { CSSCustomProperties, HTMLAttributesWithRootRef } from '../../types';
import { Tappable } from '../Tappable/Tappable';
import { captionClassNames } from '../Typography/Caption/helpers';
import { footnoteClassNames } from '../Typography/Footnote/helpers';
import { weightClassNames } from '../Typography/Typography';
import type { ContentBadgeModeType, ContentBadgeSizeType } from './types';
import styles from './ContentBadge.module.css';

export type ContentBadgeAppearance = 'neutral' | 'overlay' | 'custom';

const appearanceClassNames = {
  neutral: { primary: styles.primaryNeutral, secondary: styles.secondaryNeutral },
  overlay: { primary: styles.primaryOverlay, secondary: styles.secondaryOverlay },
  custom: { primary: styles.primaryCustom, secondary: styles.secondaryCustom },
};

const sizeClassNames = {
  s: styles.sizeS,
  m: styles.sizeM,
};

const hasContent = (node: React.ReactNode) => node !== true && hasReactNode(node);

export interface ContentBadgeProps extends HTMLAttributesWithRootRef<HTMLDivElement> {
  /**
   * Вид отображения.
   */
  mode?: ContentBadgeModeType | undefined;
  /**
   * Цвет оформления.
   */
  appearance?: ContentBadgeAppearance | undefined;
  /**
   * Пользовательский CSS-цвет для `appearance="custom"`. В режиме `primary` задаёт фон,
   * в режиме `secondary` задаёт цвет текста, иконок и полупрозрачного фона.
   * @default 'var(--vkui--color_accent_purple)'
   */
  appearanceCustomColor?: string | undefined;
  /**
   * Размер бейджа. Иконки с текстом — 12 px для `s` и 16 px для `m`.
   * Для `onlyIcon` используйте иконки 16 px для `s` и 20 px для `m`.
   */
  size?: ContentBadgeSizeType | undefined;
  /**
   * Иконка перед основным текстом.
   */
  before?: React.ReactNode;
  /**
   * Иконка после основного текста и подзаголовка.
   */
  after?: React.ReactNode;
  /**
   * Плавно скрывает конец основного текста. Работает независимо от наличия подзаголовка.
   */
  fade?: boolean | undefined;
  /**
   * Дополнительный текст после основного. Отображается в текстовых бейджах размера `m`.
   */
  subtitle?: React.ReactNode;
  /**
   * Квадратный бейдж с одной иконкой в `children`.
   * Для интерактивного бейджа с иконкой задайте доступное имя через `aria-label`.
   */
  onlyIcon?: boolean | undefined;
}

/**
 * Компонент, который позволяет добавить текстовые или иконочные бейджи. Как правило, используются
 * поверх других элементов или рядом с ними.
 *
 * Используйте `before` и `after` для размещения иконок рядом с текстом.
 *
 * @since 6.1.0
 * @see https://vkui.io/components/content-badge
 */
export const ContentBadge = ({
  appearance = 'neutral',
  appearanceCustomColor,
  mode = 'primary',
  size = 'm',
  before,
  after,
  fade,
  subtitle,
  onlyIcon = false,
  children,
  ...restProps
}: ContentBadgeProps): React.ReactNode => {
  const { density = 'none' } = useAdaptivity();
  const typographyClassNames =
    size === 'm' ? footnoteClassNames(density) : captionClassNames(density);
  const isSecondary = mode === 'secondary';
  const appearanceClassName = (appearanceClassNames[appearance] ?? appearanceClassNames.neutral)[
    isSecondary ? 'secondary' : 'primary'
  ];
  const appearanceStyles: CSSCustomProperties | undefined =
    appearance === 'custom' && appearanceCustomColor !== undefined
      ? { '--vkui_internal_ContentBadge--customColor': appearanceCustomColor }
      : undefined;

  const hasTitle = hasContent(children);
  const hasSubtitle = size === 'm' && hasContent(subtitle);

  return (
    <Tappable
      baseClassName={classNames(
        styles.host,
        isSecondary ? styles.modeSecondary : styles.modePrimary,
        appearanceClassName,
        sizeClassNames[size],
        typographyClassNames,
        weightClassNames('2'),
        onlyIcon && styles.onlyIcon,
      )}
      baseStyle={appearanceStyles}
      DefaultComponent="span"
      hoverMode="opacity"
      activeMode="opacity"
      {...restProps}
    >
      {onlyIcon ? (
        children
      ) : (
        <>
          {hasContent(before) && <span className={styles.iconSlot}>{before}</span>}
          {(hasTitle || hasSubtitle) && (
            <span className={styles.text}>
              {hasTitle && (
                <span className={classNames(styles.title, fade && styles.fade)}>{children}</span>
              )}
              {hasSubtitle && <span className={styles.subtitle}>{subtitle}</span>}
            </span>
          )}
          {hasContent(after) && <span className={styles.iconSlot}>{after}</span>}
        </>
      )}
    </Tappable>
  );
};
