import type { Meta, StoryFn } from '@storybook/react';
import { Icon20FavoriteOutline } from '@vkontakte/icons';
import { withSinglePanel, withVKUILayout } from '../../storybook/VKUIDecorators';
import { CanvasFullLayout, DisableCartesianParam } from '../../storybook/constants';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import { Group } from '../Group/Group';
import { SubnavigationButton } from '../SubnavigationButton/SubnavigationButton';
import { SubnavigationBar, type SubnavigationBarProps } from './SubnavigationBar';

type StorySubnavigationBarProps = SubnavigationBarProps & { selected: string };

const story: Meta<StorySubnavigationBarProps> = {
  title: 'Navigation/SubnavigationBar',
  component: SubnavigationBar,
  parameters: createStoryParameters('SubnavigationBar', CanvasFullLayout, DisableCartesianParam),
  argTypes: {
    selected: {
      control: 'select',
      options: ['size', 'favorite', 'filters'],
    },
  },
  tags: ['Навигация'],
};

export default story;

type Story = StoryFn<StorySubnavigationBarProps>;

export const Playground: Story = ({ selected, ...args }) => {
  return (
    <Group>
      <SubnavigationBar {...args}>
        <SubnavigationButton selected={selected === 'size'}>Размер</SubnavigationButton>
        <SubnavigationButton before={<Icon20FavoriteOutline />} selected={selected === 'favorite'}>
          Избранное
        </SubnavigationButton>
        <SubnavigationButton counter={3} selected={selected === 'filters'}>
          Фильтры
        </SubnavigationButton>
      </SubnavigationBar>
    </Group>
  );
};

Playground.args = {
  selected: 'size',
};

Playground.decorators = [withSinglePanel, withVKUILayout];
