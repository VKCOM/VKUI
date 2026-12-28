import { withCartesian } from '@project-tools/storybook-addon-cartesian';
import type { Meta, StoryFn } from '@storybook/react';
import { CanvasFullLayout, DisableCartesianParam } from '../../storybook/constants';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import { Badge, type BadgeProps } from './Badge';
import styles from './Badge.stories.module.css';

const story: Meta<BadgeProps> = {
  title: 'Data Display/Badge',
  component: Badge,
  parameters: createStoryParameters('Badge', CanvasFullLayout),
  argTypes: {
    priority: {
      control: 'inline-radio',
      options: ['high', 'medium', 'low', 'custom'],
    },
    priorityCustomColor: { control: 'text', if: { arg: 'priority', eq: 'custom' } },
  },
  decorators: [withCartesian],
  tags: ['Отображение данных'],
};

export default story;

type Story = StoryFn<BadgeProps>;

export const Playground: Story = (props: BadgeProps) => <Badge {...props} />;

Playground.args = { priority: 'custom' };

export const CustomPriority: Story = (props: BadgeProps) => <Badge {...props} />;

CustomPriority.args = {
  priority: 'custom',
  priorityCustomColor: 'var(--vkui--color_accent_purple)',
  children: 'Есть обновления',
};

export const HighPriority: Story = (props: BadgeProps) => <Badge {...props} />;

HighPriority.args = {
  priority: 'high',
  children: 'Новый раздел',
};

const overviewVariants = [
  { label: 'High', priority: 'high' },
  { label: 'Medium', priority: 'medium' },
  { label: 'Low', priority: 'low' },
  { label: 'Custom', priority: 'custom' },
] as const;

export const Overview: Story = () => (
  <div className={styles.frame}>
    <ul className={styles.variants} role="list" aria-label="Badge variants">
      {overviewVariants.map(({ label, priority }) => (
        <li key={label} className={styles.variant}>
          <span className={styles.label}>{label}</span>
          <Badge priority={priority} aria-hidden="true" />
        </li>
      ))}
    </ul>
  </div>
);

Overview.parameters = {
  ...DisableCartesianParam,
  controls: { disable: true },
  liveCodeEditor: { disabled: true },
  design: {
    type: 'figma',
    url: 'https://www.figma.com/design/7DtLP1Fymg6UyW6FRbmU0r/%F0%9F%93%81-Documentation-for-Devs?node-id=7-28455&m=dev',
  },
};
