import * as React from 'react';
import type { Meta, StoryFn } from '@storybook/react';
import { CanvasFullLayout, DisableCartesianParam } from '../../storybook/constants';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import { Box } from '../Box/Box';
import { Button } from '../Button/Button';
import { Popper, type PopperProps } from './Popper';

const story: Meta<PopperProps> = {
  title: 'Modals/Popper',
  component: Popper,
  parameters: createStoryParameters('Popper', CanvasFullLayout, DisableCartesianParam),
  tags: ['Модальные окна'],
};

export default story;

export const Playground: StoryFn<PopperProps> = (args: PopperProps) => {
  const [shown, setShown] = React.useState(args.shown || false);

  const buttonRef = React.useRef(null);
  return (
    <React.Fragment>
      <Button getRootRef={buttonRef} onClick={() => setShown(!shown)}>
        {shown ? 'Закрыть' : 'Открыть'}
      </Button>
      {shown && (
        <Popper usePortal={false} offsetByMainAxis={8} {...args} targetRef={buttonRef}>
          <Box padding="system">Привет</Box>
        </Popper>
      )}
    </React.Fragment>
  );
};
