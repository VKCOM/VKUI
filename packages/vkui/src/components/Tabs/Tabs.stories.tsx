import type { Meta, StoryFn } from '@storybook/react';
import {
  Icon16Dropdown,
  Icon20NewsfeedOutline,
  Icon20PictureOutline,
  Icon20ThumbsUpOutline,
  Icon20UsersOutline,
} from '@vkontakte/icons';
import { classNames } from '@vkontakte/vkjs';
import { withSinglePanel } from '../../storybook/VKUIDecorators';
import { CanvasFullLayout, DisableCartesianParam } from '../../storybook/constants';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import { DocumentationStub } from '../../testing/storybook/stubs/DocumentationStub';
import { Badge } from '../Badge/Badge';
import { Counter } from '../Counter/Counter';
import { Group } from '../Group/Group';
import { HorizontalScroll } from '../HorizontalScroll/HorizontalScroll';
import { TabsItem } from '../TabsItem/TabsItem';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden';
import { Tabs, type TabsProps } from './Tabs';
import styles from './Tabs.stories.module.css';

type StoryTabsProps = TabsProps & { selected: string; count: number };

const story: Meta<StoryTabsProps> = {
  title: 'Navigation/Tabs',
  component: Tabs,
  parameters: createStoryParameters('Tabs', CanvasFullLayout, DisableCartesianParam),
  argTypes: {
    selectedId: {
      control: {
        type: 'select',
      },
      options: ['groups', 'news', 'recommendations', 'friends', 'photos'],
    },
  },
  tags: ['Навигация'],
};
export default story;

type Story = StoryFn<StoryTabsProps>;

export const Playground: Story = (args: StoryTabsProps) => {
  const count = args.count;
  const items = [
    <TabsItem
      key="groups"
      id="groups"
      before={<Icon20NewsfeedOutline />}
      after={<Icon16Dropdown />}
    >
      Сообщества
    </TabsItem>,
    <TabsItem key="news" id="news" before={<Icon20NewsfeedOutline />} after={<Icon16Dropdown />}>
      Лента
    </TabsItem>,
    <TabsItem
      key="recommendations"
      id="recommendations"
      before={<Icon20ThumbsUpOutline />}
      after={<Icon16Dropdown />}
      status={<Badge mode="prominent">Есть обновления</Badge>}
    >
      Рекомендации
    </TabsItem>,
    <TabsItem
      key="friends"
      id="friends"
      before={<Icon20UsersOutline />}
      after={<Icon16Dropdown />}
      status={
        <Counter mode="primary" appearance="accent-red" size="s">
          3
        </Counter>
      }
    >
      Друзья
    </TabsItem>,
    <TabsItem
      key="photos"
      id="photos"
      before={<Icon20PictureOutline />}
      after={<Icon16Dropdown />}
      status={23}
    >
      Фотографии
    </TabsItem>,
  ].slice(0, count);
  return (
    <Group>
      <Tabs {...args}>{items}</Tabs>
    </Group>
  );
};
Playground.args = {
  defaultSelectedId: 'groups',
  count: 5,
};

const overviewGroups = ['Before', 'After'] as const;
const overviewFixedTabOptions = ['YES', 'NO'] as const;
const overviewItems = [1, 2, 3, 4, 5];

const OverviewExample = ({
  fixedTab,
  fadeLeft = false,
}: {
  fixedTab?: 'Before' | 'After' | undefined;
  fadeLeft?: boolean;
}) => (
  <Tabs role="presentation" layoutFillMode="shrinked">
    <div className={styles.example}>
      {fixedTab === 'Before' && (
        <TabsItem role="presentation" aria-selected={undefined}>
          Tab
        </TabsItem>
      )}
      <div className={classNames(styles.items, fadeLeft && styles.faded)}>
        {overviewItems.map((item) => (
          <TabsItem key={item} role="presentation" aria-selected={undefined} selected={item === 1}>
            Tab
          </TabsItem>
        ))}
      </div>
      {fixedTab === 'After' && (
        <TabsItem
          role="presentation"
          aria-selected={undefined}
          after={<DocumentationStub size={24} />}
        />
      )}
    </div>
  </Tabs>
);

export const Overview: Story = () => (
  <div className={styles.scrollContainer} role="region" aria-label="Tabs Overview" tabIndex={0}>
    <div className={styles.frame}>
      <table className={styles.table}>
        <VisuallyHidden Component="caption">Tabs fixed items and fade variants</VisuallyHidden>
        <colgroup>
          <col className={styles.rowHeaderColumn} />
        </colgroup>
        {overviewGroups.map((group) => (
          <colgroup key={group} span={overviewFixedTabOptions.length} />
        ))}
        <thead>
          <tr>
            <td rowSpan={2} />
            {overviewGroups.map((group) => (
              <th
                key={group}
                className={styles.groupHeader}
                colSpan={overviewFixedTabOptions.length}
                scope="colgroup"
              >
                {group}
              </th>
            ))}
          </tr>
          <tr>
            {overviewGroups.flatMap((group) =>
              overviewFixedTabOptions.map((option) => (
                <th key={`${group}-${option}`} className={styles.columnHeader} scope="col">
                  Fixed Tab: {option}
                </th>
              )),
            )}
          </tr>
        </thead>
        <tbody className={styles.examples}>
          <tr>
            <th className={styles.rowHeader} scope="row">
              <VisuallyHidden>Fade Left: NO</VisuallyHidden>
            </th>
            {overviewGroups.flatMap((group) =>
              overviewFixedTabOptions.map((option) => (
                <td key={`${group}-${option}`} className={styles.cell}>
                  <OverviewExample fixedTab={option === 'YES' ? group : undefined} />
                </td>
              )),
            )}
          </tr>
          <tr>
            <th className={styles.rowHeader} scope="row">
              <span className={styles.rowLabel}>Fade Left</span>
              YES
            </th>
            <td className={styles.cell}>
              <OverviewExample fixedTab="Before" fadeLeft />
            </td>
            <td className={styles.cell} colSpan={3} />
          </tr>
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
    url: 'https://www.figma.com/design/7DtLP1Fymg6UyW6FRbmU0r/%F0%9F%93%81-Documentation-for-Devs?node-id=1244-37729&m=dev',
  },
};

export const WithHorizontalScroll: Story = (args: StoryTabsProps) => {
  return (
    <Group
      style={{
        maxWidth: 500,
      }}
    >
      <Tabs {...args}>
        <HorizontalScroll arrowSize="m">
          <TabsItem
            key="groups"
            id="groups"
            before={<Icon20NewsfeedOutline />}
            after={<Icon16Dropdown />}
          >
            Сообщества
          </TabsItem>
          <TabsItem
            key="news"
            id="news"
            before={<Icon20NewsfeedOutline />}
            after={<Icon16Dropdown />}
          >
            Лента
          </TabsItem>
          <TabsItem
            key="recommendations"
            id="recommendations"
            before={<Icon20ThumbsUpOutline />}
            after={<Icon16Dropdown />}
            status={<Badge mode="prominent">Есть обновления</Badge>}
          >
            Рекомендации
          </TabsItem>
          <TabsItem
            key="friends"
            id="friends"
            before={<Icon20UsersOutline />}
            after={<Icon16Dropdown />}
            status={
              <Counter mode="primary" appearance="accent-red" size="s">
                3
              </Counter>
            }
          >
            Друзья
          </TabsItem>
          <TabsItem
            key="photos"
            id="photos"
            before={<Icon20PictureOutline />}
            after={<Icon16Dropdown />}
            status={23}
          >
            Фотографии
          </TabsItem>
        </HorizontalScroll>
      </Tabs>
    </Group>
  );
};

WithHorizontalScroll.args = {
  defaultSelectedId: 'groups',
  withScrollToSelectedTab: true,
  scrollBehaviorToSelectedTab: 'center',
};
WithHorizontalScroll.decorators = [withSinglePanel];
