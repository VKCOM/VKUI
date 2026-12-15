import * as React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { baselineComponent, waitForFloatingPosition } from '../../testing/utils';
import {
  GlobalScrollController,
  ScrollContext,
  type ScrollContextInterface,
} from '../AppRoot/ScrollContext';
import { Button } from '../Button/Button';
import { Popover, type PopoverProps } from './Popover';
import { usePopover } from './usePopover';
import styles from './Popover.module.css';

describe(Popover, () => {
  baselineComponent((props) => (
    <Popover defaultShown {...props} aria-label="меню базового компонента">
      <button aria-label="greetings dialog">Test</button>
    </Popover>
  ));

  it('should provide zIndex to popover element', async () => {
    const result = render(
      <Popover
        defaultShown
        content="Some popover"
        aria-describedby="target"
        role="tooltip"
        data-testid="popover"
        zIndex="100500"
      >
        <div id="target">Target</div>
      </Popover>,
    );
    await waitForFloatingPosition();
    expect(result.getByTestId('popover').parentElement).toHaveStyle('z-index: 100500');
  });

  it('preserves an explicitly passed aria-modal when modal mode is disabled', async () => {
    render(
      <Popover defaultShown aria-modal="true" content="Content" data-testid="popover">
        <button>Target</button>
      </Popover>,
    );
    await waitForFloatingPosition();
    expect(screen.getByTestId('popover')).toHaveAttribute('aria-modal', 'true');
  });

  it('should injects aria-expanded attr to target element if correct role provided', async () => {
    const Fixture = ({ shown }: PopoverProps) => (
      <Popover
        shown={shown}
        id="menu"
        role="dialog"
        aria-labelledby="target"
        content={<button>1</button>}
      >
        <button type="button" id="target" aria-controls="menu" data-testid="target">
          Target
        </button>
      </Popover>
    );
    const result = render(<Fixture shown />);
    await waitForFloatingPosition();
    expect(result.getByTestId('target')).toHaveAttribute('aria-expanded', 'true');
    result.rerender(<Fixture shown={false} />);
    await waitForFloatingPosition();
    expect(result.getByTestId('target')).toHaveAttribute('aria-expanded', 'false');
  });

  it('should make a non-interactive target focusable and operable by keyboard', async () => {
    const result = render(
      <Popover
        id="menu"
        role="dialog"
        trigger="click"
        aria-labelledby="target"
        content={<button>1</button>}
      >
        <div id="target" aria-controls="menu" data-testid="target">
          Target
        </div>
      </Popover>,
    );
    await waitForFloatingPosition();

    const target = result.getByTestId('target');

    expect(target).toHaveAttribute('role', 'button');
    expect(target).toHaveAttribute('tabindex', '0');
    expect(target).toHaveAttribute('aria-expanded', 'false');

    fireEvent.keyDown(target, { key: 'Enter' });
    await waitForFloatingPosition();

    expect(target).toHaveAttribute('aria-expanded', 'true');
  });

  it('should not inject aria-expanded attr to target element whose own role does not support it', async () => {
    const result = render(
      <Popover
        shown
        id="menu"
        role="dialog"
        trigger="click"
        aria-labelledby="target"
        content={<button>1</button>}
      >
        <div id="target" role="presentation" aria-controls="menu" data-testid="target">
          Target
        </div>
      </Popover>,
    );
    await waitForFloatingPosition();

    const target = result.getByTestId('target');

    expect(target).not.toHaveAttribute('aria-expanded');
    expect(target).toHaveAttribute('role', 'presentation');
  });

  it('should not re-role a native control that does not support aria-expanded', async () => {
    const result = render(
      <Popover
        shown
        id="menu"
        role="dialog"
        trigger="click"
        aria-labelledby="target"
        content={<button>1</button>}
      >
        <input type="text" id="target" aria-controls="menu" data-testid="target" />
      </Popover>,
    );
    await waitForFloatingPosition();

    const target = result.getByTestId('target');

    expect(target).not.toHaveAttribute('aria-expanded');
    expect(target).not.toHaveAttribute('role');
    expect(target).not.toHaveAttribute('tabindex');
  });

  it('should not turn a target without an accessible name into a button', async () => {
    const result = render(
      <Popover
        shown
        id="menu"
        role="dialog"
        trigger="click"
        aria-labelledby="target"
        content={<button>1</button>}
      >
        <div id="target" aria-controls="menu" data-testid="target" />
      </Popover>,
    );
    await waitForFloatingPosition();

    const target = result.getByTestId('target');

    expect(target).not.toHaveAttribute('aria-expanded');
    expect(target).not.toHaveAttribute('role');
    expect(target).not.toHaveAttribute('tabindex');
  });

  it('should not annotate a non-interactive target when the popover opens on hover', async () => {
    const result = render(
      <Popover shown id="menu" role="dialog" trigger="hover" content={<button>1</button>}>
        <div id="target" data-testid="target">
          Target
        </div>
      </Popover>,
    );
    await waitForFloatingPosition();

    const target = result.getByTestId('target');

    expect(target).not.toHaveAttribute('aria-expanded');
    expect(target).not.toHaveAttribute('role');
    expect(target).not.toHaveAttribute('tabindex');
  });

  it('should accept aria-label as the accessible name of a non-interactive target', async () => {
    const result = render(
      <Popover shown id="menu" role="dialog" trigger="click" content={<button>1</button>}>
        <div id="target" aria-label="Открыть меню" data-testid="target" />
      </Popover>,
    );
    await waitForFloatingPosition();

    const target = result.getByTestId('target');

    expect(target).toHaveAttribute('role', 'button');
    expect(target).toHaveAttribute('tabindex', '0');
    expect(target).toHaveAttribute('aria-expanded', 'true');
  });

  it('should call onPlacementChange', async () => {
    const onPlacementChange = vi.fn();

    const Fixture = (props: PopoverProps) => (
      <Popover defaultShown {...props}>
        <div>Target</div>
      </Popover>
    );

    const result = render(<Fixture placement="bottom" onPlacementChange={onPlacementChange} />);
    await waitForFloatingPosition();

    expect(onPlacementChange).not.toHaveBeenCalled();

    result.rerender(<Fixture placement="auto" onPlacementChange={onPlacementChange} />);
    await waitForFloatingPosition();

    expect(onPlacementChange).toHaveBeenCalledExactlyOnceWith('top');
  });

  it('passes popover ref to ref prop of children that uses React.forwardRef', async () => {
    let componentRef: React.ForwardedRef<HTMLDivElement> | undefined = undefined;
    const ComponentWithForwardRef = React.forwardRef<
      HTMLDivElement,
      React.HTMLAttributes<HTMLDivElement>
    >(function Component(props, ref) {
      React.useEffect(() => {
        componentRef = ref;
      });

      return (
        <div {...props} ref={ref}>
          Component with ref
        </div>
      );
    });

    render(
      <Popover
        defaultShown
        content="Some popover"
        aria-describedby="target"
        role="tooltip"
        data-testid="popover"
        zIndex="100500"
      >
        <ComponentWithForwardRef id="target" />
      </Popover>,
    );

    await waitForFloatingPosition();

    expect(componentRef).toBeTruthy();
  });

  it('accepts arrow feature', async () => {
    const result = render(
      <Popover
        defaultShown
        role="tooltip"
        arrow
        arrowProps={{ 'data-testid': 'popover-arrow' }}
        content="Some popover"
      >
        <div id="target" data-testid="target">
          Target
        </div>
      </Popover>,
    );

    await waitForFloatingPosition();

    expect(result.getByTestId('popover-arrow')).toBeInTheDocument();
  });

  it('disables any styling', async () => {
    const Fixture = (props: PopoverProps) => (
      <Popover
        defaultShown
        role="tooltip"
        arrow
        arrowProps={{ 'data-testid': 'popover-arrow' }}
        content="Some popover"
        data-testid="popover"
        {...props}
      >
        <div id="target" data-testid="target">
          Target
        </div>
      </Popover>
    );

    const result = render(<Fixture />);
    await waitForFloatingPosition();
    expect(result.getByTestId('popover')).toHaveClass(styles.inWithStyling);
    expect(result.getByTestId('popover-arrow').firstElementChild).toHaveClass(styles.arrow);

    result.rerender(<Fixture noStyling />);
    await waitForFloatingPosition();
    expect(result.getByTestId('popover')).not.toHaveClass(styles.inWithStyling);
    expect(result.getByTestId('popover-arrow').firstElementChild).not.toHaveClass(styles.arrow);
  });

  it('should call onClose by content', async () => {
    const onShownChange = vi.fn();

    const Fixture = () => (
      <Popover
        defaultShown
        content={({ onClose }) => (
          <button data-testid="popover-content-close-button" onClick={onClose}>
            close
          </button>
        )}
        data-testid="popover"
        onShownChange={onShownChange}
      >
        <div>Target</div>
      </Popover>
    );

    const result = render(<Fixture />);
    await waitForFloatingPosition();
    expect(result.getByTestId('popover')).toBeInTheDocument();

    fireEvent.click(result.getByTestId('popover-content-close-button'));

    result.rerender(<Fixture />);
    await waitForFloatingPosition();
    expect(result.queryByTestId('popover')).not.toBeInTheDocument();
    expect(onShownChange).toHaveBeenCalledExactlyOnceWith(false, 'callback');
  });

  it('check keepMounted=true, popover not unmount when close', async () => {
    let shown = true;

    const getFixture = () => {
      return (
        <Popover
          shown={shown}
          content="Some popover"
          aria-describedby="target"
          role="tooltip"
          data-testid="popover"
          keepMounted
        >
          <div id="target">Target</div>
        </Popover>
      );
    };

    const result = render(getFixture());
    await waitForFloatingPosition();

    expect(result.getByTestId('popover').parentElement).not.toHaveClass(styles.hidden);

    shown = false;
    result.rerender(getFixture());

    await waitForFloatingPosition();

    expect(result.getByTestId('popover')).toBeInTheDocument();
    expect(result.getByTestId('popover').parentElement).toHaveClass(styles.hidden);
  });

  it('should position popover with provided strategy', async () => {
    const result = render(
      <Popover defaultShown content="Some popover" strategy="absolute" data-testid="popover">
        <div>Target</div>
      </Popover>,
    );

    await waitForFloatingPosition();

    expect(result.getByTestId('popover').parentElement).toHaveStyle('position: absolute');
  });

  it('renders backdrop only in modal mode and passes slot props', async () => {
    const onBackdropClick = vi.fn();
    const onShownChange = vi.fn();
    const backdropRef = React.createRef<HTMLDivElement>();
    const backdropRefProp = React.createRef<HTMLDivElement>();
    const result = render(
      <Popover
        defaultShown
        content="Some popover"
        data-testid="popover"
        onShownChange={onShownChange}
        slotProps={{
          backdrop: {
            'data-testid': 'backdrop',
            'className': 'custom-backdrop',
            'getRootRef': backdropRef,
            'ref': backdropRefProp,
            'onClick': onBackdropClick,
          },
        }}
      >
        <div>Target</div>
      </Popover>,
    );
    await waitForFloatingPosition();

    expect(result.queryByTestId('backdrop')).not.toBeInTheDocument();
    expect(result.getByTestId('popover')).not.toHaveAttribute('aria-modal');

    result.rerender(
      <Popover
        defaultShown
        content="Some popover"
        data-testid="popover"
        modal
        onShownChange={onShownChange}
        slotProps={{
          backdrop: {
            'data-testid': 'backdrop',
            'className': 'custom-backdrop',
            'getRootRef': backdropRef,
            'ref': backdropRefProp,
            'onClick': onBackdropClick,
          },
        }}
      >
        <div>Target</div>
      </Popover>,
    );
    await waitForFloatingPosition();

    const backdrop = result.getByTestId('backdrop');
    expect(backdrop).toHaveClass(styles.backdrop, 'custom-backdrop');
    expect(backdropRef.current).toBe(backdrop);
    expect(backdropRefProp.current).toBe(backdrop);
    expect(backdrop.nextElementSibling).toBe(result.getByTestId('popover').parentElement);
    expect(result.getByTestId('popover')).toHaveAttribute('aria-modal', 'true');

    fireEvent.click(backdrop);

    expect(onBackdropClick).toHaveBeenCalledOnce();
    expect(onShownChange).toHaveBeenCalledExactlyOnceWith(false, 'click-outside');
  });

  it('locks scroll in modal mode', async () => {
    const incrementScrollLockCounter = vi.fn();
    const decrementScrollLockCounter = vi.fn();
    const scrollContext: ScrollContextInterface = {
      getScroll: () => ({ x: 0, y: 0 }),
      scrollTo: vi.fn(),
      incrementScrollLockCounter,
      decrementScrollLockCounter,
    };
    const Fixture = ({ modal = false }) => (
      <ScrollContext.Provider value={scrollContext}>
        <Popover defaultShown content="Some popover" modal={modal}>
          <div>Target</div>
        </Popover>
      </ScrollContext.Provider>
    );

    const result = render(<Fixture />);
    await waitForFloatingPosition();
    expect(incrementScrollLockCounter).not.toHaveBeenCalled();

    result.rerender(<Fixture modal />);
    expect(incrementScrollLockCounter).toHaveBeenCalledOnce();

    result.rerender(<Fixture />);
    expect(incrementScrollLockCounter).toHaveBeenCalledOnce();
    expect(decrementScrollLockCounter).toHaveBeenCalledOnce();
  });

  it('keeps scroll locked until all modal popovers are closed', async () => {
    const Fixture = ({
      parentShown,
      childShown,
    }: {
      parentShown: boolean;
      childShown: boolean;
    }) => (
      <GlobalScrollController elRef={React.createRef()}>
        <Popover
          modal
          shown={parentShown}
          disableFocusTrap
          content={
            <Popover modal shown={childShown} disableFocusTrap content="Child">
              <button>Child target</button>
            </Popover>
          }
        >
          <button>Parent target</button>
        </Popover>
      </GlobalScrollController>
    );

    const result = render(<Fixture parentShown childShown />);
    await waitForFloatingPosition();
    expect(document.documentElement).toHaveStyle({ position: 'fixed' });

    result.rerender(<Fixture parentShown childShown={false} />);
    await waitForFloatingPosition();
    expect(document.documentElement).toHaveStyle({ position: 'fixed' });

    result.rerender(<Fixture parentShown={false} childShown={false} />);
    await waitForFloatingPosition();
    expect(document.documentElement.style.position).toBe('');
  });

  it('respects disableCloseOnClickOutside in modal mode', async () => {
    const onBackdropClick = vi.fn();
    const onShownChange = vi.fn();
    const result = render(
      <Popover
        defaultShown
        modal
        disableCloseOnClickOutside
        content="Some popover"
        onShownChange={onShownChange}
        slotProps={{
          backdrop: {
            'data-testid': 'backdrop',
            'onClick': onBackdropClick,
          },
        }}
      >
        <div>Target</div>
      </Popover>,
    );
    await waitForFloatingPosition();

    fireEvent.click(result.getByTestId('backdrop'));

    expect(onBackdropClick).toHaveBeenCalledOnce();
    expect(onShownChange).not.toHaveBeenCalled();
  });

  it('supports modal mode with a manual trigger', async () => {
    const onShownChange = vi.fn();
    const result = render(
      <Popover
        modal
        trigger="manual"
        shown
        onShownChange={onShownChange}
        content="Some popover"
        data-testid="popover"
        slotProps={{ backdrop: { 'data-testid': 'backdrop' } }}
      >
        <div>Target</div>
      </Popover>,
    );
    await waitForFloatingPosition();

    expect(result.getByTestId('popover')).toHaveAttribute('aria-modal', 'true');
    fireEvent.click(result.getByTestId('backdrop'));
    expect(onShownChange).toHaveBeenCalledExactlyOnceWith(false, 'click-outside');
  });

  it('does not close a disabled modal popover on backdrop click', async () => {
    const onShownChange = vi.fn();
    const result = render(
      <Popover
        shown
        disabled
        modal
        onShownChange={onShownChange}
        content="Content"
        slotProps={{ backdrop: { 'data-testid': 'backdrop' } }}
      >
        <button>Target</button>
      </Popover>,
    );
    await waitForFloatingPosition();
    fireEvent.click(result.getByTestId('backdrop'));
    expect(onShownChange).not.toHaveBeenCalled();
  });

  it('keeps a non-modal parent open when clicking a nested modal backdrop', async () => {
    const onParentShownChange = vi.fn();
    const onNestedShownChange = vi.fn();
    const result = render(
      <Popover
        defaultShown
        disableFocusTrap
        onShownChange={onParentShownChange}
        content={
          <Popover
            defaultShown
            modal
            disableFocusTrap
            onShownChange={onNestedShownChange}
            slotProps={{ backdrop: { 'data-testid': 'nested-backdrop' } }}
            content="Nested"
          >
            <button>Nested target</button>
          </Popover>
        }
      >
        <button>Parent target</button>
      </Popover>,
    );
    await waitForFloatingPosition();
    fireEvent.click(result.getByTestId('nested-backdrop'));
    expect(onNestedShownChange).toHaveBeenCalledExactlyOnceWith(false, 'click-outside');
    expect(onParentShownChange).not.toHaveBeenCalled();
  });

  it('closes nested non-modal popovers one at a time on outside click', async () => {
    const onParentShownChange = vi.fn();
    const onNestedShownChange = vi.fn();
    render(
      <Popover
        defaultShown
        disableFocusTrap
        onShownChange={onParentShownChange}
        content={
          <Popover
            defaultShown
            disableFocusTrap
            onShownChange={onNestedShownChange}
            content={<button>Nested content</button>}
          >
            <button>Nested target</button>
          </Popover>
        }
      >
        <button>Parent target</button>
      </Popover>,
    );
    await waitForFloatingPosition();
    fireEvent.click(screen.getByText('Nested content'));
    expect(onParentShownChange).not.toHaveBeenCalled();
    expect(onNestedShownChange).not.toHaveBeenCalled();
    fireEvent.click(document.body);
    expect(onNestedShownChange).toHaveBeenCalledExactlyOnceWith(false, 'click-outside');
    expect(onParentShownChange).not.toHaveBeenCalled();
    await waitForFloatingPosition();
    fireEvent.click(document.body);
    expect(onParentShownChange).toHaveBeenCalledExactlyOnceWith(false, 'click-outside');
  });

  it('hides nested modal portals and releases scroll when a kept parent is hidden', async () => {
    const Fixture = ({ shown }: { shown: boolean }) => (
      <GlobalScrollController elRef={React.createRef()}>
        <Popover
          shown={shown}
          keepMounted
          disableFocusTrap
          content={
            <Popover
              defaultShown
              modal
              disableFocusTrap
              content="Nested content"
              slotProps={{ backdrop: { 'data-testid': 'nested-backdrop' } }}
            >
              <button>Nested target</button>
            </Popover>
          }
        >
          <button>Parent target</button>
        </Popover>
      </GlobalScrollController>
    );
    const result = render(<Fixture shown />);
    await waitForFloatingPosition();
    expect(document.documentElement).toHaveStyle({ position: 'fixed' });
    result.rerender(<Fixture shown={false} />);
    await waitForFloatingPosition();
    expect(screen.getByTestId('nested-backdrop')).toHaveClass(styles.hidden);
    expect(screen.getByText('Nested content').parentElement).toHaveClass(styles.hidden);
    expect(document.documentElement.style.position).toBe('');
    result.rerender(<Fixture shown />);
    await waitForFloatingPosition();
    expect(screen.getByTestId('nested-backdrop')).not.toHaveClass(styles.hidden);
    expect(document.documentElement).toHaveStyle({ position: 'fixed' });
  });

  it('places nested modal popovers above a parent with a custom zIndex', async () => {
    render(
      <Popover
        defaultShown
        modal
        zIndex={1000}
        disableFocusTrap
        content={
          <Popover
            defaultShown
            modal
            disableFocusTrap
            content="Nested"
            slotProps={{ backdrop: { 'data-testid': 'nested-backdrop' } }}
          >
            <button>Nested target</button>
          </Popover>
        }
      >
        <button>Parent target</button>
      </Popover>,
    );
    await waitForFloatingPosition();
    expect(screen.getByTestId('nested-backdrop').style.zIndex).toBe('calc(1000 + 1)');
  });

  it('applies parent visibility and zIndex to a nested usePopover', async () => {
    const Fixture = ({ shown }: { shown: boolean }) => {
      const nested = usePopover<HTMLButtonElement>({
        'defaultShown': true,
        'modal': true,
        'disableFocusTrap': true,
        'content': 'Nested content',
        'data-testid': 'nested',
      });
      const parent = usePopover<HTMLButtonElement>({
        shown,
        keepMounted: true,
        disableFocusTrap: true,
        zIndex: 1000,
        content: <>{nested.popover}</>,
      });
      return <>{parent.popover}</>;
    };
    const result = render(<Fixture shown />);
    await waitForFloatingPosition();
    expect(screen.getByTestId('nested').parentElement).toHaveStyle({ zIndex: 'calc(1000 + 1)' });
    result.rerender(<Fixture shown={false} />);
    await waitForFloatingPosition();
    expect(screen.getByTestId('nested').parentElement).toHaveClass(styles.hidden);
  });

  it('ignores Escape after a nested usePopover portal is unmounted', async () => {
    const onNestedShownChange = vi.fn();
    const Fixture = ({ shown }: { shown: boolean }) => {
      const nested = usePopover<HTMLButtonElement>({
        defaultShown: true,
        onShownChange: onNestedShownChange,
        content: 'Nested content',
      });
      return (
        <Popover shown={shown} disableFocusTrap content={nested.popover}>
          <button>Parent target</button>
        </Popover>
      );
    };
    const result = render(<Fixture shown />);
    await waitForFloatingPosition();
    result.rerender(<Fixture shown={false} />);
    await waitForFloatingPosition();
    expect(screen.queryByText('Nested content')).not.toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onNestedShownChange).not.toHaveBeenCalled();
  });

  it('keeps a parent open when focus moves to an iframe in a nested portal', async () => {
    const onParentShownChange = vi.fn();
    render(
      <Popover
        defaultShown
        disableFocusTrap
        onShownChange={onParentShownChange}
        content={
          <Popover defaultShown disableFocusTrap content={<div data-testid="frame" tabIndex={0} />}>
            <button>Nested target</button>
          </Popover>
        }
      >
        <button>Parent target</button>
      </Popover>,
    );
    await waitForFloatingPosition();
    const frame = screen.getByTestId('frame');
    Object.defineProperty(frame, 'tagName', { value: 'IFRAME' });
    frame.focus();
    fireEvent(window, new Event('blur'));
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(onParentShownChange).not.toHaveBeenCalled();
  });

  it('closes a non-modal child before its modal parent on backdrop click', async () => {
    const parentChange = vi.fn();
    const childChange = vi.fn();
    render(
      <Popover
        defaultShown
        modal
        disableFocusTrap
        onShownChange={parentChange}
        slotProps={{ backdrop: { 'data-testid': 'parent-backdrop' } }}
        content={
          <Popover
            defaultShown
            disableFocusTrap
            onShownChange={childChange}
            content="Nested content"
          >
            <button>Nested target</button>
          </Popover>
        }
      >
        <button>Parent target</button>
      </Popover>,
    );
    await waitForFloatingPosition();
    fireEvent.click(screen.getByTestId('parent-backdrop'));
    expect(childChange).toHaveBeenCalledExactlyOnceWith(false, 'click-outside');
    expect(parentChange).not.toHaveBeenCalled();
  });

  it.each([false, true])(
    'closes nested popovers one at a time on Escape (modal=%s)',
    async (modal) => {
      const onParentShownChange = vi.fn();
      const onNestedShownChange = vi.fn();
      render(
        <Popover
          defaultShown
          modal={modal}
          disableFocusTrap
          onShownChange={onParentShownChange}
          content={
            <Popover
              defaultShown
              modal={modal}
              keepMounted
              disableFocusTrap
              onShownChange={onNestedShownChange}
              content="Nested"
            >
              <button>Nested target</button>
            </Popover>
          }
        >
          <button>Parent target</button>
        </Popover>,
      );
      await waitForFloatingPosition();

      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onNestedShownChange).toHaveBeenCalledExactlyOnceWith(false, 'escape-key');
      expect(onParentShownChange).not.toHaveBeenCalled();
      await waitForFloatingPosition();

      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onParentShownChange).toHaveBeenCalledExactlyOnceWith(false, 'escape-key');
    },
  );

  it('keeps the parent open when Escape is disabled on the nested popover', async () => {
    const onParentShownChange = vi.fn();
    const onNestedShownChange = vi.fn();
    render(
      <Popover
        defaultShown
        disableFocusTrap
        onShownChange={onParentShownChange}
        content={
          <Popover
            defaultShown
            disableFocusTrap
            disableCloseOnEscKey
            onShownChange={onNestedShownChange}
            content="Nested"
          >
            <button>Nested target</button>
          </Popover>
        }
      >
        <button>Parent target</button>
      </Popover>,
    );
    await waitForFloatingPosition();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onNestedShownChange).not.toHaveBeenCalled();
    expect(onParentShownChange).not.toHaveBeenCalled();
  });

  it('closes only nested popover by its backdrop', async () => {
    const onParentShownChange = vi.fn();
    const onNestedShownChange = vi.fn();
    const result = render(
      <Popover
        defaultShown
        modal
        disableFocusTrap
        onShownChange={onParentShownChange}
        slotProps={{ backdrop: { 'data-testid': 'parent-backdrop' } }}
        content={
          <Popover
            defaultShown
            modal
            disableFocusTrap
            onShownChange={onNestedShownChange}
            slotProps={{ backdrop: { 'data-testid': 'nested-backdrop' } }}
            content="Nested popover"
          >
            <button>Nested target</button>
          </Popover>
        }
      >
        <button>Parent target</button>
      </Popover>,
    );
    await waitForFloatingPosition();

    expect(result.getByTestId('nested-backdrop').style.zIndex).toBe(
      'calc(var(--vkui--z_index_popout) + 1)',
    );
    fireEvent.click(result.getByTestId('nested-backdrop'));

    expect(onNestedShownChange).toHaveBeenCalledExactlyOnceWith(false, 'click-outside');
    expect(onParentShownChange).not.toHaveBeenCalled();
  });

  it('closes nested windows created with usePopover one at a time on Escape', async () => {
    const onParentShownChange = vi.fn();
    const onNestedShownChange = vi.fn();
    const Fixture = () => {
      const nested = usePopover<HTMLButtonElement>({
        defaultShown: true,
        disableFocusTrap: true,
        content: 'Nested content',
        onShownChange: onNestedShownChange,
      });
      const parent = usePopover<HTMLButtonElement>({
        defaultShown: true,
        disableFocusTrap: true,
        onShownChange: onParentShownChange,
        content: (
          <>
            <button ref={nested.anchorRef} {...nested.anchorProps}>
              Nested target
            </button>
            {nested.popover}
          </>
        ),
      });
      return (
        <>
          <button ref={parent.anchorRef} {...parent.anchorProps}>
            Parent target
          </button>
          {parent.popover}
        </>
      );
    };

    render(<Fixture />);
    await waitForFloatingPosition();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onNestedShownChange).toHaveBeenCalledExactlyOnceWith(false, 'escape-key');
    expect(onParentShownChange).not.toHaveBeenCalled();
    await waitForFloatingPosition();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onParentShownChange).toHaveBeenCalledExactlyOnceWith(false, 'escape-key');
  });

  it('check working with usePopover hook', async () => {
    const onShownChange = vi.fn();
    const Fixture = () => {
      const { anchorRef, anchorProps, popover } = usePopover({
        'trigger': 'click',
        'onShownChange': onShownChange,
        'content': 'Some popover',
        'data-testid': 'popover',
      });
      return (
        <>
          {popover}
          <Button {...anchorProps} data-testid="target" getRootRef={anchorRef}>
            Click me
          </Button>
        </>
      );
    };

    const result = render(<Fixture />);
    await waitForFloatingPosition();
    expect(result.queryByTestId('popover')).toBeFalsy();

    fireEvent.click(screen.getByTestId('target'));
    await waitForFloatingPosition();
    expect(result.queryByTestId('popover')).toBeTruthy();
    expect(onShownChange).toHaveBeenCalledTimes(1);
  });
});
