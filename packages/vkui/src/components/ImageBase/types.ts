export const imageBaseSizes = [16, 20, 24, 28, 32, 36, 40, 44, 48, 56, 64, 72, 80, 88, 96] as const;

export type ImageBaseSize = (typeof imageBaseSizes)[number];

export type ImageBaseExpectedIconProps = {
  /**
   * Ширина иконки.
   */
  width?: number | undefined;
  /**
   * Высота иконки.
   */
  height?: number | undefined;
  /**
   * `className` для иконки.
   */
  className?: string | undefined;
};

export interface ImageBaseContextProps {
  /**
   * Размер картинки.
   */
  size: ImageBaseSize | number;
  /**
   * Обработчики события `mouseOver`.
   */
  onMouseOverHandlers: VoidFunction[];
  /**
   * Обработчики события `mouseOut`.
   */
  onMouseOutHandlers: VoidFunction[];
}
