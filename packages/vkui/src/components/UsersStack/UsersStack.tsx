'use client';

import * as React from 'react';
import { classNames, hasReactNode } from '@vkontakte/vkjs';
import { useConfigDirection } from '../../hooks/useConfigDirection';
import type { HTMLAttributesWithRootRef } from '../../types';
import { RootComponent } from '../RootComponent/RootComponent';
import { Paragraph } from '../Typography/Paragraph/Paragraph';
import styles from './UsersStack.module.css';

const photoSize = 20;

export type UsersStackRenderWrapperProps = {
  /**
   * Контент для обёртки.
   */
  children: React.ReactElement;
  /**
   * Путь к фотографии.
   */
  ['data-src']: string;
};

export type UsersStackPhoto = {
  /**
   * Путь к фотографии.
   */
  src: string;
  /**
   * Функция отрисовки обёртки для фотографии.
   */
  renderWrapper?: ((props: UsersStackRenderWrapperProps) => React.ReactElement) | undefined;
};

export interface UsersStackProps extends HTMLAttributesWithRootRef<HTMLDivElement> {
  /**
   * Массив ссылок на фотографии либо массив структур типа `UsersStackPhoto`.
   */
  photos?: string[] | UsersStackPhoto[] | undefined;
  /**
   * Количество видимых аватаров. По умолчанию — 3.
   */
  visibleCount?: number | undefined;
  /**
   * Число в счётчике. По умолчанию равно количеству скрытых аватаров.
   * Счётчик отображается только для значений от 1 до 99.
   */
  count?: number | undefined;
}

/**
 * @see https://vkui.io/components/users-stack
 */
export const UsersStack = ({
  photos = [],
  visibleCount = 3,
  count = Math.max(0, photos.length - visibleCount),
  children,
  ...restProps
}: UsersStackProps): React.ReactNode => {
  const cmpId = React.useId();
  const direction = useConfigDirection();

  const canShowOthers = count > 0 && count < 100;
  const visiblePhotos = photos.slice(0, visibleCount);

  const photosElements = visiblePhotos.map((photo, i) => {
    const hasCutout = i < visiblePhotos.length - 1 || canShowOthers;
    const id = `UsersStackDefs${cmpId}${i}`;
    const hrefID = `#${id}`;
    const clipID = `UsersStackClip${cmpId}${i}`;
    const maskID = `UsersStackMask${cmpId}${i}`;

    const isPhotoType = typeof photo === 'object';
    const photoSrc = isPhotoType ? photo.src : photo;

    let photoElement = (
      <svg xmlns="http://www.w3.org/2000/svg" className={styles.item} aria-hidden display="block">
        <defs>
          <rect id={id} width={photoSize} height={photoSize} rx={6} />
          {hasCutout && (
            <mask
              id={maskID}
              maskUnits="userSpaceOnUse"
              x={0}
              y={0}
              width={photoSize}
              height={photoSize}
            >
              <rect width={photoSize} height={photoSize} fill="white" />
              {/* Вырез повторяет форму следующего аватара с зазором 1,5 px. */}
              <rect
                x={direction === 'ltr' ? 10.5 : -13.5}
                y={-1.5}
                width={23}
                height={23}
                rx={7.5}
                fill="black"
              />
            </mask>
          )}
        </defs>
        <clipPath id={clipID}>
          <use href={hrefID} />
        </clipPath>
        <g clipPath={`url(#${clipID})`} mask={hasCutout ? `url(#${maskID})` : undefined}>
          <use href={hrefID} className={styles.fill} />
          <image
            href={photoSrc}
            width={photoSize}
            height={photoSize}
            preserveAspectRatio="xMidYMid slice"
          />
          <use href={hrefID} fill="none" className={styles.border} />
        </g>
      </svg>
    );
    if (isPhotoType && photo.renderWrapper) {
      photoElement = photo.renderWrapper({
        'children': photoElement,
        'data-src': photoSrc,
      });
    }

    return (
      <div className={styles.photoWrapper} key={i}>
        {photoElement}
      </div>
    );
  });

  const othersElement = canShowOthers ? (
    <div className={styles.photoWrapper}>
      <span className={classNames(styles.item, styles.counter)}>+{count}</span>
    </div>
  ) : null;

  return (
    <RootComponent {...restProps} baseClassName={styles.host}>
      {(photosElements.length > 0 || othersElement) && (
        <div className={styles.photos} aria-hidden>
          {photosElements}
          {othersElement}
        </div>
      )}
      {hasReactNode(children) && <Paragraph className={styles.text}>{children}</Paragraph>}
    </RootComponent>
  );
};
