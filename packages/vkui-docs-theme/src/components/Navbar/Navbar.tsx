'use client';

import type * as React from 'react';
import { Icon16LinkOutline, Icon24MenuOutline } from '@vkontakte/icons';
import { classNames } from '@vkontakte/vkjs';
import {
  AdaptivityProvider,
  Button,
  ButtonGroup,
  type ButtonProps,
  Flex,
  Tappable,
} from '@vkontakte/vkui';
import NextLink from 'next/link';
import { useFSRoute } from 'nextra/hooks';
import type { MenuItem, PageItem } from 'nextra/normalize-pages';
import { useConfig, useMenu, useThemeConfig } from '../../contexts';
import { ColorSchemeSwitch } from '../ColorSchemeSwitch';
import { ProjectButton } from '../ProjectButton';
import styles from './Navbar.module.css';

export interface NavbarProps {
  /**
   * Лого документации
   */
  logo: React.ReactElement;
  logoHref?: string;
  /**
   * Дополнительные ссылки перед разделами из карты страниц.
   */
  additionalItems?: Array<{
    title: string;
    href: string;
    isActive: (activeRoute: string) => boolean;
  }>;
}

const isMenu = (page: PageItem | MenuItem): page is MenuItem => page.type === 'menu';

export function Navbar({ logo, logoHref, additionalItems }: NavbarProps): React.ReactElement {
  const themeConfig = useThemeConfig();
  const activeRoute = useFSRoute();
  const { menu, setMenu } = useMenu();
  const {
    normalizePagesResult: { topLevelNavbarItems: items },
  } = useConfig();

  return (
    <AdaptivityProvider density="compact">
      <header className={styles.root}>
        <nav className={styles.navbar} aria-label="Главная навигация">
          <Flex align="center">
            <Button
              onlyIcon
              size="l"
              before={<Icon24MenuOutline />}
              mode="secondary"
              appearance="neutral"
              className={styles.menuButton}
              aria-label="Меню"
              aria-expanded={menu}
              aria-controls={menu ? 'vkui-docs-mobile-sidebar' : undefined}
              aria-haspopup="dialog"
              onClick={() => setMenu(true)}
            />
            <Tappable
              Component={NextLink}
              className={styles.logo}
              hoverMode="opacity"
              activeMode="opacity"
              aria-label="Лого VKUI"
              href={logoHref ?? additionalItems?.[0]?.href ?? '/'}
            >
              {logo}
            </Tappable>
            <div className={styles.versions}>{themeConfig.versions}</div>
          </Flex>
          <ButtonGroup gap="space" className={classNames(styles.links)}>
            {additionalItems?.map((item) => (
              <NavBarLink
                key={item.href}
                title={item.title}
                href={item.href}
                activated={item.isActive(activeRoute)}
              />
            ))}
            {items.map((page) => {
              if (('display' in page && page.display === 'hidden') || isMenu(page)) {
                return null;
              }

              let href = page.href || page.route || '#';

              if (page.children) {
                href = ('frontMatter' in page ? page.route : page.firstChildRoute) || href;
              }

              const isActive =
                href === activeRoute ||
                (activeRoute.startsWith(page.route + '/') &&
                  items.every((item) => !('href' in item) || item.href !== activeRoute)) ||
                undefined;

              return <NavBarLink key={href} title={page.title} href={href} activated={isActive} />;
            })}
          </ButtonGroup>
          <Flex align="center" gap="m">
            {themeConfig.search}
            <div className={styles.extraContent}>
              <ButtonGroup gap="s">
                {themeConfig.extraButtons}
                {themeConfig.projectLink && <ProjectButton projectLink={themeConfig.projectLink} />}
              </ButtonGroup>
            </div>
            <ColorSchemeSwitch />
          </Flex>
        </nav>
      </header>
    </AdaptivityProvider>
  );
}

interface NavBarLinkProps extends Omit<ButtonProps, 'title'> {
  title: PageItem['title'];
  href: string;
}

function NavBarLink({ title, href, ...restProps }: NavBarLinkProps) {
  const isExternal = /^https?:\/\//.test(href);
  const ownProps = isExternal
    ? {
        target: '_blank',
        rel: 'noopener noreferrer',
        after: <Icon16LinkOutline width={14} height={14} />,
      }
    : { Component: NextLink };

  return (
    <Button size="l" mode="secondary" appearance="neutral" href={href} {...ownProps} {...restProps}>
      {title}
    </Button>
  );
}
