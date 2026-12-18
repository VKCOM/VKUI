import { useEffect, useRef, useState } from 'react';
import { debounce, throttle } from '@vkontakte/vkjs';
import {
  getVisualViewport,
  isHTMLContentEditableElement,
  useDOM,
  type VisualViewport,
} from '../lib/dom';

export type VirtualKeyboardState = { opened: boolean };

/**
 * > см. [Неудобно работать с клавиатурой в ModalPage на iOS #3792](https://github.com/VKCOM/VKUI/discussions/3792)
 *
 * Для реализации модальных окон для тач-устройств, мы вынуждены отслеживать открытие виртуальной
 * клавиатуры. По состоянию `opened` компоненты должны временно блокировать дальнейшее взаимодействие
 * с ними. Например, отключить закрытие по свайпу, чтобы не мешать пользователю работать с полями
 * ввода.
 *
 * Помимо этого в **Safari** и в **Chrome Android** нам нужно отслеживать прокрутку области видимости
 * пользователем, т.к. в упомянутых браузерах, виртуальная клавиатура поднимает контент вверх
 * не изменяя её высоту. Из-за этого появляется возможность прокручивать `window`, что визуально
 * выглядит плохо. В хуке мы ловим фокус на поле ввода и далее, если это тач-устройство, то
 * отлавливаем события прокрутки на `window`, чтобы сохранять текущую её позицию через `scrollTo(x, y)`.
 *
 * **Troubleshooting**
 *
 * - в **Safari** и в **Chrome Android** шапка будет выдвигаться вверх – хаки с выставлением `offsetTop`
 *   из `VisualViewport` порождают reflow/repaint и прыгания контента;
 * - в **Safari** при изменении высоты клавиатуры, например, при переходе на эмодзи, положение
 *   `VisualViewport` может обновиться с задержкой, и клавиатура может временно перекрыть поле ввода.
 *
 * Подробнее о прокрутке и проверке клавиатуры: [docs/VIRTUAL_KEYBOARD.md](../../../../docs/VIRTUAL_KEYBOARD.md).
 *
 * **Полезные ссылки**
 *
 * - [The Eccentric Ways of iOS Safari with the Keyboard](https://web.archive.org/web/20240920081850/https://blog.opendigerati.com/the-eccentric-ways-of-ios-safari-with-the-keyboard-b5aa3f34228d?gi=5411141a13e0)
 * - [Dealing with the visual viewport](https://web.archive.org/web/20240920082109/https://rdavis.io/articles/dealing-with-the-visual-viewport)
 * - [How to get the document height in iOS Safari when the on-screen keyboard is open](https://web.archive.org/web/20240920082743/https://martijnhols.nl/gists/how-to-get-document-height-ios-safari-osk)
 */
export function useVirtualKeyboardState(enabled = true): VirtualKeyboardState {
  const { window, document } = useDOM();

  const [focusedEl, setFocusedEl] = useState<Element | null>(null);
  const [keyboardOpened, setKeyboardOpened] = useState(false);

  // offsetTop относится к visual viewport, а scrollTo принимает координату документа.
  const prevVisualViewportRef = useRef<
    (VisualViewport & { scrollY: number; focusedBottom: number }) | null
  >(null);
  const scrollCorrectionPendingRef = useRef(false);

  useEffect(
    function handleFocusedEl() {
      if (!enabled || !window || !document) {
        return;
      }

      const handleFocus = (event: FocusEvent | true) => {
        const activeElement = event === true ? document.activeElement : (event.target as Element);

        if (isHTMLContentEditableElement(activeElement)) {
          const patchedEvent = event === true ? { type: 'focusin' } : event;
          switch (patchedEvent.type) {
            case 'focusin':
              prevVisualViewportRef.current = {
                ...getVisualViewport(window),
                scrollY: window.scrollY,
                focusedBottom: activeElement.getBoundingClientRect().bottom,
              };
              setFocusedEl(activeElement);
              break;
            case 'focusout':
              prevVisualViewportRef.current = null;
              setKeyboardOpened(false);
              setFocusedEl(null);
              break;
          }
        }
      };

      /**
       * У полей с autoFocus не отлавливаются события `focus`, для этого вызываем обработчик
       * вручную, чтобы иметь хоть какое-то понимание происходящего.
       */
      handleFocus(true);

      const eventOptions = { passive: true, capture: false };
      document.addEventListener('focusin', handleFocus, eventOptions);
      document.addEventListener('focusout', handleFocus, eventOptions);

      return () => {
        prevVisualViewportRef.current = null;
        document.removeEventListener('focusin', handleFocus, eventOptions);
        document.removeEventListener('focusout', handleFocus, eventOptions);
      };
    },
    [enabled, window, document],
  );

  useEffect(
    function handleVirtualKeyboardOpened() {
      if (!focusedEl || !window) {
        return;
      }

      const handleResize = debounce(() => {
        /* istanbul ignore if: нереалистичный кейс, проверяем в угоду TypeScript */
        if (prevVisualViewportRef.current === null) {
          return;
        }

        const nextVisualViewport = getVisualViewport(window);

        const { offsetTop: prevOffsetTop, height: prevHeight } = prevVisualViewportRef.current;
        const { offsetTop: nextOffsetTop, height: nextHeight } = nextVisualViewport;
        if (prevOffsetTop !== nextOffsetTop || prevHeight !== nextHeight) {
          setKeyboardOpened(true);
          // Не сохраняем временную прокрутку, пока ожидается её отмена.
          prevVisualViewportRef.current = {
            ...nextVisualViewport,
            scrollY: scrollCorrectionPendingRef.current
              ? prevVisualViewportRef.current.scrollY
              : window.scrollY,
            focusedBottom: scrollCorrectionPendingRef.current
              ? prevVisualViewportRef.current.focusedBottom
              : focusedEl.getBoundingClientRect().bottom,
          };
        }
      }, 100);

      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', handleResize);
      } else {
        window.addEventListener('resize', handleResize);
      }

      return function dispose() {
        handleResize.cancel();
        if (window.visualViewport) {
          window.visualViewport.removeEventListener('resize', handleResize);
        } else {
          window.removeEventListener('resize', handleResize);
        }
      };
    },
    [focusedEl, window],
  );

  useEffect(
    function preventWindowScrollIfKeyboardOpened() {
      if (!keyboardOpened || !window) {
        return;
      }

      const activeElement = window.document.activeElement;
      if (prevVisualViewportRef.current && isHTMLContentEditableElement(activeElement)) {
        // Открытие клавиатуры может изменить отступы модального окна после resize.
        prevVisualViewportRef.current.focusedBottom = activeElement.getBoundingClientRect().bottom;
      }

      let lastAttempt: {
        scrollX: number;
        scrollY: number;
        targetY: number;
        scrollHeight: number;
        viewportHeight: number;
      } | null = null;

      const prevent = throttle(() => {
        scrollCorrectionPendingRef.current = false;
        const snapshot = prevVisualViewportRef.current;
        if (!snapshot || (window.scrollX === 0 && window.scrollY === snapshot.scrollY)) {
          lastAttempt = null;
          return;
        }

        const attempt = {
          scrollX: window.scrollX,
          scrollY: window.scrollY,
          targetY: snapshot.scrollY,
          scrollHeight: (window.document.scrollingElement ?? window.document.documentElement)
            .scrollHeight,
          viewportHeight: window.visualViewport?.height ?? window.innerHeight,
        };

        // Недостижимая позиция может вызывать scroll после каждого scrollTo в iOS.
        if (
          lastAttempt &&
          lastAttempt.scrollX === attempt.scrollX &&
          lastAttempt.scrollY === attempt.scrollY &&
          lastAttempt.targetY === attempt.targetY &&
          lastAttempt.scrollHeight === attempt.scrollHeight &&
          lastAttempt.viewportHeight === attempt.viewportHeight
        ) {
          return;
        }
        lastAttempt = attempt;
        window.scrollTo(0, snapshot.scrollY);
      }, 100);

      let nativeScroll: {
        height: number;
        nextHeight: number;
        offsetTop: number;
        scrollY: number;
        bottom: number;
        lastY: number;
        canContinue: boolean;
      } | null = null;
      let lastUserInputHeight: number | undefined;
      let previousHeight = window.visualViewport
        ? Math.round(window.visualViewport.height)
        : undefined;

      const handleViewportResize = () => {
        const height = window.visualViewport ? Math.round(window.visualViewport.height) : undefined;
        if (height !== previousHeight) {
          // Возврат к прежней клавиатуре может происходить без события scroll.
          if (
            nativeScroll &&
            previousHeight !== undefined &&
            height !== undefined &&
            previousHeight > nativeScroll.nextHeight &&
            height < previousHeight
          ) {
            nativeScroll = null;
          }
          if (height !== lastUserInputHeight) {
            lastUserInputHeight = undefined;
          }
          previousHeight = height;
        }
      };

      const handleScroll = () => {
        const snapshot = prevVisualViewportRef.current;
        const viewport = window.visualViewport;
        const active = window.document.activeElement;

        const height = viewport ? Math.round(viewport.height) : undefined;
        const mayRevealField =
          snapshot &&
          height !== undefined &&
          height < snapshot.height &&
          window.scrollY > snapshot.scrollY;
        const bottom =
          (nativeScroll || mayRevealField) && isHTMLContentEditableElement(active)
            ? active.getBoundingClientRect().bottom
            : null;

        // Сохраняем системную прокрутку, только если поле действительно движется вместе с документом
        // и без неё оно оказалось бы ниже видимой области.
        const revealsField =
          snapshot &&
          viewport &&
          height !== undefined &&
          bottom !== null &&
          mayRevealField &&
          snapshot.focusedBottom > height &&
          Math.abs(window.scrollY - snapshot.scrollY - (viewport.offsetTop - snapshot.offsetTop)) <=
            1 &&
          Math.abs(snapshot.focusedBottom - bottom - (window.scrollY - snapshot.scrollY)) <= 1 &&
          window.scrollY - snapshot.scrollY <= snapshot.focusedBottom - height + 1;

        if (!nativeScroll && revealsField && height !== lastUserInputHeight) {
          nativeScroll = {
            height: snapshot.height,
            nextHeight: height,
            offsetTop: snapshot.offsetTop,
            scrollY: snapshot.scrollY,
            bottom: snapshot.focusedBottom,
            lastY: snapshot.scrollY,
            canContinue: true,
          };
        }

        const returnY =
          nativeScroll && height !== undefined && height > nativeScroll.nextHeight
            ? Math.min(
                nativeScroll.scrollY,
                Math.max(
                  0,
                  (window.document.scrollingElement ?? window.document.documentElement)
                    .scrollHeight - window.innerHeight,
                ),
              )
            : null;
        const continuingNativeScroll =
          nativeScroll &&
          viewport &&
          height !== undefined &&
          bottom !== null &&
          window.scrollX === 0 &&
          Math.abs(
            window.scrollY - nativeScroll.scrollY - (viewport.offsetTop - nativeScroll.offsetTop),
          ) <= 1 &&
          ((height === nativeScroll.nextHeight &&
            nativeScroll.canContinue &&
            window.scrollY >= nativeScroll.lastY &&
            window.scrollY - nativeScroll.scrollY <= nativeScroll.bottom - height + 1 &&
            Math.abs(nativeScroll.bottom - bottom - (window.scrollY - nativeScroll.scrollY)) <=
              1) ||
            (height > nativeScroll.nextHeight &&
              window.scrollY <= nativeScroll.lastY &&
              returnY !== null &&
              window.scrollY >= returnY));

        if (continuingNativeScroll && nativeScroll && bottom !== null) {
          nativeScroll.lastY = window.scrollY;
          if (height !== undefined && height >= nativeScroll.height && window.scrollY === returnY) {
            nativeScroll = null;
          }
          prevVisualViewportRef.current = {
            ...getVisualViewport(window),
            scrollY: window.scrollY,
            focusedBottom: bottom,
          };
          scrollCorrectionPendingRef.current = false;
          prevent.cancel();
          lastAttempt = null;
          return;
        }

        if (nativeScroll && height === nativeScroll.nextHeight) {
          nativeScroll.canContinue = false;
        } else {
          nativeScroll = null;
        }
        scrollCorrectionPendingRef.current = true;
        prevent();
      };

      const handleUserInput = () => {
        lastUserInputHeight = window.visualViewport
          ? Math.round(window.visualViewport.height)
          : undefined;
        if (nativeScroll) {
          nativeScroll.canContinue = false;
        }
      };

      window.addEventListener('scroll', handleScroll, { passive: true });
      window.visualViewport?.addEventListener('resize', handleViewportResize);
      window.addEventListener('touchstart', handleUserInput, { passive: true, capture: true });
      window.addEventListener('wheel', handleUserInput, { passive: true, capture: true });
      window.addEventListener('pointerdown', handleUserInput, { passive: true, capture: true });

      return function dispose() {
        prevent.cancel();
        scrollCorrectionPendingRef.current = false;
        window.removeEventListener('scroll', handleScroll);
        window.visualViewport?.removeEventListener('resize', handleViewportResize);
        window.removeEventListener('touchstart', handleUserInput, true);
        window.removeEventListener('wheel', handleUserInput, true);
        window.removeEventListener('pointerdown', handleUserInput, true);
      };
    },
    [keyboardOpened, window],
  );

  return { opened: keyboardOpened };
}
