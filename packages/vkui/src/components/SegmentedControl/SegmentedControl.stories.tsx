import { useId } from 'react';
import type { Meta, StoryFn } from '@storybook/react';
import { fn } from 'storybook/test';
import { CanvasFullLayout, DisableCartesianParam } from '../../storybook/constants';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import { AdaptivityProvider } from '../AdaptivityProvider/AdaptivityProvider';
import { SegmentedControl, type SegmentedControlProps } from './SegmentedControl';
import styles from './SegmentedControl.stories.module.css';

const story: Meta<SegmentedControlProps> = {
  title: 'Forms/SegmentedControl',
  component: SegmentedControl,
  parameters: createStoryParameters('SegmentedControl', CanvasFullLayout, DisableCartesianParam),
  args: { onChange: fn() },
  argTypes: {
    role: {
      control: 'select',
      options: ['radiogroup', 'tablist'],
    },
  },
  tags: ['Формы и поля ввода'],
};

export default story;

export const Playground: StoryFn<SegmentedControlProps> = (props: SegmentedControlProps) => (
  <div
    style={{
      width: '100%',
    }}
  >
    <SegmentedControl {...props} />
  </div>
);

Playground.args = {
  options: [
    {
      label: 'Баг',
      value: 'bug',
    },
    {
      label: 'Идея',
      value: 'idea',
    },
    {
      label: 'Другое',
      value: 'other',
    },
  ],
  role: 'radiogroup',
};

const overviewExamples = [2, 3, 4, 5].map((count) => ({
  count,
  options: Array.from({ length: count }, (_, index) => ({
    'label': 'Tab',
    'value': index + 1,
    'aria-label': `Tab ${index + 1}`,
  })),
}));

export const Overview: StoryFn<SegmentedControlProps> = ({ onChange }) => {
  const id = useId();

  return (
    <div
      className={styles.scrollContainer}
      role="region"
      aria-label="SegmentedControl Overview"
      tabIndex={0}
    >
      <AdaptivityProvider density="regular">
        <div className={styles.frame}>
          {overviewExamples.map(({ count, options }) => {
            const labelId = `${id}-${count}`;

            return (
              <div key={count}>
                <div id={labelId} className={styles.label}>
                  {count} Tabs
                </div>
                <div className={styles.example}>
                  <SegmentedControl
                    aria-labelledby={labelId}
                    options={options}
                    onChange={onChange}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </AdaptivityProvider>
    </div>
  );
};

Overview.storyName = 'Overview';
Overview.parameters = {
  centered: false,
  controls: { disable: true },
  liveCodeEditor: { disabled: true },
  design: {
    type: 'figma',
    url: 'https://www.figma.com/design/7DtLP1Fymg6UyW6FRbmU0r/%F0%9F%93%81-Documentation-for-Devs?node-id=24-442885&m=dev',
  },
};
