import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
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
import { PanelHeader } from '../PanelHeader/PanelHeader';
import { PanelHeaderContext } from './PanelHeaderContext';
import panelHeaderContextStyles from './PanelHeaderContext.module.css';

describe('PanelHeaderContext', () => {
  baselineComponent((props) => <PanelHeaderContext opened onClose={noop} {...props} />);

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

  describe('Closes', () => {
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
