'use client';

import type * as React from 'react';
import { classNames, hasReactNode } from '@vkontakte/vkjs';
import { getFetchPriorityProp } from '../../lib/utils';
import type { HasComponent, HasRef, HasRootRef } from '../../types';
import { RootComponent } from '../RootComponent/RootComponent';
import { Tappable, type TappableOmitProps } from '../Tappable/Tappable';
import { Caption } from '../Typography/Caption/Caption';
import { Footnote } from '../Typography/Footnote/Footnote';
import { Headline } from '../Typography/Headline/Headline';
import { Text } from '../Typography/Text/Text';
import styles from './ContentCard.module.css';
import stylesCardGridGlobal from '../CardGrid/CardGrid.global.module.css';
import stylesCardScrollGlobal from '../CardScroll/CardScroll.global.module.css';
import stylesGroupGlobal from '../Group/Group.global.module.css';
import stylesSplitColGlobal from '../SplitCol/SplitCol.global.module.css';

export interface ContentCardProps
  extends HasRootRef<HTMLDivElement>,
    HasComponent,
    Omit<TappableOmitProps, 'getRootRef' | 'ref' | 'crossOrigin' | 'title' | 'src'>,
    Omit<React.ImgHTMLAttributes<HTMLImageElement>, keyof React.HTMLAttributes<HTMLImageElement>>,
    HasRef<HTMLImageElement> {
  /**
   Текст над заголовком.
   */
  overTitle?: React.ReactNode | undefined;
  /**
   Заголовок.
   */
  title?: React.ReactNode | undefined;
  /**
   Позволяет поменять тег используемый для заголовка.
   */
  titleComponent?: React.ElementType | undefined;
  /**
   Текст.
   */
  description?: React.ReactNode | undefined;
  /**
   Нижний текст.
   */
  caption?: React.ReactNode | undefined;
  /**
    Максимальная высота изображения.
   */
  maxHeight?: number | undefined;
  /**
   * Внешний вид карточки.
   */
  mode?: 'tint' | 'shadow' | 'outline' | 'outline-tint' | 'plain' | undefined;
  /**
   * Пользовательское значения стиля `object-fit` для картинки
   * Подробнее можно почитать в [документации](https://developer.mozilla.org/ru/docs/Web/CSS/object-fit).
   */
  imageObjectFit?: React.CSSProperties['objectFit'] | undefined;
}

/**
 * @see https://vkui.io/components/content-card
 */
export const ContentCard = ({
  overTitle,
  title,
  titleComponent = 'span',
  description,
  caption,
  // card props
  className,
  mode = 'shadow',
  style,
  getRootRef,
  ref: refProp,
  // img props
  getRef,
  maxHeight,
  src,
  srcSet,
  alt = '',
  width = '100%',
  height,
  crossOrigin,
  decoding,
  loading,
  referrerPolicy,
  sizes,
  useMap,
  fetchPriority,
  imageObjectFit,
  hasHover = false,
  hasActive = false,
  Component = 'li',
  render,
  ...restProps
}: ContentCardProps): React.ReactNode => {
  return (
    <RootComponent
      getRootRef={getRootRef}
      ref={refProp}
      Component={Component}
      render={render}
      style={style}
      className={className}
      baseClassName={classNames(
        styles.host,
        stylesCardScrollGlobal.cardHost,
        stylesGroupGlobal.cardHost,
        stylesSplitColGlobal.cardHost,
        stylesCardGridGlobal.cardHost,
        mode === 'outline' && styles.modeOutline,
        mode === 'shadow' && styles.modeShadow,
        mode === 'plain' && styles.modePlain,
        (mode === 'outline' || mode === 'outline-tint') && styles.withBorder,
        restProps.disabled && styles.disabled,
      )}
    >
      <Tappable
        hasHover={hasHover}
        hasActive={hasActive}
        {...restProps}
        baseClassName={styles.tappable}
      >
        {(src || srcSet) && (
          <img
            // safari и firefox нужно чтобы атрибут `loading` был до `src`
            //
            // https://mihaly4.ru/image-loading-lazy-bug
            loading={loading}
            ref={getRef}
            className={styles.img}
            src={src}
            srcSet={srcSet}
            alt={alt}
            crossOrigin={crossOrigin}
            decoding={decoding}
            referrerPolicy={referrerPolicy}
            sizes={sizes}
            useMap={useMap}
            {...getFetchPriorityProp(fetchPriority)}
            height={height}
            width={width}
            style={{ maxHeight, objectFit: imageObjectFit }}
          />
        )}
        <div className={styles.body}>
          {hasReactNode(overTitle) && (
            <Caption
              className={classNames(styles.text, styles.overTitle)}
              weight="1"
              level="3"
              caps
            >
              {overTitle}
            </Caption>
          )}
          {hasReactNode(title) && (
            <Headline className={styles.text} weight="2" level="1" Component={titleComponent}>
              {title}
            </Headline>
          )}
          {hasReactNode(description) && <Text className={styles.text}>{description}</Text>}
          {hasReactNode(caption) && (
            <Footnote className={classNames(styles.text, styles.caption)}>{caption}</Footnote>
          )}
        </div>
      </Tappable>
    </RootComponent>
  );
};
