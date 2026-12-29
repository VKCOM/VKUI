'use client';

import type { OpenModalCardProps, OpenModalPageProps } from '../types';
import {
  addModalToState,
  closeAllModals,
  type ManagedModal,
  type ModalManagerState,
  type PendingModal,
  removeModalFromState,
  setOverlayShowedInState,
  setPrevActiveModal,
  updateModalPropsInState,
} from './modalStateHelpers';

export type ModalStore = {
  getState: () => ModalManagerState;
  subscribe: (listener: () => void) => () => void;
  needCloseModals: ReadonlySet<string>;
  flushInterruptedClosures: VoidFunction;
  addModal: (modalData: PendingModal, saveHistory: boolean) => ManagedModal;
  markShown: (resolveClose: VoidFunction) => void;
  markDetached: (id: string, resolveClose: VoidFunction) => void;
  finishClosing: (id: string, resolveClose: VoidFunction) => void;
  updateModalProps: (
    id: string,
    props: Omit<OpenModalPageProps | OpenModalCardProps, 'id'>,
    resolveClose?: VoidFunction,
  ) => void;
  closeModal: (id: string, resolveClose?: VoidFunction) => ManagedModal | undefined;
  closeAll: () => void;
  setOverlayShowed: (value: boolean) => void;
};

export const createModalStore = (): ModalStore => {
  let state: ModalManagerState = {
    activeModal: null,
    modals: [],
    overlayShowed: false,
  };
  const listeners = new Set<() => void>();
  const needCloseModals = new Set<string>();
  const shownModals = new WeakSet<VoidFunction>();
  const deferredClosures = new WeakSet<VoidFunction>();
  const interruptedClosures: VoidFunction[] = [];
  let nextInstanceId = 0;

  const notify = () => {
    listeners.forEach((listener) => listener());
  };

  const setState = (updater: (oldState: ModalManagerState) => ModalManagerState) => {
    const newState = updater(state);
    if (newState !== state) {
      state = newState;
      notify();
    }
  };

  const updateClosingState = (updater: (oldState: ModalManagerState) => ModalManagerState) => {
    setState((oldState) => {
      const nextState = updater(oldState);
      const modals = nextState.modals.filter(
        ({ id, resolveClose }) => !needCloseModals.has(id) || shownModals.has(resolveClose),
      );
      const remaining = new Set(modals.map(({ resolveClose }) => resolveClose));

      for (const { id, resolveClose, modalProps } of oldState.modals) {
        if (!remaining.has(resolveClose)) {
          // A removed wrapper can no longer be relied on to forward onClosed.
          if (
            (shownModals.has(resolveClose) || deferredClosures.has(resolveClose)) &&
            modalProps?.onClosed
          ) {
            interruptedClosures.push(modalProps.onClosed);
          }
          deferredClosures.delete(resolveClose);
          needCloseModals.delete(id);
          shownModals.delete(resolveClose);
          resolveClose();
        }
      }

      return modals.length === nextState.modals.length ? nextState : { ...nextState, modals };
    });
  };

  const findInstance = (id: string, resolveClose?: VoidFunction) =>
    state.modals.find(
      (modal) => modal.id === id && (!resolveClose || modal.resolveClose === resolveClose),
    );

  const removeClosingModal = (id: string, resolveClose: VoidFunction) => {
    if (needCloseModals.has(id) && findInstance(id, resolveClose)) {
      updateClosingState((oldState) => removeModalFromState(oldState, id));
    }
  };

  return {
    getState: () => state,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    needCloseModals,
    flushInterruptedClosures: () => {
      interruptedClosures.splice(0).forEach((callback) => callback());
    },
    addModal: (modalData, saveHistory) => {
      const existing = state.modals.find(({ id }) => id === modalData.id);
      if (saveHistory && existing && !needCloseModals.has(existing.id)) {
        return existing;
      }

      const modal = { ...modalData, instanceId: nextInstanceId++ };
      updateClosingState((oldState) => {
        const nextState = existing ? removeModalFromState(oldState, existing.id) : oldState;
        needCloseModals.delete(modal.id);
        return addModalToState(
          !saveHistory && nextState.activeModal
            ? setPrevActiveModal(nextState, nextState.activeModal, needCloseModals)
            : nextState,
          modal,
        );
      });
      return modal;
    },
    markShown: (resolveClose) => {
      deferredClosures.delete(resolveClose);
      shownModals.add(resolveClose);
    },
    markDetached: (id, resolveClose) => {
      if (!shownModals.delete(resolveClose)) {
        return;
      }
      deferredClosures.add(resolveClose);
      // The same modal can remount in this commit.
      queueMicrotask(() => {
        if (deferredClosures.has(resolveClose)) {
          removeClosingModal(id, resolveClose);
        }
      });
    },
    finishClosing: (id, resolveClose) => {
      const modal = findInstance(id, resolveClose);
      // A deferred callback from an earlier exit can arrive after the modal reopened.
      if (!shownModals.has(resolveClose)) {
        deferredClosures.delete(resolveClose);
        removeClosingModal(id, resolveClose);
      }
      modal?.modalProps?.onClosed?.();
    },
    updateModalProps: (id, props, resolveClose) => {
      if (!resolveClose || findInstance(id, resolveClose)) {
        setState((oldState) => updateModalPropsInState(oldState, id, props));
      }
    },
    closeModal: (id, resolveClose) => {
      const modal = findInstance(id, resolveClose);
      if (modal) {
        updateClosingState((oldState) => setPrevActiveModal(oldState, id, needCloseModals));
      }
      return modal;
    },
    closeAll: () => {
      updateClosingState((oldState) => closeAllModals(oldState, needCloseModals));
    },
    setOverlayShowed: (value) => {
      setState((oldState) => setOverlayShowedInState(oldState, value));
    },
  };
};
