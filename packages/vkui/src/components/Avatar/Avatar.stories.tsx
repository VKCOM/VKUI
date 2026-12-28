import type * as React from 'react';
import { withCartesian } from '@project-tools/storybook-addon-cartesian';
import type { Meta, StoryFn } from '@storybook/react';
import { classNames } from '@vkontakte/vkjs';
import { CanvasFullLayout } from '../../storybook/constants';
import {
  IconExampleForBadgeBasedOnImageBaseSize,
  IconExampleForOverlayBasedOnImageBaseSize,
} from '../../testing/icons';
import { getAvatarUrl } from '../../testing/mock';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import { imageBaseSizes } from '../ImageBase/types';
import { Avatar, type AvatarBadgeProps, type AvatarProps } from './Avatar';
import styles from './Avatar.stories.module.css';

type AvatarStoryProps = AvatarProps & { badge: React.ReactNode; overlay: React.ReactNode };

const story: Meta<AvatarStoryProps> = {
  title: 'Data Display/Avatar',
  component: Avatar,
  parameters: createStoryParameters('Avatar', CanvasFullLayout),
  argTypes: {
    storyRing: {
      control: 'select',
      options: [undefined, 'red', 'gray', 'blue', 'green', 'custom'],
    },
    storyRingCustomBackground: {
      control: 'text',
      if: { arg: 'storyRing', eq: 'custom' },
    },
    size: {
      control: {
        type: 'select',
      },
      options: [...imageBaseSizes],
    },
    children: {
      description: 'Использовать Badge',
      table: {
        type: {
          summary: 'string',
        },
      },
      options: ['None', 'BadgeOnline', 'BadgeOnlineMobile', 'BadgeIcon'],
      mapping: {
        None: null,
        BadgeOnline: <Avatar.BadgeWithPreset preset="online" />,
        BadgeOnlineMobile: <Avatar.BadgeWithPreset preset="online-mobile" />,
        BadgeIcon: (
          <Avatar.Badge>
            <IconExampleForBadgeBasedOnImageBaseSize />
          </Avatar.Badge>
        ),
      },
      control: { type: 'inline-radio' },
    },
    overlay: {
      description: 'Использовать Overlay',
      table: {
        type: {
          summary: 'string',
        },
      },
      options: ['None', 'OnHover', 'Always'],
      mapping: {
        None: null,
        OnHover: (
          <Avatar.Overlay>
            <IconExampleForOverlayBasedOnImageBaseSize />
          </Avatar.Overlay>
        ),
        Always: (
          <Avatar.Overlay visibility="always">
            <IconExampleForOverlayBasedOnImageBaseSize />
          </Avatar.Overlay>
        ),
      },
      control: { type: 'inline-radio' },
    },
  },
  decorators: [withCartesian],
  tags: ['Отображение данных'],
};

export default story;

type Story = StoryFn<AvatarStoryProps>;

const overviewSizes = [96, 88, 80, 72, 64, 56, 48, 44, 40, 36, 32, 28, 24] as const;

const overviewGroups: Array<{
  title: string;
  placement: NonNullable<AvatarBadgeProps['placement']>;
  rows: string[];
}> = [
  { title: 'Top Left', placement: 'top-start', rows: ['Custom', 'Badge X'] },
  {
    title: 'Top Right',
    placement: 'top-end',
    rows: ['Custom', 'Badge X', 'Badge Minus', 'Badge Checkmark', 'Badge Live'],
  },
  { title: 'Bottom Left', placement: 'bottom-start', rows: ['Custom'] },
  { title: 'Bottom Right', placement: 'bottom-end', rows: ['Custom', 'Badge Add', 'Badge Online'] },
];

const overviewBadgeSources = {
  'top-start': new URL('./assets/overview-top-start.png', import.meta.url).href,
  'top-end': new URL('./assets/overview-top-end.png', import.meta.url).href,
  'bottom-start': new URL('./assets/overview-bottom-start.png', import.meta.url).href,
  'bottom-end': new URL('./assets/overview-bottom-end.png', import.meta.url).href,
};

const overviewAvatarSrc = new URL('./assets/overview-avatar.png', import.meta.url).href;

export const Overview: Story = () => (
  <div className={styles.scrollContainer} role="region" aria-label="Avatar: Overview" tabIndex={0}>
    <div className={styles.frame}>
      <table className={styles.table}>
        <caption className={styles.visuallyHidden}>Avatar sizes and badge placements</caption>
        <colgroup>
          <col className={styles.groupColumn} />
          <col className={styles.descriptionColumn} />
          {overviewSizes.map((size) => (
            <col key={size} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th colSpan={2} />
            {overviewSizes.map((size) => (
              <th key={size} className={styles.columnLabel} scope="col">
                {size}
              </th>
            ))}
          </tr>
        </thead>
        {overviewGroups.map(({ title, placement, rows }) => (
          <tbody key={placement}>
            {rows.map((label, rowIndex) => (
              <tr key={label}>
                {rowIndex === 0 && (
                  <th
                    className={classNames(styles.overviewRowGroup, styles.groupLabel)}
                    rowSpan={rows.length}
                    scope="rowgroup"
                  >
                    {title}
                  </th>
                )}
                <th className={styles.rowLabel} scope="row">
                  {label}
                </th>
                {overviewSizes.map((size) => (
                  <td key={size} className={styles.cell}>
                    <div className={styles.avatarCell}>
                      <Avatar size={size} src={overviewAvatarSrc} alt="">
                        <Avatar.Badge
                          mode="custom"
                          placement={placement}
                          src={overviewBadgeSources[placement]}
                          aria-hidden="true"
                        />
                      </Avatar>
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  </div>
);

Overview.storyName = 'Overview';
Overview.parameters = {
  centered: false,
  controls: { disable: true },
  cartesian: { disable: true },
  liveCodeEditor: { disabled: true },
  design: {
    type: 'figma',
    url: 'https://www.figma.com/design/7DtLP1Fymg6UyW6FRbmU0r/Documentation-for-Devs?node-id=7-7145',
  },
};

export const Playground: Story = (props: AvatarStoryProps) => <Avatar {...props} />;

Playground.args = {
  alt: 'Фотография Татьяны Плуталовой',
  size: 48,
  src: getAvatarUrl('user_id34'),
};

export const WithBadge: Story = (props: AvatarStoryProps) => <Avatar {...props} />;

WithBadge.args = {
  alt: 'Фотография Татьяны Плуталовой',
  size: 48,
  src: getAvatarUrl('user_id34'),
  children: (
    <Avatar.Badge>
      <IconExampleForBadgeBasedOnImageBaseSize />
    </Avatar.Badge>
  ),
};

export const WithOverlay: Story = (props: AvatarStoryProps) => <Avatar {...props} />;

WithOverlay.args = {
  alt: 'Фотография Татьяны Плуталовой',
  size: 48,
  src: getAvatarUrl('user_id34'),
  children: (
    <Avatar.Overlay aria-label="Кнопка для изображения">
      <IconExampleForOverlayBasedOnImageBaseSize />
    </Avatar.Overlay>
  ),
};
