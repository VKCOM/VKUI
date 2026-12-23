import * as React from 'react';
import type { Meta, StoryFn } from '@storybook/react';
import { Icon16Clear, Icon28AddOutline, Icon28DeleteOutline } from '@vkontakte/icons';
import { DisableCartesianParam } from '../../storybook/constants';
import { getAvatarUrl } from '../../testing/mock';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import { Avatar } from '../Avatar/Avatar';
import { Box } from '../Box/Box';
import { Button } from '../Button/Button';
import { CellButton } from '../CellButton/CellButton';
import { Checkbox } from '../Checkbox/Checkbox';
import { Flex } from '../Flex/Flex';
import { FormItem } from '../FormItem/FormItem';
import { FormLayoutGroup } from '../FormLayoutGroup/FormLayoutGroup';
import { Group } from '../Group/Group';
import { IconButton } from '../IconButton/IconButton';
import { Input } from '../Input/Input';
import { Text } from '../Typography/Text/Text';
import { Popover, type PopoverOnShownChange, type PopoverProps } from './Popover';
import { usePopover } from './usePopover';

const story: Meta<PopoverProps> = {
  title: 'Modals/Popover',
  component: Popover,
  parameters: createStoryParameters('Popover', DisableCartesianParam),
  tags: ['Модальные окна'],
};

export default story;

type Story = StoryFn<PopoverProps>;

export const Playground: Story = (args: PopoverProps) => (
  <Popover
    trigger="hover"
    placement="bottom"
    role="tooltip"
    aria-describedby="tooltip-1"
    content={
      <Box padding="system">
        <Text>Привет</Text>
      </Box>
    }
    {...args}
  >
    <Button id="tooltip-1" mode="outline">
      Наведи на меня
    </Button>
  </Popover>
);

export const Modal: Story = (args: PopoverProps) => (
  <Popover
    {...args}
    modal
    trigger="click"
    placement="bottom"
    role="dialog"
    aria-labelledby="popover-with-backdrop-trigger"
    content={<Box padding="m">Содержимое Popover</Box>}
  >
    <Button id="popover-with-backdrop-trigger">Открыть Popover с подложкой</Button>
  </Popover>
);

export const NestedModal: Story = () => (
  <Popover
    modal
    placement="bottom"
    role="dialog"
    aria-labelledby="parent-popover-trigger"
    content={
      <Box padding="m">
        <Popover
          modal
          placement="bottom"
          role="dialog"
          aria-labelledby="nested-popover-trigger"
          content={<Box padding="m">Содержимое вложенного Popover</Box>}
        >
          <Button id="nested-popover-trigger">Открыть вложенный Popover</Button>
        </Popover>
      </Box>
    }
  >
    <Button id="parent-popover-trigger">Открыть Popover</Button>
  </Popover>
);

export const ModalWithUsePopover: Story = () => {
  const { anchorRef, anchorProps, popover } = usePopover<HTMLButtonElement>({
    'modal': true,
    'placement': 'bottom',
    'role': 'dialog',
    'aria-labelledby': 'hook-modal-trigger',
    'content': <Box padding="m">Содержимое Popover</Box>,
  });

  return (
    <>
      <Button id="hook-modal-trigger" getRootRef={anchorRef} {...anchorProps}>
        Открыть Popover с подложкой
      </Button>
      {popover}
    </>
  );
};

export const NestedModalWithUsePopover: Story = () => {
  const nested = usePopover<HTMLButtonElement>({
    'modal': true,
    'placement': 'bottom',
    'role': 'dialog',
    'aria-labelledby': 'hook-nested-trigger',
    'content': <Box padding="m">Содержимое вложенного Popover</Box>,
  });
  const parent = usePopover<HTMLButtonElement>({
    'modal': true,
    'placement': 'bottom',
    'role': 'dialog',
    'aria-labelledby': 'hook-parent-trigger',
    'content': (
      <Box padding="m">
        <Button id="hook-nested-trigger" getRootRef={nested.anchorRef} {...nested.anchorProps}>
          Открыть вложенный Popover
        </Button>
        {nested.popover}
      </Box>
    ),
  });

  return (
    <>
      <Button id="hook-parent-trigger" getRootRef={parent.anchorRef} {...parent.anchorProps}>
        Открыть Popover
      </Button>
      {parent.popover}
    </>
  );
};

function PopoverWithTriggerHover() {
  return (
    <Popover
      trigger="hover"
      placement="bottom"
      role="tooltip"
      aria-describedby="tooltip-1"
      content={
        <Box padding="system">
          <Text>Привет</Text>
        </Box>
      }
    >
      <Button id="tooltip-1" mode="outline">
        Наведи на меня
      </Button>
    </Popover>
  );
}

function PopoverWithTriggerClick() {
  return (
    <Popover
      noStyling
      trigger="click"
      id="menupopup"
      role="dialog"
      aria-labelledby="menubutton"
      content={({ onClose }) => (
        <Group mode="card">
          <CellButton role="menuitem" before={<Icon28AddOutline />} onClick={onClose}>
            Добавить
          </CellButton>
          <CellButton
            role="menuitem"
            before={<Icon28DeleteOutline />}
            appearance="negative"
            onClick={onClose}
          >
            Удалить
          </CellButton>
        </Group>
      )}
    >
      <Button id="menubutton" aria-controls="menupopup" mode="outline">
        Нажми на меня
      </Button>
    </Popover>
  );
}

function PopoverWithTriggerFocus() {
  return (
    <Popover
      trigger="focus"
      role="dialog"
      aria-describedby="dialog-2"
      content={({ onClose }) => (
        <FormLayoutGroup>
          <FormItem top="Имя">
            <Input />
          </FormItem>
          <FormItem top="Фамилия">
            <Input />
          </FormItem>
          <FormItem top="Соглашение">
            <Checkbox name="agreement">Согласен</Checkbox>
          </FormItem>
          <FormItem>
            <Button onClick={onClose}>Отправить</Button>
          </FormItem>
        </FormLayoutGroup>
      )}
    >
      <Button id="dialog-2" mode="outline">
        Сфокусируйся на меня через Tab (или клик)
      </Button>
    </Popover>
  );
}

function PopoverWithAllTriggers() {
  return (
    <Popover
      trigger={['click', 'hover', 'focus']}
      placement="right"
      role="tooltip"
      aria-describedby="tooltip-3"
      content={
        <Box padding="system">
          <Avatar src={getAvatarUrl('app_promokot')} alt="Cat" />
        </Box>
      }
    >
      <Button id="tooltip-3" mode="outline">
        Нажми или наведи или сфокусируйся на меня
      </Button>
    </Popover>
  );
}

function PopoverWithTriggerManual() {
  const [shown, setShown] = React.useState(false);

  const handleShownChange: PopoverOnShownChange = React.useCallback((value, reason) => {
    if (!value) {
      switch (reason) {
        case 'callback':
        case 'escape-key':
        case 'click-outside':
          setShown(false);
          break;
        default:
          break;
      }
    }
  }, []);

  return (
    <Popover
      trigger="manual"
      shown={shown}
      role="dialog"
      aria-describedby="dialog-3"
      content={({ onClose }) => (
        <Flex style={{ position: 'relative', width: 180, height: 100 }}>
          <div style={{ position: 'absolute', top: 0, right: 0 }}>
            <IconButton aria-label="Close dialog" onClick={onClose}>
              <Icon16Clear />
            </IconButton>
          </div>
          <div style={{ margin: 'auto', textAlign: 'center' }}>
            The cake
            <br />
            is
            <br />a lie
          </div>
        </Flex>
      )}
      onShownChange={handleShownChange}
    >
      <Button id="dialog-3" onClick={() => setShown((prev) => !prev)}>
        Я переключаю состояние через useState
      </Button>
    </Popover>
  );
}

export const Example: Story = () => {
  return (
    <Flex margin="auto" direction="column" align="start" gap="2xl">
      <PopoverWithTriggerHover />
      <PopoverWithTriggerClick />
      <PopoverWithTriggerFocus />
      <PopoverWithAllTriggers />
      <PopoverWithTriggerManual />
    </Flex>
  );
};

Example.parameters = {
  liveCodeEditor: {
    scope: {
      PopoverWithTriggerHover,
      PopoverWithAllTriggers,
      PopoverWithTriggerManual,
      PopoverWithTriggerClick,
      PopoverWithTriggerFocus,
    },
  },
};
