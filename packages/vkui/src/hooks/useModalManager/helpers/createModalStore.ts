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
  finishClosing: (id: string, resolveClose: VoidFunction) => boolean;
  updateModalProps: (
    id: string,
    props: Omit<OpenModalPageProps | OpenModalCardProps, 'id'>,
    resolveClose?: VoidFunction,
  ) => void;
  closeModal: (id: string, resolveClose?: VoidFunction) => void;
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

      for (const { id, resolveClose } of oldState.modals) {
        if (!remaining.has(resolveClose)) {
          needCloseModals.delete(id);
          shownModals.delete(resolveClose);
          resolveClose();
        }
      }

      return modals.length === nextState.modals.length ? nextState : { ...nextState, modals };
    });
  };

  const matchesInstance = (id: string, resolveClose: VoidFunction) =>
    state.modals.some((modal) => modal.id === id && modal.resolveClose === resolveClose);

  const finishClosing = (id: string, resolveClose: VoidFunction) => {
    shownModals.delete(resolveClose);
    if (!matchesInstance(id, resolveClose)) {
      return false;
    }
    if (needCloseModals.has(id)) {
      updateClosingState((oldState) => removeModalFromState(oldState, id));
    }
    return true;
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
      const replacesActive = !saveHistory && state.activeModal === modalData.id;
      if (existing && !replacesActive && !needCloseModals.has(existing.id)) {
        return existing;
      }

      if (existing && shownModals.has(existing.resolveClose)) {
        const onClosed = existing.modalProps?.onClosed;
        if (onClosed) {
          interruptedClosures.push(onClosed);
        }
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
      shownModals.add(resolveClose);
    },
    markDetached: (id, resolveClose) => {
      shownModals.delete(resolveClose);
      // The same modal can remount in this commit.
      queueMicrotask(() => {
        if (!shownModals.has(resolveClose)) {
          finishClosing(id, resolveClose);
        }
      });
    },
    finishClosing,
    updateModalProps: (id, props, resolveClose) => {
      if (!resolveClose || matchesInstance(id, resolveClose)) {
        setState((oldState) => updateModalPropsInState(oldState, id, props));
      }
    },
    closeModal: (id, resolveClose) => {
      if (!resolveClose || matchesInstance(id, resolveClose)) {
        updateClosingState((oldState) => setPrevActiveModal(oldState, id, needCloseModals));
      }
    },
    closeAll: () => {
      updateClosingState((oldState) => closeAllModals(oldState, needCloseModals));
    },
    setOverlayShowed: (value) => {
      setState((oldState) => setOverlayShowedInState(oldState, value));
    },
  };
};
