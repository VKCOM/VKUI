'use client';

import * as React from 'react';
import type {
  DensityTypeValues,
  SizeTypeValues,
  ViewHeightType,
  ViewWidthType,
} from '../../lib/adaptivity';

export interface DensityProps {
  /**
   * Тип размера экрана по горизонтали.
   * @deprecated Since 8.0.0. Будет удалено в **VKUI v10**.
   * Вместо `sizeX="compact"` используйте `viewWidth={ViewWidth.MOBILE}`,
   * а вместо `sizeX="regular"` — `viewWidth={ViewWidth.SMALL_TABLET}` (https://github.com/VKCOM/VKUI/issues/9015).
   */
  sizeX?: SizeTypeValues | undefined; // TODO [>=10]: #9015 удалить свойство
  /**
   * Тип размера экрана по вертикали.
   * @deprecated Since 8.0.0. Будет удалено в **VKUI v10**. Используйте `density` (https://github.com/VKCOM/VKUI/issues/9015).
   */
  sizeY?: SizeTypeValues | undefined; // TODO [>=10]: #9015 удалить свойство
  /**
   * Тип размера экрана.
   */
  density?: DensityTypeValues | undefined;
}

export interface AdaptivityProps extends DensityProps {
  /**
   * Тип ширины экрана для адаптивного отображения.
   */
  viewWidth?: ViewWidthType | undefined;
  /**
   * Тип высоты экрана для адаптивного отображения.
   */
  viewHeight?: ViewHeightType | undefined;
  /**
   * Есть ли у устройства указатель, например мышь.
   */
  hasPointer?: boolean | undefined;
  /**
   * @deprecated Since 7.3.0. Будет удалено в **VKUI v9** (https://github.com/VKCOM/VKUI/pull/8490).
   */
  hasHover?: boolean | undefined; // TODO [>=9]: удалить неиспользуемое свойство
}

export const AdaptivityContext: React.Context<AdaptivityProps> =
  React.createContext<AdaptivityProps>({});
