'use client';

import * as React from 'react';
import { classNames } from '@vkontakte/vkjs';
import { useAdaptivity } from '../../hooks/useAdaptivity';
import { useExternRef } from '../../hooks/useExternRef';
import { useMediaQueries } from '../../hooks/useMediaQueries';
import { ViewWidth, viewWidthToClassName } from '../../lib/adaptivity';
import type { HTMLAttributesWithRootRef } from '../../types';
import { RootComponent } from '../RootComponent/RootComponent';
import { SplitColContext } from './SplitColContext';
import stylesGlobal from './SplitCol.global.module.css';
import styles from './SplitCol.module.css';

const breakpointClassNames = {
  none: classNames(styles.viewWidthNone, stylesGlobal.vkuiInternalSplitColViewWidthNone),
  tabletMinus: styles.viewWidthTabletMinus,
  smallTabletPlus: styles.viewWidthSmallTabletPlus,
  tabletPlus: stylesGlobal.vkuiInternalSplitColViewWidthTabletPlus,
};

function useTransitionAnimate(animateProp?: boolean) {
  const { viewWidth } = useAdaptivity();
  const [animate, setAnimate] = React.useState(Boolean(animateProp));
  const mediaQueries = useMediaQueries();

  React.useEffect(() => {
    if (animateProp !== undefined) {
      setAnimate(animateProp);
      return;
    }

    if (viewWidth !== undefined) {
      setAnimate(viewWidth < ViewWidth.TABLET);
      return;
    }

    // eslint-disable-next-line no-restricted-properties
    const listener = () => setAnimate(!mediaQueries.smallTabletPlus.matches);
    listener();

    mediaQueries.smallTabletPlus.addEventListener('change', listener);
    return () => {
      mediaQueries.smallTabletPlus.removeEventListener('change', listener);
    };
  }, [animateProp, viewWidth, mediaQueries]);

  return animate;
}

export interface SplitColProps extends HTMLAttributesWithRootRef<HTMLDivElement> {
  /**
   * Ширина колонки.
   */
  width?: number | string | undefined;
  /**
   * Максимальная ширина колонки.
   */
  maxWidth?: number | string | undefined;
  /**
   * Минимальная ширина колонки.
   */
  minWidth?: number | string | undefined;
  /**
   * При `false` переходы между компонентами `Panel` происходят без анимации.
   */
  animate?: boolean | undefined;
  /**
   * Добавляет фиксированные боковые отступы при `viewWidth >= ViewWidth.SMALL_TABLET`.
   * Если `viewWidth` не задано, ширину окна проверяет медиазапрос.
   */
  autoSpaced?: boolean | undefined;
  /**
   * Фиксированное положение колонки.
   */
  fixed?: boolean | undefined;
  /**
   * Растягивает колонку на всю доступную ширину при `viewWidth < ViewWidth.TABLET`.
   * Если `viewWidth` не задано, ширину окна проверяет медиазапрос.
   */
  stretchedOnMobile?: boolean | undefined;
}

/**
 * @see https://vkui.io/components/split-layout#split-col
 */
export const SplitCol = (props: SplitColProps): React.ReactNode => {
  const {
    children,
    width,
    maxWidth,
    minWidth,
    animate: animateProp,
    fixed,
    autoSpaced,
    stretchedOnMobile,
    getRootRef,
    ref: refProp,
    ...restProps
  } = props;
  const baseRef = useExternRef(getRootRef, refProp);
  const { viewWidth } = useAdaptivity();
  const animate = useTransitionAnimate(animateProp);

  const contextValue = React.useMemo(
    () => ({
      colRef: baseRef,
      animate,
    }),
    [animate, baseRef],
  );

  return (
    <RootComponent
      {...restProps}
      baseStyle={{
        width,
        maxWidth,
        minWidth,
      }}
      getRootRef={baseRef}
      baseClassName={classNames(
        styles.host,
        viewWidthToClassName(breakpointClassNames, viewWidth),
        autoSpaced && classNames(styles.spacedAuto, stylesGlobal.vkuiInternalSplitColSpacedAuto),
        fixed && styles.fixed,
        stretchedOnMobile && styles.stretchedOnMobile,
      )}
    >
      <SplitColContext.Provider value={contextValue}>
        {fixed ? <div className={styles.fixedInner}>{children}</div> : children}
      </SplitColContext.Provider>
    </RootComponent>
  );
};
