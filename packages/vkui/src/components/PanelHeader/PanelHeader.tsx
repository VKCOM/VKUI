'use client';

import type * as React from 'react';
import { classNames } from '@vkontakte/vkjs';
import { useModalContext } from '../../context/ModalContext';
import { useAdaptivity } from '../../hooks/useAdaptivity';
import {
  getAdaptivityConditionalRenderForSizeXCompact,
  useAdaptivityConditionalRender,
} from '../../hooks/useAdaptivityConditionalRender';
import { useRootRef } from '../../hooks/useExternRef';
import { usePlatform } from '../../hooks/usePlatform';
import { type SizeTypeValues, ViewWidth, type ViewWidthType } from '../../lib/adaptivity';
import type {
  HasComponent,
  HasDataAttribute,
  HasRef,
  HTMLAttributesWithRootRef,
} from '../../types';
import { useConfigProvider } from '../ConfigProvider/ConfigProviderContext';
import { FixedLayout } from '../FixedLayout/FixedLayout';
import { OnboardingTooltipContainer } from '../OnboardingTooltip/OnboardingTooltipContainer';
import { RootComponent } from '../RootComponent/RootComponent';
import { Separator } from '../Separator/Separator';
import { Text } from '../Typography/Text/Text';
import stylesGlobal from './PanelHeader.global.module.css';
import styles from './PanelHeader.module.css';
import stylesSplitColGlobal from '../SplitCol/SplitCol.global.module.css';

const platformClassNames = {
  ios: styles.ios,
  android: styles.android,
  vkcom: classNames(styles.vkcom, stylesGlobal.vkuiInternalPanelHeaderVkcom),
};

function getViewWidthClassName(
  viewWidth: ViewWidthType | 'none',
  legacySizeX: SizeTypeValues | undefined,
) {
  // TODO [>=10]: #9015 Удалить это условие
  if (legacySizeX !== undefined && legacySizeX === 'regular') {
    return styles.viewWidthSmallTabletPlus;
  }
  if (viewWidth === 'none') {
    return styles.viewWidthNone;
  }
  if (viewWidth >= ViewWidth.SMALL_TABLET) {
    return styles.viewWidthSmallTabletPlus;
  }
  return;
}

const densityClassNames = {
  none: styles.densityNone,
  compact: styles.densityCompact,
};

export interface PanelHeaderProps
  extends HTMLAttributesWithRootRef<HTMLDivElement>,
    HasRef<HTMLDivElement> {
  /**
   * Добавляет элемент слева.
   */
  before?: React.ReactNode | undefined;
  /**
   * Добавляет элемент справа.
   *
   * Если элементов несколько, добавляет отступы между ними.
   */
  after?: React.ReactNode | undefined;
  /**
   * Тип разделителя под шапкой.
   *
   * - `"none"` — скрывает разделитель.
   * - `"separator"` — показывает разделитель в двух случаях:
   *      - на платформе `vkcom`,
   *      - на платформах `android` и `ios` при `<AdaptivityProvider viewWidth={ViewWidth.MOBILE} />`.
   * - `"spacing"` — добавляет отступ на платформах `android` и `ios` при `<AdaptivityProvider viewWidth={ViewWidth.SMALL_TABLET} />`.
   * - `"auto"` — выбирает между `"separator"` и `"spacing"` по этим условиям.
   */
  delimiter?: 'auto' | 'none' | 'separator' | 'spacing' | undefined;
  /**
   * Прозрачный фон компонента.
   */
  transparent?: boolean | undefined;
  /**
   * @deprecated Since 7.4.0. Будет удалено в **VKUI v9**.
   */
  shadow?: boolean | undefined; // TODO [>=9]: удалить неиспользуемое свойство свойство
  /**
   * Высота шапки будет игнорироваться контентом панели.
   */
  float?: boolean | undefined;
  /**
   * При `false` шапка остаётся в потоке документа. По умолчанию — `true`, на платформе `vkcom` — `false`.
   */
  fixed?: boolean | undefined;
  /**
   * По умолчанию как `Component` используется `span`.
   */
  typographyProps?:
    | (HasComponent & React.HTMLAttributes<HTMLElement> & HasDataAttribute)
    | undefined;
}

/* eslint-disable jsdoc/require-jsdoc */
interface PanelHeaderInProps {
  before?: PanelHeaderProps['before'] | undefined;
  after?: PanelHeaderProps['after'] | undefined;
  children?: PanelHeaderProps['children'] | undefined;
  typographyProps?: PanelHeaderProps['typographyProps'] | undefined;
}
/* eslint-enable jsdoc/require-jsdoc */

const PanelHeaderIn = ({ before, after, children, typographyProps = {} }: PanelHeaderInProps) => {
  const { Component = 'span', ...restProps } = typographyProps;
  const { hasCustomPanelHeaderAfter, customPanelHeaderAfterMinWidth } = useConfigProvider();
  const isInsideModal = useModalContext().id !== null;
  const platform = usePlatform();

  const afterSlotProps =
    !hasCustomPanelHeaderAfter || isInsideModal
      ? {
          children: after,
        }
      : {
          style: { minWidth: customPanelHeaderAfterMinWidth },
        };
  const typographyNode: React.ReactNode =
    platform === 'vkcom' ? (
      <Text weight="2" Component={Component} {...restProps}>
        {children}
      </Text>
    ) : (
      <Component className={styles.contentIn} {...restProps}>
        {children}
      </Component>
    );

  return (
    <OnboardingTooltipContainer fixed className={styles.in}>
      <div className={classNames(styles.before, stylesGlobal.vkuiInternalPanelHeaderBefore)}>
        {before}
      </div>
      <div className={classNames(styles.content, stylesSplitColGlobal.splitColPanelHeaderContent)}>
        {typographyNode}
      </div>
      <div
        className={classNames(styles.after, stylesGlobal.vkuiInternalPanelHeaderAfter)}
        {...afterSlotProps}
      />
    </OnboardingTooltipContainer>
  );
};

/**
 * @see https://vkui.io/components/panel-header
 */
export const PanelHeader = ({
  before,
  children,
  after,
  float = false,
  transparent = false,
  delimiter = 'auto',
  shadow,
  getRef,
  getRootRef,
  ref: refProp,
  fixed,
  typographyProps,
  ...restProps
}: PanelHeaderProps): React.ReactNode => {
  const platform = usePlatform();
  const { sizeX: legacySizeX, viewWidth = 'none', density = 'none' } = useAdaptivity();
  const { sizeX: adaptiveSizeX, viewWidth: adaptiveViewWidth } = useAdaptivityConditionalRender();
  const adaptivityConditionalRender = getAdaptivityConditionalRenderForSizeXCompact(
    adaptiveViewWidth,
    adaptiveSizeX,
    legacySizeX,
  );
  const isVKCOM = platform === 'vkcom';
  const isFixed = fixed !== undefined ? fixed : !isVKCOM;
  const externalRootRef = useRootRef(getRootRef, refProp);
  const rootRef = useRootRef(externalRootRef, !isFixed ? getRef : undefined);
  const separatorVisible = delimiter === 'auto' || delimiter === 'separator';
  const staticSeparatorVisible = !float && separatorVisible;
  const staticSpacingVisible =
    !isVKCOM && !float && (delimiter === 'auto' || delimiter === 'spacing');

  return (
    <RootComponent
      {...restProps}
      data-vkui-panel-header={isFixed ? 'fixed' : 'static'}
      baseClassName={classNames(
        styles.host,
        stylesGlobal.vkuiInternalPanelHeader,
        stylesGlobal.panelHeaderHost,
        platformClassNames.hasOwnProperty(platform)
          ? platformClassNames[platform]
          : platformClassNames.android,
        transparent && styles.trnsp,
        shadow && styles.shadow,
        !float && classNames(styles.static, stylesGlobal.vkuiInternalPanelHeaderStatic),
        staticSeparatorVisible &&
          classNames(styles.sep, stylesGlobal.vkuiInternalPanelHeaderStaticPanelSep),
        staticSpacingVisible && styles.hasSpacingDelimiter,
        !before &&
          classNames(
            styles.noBefore,
            stylesGlobal.vkuiInternalPanelHeaderNoBefore,
            platform === 'android' && stylesSplitColGlobal.splitColAndroidHeaderNoBefore,
          ),
        !after &&
          classNames(
            styles.noAfter,
            platform === 'android' && stylesSplitColGlobal.splitColAndroidHeaderNoAfter,
          ),
        isFixed && styles.hasFixed,
        getViewWidthClassName(viewWidth, legacySizeX),
        density !== 'regular' && densityClassNames[density],
      )}
      getRootRef={rootRef}
    >
      {isFixed ? (
        <FixedLayout
          className={classNames(styles.fixed, stylesGlobal.vkuiInternalPanelHeaderFixed)}
          vertical="top"
          getRootRef={getRef}
        >
          <PanelHeaderIn before={before} after={after} typographyProps={typographyProps}>
            {children}
          </PanelHeaderIn>
        </FixedLayout>
      ) : (
        <PanelHeaderIn before={before} after={after} typographyProps={typographyProps}>
          {children}
        </PanelHeaderIn>
      )}
      {isVKCOM
        ? separatorVisible && <Separator className={styles.separator} />
        : staticSeparatorVisible &&
          adaptivityConditionalRender && (
            <Separator className={adaptivityConditionalRender.className} padding />
          )}
    </RootComponent>
  );
};
