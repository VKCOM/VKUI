import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  IconExampleForBadgeBasedOnImageBaseSize,
  IconExampleForFallbackBasedOnImageBaseSize,
} from '../../testing/icons';
import { baselineComponent } from '../../testing/utils';
import { Avatar, type AvatarProps } from './Avatar';
import { getInitialsFontSize } from './helpers';
import styles from './Avatar.module.css';
import avatarBadgeStyles from './AvatarBadge/AvatarBadge.module.css';
import avatarOverlayStyles from './AvatarOverlay/AvatarOverlay.module.css';

const TEST_LOCATORS = {
  ROOT: 'avatar',
  BADGE: 'avatar-badge',
};

const AvatarTest = (props: AvatarProps) => <Avatar {...props} data-testid={TEST_LOCATORS.ROOT} />;

const getAvatarRootEl = () => screen.getByTestId(TEST_LOCATORS.ROOT);

const getAvatarBadgeEl = () => screen.getByTestId(TEST_LOCATORS.BADGE);

const checkIconSize = (width: number, height: number) => {
  const icon = getAvatarBadgeEl().firstElementChild!;
  expect(icon.getAttribute('width')).toBe(String(width));
  expect(icon.getAttribute('height')).toBe(String(height));
};

describe(Avatar, () => {
  baselineComponent(Avatar);

  it('should use `initials` instead `fallbackIcon`', () => {
    const INITIALS = 'ПД';

    render(
      <AvatarTest
        initials={INITIALS}
        fallbackIcon={<IconExampleForFallbackBasedOnImageBaseSize />}
      />,
    );

    const elAvatar = getAvatarRootEl();

    expect(elAvatar).toHaveTextContent(INITIALS);
    expect(() =>
      within(elAvatar).getByTestId(IconExampleForFallbackBasedOnImageBaseSize.DATA_TEST_ID),
    ).toThrow();
  });

  it('should use `fallbackIcon` if `initials` is not provided', () => {
    render(<AvatarTest fallbackIcon={<IconExampleForFallbackBasedOnImageBaseSize />} />);

    const elAvatar = getAvatarRootEl();
    const fallbackIcon = within(elAvatar).getByTestId(
      IconExampleForFallbackBasedOnImageBaseSize.DATA_TEST_ID,
    );

    expect(elAvatar).toContainElement(fallbackIcon);
  });

  it('should render a story ring and preserve image slot props without duplicating the image', () => {
    const onLoad = vi.fn();
    const { rerender } = render(
      <AvatarTest
        src="avatar.png"
        alt="Пользователь"
        storyRing="red"
        slotProps={{ img: { className: 'custom-image', onLoad } }}
      />,
    );
    const image = screen.getByRole('img', { name: 'Пользователь' });
    expect(image).toHaveClass(styles.imageInset, 'custom-image');
    expect(getAvatarRootEl().querySelectorAll('img')).toHaveLength(1);
    expect(getAvatarRootEl().querySelector(`.${styles.storyRingRed}`)).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    fireEvent.load(image);
    expect(onLoad).toHaveBeenCalledOnce();

    rerender(<AvatarTest src="avatar.png" alt="Пользователь" />);
    expect(screen.getByRole('img')).not.toHaveClass(styles.imageInset);
    expect(getAvatarRootEl().querySelector(`.${styles.storyRing}`)).toBeNull();
  });

  it('should apply a custom story ring background only in custom mode', () => {
    const backgroundProperty = '--vkui_internal--Avatar_story_ring_custom_background';
    const gradient = 'linear-gradient(135deg, #2688eb, #9747ff)';
    const { rerender } = render(
      <AvatarTest storyRing="custom" storyRingCustomBackground={gradient} />,
    );
    const ring = getAvatarRootEl().querySelector<HTMLElement>(`.${styles.storyRing}`)!;

    expect(ring.style.getPropertyValue(backgroundProperty)).toBe(gradient);
    expect(getAvatarRootEl()).not.toHaveAttribute('storyRingCustomBackground');

    rerender(<AvatarTest storyRing="red" storyRingCustomBackground={gradient} />);
    expect(ring.style.getPropertyValue(backgroundProperty)).toBe('');

    rerender(<AvatarTest storyRing="custom" storyRingCustomBackground="#2688eb" />);
    expect(ring.style.getPropertyValue(backgroundProperty)).toBe('#2688eb');

    rerender(<AvatarTest storyRing="custom" />);
    expect(ring.style.getPropertyValue(backgroundProperty)).toBe('');
  });

  it('should keep initials as the fallback when an image with a story ring fails', () => {
    render(<AvatarTest src="avatar.png" alt="Пользователь" storyRing="blue" initials="ИБ" />);
    fireEvent.error(screen.getByRole('img'));
    expect(getAvatarRootEl()).toHaveTextContent('ИБ');
  });

  it('should allow overriding the calculated root styles', () => {
    render(<AvatarTest size={24} style={{ borderRadius: 0 }} className="custom-avatar" />);
    expect(getAvatarRootEl()).toHaveStyle({ borderRadius: '0' });
    expect(getAvatarRootEl()).toHaveClass('custom-avatar');
  });
});

describe(Avatar.Badge, () => {
  it('should add class name for shift position if size < 96', () => {
    render(
      <AvatarTest size={88}>
        <Avatar.Badge data-testid={TEST_LOCATORS.BADGE}>
          <IconExampleForBadgeBasedOnImageBaseSize />
        </Avatar.Badge>
      </AvatarTest>,
    );

    expect(getAvatarBadgeEl()).toHaveClass(avatarBadgeStyles.shifted);
  });

  it.each(['top-start', 'top-end', 'bottom-start', 'bottom-end'] as const)(
    'should render a custom badge at %s without forwarding component props to the DOM',
    (placement) => {
      render(
        <AvatarTest>
          <Avatar.Badge
            mode="custom"
            placement={placement}
            src="texture.png"
            data-testid={TEST_LOCATORS.BADGE}
          />
        </AvatarTest>,
      );
      const badge = getAvatarBadgeEl();
      expect(badge).toHaveClass(avatarBadgeStyles.custom);
      expect(badge.style.backgroundImage).toContain('texture.png');
      expect(badge).not.toHaveAttribute('mode');
      expect(badge).not.toHaveAttribute('src');
      expect(badge).not.toHaveClass(avatarBadgeStyles.shifted);
    },
  );
});

describe(Avatar.Icon, () => {
  it('should adapt to the surrounding avatar size and provide that size to its content', () => {
    const content = vi.fn((size: number) => <span>{size}</span>);
    const { rerender } = render(
      <AvatarTest
        size={96}
        fallbackIcon={<Avatar.Icon data-testid="avatar-icon">{content}</Avatar.Icon>}
      />,
    );
    expect(screen.getByTestId('avatar-icon')).toHaveStyle({ width: '36px', height: '36px' });
    expect(content).toHaveBeenLastCalledWith(36);
    rerender(
      <AvatarTest
        size={16}
        fallbackIcon={<Avatar.Icon data-testid="avatar-icon">{content}</Avatar.Icon>}
      />,
    );
    expect(screen.getByTestId('avatar-icon')).toHaveStyle({ width: '12px', height: '12px' });
    expect(content).toHaveBeenLastCalledWith(12);
  });
});

describe(Avatar.Overlay, () => {
  it('should support blur without losing the interactive overlay behavior', () => {
    const onClick = vi.fn();
    render(
      <AvatarTest>
        <Avatar.Overlay blurred visibility="always" onClick={onClick} aria-label="Открыть">
          <span />
        </Avatar.Overlay>
      </AvatarTest>,
    );
    const overlay = screen.getByRole('button', { name: 'Открыть' });
    expect(overlay).toHaveClass(avatarOverlayStyles.blurred);
    expect(overlay).not.toHaveAttribute('blurred');
    fireEvent.click(overlay);
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe(Avatar.BadgeWithPreset, () => {
  it("should renders 'online-mobile' badge", () => {
    const { rerender } = render(
      <AvatarTest size={48}>
        <Avatar.BadgeWithPreset data-testid={TEST_LOCATORS.BADGE} preset="online-mobile" />
      </AvatarTest>,
    );
    const badge = getAvatarBadgeEl();
    expect(badge).toHaveClass(avatarBadgeStyles.presetOnlineMobile);

    checkIconSize(8, 12);

    rerender(
      <AvatarTest size={70}>
        <Avatar.BadgeWithPreset data-testid={TEST_LOCATORS.BADGE} preset="online-mobile" />
      </AvatarTest>,
    );

    checkIconSize(9, 15);
  });

  it('should renders "online" badge', () => {
    const { rerender } = render(
      <AvatarTest size={36}>
        <Avatar.BadgeWithPreset data-testid={TEST_LOCATORS.BADGE} />
      </AvatarTest>,
    );
    const badge = getAvatarBadgeEl();

    expect(badge).toHaveClass(avatarBadgeStyles.presetOnline);

    checkIconSize(12, 12);

    rerender(
      <AvatarTest size={70}>
        <Avatar.BadgeWithPreset data-testid={TEST_LOCATORS.BADGE} />
      </AvatarTest>,
    );
    checkIconSize(15, 15);
  });
});

describe(getInitialsFontSize, () => {
  it.each([
    [16, 5],
    [17, 8],
    [24, 8],
    [25, 10],
    [32, 10],
    [33, 13],
    [36, 13],
    [37, 14],
    [44, 14],
    [45, 17],
    [48, 17],
    [49, 18],
    [55, 18],
    [56, 18],
    [57, 21],
    [64, 21],
    [65, 26],
    [79, 26],
    [80, 30],
    [88, 30],
    [89, 30],
    [96, 30],
    [97, 32],
  ])('should return correct fontSize with avatar size %s', (avatarSize, expectedFontSize) => {
    expect(getInitialsFontSize(avatarSize)).toBe(expectedFontSize);
  });
});
