'use client';

import * as React from 'react';
import { classNames, noop } from '@vkontakte/vkjs';
import { useFocusVisible } from '../../hooks/useFocusVisible';
import type { FocusVisibleModeProps } from '../../hooks/useFocusVisibleClassName';
import { useFocusVisibleClassName } from '../../hooks/useFocusVisibleClassName';
import { Keys, pressedKey, shouldTriggerClickOnEnterOrSpace } from '../../lib/accessibility';
import { mergeCalls } from '../../lib/mergeCalls';
import { clickByKeyboardHandler } from '../../lib/utils';
import {
  RootComponent,
  type RootComponentExtendProps,
  type RootComponentProps,
} from '../RootComponent/RootComponent';
import { checkClickable } from './helpers';
import type { StateProps } from './useState';
import { ClickableLockStateContext, DEFAULT_ACTIVE_EFFECT_DELAY, useState } from './useState';
import styles from './Clickable.module.css';

export { checkClickable } from './helpers';

function nonClickableProps<T>({
  href,
  onClick,
  onClickCapture,
  activeClassName,
  hoverClassName,
  hasActive,
  hasHover,
  hovered,
  unlockParentHover,
  activated,
  activeEffectDelay,
  focusVisibleMode,
  DefaultComponent,
  Component,
  ...restProps
}: ClickableProps<T>) {
  return {
    Component: Component || DefaultComponent,
    ...restProps,
    lockStateContextValue: {
      lockHoverStateBubbling: undefined,
      lockActiveStateBubbling: undefined,
    },
  };
}

function useKeyboardEvents() {
  const spacePressed = React.useRef(false);

  return {
    onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
      if (pressedKey(event) !== Keys.SPACE) {
        clickByKeyboardHandler(event);
        return;
      }

      // Как у нативной кнопки, блокируем прокрутку сразу, а клик вызываем при отпускании.
      if (shouldTriggerClickOnEnterOrSpace(event)) {
        event.preventDefault();
        spacePressed.current = true;
      }
    },
    onKeyUp(event: React.KeyboardEvent<HTMLDivElement>) {
      if (spacePressed.current && pressedKey(event) === Keys.SPACE) {
        spacePressed.current = false;
        clickByKeyboardHandler(event);
      }
    },
    onBlur() {
      spacePressed.current = false;
    },
  };
}

function useClickableProps<T>({
  baseClassName,
  focusVisibleMode = 'inside',
  activeClassName,
  hoverClassName,
  activeEffectDelay = DEFAULT_ACTIVE_EFFECT_DELAY,
  hasHover = true,
  hasActive = true,
  hovered,
  activated,
  hasHoverWithChildren,
  unlockParentHover,
  onPointerEnter,
  onPointerLeave,
  onPointerDown,
  onPointerCancel,
  onPointerUp,
  onBlur,
  onFocus,
  onKeyDown,
  onKeyUp,
  DefaultComponent,
  disabled,
  ...restProps
}: ClickableProps<T>) {
  const { focusVisible, ...focusEvents } = useFocusVisible();
  const focusVisibleClassNames = useFocusVisibleClassName({ focusVisible, mode: focusVisibleMode });

  const {
    stateClassName,
    setLockHoverBubblingImmediate,
    setLockActiveBubblingImmediate,
    ...stateEvents
  } = useState({
    activeClassName,
    hoverClassName,
    activeEffectDelay,
    hasHover,
    hasActive,
    hovered,
    activated,
    disabled,
    unlockParentHover,
  });

  const keyboardEvents = useKeyboardEvents();
  const handlers = mergeCalls(focusEvents, stateEvents, keyboardEvents, {
    onPointerEnter,
    onPointerLeave,
    onPointerDown,
    onPointerCancel,
    onPointerUp,
    onBlur,
    onFocus,
    onKeyDown,
    onKeyUp,
  });

  const lockStateContextValue = React.useMemo(
    () => ({
      lockHoverStateBubbling: hasHoverWithChildren ? noop : setLockHoverBubblingImmediate,
      lockActiveStateBubbling: setLockActiveBubblingImmediate,
    }),
    [setLockHoverBubblingImmediate, setLockActiveBubblingImmediate, hasHoverWithChildren],
  );

  return {
    baseClassName: classNames(
      baseClassName,
      styles.realClickable,
      focusVisibleClassNames,
      stateClassName,
    ),
    ...handlers,
    ...restProps,
    lockStateContextValue,
  };
}

function useProps<T>(props: ClickableProps<T>): RootComponentProps<T> &
  RootComponentExtendProps & {
    lockStateContextValue: {
      lockHoverStateBubbling: undefined | ((...args: any[]) => void);
      lockActiveStateBubbling: undefined | ((...args: any[]) => void);
    };
  } {
  const commonProps = component(props);
  const isClickable = checkClickable(props);

  const {
    baseClassName,
    disabled, // Игнорируем disabled из пропсов, т.к. он обрабатывается в commonProps
    Component,
    ...restProps
  } = props;

  const nextProps = {
    baseClassName: classNames(baseClassName, styles.host),
    ...commonProps,
    ...restProps,
  };

  const clickableProps = useClickableProps({ ...nextProps, disabled });

  return isClickable ? clickableProps : nonClickableProps(nextProps);
}

export interface ClickableProps<T = HTMLElement>
  extends RootComponentProps<T>,
    RootComponentExtendProps,
    FocusVisibleModeProps,
    StateProps {
  /**
   * Компонент, который используется, если не заданы `Component` и `href`. По умолчанию — `"div"`.
   */
  DefaultComponent?: React.ElementType | undefined;
}

/**
 * Выбирает компонент и его свойства.
 *
 * - Если передан `Component`, используется он.
 * - Если передан `href`, используется `a`.
 * - Если передан `onClick` или `onClickCapture`, используется `DefaultComponent` с `role="button"`.
 *   Для отключённого элемента задаётся `aria-disabled="true"`, для остальных — `tabIndex="0"`.
 * - В остальных случаях функция возвращает пустой объект.
 */
function component<T>({
  Component,
  DefaultComponent = 'div',
  onClick,
  onClickCapture,
  href,
  disabled,
}: ClickableProps<T>): RootComponentProps<T> {
  if (Component !== undefined) {
    return { Component, disabled };
  } else if (href !== undefined) {
    return {
      Component: 'a',

      /**
       * Если ссылка отключена, добавляем атрибуты для доступности.
       *
       * - Тег `a` не поддерживает атрибут `disabled`, поэтому используем `aria-disabled`.
       * - Тег `a` без `href` не является ссылкой, поэтому добавляем `role="link"`.
       *
       * @see см. https://w3c.github.io/html-aria/#example-communicate-a-disabled-link-with-aria.
       *
       */
      ...(disabled && {
        'aria-disabled': true,
        'role': 'link',
      }),
    };
  } else if (onClick !== undefined || onClickCapture !== undefined) {
    return {
      Component: DefaultComponent,
      role: 'button',
      ...(disabled ? { 'aria-disabled': true } : { tabIndex: 0 }),
    };
  }

  return {};
}

/**
 * Базовый кликабельный корневой компонент.
 *
 * Если задан `Component`, используется он. Иначе при наличии `href` используется `a`.
 * Если оба свойства не заданы, используется `DefaultComponent` (по умолчанию — `div`).
 * В этом случае при передаче `onClick` или `onClickCapture` элемент получает роль кнопки.
 *
 * Отвечает за:
 *
 * - состояния наведения и нажатия,
 * - доступность компонентов.
 */
export const Clickable = <T,>(props: ClickableProps<T>): React.ReactNode => {
  const { lockStateContextValue, children, ...restProps } = useProps(props);

  return (
    <RootComponent {...restProps}>
      <ClickableLockStateContext.Provider value={lockStateContextValue}>
        {children}
      </ClickableLockStateContext.Provider>
    </RootComponent>
  );
};
