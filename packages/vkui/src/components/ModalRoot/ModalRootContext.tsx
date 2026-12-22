'use client';

import { createContext, type RefObject, useContext, useInsertionEffect } from 'react';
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
export function useManagedModalPresence(id: string | undefined, present: boolean) {
  const context = useContext(ManagedModalPresenceContext);
  const trackPresence = context?.id === id ? context?.trackPresence : undefined;

  // Register the transition before child layout effects can request a close.
  useInsertionEffect(() => {
    if (!present || !trackPresence) {
      return undefined;
    }
    trackPresence(true);
    return () => trackPresence(false);
  }, [present, trackPresence]);
}
