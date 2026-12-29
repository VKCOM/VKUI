import { classNames } from '@vkontakte/vkjs';
import type { HasComponent, HasRender, HTMLAttributesWithRootRef } from '../../types';
import { RootComponent } from '../RootComponent/RootComponent';
import styles from './Card.module.css';
import stylesCardGridGlobal from '../CardGrid/CardGrid.global.module.css';
import stylesCardScrollGlobal from '../CardScroll/CardScroll.global.module.css';
import stylesGroupGlobal from '../Group/Group.global.module.css';
import stylesSplitColGlobal from '../SplitCol/SplitCol.global.module.css';

export interface CardProps
  extends HTMLAttributesWithRootRef<HTMLDivElement>,
    HasComponent,
    HasRender<HTMLDivElement> {
  /**
   * Радиус скругления углов карточки. По умолчанию — `xl`.
   */
  borderRadius?: '2xs' | 'xs' | 's' | 'm' | 'l' | 'xl' | '2xl' | '3xl' | undefined;
}

const borderRadiusClassNames: Record<NonNullable<CardProps['borderRadius']>, string> = {
  '2xs': styles.radius2xs,
  xs: styles.radiusXs,
  s: styles.radiusS,
  m: styles.radiusM,
  l: styles.radiusL,
  xl: styles.radiusXl,
  '2xl': styles.radius2xl,
  '3xl': styles.radius3xl,
};

/**
 * @see https://vkui.io/components/card
 */
export const Card = ({ borderRadius = 'xl', ...restProps }: CardProps): React.ReactNode => {
  return (
    <RootComponent
      {...restProps}
      baseClassName={classNames(
        styles.host,
        stylesCardScrollGlobal.cardHost,
        stylesGroupGlobal.cardHost,
        stylesSplitColGlobal.cardHost,
        stylesCardGridGlobal.cardHost,
        borderRadiusClassNames[borderRadius],
      )}
    />
  );
};
