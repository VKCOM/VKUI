'use client';

import { noop } from '@vkontakte/vkjs';
import { Avatar, Box, Panel, PanelHeader, PanelHeaderClose, View } from '../../../src';

export const PanelHeaderPreview = () => {
  return (
    <View
      id="main"
      activePanel="panel1"
      style={{
        minWidth: 400,
        maxWidth: 600,
      }}
    >
      <Panel id="panel1">
        <PanelHeader before={<PanelHeaderClose onClick={noop} />} after={<Avatar size={36} />}>
          Стартовый экран
        </PanelHeader>
        <Box padding="system">PanelHeader c before PanelHeaderClose и after Avatar</Box>
      </Panel>
    </View>
  );
};
