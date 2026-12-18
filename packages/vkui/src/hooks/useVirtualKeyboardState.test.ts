import { act } from 'react';
import { fireEvent, renderHook } from '@testing-library/react';
import { type AnyFunction, noop } from '@vkontakte/vkjs';
import { describe, expect, it, vi } from 'vitest';
import { fakeTimersForScope } from '../testing/utils';
import { useVirtualKeyboardState } from './useVirtualKeyboardState';

describe(useVirtualKeyboardState, () => {
  fakeTimersForScope();

  it('disabled if no virtual keyboard', () => {
    const h = renderHook(useVirtualKeyboardState);
    expect(h.result.current.opened).toBeFalsy();

    const el = document.createElement('input');
    document.body.appendChild(el);

    fireEvent.focusIn(el);
    expect(h.result.current.opened).toBeFalsy();

    fireEvent.focusOut(el);
    expect(h.result.current.opened).toBeFalsy();
  });

  it.each([
    { testDescription: 'disabled if argument is false', enabled: false },
    { testDescription: 'disabled if activeElement is not content editable', htmlTag: 'button' },
  ])('should be $testDescription', async ({ enabled, htmlTag = 'input' }) => {
    const h = renderHook(useVirtualKeyboardState, { initialProps: enabled });
    expect(h.result.current.opened).toBeFalsy();

    const el = document.createElement(htmlTag);
    document.body.appendChild(el);

    fireEvent.focusIn(el);
    const clearViewportMeasuresMock = mockViewportHeight(window, window.innerHeight / 2);
    fireEvent.resize(window);
    await act(vi.runOnlyPendingTimers);
    expect(h.result.current.opened).toBeFalsy();

    fireEvent.focusOut(el);
    expect(h.result.current.opened).toBeFalsy();

    clearViewportMeasuresMock();
  });

  it.each(['window', 'visualViewport'])(
    'should be opened after focus to input if viewport changes height (use %s measures)',
    async (viewportType) => {
      const clearVisualViewportMock = viewportType === 'window' ? noop : visualViewportMock();
      const viewport = viewportType === 'window' ? window : window.visualViewport!;
      const h = renderHook(useVirtualKeyboardState);

      const el = document.createElement('input');
      document.body.appendChild(el);

      fireEvent.focusIn(el);

      const clearViewportMeasuresMock = mockViewportHeight(viewport, window.innerHeight / 2);
      customResizeFireEvent(viewport);
      await act(vi.runOnlyPendingTimers);
      expect(h.result.current.opened).toBeTruthy();

      fireEvent.focusOut(el);
      await act(vi.runOnlyPendingTimers);
      expect(h.result.current.opened).toBeFalsy();

      clearViewportMeasuresMock();
      clearVisualViewportMock();
    },
  );

  it.each(['window', 'visualViewport'])(
    'should be opened after auto focus to input if viewport changes height (use %s measures)',
    async (viewportType) => {
      const clearVisualViewportMock = viewportType === 'window' ? noop : visualViewportMock();
      const viewport = viewportType === 'window' ? window : window.visualViewport!;

      const el = document.createElement('input');
      el.setAttribute('autoFocus', 'true');
      const clearActiveElementMock = mockActiveElement(el);
      document.body.appendChild(el);

      const h = renderHook(useVirtualKeyboardState);

      const clearViewportMeasuresMock = mockViewportHeight(viewport, window.innerHeight / 2);
      customResizeFireEvent(viewport);
      await act(vi.runOnlyPendingTimers);
      expect(h.result.current.opened).toBeTruthy();

      fireEvent.focusOut(el);
      expect(h.result.current.opened).toBeFalsy();

      clearActiveElementMock();
      clearVisualViewportMock();
      clearViewportMeasuresMock();
    },
  );

  it('should prevent scrollTo', async () => {
    const clearWindowScrollToMock = mockWindowScrollTo();

    const el = document.createElement('input');
    el.setAttribute('autoFocus', 'true');
    const clearActiveElementMock = mockActiveElement(el);
    document.body.appendChild(el);

    renderHook(useVirtualKeyboardState);

    const clearViewportMeasuresMock = mockViewportHeight(window, window.innerHeight / 2);
    customResizeFireEvent(window);
    await act(vi.runOnlyPendingTimers);

    expect(window.scrollY).toBe(0);
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 100 });
    fireEvent.scroll(window);
    await act(vi.runOnlyPendingTimers);
    expect(window.scrollY).toBe(0);

    clearActiveElementMock();
    clearWindowScrollToMock();
    clearViewportMeasuresMock();
  });

  it.each([
    { scrollY: 396, offsetTop: 337 },
    { scrollY: 330, offsetTop: 330 },
  ])(
    'restores the document scroll position when it differs from the viewport offset',
    async ({ scrollY, offsetTop }) => {
      const clearVisualViewportMock = visualViewportMock();
      const viewport = window.visualViewport!;
      const originalScrollY = Object.getOwnPropertyDescriptor(window, 'scrollY');
      const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(noop);
      const setScrollY = (value: number) =>
        Object.defineProperty(window, 'scrollY', { configurable: true, value });
      const el = document.createElement('textarea');
      document.body.appendChild(el);
      setScrollY(0);
      const h = renderHook(useVirtualKeyboardState);

      try {
        fireEvent.focusIn(el);
        setScrollY(scrollY);
        Object.defineProperty(viewport, 'height', { configurable: true, value: 456 });
        Object.defineProperty(viewport, 'offsetTop', { configurable: true, value: offsetTop });
        customResizeFireEvent(viewport);
        await act(vi.runOnlyPendingTimers);

        setScrollY(scrollY + 1);
        fireEvent.scroll(window);
        expect(scrollTo).toHaveBeenLastCalledWith(0, scrollY);

        setScrollY(scrollY);
        fireEvent.scroll(window);
        await act(vi.runOnlyPendingTimers);
        expect(scrollTo).toHaveBeenCalledTimes(1);

        setScrollY(scrollY + 10);
        Object.defineProperty(viewport, 'height', { configurable: true, value: 404 });
        customResizeFireEvent(viewport);
        await act(vi.runOnlyPendingTimers);
        setScrollY(scrollY + 11);
        fireEvent.scroll(window);
        expect(scrollTo).toHaveBeenLastCalledWith(0, scrollY + 10);
      } finally {
        h.unmount();
        el.remove();
        scrollTo.mockRestore();
        if (originalScrollY) {
          Object.defineProperty(window, 'scrollY', originalScrollY);
        } else {
          Reflect.deleteProperty(window, 'scrollY');
        }
        clearVisualViewportMock();
      }
    },
  );

  it.each([0, 396])(
    'preserves the scroll position %s when resize races with a pending scroll correction',
    async (initialScrollY) => {
      const clearVisualViewportMock = visualViewportMock();
      const viewport = window.visualViewport!;
      let scrollY = initialScrollY;
      const documentScroll = vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => scrollY);
      const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation((_, y) => {
        scrollY = y;
      });
      const el = document.createElement('input');
      document.body.appendChild(el);
      const h = renderHook(useVirtualKeyboardState);

      try {
        fireEvent.focusIn(el);
        Object.defineProperty(viewport, 'height', { configurable: true, value: 456 });
        customResizeFireEvent(viewport);
        await act(() => vi.advanceTimersByTime(100));
        expect(h.result.current.opened).toBe(true);

        Object.defineProperty(viewport, 'height', { configurable: true, value: 404 });
        customResizeFireEvent(viewport);
        await act(() => vi.advanceTimersByTime(20));
        scrollY = initialScrollY + 5;
        fireEvent.scroll(window);
        expect(scrollY).toBe(initialScrollY);

        await act(() => vi.advanceTimersByTime(20));
        scrollY = initialScrollY + 12;
        fireEvent.scroll(window);
        await act(() => vi.advanceTimersByTime(80));

        expect(scrollTo).toHaveBeenCalledTimes(2);
        expect(scrollTo).toHaveBeenLastCalledWith(0, initialScrollY);
        expect(scrollY).toBe(initialScrollY);
      } finally {
        h.unmount();
        el.remove();
        scrollTo.mockRestore();
        documentScroll.mockRestore();
        clearVisualViewportMock();
      }
    },
  );

  it('allows the browser to reveal a field when the keyboard grows', async () => {
    const clearVisualViewportMock = visualViewportMock();
    const viewport = window.visualViewport!;
    let scrollY = 465;
    const documentScroll = vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => scrollY);
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation((_, y) => {
      scrollY = y;
    });
    const el = document.createElement('textarea');
    document.body.appendChild(el);
    const clearActiveElementMock = mockActiveElement(el);
    let fieldBottom = 363;
    vi.spyOn(el, 'getBoundingClientRect').mockImplementation(
      () => new DOMRect(0, 0, 100, fieldBottom - (scrollY - 465)),
    );
    const h = renderHook(useVirtualKeyboardState);

    try {
      act(() => el.focus());
      Object.defineProperty(viewport, 'height', { configurable: true, value: 409 });
      customResizeFireEvent(viewport);
      act(() => {
        vi.advanceTimersByTime(100);
        // ModalPage removes the safe-area padding after the keyboard opens.
        fieldBottom = 397;
      });

      // The browser continues scrolling after a pause longer than the debounce interval.
      Object.defineProperty(viewport, 'height', { configurable: true, value: 356 });
      customResizeFireEvent(viewport);
      scrollY = 480;
      Object.defineProperty(viewport, 'offsetTop', { configurable: true, value: 15 });
      fireEvent.scroll(window);
      await act(() => vi.advanceTimersByTime(180));
      scrollY = 495;
      Object.defineProperty(viewport, 'offsetTop', { configurable: true, value: 30 });
      fireEvent.scroll(window);
      await act(() => vi.advanceTimersByTime(150));

      expect(scrollTo).not.toHaveBeenCalled();
      expect(scrollY).toBe(495);

      // Once the browser has finished, ordinary document scrolling is still corrected.
      scrollY = 500;
      fireEvent.scroll(window);
      expect(scrollTo).toHaveBeenLastCalledWith(0, 495);

      // Returning to the smaller keyboard must not restore its intermediate position.
      scrollTo.mockClear();
      Object.defineProperty(viewport, 'height', { configurable: true, value: 409 });
      customResizeFireEvent(viewport);
      scrollY = 465;
      Object.defineProperty(viewport, 'offsetTop', { configurable: true, value: 0 });
      fireEvent.scroll(window);
      await act(() => vi.advanceTimersByTime(150));
      expect(scrollTo).not.toHaveBeenCalled();

      scrollY = 470;
      fireEvent.scroll(window);
      expect(scrollTo).toHaveBeenLastCalledWith(0, 465);
    } finally {
      h.unmount();
      el.remove();
      clearActiveElementMock();
      scrollTo.mockRestore();
      documentScroll.mockRestore();
      clearVisualViewportMock();
    }
  });

  it.each([true, false])(
    'allows another keyboard adjustment after returning to letters (return scroll: %s)',
    async (returnScroll) => {
      const clearVisualViewportMock = visualViewportMock();
      const viewport = window.visualViewport!;
      let scrollY = 465;
      const documentScroll = vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => scrollY);
      const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation((_, y) => {
        scrollY = y;
      });
      const el = document.createElement('textarea');
      document.body.appendChild(el);
      const clearActiveElementMock = mockActiveElement(el);
      vi.spyOn(el, 'getBoundingClientRect').mockImplementation(
        () => new DOMRect(0, 0, 100, 397 - (scrollY - 465)),
      );
      const h = renderHook(useVirtualKeyboardState);

      try {
        fireEvent.focusIn(el);
        Object.defineProperty(viewport, 'height', { configurable: true, value: 409 });
        customResizeFireEvent(viewport);
        await act(() => vi.advanceTimersByTime(100));

        Object.defineProperty(viewport, 'height', { configurable: true, value: 356 });
        customResizeFireEvent(viewport);
        scrollY = 495;
        Object.defineProperty(viewport, 'offsetTop', { configurable: true, value: 30 });
        fireEvent.scroll(window);
        await act(() => vi.advanceTimersByTime(150));
        expect(scrollTo).not.toHaveBeenCalled();

        if (returnScroll) {
          fireEvent.touchStart(window);
        }
        Object.defineProperty(viewport, 'height', { configurable: true, value: 409 });
        Object.defineProperty(viewport, 'offsetTop', { configurable: true, value: 0 });
        customResizeFireEvent(viewport);
        if (returnScroll) {
          scrollY = 465;
          fireEvent.scroll(window);
        }
        await act(() => vi.advanceTimersByTime(150));
        expect(scrollTo).not.toHaveBeenCalled();

        Object.defineProperty(viewport, 'height', { configurable: true, value: 356 });
        customResizeFireEvent(viewport);
        scrollY += 1;
        Object.defineProperty(viewport, 'offsetTop', { configurable: true, value: 1 });
        fireEvent.scroll(window);
        await act(() => vi.advanceTimersByTime(150));
        expect(scrollTo).not.toHaveBeenCalled();
        expect(scrollY).toBe(returnScroll ? 466 : 496);
      } finally {
        h.unmount();
        el.remove();
        clearActiveElementMock();
        scrollTo.mockRestore();
        documentScroll.mockRestore();
        clearVisualViewportMock();
      }
    },
  );

  it.each([true, false])(
    'does not accept user scrolling during a keyboard adjustment (first: %s)',
    async (first) => {
      const clearVisualViewportMock = visualViewportMock();
      const viewport = window.visualViewport!;
      let scrollY = 465;
      const documentScroll = vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => scrollY);
      const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation((_, y) => {
        scrollY = y;
      });
      const el = document.createElement('textarea');
      document.body.appendChild(el);
      const clearActiveElementMock = mockActiveElement(el);
      vi.spyOn(el, 'getBoundingClientRect').mockImplementation(
        () => new DOMRect(0, 0, 100, 397 - (scrollY - 465)),
      );
      const h = renderHook(useVirtualKeyboardState);

      try {
        fireEvent.focusIn(el);
        Object.defineProperty(viewport, 'height', { configurable: true, value: 409 });
        customResizeFireEvent(viewport);
        await act(() => vi.advanceTimersByTime(100));

        Object.defineProperty(viewport, 'height', { configurable: true, value: 356 });
        customResizeFireEvent(viewport);
        if (!first) {
          scrollY = 480;
          Object.defineProperty(viewport, 'offsetTop', { configurable: true, value: 15 });
          fireEvent.scroll(window);
        }
        fireEvent.touchStart(window);
        scrollY = 490;
        Object.defineProperty(viewport, 'offsetTop', { configurable: true, value: 25 });
        fireEvent.scroll(window);
        await act(() => vi.advanceTimersByTime(200));

        expect(scrollTo).toHaveBeenLastCalledWith(0, first ? 465 : 480);
        expect(scrollY).toBe(first ? 465 : 480);
      } finally {
        h.unmount();
        el.remove();
        clearActiveElementMock();
        scrollTo.mockRestore();
        documentScroll.mockRestore();
        clearVisualViewportMock();
      }
    },
  );

  it.each([
    { initialHeight: 408.7, nextHeight: 408.7, bottom: 420, delta: 10 },
    { initialHeight: 800, nextHeight: 700, bottom: 740, delta: 20 },
  ])(
    'still corrects window scrolling when the focused field remains fixed',
    async ({ initialHeight, nextHeight, bottom, delta }) => {
      const clearVisualViewportMock = visualViewportMock();
      const viewport = window.visualViewport!;
      let scrollY = 100;
      const documentScroll = vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => scrollY);
      const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation((_, y) => {
        scrollY = y;
      });
      const el = document.createElement('textarea');
      el.style.position = 'fixed';
      document.body.appendChild(el);
      const clearActiveElementMock = mockActiveElement(el);
      vi.spyOn(el, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, bottom));
      const h = renderHook(useVirtualKeyboardState);

      try {
        fireEvent.focusIn(el);
        Object.defineProperty(viewport, 'height', { configurable: true, value: initialHeight });
        customResizeFireEvent(viewport);
        await act(() => vi.advanceTimersByTime(100));

        Object.defineProperty(viewport, 'height', { configurable: true, value: nextHeight });
        if (nextHeight !== initialHeight) {
          customResizeFireEvent(viewport);
        }
        scrollY = 100 + delta;
        Object.defineProperty(viewport, 'offsetTop', { configurable: true, value: delta });
        fireEvent.scroll(window);
        await act(() => vi.advanceTimersByTime(200));

        expect(scrollTo).toHaveBeenLastCalledWith(0, 100);
        expect(scrollY).toBe(100);
      } finally {
        h.unmount();
        el.remove();
        clearActiveElementMock();
        scrollTo.mockRestore();
        documentScroll.mockRestore();
        clearVisualViewportMock();
      }
    },
  );

  it('cancels a pending native scroll when focus moves to another field', async () => {
    const clearVisualViewportMock = visualViewportMock();
    const viewport = window.visualViewport!;
    let scrollY = 465;
    const documentScroll = vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => scrollY);
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation((_, y) => {
      scrollY = y;
    });
    const first = document.createElement('textarea');
    const second = document.createElement('textarea');
    document.body.append(first, second);
    let clearActiveElementMock = mockActiveElement(first);
    vi.spyOn(first, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 382));
    const h = renderHook(useVirtualKeyboardState);

    try {
      fireEvent.focusIn(first);
      Object.defineProperty(viewport, 'height', { configurable: true, value: 409 });
      customResizeFireEvent(viewport);
      await act(() => vi.advanceTimersByTime(100));
      Object.defineProperty(viewport, 'height', { configurable: true, value: 356 });
      customResizeFireEvent(viewport);
      scrollY = 480;
      Object.defineProperty(viewport, 'offsetTop', { configurable: true, value: 15 });
      fireEvent.scroll(window);

      fireEvent.focusOut(first);
      clearActiveElementMock();
      clearActiveElementMock = mockActiveElement(second);
      scrollY = 600;
      fireEvent.focusIn(second);
      Object.defineProperty(viewport, 'height', { configurable: true, value: 340 });
      customResizeFireEvent(viewport);
      await act(() => vi.advanceTimersByTime(100));
      scrollY = 700;
      await act(() => vi.advanceTimersByTime(50));
      fireEvent.scroll(window);
      expect(scrollTo).toHaveBeenLastCalledWith(0, 600);
    } finally {
      h.unmount();
      first.remove();
      second.remove();
      clearActiveElementMock();
      scrollTo.mockRestore();
      documentScroll.mockRestore();
      clearVisualViewportMock();
    }
  });

  it('does not repeatedly request an unreachable scroll position', async () => {
    const clearVisualViewportMock = visualViewportMock();
    const viewport = window.visualViewport!;
    let scrollY = 434;
    const documentScroll = vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => scrollY);
    const scrollHeight = vi
      .spyOn(document.scrollingElement ?? document.documentElement, 'scrollHeight', 'get')
      .mockReturnValue(824);
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(noop);
    const el = document.createElement('input');
    document.body.appendChild(el);
    const h = renderHook(useVirtualKeyboardState);

    try {
      fireEvent.focusIn(el);
      Object.defineProperty(viewport, 'height', { configurable: true, value: 456 });
      customResizeFireEvent(viewport);
      await act(() => vi.advanceTimersByTime(100));

      scrollY = 413;
      for (let i = 0; i < 10; i++) {
        fireEvent.scroll(window);
        await act(() => vi.advanceTimersByTime(100));
      }
      expect(scrollTo).toHaveBeenCalledTimes(1);
      expect(scrollTo).toHaveBeenCalledWith(0, 434);

      // The position may become reachable after the document grows.
      scrollHeight.mockReturnValue(874);
      fireEvent.scroll(window);
      await act(() => vi.advanceTimersByTime(100));
      expect(scrollTo).toHaveBeenCalledTimes(2);

      Object.defineProperty(viewport, 'height', { configurable: true, value: 409 });
      fireEvent.scroll(window);
      await act(() => vi.advanceTimersByTime(100));
      expect(scrollTo).toHaveBeenCalledTimes(3);

      // A new position must still be corrected.
      scrollY = 412;
      fireEvent.scroll(window);
      await act(() => vi.advanceTimersByTime(100));
      expect(scrollTo).toHaveBeenCalledTimes(4);

      scrollY = 434;
      fireEvent.scroll(window);
      await act(() => vi.advanceTimersByTime(100));
      scrollY = 412;
      fireEvent.scroll(window);
      await act(() => vi.advanceTimersByTime(100));
      expect(scrollTo).toHaveBeenCalledTimes(5);
    } finally {
      h.unmount();
      el.remove();
      scrollTo.mockRestore();
      documentScroll.mockRestore();
      scrollHeight.mockRestore();
      clearVisualViewportMock();
    }
  });

  it('cancels a pending resize when focus moves to another field', async () => {
    const clearVisualViewportMock = visualViewportMock();
    const viewport = window.visualViewport!;
    const first = document.createElement('input');
    const second = document.createElement('input');
    document.body.append(first, second);
    const h = renderHook(useVirtualKeyboardState);

    try {
      fireEvent.focusIn(first);
      Object.defineProperty(viewport, 'height', { configurable: true, value: 456 });
      customResizeFireEvent(viewport);
      fireEvent.focusOut(first);
      fireEvent.focusIn(second);
      Object.defineProperty(viewport, 'height', { configurable: true, value: 404 });
      await act(vi.runOnlyPendingTimers);
      expect(h.result.current.opened).toBe(false);
    } finally {
      h.unmount();
      first.remove();
      second.remove();
      clearVisualViewportMock();
    }
  });

  it('restores a nonzero document scroll position without visualViewport', async () => {
    const originalScrollY = Object.getOwnPropertyDescriptor(window, 'scrollY');
    const setScrollY = (value: number) =>
      Object.defineProperty(window, 'scrollY', { configurable: true, value });
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(noop);
    const el = document.createElement('input');
    document.body.appendChild(el);
    setScrollY(0);
    const h = renderHook(useVirtualKeyboardState);
    let clearViewportMeasuresMock = noop;

    try {
      fireEvent.focusIn(el);
      clearViewportMeasuresMock = mockViewportHeight(window, window.innerHeight / 2);
      setScrollY(200);
      fireEvent.resize(window);
      await act(vi.runOnlyPendingTimers);
      setScrollY(201);
      fireEvent.scroll(window);
      expect(scrollTo).toHaveBeenLastCalledWith(0, 200);
    } finally {
      h.unmount();
      el.remove();
      scrollTo.mockRestore();
      clearViewportMeasuresMock();
      if (originalScrollY) {
        Object.defineProperty(window, 'scrollY', originalScrollY);
      } else {
        Reflect.deleteProperty(window, 'scrollY');
      }
    }
  });

  it('cancels a pending scroll correction when focus moves to another field', async () => {
    const clearVisualViewportMock = visualViewportMock();
    const viewport = window.visualViewport!;
    const originalScrollY = Object.getOwnPropertyDescriptor(window, 'scrollY');
    const setScrollY = (value: number) =>
      Object.defineProperty(window, 'scrollY', { configurable: true, value });
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(noop);
    const first = document.createElement('input');
    const second = document.createElement('input');
    document.body.append(first, second);
    const h = renderHook(useVirtualKeyboardState);

    try {
      setScrollY(0);
      fireEvent.focusIn(first);
      Object.defineProperty(viewport, 'height', { configurable: true, value: 456 });
      customResizeFireEvent(viewport);
      await act(vi.runOnlyPendingTimers);
      setScrollY(100);
      fireEvent.scroll(window);
      fireEvent.scroll(window);
      fireEvent.focusOut(first);
      fireEvent.focusIn(second);
      setScrollY(101);
      scrollTo.mockClear();
      await act(vi.runOnlyPendingTimers);
      expect(scrollTo).not.toHaveBeenCalled();
    } finally {
      h.unmount();
      first.remove();
      second.remove();
      scrollTo.mockRestore();
      if (originalScrollY) {
        Object.defineProperty(window, 'scrollY', originalScrollY);
      } else {
        Reflect.deleteProperty(window, 'scrollY');
      }
      clearVisualViewportMock();
    }
  });

  it('allows the document to scroll to another field and uses its new position', async () => {
    const clearVisualViewportMock = visualViewportMock();
    const viewport = window.visualViewport!;
    let scrollY = 695;
    const documentScroll = vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => scrollY);
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation((_, y) => {
      scrollY = y;
    });
    const first = document.createElement('input');
    const second = document.createElement('input');
    document.body.append(first, second);
    const h = renderHook(useVirtualKeyboardState);

    try {
      act(() => first.focus());
      Object.defineProperty(viewport, 'height', { configurable: true, value: 456 });
      customResizeFireEvent(viewport);
      await act(() => vi.advanceTimersByTime(100));
      expect(h.result.current.opened).toBe(true);

      scrollY = 700;
      fireEvent.scroll(window);
      scrollY = 707;
      fireEvent.scroll(window);
      act(() => second.focus());
      expect(h.result.current.opened).toBe(false);

      scrollY = 832;
      fireEvent.scroll(window);
      await act(() => vi.advanceTimersByTime(100));
      expect(scrollY).toBe(832);

      Object.defineProperty(viewport, 'height', { configurable: true, value: 404 });
      customResizeFireEvent(viewport);
      await act(() => vi.advanceTimersByTime(100));
      expect(h.result.current.opened).toBe(true);
      scrollY = 833;
      fireEvent.scroll(window);
      expect(scrollTo).toHaveBeenLastCalledWith(0, 832);
      expect(scrollY).toBe(832);
    } finally {
      h.unmount();
      first.remove();
      second.remove();
      scrollTo.mockRestore();
      documentScroll.mockRestore();
      clearVisualViewportMock();
    }
  });
});

function customResizeFireEvent(element: Window | VisualViewport) {
  if (element instanceof Window) {
    return fireEvent.resize(element);
  }
  return element.dispatchEvent(new Event('resize'));
}

function visualViewportMock() {
  let listeners: AnyFunction[] = [];
  Object.defineProperty(window, 'visualViewport', {
    configurable: true,
    value: {
      offsetTop: window.pageYOffset,
      offsetLeft: window.pageXOffset,
      width: window.innerWidth,
      height: window.innerHeight,
      addEventListener: vi.fn((_: string, callback: (event: Event) => void) => {
        listeners.push(callback);
      }),
      removeEventListener: vi.fn((_: string, callback: (event: Event) => void) => {
        listeners = listeners.filter((i) => i !== callback);
      }),
      dispatchEvent: (event: Event) => {
        listeners.forEach((callback) => callback(event));
      },
    },
  });
  return function clearMock() {
    Object.defineProperty(window, 'visualViewport', { configurable: true, value: null });
  };
}

function mockViewportHeight(win: Window | VisualViewport, height: number) {
  const heightProp = win === window ? 'innerHeight' : 'height';
  const originalH = window.innerHeight;
  Object.defineProperty(win, heightProp, { configurable: true, value: height });
  return function clearMock() {
    Object.defineProperty(win, heightProp, { configurable: true, value: originalH });
  };
}

function mockWindowScrollTo() {
  const original = window.scrollTo;
  Object.defineProperty(window, 'scrollTo', {
    configurable: true,
    value: (x: number, y: number) => {
      Object.defineProperty(window, 'scrollX', { configurable: true, value: x });
      Object.defineProperty(window, 'scrollY', { configurable: true, value: y });
    },
  });
  return function clearMock() {
    Object.defineProperty(window, 'scrollTo', { configurable: true, value: original });
  };
}

function mockActiveElement(el: HTMLElement) {
  const originalActiveElement = document.activeElement;
  Object.defineProperty(document, 'activeElement', { configurable: true, value: el });
  return function clearMock() {
    Object.defineProperty(document, 'activeElement', {
      configurable: true,
      value: originalActiveElement,
    });
  };
}
