import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { noop } from '@vkontakte/vkjs';
import { describe, expect, it, vi } from 'vitest';
import { ViewWidth } from '../../lib/adaptivity';
import {
  baselineComponent,
  userEvent,
  waitCSSKeyframesAnimation,
  waitForFloatingPosition,
  withFakeTimers,
} from '../../testing/utils';
import { AdaptivityProvider } from '../AdaptivityProvider/AdaptivityProvider';
import { Epic } from '../Epic/Epic';
import { PanelHeader } from '../PanelHeader/PanelHeader';
import { Tabbar } from '../Tabbar/Tabbar';
import { PanelHeaderContext } from './PanelHeaderContext';
import panelHeaderContextStyles from './PanelHeaderContext.module.css';

describe('PanelHeaderContext', () => {
  baselineComponent((props) => <PanelHeaderContext opened onClose={noop} {...props} />);

  it('keeps an initially opened menu hidden until it is positioned after hydration', async () => {
    const menu = (
      <PanelHeaderContext opened onClose={noop}>
        Menu item
      </PanelHeaderContext>
    );
    const { getByTestId } = render(<div data-testid="ssr-container" />);
    const container = getByTestId('ssr-container');
    container.innerHTML = renderToString(menu);

    expect(screen.getByText('Menu item')).not.toBeVisible();

    render(menu, { container, hydrate: true });
    await waitForFloatingPosition();

    expect(screen.getByText('Menu item')).toBeVisible();
  });

  it('anchors to the visible part of a fixed header when the context is wrapped', async () => {
    const headerRef = createRef<HTMLDivElement>();
    const renderPanel = (opened: boolean) => (
      <>
        <PanelHeader fixed getRef={headerRef} />
        <div>
          <PanelHeaderContext opened={opened} onClose={noop} />
        </div>
      </>
    );
    const { rerender } = render(renderPanel(false));
    const getHeaderRect = vi.spyOn(headerRef.current!, 'getBoundingClientRect');

    rerender(renderPanel(true));
    await waitForFloatingPosition();

    expect(getHeaderRect).toHaveBeenCalled();
  });

  it('measures a replacement header without rerendering the menu', async () => {
    const headerRef = createRef<HTMLDivElement>();
    const menu = <PanelHeaderContext opened onClose={noop} />;
    const panel = (key: string) => (
      <>
        <PanelHeader key={key} fixed getRef={headerRef} />
        <div>{menu}</div>
      </>
    );
    const { rerender } = render(panel('first'));
    await waitForFloatingPosition();

    rerender(panel('second'));
    const measure = vi.spyOn(headerRef.current!, 'getBoundingClientRect');
    await waitFor(() => expect(measure).toHaveBeenCalled());
  });

  it('applies the custom z-index to the floating layer', async () => {
    render(<PanelHeaderContext opened onClose={noop} style={{ zIndex: 55 }} />);
    await waitForFloatingPosition();

    expect(screen.getByRole('presentation').parentElement).toHaveStyle({ zIndex: '55' });
  });

  it('dims and blocks the visible Tabbar when a hidden Tabbar follows it', async () => {
    const onClose = vi.fn();
    render(
      <Epic
        activeStory="main"
        tabbar={
          <>
            <Tabbar data-testid="visible">
              <a href="#other">Other</a>
            </Tabbar>
            <Tabbar style={{ display: 'none' }} />
          </>
        }
      >
        <div id="main">
          <PanelHeaderContext opened onClose={onClose} />
        </div>
      </Epic>,
    );
    await waitForFloatingPosition();

    expect(
      screen.getByTestId('visible').querySelector(`.${panelHeaderContextStyles.tabbarBackdrop}`),
    ).toBeInTheDocument();
    expect(fireEvent.click(screen.getByRole('link'))).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  describe('Closes', () => {
    it(
      'does not restore focus to the opener after an outside click',
      withFakeTimers(async () => {
        const onClose = vi.fn();
        const renderMenu = (opened: boolean) => (
          <>
            <button>Open menu</button>
            <div>Outside</div>
            <PanelHeaderContext opened={opened} onClose={onClose}>
              Menu item
            </PanelHeaderContext>
          </>
        );
        const { rerender } = render(renderMenu(false));
        const opener = screen.getByRole('button', { name: 'Open menu' });
        opener.focus();
        rerender(renderMenu(true));
        await waitForFloatingPosition();

        await userEvent.click(screen.getByText('Outside'));
        expect(onClose).toHaveBeenCalledOnce();
        rerender(renderMenu(false));
        await waitCSSKeyframesAnimation(screen.getByTestId('content'));
        await vi.runAllTimersAsync();

        expect(opener).not.toHaveFocus();
      }),
    );

    it('does not close on mount', async () => {
      render(
        <PanelHeaderContext opened={false} onClose={noop}>
          <div data-testid="xxx" />
        </PanelHeaderContext>,
      );
      expect(screen.queryByTestId('xxx')).toBeNull();
    });

    it(
      'on desktop outer click after opening',
      withFakeTimers(async () => {
        const onClose = vi.fn();
        const onOutsideClick = vi.fn();
        const { rerender } = render(
          <AdaptivityProvider viewWidth={ViewWidth.SMALL_TABLET}>
            <button onClick={onOutsideClick}>Outside</button>
            <PanelHeaderContext opened={false} onClose={onClose} />
          </AdaptivityProvider>,
        );
        rerender(
          <AdaptivityProvider viewWidth={ViewWidth.SMALL_TABLET}>
            <button onClick={onOutsideClick}>Outside</button>
            <PanelHeaderContext opened onClose={onClose} />
          </AdaptivityProvider>,
        );
        await waitForFloatingPosition();
        await userEvent.click(screen.getByRole('button', { name: 'Outside' }));
        expect(onClose).toHaveBeenCalledTimes(1);
        expect(onOutsideClick).not.toHaveBeenCalled();
      }),
    );

    it(
      'on mobile fade click',
      withFakeTimers(async () => {
        const onClose = vi.fn();
        render(<PanelHeaderContext opened onClose={onClose} />);
        await waitForFloatingPosition();
        await userEvent.click(
          document.querySelector(`.${panelHeaderContextStyles.fade}`) as Element,
        );
        expect(onClose).toHaveBeenCalledTimes(1);
      }),
    );

    it(
      'does not close on content click',
      withFakeTimers(async () => {
        const onClose = vi.fn();
        render(
          <PanelHeaderContext opened onClose={onClose}>
            <div data-testid="xxx" />
          </PanelHeaderContext>,
        );
        await waitForFloatingPosition();
        await userEvent.click(screen.getByTestId('xxx'));
        expect(onClose).not.toHaveBeenCalled();
      }),
    );

    it('Removes content after opened=false', async () => {
      const result = render(
        <PanelHeaderContext opened onClose={noop}>
          <div data-testid="xxx" />
        </PanelHeaderContext>,
      );
      result.rerender(
        <PanelHeaderContext opened={false} onClose={noop}>
          <div data-testid="xxx" />
        </PanelHeaderContext>,
      );
      await waitCSSKeyframesAnimation(result.getByTestId('content'));
      expect(screen.queryByTestId('xxx')).toBeNull();
    });
  });
});
