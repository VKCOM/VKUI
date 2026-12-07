import type * as React from 'react';
import { act } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { noop } from '@vkontakte/vkjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { REDUCE_MOTION_MEDIA_QUERY } from '../../lib/animation';
import {
  baselineComponent,
  fakeTimersForScope,
  matchMediaMock,
  setNodeEnv,
  userEvent,
  withFakeTimers,
} from '../../testing/utils';
import type { AlignType } from '../../types';
import { revertRtlValue } from '../CarouselBase/helpers';
import type { BaseGalleryProps } from '../CarouselBase/types';
import { DirectionProvider } from '../DirectionProvider/DirectionProvider';
import { Gallery } from './Gallery';

const simulateDrag = (element: HTMLDivElement, points: number[]) => {
  fireEvent.mouseDown(element, {
    clientX: points[0],
  });
  points.slice(1).forEach((point) => {
    fireEvent.mouseMove(element, {
      clientX: point,
    });
  });
  fireEvent.mouseUp(element);
};

const Slide = ({
  children,
  width = 200,
  getRef,
}: {
  children: React.ReactNode;
  width?: number | undefined;
  getRef: React.Ref<HTMLDivElement>;
}) => (
  <div style={{ fontSize: '72px', width }} ref={getRef}>
    {children}
  </div>
);

const checkActiveSlide = (slideIndex: number) => {
  expect(screen.queryByTestId(`bullet-${slideIndex}-active`)).toBeTruthy();
};

const checkTransformX = (value: string, expectedX: number) => {
  const match = value.match(/\((-?\d+(px)?)[,)]/);
  expect(match?.[1] && parseInt(match[1])).toEqual(expectedX);
};

const getArrows = (): HTMLElement[] => {
  return [screen.queryByTestId('prev-arrow'), screen.queryByTestId('next-arrow')].filter(
    Boolean,
  ) as HTMLElement[];
};

const setup = ({
  defaultSlideIndex,
  slideWidth,
  looped,
  resizeSource = 'window',
  containerWidth: defaultContainerWidth,
  isCustomSlideWidth = false,
  viewPortWidth: defaultViewPortWidth,
  align,
  onChange,
  onNext,
  onPrev,
  onDragStart,
  onDragEnd,
  numberOfSlides = 5,
  isRtl = false,
  showArrows = true,
  animationDuration,
}: {
  defaultSlideIndex: number;
  looped: boolean;
  slideWidth: number | number[];
  isCustomSlideWidth?: boolean | undefined;
  containerWidth: number;
  viewPortWidth: number;
  numberOfSlides?: number | undefined;
  resizeSource?: BaseGalleryProps['resizeSource'] | undefined;
  align?: AlignType | undefined;
  onChange?: VoidFunction | undefined;
  onNext?: VoidFunction | undefined;
  onPrev?: VoidFunction | undefined;
  onDragStart?: VoidFunction | undefined;
  onDragEnd?: VoidFunction | undefined;
  isRtl?: boolean | undefined;
  showArrows?: BaseGalleryProps['showArrows'] | undefined;
  animationDuration?: BaseGalleryProps['animationDuration'] | undefined;
}) => {
  let slideDataByIndexMap: Record<number, any> = {};
  let layer: HTMLDivElement;
  let viewPort: HTMLDivElement;
  let containerWidth = defaultContainerWidth;
  let viewPortWidth = defaultViewPortWidth;
  const slideWidths =
    typeof slideWidth === 'number'
      ? Array.from({ length: numberOfSlides }, () => slideWidth)
      : slideWidth;

  const mockContainerData = (element: HTMLDivElement) => {
    if (!element) {
      return;
    }
    vi.spyOn(element, 'offsetWidth', 'get').mockImplementation(() => containerWidth);
  };

  const mockLayerData = (element: HTMLDivElement) => {
    if (!element) {
      return;
    }
    layer = element;

    vi.spyOn(element, 'offsetWidth', 'get').mockReturnValue(viewPortWidth);
  };

  const mockViewportData = (element: HTMLDivElement) => {
    if (!element) {
      return;
    }
    vi.spyOn(element, 'offsetWidth', 'get').mockReturnValue(viewPortWidth);
    viewPort = element;

    mockLayerData(element.firstElementChild as HTMLDivElement);
  };

  const mockSlideData = (element: HTMLElement, index: number) => {
    if (!element) {
      return;
    }
    const width = slideWidths[index];
    const offset = slideWidths.slice(0, index).reduce((sum, width) => sum + width, 0);
    vi.spyOn(element.parentElement!, 'offsetWidth', 'get').mockReturnValue(Math.round(width));
    vi.spyOn(element.parentElement!, 'offsetLeft', 'get').mockImplementation(() =>
      Math.round(isRtl ? viewPortWidth - offset - width : offset),
    );

    const slide = element.parentElement!;

    slideDataByIndexMap[index] = {
      get transform() {
        return slide.style.transform;
      },
    };
  };

  const Fixture = ({ slideIndex }: { slideIndex: number }) => (
    <DirectionProvider value={isRtl ? 'rtl' : 'ltr'}>
      <Gallery
        looped={looped}
        showArrows={showArrows}
        animationDuration={animationDuration}
        align={align}
        slideIndex={slideIndex}
        onChange={onChange}
        onNextClick={onNext}
        onPrevClick={onPrev}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        bullets="light"
        resizeSource={resizeSource}
        slideWidth={isCustomSlideWidth ? 'custom' : undefined}
        getRootRef={mockContainerData}
        getRef={mockViewportData}
        slideTestId={(index) => `slide-${index + 1}`}
        bulletTestId={(index, active) => (active ? `bullet-${index}-active` : `bullet-${index}`)}
        prevArrowTestId="prev-arrow"
        nextArrowTestId="next-arrow"
        arrowPrevLabel="prev-label"
        arrowNextLabel="next-label"
      >
        {slideWidths.map((width, index) => (
          <Slide key={index} width={width} getRef={(e: HTMLDivElement) => mockSlideData(e, index)}>
            {index + 1}
          </Slide>
        ))}
      </Gallery>
    </DirectionProvider>
  );

  const component = render(<Fixture slideIndex={defaultSlideIndex} />);

  const rerender = ({ slideIndex }: { slideIndex: number }) => {
    component.rerender(<Fixture slideIndex={slideIndex} />);
  };

  return {
    component,
    rerender,
    get layerTransform() {
      return layer.style.transform;
    },
    get viewPort() {
      return viewPort;
    },
    getSlideMockData(index: number) {
      return slideDataByIndexMap[index];
    },
    set containerWidth(newWidth: number) {
      containerWidth = newWidth;
    },
    set viewPortWidth(newWidth: number) {
      viewPortWidth = newWidth;
    },
  };
};

describe('Gallery', () => {
  beforeEach(() => matchMediaMock());
  baselineComponent(Gallery);

  describe('reduced motion', () => {
    fakeTimersForScope(false);

    it.each([false, true])('changes slides immediately (looped: %s)', (looped) => {
      matchMediaMock(REDUCE_MOTION_MEDIA_QUERY);
      const gallery = setup({
        defaultSlideIndex: 0,
        looped,
        slideWidth: 200,
        containerWidth: 200,
        viewPortWidth: 200,
      });

      gallery.rerender({ slideIndex: 1 });

      checkTransformX(gallery.layerTransform, -200);
    });

    it('finishes a running loop and discards queued frames when reduced motion is enabled', async () => {
      matchMediaMock();
      const gallery = setup({
        defaultSlideIndex: 4,
        looped: true,
        slideWidth: 200,
        containerWidth: 200,
        viewPortWidth: 200,
      });
      await act(() => vi.advanceTimersToNextFrame());

      gallery.rerender({ slideIndex: 0 });
      await act(() => vi.advanceTimersToNextFrame());
      gallery.rerender({ slideIndex: 1 });
      expect(gallery.layerTransform).not.toBe('translate3d(-200px, 0, 0)');

      const media = vi
        .mocked(window.matchMedia)
        .mock.results.find(({ value }) => value.media === REDUCE_MOTION_MEDIA_QUERY)!.value;
      await act(() => media.addEventListener.mock.calls[0][1]({ matches: true }));

      checkTransformX(gallery.layerTransform, -200);
      await act(() => vi.runAllTimers());
      checkTransformX(gallery.layerTransform, -200);
    });
  });

  describe('handles slide count', () => {
    fakeTimersForScope(false);
    it('prevents slideIndex outside slide count', () => {
      let index;
      render(
        <Gallery onChange={(v) => (index = v)} slideIndex={9}>
          <div />
          <div />
        </Gallery>,
      );
      expect(index).toBe(1);
      render(
        <Gallery onChange={(v) => (index = v)} slideIndex={-9}>
          <div />
          <div />
        </Gallery>,
      );
      expect(index).toBe(0);
    });
    it('handles dynamic slide count', async () => {
      let index;
      const setIndex = (v: number) => (index = v);
      const { rerender } = render(
        <Gallery onChange={setIndex} slideIndex={1}>
          <div />
          <div />
        </Gallery>,
      );
      await act(async () => {
        vi.runOnlyPendingTimers();
      });
      rerender(
        <Gallery onChange={setIndex} slideIndex={1}>
          <div />
        </Gallery>,
      );
      await act(async () => {
        vi.runOnlyPendingTimers();
      });
      expect(index).toBe(0);
    });
    it('keeps slideIndex when 0 slides', () => {
      const setIndex = vi.fn();
      render(<Gallery onChange={setIndex} slideIndex={10} />);
      expect(setIndex).not.toHaveBeenCalled();
    });

    it('check auto play in controlled component', () => {
      let index;
      const setIndex = (v: number) => (index = v);
      render(
        <Gallery onChange={setIndex} slideIndex={0} timeout={100}>
          <div />
          <div />
        </Gallery>,
      );
      vi.runAllTimers();
      expect(index).toBe(1);
    });

    it('check auto play in uncontrolled component', async () => {
      let index;
      const setIndex = (v: number) => (index = v);
      render(
        <Gallery onChange={setIndex} timeout={100}>
          <div />
          <div />
        </Gallery>,
      );
      await act(vi.runAllTimers);
      expect(index).toBe(1);
    });
  });

  describe('check a11y', () => {
    it('check slide labels', () => {
      const onChange = vi.fn();
      const slideLabel = (index: number, count: number) => `Слайд ${index + 1} из ${count}`;

      render(
        <Gallery
          onChange={onChange}
          slideIndex={0}
          slideLabel={slideLabel}
          slideRoleDescription="Кастомный слайд"
        >
          <div />
          <div />
        </Gallery>,
      );
      const slides = screen.getAllByRole('group');
      expect(slides).toHaveLength(2);
      slides.forEach((slide, index) => {
        expect(slide).toHaveAttribute('aria-roledescription', 'Кастомный слайд');
        expect(slide).toHaveAttribute('aria-label', slideLabel(index, 2));
        expect(slide).toHaveAttribute('tabindex', '0');
      });
    });
  });

  it('check that scroll reset when using screen reader VoiceOver', () => {
    const onChange = vi.fn();

    let scrollLeft = 0;

    render(
      <Gallery
        onChange={onChange}
        slideIndex={0}
        data-testid="gallery"
        getRootRef={(element) => {
          if (!element) {
            return;
          }
          vi.spyOn(element, 'scrollLeft', 'get').mockImplementation(() => scrollLeft);
          vi.spyOn(element, 'scrollLeft', 'set').mockImplementation((newValue) => {
            scrollLeft = newValue;
          });
        }}
      >
        <div />
        <div />
      </Gallery>,
    );

    const root = screen.getByTestId('gallery');
    root.scrollLeft = 100;

    fireEvent.scroll(root);
    expect(root.scrollLeft).toBe(0);
  });

  describe.each([true, false])('check correct working gallery with lopped %s', (looped) => {
    fakeTimersForScope(false);
    it('check rendering one slide correct', () => {
      const mockedData = setup({
        looped,
        numberOfSlides: 1,
        defaultSlideIndex: 0,
        slideWidth: 180,
        align: 'center',
        containerWidth: 200,
        viewPortWidth: 180,
      });
      vi.runAllTimers();

      expect(mockedData.layerTransform).toBe('translate3d(10px, 0, 0)');
      expect(mockedData.getSlideMockData(0).transform).toBeFalsy();
    });

    it('check correct navigation by arrows clicks', () => {
      const onNext = vi.fn();
      const onPrev = vi.fn();
      const onChange = vi.fn();

      const mockedData = setup({
        looped,
        defaultSlideIndex: 1,
        slideWidth: 200,
        containerWidth: 200,
        viewPortWidth: 200,
        onPrev,
        onNext,
        onChange,
      });
      const { rerender } = mockedData;

      vi.runAllTimers();

      checkActiveSlide(1);

      const [leftArrow, rightArrow] = getArrows();
      fireEvent.click(rightArrow);

      expect(screen.getByText('prev-label')).toBeInTheDocument();
      expect(screen.getByText('next-label')).toBeInTheDocument();

      expect(onNext).toHaveBeenCalledTimes(1);
      expect(onChange.mock.calls).toEqual([[2]]);

      rerender({ slideIndex: 2 });

      vi.runAllTimers();
      checkActiveSlide(2);
      checkTransformX(mockedData.layerTransform, -400);

      fireEvent.click(leftArrow);

      expect(onPrev).toHaveBeenCalledTimes(1);
      expect(onChange.mock.calls).toEqual([[2], [1]]);

      rerender({ slideIndex: 1 });

      vi.runAllTimers();
      checkActiveSlide(1);
      checkTransformX(mockedData.layerTransform, -200);
    });

    it('should change activeSlide by focus', async () => {
      const onChange = vi.fn();

      const { rerender } = setup({
        looped,
        defaultSlideIndex: 0,
        slideWidth: 200,
        containerWidth: 200,
        viewPortWidth: 200,
        onChange,
      });

      act(() => {
        screen.getByTestId('slide-1').focus();
      });

      await userEvent.tab();
      expect(document.activeElement).toBe(screen.getByTestId('slide-2'));
      expect(onChange).toHaveBeenLastCalledWith(1);
      rerender({ slideIndex: 1 });

      await userEvent.tab();
      expect(document.activeElement).toBe(screen.getByTestId('slide-3'));
      expect(onChange).toHaveBeenLastCalledWith(2);
      rerender({ slideIndex: 2 });

      await userEvent.tab({ shift: true });
      expect(document.activeElement).toBe(screen.getByTestId('slide-2'));
      expect(onChange).toHaveBeenLastCalledWith(1);
    });

    it('should not change slide when slide too small', () => {
      const onChange = vi.fn();
      const onDragStart = vi.fn();
      const onDragEnd = vi.fn();

      const mockedData = setup({
        looped,
        defaultSlideIndex: 0,
        slideWidth: 180,
        containerWidth: 200,
        viewPortWidth: 180,
        onDragStart,
        onDragEnd,
        onChange,
      });
      vi.runAllTimers();

      checkActiveSlide(0);

      simulateDrag(mockedData.viewPort, [2, 0]);
      vi.runAllTimers();

      expect(onDragStart).toHaveBeenCalledTimes(1);
      expect(onDragEnd).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledTimes(0);

      checkTransformX(mockedData.layerTransform, 0);
      if (looped) {
        expect(mockedData.getSlideMockData(0).transform).toBe('translate3d(0px, 0, 0)');
      } else {
        expect(mockedData.getSlideMockData(0).transform).toBeFalsy();
      }
    });

    it('should resize when container resizes', () => {
      const onChange = vi.fn();

      const mockedData = setup({
        looped,
        defaultSlideIndex: 0,
        slideWidth: 180,
        containerWidth: 200,
        viewPortWidth: 180,
        align: 'center',
        onChange,
      });
      vi.runAllTimers();

      if (looped) {
        expect(mockedData.layerTransform).toBe('translate3d(10px, 0, 0)');
        expect(mockedData.getSlideMockData(0).transform).toBe('translate3d(0px, 0, 0)');
      }

      mockedData.containerWidth = 250;

      fireEvent.resize(window);
      vi.runAllTimers();

      if (looped) {
        expect(mockedData.layerTransform).toBe('translate3d(35px, 0, 0)');
        expect(mockedData.getSlideMockData(0).transform).toBe('translate3d(0px, 0, 0)');
      }
    });
  });

  describe('check not looped gallery navigation working', () => {
    it(
      'check correct navigation by dragging',
      withFakeTimers(() => {
        const onChange = vi.fn();
        const onDragStart = vi.fn();
        const onDragEnd = vi.fn();

        const mockedData = setup({
          looped: false,
          defaultSlideIndex: 0,
          slideWidth: 180,
          containerWidth: 200,
          viewPortWidth: 180,
          align: 'center',
          isCustomSlideWidth: true,
          onDragStart,
          onDragEnd,
          onChange,
        });
        vi.runAllTimers();
        const { rerender } = mockedData;

        checkActiveSlide(0);

        simulateDrag(mockedData.viewPort, [150, 0]);
        vi.runAllTimers();

        expect(onDragStart).toHaveBeenCalledTimes(1);
        expect(onDragEnd).toHaveBeenCalledTimes(1);
        expect(onChange).toHaveBeenCalledExactlyOnceWith(1);
        rerender({ slideIndex: 1 });
        vi.runAllTimers();

        checkTransformX(mockedData.layerTransform, -170);
        checkActiveSlide(1);

        simulateDrag(mockedData.viewPort, [0, 150]);
        vi.runAllTimers();

        expect(onDragStart).toHaveBeenCalledTimes(2);
        expect(onDragEnd).toHaveBeenCalledTimes(2);
        expect(onChange.mock.calls).toEqual([[1], [0]]);
        rerender({ slideIndex: 0 });
        vi.runAllTimers();

        checkTransformX(mockedData.layerTransform, 10);
        checkActiveSlide(0);
      }),
    );

    it('check correct navigation by dragging with align right', () => {
      const onChange = vi.fn();
      const onDragStart = vi.fn();
      const onDragEnd = vi.fn();

      const mockedData = setup({
        looped: false,
        defaultSlideIndex: 0,
        slideWidth: 180,
        containerWidth: 200,
        viewPortWidth: 180,
        align: 'right',
        isCustomSlideWidth: true,
        onDragStart,
        onDragEnd,
        onChange,
      });

      checkActiveSlide(0);

      simulateDrag(mockedData.viewPort, [150, 0]);

      expect(onDragStart).toHaveBeenCalledTimes(1);
      expect(onDragEnd).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledExactlyOnceWith(1);
    });

    it('check not change slide with too small gesture slide', () => {
      const onChange = vi.fn();
      const onDragStart = vi.fn();
      const onDragEnd = vi.fn();

      const mockedData = setup({
        looped: false,
        defaultSlideIndex: 0,
        slideWidth: 180,
        containerWidth: 200,
        viewPortWidth: 180,
        onDragStart,
        onDragEnd,
        onChange,
      });

      checkActiveSlide(0);

      simulateDrag(mockedData.viewPort, [10, 0]);

      expect(onDragStart).toHaveBeenCalledTimes(1);
      expect(onDragEnd).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledExactlyOnceWith(1);
    });

    it('check max and min restrictions', () => {
      const onChange = vi.fn();
      const onDragStart = vi.fn();
      const onDragEnd = vi.fn();

      const mockedData = setup({
        looped: false,
        defaultSlideIndex: 4,
        slideWidth: 180,
        containerWidth: 200,
        viewPortWidth: 180,
        onDragStart,
        onDragEnd,
        onChange,
      });
      const { rerender } = mockedData;

      checkActiveSlide(4);

      simulateDrag(mockedData.viewPort, [200, 0]);

      expect(onDragStart).toHaveBeenCalledTimes(1);
      expect(onDragEnd).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledTimes(0);

      rerender({ slideIndex: 0 });

      simulateDrag(mockedData.viewPort, [0, 200]);
      expect(onDragStart).toHaveBeenCalledTimes(2);
      expect(onDragEnd).toHaveBeenCalledTimes(2);
      expect(onChange).toHaveBeenCalledTimes(0);
    });
  });

  describe('check looped gallery navigation working', () => {
    it(
      're-centers the active slide after resizing during snap-back',
      withFakeTimers(() => {
        const onChange = vi.fn();
        const gallery = setup({
          looped: true,
          defaultSlideIndex: 1,
          slideWidth: 200,
          containerWidth: 200,
          viewPortWidth: 200,
          align: 'center',
          onChange,
        });
        vi.runAllTimers();

        simulateDrag(gallery.viewPort, [100, 92]);
        vi.advanceTimersByTime(40);
        expect(onChange).not.toHaveBeenCalled();
        expect(gallery.layerTransform).not.toBe('translate3d(-200px, 0, 0)');

        gallery.containerWidth = 300;
        fireEvent.resize(window);
        act(() => {
          vi.runAllTimers();
        });

        checkTransformX(gallery.layerTransform, -150);
      }),
    );

    it.each([
      { initialIndex: 0, firstIndex: 1, secondIndex: 2, direction: -1, isRtl: false },
      { initialIndex: 4, firstIndex: 0, secondIndex: 1, direction: -1, isRtl: false },
      { initialIndex: 0, firstIndex: 4, secondIndex: 3, direction: 1, isRtl: false },
      { initialIndex: 4, firstIndex: 0, secondIndex: 1, direction: 1, isRtl: true },
    ])(
      'lets a second swipe take over during the transition from $initialIndex to $firstIndex (RTL: $isRtl)',
      withFakeTimers(({ initialIndex, firstIndex, secondIndex, direction, isRtl }) => {
        const onChange = vi.fn();
        const gallery = setup({
          looped: true,
          defaultSlideIndex: initialIndex,
          slideWidth: 200,
          containerWidth: 200,
          viewPortWidth: 200,
          animationDuration: 1000,
          onChange,
          isRtl,
        });
        const getLayerShift = () => Number(gallery.layerTransform.match(/\((-?\d+)px/)?.[1]);
        const normalizeShift = (shift: number) => ((shift % 1000) + 1000) % 1000;
        vi.runAllTimers();

        simulateDrag(gallery.viewPort, [100, 100 + direction * 80]);
        expect(onChange).toHaveBeenNthCalledWith(1, firstIndex);
        gallery.rerender({ slideIndex: firstIndex });
        vi.advanceTimersByTime(200);
        expect(normalizeShift(getLayerShift())).not.toBe(
          normalizeShift(revertRtlValue(-firstIndex * 200, isRtl)),
        );

        fireEvent.mouseDown(gallery.viewPort, { clientX: 100 });
        const beforeDrag = getLayerShift();
        fireEvent.mouseMove(gallery.viewPort, { clientX: 100 + direction * 30 });
        vi.advanceTimersByTime(32);
        const duringDrag = getLayerShift();
        expect(normalizeShift(duringDrag)).toBe(normalizeShift(beforeDrag + direction * 30));

        vi.advanceTimersByTime(300);
        expect(getLayerShift()).toBe(duringDrag);

        fireEvent.mouseUp(gallery.viewPort);
        expect(onChange).toHaveBeenNthCalledWith(2, secondIndex);
        gallery.rerender({ slideIndex: secondIndex });
        vi.runAllTimers();
        checkTransformX(gallery.layerTransform, revertRtlValue(-secondIndex * 200, isRtl));
      }),
    );

    it.each([false, true])(
      'keeps the end slides adjacent when a second swipe crosses the center-aligned loop seam (RTL: %s)',
      withFakeTimers((isRtl) => {
        const onChange = vi.fn();
        const gallery = setup({
          looped: true,
          defaultSlideIndex: 4,
          slideWidth: [120, 199.6, 199.6, 199.6, 160],
          isCustomSlideWidth: true,
          containerWidth: 200,
          viewPortWidth: 200,
          align: 'center',
          animationDuration: 1000,
          onChange,
          isRtl,
        });
        const inDirection = (shift: number) => revertRtlValue(shift, isRtl);
        // The last slide starts at 719px even though the rounded widths before it add up to 720px.
        const trackWidth = 879;
        const firstSlide = gallery.getSlideMockData(0);
        const lastSlide = gallery.getSlideMockData(4);
        vi.runAllTimers();

        simulateDrag(gallery.viewPort, [100, 100 + inDirection(-80)]);
        expect(onChange).toHaveBeenNthCalledWith(1, 0);
        gallery.rerender({ slideIndex: 0 });
        vi.advanceTimersByTime(200);
        checkTransformX(firstSlide.transform, inDirection(trackWidth));
        checkTransformX(lastSlide.transform, 0);

        fireEvent.mouseDown(gallery.viewPort, { clientX: 100 });
        fireEvent.mouseMove(gallery.viewPort, { clientX: 100 + inDirection(-85) });
        vi.advanceTimersByTime(32);
        checkTransformX(firstSlide.transform, 0);
        checkTransformX(lastSlide.transform, inDirection(-trackWidth));

        fireEvent.mouseUp(gallery.viewPort);
        expect(onChange).toHaveBeenNthCalledWith(2, 1);
        gallery.rerender({ slideIndex: 1 });
        vi.runAllTimers();
        checkTransformX(gallery.layerTransform, inDirection(-120));
      }),
    );

    it(
      'check correct reverse navigation by arrows clicks',
      withFakeTimers(() => {
        const onNext = vi.fn();
        const onPrev = vi.fn();
        const onChange = vi.fn();

        const mockedData = setup({
          looped: true,
          defaultSlideIndex: 0,
          slideWidth: 200,
          containerWidth: 200,
          viewPortWidth: 200,
          onPrev,
          onNext,
          onChange,
        });
        vi.runAllTimers();
        const { rerender } = mockedData;

        checkActiveSlide(0);

        const [leftArrow, rightArrow] = getArrows();
        fireEvent.click(leftArrow);
        vi.runAllTimers();

        expect(onPrev).toHaveBeenCalledTimes(1);
        expect(onChange.mock.calls).toEqual([[4]]);

        rerender({ slideIndex: 4 });
        vi.runAllTimers();
        checkActiveSlide(4);
        checkTransformX(mockedData.layerTransform, -800);

        fireEvent.click(rightArrow);
        vi.runAllTimers();

        expect(onNext).toHaveBeenCalledTimes(1);
        expect(onChange.mock.calls).toEqual([[4], [0]]);

        rerender({ slideIndex: 0 });
        vi.runAllTimers();
        checkActiveSlide(0);
        checkTransformX(mockedData.layerTransform, 0);
      }),
    );

    it(
      'check correct navigation by dragging',
      withFakeTimers(() => {
        const onChange = vi.fn();
        const onDragStart = vi.fn();
        const onDragEnd = vi.fn();

        const mockedData = setup({
          looped: true,
          defaultSlideIndex: 0,
          slideWidth: 180,
          containerWidth: 200,
          viewPortWidth: 180,
          align: 'center',
          onDragStart,
          onDragEnd,
          onChange,
        });
        vi.runAllTimers();
        const { rerender } = mockedData;

        checkActiveSlide(0);

        simulateDrag(mockedData.viewPort, [0, 150]);
        vi.runAllTimers();

        expect(onDragStart).toHaveBeenCalledTimes(1);
        expect(onDragEnd).toHaveBeenCalledTimes(1);
        expect(onChange).toHaveBeenCalledExactlyOnceWith(4);
        rerender({ slideIndex: 4 });
        vi.runAllTimers();

        checkTransformX(mockedData.layerTransform, -710);
        checkTransformX(mockedData.getSlideMockData(0).transform, 900);
        checkActiveSlide(4);

        simulateDrag(mockedData.viewPort, [150, 0]);
        vi.runAllTimers();

        expect(onDragStart).toHaveBeenCalledTimes(2);
        expect(onDragEnd).toHaveBeenCalledTimes(2);
        expect(onChange.mock.calls).toEqual([[4], [0]]);
        rerender({ slideIndex: 0 });
        vi.runAllTimers();

        checkTransformX(mockedData.layerTransform, 10);
        checkTransformX(mockedData.getSlideMockData(0).transform, 0);
        checkActiveSlide(0);
      }),
    );

    describe('DEV errors', () => {
      beforeEach(() => setNodeEnv('development'));
      afterEach(() => setNodeEnv('test'));

      it('check dev error when slides width incorrect', () => {
        const onChange = vi.fn();
        const warn = vi.spyOn(console, 'warn').mockImplementation(noop);

        setup({
          looped: true,
          defaultSlideIndex: 0,
          slideWidth: 40,
          containerWidth: 200,
          viewPortWidth: 200,
          onChange,
        });

        expect(warn).toHaveBeenCalledExactlyOnceWith(
          '%c[VKUI/Gallery] Ширины слайдов недостаточно для корректной работы свойства "looped". Пожалуйста, сделайте её больше.',
          undefined,
        );
        warn.mockRestore();
      });
    });
  });

  const mockResizeObserver = () => {
    const callbacks = new Set<ResizeObserverCallback>();

    class MockResizeObserver implements ResizeObserver {
      constructor(callback: ResizeObserverCallback) {
        callbacks.add(callback);
      }

      // eslint-disable-next-line @typescript-eslint/no-empty-function
      observe() {}
      // eslint-disable-next-line @typescript-eslint/no-empty-function
      unobserve() {}
      // eslint-disable-next-line @typescript-eslint/no-empty-function
      disconnect() {}
    }

    const originalResizeObserver = window.ResizeObserver;
    window.ResizeObserver = MockResizeObserver;

    return {
      triggerResize: () => {
        callbacks.forEach((callback) => {
          callback([], {} as unknown as ResizeObserver);
        });
      },
      restore: () => {
        window.ResizeObserver = originalResizeObserver;
      },
    };
  };

  it(
    'check recalculate slides positions when resize element with resizeSource="element"',
    withFakeTimers(() => {
      const { triggerResize, restore } = mockResizeObserver();
      const onChange = vi.fn();

      const mockedData = setup({
        looped: true,
        resizeSource: 'element',
        defaultSlideIndex: 0,
        slideWidth: 180,
        containerWidth: 200,
        viewPortWidth: 180,
        align: 'center',
        onChange,
      });
      vi.runAllTimers();

      expect(mockedData.layerTransform).toBe('translate3d(10px, 0, 0)');
      expect(mockedData.getSlideMockData(0).transform).toBe('translate3d(0px, 0, 0)');

      mockedData.containerWidth = 250;

      act(triggerResize);
      vi.runAllTimers();

      expect(mockedData.layerTransform).toBe('translate3d(35px, 0, 0)');
      expect(mockedData.getSlideMockData(0).transform).toBe('translate3d(0px, 0, 0)');
      restore();
    }),
  );

  it(
    'checks gallery arrows and navigation in center alignment',
    withFakeTimers(() => {
      const onChange = vi.fn();
      const onDragStart = vi.fn();
      const onDragEnd = vi.fn();

      // в контейнере недостаточно места для
      // двух слайдов с выравниванием по центру
      // поэтому мы показываем кнопки и позволяем drag
      const mockedData = setup({
        numberOfSlides: 2,
        defaultSlideIndex: 1,
        slideWidth: 180,
        containerWidth: 300,
        viewPortWidth: 300,
        align: 'center',
        looped: false,
        onDragStart,
        onDragEnd,
        onChange,
      });
      vi.runAllTimers();
      const { rerender } = mockedData;

      checkActiveSlide(1);
      expect(getArrows()).toHaveLength(1);

      simulateDrag(mockedData.viewPort, [150, 0]);
      vi.runAllTimers();

      expect(onDragStart).toHaveBeenCalledTimes(1);
      expect(onDragEnd).toHaveBeenCalledTimes(1);

      // это пограничное состояние при котором слайды ещё
      // не помещаются в контейнер,
      // при ширине контейнера 540 они уже будут влезать
      mockedData.containerWidth = 539;
      mockedData.viewPortWidth = 539;
      onDragStart.mockClear();
      onDragEnd.mockClear();

      rerender({ slideIndex: 1 });
      vi.runAllTimers();

      expect(getArrows()).toHaveLength(1);

      simulateDrag(mockedData.viewPort, [150, 0]);
      vi.runAllTimers();

      expect(onDragStart).toHaveBeenCalledTimes(1);
      expect(onDragEnd).toHaveBeenCalledTimes(1);

      // слайды полностью помещаются, поэтому мы отключаем drag и не показываем стрелочки
      mockedData.containerWidth = 540;
      mockedData.viewPortWidth = 540;
      onDragStart.mockClear();
      onDragEnd.mockClear();
      fireEvent.resize(window);

      rerender({ slideIndex: 1 });
      vi.runAllTimers();

      expect(getArrows()).toHaveLength(0);

      simulateDrag(mockedData.viewPort, [150, 0]);
      vi.runAllTimers();

      expect(onDragStart).not.toHaveBeenCalled();
      expect(onDragEnd).not.toHaveBeenCalled();
    }),
  );

  describe('check correct working with rtl direction', () => {
    it('check max and min restrictions', () => {
      const onChange = vi.fn();
      const onDragStart = vi.fn();
      const onDragEnd = vi.fn();

      const mockedData = setup({
        looped: false,
        isRtl: true,
        defaultSlideIndex: 4,
        slideWidth: 180,
        containerWidth: 200,
        viewPortWidth: 180,
        onDragStart,
        onDragEnd,
        onChange,
      });
      const { rerender } = mockedData;

      checkActiveSlide(4);

      simulateDrag(mockedData.viewPort, [0, 200]);

      expect(onDragStart).toHaveBeenCalledTimes(1);
      expect(onDragEnd).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledTimes(0);

      rerender({ slideIndex: 0 });

      simulateDrag(mockedData.viewPort, [200, 0]);
      expect(onDragStart).toHaveBeenCalledTimes(2);
      expect(onDragEnd).toHaveBeenCalledTimes(2);
      expect(onChange).toHaveBeenCalledTimes(0);
    });

    it(
      'check correct navigation by arrows clicks in RTL',
      withFakeTimers(() => {
        const onNext = vi.fn();
        const onPrev = vi.fn();
        const onChange = vi.fn();

        const mockedData = setup({
          looped: true,
          isRtl: true,
          defaultSlideIndex: 1,
          slideWidth: 200,
          containerWidth: 200,
          viewPortWidth: 200,
          onPrev,
          onNext,
          onChange,
        });
        vi.runAllTimers();
        const { rerender } = mockedData;

        checkActiveSlide(1);
        checkTransformX(mockedData.layerTransform, 200);

        const [prevArrow, nextArrow] = getArrows();
        fireEvent.click(nextArrow);
        vi.runAllTimers();

        expect(onNext).toHaveBeenCalledTimes(1);
        expect(onChange.mock.calls).toEqual([[2]]);

        rerender({ slideIndex: 2 });
        vi.runAllTimers();
        checkActiveSlide(2);
        checkTransformX(mockedData.layerTransform, 400);

        fireEvent.click(prevArrow);
        vi.runAllTimers();

        expect(onPrev).toHaveBeenCalledTimes(1);
        expect(onChange.mock.calls).toEqual([[2], [1]]);

        rerender({ slideIndex: 1 });
        vi.runAllTimers();
        checkActiveSlide(1);
        checkTransformX(mockedData.layerTransform, 200);
      }),
    );

    it(
      'check correct navigation by dragging',
      withFakeTimers(() => {
        const onChange = vi.fn();
        const onDragStart = vi.fn();
        const onDragEnd = vi.fn();

        const mockedData = setup({
          looped: true,
          isRtl: true,
          defaultSlideIndex: 0,
          slideWidth: 180,
          containerWidth: 200,
          viewPortWidth: 180,
          align: 'center',
          onDragStart,
          onDragEnd,
          onChange,
        });
        vi.runAllTimers();
        const { rerender } = mockedData;

        checkActiveSlide(0);

        simulateDrag(mockedData.viewPort, [150, 0]);
        vi.runAllTimers();

        expect(onDragStart).toHaveBeenCalledTimes(1);
        expect(onDragEnd).toHaveBeenCalledTimes(1);
        expect(onChange).toHaveBeenCalledExactlyOnceWith(4);
        rerender({ slideIndex: 4 });
        vi.runAllTimers();

        checkTransformX(mockedData.layerTransform, 710);
        checkTransformX(mockedData.getSlideMockData(0).transform, -900);
        checkActiveSlide(4);

        simulateDrag(mockedData.viewPort, [0, 150]);
        vi.runAllTimers();

        expect(onDragStart).toHaveBeenCalledTimes(2);
        expect(onDragEnd).toHaveBeenCalledTimes(2);
        expect(onChange.mock.calls).toEqual([[4], [0]]);
        rerender({ slideIndex: 0 });
        vi.runAllTimers();

        checkTransformX(mockedData.layerTransform, 890);
        checkTransformX(mockedData.getSlideMockData(0).transform, -900);
        checkActiveSlide(0);
      }),
    );
  });

  describe('showArrows="always"', () => {
    fakeTimersForScope(false);
    it(
      'renders both arrows even when slides are fully visible',
      withFakeTimers(() => {
        const mockedData = setup({
          numberOfSlides: 2,
          defaultSlideIndex: 0,
          slideWidth: 200,
          containerWidth: 540,
          viewPortWidth: 540,
          align: 'center',
          looped: false,
          showArrows: 'always',
        });
        vi.runAllTimers();

        // Слайды полностью помещаются в контейнер, но при `showArrows="always"`
        // обе стрелки должны отображаться.
        expect(getArrows()).toHaveLength(2);
        expect(screen.queryByTestId('prev-arrow')).toBeTruthy();
        expect(screen.queryByTestId('next-arrow')).toBeTruthy();

        mockedData.component.unmount();
      }),
    );
  });
});
