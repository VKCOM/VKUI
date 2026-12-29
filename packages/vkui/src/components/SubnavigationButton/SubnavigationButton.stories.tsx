import type { Meta, StoryFn } from '@storybook/react';
import { noop } from '@vkontakte/vkjs';
import { CanvasFullLayout, DisableCartesianParam } from '../../storybook/constants';
import { createFieldWithPresets } from '../../testing/presets';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import { AdaptivityProvider } from '../AdaptivityProvider/AdaptivityProvider';
import { DocumentationStub20 } from '../Button/Button.stories-icons';
import { SubnavigationButton, type SubnavigationButtonProps } from './SubnavigationButton';
import styles from './SubnavigationButton.stories.module.css';

const story: Meta<SubnavigationButtonProps> = {
  title: 'Navigation/SubnavigationBar/SubnavigationButton',
  component: SubnavigationButton,
  parameters: createStoryParameters('SubnavigationButton', CanvasFullLayout, DisableCartesianParam),
  args: {
    onClick: noop,
  },
  argTypes: {
    before: createFieldWithPresets({
      iconSizes: ['20'],
      requiredIcons: ['Icon20FavoriteOutline'],
      sizeIconsCount: 10,
    }),
    after: createFieldWithPresets({
      iconSizes: ['20'],
      sizeIconsCount: 10,
    }),
    counter: { control: 'number' },
  },
};

export default story;

type Story = StoryFn<SubnavigationButtonProps>;
export const Playground: Story = (props: SubnavigationButtonProps) => (
  <SubnavigationButton {...props} />
);
Playground.args = {
  children: 'Размер',
};

export const WithIcon: Story = (props: SubnavigationButtonProps) => (
  <SubnavigationButton {...props} />
);
WithIcon.args = {
  before: 'Icon20FavoriteOutline',
  children: 'Избранное',
  chevron: true,
};

export const WithCounter: Story = (props: SubnavigationButtonProps) => (
  <SubnavigationButton {...props} />
);
WithCounter.args = {
  children: 'Фильтры',
  counter: 3,
};

const overviewRows = [
  { label: 'Before', props: { before: <DocumentationStub20 /> } },
  { label: 'Counter', props: { counter: 0 } },
  { label: 'After', props: { after: <DocumentationStub20 /> } },
  { label: '', props: {} },
];

export const Overview: Story = () => (
  <AdaptivityProvider density="regular" hasPointer>
    <div className={styles.frame}>
      <table className={styles.table} aria-label="SubnavigationButton">
        <thead>
          <tr>
            <th className={styles.corner} colSpan={2} />
            <th className={styles.column} scope="col">
              Selected: YES
            </th>
            <th className={styles.column} scope="col">
              Selected: NO
            </th>
          </tr>
        </thead>
        <tbody className={styles.body}>
          {overviewRows.map(({ label, props }, index) => (
            <tr key={label}>
              {index === 0 && (
                <th className={styles.group} rowSpan={3} scope="rowgroup">
                  YES
                </th>
              )}
              {!label && (
                <th className={styles.group} scope="row">
                  NO
                </th>
              )}
              <th className={styles.label} scope="row">
                {label}
              </th>
              {[true, false].map((selected) => (
                <td className={styles.cell} key={String(selected)}>
                  <div className={styles.button}>
                    <SubnavigationButton {...props} selected={selected}>
                      Button
                    </SubnavigationButton>
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </AdaptivityProvider>
);

Overview.parameters = {
  centered: false,
  controls: { disable: true },
  liveCodeEditor: { disabled: true },
  design: {
    type: 'figma',
    url: 'https://www.figma.com/design/7DtLP1Fymg6UyW6FRbmU0r/Documentation-for-Devs?node-id=5532-1181',
  },
};
