import * as React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../../components/Button/Button';
import { Flex } from '../../components/Flex/Flex';
import { Snackbar } from '../../components/Snackbar/Snackbar';
import { waitCSSKeyframesAnimation, withFakeTimers } from '../../testing/utils';
import type { CustomSnackbar, SnackbarApi, UseSnackbar } from './types';
import { useSnackbarManager } from './useSnackbarManager';

const TestComponent: React.FC<
  UseSnackbar.Props & {
    apiRef: React.RefObject<SnackbarApi.Api | null>;
  }
> = ({ apiRef, limit, queueStrategy, offsetYStart, offsetYEnd, zIndex }) => {
  const [snackbarApi, snackbar] = useSnackbarManager({
    limit,
    queueStrategy,
    offsetYStart,
    offsetYEnd,
    zIndex,
  });

  React.useImperativeHandle(apiRef, () => snackbarApi);

  return <div>{snackbar}</div>;
};

describe('useSnackbarManager', () => {
  const apiRef: React.RefObject<SnackbarApi.Api | null> = {
    current: null,
  };

  it('should open a snackbar when the button is clicked', async () => {
    render(<TestComponent apiRef={apiRef} />);

    await act(() => apiRef.current?.open({ children: 'Test Snackbar' }));

    expect(screen.queryByText('Test Snackbar')).toBeInTheDocument();
  });

  it('try to open two snackbars in same placement', async () => {
    render(<TestComponent apiRef={apiRef} />);

    await act(() => apiRef.current?.open({ children: 'Test Snackbar 1' }));
    await act(() => apiRef.current?.open({ children: 'Test Snackbar 2' }));

    expect(screen.queryByText('Test Snackbar 1')).toBeInTheDocument();
    expect(screen.queryByText('Test Snackbar 2')).toBeInTheDocument();
  });

  it(
    'should open multiple snackbars in different placements',
    withFakeTimers(async () => {
      render(<TestComponent apiRef={apiRef} />);

      act(() => {
        apiRef.current?.open({
          children: 'Test Snackbar 1',
          placement: 'top-start',
        });
      });
      act(() => {
        apiRef.current?.open({
          children: 'Test Snackbar 2',
          placement: 'bottom-end',
        });
      });

      expect(screen.queryByText('Test Snackbar 1')).toBeInTheDocument();
      expect(screen.queryByText('Test Snackbar 2')).toBeInTheDocument();

      act(() => {
        apiRef.current?.closeAll();
      });

      await Promise.all(
        screen
          .getAllByRole('alert')
          .map((alert) => waitCSSKeyframesAnimation(alert, { runOnlyPendingTimers: true })),
      );

      expect(screen.queryByText('Test Snackbar 1')).not.toBeInTheDocument();
      expect(screen.queryByText('Test Snackbar 2')).not.toBeInTheDocument();
    }),
  );

  it(
    'should close a snackbar when using the API',
    withFakeTimers(async () => {
      render(<TestComponent apiRef={apiRef} />);

      let snackbarId: string | null = null;

      act(() => {
        const { id } = apiRef.current!.open({
          'children': 'Test Snackbar to close',
          'data-testid': 'snackbar',
        });
        snackbarId = id;
      });
      expect(screen.queryByTestId('snackbar')).toBeInTheDocument();

      act(() => apiRef.current?.close(snackbarId!));

      const snackbar = screen.getByRole('alert');
      const snackbarWrapper = snackbar.parentElement!.parentElement!;
      await waitCSSKeyframesAnimation(snackbar, { runOnlyPendingTimers: true });
      expect(snackbar).not.toBeInTheDocument();
      expect(snackbarWrapper).toBeInTheDocument();

      await waitCSSKeyframesAnimation(snackbarWrapper, {
        runOnlyPendingTimers: true,
      });
      expect(snackbar).not.toBeInTheDocument();
      expect(snackbarWrapper).not.toBeInTheDocument();
    }),
  );

  it(
    'should close snackbar automatically after duration',
    withFakeTimers(async () => {
      const onClose = vi.fn();
      render(<TestComponent apiRef={apiRef} />);

      await act(() =>
        apiRef.current?.open({
          children: 'Auto Close Snackbar',
          duration: 1000,
          onClose,
        }),
      );

      expect(screen.queryByText('Auto Close Snackbar')).toBeInTheDocument();
      await waitCSSKeyframesAnimation(screen.getByRole('alert'), {
        runOnlyPendingTimers: true,
      });

      expect(onClose).toHaveBeenCalledTimes(1);
      expect(screen.queryByText('Auto Close Snackbar')).not.toBeInTheDocument();
    }),
  );

  it('should update children after show snackbar', async () => {
    render(<TestComponent apiRef={apiRef} />);

    let snackbarId: string | null = null;

    act(() => {
      const { id } = apiRef.current!.open({
        'children': 'Test Snackbar to close',
        'data-testid': 'snackbar',
      });
      snackbarId = id;
    });
    expect(screen.queryByText('Test Snackbar to close')).toBeInTheDocument();

    act(() => {
      apiRef.current?.update(snackbarId!, {
        children: 'Updated test Snackbar to close',
      });
    });

    expect(screen.queryByText('Test Snackbar to close')).not.toBeInTheDocument();
    expect(screen.queryByText('Updated test Snackbar to close')).toBeInTheDocument();
  });

  it(
    'check working with return data',
    withFakeTimers(async () => {
      render(<TestComponent apiRef={apiRef} />);

      let snackbarApi: SnackbarApi.OpenReturn | null = null;

      act(() => {
        snackbarApi = apiRef.current!.open({
          'children': 'Test Snackbar to close',
          'data-testid': 'snackbar',
        });
      });
      expect(screen.queryByText('Test Snackbar to close')).toBeInTheDocument();

      act(() => {
        snackbarApi?.update({ children: 'Updated test Snackbar to close' });
      });

      expect(screen.queryByText('Test Snackbar to close')).not.toBeInTheDocument();
      expect(screen.queryByText('Updated test Snackbar to close')).toBeInTheDocument();

      let closePromiseResolved = false;
      void snackbarApi!.onClose().then(() => {
        closePromiseResolved = true;
      });

      await act(async () => snackbarApi!.close());
      expect(closePromiseResolved).toBe(false);

      await waitCSSKeyframesAnimation(screen.getByRole('alert'), {
        runOnlyPendingTimers: true,
      });
      expect(closePromiseResolved).toBeTruthy();
    }),
  );

  it.each(['close', 'closeAll'] as const)(
    'settles onClose for a queued snackbar removed by %s',
    async (method) => {
      render(<TestComponent apiRef={apiRef} limit={1} queueStrategy="queue" />);
      const visibleSettled = vi.fn();
      act(() => {
        void apiRef.current!.open({ children: 'Visible snackbar' }).onClose(visibleSettled);
      });

      const onClosed = vi.fn();
      let queued!: SnackbarApi.OpenReturn;
      act(() => {
        queued = apiRef.current!.open({ children: 'Queued snackbar', onClosed });
      });
      expect(screen.queryByText('Queued snackbar')).not.toBeInTheDocument();

      const settled = vi.fn();
      void queued.onClose(settled);
      await act(async () => {
        if (method === 'close') {
          queued.close();
        } else {
          apiRef.current!.closeAll();
        }
      });

      expect(settled).toHaveBeenCalledTimes(1);
      expect(visibleSettled).not.toHaveBeenCalled();
      expect(onClosed).not.toHaveBeenCalled();
      expect(screen.queryByText('Queued snackbar')).not.toBeInTheDocument();
    },
  );

  it('check limit with queueStrategy="queue"', async () => {
    render(<TestComponent apiRef={apiRef} limit={1} queueStrategy="queue" />);

    let snackbar2: string | null = null;
    act(() => {
      apiRef.current?.open({
        children: 'Test Snackbar 1',
        placement: 'top-start',
      });
    });
    act(() => {
      const { id } = apiRef.current!.open({
        children: 'Test Snackbar 2',
        placement: 'top-start',
      });
      snackbar2 = id;
    });

    expect(screen.queryByText('Test Snackbar 1')).toBeInTheDocument();
    expect(screen.queryByText('Test Snackbar 2')).not.toBeInTheDocument();

    act(() => {
      apiRef.current?.close(snackbar2!);
    });

    expect(screen.queryByText('Test Snackbar 1')).toBeInTheDocument();
    expect(screen.queryByText('Test Snackbar 2')).not.toBeInTheDocument();
  });

  it(
    'check limit with queueStrategy="shift"',
    withFakeTimers(async () => {
      render(<TestComponent apiRef={apiRef} queueStrategy="shift" limit={1} />);

      act(() => {
        apiRef.current?.open({
          'children': 'Test Snackbar 1',
          'data-testid': 'snackbar-1',
          'placement': 'top-start',
        });
      });
      act(() => {
        apiRef.current?.open({
          'children': 'Test Snackbar 2',
          'data-testid': 'snackbar-2',
          'placement': 'top-start',
        });
      });

      expect(screen.queryByText('Test Snackbar 1')).toBeInTheDocument();
      expect(screen.queryByText('Test Snackbar 2')).toBeInTheDocument();

      const snackbar = screen.getByTestId('snackbar-1').firstElementChild as HTMLElement;
      const snackbarWrapper = snackbar.parentElement!.parentElement!;

      await waitCSSKeyframesAnimation(snackbar, { runOnlyPendingTimers: true });
      await waitCSSKeyframesAnimation(snackbarWrapper, {
        runOnlyPendingTimers: true,
      });
    }),
  );

  it(
    'should open custom modal',
    withFakeTimers(async () => {
      const additionalAction = vi.fn();
      render(<TestComponent apiRef={apiRef} />);

      const SnackbarComponent = ({
        additionalAction,
        snackbarProps,
        update,
        close,
      }: CustomSnackbar.Props<{ additionalAction: VoidFunction }>) => {
        return (
          <Snackbar data-testid="snackbar" action="Поделиться" {...snackbarProps}>
            Test Snackbar
            <Flex>
              <Button data-testid="update" onClick={() => update({ action: 'Измененный' })}>
                Update
              </Button>
              <Button data-testid="close" onClick={() => close()}>
                Close
              </Button>
              <Button data-testid="action" onClick={() => additionalAction()}>
                Action
              </Button>
            </Flex>
          </Snackbar>
        );
      };

      act(() => {
        apiRef.current?.openCustom({
          component: SnackbarComponent,
          additionalProps: {
            additionalAction,
          },
        });
      });

      expect(screen.queryByText('Test Snackbar')).toBeInTheDocument();

      fireEvent.click(screen.getByTestId('action'));
      expect(additionalAction).toHaveBeenCalled();

      expect(screen.queryByText('Поделиться')).toBeInTheDocument();
      act(() => {
        fireEvent.click(screen.getByTestId('update'));
      });
      expect(screen.queryByText('Измененный')).toBeInTheDocument();

      act(() => {
        fireEvent.click(screen.getByTestId('close'));
      });
      const snackbar = screen.getByRole('alert');
      await waitCSSKeyframesAnimation(snackbar, { runOnlyPendingTimers: true });
      expect(snackbar).not.toBeInTheDocument();
    }),
  );

  it('should open custom modal without props', async () => {
    render(<TestComponent apiRef={apiRef} />);

    const SnackbarComponent = ({ snackbarProps }: CustomSnackbar.Props) => {
      return (
        <Snackbar data-testid="snackbar" action="Поделиться" {...snackbarProps}>
          Test Snackbar
        </Snackbar>
      );
    };

    act(() => {
      apiRef.current?.openCustom(SnackbarComponent);
    });

    expect(screen.queryByText('Test Snackbar')).toBeInTheDocument();
  });

  it('should apply zIndex to snackbar container', async () => {
    const { container } = render(<TestComponent apiRef={apiRef} zIndex={9999} />);

    act(() => {
      apiRef.current?.open({ children: 'Test Snackbar with zIndex' });
    });

    const snackbarContainer = container.firstChild?.firstChild as HTMLElement;
    expect(snackbarContainer).toBeInTheDocument();
    expect(snackbarContainer).toHaveStyle({ zIndex: '9999' });
  });

  it('should apply zIndex as string to snackbar container', async () => {
    const { container } = render(<TestComponent apiRef={apiRef} zIndex="1000" />);

    act(() => {
      apiRef.current?.open({ children: 'Test Snackbar with zIndex string' });
    });

    const snackbarContainer = container.firstChild?.firstChild as HTMLElement;
    expect(snackbarContainer).toBeInTheDocument();
    expect(snackbarContainer).toHaveStyle({ zIndex: '1000' });
  });

  it('should dynamically update zIndex using setZIndex', async () => {
    const { container } = render(<TestComponent apiRef={apiRef} zIndex={100} />);

    act(() => {
      apiRef.current?.open({ children: 'Test Snackbar' });
    });

    let snackbarContainer = container.firstChild?.firstChild as HTMLElement;
    expect(snackbarContainer).toHaveStyle({ zIndex: '100' });

    act(() => {
      apiRef.current?.setZIndex(500);
    });

    snackbarContainer = container.firstChild?.firstChild as HTMLElement;
    expect(snackbarContainer).toHaveStyle({ zIndex: '500' });
  });

  it('should apply offsetYStart to snackbar container', async () => {
    const { container } = render(<TestComponent apiRef={apiRef} offsetYStart={50} />);

    act(() => {
      apiRef.current?.open({
        children: 'Test Snackbar with offset',
        placement: 'top',
      });
    });

    const snackbarContainer = container.firstChild?.firstChild as HTMLElement;
    expect(snackbarContainer).toBeInTheDocument();
    expect(
      getComputedStyle(snackbarContainer).getPropertyValue(
        '--vkui_internal--snackbars_container_offset_y_start',
      ),
    ).toBe('50px');
  });

  it('should apply offsetYStart as string to snackbar container', async () => {
    const { container } = render(<TestComponent apiRef={apiRef} offsetYStart="3rem" />);

    act(() => {
      apiRef.current?.open({
        children: 'Test Snackbar with offset string',
        placement: 'top',
      });
    });

    const snackbarContainer = container.firstChild?.firstChild as HTMLElement;
    expect(snackbarContainer).toBeInTheDocument();
    expect(
      getComputedStyle(snackbarContainer).getPropertyValue(
        '--vkui_internal--snackbars_container_offset_y_start',
      ),
    ).toBe('3rem');
  });

  it('should dynamically update offsetYStart using setOffsetYStart', async () => {
    const { container } = render(<TestComponent apiRef={apiRef} offsetYStart={20} />);

    act(() => {
      apiRef.current?.open({ children: 'Test Snackbar', placement: 'top' });
    });

    let snackbarContainer = container.firstChild?.firstChild as HTMLElement;
    expect(
      getComputedStyle(snackbarContainer).getPropertyValue(
        '--vkui_internal--snackbars_container_offset_y_start',
      ),
    ).toBe('20px');

    act(() => {
      apiRef.current?.setOffsetYStart(80);
    });

    snackbarContainer = container.firstChild?.firstChild as HTMLElement;
    expect(
      getComputedStyle(snackbarContainer).getPropertyValue(
        '--vkui_internal--snackbars_container_offset_y_start',
      ),
    ).toBe('80px');
  });

  it('should apply offsetYEnd to snackbar container', async () => {
    const { container } = render(<TestComponent apiRef={apiRef} offsetYEnd={60} />);

    act(() => {
      apiRef.current?.open({
        children: 'Test Snackbar with offset',
        placement: 'bottom',
      });
    });

    const snackbarContainer = container.firstChild?.firstChild as HTMLElement;
    expect(snackbarContainer).toBeInTheDocument();
    expect(
      getComputedStyle(snackbarContainer).getPropertyValue(
        '--vkui_internal--snackbars_container_offset_y_end',
      ),
    ).toBe('60px');
  });

  it('should apply offsetYEnd as string to snackbar container', async () => {
    const { container } = render(<TestComponent apiRef={apiRef} offsetYEnd="2.5rem" />);

    act(() => {
      apiRef.current?.open({
        children: 'Test Snackbar with offset string',
        placement: 'bottom',
      });
    });

    const snackbarContainer = container.firstChild?.firstChild as HTMLElement;
    expect(snackbarContainer).toBeInTheDocument();
    expect(
      getComputedStyle(snackbarContainer).getPropertyValue(
        '--vkui_internal--snackbars_container_offset_y_end',
      ),
    ).toBe('2.5rem');
  });

  it('should dynamically update offsetYEnd using setOffsetYEnd', async () => {
    const { container } = render(<TestComponent apiRef={apiRef} offsetYEnd={30} />);

    act(() => {
      apiRef.current?.open({ children: 'Tst Snackbar', placement: 'bottom' });
    });

    let snackbarContainer = container.firstChild?.firstChild as HTMLElement;
    expect(
      getComputedStyle(snackbarContainer).getPropertyValue(
        '--vkui_internal--snackbars_container_offset_y_end',
      ),
    ).toBe('30px');

    act(() => {
      apiRef.current?.setOffsetYEnd(90);
    });

    snackbarContainer = container.firstChild?.firstChild as HTMLElement;
    expect(
      getComputedStyle(snackbarContainer).getPropertyValue(
        '--vkui_internal--snackbars_container_offset_y_end',
      ),
    ).toBe('90px');
  });
});
