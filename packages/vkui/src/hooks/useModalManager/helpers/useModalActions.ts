import * as React from 'react';
import { randomUUID } from '../../../lib/randomUUID';
import { ModalCardWrapper } from '../components/ModalCardWrapper';
import { ModalPageWrapper } from '../components/ModalPageWrapper';
import type {
  CustomModalCardItem,
  CustomModalPageItem,
  CustomModalPayload,
  CustomModalProps,
  ModalManagerApi,
  OpenCardReturn,
  OpenModalCardProps,
  OpenModalPageProps,
  OpenPageReturn,
} from '../types';
import type { ModalStore } from './createModalStore';

type OpenModalItem =
  Omit<CustomModalPageItem, 'close' | 'update'> | Omit<CustomModalCardItem, 'close' | 'update'>;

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
    <T extends OpenModalItem>(
      item: T,
    ): T['type'] extends 'page' ? OpenPageReturn : OpenCardReturn => {
      const id = item.id;

      let resolveClose!: VoidFunction;
      const closePromise = new Promise<void>((resolve) => {
        resolveClose = resolve;
      });

      const {
        close,
        update,
        closePromise: instanceClosePromise,
      } = store.addModal(
        {
          ...item,
          closePromise,
          resolveClose,
          close: () => {
            store.closeModal(id, resolveClose);
          },
          update: (props: Omit<OpenModalPageProps | OpenModalCardProps, 'id'>) =>
            store.updateModalProps(id, props, resolveClose),
        },
        saveHistoryRef.current,
      );

      return {
        id,
        close,
        onClose: <R>(resolve?: () => R) => {
          return instanceClosePromise.then(resolve);
        },
        update,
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

      return open({
        type: 'card',
        id,
        component,
        additionalProps,
        modalProps: modalProps,
      });
    },
    [open],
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
      });
    },
    [open],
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
