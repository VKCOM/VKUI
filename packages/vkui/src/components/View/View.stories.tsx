import * as React from 'react';
import type { Meta, StoryFn } from '@storybook/react';
import { CanvasFullLayout, DisableCartesianParam } from '../../storybook/constants';
import { getRandomUsers } from '../../testing/mock';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import { Alert } from '../Alert/Alert';
import { Avatar } from '../Avatar/Avatar';
import { Box } from '../Box/Box';
import { CellButton } from '../CellButton/CellButton';
import { ConfigProviderOverride } from '../ConfigProvider/ConfigProviderOverride';
import { FormItem } from '../FormItem/FormItem';
import { Gallery } from '../Gallery/Gallery';
import { Group } from '../Group/Group';
import { Header } from '../Header/Header';
import { HorizontalCell } from '../HorizontalCell/HorizontalCell';
import { HorizontalScroll } from '../HorizontalScroll/HorizontalScroll';
import { Input } from '../Input/Input';
import { Panel } from '../Panel/Panel';
import { PanelHeader } from '../PanelHeader/PanelHeader';
import { PanelHeaderBack } from '../PanelHeaderBack/PanelHeaderBack';
import { Placeholder } from '../Placeholder/Placeholder';
import { WriteBar } from '../WriteBar/WriteBar';
import { View, type ViewProps } from './View';

const story: Meta<ViewProps> = {
  title: 'Navigation/View',
  component: View,
  parameters: createStoryParameters('View', CanvasFullLayout, DisableCartesianParam, {
    liveCodeEditor: {
      scope: {
        MainPanelContent,
        ProfilePanelContent,
        SettingsPanelContent,
        ConfigProviderOverride,
      },
    },
  }),
  tags: ['Навигация'],
};

export default story;

function MainPanelContent({ onProfileClick }: { onProfileClick: VoidFunction }) {
  return (
    <React.Fragment>
      <PanelHeader>Main</PanelHeader>
      <Group>
        <CellButton onClick={onProfileClick}>Профиль</CellButton>
      </Group>
    </React.Fragment>
  );
}

function ProfilePanelContent({
  onSettingsClick,
  onBack,
}: {
  onSettingsClick: VoidFunction;
  onBack: VoidFunction;
}) {
  return (
    <React.Fragment>
      <PanelHeader before={<PanelHeaderBack onClick={onBack} />}>Профиль</PanelHeader>
      <Group>
        <Placeholder>Теперь свайпните от левого края направо, чтобы вернуться</Placeholder>
        <Box
          padding="system"
          style={{ height: 50, background: '#eee' }}
          data-vkui-swipe-back={false}
        >
          Здесь свайпбек отключен
        </Box>
      </Group>
      <Group>
        <CellButton onClick={onSettingsClick}>Настройки</CellButton>
      </Group>
      <Group
        header={<Header>Gallery</Header>}
        description="Полностью блокирует свайпбэк (за счёт event.stopPropagation() на onStartX компонента Touch)"
      >
        <Gallery slideWidth="90%" bullets="dark">
          <div style={{ backgroundColor: 'var(--vkui--color_background_negative)' }} />
          <img src="https://placebear.com/1024/640" style={{ display: 'block' }} />
          <div style={{ backgroundColor: 'var(--vkui--color_background_accent)' }} />
        </Gallery>
      </Group>
      <Group
        header={<Header>HorizontalScroll</Header>}
        description="Свайпбэк срабатывает либо если мы тянем за левый край экрана, либо если позиция горизонтального скролла равна нулю"
      >
        <HorizontalScroll>
          {getRandomUsers(15).map((user) => (
            <HorizontalCell key={user.id} size="s" title={user.first_name}>
              <Avatar size={56} src={user.photo_100} />
            </HorizontalCell>
          ))}
        </HorizontalScroll>
      </Group>
      <Group
        header={<Header>WriteBar</Header>}
        description="Свайпбэк не мешает фокусироваться на элементах форм"
      >
        <WriteBar />
      </Group>
    </React.Fragment>
  );
}

function SettingsPanelContent({
  name,
  onChangeName,
  onBack,
}: {
  name: string;
  onChangeName: (val: string) => void;
  onBack: VoidFunction;
}) {
  const handleNameChange: React.ChangeEventHandler<HTMLInputElement> = React.useCallback(
    (event) => {
      onChangeName(event.target.value.trim());
    },
    [onChangeName],
  );

  return (
    <React.Fragment>
      <PanelHeader before={<PanelHeaderBack onClick={onBack} />}>Настройки</PanelHeader>
      <Group>
        <Placeholder>Пример с блокированием свайпбека пока не будет выполнено условие</Placeholder>
        <FormItem htmlFor="name" top="Имя">
          <Input id="name" value={name} onChange={handleNameChange} />
        </FormItem>
      </Group>
    </React.Fragment>
  );
}

export const SwipeBlockExample: StoryFn<ViewProps> = () => {
  const [history, setHistory] = React.useState(['main']);
  const activePanel = history[history.length - 1];

  const go = React.useCallback((panel: string) => {
    setHistory((prevHistory) => [...prevHistory, panel]);
  }, []);
  const goBack = React.useCallback(() => {
    setHistory((prevHistory) => prevHistory.slice(0, -1));
  }, []);

  const handleProfileClick = React.useCallback(() => go('profile'), [go]);
  const handleSettingsClick = React.useCallback(() => go('settings'), [go]);

  const [userName, setUserName] = React.useState('');
  const [popoutWithRestriction, setPopoutWithRestriction] = React.useState<React.ReactNode | null>(
    null,
  );

  const validateUserName = React.useCallback(() => {
    if (userName !== '') {
      return true;
    }

    setPopoutWithRestriction(
      <Alert
        title="Поле Имя не заполнено"
        description="Пожалуйста, заполните его."
        onClosed={() => setPopoutWithRestriction(null)}
      />,
    );

    return false;
  }, [userName]);

  const handleSwipeBackStartForPreventIfNeeded = React.useCallback(
    (activePanel: string | null) => {
      if (activePanel === 'settings') {
        const isValid = validateUserName();
        return isValid ? undefined : 'prevent';
      }
      return;
    },
    [validateUserName],
  );

  const handleBackForPreventIfNeeded = React.useCallback(() => {
    if (validateUserName()) {
      goBack();
    }
  }, [validateUserName, goBack]);

  return (
    <ConfigProviderOverride platform="ios" isWebView>
      <View
        history={history}
        activePanel={activePanel}
        onSwipeBackStart={handleSwipeBackStartForPreventIfNeeded}
        onSwipeBack={goBack}
      >
        <Panel id="main">
          <MainPanelContent onProfileClick={handleProfileClick} />
        </Panel>
        <Panel id="profile">
          <ProfilePanelContent onSettingsClick={handleSettingsClick} onBack={goBack} />
        </Panel>
        <Panel id="settings">
          <SettingsPanelContent
            name={userName}
            onChangeName={setUserName}
            onBack={handleBackForPreventIfNeeded}
          />
        </Panel>
      </View>
      {popoutWithRestriction}
    </ConfigProviderOverride>
  );
};
