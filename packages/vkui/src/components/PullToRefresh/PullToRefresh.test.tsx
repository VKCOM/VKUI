import * as React from 'react';
import { act } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { noop } from '@vkontakte/vkjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Platform, type PlatformType } from '../../lib/platform';
import { baselineComponent, fakeTimersForScope, withFakeTimers } from '../../testing/utils';
import { GlobalScrollController, ScrollContext } from '../AppRoot/ScrollContext';
import { ConfigProvider } from '../ConfigProvider/ConfigProvider';
import { PullToRefresh } from './PullToRefresh';
import pullToRefreshStyles from './PullToRefresh.module.css';

const hasSpinner = (container: HTMLElement) =>
  container.getElementsByClassName(pullToRefreshStyles.spinnerOn).length > 0;

function firePull(el: HTMLElement, { end = true } = {}) {
  fireEvent.mouseDown(el, { clientY: 0 });
  fireEvent.mouseMove(el, { clientY: 20 });
  fireEvent.mouseMove(el, { clientY: 500 });
  end && fireEvent.mouseUp(el, { clientY: 500 });
}

function Refresher(props: any) {
  const [isFetching, setIsFetching] = React.useState(false);
  React.useImperativeHandle(props.controller, () => (v: boolean) => setIsFetching(v));
  return (
    <PullToRefresh
      onRefresh={() => setIsFetching(true)}
      data-testid="xxx"
      isFetching={isFetching}
    />
  );
}

function renderRefresher(
  { platform }: { platform: PlatformType } = {
    platform: Platform.ANDROID,
  },
) {
  let controller: (v: boolean) => void;
  const setFetching = (v: boolean) => act(() => controller(v));
  const handle = render(
    <ConfigProvider platform={platform}>
      <Refresher controller={(e: any) => (controller = e)} />
    </ConfigProvider>,
  );
  return { setFetching, ...handle };
}

describe(PullToRefresh, () => {
  baselineComponent(PullToRefresh);

  it('intercepts an iOS pull at the top when viewport heights differ', () => {
    using clientHeight = vi.spyOn(document.documentElement, 'clientHeight', 'get');
    using innerHeight = vi.spyOn(window, 'innerHeight', 'get');
    using pageYOffset = vi.spyOn(window, 'pageYOffset', 'get');
    clientHeight.mockReturnValue(812);
    innerHeight.mockReturnValue(874);
    pageYOffset.mockReturnValue(0);

    render(
      <ConfigProvider platform="ios">
        <GlobalScrollController elRef={React.createRef<HTMLElement>()}>
          <PullToRefresh onRefresh={noop} data-testid="xxx" />
        </GlobalScrollController>
      </ConfigProvider>,
    );

    const target = screen.getByTestId('xxx');
    fireEvent.mouseDown(target, { clientY: 0 });
    expect(fireEvent.mouseMove(target, { clientY: 20 })).toBe(false);
    fireEvent.mouseUp(target, { clientY: 20 });
  });

  describe('calls onRefresh', () => {
    fakeTimersForScope();
    it.each([
      { y: -50, calls: 1 },
      { y: -0.5, calls: 1 },
      { y: 0, calls: 1 },
      { y: 0.5, calls: 0 },
      { y: 50, calls: 0 },
    ])('on iOS with scroll offset $y calls onRefresh $calls times', async ({ y, calls }) => {
      const onRefresh = vi.fn();
      render(
        <ConfigProvider platform="ios">
          <ScrollContext.Provider
            value={{
              getScroll: () => ({ x: 0, y }),
              scrollTo: noop,
              incrementScrollLockCounter: noop,
              decrementScrollLockCounter: noop,
            }}
          >
            <PullToRefresh onRefresh={onRefresh} data-testid="xxx" />
          </ScrollContext.Provider>
        </ConfigProvider>,
      );
      firePull(screen.getByTestId('xxx'));
      await act(vi.runAllTimers);
      expect(onRefresh).toHaveBeenCalledTimes(calls);
    });

    it('after pull', async () => {
      const onRefresh = vi.fn();
      render(<PullToRefresh onRefresh={onRefresh} data-testid="xxx" />);
      firePull(screen.getByTestId('xxx'));
      await act(vi.runAllTimers);
      expect(onRefresh).toHaveBeenCalledTimes(1);
    });
    it('during pull on iOS', async () => {
      const onRefresh = vi.fn();
      render(
        <ConfigProvider platform="ios">
          <PullToRefresh onRefresh={onRefresh} data-testid="xxx" />
        </ConfigProvider>,
      );
      firePull(screen.getByTestId('xxx'), { end: false });
      await act(vi.runAllTimers);
      expect(onRefresh).toHaveBeenCalledTimes(1);
      fireEvent.mouseUp(screen.getByTestId('xxx'));
      expect(onRefresh).toHaveBeenCalledTimes(1);
    });
  });

  describe('shows spinner', () => {
    // reset touch detection
    afterEach(() => delete window['ontouchstart']);
    it('after a gesture', () => {
      const { container } = render(<PullToRefresh onRefresh={noop} isFetching data-testid="xxx" />);
      firePull(screen.getByTestId('xxx'));
      expect(hasSpinner(container)).toBe(true);
    });
    it('until isFetching=false after release', () => {
      const { setFetching, container } = renderRefresher();
      firePull(screen.getByTestId('xxx'));
      setFetching(false);
      expect(hasSpinner(container)).toBe(false);
    });
    it('until touch release after isFetching=false on iOS', () => {
      const { setFetching, container } = renderRefresher({ platform: Platform.IOS });
      firePull(screen.getByTestId('xxx'), { end: false });
      setFetching(false);
      expect(hasSpinner(container)).toBe(true);
      fireEvent.mouseUp(screen.getByTestId('xxx'));
      expect(hasSpinner(container)).toBe(false);
    });
    it(
      'stops on touch release if isFetching was never true',
      withFakeTimers(async () => {
        const { container } = render(<PullToRefresh onRefresh={noop} data-testid="xxx" />);
        firePull(screen.getByTestId('xxx'));
        await act(vi.runAllTimers);
        expect(hasSpinner(container)).toBe(false);
      }),
    );
    it('on second interaction', () => {
      const { setFetching } = renderRefresher();
      firePull(screen.getByTestId('xxx'));
      setFetching(false);
      firePull(screen.getByTestId('xxx'));
      setFetching(true);
    });
  });

  describe('touch prevention', () => {
    const expectEvents = (toHaveDefault: boolean) => {
      const hasDefaultMove = fireEvent.touchMove(document.body, {
        changedTouches: [{ clientY: 0 }],
      });
      expect(hasDefaultMove).toBe(toHaveDefault);
      const hasDefaultStart = fireEvent.mouseDown(screen.getByTestId('xxx'), { clientY: 0 });
      expect(hasDefaultStart).toBe(toHaveDefault);
    };
    it('releases after refresh', () => {
      const { setFetching } = renderRefresher();
      firePull(screen.getByTestId('xxx'));
      setFetching(false);
      expectEvents(true);
    });
    it('releases if unmounted during refresh', () => {
      const { unmount } = renderRefresher();
      firePull(screen.getByTestId('xxx'));
      unmount();
      const hasDefaultMove = fireEvent.touchMove(document.body, {
        changedTouches: [{ clientY: 0 }],
      });
      expect(hasDefaultMove).toBe(true);
    });
  });

  describe('only shows spinner after a gesture', () => {
    it('not if mounted with isFetching', () => {
      const { container } = render(<PullToRefresh isFetching onRefresh={noop} />);
      expect(hasSpinner(container)).toBe(false);
    });
    it('not if updated to isFetching', () => {
      const h = render(<PullToRefresh onRefresh={noop} />);
      h.rerender(<PullToRefresh isFetching onRefresh={noop} />);
      expect(hasSpinner(h.container)).toBe(false);
    });
  });

  describe('a11y', () => {
    it('renders a hidden refresh button accessible by role', () => {
      render(<PullToRefresh onRefresh={noop} data-testid="xxx" />);
      const refreshButton = screen.getByRole('button', { name: 'Обновить' });
      expect(refreshButton).not.toBeNull();
      expect(refreshButton).toHaveAttribute('type', 'button');
    });

    it('region has aria-label and announces busy state', () => {
      render(<PullToRefresh onRefresh={noop} isFetching data-testid="xxx" />);
      const host = screen.getByTestId('xxx');
      expect(host).toHaveAttribute('role', 'region');
      expect(host).toHaveAttribute('aria-label', 'Обновление контента');
      expect(host).toHaveAttribute('aria-busy', 'true');
    });

    it('allows overriding accessibility texts', () => {
      render(
        <PullToRefresh
          onRefresh={noop}
          accessibilityLabel="Лента"
          refreshLabel="Обновить ленту"
          data-testid="xxx"
        />,
      );
      expect(screen.getByRole('button', { name: 'Обновить ленту' })).not.toBeNull();
      expect(screen.getByTestId('xxx')).toHaveAttribute('aria-label', 'Лента');
    });

    it('calls onRefresh when the hidden button is clicked', () => {
      const onRefresh = vi.fn();
      render(<PullToRefresh onRefresh={onRefresh} data-testid="xxx" />);
      fireEvent.click(screen.getByRole('button', { name: 'Обновить' }));
      expect(onRefresh).toHaveBeenCalledTimes(1);
    });

    it('disables the hidden button while refreshing and re-enables after isFetching=false', () => {
      const onRefresh = vi.fn();
      const Tree = ({ isFetching }: { isFetching: boolean }) => (
        <PullToRefresh onRefresh={onRefresh} isFetching={isFetching} data-testid="xxx" />
      );
      const { rerender } = render(<Tree isFetching={false} />);

      const refreshButton = screen.getByRole('button', { name: 'Обновить' });
      fireEvent.click(refreshButton);
      expect(onRefresh).toHaveBeenCalledTimes(1);

      // пока идёт обновление, кнопка заблокирована
      rerender(<Tree isFetching />);
      expect(refreshButton).toBeDisabled();

      // клик по заблокированной кнопке не запускает onRefresh повторно
      fireEvent.click(refreshButton);
      expect(onRefresh).toHaveBeenCalledTimes(1);

      rerender(<Tree isFetching={false} />);
      expect(refreshButton).not.toBeDisabled();
    });
  });

  it('allows to set controls z-index through slotProps', () => {
    const { container } = render(
      <PullToRefresh onRefresh={noop} slotProps={{ controls: { zIndex: 15 } }} />,
    );

    expect(container.getElementsByClassName(pullToRefreshStyles.controls)[0]).toHaveStyle({
      zIndex: '15',
    });
  });

  it('disables native pull-to-refresh while pulling', async () => {
    const component = render(
      <ConfigProvider platform="ios">
        <PullToRefresh onRefresh={noop} isFetching={false} data-testid="xxx" />
      </ConfigProvider>,
      { baseElement: document.documentElement },
    );

    expect(
      window.document.documentElement.classList.contains('vkui--disable-overscroll-behavior'),
    ).toBeFalsy();

    // класс присутствует пока пуллим
    firePull(component.getByTestId('xxx'), { end: false });
    expect(
      window.document.documentElement.classList.contains('vkui--disable-overscroll-behavior'),
    ).toBeTruthy();

    component.rerender(
      <ConfigProvider platform="ios">
        <PullToRefresh onRefresh={noop} isFetching data-testid="xxx" />
      </ConfigProvider>,
    );

    fireEvent.mouseUp(component.getByTestId('xxx'), { clientY: 500 });
    expect(
      window.document.documentElement.classList.contains('vkui--disable-overscroll-behavior'),
    ).toBeTruthy();

    // пока идёт обновление, класс не удаляется, чтобы не вызывалось нативное поведение
    firePull(component.getByTestId('xxx'), { end: true });
    expect(
      window.document.documentElement.classList.contains('vkui--disable-overscroll-behavior'),
    ).toBeTruthy();

    component.rerender(
      <ConfigProvider platform="ios">
        <PullToRefresh onRefresh={noop} isFetching={false} data-testid="xxx" />
      </ConfigProvider>,
    );

    expect(
      window.document.documentElement.classList.contains('vkui--disable-overscroll-behavior'),
    ).toBeFalsy();
  });
});
