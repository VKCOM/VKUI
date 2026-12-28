import { classNames } from '@vkontakte/vkjs';
import type { AlignType, HTMLAttributesWithRootRef } from '../../types';
import { RootComponent } from '../RootComponent/RootComponent';
import styles from './ButtonGroup.module.css';

const stylesMode = {
  vertical: styles.modeVertical,
  horizontal: styles.modeHorizontal,
};

const stylesGap = {
  space: styles.gapSpace,
  s: styles.gapS,
  m: styles.gapM,
};

const stylesAlign = {
  left: styles.alignLeft,
  center: styles.alignCenter,
  right: styles.alignRight,
};

export interface ButtonGroupProps extends HTMLAttributesWithRootRef<HTMLDivElement> {
  /**
   * Располагает элементы группы по вертикали или горизонтали.
   */
  mode?: 'vertical' | 'horizontal' | undefined;
  /**
   * Задаёт вертикальный или горизонтальный отступ в зависимости от `mode`.
   */
  gap?: 'none' | 'space' | 's' | 'm' | undefined;
  /**
   * Растягивает компонент на всю ширину контейнера.
   *
   * При необходимости задайте растягивание дочерних элементов отдельно.
   */
  stretched?: boolean | undefined;
  /**
   * Горизонтальное выравнивание элементов внутри группы.
   */
  align?: AlignType | undefined;
}

/**
 * @see https://vkui.io/components/button-group
 */
export const ButtonGroup = ({
  mode = 'horizontal',
  gap = 'm',
  stretched = false,
  align = 'left' /* NOTE: Чтобы блоки по-умолчанию не растягивались на всю ширину контейнера */,
  ...restProps
}: ButtonGroupProps): React.ReactNode => {
  return (
    <RootComponent
      baseClassName={classNames(
        styles.host,
        stylesMode[mode],
        gap !== 'none' && stylesGap[gap],
        stretched && styles.stretched,
        stylesAlign[align],
      )}
      role="group"
      {...restProps}
    />
  );
};
