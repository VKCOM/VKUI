'use client';

import type { ModalManagerItem, OpenModalCardProps, OpenModalPageProps } from '../types';
import {
  addModalToState,
  closeAllModals,
  closeModal,
  type ModalManagerState,
  removeModalFromState,
  setOverlayShowedInState,
  setPrevActiveModal,
  updateModalPropsInState,
} from './modalStateHelpers';

export type ModalStore = {
  getState: () => ModalManagerState;
  subscribe: (listener: () => void) => () => void;
  needCloseModals: Set<string>;
  renderedModals: Set<string>;
  onCommitCallbacks: VoidFunction[];
  addModal: (modalData: ModalManagerItem) => void;
  removeModal: (id: string) => void;
  updateModalProps: (
    id: string,
    props: Omit<OpenModalPageProps | OpenModalCardProps, 'id'>,
  ) => void;
  closeModal: (id: string) => void;
  closeAll: () => void;
  setPrevActive: (id: string) => void;
  closePrevActiveIfNoHistory: () => void;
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
  const renderedModals = new Set<string>();
  const onCommitCallbacks: VoidFunction[] = [];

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

  return {
    getState: () => state,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    needCloseModals,
    renderedModals,
    onCommitCallbacks,
    addModal: (modalData) => {
      setState((oldState) => addModalToState(oldState, modalData));
    },
    removeModal: (id) => {
      renderedModals.delete(id);
      setState((oldState) => removeModalFromState(oldState, id));
    },
    updateModalProps: (id, props) => {
      setState((oldState) => updateModalPropsInState(oldState, id, props));
    },
    closeModal: (id) => {
      setState((oldState) => closeModal(oldState, id, needCloseModals));
    },
    closeAll: () => {
      setState((oldState) => closeAllModals(oldState, needCloseModals));
    },
    setPrevActive: (id) => {
      setState((oldState) => setPrevActiveModal(oldState, id, needCloseModals));
    },
    closePrevActiveIfNoHistory: () => {
      setState((oldState) => {
        if (oldState.activeModal) {
          return setPrevActiveModal(oldState, oldState.activeModal, needCloseModals);
        }
        return oldState;
      });
    },
    setOverlayShowed: (value) => {
      setState((oldState) => setOverlayShowedInState(oldState, value));
    },
  };
};
