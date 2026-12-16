import { act } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Button } from '../../components/Button/Button';
import { ModalCard } from '../../components/ModalCard/ModalCard';
import { ModalPage } from '../../components/ModalPage/ModalPage';
import { waitCSSTransitionEndConditionally } from '../../components/ModalRoot/ModalRoot.test';
import { useIsomorphicLayoutEffect } from '../../lib/useIsomorphicLayoutEffect';
import type {
  CustomModalProps,
  ModalManagerApi,
  OpenModalCardProps,
  OpenModalPageProps,
  UseModalManagerProps,
} from './types';
import { useModalManager } from './useModalManager';

const Fixture = ({
  setApi,
  saveHistory = true,
}: { setApi: (api: ModalManagerApi) => void } & Pick<UseModalManagerProps, 'saveHistory'>) => {
  const [api, contextHolder] = useModalManager({ saveHistory });
  useIsomorphicLayoutEffect(() => {
    setApi(api);
  }, [api, setApi]);
  return <>{contextHolder}</>;
};

describe('useModalManager', () => {
  let api: ModalManagerApi | null = null;
  const getApi = () => {
    expect(api).toBeTruthy();
    return api!;
  };
  const setApi = (newApi: ModalManagerApi) => {
    api = newApi;
  };
  beforeEach(() => {
    api = null;
  });
  it('check open ModalPage and ModalCard with history', async () => {
    render(<Fixture setApi={setApi} saveHistory />);
    const manager = getApi();
    expect(manager.getState()).toEqual({ activeModal: null, history: [] });

    act(() => {
      manager.openModalCard({
        'title': 'Title',
        'id': 'modal-card',
        'data-testid': 'modal-card',
      });
    });
    const cardState = { activeModal: 'modal-card', history: ['modal-card'] };
    expect(manager.getState()).toEqual(cardState);
    await waitCSSTransitionEndConditionally(screen.getByTestId('modal-card'), 'ModalCard');
    expect(screen.getByTestId('modal-card')).toBeInTheDocument();

    act(() => {
      manager.openModalPage({
        'id': 'modal-page',
        'data-testid': 'modal-page',
        'children': 'Content',
      });
    });
    const snapshot = manager.getState();
    const pageState = { activeModal: 'modal-page', history: ['modal-card', 'modal-page'] };
    expect(snapshot).toEqual(pageState);

    await waitCSSTransitionEndConditionally(screen.getByTestId('modal-card'), 'ModalCard');
    await waitCSSTransitionEndConditionally(screen.getByTestId('modal-page'), 'ModalPage');
    expect(screen.getByTestId('modal-page')).toBeInTheDocument();
    expect(screen.queryByTestId('modal-card')).not.toBeInTheDocument();

    act(() => manager.close('modal-page'));
    expect(manager.getState()).toEqual(cardState);

    await waitCSSTransitionEndConditionally(screen.getByTestId('modal-page'), 'ModalPage');
    await waitCSSTransitionEndConditionally(screen.getByTestId('modal-card'), 'ModalCard');
    expect(screen.getByTestId('modal-card')).toBeInTheDocument();
    expect(screen.queryByTestId('modal-page')).not.toBeInTheDocument();

    expect(manager.getState()).toEqual(cardState);
    expect(snapshot).toEqual(pageState);

    act(() => manager.close('modal-card'));
    await waitCSSTransitionEndConditionally(screen.getByTestId('modal-card'), 'ModalCard');
    expect(screen.queryByTestId('modal-card')).not.toBeInTheDocument();
    expect(screen.queryByTestId('modal-page')).not.toBeInTheDocument();
  });

  it('check open ModalPage and ModalCard without history', async () => {
    render(<Fixture setApi={setApi} saveHistory={false} />);

    act(() => {
      getApi().openModalCard({
        'title': 'Title',
        'id': 'modal-card',
        'data-testid': 'modal-card',
      });
    });
    await waitCSSTransitionEndConditionally(screen.getByTestId('modal-card'), 'ModalCard');
    expect(screen.getByTestId('modal-card')).toBeInTheDocument();

    act(() => {
      getApi().openModalPage({
        'id': 'modal-page',
        'data-testid': 'modal-page',
        'children': 'Content',
      });
    });
    expect(getApi().getState()).toEqual({ activeModal: 'modal-page', history: ['modal-page'] });

    await waitCSSTransitionEndConditionally(screen.getByTestId('modal-card'), 'ModalCard');
    await waitCSSTransitionEndConditionally(screen.getByTestId('modal-page'), 'ModalPage');
    expect(screen.getByTestId('modal-page')).toBeInTheDocument();
    expect(screen.queryByTestId('modal-card')).not.toBeInTheDocument();

    act(() => getApi().close('modal-page'));

    await waitCSSTransitionEndConditionally(screen.getByTestId('modal-page'), 'ModalPage');
    expect(screen.queryByTestId('modal-card')).not.toBeInTheDocument();
    expect(screen.queryByTestId('modal-page')).not.toBeInTheDocument();
  });

  it('check closeAll modals', async () => {
    render(<Fixture setApi={setApi} />);
    act(() => {
      getApi().openModalCard({
        'title': 'Title',
        'id': 'modal-card',
        'data-testid': 'modal-card',
      });
    });
    await waitCSSTransitionEndConditionally(screen.getByTestId('modal-card'), 'ModalCard');
    expect(screen.getByTestId('modal-card')).toBeInTheDocument();

    act(() => {
      getApi().openModalPage({
        'id': 'modal-page',
        'data-testid': 'modal-page',
        'children': 'Content',
      });
    });

    await waitCSSTransitionEndConditionally(screen.getByTestId('modal-card'), 'ModalCard');
    await waitCSSTransitionEndConditionally(screen.getByTestId('modal-page'), 'ModalPage');
    expect(screen.getByTestId('modal-page')).toBeInTheDocument();
    expect(screen.queryByTestId('modal-card')).not.toBeInTheDocument();

    act(() => getApi().closeAll());
    expect(getApi().getState()).toEqual({ activeModal: null, history: [] });

    await waitCSSTransitionEndConditionally(screen.getByTestId('modal-page'), 'ModalPage');
    expect(screen.queryByTestId('modal-card')).not.toBeInTheDocument();
    expect(screen.queryByTestId('modal-page')).not.toBeInTheDocument();
  });

  it('check open update props', async () => {
    render(<Fixture setApi={setApi} />);
    act(() => {
      getApi().openModalCard({
        'title': 'Title',
        'id': 'modal-card',
        'data-testid': 'modal-card',
      });
    });
    const modalCard = screen.getByTestId('modal-card');
    await waitCSSTransitionEndConditionally(modalCard, 'ModalCard');
    expect(modalCard).toBeInTheDocument();

    expect(screen.getByText('Title')).toBeInTheDocument();

    act(() =>
      getApi().update('modal-card', 'card', {
        title: 'Updated title',
      }),
    );
    expect(screen.getByText('Updated title')).toBeInTheDocument();
  });

  it('check working with return data', async () => {
    render(<Fixture setApi={setApi} />);
    let cardApi: ReturnType<ModalManagerApi['openModalCard']>;
    act(() => {
      cardApi = getApi().openModalCard({
        'title': 'Title',
        'data-testid': 'modal-card',
      });
    });
    expect(cardApi!.id).toBeTruthy();
    expect(getApi().getState()).toEqual({ activeModal: cardApi!.id, history: [cardApi!.id] });
    expect(screen.getByText('Title')).toBeInTheDocument();

    act(() =>
      cardApi.update({
        title: 'Updated title',
      }),
    );
    expect(screen.getByText('Updated title')).toBeInTheDocument();

    let closePromiseResolved = false;
    void cardApi!.onClose().then(() => {
      closePromiseResolved = true;
    });

    act(() => cardApi.close());

    await waitCSSTransitionEndConditionally(screen.getByTestId('modal-card'), 'ModalCard');
    expect(closePromiseResolved).toBeTruthy();
  });

  it('should correct render custom modal card', async () => {
    const additionalAction = vi.fn();

    const ModalCardComponent = ({
      additionalAction,
      update,
      close,
      modalProps,
    }: CustomModalProps<OpenModalCardProps, { additionalAction: VoidFunction }>) => {
      return (
        <ModalCard title="Ininital Title" data-testid="modal-card" {...modalProps}>
          <Button data-testid="update-button" onClick={() => update({ title: 'Updated Title' })}>
            Update
          </Button>
          <Button data-testid="close-button" onClick={close}>
            Close
          </Button>
          <Button data-testid="additional-button" onClick={additionalAction}>
            Additional action
          </Button>
        </ModalCard>
      );
    };

    render(<Fixture setApi={setApi} />);
    act(() => {
      getApi().openCustomModalCard({
        id: 'modal-1',
        component: ModalCardComponent,
        additionalProps: {
          additionalAction,
        },
      });
    });

    fireEvent.click(screen.getByTestId('additional-button'));
    expect(additionalAction).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('update-button'));
    expect(screen.getByText('Updated Title')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('close-button'));
    await waitCSSTransitionEndConditionally(screen.getByTestId('modal-card'), 'ModalCard');
    expect(screen.queryByTestId('modal-card')).not.toBeInTheDocument();
  });

  it('should correct render custom modal page', async () => {
    const additionalAction = vi.fn();

    const ModalPageComponent = ({
      additionalAction,
      update,
      close,
      modalProps,
    }: CustomModalProps<OpenModalPageProps, { additionalAction: VoidFunction }>) => {
      return (
        <ModalPage data-testid="modal-page" header="Initial header" {...modalProps}>
          <Button data-testid="update-button" onClick={() => update({ header: 'Updated header' })}>
            Update
          </Button>
          <Button data-testid="close-button" onClick={close}>
            Close
          </Button>
          <Button data-testid="additional-button" onClick={additionalAction}>
            Additional action
          </Button>
        </ModalPage>
      );
    };

    render(<Fixture setApi={setApi} />);
    act(() => {
      getApi().openCustomModalPage({
        id: 'modal-1',
        component: ModalPageComponent,
        additionalProps: {
          additionalAction,
        },
      });
    });

    fireEvent.click(screen.getByTestId('additional-button'));
    expect(additionalAction).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('update-button'));
    expect(screen.getByText('Updated header')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('close-button'));
    await waitCSSTransitionEndConditionally(screen.getByTestId('modal-page'), 'ModalPage');
    expect(screen.queryByTestId('modal-page')).not.toBeInTheDocument();
  });

  it('should correct render custom modal page without props', async () => {
    const additionalAction = vi.fn();

    const ModalPageComponent = ({
      update,
      close,
      modalProps,
    }: CustomModalProps<OpenModalPageProps>) => {
      return (
        <ModalPage data-testid="modal-page" header="Initial header" {...modalProps}>
          <Button data-testid="update-button" onClick={() => update({ header: 'Updated header' })}>
            Update
          </Button>
          <Button data-testid="close-button" onClick={close}>
            Close
          </Button>
          <Button data-testid="additional-button" onClick={additionalAction}>
            Additional action
          </Button>
        </ModalPage>
      );
    };

    render(<Fixture setApi={setApi} />);
    act(() => {
      getApi().openCustomModalPage(ModalPageComponent);
    });

    fireEvent.click(screen.getByTestId('additional-button'));
    expect(additionalAction).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('update-button'));
    expect(screen.getByText('Updated header')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('close-button'));
    await waitCSSTransitionEndConditionally(screen.getByTestId('modal-page'), 'ModalPage');
    expect(screen.queryByTestId('modal-page')).not.toBeInTheDocument();
  });
});
