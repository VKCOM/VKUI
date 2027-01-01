import { fireEvent, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useInfiniteList } from './useInfiniteList';

const sections = [{ id: '12' }, { id: '24' }];

const mockDimensions = (element: HTMLElement) => {
  vi.spyOn(element, 'clientHeight', 'get').mockReturnValue(200);
  vi.spyOn(element, 'scrollHeight', 'get').mockReturnValue(500);
};

afterEach(() => {
  vi.restoreAllMocks();
  document.documentElement.scrollTop = 0;
});

describe('useInfiniteList', () => {
  it('renders the requested initial sections and keeps that count after filtering', () => {
    const items = [...sections, { id: '28' }];
    const { result, rerender } = renderHook(
      ({ items }) => useInfiniteList(items, {}, { current: null }, undefined, 2),
      { initialProps: { items } },
    );

    expect(result.current.remappedSections).toEqual(sections);
    expect(result.current.hasMoreSections).toBe(true);

    rerender({ items: items.slice(1) });
    expect(result.current.remappedSections).toEqual(items.slice(1));
    expect(result.current.hasMoreSections).toBe(false);

    rerender({ items: [sections[0]] });
    expect(result.current.remappedSections).toEqual([sections[0]]);

    rerender({ items: [] });
    expect(result.current.remappedSections).toEqual([]);
  });

  it('loads more sections when the page reaches the bottom', () => {
    mockDimensions(document.documentElement);
    const { result } = renderHook(() => useInfiniteList(sections, {}, { current: null }));

    expect(result.current.remappedSections).toEqual([sections[0]]);
    expect(result.current.hasMoreSections).toBe(true);

    document.documentElement.scrollTop = 300;
    fireEvent.scroll(window);

    expect(result.current.hasMoreSections).toBe(false);
    expect(result.current.remappedSections).toEqual(sections);
  });

  it('keeps mounted sections and scroll when translation expands the same query', () => {
    const container = document.createElement('div');
    const scrollContainerRef = { current: container };
    mockDimensions(container);
    const { result, rerender } = renderHook(
      ({ items, query }) =>
        useInfiniteList(items, {}, { current: null }, scrollContainerRef, 1, query),
      { initialProps: { items: sections, query: 'стрелка' } },
    );
    container.scrollTop = 300;
    fireEvent.scroll(container);

    const expanded = [{ id: '8' }, ...sections, { id: '28' }];
    rerender({ items: expanded, query: 'стрелка' });
    expect(container.scrollTop).toBe(300);
    expect(result.current.remappedSections).toEqual(expanded.slice(0, 3));
    expect(result.current.hasMoreSections).toBe(true);

    rerender({ items: sections, query: 'сердце' });
    expect(container.scrollTop).toBe(0);
    expect(result.current.remappedSections).toEqual([sections[0]]);
  });

  it('uses the local scroll container and resets it when sections change', () => {
    const container = document.createElement('div');
    const scrollContainerRef = { current: container };
    mockDimensions(container);
    const { result, rerender } = renderHook(
      ({ items }) => useInfiniteList(items, {}, { current: null }, scrollContainerRef),
      { initialProps: { items: sections } },
    );

    container.scrollTop = 300;
    fireEvent.scroll(window);
    expect(result.current.hasMoreSections).toBe(true);

    fireEvent.scroll(container);
    expect(result.current.hasMoreSections).toBe(false);

    rerender({ items: [sections[1]] });
    expect(container.scrollTop).toBe(0);
    expect(result.current.remappedSections).toEqual([sections[1]]);

    rerender({ items: [] });
    expect(result.current.remappedSections).toEqual([]);
    expect(result.current.hasMoreSections).toBe(false);
  });
});
