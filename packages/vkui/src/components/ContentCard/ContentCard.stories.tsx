import type { Meta, StoryFn } from '@storybook/react';
import { CanvasFullLayout, DisableCartesianParam } from '../../storybook/constants';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import { Box } from '../Box/Box';
import { Card } from '../Card/Card';
import { Skeleton } from '../Skeleton/Skeleton';
import { ContentCard, type ContentCardProps } from './ContentCard';

const story: Meta<ContentCardProps> = {
  title: 'Data Display/ContentCard',
  component: ContentCard,
  parameters: createStoryParameters('ContentCard', CanvasFullLayout, DisableCartesianParam),
  argTypes: {
    disabled: {
      control: { type: 'boolean' },
    },
  },
  tags: ['Отображение данных'],
};

export default story;

export const Playground: StoryFn<ContentCardProps> = (props: ContentCardProps) => (
  <ContentCard {...props} />
);

Playground.args = {
  src: 'https://images.unsplash.com/photo-1603988492906-4fb0fb251cf8?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=crop&w=1600&q=80',
  overTitle: 'unsplash',
  title: 'brown and gray mountains under blue sky during daytime photo',
  description: 'Mountain changji',
  caption: 'Photo by Siyuan on Unsplash',
  maxHeight: 150,
};

export const SkeletonExample: StoryFn = () => (
  <Card Component="div" mode="outline" style={{ width: 300, overflow: 'hidden' }} aria-busy>
    <Skeleton width="100%" height={150} borderRadius={0} />
    <Box padding="system">
      <Skeleton width={80} />
      <Skeleton width="100%" />
      <Skeleton width="75%" />
    </Box>
  </Card>
);
