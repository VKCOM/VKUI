import * as React from 'react';
import type { Meta, StoryFn } from '@storybook/react';
import { type CustomModalProps, type OpenModalPageProps } from '../../hooks/useModalManager';
import { ModalWrapper } from '../../storybook/ModalWrapper';
import { CanvasFullLayout, DisableCartesianParam } from '../../storybook/constants';
import { multiplyText } from '../../testing/mock';
import { Box } from '../Box/Box';
import { Button } from '../Button/Button';
import { Checkbox } from '../Checkbox/Checkbox';
import { Flex } from '../Flex/Flex';
import { Group } from '../Group/Group';
import { Input } from '../Input/Input';
import { ModalPage } from '../ModalPage/ModalPage';
import { ModalPageHeader } from '../ModalPageHeader/ModalPageHeader';
import { Placeholder } from '../Placeholder/Placeholder';
import { SimpleCell } from '../SimpleCell/SimpleCell';
import { Spinner } from '../Spinner/Spinner';
import { ModalRoot } from './ModalRoot';
import type { ModalRootProps } from './types';

const MODAL_ROOT_WITH_AUTO_FOCUS = 'modal-root-with-auto-focus';

const modalsPayload = {
  1: {
    id: 1 as const,
    title: 'Длинный текст',
    subtitle: 'settlingHeight={50}',
  },
  2: {
    id: 2 as const,
    title: 'Короткий текст',
    subtitle: 'settlingHeight={50}',
  },
  3: {
    id: 3 as const,
    title: 'Длинный текст',
    subtitle: 'dynamicContentHeight',
  },
  4: {
    id: 4 as const,
    title: 'Короткий текст',
    subtitle: 'dynamicContentHeight',
  },
};

const modalIds = [1, 2, 3, 4] as const;

const story: Meta<ModalRootProps> = {
  title: 'Utils/ModalRoot',
  component: ModalRoot,
  parameters: {
    ...CanvasFullLayout,
    ...DisableCartesianParam,
    liveCodeEditor: {
      scope: {
        MODAL_ROOT_WITH_AUTO_FOCUS,
        modalsPayload,
        modalIds,
        ModalWrapper,
      },
    },
  },
  tags: ['Утилиты'],
};

export default story;

type Story = StoryFn<ModalRootProps>;

export const Managing: Story = () => {
  const [withHeader, setWithHeader] = React.useState(false);
  const header = withHeader ? <ModalPageHeader>Header</ModalPageHeader> : null;

  const [activeModal, setActiveModal] = React.useState<string | null>(null);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    const { id } = event.currentTarget.dataset;
    if (id) {
      setActiveModal(id);
    }
  };

  const renderNavigationCell = (i: 1 | 2 | 3 | 4) => (
    <SimpleCell
      key={i}
      chevron="always"
      data-id={modalsPayload[i].id}
      before={modalsPayload[i].id}
      subtitle={modalsPayload[i].subtitle}
      onClick={handleClick}
      disabled={activeModal === String(i)}
    >
      {modalsPayload[i].title}
    </SimpleCell>
  );

  const renderNavigationButtonGroup = () => (
    <Flex margin="auto" gap={8} justify="space-between">
      {modalIds.map((i) => (
        <Button
          key={i}
          appearance="neutral"
          data-id={modalsPayload[i].id}
          onClick={handleClick}
          disabled={activeModal === String(i)}
        >
          {modalsPayload[i].id}
        </Button>
      ))}
    </Flex>
  );
  return (
    <>
      <Checkbox name="header" onChange={(event) => setWithHeader(event.target.checked)}>
        Включить шапку
      </Checkbox>
      {modalIds.map(renderNavigationCell)}
      <ModalRoot activeModal={activeModal} onClose={() => setActiveModal(null)}>
        <ModalPage id="1" settlingHeight={50} header={header}>
          {renderNavigationButtonGroup()}
          <Box padding="system">{multiplyText('Lorem ipsum', 400)}</Box>
        </ModalPage>
        <ModalPage id="2" settlingHeight={50} header={header}>
          {renderNavigationButtonGroup()}
          <Box padding="system">{multiplyText('Lorem ipsum', 5)}</Box>
        </ModalPage>
        <ModalPage id="3" dynamicContentHeight header={header}>
          {renderNavigationButtonGroup()}
          <Box padding="system">{multiplyText('Lorem ipsum', 400)}</Box>
        </ModalPage>
        <ModalPage id="4" dynamicContentHeight header={header}>
          {renderNavigationButtonGroup()}
          <Box padding="system">{multiplyText('Lorem ipsum', 5)}</Box>
        </ModalPage>
      </ModalRoot>
    </>
  );
};

Managing.parameters = {
  centered: false,
};

const CustomModal = ({ modalProps }: CustomModalProps<OpenModalPageProps>) => {
  const [isLoading, setIsLoading] = React.useState(true);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => {
    timer.current = setTimeout(() => {
      setIsLoading(false);
    }, 2000);
    return () => {
      clearTimeout(timer.current);
    };
  }, []);
  return (
    <ModalPage dynamicContentHeight {...modalProps}>
      <div className="SelectModal">
        {isLoading && <Spinner />}
        {!isLoading && <Placeholder>Loaded</Placeholder>}
      </div>
    </ModalPage>
  );
};

export const ModalDynamicHeight: Story = () => {
  return <ModalWrapper type="page" customModal={CustomModal} />;
};

ModalDynamicHeight.parameters = {
  liveCodeEditor: {
    scope: { CustomModal },
  },
};

export const ModalRootAutoFocus: Story = () => {
  const [activeModal, setActiveModal] = React.useState<string | null>(MODAL_ROOT_WITH_AUTO_FOCUS);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleOpen = React.useCallback((id: string) => {
    if (id === MODAL_ROOT_WITH_AUTO_FOCUS && inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const onClose = React.useCallback(() => {
    setActiveModal(null);
  }, []);

  const modal = (
    <ModalRoot activeModal={activeModal} onClose={onClose} onOpened={handleOpen}>
      <ModalPage id={MODAL_ROOT_WITH_AUTO_FOCUS}>
        <Group>
          <Input getRef={inputRef} />
        </Group>
      </ModalPage>
    </ModalRoot>
  );
  return (
    <Placeholder stretched>
      <Button onClick={() => setActiveModal(MODAL_ROOT_WITH_AUTO_FOCUS)}>Открыть</Button>
      {modal}
    </Placeholder>
  );
};

export const ModalPageAutoFocus: Story = () => {
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleOpen = React.useCallback(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const CustomModal = React.useCallback(
    ({ modalProps }: CustomModalProps<OpenModalPageProps>) => {
      return (
        <ModalPage onOpened={handleOpen} {...modalProps}>
          <Group>
            <Input getRef={inputRef} />
          </Group>
        </ModalPage>
      );
    },
    [handleOpen],
  );
  return <ModalWrapper type="page" customModal={CustomModal} />;
};
