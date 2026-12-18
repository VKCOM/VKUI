import type { ModalManagerItem, OpenModalCardProps, OpenModalPageProps } from '../types';

export type ModalManagerState = {
  modals: ModalManagerItem[];
  activeModal: string | null;
  overlayShowed: boolean;
};

export const setOverlayShowedInState = (
  state: ModalManagerState,
  overlayShowed: boolean,
): ModalManagerState => {
  if (state.overlayShowed === overlayShowed) {
    return state;
  }
  return {
    ...state,
    overlayShowed,
  };
};

export const removeModalFromState = (state: ModalManagerState, id: string): ModalManagerState => {
  const { modals } = state;
  const newModals = modals.filter(({ id: modalId }) => id !== modalId);
  return {
    ...state,
    modals: newModals,
  };
};

export const setPrevActiveModal = (
  state: ModalManagerState,
  id: string,
  needCloseModals: Set<string>,
): ModalManagerState => {
  const { modals, activeModal } = state;
  let newActiveModal = activeModal;

  needCloseModals.add(id);

  if (activeModal === id) {
    newActiveModal = null;
    for (let i = modals.length - 1; i >= 0; i--) {
      if (!needCloseModals.has(modals[i].id)) {
        newActiveModal = modals[i].id;
        break;
      }
    }
  }

  return {
    ...state,
    activeModal: newActiveModal,
    modals,
  };
};

export const updateModalPropsInState = (
  state: ModalManagerState,
  id: string,
  props: Omit<OpenModalPageProps | OpenModalCardProps, 'id'>,
): ModalManagerState => {
  const { modals } = state;

  const cleanProps = { ...props };
  if ('id' in cleanProps) {
    delete cleanProps['id'];
  }

  const modalIndex = modals.findIndex((modal) => modal.id === id);
  if (modalIndex === -1) {
    return state;
  }

  const currentModal = modals[modalIndex];
  const userCallbacks = { ...currentModal.userCallbacks };
  if ('onClose' in cleanProps) {
    userCallbacks.onClose = cleanProps.onClose;
    delete cleanProps.onClose;
  }
  if ('onClosed' in cleanProps) {
    userCallbacks.onClosed = cleanProps.onClosed;
    delete cleanProps.onClosed;
  }
  const newModalProps = (() => {
    switch (currentModal.type) {
      case 'page':
      case 'card':
        return {
          ...currentModal,
          userCallbacks,
          modalProps: {
            ...currentModal.modalProps,
            ...cleanProps,
          },
        };
    }
  })() as ModalManagerItem;

  return {
    ...state,
    modals: [...modals.slice(0, modalIndex), newModalProps, ...modals.slice(modalIndex + 1)],
  };
};

export const closeAllModals = (
  state: ModalManagerState,
  needCloseModals: Set<string>,
): ModalManagerState => {
  const { modals } = state;
  modals.forEach(({ id }) => needCloseModals.add(id));

  return {
    ...state,
    modals,
    activeModal: null,
  };
};

/**
 * Помечает окно для закрытия и при необходимости активирует предыдущее.
 */
export const closeModal = (
  state: ModalManagerState,
  id: string,
  needCloseModals: Set<string>,
): ModalManagerState => {
  const { activeModal } = state;

  if (!activeModal || needCloseModals.has(id) || !state.modals.some((modal) => modal.id === id)) {
    return state;
  }
  return setPrevActiveModal(state, id, needCloseModals);
};

export const addModalToState = (
  state: ModalManagerState,
  modalData: ModalManagerItem,
): ModalManagerState => {
  if (state.modals.find((modal) => modal.id === modalData.id)) {
    return state;
  }

  return {
    ...state,
    modals: [...state.modals, modalData],
    activeModal: modalData.id || null,
  };
};

export const getActiveModalProp = <T = any>(
  state: ModalManagerState,
  propGetter: (modal: ModalManagerItem) => T | undefined,
): T | undefined => {
  if (!state.activeModal) {
    return undefined;
  }

  const activeModalProps = state.modals.find((modal) => modal.id === state.activeModal);
  if (!activeModalProps) {
    return undefined;
  }

  return propGetter(activeModalProps);
};
