import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { getAvatarUrl } from '../../testing/mock';
import { baselineComponent } from '../../testing/utils';
import { UsersStack, type UsersStackProps } from './UsersStack';

describe('UsersStack', () => {
  baselineComponent(UsersStack);

  it.each([
    { count: undefined, expected: '+1' },
    { count: 0, expected: '' },
    { count: 99, expected: '+99' },
    { count: 100, expected: '' },
  ])('renders "$expected" for count=$count', ({ count, expected }) => {
    const { container } = render(
      <UsersStack count={count} photos={['first.png', 'second.png']} visibleCount={1} />,
    );

    expect(container.textContent).toBe(expected);
    expect(container.querySelectorAll('image')).toHaveLength(1);
  });

  it('should render wrapper', () => {
    const avatarsUrls = [
      getAvatarUrl('user_mm'),
      getAvatarUrl('user_ilyagrshn'),
      getAvatarUrl('user_lihachyov'),
    ];

    const photos: UsersStackProps['photos'] = avatarsUrls.map((src, index) => ({
      src,
      renderWrapper: ({ children }) => <div data-testid={`wrapper-${index}`}>{children}</div>,
    }));

    const result = render(
      <UsersStack photos={photos}>
        <span data-testid="text-content">Текстовое описание</span>
      </UsersStack>,
    );

    expect(result.getByTestId('text-content')).toBeInTheDocument();
    avatarsUrls.forEach((url, index) => {
      const wrapper = result.getByTestId(`wrapper-${index}`);
      expect(wrapper).toBeInTheDocument();
      const image = wrapper.querySelector('image')!;
      expect(image.getAttribute('href')).toBe(url);
    });
  });
});
