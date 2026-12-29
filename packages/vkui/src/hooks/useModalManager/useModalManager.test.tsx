import { act } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Button } from '../../components/Button/Button';
import { ConfigProvider } from '../../components/ConfigProvider/ConfigProvider';
import { ModalCard } from '../../components/ModalCard/ModalCard';
import { ModalPage } from '../../components/ModalPage/ModalPage';
import { waitCSSTransitionEndConditionally } from '../../components/ModalRoot/ModalRoot.test';
import { useIsomorphicLayoutEffect } from '../../lib/useIsomorphicLayoutEffect';
import { withFakeTimers } from '../../testing/utils';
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
  ...managerProps
}: { setApi: (api: ModalManagerApi) => void } & UseModalManagerProps) => {
  const [api, contextHolder] = useModalManager(managerProps);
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

  const openCard = (id: string, testId = id) =>
    getApi().openModalCard({ id, 'data-testid': testId });

  it('settles and releases a modal replaced before it renders with history disabled', async () => {
    render(
      <Fixture setApi={setApi} saveHistory={false} disableOpenAnimation disableCloseAnimation />,
    );
    const firstClosed = vi.fn();
    let second!: ReturnType<typeof openCard>;

    await act(async () => {
      void openCard('first').onClose(firstClosed);
      second = openCard('second');
    });
    expect(screen.queryByTestId('first')).not.toBeInTheDocument();
    expect(screen.getByTestId('second')).toBeInTheDocument();
    expect(firstClosed).toHaveBeenCalledTimes(1);

    await act(async () => second.close());
    expect(screen.queryByTestId('first')).not.toBeInTheDocument();

    await act(async () => {
      openCard('first', 'reopened');
    });
    expect(screen.getByTestId('reopened')).toBeInTheDocument();
  });

  it.each(['same update', 'exit callback'])(
    'releases a history entry closed in the %s',
    async (when) => {
      render(<Fixture setApi={setApi} disableOpenAnimation disableCloseAnimation />);
      const firstClosed = vi.fn();
      let first!: ReturnType<typeof openCard>;
      let second!: ReturnType<typeof openCard>;

      await act(async () => {
        first = openCard('first');
        void first.onClose(firstClosed);
      });
      await act(async () => {
        second = getApi().openModalCard({
          id: 'second',
          onClosed: when === 'exit callback' ? () => first.close() : undefined,
        });
      });
      expect(screen.queryByTestId('first')).not.toBeInTheDocument();
      expect(firstClosed).not.toHaveBeenCalled();

      await act(async () => {
        second.close();
        if (when === 'same update') {
          first.close();
        }
      });
      expect(screen.queryByTestId('first')).not.toBeInTheDocument();
      expect(firstClosed).toHaveBeenCalledTimes(1);

      await act(async () => {
        openCard('first', 'reopened');
      });
      expect(screen.getByTestId('reopened')).toBeInTheDocument();
    },
  );

  it('settles the discarded modal when closeAll is followed by reopening the same id', async () => {
    render(<Fixture setApi={setApi} disableOpenAnimation disableCloseAnimation />);
    const firstClosed = vi.fn();
    const reopenedClosed = vi.fn();
    let first!: ReturnType<typeof openCard>;

    await act(async () => {
      first = openCard('first');
      void first.onClose(firstClosed);
    });
    await act(async () => {
      first.close();
      getApi().closeAll();
      void openCard('first', 'reopened').onClose(reopenedClosed);
      first.close();
      first.update({ 'data-testid': 'stale-update' });
    });
    expect(screen.getByTestId('reopened')).toBeInTheDocument();
    expect(firstClosed).toHaveBeenCalledTimes(1);
    expect(reopenedClosed).not.toHaveBeenCalled();
  });

  it(
    'waits for the visible modal when closeAll also closes a modal that has not rendered',
    withFakeTimers(async () => {
      render(<Fixture setApi={setApi} disableOpenAnimation />);
      const visibleClosed = vi.fn();
      const unshownClosed = vi.fn();
      await act(async () => {
        void openCard('visible').onClose(visibleClosed);
      });

      await act(async () => {
        void openCard('unshown').onClose(unshownClosed);
        getApi().closeAll();
      });
      expect(screen.queryByTestId('unshown')).not.toBeInTheDocument();
      expect(unshownClosed).toHaveBeenCalledTimes(1);
      expect(visibleClosed).not.toHaveBeenCalled();

      await waitCSSTransitionEndConditionally(screen.getByTestId('visible'), 'ModalCard');
      expect(visibleClosed).toHaveBeenCalledTimes(1);
    }),
  );

  it('shares the close promise when opening an existing modal with the same id', async () => {
    render(<Fixture setApi={setApi} disableOpenAnimation disableCloseAnimation />);
    const firstClosed = vi.fn();
    const duplicateClosed = vi.fn();
    await act(async () => {
      void openCard('first').onClose(firstClosed);
      void openCard('first', 'duplicate').onClose(duplicateClosed);
    });
    expect(screen.getByTestId('first')).toBeInTheDocument();
    expect(screen.queryByTestId('duplicate')).not.toBeInTheDocument();

    await act(async () => getApi().close('first'));
    expect(firstClosed).toHaveBeenCalledTimes(1);
    expect(duplicateClosed).toHaveBeenCalledTimes(1);
  });

  it(
    'waits for a custom modal with its own root ref to finish closing',
    withFakeTimers(async () => {
      render(<Fixture setApi={setApi} disableOpenAnimation />);
      const rootRef = vi.fn();
      const onClosed = vi.fn();
      const settled = vi.fn();
      const observeOnClosed = vi.fn();
      let modal!: ReturnType<typeof openCard>;
      await act(async () => {
        modal = getApi().openCustomModalCard({
          id: 'custom',
          component: function CustomCard({ modalProps }) {
            const { onClosed: customOnClosed } = modalProps;
            useIsomorphicLayoutEffect(() => {
              observeOnClosed(customOnClosed);
            }, [customOnClosed]);
            return <ModalCard {...modalProps} data-testid="custom" getRootRef={rootRef} />;
          },
          baseProps: { onClosed },
        });
        void modal.onClose(settled);
      });
      expect(rootRef).toHaveBeenCalledWith(screen.getByTestId('custom'));
      await act(async () => modal.update({ title: 'Updated' }));
      expect(screen.getByText('Updated')).toBeInTheDocument();
      expect(observeOnClosed).toHaveBeenCalledTimes(1);

      await act(async () => modal.close());
      expect(settled).not.toHaveBeenCalled();
      expect(onClosed).not.toHaveBeenCalled();
      await waitCSSTransitionEndConditionally(screen.getByTestId('custom'), 'ModalCard');
      expect(settled).toHaveBeenCalledTimes(1);
      expect(onClosed).toHaveBeenCalledTimes(1);
    }),
  );

  it('releases a custom modal that mounted hidden with keepMounted', async () => {
    render(<Fixture setApi={setApi} disableOpenAnimation disableCloseAnimation />);
    const settled = vi.fn();
    let modal!: ReturnType<typeof openCard>;
    await act(async () => {
      modal = getApi().openCustomModalCard({
        id: 'custom',
        component: ({ modalProps }) => (
          <ModalCard {...modalProps} keepMounted data-testid="hidden-custom" />
        ),
      });
      void modal.onClose(settled);
      openCard('visible');
    });
    expect(screen.getByTestId('hidden-custom')).toBeInTheDocument();

    await act(async () => modal.close());
    expect(screen.queryByTestId('hidden-custom')).not.toBeInTheDocument();
    expect(settled).toHaveBeenCalledTimes(1);
  });

  const openCustomCardWithSavedCallbacks = (baseProps: OpenModalCardProps) => {
    let saved!: OpenModalCardProps;
    act(() => {
      getApi().openCustomModalCard({
        id: 'a',
        baseProps,
        component: function CustomCard({ modalProps }) {
          useIsomorphicLayoutEffect(() => {
            saved ??= modalProps;
          }, [modalProps]);
          return <ModalCard {...modalProps} onClosed={() => saved.onClosed?.()} />;
        },
      });
    });
    return saved;
  };

  it('ignores a deferred close request after replacing the modal with the same id', () => {
    render(<Fixture setApi={setApi} disableOpenAnimation disableCloseAnimation />);
    const onClose = vi.fn(() => getApi().close('a'));
    const saved = openCustomCardWithSavedCallbacks({ onClose });
    act(() => {
      getApi().close('a');
      openCard('a');
    });

    act(() => saved.onClose?.('escape-key'));
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByTestId('a')).toBeInTheDocument();
  });

  it('uses the latest callbacks when a custom modal defers a close request', () => {
    render(<Fixture setApi={setApi} disableOpenAnimation disableCloseAnimation />);
    const original = vi.fn();
    const onClose = vi.fn();
    const onClosed = vi.fn();
    const saved = openCustomCardWithSavedCallbacks({ onClose: original, onClosed: original });
    act(() => getApi().update('a', 'card', { onClose, onClosed }));

    act(() => saved.onClose?.('escape-key'));
    expect(original).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledWith('escape-key', undefined);
    expect(onClosed).toHaveBeenCalledOnce();
    expect(getApi().getState().activeModal).toBeNull();
  });

  it.each(['active', 'hidden', 'both'])(
    'forwards deferred onClosed once after closing %s custom cards',
    withFakeTimers(async (mode) => {
      render(<Fixture setApi={setApi} disableOpenAnimation />);
      const callbacks: VoidFunction[] = [];
      const onClosed = vi.fn();
      const settled = vi.fn();
      const open = (id: string) => {
        act(() => {
          const card = getApi().openCustomModalCard({
            id,
            baseProps: { onClosed: () => onClosed(id) },
            component: ({ modalProps }) => (
              <ModalCard
                {...modalProps}
                onClosed={() => {
                  callbacks.push(() => modalProps.onClosed?.());
                }}
              />
            ),
          });
          void card.onClose(settled);
        });
      };

      open('a');
      if (mode === 'both') {
        open('b');
      } else if (mode === 'hidden') {
        act(() => {
          openCard('b');
        });
        await act(async () => {
          vi.runOnlyPendingTimers();
        });
      }
      act(() => getApi().closeAll());
      await act(async () => {
        vi.runOnlyPendingTimers();
      });
      const count = mode === 'both' ? 2 : 1;
      expect(callbacks).toHaveLength(count);
      expect(settled).toHaveBeenCalledTimes(count);
      // The wrapper may cancel deferred work on unmount. A late call must not notify twice.
      expect(onClosed).toHaveBeenCalledTimes(count);
      act(() => callbacks.forEach((callback) => callback()));
      expect(onClosed).toHaveBeenCalledTimes(count);
      expect(onClosed).toHaveBeenCalledWith('a');
      if (mode === 'both') {
        expect(onClosed).toHaveBeenCalledWith('b');
      }
    }),
  );

  it(
    'keeps the restored card visible until its own transition ends after a deferred onClosed',
    withFakeTimers(async () => {
      render(<Fixture setApi={setApi} disableOpenAnimation />);
      const onClosed = vi.fn();
      const settled = vi.fn();
      let forwardClosed!: VoidFunction;
      act(() => {
        const card = getApi().openCustomModalCard({
          id: 'a',
          baseProps: { onClosed, 'data-testid': 'a' },
          component: ({ modalProps }) => (
            <ModalCard
              {...modalProps}
              onClosed={() => {
                forwardClosed = () => modalProps.onClosed?.();
              }}
            />
          ),
        });
        void card.onClose(settled);
      });
      act(() => {
        openCard('b');
      });
      await act(async () => {
        vi.runOnlyPendingTimers();
      });
      act(() => getApi().close('b'));
      act(() => forwardClosed());
      expect(onClosed).toHaveBeenCalledOnce();
      act(() => getApi().update('a', 'card', { title: 'Restored' }));
      await act(async () => getApi().close('a'));
      expect(settled).not.toHaveBeenCalled();
      await act(async () => {
        vi.runOnlyPendingTimers();
      });
      act(() => forwardClosed());
      expect(onClosed).toHaveBeenCalledTimes(2);
      expect(settled).toHaveBeenCalledOnce();
    }),
  );

  it('uses updated onClose when a user closes the modal', async () => {
    render(
      <ConfigProvider platform="vkcom">
        <Fixture setApi={setApi} />
      </ConfigProvider>,
    );
    const manager = getApi();
    const original = vi.fn();
    const updated = vi.fn();
    act(() => {
      manager.openModalCard({
        id: 'a',
        title: 'a',
        'data-testid': 'a',
        modalDismissButtonTestId: 'dismiss',
        onClose: original,
      });
    });
    await waitCSSTransitionEndConditionally(screen.getByTestId('a'), 'ModalCard');
    act(() => manager.update('a', 'card', { onClose: updated }));
    fireEvent.click(screen.getByTestId('dismiss'));
    expect(original).not.toHaveBeenCalled();
    expect(updated).toHaveBeenCalledOnce();
    expect(manager.getState()).toEqual({ activeModal: null, history: [] });
    await waitCSSTransitionEndConditionally(screen.getByTestId('a'), 'ModalCard');
  });
  it.each(['normal', 'interrupted'] as const)(
    'uses updated onClosed and completes the close (%s)',
    async (mode) => {
      render(<Fixture setApi={setApi} />);
      const manager = getApi();
      const original = vi.fn();
      const updated = vi.fn();
      const closePromiseResolved = vi.fn();
      act(() => {
        void manager
          .openModalCard({ id: 'a', title: 'old', 'data-testid': 'old', onClosed: original })
          .onClose(closePromiseResolved);
      });
      await waitCSSTransitionEndConditionally(screen.getByTestId('old'), 'ModalCard');
      act(() => manager.update('a', 'card', { onClosed: updated }));
      act(() => {
        manager.close('a');
        if (mode === 'interrupted') {
          manager.openModalCard({ id: 'a', title: 'new', 'data-testid': 'new' });
        }
      });
      if (mode === 'normal') {
        await waitCSSTransitionEndConditionally(screen.getByTestId('old'), 'ModalCard');
      }
      await act(async () => {
        await Promise.resolve();
      });
      expect(original).not.toHaveBeenCalled();
      expect(updated).toHaveBeenCalledOnce();
      expect(closePromiseResolved).toHaveBeenCalledOnce();
      expect(manager.getState()).toEqual(
        mode === 'normal'
          ? { activeModal: null, history: [] }
          : { activeModal: 'a', history: ['a'] },
      );
    },
  );
  it('calls onClosed once for an interrupted close before reusing its id', async () => {
    render(<Fixture setApi={setApi} />);
    const manager = getApi();
    const onClosedCallback = vi.fn(() => {
      expect(screen.queryByTestId('old')).not.toBeInTheDocument();
      expect(screen.getByTestId('new')).toBeInTheDocument();
    });
    const closePromiseResolved = vi.fn();
    act(() => {
      void manager
        .openModalCard({ id: 'a', title: 'old', 'data-testid': 'old', onClosed: onClosedCallback })
        .onClose(closePromiseResolved);
    });
    await waitCSSTransitionEndConditionally(screen.getByTestId('old'), 'ModalCard');
    act(() => {
      manager.close('a');
      manager.openModalCard({ id: 'a', title: 'new', 'data-testid': 'new' });
    });
    expect(onClosedCallback).toHaveBeenCalledOnce();
    expect(manager.getState()).toEqual({ activeModal: 'a', history: ['a'] });
    await act(async () => {
      await Promise.resolve();
    });
    expect(closePromiseResolved).toHaveBeenCalledOnce();
    await waitCSSTransitionEndConditionally(screen.getByTestId('new'), 'ModalCard');
    act(() => manager.close('a'));
    await waitCSSTransitionEndConditionally(screen.getByTestId('new'), 'ModalCard');
    expect(onClosedCallback).toHaveBeenCalledOnce();
  });
  it('does not repeat onClosed for a hidden window when reusing its id', async () => {
    render(<Fixture setApi={setApi} />);
    const manager = getApi();
    const onClosed = vi.fn();
    act(() => {
      manager.openModalCard({ id: 'a', title: 'a', 'data-testid': 'a', onClosed });
    });
    await waitCSSTransitionEndConditionally(screen.getByTestId('a'), 'ModalCard');
    act(() => {
      manager.openModalCard({ id: 'b', title: 'b', 'data-testid': 'b' });
    });
    await waitCSSTransitionEndConditionally(screen.getByTestId('a'), 'ModalCard');
    await waitCSSTransitionEndConditionally(screen.getByTestId('b'), 'ModalCard');
    expect(onClosed).toHaveBeenCalledOnce();
    act(() => {
      manager.close('a');
      manager.openModalCard({ id: 'a', title: 'new', 'data-testid': 'new' });
    });
    expect(onClosed).toHaveBeenCalledOnce();
    expect(manager.getState()).toEqual({ activeModal: 'a', history: ['b', 'a'] });
  });
  it('reopens a modal from history after disabling history', () => {
    render(<Fixture setApi={setApi} saveHistory />);
    const manager = getApi();
    act(() => {
      openCard('a');
      openCard('b');
    });
    expect(manager.getState()).toEqual({ activeModal: 'b', history: ['a', 'b'] });

    act(() => manager.setSaveHistory(false));
    act(() => {
      openCard('a');
    });
    expect(manager.getState()).toEqual({ activeModal: 'a', history: ['a'] });
  });
  it('replaces the active modal with the same id when history is disabled', () => {
    render(<Fixture setApi={setApi} saveHistory={false} />);
    const manager = getApi();
    act(() => {
      manager.openModalCard({ id: 'a', title: 'old' });
      manager.openModalCard({ id: 'a', title: 'new' });
    });
    expect(manager.getState()).toEqual({ activeModal: 'a', history: ['a'] });
    expect(screen.getByText('new')).toBeInTheDocument();
  });
  it('reopens a modal while its previous instance is closing, even after a repeated close', async () => {
    render(<Fixture setApi={setApi} />);
    const manager = getApi();
    const closePromiseResolved = vi.fn();
    act(() => {
      manager.openModalCard({ id: 'a', title: 'a', 'data-testid': 'a' });
    });
    await waitCSSTransitionEndConditionally(screen.getByTestId('a'), 'ModalCard');
    act(() => {
      void manager
        .openModalCard({ id: 'b', title: 'old', 'data-testid': 'b' })
        .onClose(closePromiseResolved);
    });
    await waitCSSTransitionEndConditionally(screen.getByTestId('a'), 'ModalCard');
    await waitCSSTransitionEndConditionally(screen.getByTestId('b'), 'ModalCard');
    act(() => manager.close('b'));
    act(() => manager.close('b'));
    act(() => {
      manager.openModalCard({ id: 'b', title: 'new', 'data-testid': 'b' });
    });
    expect(manager.getState()).toEqual({ activeModal: 'b', history: ['a', 'b'] });
    await act(async () => {
      await Promise.resolve();
    });
    expect(closePromiseResolved).toHaveBeenCalledOnce();
    expect(screen.getByText('new')).toBeInTheDocument();
  });

  it('closes custom windows and settles their promises when closeAll interrupts a transition', async () => {
    const CustomCard = ({ modalProps }: CustomModalProps<OpenModalCardProps>) => (
      <ModalCard {...modalProps} />
    );
    const CustomPage = ({ modalProps }: CustomModalProps<OpenModalPageProps>) => (
      <ModalPage {...modalProps} />
    );
    render(<Fixture setApi={setApi} />);
    const manager = getApi();
    const closePromiseResolved = vi.fn();
    act(() => {
      void manager
        .openCustomModalCard({
          id: 'a',
          component: CustomCard,
          baseProps: { title: 'a', 'data-testid': 'a' },
        })
        .onClose(closePromiseResolved);
    });
    await waitCSSTransitionEndConditionally(screen.getByTestId('a'), 'ModalCard');
    act(() => {
      void manager
        .openCustomModalPage({
          id: 'b',
          component: CustomPage,
          baseProps: { children: 'b', 'data-testid': 'b' },
        })
        .onClose(closePromiseResolved);
    });
    await waitCSSTransitionEndConditionally(screen.getByTestId('a'), 'ModalCard');
    await waitCSSTransitionEndConditionally(screen.getByTestId('b'), 'ModalPage');
    act(() => manager.close('b'));
    act(() => manager.closeAll());
    expect(manager.getState()).toEqual({ activeModal: null, history: [] });
    await waitCSSTransitionEndConditionally(screen.getByTestId('b'), 'ModalPage');
    const card = screen.queryByTestId('a');
    if (card) {
      await waitCSSTransitionEndConditionally(card, 'ModalCard');
    }
    await act(async () => {
      await Promise.resolve();
    });
    expect(closePromiseResolved).toHaveBeenCalledTimes(2);
    act(() => {
      manager.openCustomModalCard({
        id: 'a',
        component: CustomCard,
        baseProps: { title: 'again', 'data-testid': 'a' },
      });
    });
    expect(manager.getState()).toEqual({ activeModal: 'a', history: ['a'] });
  });
  it('skips closing windows when closing the active window before transitions finish', async () => {
    render(<Fixture setApi={setApi} />);
    const manager = getApi();
    for (const id of ['a', 'b', 'c']) {
      act(() => {
        manager.openModalCard({ id, title: id, 'data-testid': id });
      });
      await waitCSSTransitionEndConditionally(screen.getByTestId(id), 'ModalCard');
    }

    act(() => manager.close('c'));
    expect(manager.getState()).toEqual({ activeModal: 'b', history: ['a', 'b'] });
    act(() => manager.close('b'));
    expect(manager.getState()).toEqual({ activeModal: 'a', history: ['a'] });
    act(() => manager.close('a'));
    expect(manager.getState()).toEqual({ activeModal: null, history: [] });
  });
  it.each([false, true])(
    'allows reopening after a batched close (disableCloseAnimation=%s)',
    async (disableCloseAnimation) => {
      render(<Fixture setApi={setApi} disableCloseAnimation={disableCloseAnimation} />);
      const manager = getApi();
      const closePromiseResolved = vi.fn();
      act(() => {
        void manager
          .openModalCard({ id: 'a', title: 'a', 'data-testid': 'a' })
          .onClose(closePromiseResolved);
      });
      await waitCSSTransitionEndConditionally(screen.getByTestId('a'), 'ModalCard');
      act(() => {
        manager.openModalCard({ id: 'b', title: 'b', 'data-testid': 'b' });
      });
      if (!disableCloseAnimation) {
        await waitCSSTransitionEndConditionally(screen.getByTestId('a'), 'ModalCard');
      }
      await waitCSSTransitionEndConditionally(screen.getByTestId('b'), 'ModalCard');

      act(() => {
        manager.close('b');
        manager.close('a');
      });
      if (!disableCloseAnimation) {
        await waitCSSTransitionEndConditionally(screen.getByTestId('b'), 'ModalCard');
      }
      await act(async () => {
        await Promise.resolve();
      });
      expect(closePromiseResolved).toHaveBeenCalledOnce();
      act(() => {
        manager.openModalCard({ id: 'a', title: 'a', 'data-testid': 'a' });
      });
      expect(manager.getState()).toEqual({ activeModal: 'a', history: ['a'] });
    },
  );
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

  it(
    'check working with return data',
    withFakeTimers(async () => {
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

      await act(async () => {
        cardApi.close();
        cardApi.close();
      });
      expect(closePromiseResolved).toBe(false);

      await waitCSSTransitionEndConditionally(screen.getByTestId('modal-card'), 'ModalCard');
      expect(closePromiseResolved).toBeTruthy();
    }),
  );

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
