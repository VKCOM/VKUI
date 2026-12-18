import type { UIEvent } from 'react';
import * as React from 'react';
import type { ModalPageCloseReason } from '../../../components/ModalPage/types';
import { randomUUID } from '../../../lib/randomUUID';
import { ModalCardWrapper } from '../components/ModalCardWrapper';
import { ModalPageWrapper } from '../components/ModalPageWrapper';
import type {
  CustomModalCardItem,
  CustomModalPageItem,
  CustomModalPayload,
  CustomModalProps,
  ModalManagerApi,
  ModalManagerItem,
  OpenCardReturn,
  OpenModalCardProps,
  OpenModalPageProps,
  OpenPageReturn,
} from '../types';
import type { ModalStore } from './createModalStore';

type CreateModalCallbacks = {
  onClose: (reason: ModalPageCloseReason, event?: UIEvent<HTMLElement>) => void;
  onClosed: () => void;
  finishClose: () => VoidFunction | undefined;
};

const createModalCallbacks = (
  id: string,
  instanceKey: string,
  store: ModalStore,
  resolvePromise: () => void,
): CreateModalCallbacks => {
  const getModal = () =>
    store.getState().modals.find((modal) => modal.id === id && modal.instanceKey === instanceKey);

  const onClose: OpenModalPageProps['onClose'] = (reason, event) => {
    const modal = getModal();
    if (!modal) {
      return;
    }
    store.setPrevActive(id);
    modal.userCallbacks?.onClose?.(reason, event);
  };

  const finishClose = () => {
    const modal = getModal();
    if (modal && store.needCloseModals.has(id)) {
      const wasRendered = store.renderedModals.has(id);
      store.needCloseModals.delete(id);
      store.removeModal(id);
      resolvePromise();
      return wasRendered ? modal.userCallbacks?.onClosed : undefined;
    }
    return undefined;
  };

  const onClosed = () => {
    const modal = getModal();
    if (!modal) {
      return;
    }
    store.renderedModals.delete(id);
    finishClose();
    modal.userCallbacks?.onClosed?.();
  };

  return { onClose, onClosed, finishClose };
};

const createModalData = (
  item: ModalManagerItem,
  id: string,
  instanceKey: string,
  callbacks: CreateModalCallbacks,
): ModalManagerItem => {
  const { onClose, onClosed, finishClose } = callbacks;

  switch (item.type) {
    case 'card':
      return {
        ...item,
        finishClose,
        instanceKey,
        userCallbacks: { onClose: item.modalProps?.onClose, onClosed: item.modalProps?.onClosed },
        id,
        modalProps: {
          ...item.modalProps,
          id,
          onClose,
          onClosed,
        },
      };
    case 'page':
      return {
        ...item,
        finishClose,
        instanceKey,
        userCallbacks: { onClose: item.modalProps?.onClose, onClosed: item.modalProps?.onClosed },
        id,
        modalProps: {
          ...item.modalProps,
          id,
          onClose,
          onClosed,
        },
      };
  }
};

const resolveProps = <
  T extends OpenModalCardProps | OpenModalPageProps,
  AdditionalProps extends object,
>(
  props:
    | CustomModalPayload<T, AdditionalProps>
    | React.ComponentType<CustomModalProps<T, AdditionalProps>>,
): CustomModalPayload<T, AdditionalProps> => {
  if ('component' in props) {
    return props;
  }
  return {
    component: props,
  };
};

export type UseModalActionsProps = {
  store: ModalStore;
  saveHistory: boolean;
};

export const useModalActions = ({ store, saveHistory }: UseModalActionsProps) => {
  const saveHistoryRef = React.useRef(saveHistory);

  React.useEffect(() => {
    saveHistoryRef.current = saveHistory;
  }, [saveHistory]);

  const open = React.useCallback(
    <T extends ModalManagerItem>(
      item: T,
    ): T extends CustomModalPageItem
      ? OpenPageReturn
      : T extends CustomModalCardItem
        ? OpenCardReturn
        : never => {
      const id = item.id;

      let resolvePromise: () => void;
      const promise = new Promise<void>((resolve) => {
        resolvePromise = resolve;
      });

      const instanceKey = randomUUID();
      const callbacks = createModalCallbacks(id, instanceKey, store, resolvePromise!);

      const newModalData = createModalData(item, id, instanceKey, callbacks);

      if (!saveHistoryRef.current) {
        store.closePrevActiveIfNoHistory();
      }

      const interruptedOnClosed = store.needCloseModals.has(id)
        ? store
            .getState()
            .modals.find((modal) => modal.id === id)
            ?.finishClose?.()
        : undefined;

      if (interruptedOnClosed) {
        store.onCommitCallbacks.push(interruptedOnClosed);
      }
      store.addModal(newModalData);

      return {
        id,
        close: () => store.closeModal(id),
        onClose: <R>(resolve?: () => R) => {
          return promise.then(resolve);
        },
        update: item.update,
      } as any;
    },
    [store],
  );

  const update: ModalManagerApi['update'] = React.useCallback(
    (...args) => {
      // Тип нужен только для улучшения типизации при вызове функции
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const [id, _, props] = args;
      store.updateModalProps(id, props);
    },
    [store],
  );

  const close: ModalManagerApi['close'] = React.useCallback(
    (id) => {
      store.closeModal(id);
    },
    [store],
  );

  const openCustomModalCard: ModalManagerApi['openCustomModalCard'] = React.useCallback(
    (props) => {
      const { id: idProp, component, baseProps: modalProps, additionalProps } = resolveProps(props);

      const id = idProp || randomUUID();

      return open<CustomModalCardItem>({
        type: 'card',
        id,
        component,
        additionalProps,
        modalProps: modalProps,
        close: () => close(id),
        update: (newProps) => update(id, 'card', newProps),
      });
    },
    [close, open, update],
  );

  const openCustomModalPage: ModalManagerApi['openCustomModalPage'] = React.useCallback(
    (props) => {
      const { id: idProp, component, baseProps: modalProps, additionalProps } = resolveProps(props);

      const id = idProp || randomUUID();

      return open({
        type: 'page',
        id,
        component,
        additionalProps,
        modalProps: modalProps,
        close: () => close(id),
        update: (newProps) => update(id, 'page', newProps),
      });
    },
    [close, open, update],
  );

  const openModalPage: ModalManagerApi['openModalPage'] = React.useCallback(
    (props) => {
      return openCustomModalPage({
        id: props.id,
        component: ModalPageWrapper,
        baseProps: props,
      });
    },
    [openCustomModalPage],
  );

  const openModalCard: ModalManagerApi['openModalCard'] = React.useCallback(
    (props) => {
      return openCustomModalCard({
        id: props.id,
        component: ModalCardWrapper,
        baseProps: props,
      });
    },
    [openCustomModalCard],
  );

  const closeAll: ModalManagerApi['closeAll'] = React.useCallback(() => {
    store.closeAll();
  }, [store]);

  return {
    openModalPage,
    openModalCard,
    openCustomModalCard,
    openCustomModalPage,
    close,
    update,
    closeAll,
  };
};
