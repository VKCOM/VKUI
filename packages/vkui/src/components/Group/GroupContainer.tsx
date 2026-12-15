'use client';

import * as React from 'react';
import { classNames } from '@vkontakte/vkjs';
import { useModalContext } from '../../context/ModalContext';
import { useAdaptivity } from '../../hooks/useAdaptivity';
import { type SizeTypeValues, ViewWidth, type ViewWidthType } from '../../lib/adaptivity';
import { resolveLayoutProps } from '../../lib/layouts';
import type { LayoutProps } from '../../lib/layouts/types';
import { warnOnce } from '../../lib/warnOnce';
import type { HasComponent, HasRender, HTMLAttributesWithRootRef } from '../../types';
import { AppRootContext } from '../AppRoot/AppRootContext';
import { RootComponent } from '../RootComponent/RootComponent';
import stylesGlobal from './Group.global.module.css';
import styles from './Group.module.css';
import stylesPanelHeaderGlobal from '../PanelHeader/PanelHeader.global.module.css';

function getViewWidthClassName(
  viewWidth: ViewWidthType | 'none',
  legacySizeX: SizeTypeValues | undefined,
) {
  // TODO [>=10]: #9015 Удалить это условие
  if (legacySizeX !== undefined) {
    return legacySizeX === 'regular'
      ? styles.viewWidthSmallTabletPlus
      : styles.viewWidthSmallTabletMinus;
  }
  if (viewWidth === 'none') {
    return classNames(styles.viewWidthNone, stylesGlobal.vkuiInternalGroupViewWidthNone);
  }
  return viewWidth >= ViewWidth.SMALL_TABLET
    ? styles.viewWidthSmallTabletPlus
    : styles.viewWidthSmallTabletMinus;
}

const stylesMode = {
  none: classNames(styles.modeNone, stylesGlobal.vkuiInternalGroupModeNone),
  plain: classNames(styles.modePlain, stylesGlobal.vkuiInternalGroupModePlain),
  card: classNames(styles.modeCard, stylesGlobal.vkuiInternalGroupModeCard),
};

const stylesPadding = {
  s: styles.paddingS,
  m: styles.paddingM,
};

type GroupMode = 'plain' | 'card' | 'none';

/**
 * Вычисляем layoutMode для Group.
 */
function useGroupMode(
  forcedLayoutMode: GroupContainerProps['layoutMode'],
  viewWidth: ViewWidthType | 'none',
  legacySizeX: SizeTypeValues | undefined,
  isInsideModal: boolean,
): GroupMode {
  const { layoutMode } = React.useContext(AppRootContext);

  if (forcedLayoutMode) {
    return forcedLayoutMode;
  }

  if (isInsideModal) {
    return 'plain';
  }

  if (layoutMode) {
    return layoutMode;
  }

  // TODO [>=10]: #9015 Удалить это условие
  if (legacySizeX !== undefined) {
    return legacySizeX === 'regular' ? 'card' : 'plain';
  }

  if (viewWidth !== 'none') {
    return viewWidth >= ViewWidth.SMALL_TABLET ? 'card' : 'plain';
  }

  return 'none';
}

export type GroupContainerProps = HTMLAttributesWithRootRef<HTMLElement> &
  HasComponent &
  HasRender<HTMLElement> &
  Pick<LayoutProps, 'blockSize'> & {
    /**
    `show` (только для `layoutMode="plain"`) - разделитель всегда показывается
    `hide` - разделитель всегда спрятан,
    `auto` - разделитель рисуется автоматически между соседними группами.
   */
    separator?: 'show' | 'hide' | 'auto' | undefined;
    /**
     * Режим отображения. Если установлен `card`, выглядит как карточка c
     * обводкой и внешними отступами. Если `plain` — без отступов и обводки.
     * По умолчанию режим отображения зависит от `viewWidth` (`card` при `SMALL_TABLET` и `plain` при `MOBILE`)
     * В модальных окнах по умолчанию `plain`.
     */
    layoutMode?: 'plain' | 'card' | undefined;
    /**
     * @deprecated Используйте `layoutMode`.
     */
    mode?: 'plain' | 'card' | undefined;
    /**
     * Отвечает за отступы вокруг контента в режиме `card`.
     */
    padding?: 's' | 'm' | undefined;
    /**
     * Отключает закругление в начале блока.
     */
    noBlockStartRounding?: boolean | undefined;
    /**
     * Отключает закругление в конце блока.
     */
    noBlockEndRounding?: boolean | undefined;
  };

const warn = warnOnce('Group');

export const GroupContainer = ({
  children,
  separator = 'auto',
  layoutMode: layoutModeProp,
  mode: modeProp,
  padding = 'm',
  blockSize,
  tabIndex: tabIndexProp,
  noBlockStartRounding,
  noBlockEndRounding,
  ...restProps
}: GroupContainerProps) => {
  const isInsideModal = useModalContext().id !== null;
  const { sizeX: legacySizeX, viewWidth = 'none' } = useAdaptivity();

  const mode = useGroupMode(layoutModeProp ?? modeProp, viewWidth, legacySizeX, isInsideModal);
  const resolvedLayoutProps = resolveLayoutProps({ blockSize });

  const isTabPanel = restProps.role === 'tabpanel';

  if (
    process.env.NODE_ENV === 'development' &&
    isTabPanel &&
    (!restProps['aria-controls'] || !restProps['id'])
  ) {
    warn(
      'При использовании роли "tabpanel" необходимо задать значение свойств "aria-controls" и "id"',
    );
  }

  const tabIndex = isTabPanel && tabIndexProp === undefined ? 0 : tabIndexProp;

  let siblingSeparatorElement: React.ReactNode = null;
  switch (separator) {
    case 'auto':
      siblingSeparatorElement = <div className={styles.separatorSibling} />;
      break;
    case 'show':
      siblingSeparatorElement = (
        <div
          className={classNames(
            styles.separatorSibling,
            mode === 'plain' || mode === 'none' ? styles.separatorSiblingForced : undefined,
          )}
        />
      );
      break;
    case 'hide':
      break;
  }
  return (
    <>
      <RootComponent
        Component="section"
        {...restProps}
        tabIndex={tabIndex}
        baseStyle={resolvedLayoutProps.style}
        baseClassName={classNames(
          resolvedLayoutProps.className,
          stylesGlobal.vkuiInternalGroup,
          stylesPanelHeaderGlobal.groupHost,
          noBlockStartRounding === undefined &&
            stylesPanelHeaderGlobal.groupNoBlockStartRoundingUndefined,
          styles.host,
          blockSize !== undefined && styles.hasBlockSize,
          getViewWidthClassName(viewWidth, legacySizeX),
          mode === 'plain' && isInsideModal && styles.modePlainInsideModal,
          stylesMode[mode],
          stylesPadding[padding],
          noBlockStartRounding === undefined && styles.noBlockStartRoundingUndefined,
          noBlockEndRounding === undefined && styles.noBlockEndRoundingUndefined,
          noBlockStartRounding !== true && styles.noBlockStartRoundingFalseOrUndefined,
          noBlockEndRounding !== true && styles.noBlockEndRoundingFalseOrUndefined,
        )}
      >
        {children}
      </RootComponent>
      {siblingSeparatorElement}
    </>
  );
};
