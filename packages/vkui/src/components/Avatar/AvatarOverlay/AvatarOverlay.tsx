import { classNames } from '@vkontakte/vkjs';
import {
  ImageBaseOverlay,
  type ImageBaseOverlayProps,
} from '../../ImageBase/ImageBaseOverlay/ImageBaseOverlay';
import styles from './AvatarOverlay.module.css';

export type AvatarOverlayProps = ImageBaseOverlayProps & {
  /**
   * Размывает изображение под оверлеем и использует вторичный цвет затемнения.
   */
  blurred?: boolean | undefined;
};

export const AvatarOverlay = ({ blurred = false, className, ...restProps }: AvatarOverlayProps) => (
  <ImageBaseOverlay {...restProps} className={classNames(blurred && styles.blurred, className)} />
);
