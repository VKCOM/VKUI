import type { Meta, StoryFn } from '@storybook/react';
import { CanvasFullLayout, DisableCartesianParam } from '../../storybook/constants';
import { getAvatarUrl } from '../../testing/mock';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import { Group } from '../Group/Group';
import { Skeleton } from '../Skeleton/Skeleton';
import { Image, type ImageProps } from './Image';

const story: Meta<ImageProps> = {
  title: 'Data Display/Image',
  component: Image,
  parameters: createStoryParameters('Image', CanvasFullLayout, DisableCartesianParam),
  argTypes: {
    filter: {
      control: { type: 'select' },
      options: ['blur', 'contrast', 'grayscale', 'hue-rotate', 'drop-shadow'],
      mapping: {
        'blur': 'blur(5px)',
        'contrast': 'contrast(200%)',
        'grayscale': 'grayscale(80%)',
        'hue-rotate': 'hue-rotate(90deg)',
        'drop-shadow': 'drop-shadow(16px 16px 20px red) invert(75%)',
      },
    },
  },
  tags: ['Отображение данных'],
};

export default story;

export const Playground: StoryFn<ImageProps> = (props: ImageProps) => <Image {...props} />;

Playground.args = {
  src: getAvatarUrl('app_shorm_online'),
  alt: 'Приложение шторм онлайн',
};

export const SkeletonExample: StoryFn = () => (
  <Group layoutMode="card" separator="hide">
    <Skeleton
      width={96}
      height={96}
      borderRadius="var(--vkui--size_border_radius--regular)"
      aria-label="Изображение загружается"
    />
  </Group>
);
