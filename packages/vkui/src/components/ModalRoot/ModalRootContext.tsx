'use client';

import { createContext, type RefObject, useContext, useInsertionEffect } from 'react';
import { useCSSTransition, type UseCSSTransitionOptions } from '../../lib/animation';
import type { ModalRootContextInterface } from './types';

/**
 * Сохраняем `ref` компонента `ModalOverlay` из `ModalRoot` в контекст, чтобы можно было пробросить
 * его до `ModalPage` и `ModalCard`.
 *
 * @private
 */
export const ModalRootOverlayContext = createContext<RefObject<HTMLDivElement | null>>({
  current: null,
});

export const ModalRootContext = createContext<ModalRootContextInterface>({
  isInsideModal: false,
});

export const ManagedModalPresenceContext = createContext<{
  id: string;
  trackPresence: (present: boolean) => void;
} | null>(null);

/** @private */
export function useModalTransition(
  id: string | undefined,
  open: boolean | undefined,
  options: UseCSSTransitionOptions,
) {
  const context = useContext(ManagedModalPresenceContext);
  const trackPresence = context?.id === id ? context?.trackPresence : undefined;

  const transition = useCSSTransition<HTMLDivElement>(open, {
    ...options,
    onExited(propertyName) {
      // A custom modal may defer forwarding onClosed until after it reopens.
      trackPresence?.(false);
      options.onExited?.(propertyName);
    },
  });
  const present = transition[0] !== 'exited';

  // Register the transition before child layout effects can request a close.
  useInsertionEffect(() => {
    if (!present || !trackPresence) {
      return undefined;
    }
    trackPresence(true);
    return () => trackPresence(false);
  }, [present, trackPresence]);

  return transition;
}
