import * as React from 'react';
import type { TabsProps } from './Tabs';

/* eslint-disable jsdoc/require-jsdoc */
export interface TabsContextProps {
  layoutFillMode: NonNullable<TabsProps['layoutFillMode']>;
  withScrollToSelectedTab: TabsProps['withScrollToSelectedTab'];
  scrollBehaviorToSelectedTab: NonNullable<TabsProps['scrollBehaviorToSelectedTab']>;
}
/* eslint-enable jsdoc/require-jsdoc */

export const TabsContext = React.createContext<TabsContextProps>({
  layoutFillMode: 'auto',
  withScrollToSelectedTab: false,
  scrollBehaviorToSelectedTab: 'nearest',
});
