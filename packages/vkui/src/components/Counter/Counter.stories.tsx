import { withCartesian } from '@project-tools/storybook-addon-cartesian';
import type { Meta, StoryFn } from '@storybook/react';
import { CanvasFullLayout } from '../../storybook/constants';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import { AdaptivityProvider } from '../AdaptivityProvider/AdaptivityProvider';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden';
import { Counter, type CounterProps } from './Counter';
import styles from './Counter.stories.module.css';

const story: Meta<CounterProps> = {
  title: 'Data Display/Counter',
  component: Counter,
  parameters: createStoryParameters('Counter', CanvasFullLayout),
  decorators: [withCartesian],
  tags: ['Отображение данных'],
};

export default story;

export const Playground: StoryFn<CounterProps> = (props: CounterProps) => <Counter {...props} />;

Playground.args = {
  children: (
    <>
      <VisuallyHidden>Обновлений:</VisuallyHidden> 5
    </>
  ),
};

const overviewSizes = [
  { title: 'Small', size: 's' },
  { title: 'Medium', size: 'm' },
  { title: 'Large', size: 'l' },
] as const;

const overviewModes = [
  { title: 'Primary', mode: 'primary' },
  { title: 'Contrast', mode: 'contrast' },
  { title: 'Tertiary', mode: 'tertiary' },
] as const;

const overviewRows = [
  { title: 'High', priority: 'high' },
  { title: 'Medium', priority: 'medium' },
  { title: 'Low', priority: 'low' },
  {
    title: 'Custom',
    priority: 'custom',
    priorityCustomColor: 'var(--vkui--color_accent_purple)',
  },
] satisfies ReadonlyArray<
  Pick<CounterProps, 'priority' | 'priorityCustomColor'> & { title: string }
>;

const overviewColumns = overviewSizes.flatMap(({ size }) =>
  overviewModes.map(({ title, mode }) => ({ key: `${size}-${mode}`, title, mode, size })),
);

export const Overview: StoryFn<CounterProps> = () => (
  <div className={styles.scrollContainer} role="region" aria-label="Counter: Overview" tabIndex={0}>
    <div className={styles.frame}>
      <AdaptivityProvider density="regular">
        <table className={styles.table}>
          <VisuallyHidden Component="caption">Counter sizes, modes, and priorities</VisuallyHidden>
          <colgroup>
            <col className={styles.priorityColumn} />
          </colgroup>
          {overviewSizes.map(({ title }) => (
            <colgroup key={title} span={overviewModes.length} />
          ))}
          <thead>
            <tr>
              <th className={styles.cornerHeader} rowSpan={2} />
              {overviewSizes.map(({ title }) => (
                <th
                  key={title}
                  className={styles.sizeHeader}
                  colSpan={overviewModes.length}
                  scope="colgroup"
                >
                  {title}
                </th>
              ))}
            </tr>
            <tr>
              {overviewColumns.map(({ key, title }) => (
                <th key={key} className={styles.modeHeader} scope="col">
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className={styles.body}>
            {overviewRows.map(({ title, priority, priorityCustomColor }) => (
              <tr key={title}>
                <th className={styles.rowHeader} scope="row">
                  {title}
                </th>
                {overviewColumns.map(({ key, size, mode }) => (
                  <td key={key} className={mode === 'contrast' ? styles.contrastCell : styles.cell}>
                    <div className={styles.example}>
                      <Counter
                        size={size}
                        mode={mode}
                        priority={priority}
                        priorityCustomColor={priorityCustomColor}
                      >
                        0
                      </Counter>
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </AdaptivityProvider>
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
    url: 'https://www.figma.com/design/7DtLP1Fymg6UyW6FRbmU0r/%F0%9F%93%81-Documentation-for-Devs?node-id=7-27971&m=dev',
  },
};
