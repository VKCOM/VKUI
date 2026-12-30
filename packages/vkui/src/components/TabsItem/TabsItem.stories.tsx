import type { Meta, StoryFn } from '@storybook/react';
import { Icon16DropdownOutline } from '@vkontakte/icons';
import { noop } from '@vkontakte/vkjs';
import { CanvasFullLayout, DisableCartesianParam } from '../../storybook/constants';
import { createFieldWithPresets } from '../../testing/presets';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import { DocumentationStub } from '../../testing/storybook/stubs/DocumentationStub';
import { Badge } from '../Badge/Badge';
import { Counter } from '../Counter/Counter';
import { Tabs } from '../Tabs/Tabs';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden';
import { TabsItem, type TabsItemProps } from './TabsItem';
import styles from './TabsItem.stories.module.css';

const story: Meta<TabsItemProps> = {
  title: 'Navigation/Tabs/TabsItem',
  component: TabsItem,
  parameters: createStoryParameters('TabsItem', CanvasFullLayout, DisableCartesianParam),
  args: {
    onClick: noop,
  },
  argTypes: {
    before: createFieldWithPresets({
      iconSizes: ['20', '24'],
      requiredIcons: [
        'Icon20NewsfeedOutline',
        'Icon20ThumbsUpOutline',
        'Icon20UsersOutline',
        'Icon20PictureOutline',
      ],
    }),
    after: createFieldWithPresets({
      iconSizes: ['16'],
      requiredIcons: ['Icon16Dropdown'],
    }),
    status: createFieldWithPresets({
      additionalPresets: {
        Badge: <Badge mode="prominent">Есть обновления</Badge>,
        Counter: (
          <Counter mode="primary" appearance="accent-red" size="s">
            3
          </Counter>
        ),
        Number: 23,
      },
    }),
  },
};

export default story;

type Story = StoryFn<TabsItemProps>;

const CommonDecorators: Story['decorators'] = [
  (Component) => (
    <div
      style={{
        height: 50,
      }}
    >
      <Component />
    </div>
  ),
];

export const Playground: Story = (props: TabsItemProps) => <TabsItem {...props} />;
Playground.args = {
  children: 'Сообщества',
  before: 'Icon20NewsfeedOutline',
  after: 'Icon16Dropdown',
};
Playground.decorators = CommonDecorators;

const overviewStates = [
  { title: 'Active', selected: true },
  { title: 'Inactive', selected: false },
];

const overviewColumns = [
  { title: 'Icon: YES', icon: true, label: false },
  { title: 'Label: YES', icon: false, label: true },
  { title: 'Icon + Label: YES', icon: true, label: true },
];

const overviewRows = [
  { title: 'Dropdown: YES', dropdown: true, counter: false },
  { title: 'Counter + Dropdown: YES', dropdown: true, counter: true },
  { title: 'Counter: YES', dropdown: false, counter: true },
  { title: 'Counter + Dropdown: NO', dropdown: false, counter: false },
];

export const Overview: Story = () => (
  <div className={styles.scrollContainer} role="region" aria-label="TabsItem Overview" tabIndex={0}>
    <div className={styles.frame}>
      <table className={styles.table}>
        <VisuallyHidden Component="caption">
          TabsItem states and content combinations
        </VisuallyHidden>
        <colgroup>
          <col className={styles.descriptionColumn} />
        </colgroup>
        {overviewStates.map(({ title }) => (
          <colgroup key={title} span={overviewColumns.length} />
        ))}
        <thead>
          <tr>
            <td rowSpan={2} />
            {overviewStates.map(({ title }) => (
              <th
                key={title}
                className={styles.groupHeader}
                colSpan={overviewColumns.length}
                scope="colgroup"
              >
                {title}
              </th>
            ))}
          </tr>
          <tr>
            {overviewStates.flatMap(({ title: state }) =>
              overviewColumns.map(({ title }) => (
                <th key={`${state}-${title}`} className={styles.columnHeader} scope="col">
                  {title}
                </th>
              )),
            )}
          </tr>
        </thead>
        <tbody className={styles.examples}>
          {overviewRows.map(({ title, counter, dropdown }) => (
            <tr key={title}>
              <th className={styles.rowHeader} scope="row">
                {title}
              </th>
              {overviewStates.flatMap(({ title: state, selected }) =>
                overviewColumns.map(({ title: column, icon, label }) => (
                  <td key={`${state}-${column}`} className={styles.cell}>
                    <Tabs className={styles.example} role="presentation">
                      <TabsItem
                        Component="div"
                        role="presentation"
                        aria-selected={undefined}
                        selected={selected}
                        hasHover={false}
                        before={icon ? <DocumentationStub size={20} /> : undefined}
                        after={
                          dropdown ? <Icon16DropdownOutline height={16} aria-hidden /> : undefined
                        }
                        status={counter ? 0 : undefined}
                      >
                        {label ? 'Tab' : undefined}
                      </TabsItem>
                    </Tabs>
                  </td>
                )),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

Overview.parameters = {
  centered: false,
  controls: { disable: true },
  liveCodeEditor: { disabled: true },
  design: {
    type: 'figma',
    url: 'https://www.figma.com/design/7DtLP1Fymg6UyW6FRbmU0r/%F0%9F%93%81-Documentation-for-Devs?node-id=619-35784&m=dev',
  },
};
