'use client';

import * as React from 'react';
import { classNames } from '@vkontakte/vkjs';
import { useAdaptivity } from '../../hooks/useAdaptivity';
import { useExternRef, useRootRef } from '../../hooks/useExternRef';
import { useGlobalOnClickOutside } from '../../hooks/useGlobalOnClickOutside';
import { usePlatform } from '../../hooks/usePlatform';
import { type SizeTypeValues, ViewWidth, type ViewWidthType } from '../../lib/adaptivity';
import { useCSSKeyframesAnimationController } from '../../lib/animation';
import { createPortal } from '../../lib/createPortal';
import { isElement, isHTMLElement } from '../../lib/dom';
import { sizeMiddleware, type UseFloatingMiddleware } from '../../lib/floating';
import { useIsomorphicLayoutEffect } from '../../lib/useIsomorphicLayoutEffect';
import { setRef, stopPropagation } from '../../lib/utils';
import type { HTMLAttributesWithRootRef } from '../../types';
import { useScrollLock } from '../AppRoot/ScrollContext';
import { EpicTabbarBackdropContext } from '../Epic/EpicContext';
import { OnboardingTooltipContainer } from '../OnboardingTooltip/OnboardingTooltipContainer';
import { usePopover } from '../Popover/usePopover';
import styles from './PanelHeaderContext.module.css';
import stylesGroupGlobal from '../Group/Group.global.module.css';
import stylesTabbarItemGlobal from '../TabbarItem/TabbarItem.global.module.css';

const panelHeaderContextMiddlewares: UseFloatingMiddleware[] = [
  {
    name: 'panelHeaderContextPosition',
    fn({ elements, rects }) {
      const { reference } = elements;
      if (
        isHTMLElement(reference) &&
        reference.parentElement?.dataset.vkuiPanelHeader === 'static'
      ) {
        // Сохраняем вертикальную позицию меню при прокрутке нефиксированной шапки.
        return { y: rects.reference.height };
      }
      return {};
    },
  },
  sizeMiddleware({
    apply({ availableHeight, elements }) {
      elements.floating.style.setProperty(
        '--vkui_internal--PanelHeaderContext__fade_height',
        `${Math.max(0, availableHeight)}px`,
      );
    },
  }),
];

function findPanelHeaderAnchor(element: HTMLElement): HTMLElement | null {
  // eslint-disable-next-line no-restricted-properties -- поиск по внутреннему data-атрибуту
  const branch = element.closest('[data-vkui-panel-header] ~ *');
  for (
    let sibling = branch?.previousElementSibling;
    sibling;
    sibling = sibling.previousElementSibling
  ) {
    if (sibling.hasAttribute('data-vkui-panel-header')) {
      // У фиксированной шапки корневой элемент остаётся в потоке как отступ.
      const header = sibling.firstElementChild;
      return isHTMLElement(header) ? header : null;
    }
  }
  return null;
}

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
    return classNames(styles.viewWidthNone, stylesGroupGlobal.vkuiInternalGroupViewWidthNone);
  }
  return viewWidth >= ViewWidth.SMALL_TABLET
    ? styles.viewWidthSmallTabletPlus
    : styles.viewWidthSmallTabletMinus;
}

export interface PanelHeaderContextProps extends HTMLAttributesWithRootRef<HTMLDivElement> {
  /**
   * Управление состоянием всплывающего элемента
   * true - элемент открыт, false - элемент закрыт.
   */
  opened: boolean;

  /**
   * Обработчик закрытия всплывающего элемента.
   */
  onClose: VoidFunction;
}

/**
 * @see https://vkui.io/components/panel-header-context
 */
export const PanelHeaderContext = ({
  children,
  opened = false,
  className,
  onClose,
  getRootRef,
  ref,
  ...restProps
}: PanelHeaderContextProps): React.ReactNode => {
  const platform = usePlatform();
  const { sizeX: legacySizeX, viewWidth = 'none' } = useAdaptivity();
  const tabbarElements = React.useContext(EpicTabbarBackdropContext);
  const [contentElement, setContentElement] = React.useState<HTMLDivElement | null>(null);
  const elementRef = useExternRef<HTMLDivElement>(setContentElement);
  const fallbackAnchorRef = React.useRef<HTMLDivElement>(null);
  const rootRef = useRootRef(getRootRef, ref);
  const [animationState, animationHandlers] = useCSSKeyframesAnimationController(
    opened ? 'enter' : 'exit',
    undefined,
    true,
  );
  const visible = animationState !== 'exited';
  const backdropClassName = classNames(
    styles.host,
    opened ? styles.opened : styles.closing,
    getViewWidthClassName(viewWidth, legacySizeX),
  );

  useScrollLock(platform !== 'vkcom' && visible);

  const handleGlobalOnClickOutside = React.useCallback(
    (event: MouseEvent) => {
      if (opened) {
        const target = event.target;
        if (isElement(target) && tabbarElements.some((element) => element.contains(target))) {
          event.preventDefault();
        }
        event.stopPropagation();
        onClose();
      }
    },
    [opened, onClose, tabbarElements],
  );

  useGlobalOnClickOutside(handleGlobalOnClickOutside, contentElement ? elementRef : null);

  const { anchorRef, popover } = usePopover({
    shown: visible,
    trigger: 'manual',
    sameWidth: true,
    offsetByMainAxis: 0,
    disableFlipMiddleware: true,
    disableShiftMiddleware: true,
    hideUntilPositioned: true,
    customMiddlewares: panelHeaderContextMiddlewares,
    disableCloseOnClickOutside: true,
    disableCloseOnEscKey: true,
    disableFocusTrap: true,
    restoreFocus: false,
    disableSafeZone: true,
    noStyling: true,
    usePortal: false,
    role: 'presentation',
    // Видимостью управляет анимация PanelHeaderContext.
    style: { animation: 'none' },
    onAnimationStart: stopPropagation,
    onAnimationEnd: stopPropagation,
    zIndex: restProps.style?.zIndex ?? 'var(--vkui_internal--z_index_panel_header_context)',
    content: (
      <OnboardingTooltipContainer
        {...restProps}
        fixed
        ref={rootRef}
        className={classNames(
          backdropClassName,
          styles.menu,
          platform === 'ios' && styles.ios,
          className,
        )}
      >
        <div className={styles.fade} />
        <div
          data-testid={process.env.NODE_ENV === 'test' ? 'content' : undefined}
          className={styles.in}
          ref={elementRef}
          {...animationHandlers}
        >
          <div className={styles.content}>{children}</div>
        </div>
      </OnboardingTooltipContainer>
    ),
  });

  useIsomorphicLayoutEffect(() => {
    const fallbackAnchor = fallbackAnchorRef.current;
    if (!fallbackAnchor) {
      setRef(null, anchorRef);
      return;
    }

    // Шапка может смениться без повторного рендера меню.
    const updateAnchor = (observer: MutationObserver) => {
      const header = findPanelHeaderAnchor(fallbackAnchor);
      setRef(header ?? fallbackAnchor, anchorRef);
      observer.disconnect();
      if (header?.parentElement) {
        observer.observe(header.parentElement, { childList: true });
      }
      for (let parent = fallbackAnchor.parentElement; parent; parent = parent.parentElement) {
        observer.observe(parent, { childList: true });
        if (parent === header?.parentElement?.parentElement) {
          break;
        }
      }
    };
    const observer = new MutationObserver((_, instance) => updateAnchor(instance));
    updateAnchor(observer);
    return () => observer.disconnect();
  }, [anchorRef, visible]);

  return (
    visible && (
      <React.Fragment>
        <div ref={fallbackAnchorRef} className={styles.anchor} aria-hidden />
        {popover}
        {/* Панель View создаёт свой контекст наложения под Tabbar. */}
        {popover &&
          tabbarElements.map((element) =>
            createPortal(
              <div
                className={classNames(
                  backdropClassName,
                  styles.tabbarBackdrop,
                  stylesTabbarItemGlobal.tabbarBackdrop,
                )}
                aria-hidden
              >
                <div className={styles.fade} />
              </div>,
              element,
            ),
          )}
      </React.Fragment>
    )
  );
};
