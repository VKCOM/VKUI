import { createCartesianDecorator } from '@project-tools/storybook-addon-cartesian';
import type { Meta, StoryFn } from '@storybook/react';
import { CanvasFullLayout } from '../../storybook/constants';
import { getAvatarUrl } from '../../testing/mock';
import { createFieldWithPresets } from '../../testing/presets';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import { Avatar } from '../Avatar/Avatar';
import { Group } from '../Group/Group';
import { Skeleton } from '../Skeleton/Skeleton';
import { UsersStack } from '../UsersStack/UsersStack';
import { MiniInfoCell, type MiniInfoCellProps } from './MiniInfoCell';

const story: Meta<MiniInfoCellProps> = {
  title: 'Data Display/MiniInfoCell',
  component: MiniInfoCell,
  parameters: createStoryParameters('MiniInfoCell', CanvasFullLayout),
  decorators: [createCartesianDecorator(() => story.argTypes)],
  argTypes: {
    before: createFieldWithPresets({
      iconSizes: ['20'],
      requiredIcons: ['Icon20ArticleOutline'],
      sizeIconsCount: 10,
    }),
    after: createFieldWithPresets({
      iconSizes: [],
      additionalPresets: {
        UsersStack: (
          <UsersStack
            size="s"
            photos={[getAvatarUrl(), getAvatarUrl(), getAvatarUrl(), getAvatarUrl()]}
          />
        ),
        Avatar: <Avatar size={24} src={getAvatarUrl()} />,
      },
    }),
  },
  tags: ['Отображение данных'],
};

export default story;

type Story = StoryFn<MiniInfoCellProps>;

export const Playground: Story = (props: MiniInfoCellProps) => <MiniInfoCell {...props} />;

Playground.args = {
  before: 'Icon20ArticleOutline',
  children:
    'ВКонтакте начинался как сайт для выпускников вузов, а сейчас это огромная экосистема с безграничными возможностями и миллионами пользователей.',
};

export const SkeletonExample: Story = () => (
  <Group layoutMode="card" separator="hide">
    <MiniInfoCell before={<Skeleton width={20} height={20} borderRadius="50%" />} aria-busy>
      <Skeleton width={220} />
    </MiniInfoCell>
  </Group>
);
