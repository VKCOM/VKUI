import { useState } from 'react';
import {
  Icon16Dropdown,
  Icon24Done,
  Icon28AddOutline,
  Icon28SettingsOutline,
  Icon28UsersOutline,
} from '@vkontakte/icons';
import { noop } from '@vkontakte/vkjs';
import { ComponentPlayground, type ComponentPlaygroundProps } from '@vkui-e2e/playground-helpers';
import { ViewWidth, type ViewWidthType } from '../../lib/adaptivity';
import { AdaptivityProvider } from '../AdaptivityProvider/AdaptivityProvider';
import { AppRoot } from '../AppRoot/AppRoot';
import { ConfigProvider } from '../ConfigProvider/ConfigProvider';
import { Epic } from '../Epic/Epic';
import { Panel } from '../Panel/Panel';
import { PanelHeader } from '../PanelHeader/PanelHeader';
import { PanelHeaderBack } from '../PanelHeaderBack/PanelHeaderBack';
import { PanelHeaderButton } from '../PanelHeaderButton/PanelHeaderButton';
import { PanelHeaderContent } from '../PanelHeaderContent/PanelHeaderContent';
import { SimpleCell } from '../SimpleCell/SimpleCell';
import { SplitCol } from '../SplitCol/SplitCol';
import { SplitLayout } from '../SplitLayout/SplitLayout';
import { Tabbar } from '../Tabbar/Tabbar';
import { TabbarItem } from '../TabbarItem/TabbarItem';
import { View } from '../View/View';
import { PanelHeaderContext, type PanelHeaderContextProps } from './PanelHeaderContext';

export const PanelHeaderContextPlayground = (props: ComponentPlaygroundProps) => {
  return (
    <ComponentPlayground {...props}>
      {(props: PanelHeaderContextProps) => (
        <SplitLayout center header={<PanelHeader delimiter="none" />}>
          <SplitCol
            width="100%"
            maxWidth="560px"
            stretchedOnMobile
            autoSpaced
            style={{ height: 600 }}
          >
            <View activePanel="context2">
              <Panel id="context2">
                <PanelHeader
                  before={<PanelHeaderBack onClick={noop} hideLabelOnVKCom hideLabelOnIOS />}
                  after={
                    <PanelHeaderButton onClick={noop}>
                      <Icon28AddOutline />
                    </PanelHeaderButton>
                  }
                >
                  <PanelHeaderContent
                    aside={
                      <Icon16Dropdown
                        style={{
                          transform: `rotate('180deg'})`,
                        }}
                      />
                    }
                  >
                    Communities
                  </PanelHeaderContent>
                </PanelHeader>
                <PanelHeaderContext {...props} opened>
                  <SimpleCell
                    before={<Icon28UsersOutline />}
                    after={<Icon24Done fill="var(--vkui--color_icon_accent)" />}
                    onClick={noop}
                    data-mode="all"
                  >
                    Communities
                  </SimpleCell>
                  <SimpleCell before={<Icon28SettingsOutline />} onClick={noop} data-mode="managed">
                    Managed Communities
                  </SimpleCell>
                </PanelHeaderContext>
              </Panel>
            </View>
          </SplitCol>
        </SplitLayout>
      )}
    </ComponentPlayground>
  );
};

export const PanelHeaderContextInEpic = ({
  viewWidth = ViewWidth.MOBILE,
}: {
  viewWidth?: ViewWidthType;
} = {}) => {
  const [opened, setOpened] = useState(true);

  return (
    <ConfigProvider platform="ios">
      <AdaptivityProvider viewWidth={viewWidth}>
        <AppRoot safeAreaInsets={{ left: 32, right: 16 }} dir="rtl">
          <Epic
            activeStory="main"
            tabbar={
              <>
                <Tabbar data-testid="tabbar" style={{ insetInline: '10%', inlineSize: 'auto' }}>
                  <TabbarItem href="#other-section" label="Other section" />
                </Tabbar>
                <Tabbar style={{ display: 'none' }} />
              </>
            }
          >
            <View id="main" activePanel="panel">
              <Panel id="panel">
                <PanelHeader>Header</PanelHeader>
                <PanelHeaderContext
                  data-testid="panel-header-context"
                  opened={opened}
                  onClose={() => setOpened(false)}
                >
                  <SimpleCell data-testid="menu-item">Menu item</SimpleCell>
                </PanelHeaderContext>
              </Panel>
            </View>
          </Epic>
        </AppRoot>
      </AdaptivityProvider>
    </ConfigProvider>
  );
};

export const PanelHeaderContextInScrollContainer = () => (
  <ConfigProvider platform="ios">
    <AdaptivityProvider viewWidth={ViewWidth.MOBILE}>
      <AppRoot>
        <div
          data-testid="scroll-container"
          style={{ width: '100%', height: 240, overflow: 'auto', transform: 'translate(0)' }}
        >
          <Panel>
            <PanelHeader data-testid="scroll-container-header">Header</PanelHeader>
            <PanelHeaderContext data-testid="scroll-container-menu" opened onClose={noop}>
              <SimpleCell>Menu item</SimpleCell>
            </PanelHeaderContext>
          </Panel>
        </div>
      </AppRoot>
    </AdaptivityProvider>
  </ConfigProvider>
);

export const PanelHeaderContextOnDesktop = () => {
  const [opened, setOpened] = useState(true);

  return (
    <ConfigProvider platform="vkcom">
      <AdaptivityProvider viewWidth={ViewWidth.DESKTOP}>
        <AppRoot>
          <Panel>
            <PanelHeader>Header</PanelHeader>
            <PanelHeaderContext opened={opened} onClose={() => setOpened(false)}>
              <SimpleCell>Menu item</SimpleCell>
            </PanelHeaderContext>
            <div style={{ height: '200vh' }} />
          </Panel>
          <a href="#outside-destination" style={{ position: 'fixed', insetBlockEnd: 0 }}>
            Outside link
          </a>
        </AppRoot>
      </AdaptivityProvider>
    </ConfigProvider>
  );
};
