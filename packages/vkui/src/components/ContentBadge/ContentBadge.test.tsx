import { render, screen } from '@testing-library/react';
import { Icon16Services } from '@vkontakte/icons';
import { describe, expect, it } from 'vitest';
import { baselineComponent } from '../../testing/utils';
import { ContentBadge } from './ContentBadge';
import styles from './ContentBadge.module.css';

describe(ContentBadge, () => {
  baselineComponent((props) => <ContentBadge {...props}>Test</ContentBadge>);

  it('renders icon props in both sizes', () => {
    render(
      <>
        <ContentBadge size="s" before={<Icon16Services data-testid="small-icon" />}>
          Small
        </ContentBadge>
        <ContentBadge size="m" after={<Icon16Services data-testid="medium-icon" />}>
          Medium
        </ContentBadge>
      </>,
    );

    expect(screen.getByTestId('small-icon')).toBeInTheDocument();
    expect(screen.getByTestId('medium-icon')).toBeInTheDocument();
  });

  it.each(['primary', 'secondary'] as const)('sets the custom color in %s mode', (mode) => {
    const color = mode === 'primary' ? '#f3f405' : 'var(--vkui--color_icon_tertiary)';
    render(
      <ContentBadge
        data-testid="badge"
        mode={mode}
        appearance="custom"
        appearanceCustomColor={color}
      >
        Test
      </ContentBadge>,
    );

    const badge = screen.getByTestId('badge');
    expect(badge.style.getPropertyValue('--vkui_internal_ContentBadge--customColor')).toBe(color);
    expect(badge).toHaveClass(mode === 'primary' ? styles.primaryCustom : styles.secondaryCustom);
  });

  it('ignores custom color when using a preset appearance', () => {
    render(
      <ContentBadge data-testid="badge" appearance="overlay" appearanceCustomColor="#f3f405" />,
    );

    const badge = screen.getByTestId('badge');
    expect(badge.style.getPropertyValue('--vkui_internal_ContentBadge--customColor')).toBe('');
    expect(badge).toHaveClass(styles.primaryOverlay);
  });

  it('fades only the title and puts the subtitle before the trailing icon', () => {
    render(
      <ContentBadge
        size="m"
        fade
        subtitle="Subtitle"
        before={<Icon16Services data-testid="before" />}
        after={<Icon16Services data-testid="after" />}
      >
        Title
      </ContentBadge>,
    );

    const title = screen.getByText('Title');
    const subtitle = screen.getByText('Subtitle');
    expect(title).toHaveClass(styles.fade);
    expect(subtitle).not.toHaveClass(styles.fade);
    expect(screen.getByTestId('before').compareDocumentPosition(title)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(subtitle.compareDocumentPosition(screen.getByTestId('after'))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('renders before and after around the text and subtitle in icon slots', () => {
    render(
      <ContentBadge
        data-testid="badge"
        before={<Icon16Services data-testid="leading" />}
        after={<Icon16Services data-testid="trailing" />}
        subtitle="Subtitle"
      >
        Title
      </ContentBadge>,
    );

    const badge = screen.getByTestId('badge');
    expect(badge.firstElementChild).toHaveClass(styles.iconSlot);
    expect(badge.firstElementChild).toContainElement(screen.getByTestId('leading'));
    expect(badge.children[1]).toHaveTextContent('TitleSubtitle');
    expect(badge.lastElementChild).toHaveClass(styles.iconSlot);
    expect(badge.lastElementChild).toContainElement(screen.getByTestId('trailing'));
  });

  it('renders a child element as title content when onlyIcon is omitted', () => {
    render(
      <ContentBadge data-testid="badge" fade>
        <Icon16Services data-testid="content" />
      </ContentBadge>,
    );

    const badge = screen.getByTestId('badge');
    expect(badge).not.toHaveClass(styles.onlyIcon);
    expect(screen.getByTestId('content').parentElement).toHaveClass(styles.title, styles.fade);
  });

  it('renders only the provided icon in the icon-only layout', () => {
    render(
      <ContentBadge
        onlyIcon
        data-testid="badge"
        fade
        subtitle="Subtitle"
        before={<Icon16Services data-testid="leading" />}
        after={<Icon16Services data-testid="trailing" />}
      >
        <Icon16Services data-testid="icon" />
      </ContentBadge>,
    );

    expect(screen.getByTestId('badge')).toHaveClass(styles.onlyIcon);
    expect(screen.getByTestId('icon')).toBeInTheDocument();
    expect(screen.queryByText('Subtitle')).not.toBeInTheDocument();
    expect(screen.queryByTestId('leading')).not.toBeInTheDocument();
    expect(screen.queryByTestId('trailing')).not.toBeInTheDocument();
  });

  it('supports fade in size s and omits the subtitle', () => {
    render(
      <ContentBadge size="s" fade subtitle="Subtitle">
        Title
      </ContentBadge>,
    );

    expect(screen.getByText('Title')).toHaveClass(styles.fade);
    expect(screen.queryByText('Subtitle')).not.toBeInTheDocument();
  });
});
