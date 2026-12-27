import type * as React from 'react';

export const DEFAULT_ARROW_WIDTH = 20;
export const DEFAULT_ARROW_HEIGHT = 8;
export const DEFAULT_ARROW_PADDING = 10;

const PLATFORM_HEIGHT = 1;
const ARROW_HEIGHT_WITH_WHITE_SPACE = DEFAULT_ARROW_HEIGHT + PLATFORM_HEIGHT;

/**
 * Стрелка для всплывающих окон.
 *
 * Примечание 1.
 *
 * SVG-элемент `<path />` изображает стрелку с прямоугольным основанием высотой 1 пиксель.
 * Основание закрывает белую полоску, которая может появиться между содержимым и стрелкой
 * при изменении масштаба страницы.
 *
 * Чтобы скрыть полоску, выполните два действия.
 * 1. Прибавьте высоту основания к `height` и высоте в `viewBox` SVG-контейнера.
 * 2. Сместите SVG-контейнер на высоту основания. В CSS для этого используется `translateY(1px)`.
 *
 * Описание проблемы в [задаче #2123](https://github.com/VKCOM/VKUI/issues/2123).
 *
 * @since 7.0.0
 */
export const DefaultIcon = (props: React.SVGAttributes<SVGSVGElement>): React.ReactNode => {
  return (
    <svg
      width={DEFAULT_ARROW_WIDTH}
      height={ARROW_HEIGHT_WITH_WHITE_SPACE}
      viewBox={`0 0 ${DEFAULT_ARROW_WIDTH} ${ARROW_HEIGHT_WITH_WHITE_SPACE}`}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M10 0c3 0 6 8 10 8v1H0V8c3.975 0 7-8 10-8Z" fill="currentColor" />
    </svg>
  );
};
