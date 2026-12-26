import type * as React from 'react';
import type { HasRootRef } from '../../../types';
import type { ImageBaseExpectedIconProps } from '../types';

export interface ImageBaseOverlayCommonProps
  extends React.AriaAttributes,
    HasRootRef<HTMLDivElement> {
  /**
   * Задаёт тему оформления.
   *
   * > По умолчанию берётся из параметра `appearance` в `ConfigProvider`.
   */
  theme?: 'dark' | 'light' | undefined;
  /**
   * Определяет, когда показывать оверлей.
   *
   * - `"on-hover"` — при наведении указателя мыши.
   * - `"always"` — всегда.
   *
   * > По умолчанию режим зависит от наличия мыши.
   * > Чтобы определить, есть ли мышь, нужны два рендера. Поэтому на устройствах без мыши
   * > оверлей появится не раньше второго рендера.
   * > Если это критично, например при SSR, явно задайте `visibility` или укажите `hasPointer` в
   * > [AdaptivityProvider](https://vkui.io/components/adaptivity-provider/).
   */
  visibility?: 'on-hover' | 'always' | undefined;
  /**
   * `className` для компонента.
   */
  className?: string | undefined;
}

export interface ImageBaseOverlayInteractiveProps extends ImageBaseOverlayCommonProps {
  /**
   * Обработчик взаимодействия с элементом.
   */
  onClick: React.MouseEventHandler<HTMLElement>;
  /**
   * Принимает иконку.
   *
   *
   * > 📝 Нужный для `<ImageBase size={...} />` размер можно узнать из функции `getOverlayIconSizeByImageBaseSize()`.
   *
   * > Рекомендуем использовать иконки из `@vkontakte/icons`.
   *
   * > 📊️ Если используете свою иконку, назовите её по шаблону `Icon<size><name>`
   * > или передайте ей параметр `width`. Тогда VKUI сможет проверить размер иконки
   * > и вывести подсказку в консоль.
   */
  children: React.ReactElement<ImageBaseExpectedIconProps>;
}

export interface ImageBaseOverlayNonInteractiveProps extends ImageBaseOverlayCommonProps {
  /**
   * Чтобы отключить интерактивность самого компонента, передайте `undefined` или не задавайте `onClick`.
   * Тогда в `children` можно передать отдельные интерактивные элементы.
   */
  onClick?: undefined;
  /**
   * Содержимое.
   */
  children: React.ReactNode;
}
