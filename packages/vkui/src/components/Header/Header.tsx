import type * as React from 'react';
import { classNames, hasReactNode, isPrimitiveReactNode } from '@vkontakte/vkjs';
import type { HasComponent, HasRender, HTMLAttributesWithRootRef } from '../../types';
import { RootComponent } from '../RootComponent/RootComponent';
import { Footnote } from '../Typography/Footnote/Footnote';
import { Headline } from '../Typography/Headline/Headline';
import { Paragraph } from '../Typography/Paragraph/Paragraph';
import { Title } from '../Typography/Title/Title';
import styles from './Header.module.css';
import groupStylesGlobal from '../Group/Group.global.module.css';

export interface HeaderProps
  extends HTMLAttributesWithRootRef<HTMLElement>,
    HasComponent,
    HasRender<HTMLElement> {
  /**
   * Размер компонента.
   */
  size?: 's' | 'm' | undefined;
  /**
   * Цвет заголовка. `primary` использует вторичный цвет текста, `neutral` — основной.
   * По умолчанию для размера `s` используется `primary`, для размера `m` — `neutral`.
   */
  appearance?: 'primary' | 'neutral' | undefined;
  /**
   * Подпись под основным текстом.
   */
  subtitle?: React.ReactNode | undefined;
  /**
   * Задаёт тег контейнера для `subtitle`.
   */
  subtitleComponent?: React.ElementType | undefined;
  /**
   * Можно передать иконки, текст или `Link`.
   */
  after?: React.ReactNode | undefined;
  /**
   * Можно передать текст или `Indicator`.
   */
  indicator?: React.ReactNode | undefined;
  /**
   * Разрешает перенос текста на несколько строк.
   */
  multiline?: boolean | undefined;
  /**
   * Плавно скрывает конец заголовка при переполнении. В многострочном режиме заголовок
   * занимает до двух строк.
   */
  fade?: boolean | undefined;
  /**
   * Иконка слева (рекомендуется использовать размер 28 px).
   */
  before?: React.ReactNode | undefined;
  /**
   * Иконка слева от `title` (рекомендуется использовать размер 16 px).
   */
  beforeTitle?: React.ReactNode | undefined;
  /**
   * Иконка справа от `title` (рекомендуется использовать размер 16 px).
   */
  afterTitle?: React.ReactNode | undefined;
  /**
   * Иконка слева от `subtitle` (рекомендуется использовать размер 12 px).
   */
  beforeSubtitle?: React.ReactNode | undefined;
  /**
   * Иконка справа от `subtitle` (рекомендуется использовать размер 12 px).
   */
  afterSubtitle?: React.ReactNode | undefined;
}

type HeaderContentProps = Pick<HeaderProps, 'children' | 'size' | 'className'> & HasComponent;

const HeaderContent = ({ size, ...restProps }: HeaderContentProps) =>
  size === 's' ? <Headline {...restProps} /> : <Title level="3" {...restProps} />;

/**
 * @see https://vkui.io/components/group#header
 */
export const Header = ({
  size = 'm',
  appearance = size === 's' ? 'primary' : 'neutral',
  Component = 'h2',
  children,
  subtitle,
  subtitleComponent = 'span',
  indicator,
  after,
  multiline,
  fade,
  before,
  beforeTitle,
  afterTitle,
  beforeSubtitle,
  afterSubtitle,
  ...restProps
}: HeaderProps): React.ReactNode => {
  const isTextIndicator = isPrimitiveReactNode(indicator);

  return (
    <RootComponent
      {...restProps}
      baseClassName={classNames(
        styles.host,
        groupStylesGlobal.groupNestedHeader,
        size !== 's' && groupStylesGlobal.groupNestedHeaderSizeM,
        appearance === 'primary' && styles.appearancePrimary,
      )}
    >
      {before && <div className={styles.before}>{before}</div>}
      <div className={styles.main}>
        <HeaderContent className={styles.content} Component={Component} size={size}>
          {beforeTitle && <span className={styles.contentBefore}>{beforeTitle}</span>}
          <span
            className={classNames(
              styles.contentIn,
              multiline && styles.contentMultiline,
              fade && styles.fade,
            )}
          >
            {children}
          </span>
          {afterTitle && <span className={styles.contentAfter}>{afterTitle}</span>}
          {hasReactNode(indicator) && (
            <Footnote
              className={classNames(styles.indicator, isTextIndicator && styles.indicatorText)}
              weight={isTextIndicator ? undefined : '2'}
            >
              {indicator}
            </Footnote>
          )}
        </HeaderContent>
        {hasReactNode(subtitle) && (
          <div className={styles.subtitleWrapper}>
            {beforeSubtitle && <div className={styles.subtitleBefore}>{beforeSubtitle}</div>}
            <Paragraph
              className={classNames(styles.subtitle, multiline && styles.contentMultiline)}
              Component={subtitleComponent}
            >
              {subtitle}
            </Paragraph>
            {afterSubtitle && <div className={styles.subtitleAfter}>{afterSubtitle}</div>}
          </div>
        )}
      </div>

      {hasReactNode(after) && (
        <Paragraph className={styles.after} Component="span">
          {after}
        </Paragraph>
      )}
    </RootComponent>
  );
};
