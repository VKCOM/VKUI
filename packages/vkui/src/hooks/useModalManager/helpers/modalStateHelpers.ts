import type { ModalManagerItem, OpenModalCardProps, OpenModalPageProps } from '../types';

export type PendingModal = ModalManagerItem & {
  closePromise: Promise<void>;
  resolveClose: VoidFunction;
};

export type ManagedModal = PendingModal & { instanceId: number };

export type ModalManagerState = {
  modals: ManagedModal[];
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
  const modalIndex = modals.findIndex(({ id: modalId }) => id === modalId);
  if (modalIndex === -1) {
    return state;
  }

  needCloseModals.add(id);
  if (activeModal !== id) {
    return state;
  }

  let newActiveModal: string | null = null;
  for (let index = modalIndex - 1; index >= 0; index--) {
    const { id: previousId } = modals[index];
    if (!needCloseModals.has(previousId)) {
      newActiveModal = previousId;
      break;
    }
  }

  return {
    ...state,
    activeModal: newActiveModal,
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
  const newModalProps = (() => {
    switch (currentModal.type) {
      case 'page':
      case 'card':
        return {
          ...currentModal,
          modalProps: {
            ...currentModal.modalProps,
            ...cleanProps,
          },
        };
    }
  })() as ManagedModal;

  return {
    ...state,
    modals: [...modals.slice(0, modalIndex), newModalProps, ...modals.slice(modalIndex + 1)],
  };
};

export const closeAllModals = (
  state: ModalManagerState,
  needCloseModals: Set<string>,
): ModalManagerState => {
  for (const { id } of state.modals) {
    needCloseModals.add(id);
  }

  return {
    ...state,
    activeModal: null,
  };
};

export const addModalToState = (
  state: ModalManagerState,
  modalData: ManagedModal,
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
