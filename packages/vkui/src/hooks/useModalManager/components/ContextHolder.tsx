'use client';

import * as React from 'react';
import type { ModalPageCloseReason } from '../../../components/ModalPage/types';
import { ModalRoot } from '../../../components/ModalRoot/ModalRoot';
import { ManagedModalPresenceContext } from '../../../components/ModalRoot/ModalRootContext';
import type { ModalRootProps } from '../../../components/ModalRoot/types';
import { useIsomorphicLayoutEffect } from '../../../lib/useIsomorphicLayoutEffect';
import type { ModalStore } from '../helpers/createModalStore';
import type { ManagedModal } from '../helpers/modalStateHelpers';
import { useActiveModalProps } from '../helpers/useActiveModalProps';

type ContextHolderProps = Omit<ModalRootProps, 'activeModal' | 'children'> & {
  store: ModalStore;
};

function ManagedModalView({
  modal: { component: Modal, id, modalProps, resolveClose, additionalProps, update, close },
  store,
}: {
  modal: ManagedModal;
  store: ModalStore;
}) {
  const userOnClose = modalProps?.onClose;
  const userOnClosed = modalProps?.onClosed;
  const onClose = React.useCallback(
    (reason: ModalPageCloseReason, event?: React.UIEvent<HTMLElement>) => {
      close();
      userOnClose?.(reason, event);
    },
    [close, userOnClose],
  );
  const onClosed = React.useCallback(() => {
    if (store.finishClosing(id, resolveClose)) {
      userOnClosed?.();
    }
  }, [id, resolveClose, store, userOnClosed]);
  const managedProps = React.useMemo(
    () => ({ ...modalProps, id, onClose, onClosed }),
    [id, modalProps, onClose, onClosed],
  );
  const trackPresence = React.useCallback(
    (present: boolean) => {
      if (present) {
        store.markShown(resolveClose);
      } else {
        store.markDetached(id, resolveClose);
      }
    },
    [id, resolveClose, store],
  );
  const presence = React.useMemo(() => ({ id, trackPresence }), [id, trackPresence]);

  return (
    <ManagedModalPresenceContext.Provider value={presence}>
      <Modal id={id} modalProps={managedProps} {...additionalProps} update={update} close={close} />
    </ManagedModalPresenceContext.Provider>
  );
}

export function ContextHolder({
  store,
  onOverlayClosed: onOverlayClosedProp,
  onOverlayShowed: onOverlayShowedProp,
  disableModalOverlay: disableModalOverlayProp,
  disableOpenAnimation: disableOpenAnimationProp,
  disableCloseAnimation: disableCloseAnimationProp,
  ...restProps
}: ContextHolderProps) {
  const state = React.useSyncExternalStore(store.subscribe, store.getState, store.getState);
  useIsomorphicLayoutEffect(() => {
    store.flushInterruptedClosures();
  }, [state.modals, store]);

  const activeModalProps = useActiveModalProps(state);

  const disableModalOverlay = disableModalOverlayProp || activeModalProps.disableModalOverlay;
  const disableOpenAnimation = disableOpenAnimationProp || activeModalProps.disableOpenAnimation;
  const disableCloseAnimation = disableCloseAnimationProp || activeModalProps.disableCloseAnimation;

  const onOverlayClosed = React.useCallback(() => {
    store.setOverlayShowed(false);
    onOverlayClosedProp?.();
  }, [store, onOverlayClosedProp]);

  const onOverlayShowed = React.useCallback(() => {
    store.setOverlayShowed(true);
    onOverlayShowedProp?.();
  }, [store, onOverlayShowedProp]);

  const shouldRender = state.modals.length > 0 || (!disableModalOverlay && state.overlayShowed);

  if (!shouldRender) {
    return null;
  }

  return (
    <ModalRoot
      {...restProps}
      activeModal={state.activeModal}
      disableModalOverlay={disableModalOverlay}
      disableOpenAnimation={disableOpenAnimation}
      disableCloseAnimation={disableCloseAnimation}
      onOverlayClosed={onOverlayClosed}
      onOverlayShowed={onOverlayShowed}
    >
      {state.modals.map((modal) => (
        <ManagedModalView key={modal.instanceId} modal={modal} store={store} />
      ))}
    </ModalRoot>
  );
}
