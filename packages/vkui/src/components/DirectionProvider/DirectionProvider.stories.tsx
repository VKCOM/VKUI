import { type Meta, type StoryFn } from '@storybook/react';
import { useConfigDirection } from '../../hooks/useConfigDirection';
import { CanvasFullLayout, DisableCartesianParam } from '../../storybook/constants';
import { Box } from '../Box/Box';
import { Flex } from '../Flex/Flex';
import { DirectionProvider, type DirectionProviderProps } from './DirectionProvider';

const story: Meta<DirectionProviderProps> = {
  title: 'Configuration/DirectionProvider',
  component: DirectionProvider,
  parameters: { ...CanvasFullLayout, ...DisableCartesianParam },
  tags: ['Конфигурация'],
};

export default story;

const Fixture = () => {
  const dir = useConfigDirection();

  return (
    <Flex dir={dir}>
      <Box padding="system">1</Box>
      <Box padding="system">2</Box>
      <Box padding="system">3</Box>
    </Flex>
  );
};

export const Playground: StoryFn<DirectionProviderProps> = (args: DirectionProviderProps) => {
  return (
    <DirectionProvider {...args}>
      <Fixture />
    </DirectionProvider>
  );
};

Playground.parameters = {
  liveCodeEditor: {
    scope: { Fixture },
  },
};
