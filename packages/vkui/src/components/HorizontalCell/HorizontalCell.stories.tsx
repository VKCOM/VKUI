import type { Meta, StoryFn } from '@storybook/react';
import { usePlatform } from '../../hooks/usePlatform';
import { withSinglePanel, withVKUILayout } from '../../storybook/VKUIDecorators';
import { CanvasFullLayout, DisableCartesianParam, StringArg } from '../../storybook/constants';
import { getAvatarUrl } from '../../testing/mock';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import { Flex } from '../Flex/Flex';
import { Group } from '../Group/Group';
import { Image } from '../Image/Image';
import { Skeleton } from '../Skeleton/Skeleton';
import { HorizontalCell, type HorizontalCellProps } from './HorizontalCell';

const story: Meta<HorizontalCellProps> = {
  title: 'Data Display/HorizontalCell',
  component: HorizontalCell,
  parameters: createStoryParameters('HorizontalCell', CanvasFullLayout, DisableCartesianParam),
  argTypes: {
    subtitle: StringArg,
    extraSubtitle: StringArg,
  },
  tags: ['Отображение данных'],
};

export default story;

interface HorizontalCellItemProps {
  id: number;
  title: string;
  icon: string;
}

type HorizontalCellStoryProps = HorizontalCellProps & { values: HorizontalCellItemProps[] };

type Story = StoryFn<HorizontalCellStoryProps>;

export const Playground: Story = ({ values, ...args }: HorizontalCellStoryProps) => {
  const platform = usePlatform();
  return (
    <Group>
      <Flex>
        {values.map((value) => {
          return (
            <HorizontalCell key={value.id} title={value.title} {...args}>
              <Image size={platform === 'ios' ? 64 : 56} borderRadius="l" src={value.icon} />
            </HorizontalCell>
          );
        })}
      </Flex>
    </Group>
  );
};

Playground.args = {
  values: [
    {
      id: 1,
      title: 'Промокот',
      icon: getAvatarUrl('app_promokot'),
    },
    {
      id: 2,
      title: 'Разделите счёт',
      icon: getAvatarUrl('app_split_bill'),
    },
    {
      id: 3,
      title: 'Рассылки',
      icon: getAvatarUrl('app_emails'),
    },
    {
      id: 4,
      title: 'Тексты песен',
      icon: getAvatarUrl('app_lyrics'),
    },
  ],
};

Playground.decorators = [withSinglePanel, withVKUILayout];

export const SkeletonExample: Story = () => (
  <Group layoutMode="card" separator="hide" aria-busy>
    <Flex>
      {[1, 2, 3, 4].map((item) => (
        <HorizontalCell key={item} title={<Skeleton width={48} />}>
          <Skeleton
            width={56}
            height={56}
            borderRadius="var(--vkui--size_border_radius--regular)"
          />
        </HorizontalCell>
      ))}
    </Flex>
  </Group>
);

SkeletonExample.decorators = [withSinglePanel, withVKUILayout];
