import { type Ref, useCallback } from 'react';
import * as React from 'react';
import { classNames } from '@vkontakte/vkjs';
import { useExternRef } from '../../hooks/useExternRef';
import { useFloatingElement, type UseFloatingElementProps } from '../../hooks/useFloatingElement';
import { injectAriaExpandedPropByRole } from '../../lib/accessibility';
import { animationFadeClassNames, transformOriginClassNames } from '../../lib/animation';
import type { ReferenceProps } from '../../lib/floating/useFloatingWithInteractions/types';
import { useIsomorphicLayoutEffect } from '../../lib/useIsomorphicLayoutEffect';
import { AppRootPortal } from '../AppRoot/AppRootPortal';
import { useScrollLock } from '../AppRoot/ScrollContext';
import {
  DEFAULT_ARROW_HEIGHT,
  DEFAULT_ARROW_PADDING,
  DefaultIcon,
} from '../FloatingArrow/DefaultIcon';
import { FloatingArrow } from '../FloatingArrow/FloatingArrow';
import { FocusTrapInternal } from '../FocusTrap/FocusTrap';
import type { PopoverProps } from './Popover';
import styles from './Popover.module.css';

const PopoverBackdropsContext = React.createContext<Array<Set<HTMLElement>>>([]);
const PopoverDescendantsContext = React.createContext<Array<Set<object>>>([]);
const PopoverParentContext = React.createContext<{
  hidden: boolean;
  zIndex: React.CSSProperties['zIndex'];
} | null>(null);

/* eslint-disable jsdoc/require-jsdoc */
interface PopoverPortalProps {
  backdropProps: NonNullable<PopoverProps['slotProps']>['backdrop'];
  children: (hidden: boolean, zIndex: React.CSSProperties['zIndex']) => React.ReactNode;
  hidden: boolean;
  modal: boolean;
  onBackdropClick?: VoidFunction | undefined;
  usePortal: PopoverProps['usePortal'];
  zIndex: React.CSSProperties['zIndex'];
  descendantBackdrops: Set<HTMLElement>;
  descendantPopovers: Set<object>;
  visibilityRef: React.RefObject<boolean>;
}
/* eslint-enable jsdoc/require-jsdoc */

const PopoverPortal = ({
  backdropProps,
  children,
  hidden: hiddenProp,
  modal,
  onBackdropClick,
  usePortal,
  zIndex,
  descendantBackdrops,
  descendantPopovers,
  visibilityRef,
}: PopoverPortalProps) => {
  const parent = React.useContext(PopoverParentContext);
  const hidden = hiddenProp || Boolean(parent?.hidden);
  const parentZIndex = parent?.zIndex;
  const isKeyword = (value: React.CSSProperties['zIndex']) =>
    /^(auto|inherit|initial|unset|revert|revert-layer)$/i.test(String(value).trim());
  const baseZIndex = zIndex ?? 'var(--vkui--z_index_popout)';
  const resolvedZIndex =
    parentZIndex !== undefined && !isKeyword(parentZIndex) && !isKeyword(baseZIndex)
      ? zIndex === undefined
        ? `calc(${parentZIndex} + 1)`
        : `max(calc(${parentZIndex} + 1), ${baseZIndex})`
      : baseZIndex;
  const parentContext = React.useMemo(
    () => ({ hidden, zIndex: resolvedZIndex }),
    [hidden, resolvedZIndex],
  );
  useIsomorphicLayoutEffect(() => {
    visibilityRef.current = !hidden;
    return () => {
      visibilityRef.current = false;
    };
  }, [hidden, visibilityRef]);
  useScrollLock(modal && !hidden);
  const ancestors = React.useContext(PopoverBackdropsContext);
  const popoverAncestors = React.useContext(PopoverDescendantsContext);
  const popoverId = React.useRef(null);
  useIsomorphicLayoutEffect(() => {
    if (hidden) {
      return;
    }
    popoverAncestors.forEach((popovers) => popovers.add(popoverId));
    return () => popoverAncestors.forEach((popovers) => popovers.delete(popoverId));
  }, [hidden, popoverAncestors, popoverId]);
  const popoverDescendants = React.useMemo(
    () => [...popoverAncestors, descendantPopovers],
    [popoverAncestors, descendantPopovers],
  );
  const backdropRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const backdrop = backdropRef.current;
    if (!backdrop) {
      return;
    }
    ancestors.forEach((backdrops) => backdrops.add(backdrop));
    return () => ancestors.forEach((backdrops) => backdrops.delete(backdrop));
  }, [ancestors, modal]);
  const descendants = React.useMemo(
    () => [...ancestors, descendantBackdrops],
    [ancestors, descendantBackdrops],
  );

  const {
    getRootRef: getBackdropRootRef,
    ref: backdropRefProp,
    className: backdropClassName,
    onClick: onBackdropClickProp,
    style: backdropStyle,
    ...restBackdropProps
  } = backdropProps ?? {};
  const mergedBackdropRef = useExternRef(backdropRef, getBackdropRootRef, backdropRefProp);

  return (
    <AppRootPortal usePortal={usePortal}>
      {modal && (
        <div
          {...restBackdropProps}
          ref={mergedBackdropRef}
          aria-hidden="true"
          className={classNames(styles.backdrop, hidden && styles.hidden, backdropClassName)}
          style={{ zIndex: !hidden ? resolvedZIndex : undefined, ...backdropStyle }}
          onClick={(event) => {
            onBackdropClickProp?.(event);
            onBackdropClick?.();
          }}
        />
      )}
      <PopoverBackdropsContext.Provider value={descendants}>
        <PopoverDescendantsContext.Provider value={popoverDescendants}>
          <PopoverParentContext.Provider value={parentContext}>
            {children(hidden, resolvedZIndex)}
          </PopoverParentContext.Provider>
        </PopoverDescendantsContext.Provider>
      </PopoverBackdropsContext.Provider>
    </AppRootPortal>
  );
};

export type UsePopoverProps = Omit<PopoverProps, 'children'> & {
  /** Отключает дополнительную область наведения вокруг всплывающего элемента. */
  disableSafeZone?: boolean;
  /** Скрывает всплывающий элемент до первого расчёта его позиции при открытии. */
  hideUntilPositioned?: boolean | undefined;
  [key: `data-${string}`]: string | number | boolean;
};

export type UsePopoverResult<ElementType extends HTMLElement = HTMLElement> = {
  /**
   * Реф на якорный элемент.
   */
  anchorRef: Ref<ElementType>;
  /**
   * Свойства для якорного элемента, содержит необходимые обработчики.
   */
  anchorProps: ReferenceProps<ElementType>;
  /**
   * Отрендеренный компонент всплывающего элемента.
   */
  popover: React.ReactNode | null;
};

export const usePopover = <ElementType extends HTMLElement = HTMLElement>({
  // UsePopoverProps
  getRootRef,
  ref: refProp,
  arrow: withArrow,
  arrowHeight = DEFAULT_ARROW_HEIGHT,
  arrowPadding = DEFAULT_ARROW_PADDING,
  placement = 'bottom-start',
  onPlacementChange,
  disableFlipMiddleware = false,
  disableShiftMiddleware = false,
  trigger = 'click',
  strategy,
  content,
  hoverDelay = 150,
  closeAfterClick,
  offsetByMainAxis = 8,
  offsetByCrossAxis = 0,
  sameWidth,
  hideWhenReferenceHidden,
  hideUntilPositioned,
  onReferenceHiddenChange,
  disabled,
  disableInteractive,
  disableCloseOnClickOutside,
  disableCloseOnEscKey,
  keepMounted = false,
  customMiddlewares,
  // uncontrolled
  defaultShown = false,
  // controlled
  shown: shownProp,
  onShownChange,
  onShownChanged,

  // Для AppRootPortal
  usePortal = true,

  // Для FloatingArrow
  arrowProps,
  ArrowIcon = DefaultIcon,

  // FocusTrapProps
  autoFocus = true,
  restoreFocus = true,
  className,
  noStyling = false,
  zIndex,
  disableFocusTrap,
  disableSafeZone = false,
  slotProps,
  modal = false,
  // a11y
  role = 'dialog',
  ...restPopoverProps
}: UsePopoverProps): UsePopoverResult<ElementType> => {
  const isModal = modal;
  const descendantBackdrops = React.useRef(new Set<HTMLElement>()).current;
  const descendantPopovers = React.useRef(new Set<object>()).current;
  const visibilityRef = React.useRef(false);
  const ignoreEscapeKeyDown = React.useCallback(
    () => !visibilityRef.current || descendantPopovers.size > 0,
    [descendantPopovers],
  );
  const ignoreClickOutside = React.useCallback(
    (event: MouseEvent) =>
      !visibilityRef.current ||
      descendantPopovers.size > 0 ||
      (event.target instanceof Node &&
        Array.from(descendantBackdrops).some((backdrop) =>
          backdrop.contains(event.target as Node),
        )),
    [descendantBackdrops, descendantPopovers],
  );
  // В модальном режиме закрытие обрабатывает backdrop. Глобальный обработчик вызвал бы закрытие
  // повторно и передал бы событие родительскому Popover.
  const disableGlobalCloseOnClickOutside = isModal || disableCloseOnClickOutside;
  const focusTrapRootRef = useExternRef(getRootRef, refProp);
  const renderFloatingComponent: UseFloatingElementProps<HTMLDivElement>['renderFloatingComponent'] =
    React.useCallback(
      ({
        shown,
        middlewareData,
        placement: resolvedPlacement,
        setArrowRef,
        floatingRef,
        floatingProps,
        willBeHide,
        onRestoreFocus,
        onClose,
        onClickOutside,
      }) => {
        if (!shown && !keepMounted) {
          return null;
        }
        const hidden = keepMounted && !shown;

        let arrow: React.ReactElement | null = null;
        if (withArrow) {
          const { arrow: arrowCoords } = middlewareData;
          arrow = (
            <FloatingArrow
              iconClassName={noStyling ? undefined : styles.arrow}
              {...arrowProps}
              coords={arrowCoords}
              placement={resolvedPlacement}
              getRootRef={setArrowRef}
              Icon={ArrowIcon}
            />
          );
        }
        return (
          <PopoverPortal
            backdropProps={slotProps?.backdrop}
            descendantBackdrops={descendantBackdrops}
            descendantPopovers={descendantPopovers}
            hidden={hidden}
            modal={isModal}
            onBackdropClick={
              disabled || disableCloseOnClickOutside || willBeHide
                ? undefined
                : () => {
                    if (descendantPopovers.size === 0) {
                      onClickOutside();
                    }
                  }
            }
            usePortal={usePortal}
            zIndex={zIndex}
            visibilityRef={visibilityRef}
          >
            {(hidden, resolvedZIndex) => (
              <div
                ref={floatingRef}
                className={classNames(
                  styles.host,
                  !disableSafeZone && styles.withSafeZone,
                  hidden && styles.hidden,
                )}
                {...floatingProps}
                style={{
                  zIndex: !hidden ? resolvedZIndex : undefined,
                  ...floatingProps.style,
                }}
              >
                <FocusTrapInternal
                  rootRef={focusTrapRootRef}
                  mount={!hidden}
                  disabled={hidden || disableFocusTrap}
                  autoFocus={disableInteractive ? false : autoFocus}
                  restoreFocus={restoreFocus ? () => onRestoreFocus(restoreFocus) : false}
                >
                  <div
                    {...restPopoverProps}
                    tabIndex={-1}
                    ref={focusTrapRootRef}
                    role={role}
                    aria-modal={isModal || restPopoverProps['aria-modal']}
                    className={classNames(
                      styles.in,
                      noStyling ? undefined : styles.inWithStyling,
                      willBeHide ? animationFadeClassNames.fadeOut : animationFadeClassNames.fadeIn,
                      transformOriginClassNames[resolvedPlacement],
                      className,
                    )}
                  >
                    {arrow}
                    {typeof content === 'function' ? content({ onClose }) : content}
                  </div>
                </FocusTrapInternal>
              </div>
            )}
          </PopoverPortal>
        );
      },
      [
        ArrowIcon,
        arrowProps,
        autoFocus,
        className,
        content,
        descendantBackdrops,
        descendantPopovers,
        disableCloseOnClickOutside,
        disableFocusTrap,
        disableInteractive,
        disableSafeZone,
        disabled,
        focusTrapRootRef,
        keepMounted,
        isModal,
        noStyling,
        restPopoverProps,
        restoreFocus,
        role,
        slotProps?.backdrop,
        usePortal,
        withArrow,
        zIndex,
      ],
    );

  const remapReferenceProps: Exclude<UseFloatingElementProps['remapReferenceProps'], undefined> =
    useCallback(
      ({ shown, ...referenceProps }) => injectAriaExpandedPropByRole(referenceProps, shown, role),
      [role],
    );

  const { anchorRef, anchorProps, component } = useFloatingElement<ElementType, HTMLDivElement>({
    arrow: withArrow,
    arrowHeight,
    arrowPadding,
    placement,
    offsetByMainAxis,
    offsetByCrossAxis,
    sameWidth,
    hideWhenReferenceHidden,
    hideUntilPositioned,
    disableFlipMiddleware,
    disableShiftMiddleware,
    customMiddlewares,

    trigger,
    strategy,
    hoverDelay,
    onReferenceHiddenChange,
    closeAfterClick,
    disabled,
    disableInteractive,
    disableCloseOnClickOutside: disableGlobalCloseOnClickOutside,
    ignoreClickOutside,
    ignoreIframeClickOutside: ignoreEscapeKeyDown,
    disableCloseOnEscKey,
    ignoreEscapeKeyDown,
    defaultShown,
    shown: shownProp,
    onShownChange,
    onShownChanged,

    onPlacementChange,
    renderFloatingComponent,
    remapReferenceProps,
  });

  return {
    anchorRef,
    anchorProps,
    popover: component,
  };
};
