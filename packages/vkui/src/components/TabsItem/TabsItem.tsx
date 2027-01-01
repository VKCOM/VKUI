'use client';

import * as React from 'react';
import { classNames, hasReactNode } from '@vkontakte/vkjs';
import { useExternRef } from '../../hooks/useExternRef';
import { useReducedMotion } from '../../lib/animation/useReducedMotion';
import { getWindow, isHTMLElement } from '../../lib/dom';
import { getOverflowAncestors } from '../../lib/floating';
import { warnOnce } from '../../lib/warnOnce';
import type { AnchorHTMLAttributesOnly, HTMLAttributesWithRootRef } from '../../types';
import { checkClickable, Clickable, type ClickableProps } from '../Clickable/Clickable';
import { TabsContext } from '../Tabs/TabsContext';
import { TabsControllerContext } from '../Tabs/TabsControllerContext';
import {
  activeClass,
  hoverClass,
  type StateProps as InteractionModeProps,
} from '../Tappable/state';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden';
import styles from './TabsItem.module.css';
import groupStylesGlobal from '../Group/Group.global.module.css';
import stylesTabsGlobal from '../Tabs/Tabs.global.module.css';

const fillModeClassNames = {
  stretched: styles.stretched,
  shrinked: styles.shrinked,
};

// Размытие VKUIKit достигает пика за 165 мс и исчезает за следующие 165 мс.
const pressDuration = 330;
const pressEasing = 'cubic-bezier(0.3, 0, 0.7, 1)';

export interface TabsItemProps
  extends HTMLAttributesWithRootRef<HTMLElement>,
    AnchorHTMLAttributesOnly,
    InteractionModeProps,
    Pick<
      ClickableProps,
      'Component' | 'hovered' | 'activated' | 'hasActive' | 'hasHover' | 'focusVisibleMode'
    > {
  /**
   * Добавляет иконку размером 20 пикселей перед подписью.
   */
  before?: React.ReactNode | undefined;
  /**
   * Добавляет элемент слева от `after`.
   *
   * - `React.ReactElement` — [`Badge`](https://vkui.io/components/badge) с `mode="prominent"`
   *   или [`Counter`](https://vkui.io/components/counter) с `mode="prominent" size="s"`.
   * - `string | number` — текст рядом с подписью. Число отображается только при наличии подписи.
   */
  status?: React.ReactElement | string | number | undefined;
  /**
   * Добавляет иконку справа.
   *
   * Например, `<Icon16Dropdown />`.
   */
  after?: React.ReactNode | undefined;
  /**
   * Флаг для отображения выбранного состояния.
   */
  selected?: boolean | undefined;
  /**
   * Блокирует взаимодействие с компонентом.
   */
  disabled?: boolean | undefined;
}

const warn = warnOnce('TabsItem');

/**
 * @see https://vkui.io/components/tabs#tabs-item
 */
export const TabsItem = ({
  Component,
  before,
  children,
  status,
  after,
  selected: selectedProp = false,
  role = 'tab',
  tabIndex: tabIndexProp,
  getRootRef,
  ref: refProp,
  hoverMode = styles.hover,
  activeMode,
  hasActive = true,
  focusVisibleMode = 'inside',
  id,
  onClick,
  ...restProps
}: TabsItemProps): React.ReactNode => {
  const { layoutFillMode, scrollBehaviorToSelectedTab, withScrollToSelectedTab } =
    React.useContext(TabsContext);
  const controller = React.useContext(TabsControllerContext);

  const isTabFlow = role === 'tab';
  const hasLabel = hasReactNode(children);
  const isNumberStatus = typeof status === 'number';
  const showStatus = isNumberStatus ? hasLabel : hasReactNode(status);
  const hasOnlyAfter = !hasLabel && !showStatus && !hasReactNode(before) && hasReactNode(after);

  const selected = selectedProp || (!!id && controller?.selectedTab === id);

  if (process.env.NODE_ENV === 'development' && isTabFlow) {
    if (!restProps['aria-controls']) {
      warn(`Передайте в "aria-controls" id контролируемого блока`, 'warn');
    } else if (!id) {
      warn(
        `Передайте "id" компоненту для использования в "aria-labelledby" контролируемого блока`,
        'warn',
      );
    }
  }

  let tabIndex = tabIndexProp;
  if (isTabFlow && tabIndex === undefined) {
    tabIndex = selected ? 0 : -1;
  }

  const rootRef = useExternRef(getRootRef, refProp);
  const innerRef = React.useRef<HTMLSpanElement>(null);
  const pressAnimationRef = React.useRef<Animation | null>(null);
  const [pressAnimating, setPressAnimating] = React.useState(false);
  const reducedMotion = useReducedMotion();

  React.useEffect(() => {
    if (reducedMotion) {
      pressAnimationRef.current?.cancel();
    }
  }, [reducedMotion]);

  React.useEffect(
    () => () => {
      const animation = pressAnimationRef.current;
      pressAnimationRef.current = null;
      animation?.cancel();
    },
    [],
  );

  React.useEffect(
    function scrollToSelectedItem() {
      if (!withScrollToSelectedTab || !selected || !rootRef.current) {
        return;
      }

      const tabDOMRect = rootRef.current.getBoundingClientRect();
      const isTabVerticallyOutsideOfViewport =
        tabDOMRect.top < 0 ||
        tabDOMRect.bottom > rootRef.current.ownerDocument.documentElement.clientHeight;

      /* scrollIntoView может прокрутить как страницу, так и вложенные контейнеры,
       * если вкладка вертикально вне их видимой области. */
      if (isTabVerticallyOutsideOfViewport) {
        return;
      }

      const isTabVerticallyOutsideOfOverflowAncestor = getOverflowAncestors(rootRef.current).some(
        (ancestor) => {
          if (!isHTMLElement(ancestor)) {
            return false;
          }

          const ancestorStyle = getWindow(ancestor).getComputedStyle(ancestor);
          if (!/auto|scroll|overlay|hidden|clip/.test(ancestorStyle.overflowY)) {
            return false;
          }

          const ancestorDOMRect = ancestor.getBoundingClientRect();
          // При зуме границы могут быть дробными, а clientTop и размеры округляются.
          const borderTop = parseFloat(ancestorStyle.borderTopWidth) || 0;
          const borderBottom = parseFloat(ancestorStyle.borderBottomWidth) || 0;
          // Погрешность округления границ не должна считаться полосой прокрутки.
          const scrollbarHeight = Math.max(
            0,
            ancestor.offsetHeight - ancestor.clientHeight - Math.ceil(borderTop + borderBottom),
          );
          const ancestorTop = ancestorDOMRect.top + borderTop;
          let ancestorBottom = ancestorDOMRect.bottom - borderBottom - scrollbarHeight;
          if (scrollbarHeight > 0) {
            // Для полосы прокрутки используем консервативную нижнюю границу.
            ancestorBottom = Math.min(
              ancestorBottom,
              ancestorDOMRect.bottom -
                (ancestor.offsetHeight - ancestor.clientHeight - ancestor.clientTop),
            );
          }
          // DOMRect и вычисленные стили могут различаться на доли тысячной CSS-пикселя.
          const precision = 0.0001;
          return (
            tabDOMRect.top < ancestorTop - precision ||
            tabDOMRect.bottom > ancestorBottom + precision
          );
        },
      );

      if (isTabVerticallyOutsideOfOverflowAncestor) {
        return;
      }

      /* Не все браузеры поддерживают используемые нами опции. */
      try {
        rootRef.current.scrollIntoView({
          inline: scrollBehaviorToSelectedTab,
          block: 'nearest',
          behavior: 'smooth',
        });
      } catch {
        /* Вызывать scrollIntoView с булевым аргументом не следует, потому что это повлечёт
         * вертикальный скролл.
         **/
      }
    },
    [rootRef, scrollBehaviorToSelectedTab, withScrollToSelectedTab, selected],
  );

  const _onClick: React.MouseEventHandler<HTMLElement> = React.useCallback(
    (e) => {
      const inner = innerRef.current;
      if (hasActive && activeMode === undefined && !selected && inner?.animate && !reducedMotion) {
        pressAnimationRef.current?.cancel();
        const animation = inner.animate(
          [
            { filter: 'blur(0)', easing: pressEasing },
            { filter: 'blur(2.6px)', easing: pressEasing },
            { filter: 'blur(0)' },
          ],
          pressDuration,
        );
        pressAnimationRef.current = animation;
        setPressAnimating(true);
        const clearAnimation = () => {
          if (pressAnimationRef.current === animation) {
            pressAnimationRef.current = null;
            setPressAnimating(false);
          }
        };
        void animation.finished.then(clearAnimation, clearAnimation);
      }

      onClick?.(e);
      if (id) {
        controller?.onChange(id);
      }
    },
    [hasActive, activeMode, selected, reducedMotion, onClick, id, controller],
  );

  const isClickable = checkClickable({
    Component,
    href: restProps.href,
    onClick,
    onClickCapture: restProps.onClickCapture,
    disabled: restProps.disabled,
  });

  return (
    <Clickable
      Component={Component}
      type={Component === 'button' ? 'button' : undefined}
      getRootRef={rootRef}
      hoverClassName={hoverMode === 'background' ? styles.hover : hoverClass(hoverMode)}
      activeClassName={
        activeMode === 'background' ? styles.active : activeMode && activeClass(activeMode)
      }
      hasActive={hasActive && activeMode !== undefined}
      focusVisibleMode={focusVisibleMode}
      role={role}
      aria-selected={selected}
      tabIndex={tabIndex}
      baseClassName={classNames(
        styles.host,
        groupStylesGlobal.groupNestedTappable,
        stylesTabsGlobal.tabsItemHost,
        hasOnlyAfter && styles.afterOnly,
        pressAnimating && styles.pressAnimating,
        selected && styles.selected,
        layoutFillMode !== 'auto' && fillModeClassNames[layoutFillMode],
      )}
      onClick={controller || isClickable ? _onClick : onClick}
      id={id}
      {...restProps}
    >
      <span ref={innerRef} className={styles.inner}>
        {before && <span className={styles.before}>{before}</span>}
        {(hasLabel || showStatus) && (
          <span className={styles.content}>
            {hasLabel && <span className={styles.label}>{children}</span>}
            {showStatus && (
              <span
                className={classNames(
                  styles.status,
                  (isNumberStatus || typeof status === 'string') && styles.statusCount,
                )}
              >
                <VisuallyHidden>&nbsp;</VisuallyHidden>
                {status}
              </span>
            )}
          </span>
        )}
        {after && <span className={styles.after}>{after}</span>}
      </span>
    </Clickable>
  );
};
