import type { KeyboardEvent } from 'react';
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { filterIcons } from '../../packages/vkui/website/icons-overview/filterIcons';
import { filterDirectories } from '../../packages/vkui-docs-theme/src/components/Sidebar/Menu/helpers';
import { useMenuNavigation } from '../../packages/vkui-docs-theme/src/components/Sidebar/Menu/hooks';
import { useSearchTranslation } from '../../packages/vkui-docs-theme/src/helpers/useSearchTranslation';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

describe('Поиск с переводом', () => {
  it('сохраняет выбранный компонент, когда перевод добавляет результаты выше него', () => {
    const items = ['Button', 'Link', 'Text'].map((name) => ({
      name,
      route: '/' + name,
    })) as Parameters<typeof filterDirectories>[0];
    const { result, rerender, unmount } = renderHook(useMenuNavigation, {
      initialProps: { search: 'текст', navigableItems: items.slice(1) },
    });
    const press = (key: string) =>
      act(() =>
        result.current.handleKeyDown({
          key,
          preventDefault: vi.fn(),
        } as unknown as KeyboardEvent<HTMLInputElement>),
      );
    press('ArrowDown');
    expect(result.current.selectedName).toBe('Text');
    rerender({ search: 'текст', navigableItems: items });
    press('Enter');
    expect(push).toHaveBeenCalledWith('/Text');
    unmount();
  });

  it('находит компоненты по ключевым словам и переводу без повторов', () => {
    const directories = [
      { title: 'Button', frontMatter: { keywords: ['кнопка'] } },
      { title: 'IconButton' },
      { title: 'Link', frontMatter: { keywords: ['кнопка'] } },
      { title: 'Avatar' },
    ] as Parameters<typeof filterDirectories>[0];
    expect(filterDirectories(directories, 'кнопка', 'button')).toEqual(directories.slice(0, 3));
    expect(filterDirectories(directories, 'игеещт')).toEqual(directories.slice(0, 2));
  });

  it('находит иконки по переводу и сохраняет совпадения по синонимам', () => {
    const config = [
      {
        size: '24',
        icons: [
          { name: 'Icon24Like', node: null },
          { name: 'Icon24Heart', node: null },
        ],
      },
    ] as Parameters<typeof filterIcons>[0];
    expect(filterIcons(config, 'сердце', 'heart')).toEqual(config);
    expect(filterIcons(config, 'сердцэ', 'heart')).toEqual(config);
  });
});

describe(useSearchTranslation, () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  async function flushTranslation() {
    await act(() => vi.advanceTimersByTimeAsync(200));
  }

  it('переводит только русские запросы и игнорирует устаревший ответ', async () => {
    vi.useFakeTimers();
    let resolveFirst: (text: string) => void;
    const first = new Promise<string>((resolve) => {
      resolveFirst = resolve;
    });
    const translate = vi.fn().mockReturnValueOnce(first).mockResolvedValue('Icon Button');
    const destroy = vi.fn();
    const create = vi.fn().mockResolvedValue({ translate, destroy });
    vi.stubGlobal('Translator', { availability: async () => 'available', create });
    const { result, rerender, unmount } = renderHook(useSearchTranslation, {
      initialProps: 'button',
    });
    await flushTranslation();
    expect(create).not.toHaveBeenCalled();

    rerender('кнопка');
    await flushTranslation();
    expect(create).toHaveBeenCalledWith({ sourceLanguage: 'ru', targetLanguage: 'en' });
    expect(translate).toHaveBeenCalledWith('кнопка');
    rerender('кнопка с иконкой');
    await flushTranslation();
    expect(result.current).toBe('iconbutton');
    await act(async () => resolveFirst('Button'));
    expect(result.current).toBe('iconbutton');
    expect(create).toHaveBeenCalledTimes(1);
    rerender('');
    expect(result.current).toBeUndefined();
    unmount();
    await flushTranslation();
    expect(destroy).toHaveBeenCalledTimes(1);
  });

  it('работает без Translator API и при недоступной языковой паре', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('Translator', undefined);
    const { result, rerender } = renderHook(useSearchTranslation, { initialProps: 'кнопка' });
    await flushTranslation();
    expect(result.current).toBeUndefined();
    const create = vi.fn();
    vi.stubGlobal('Translator', { availability: async () => 'unavailable', create });
    rerender('ссылка');
    await flushTranslation();
    expect(create).not.toHaveBeenCalled();
    expect(result.current).toBeUndefined();
  });

  it('повторяет попытку после ошибки загрузки модели', async () => {
    vi.useFakeTimers();
    const create = vi
      .fn()
      .mockRejectedValueOnce(new Error())
      .mockResolvedValue({
        translate: async () => 'Plane',
        destroy: vi.fn(),
      });
    vi.stubGlobal('navigator', { userActivation: { isActive: true } });
    vi.stubGlobal('Translator', { availability: async () => 'downloadable', create });
    const { result, rerender } = renderHook(useSearchTranslation, { initialProps: 'кнопка' });
    await flushTranslation();
    expect(result.current).toBeUndefined();
    rerender('самолёт');
    await flushTranslation();
    expect(result.current).toBe('plane');
  });
});
