import * as React from 'react';
import { Icon16Dropdown, Icon20PictureOutline } from '@vkontakte/icons';
import { noop } from '@vkontakte/vkjs';
import { ComponentPlayground, type ComponentPlaygroundProps } from '@vkui-e2e/playground-helpers';
import type { HasChildren } from '../../types';
import { Badge } from '../Badge/Badge';
import { Counter } from '../Counter/Counter';
import { HorizontalScroll } from '../HorizontalScroll/HorizontalScroll';
import { TabsItem, type TabsItemProps } from '../TabsItem/TabsItem';
import { Tabs, type TabsProps } from './Tabs';
const Unscrollable = ({
  status,
  children,
}: HasChildren & {
  status?: TabsItemProps['status'] | undefined;
}) => {
  return (
    <React.Fragment>
      <TabsItem
        onClick={noop}
        before={<Icon20PictureOutline />}
        status={status}
        after={<Icon16Dropdown />}
        selected
      >
        Новости
      </TabsItem>
      <TabsItem
        onClick={noop}
        before={<Icon20PictureOutline />}
        status={status}
        after={<Icon16Dropdown />}
      >
        Интересное
      </TabsItem>
      {children}
    </React.Fragment>
  );
};

const Scrollable = ({ disabled }: { disabled?: boolean }) => {
  return (
    <React.Fragment>
      <HorizontalScroll arrowSize="m">
        <TabsItem onClick={noop} disabled={disabled}>
          Сообщества
        </TabsItem>
        <TabsItem
          onClick={noop}
          before={<Icon20PictureOutline />}
          after={<Icon16Dropdown />}
          selected
          disabled={disabled}
        >
          Лента
        </TabsItem>
        <TabsItem
          onClick={noop}
          before={<Icon20PictureOutline />}
          status={<Badge mode="prominent">Есть новые</Badge>}
          after={<Icon16Dropdown />}
          disabled={disabled}
        >
          Рекомендации
        </TabsItem>
        <TabsItem
          onClick={noop}
          before={<Icon20PictureOutline />}
          status={
            <Counter mode="primary" appearance="accent-red" size="s">
              3
            </Counter>
          }
          after={<Icon16Dropdown />}
          disabled={disabled}
        >
          Друзья
        </TabsItem>
        <TabsItem
          onClick={noop}
          before={<Icon20PictureOutline />}
          status={23}
          after={<Icon16Dropdown />}
          disabled={disabled}
        >
          Фотографии
        </TabsItem>
      </HorizontalScroll>
    </React.Fragment>
  );
};

export const TabsPlayground = (props: ComponentPlaygroundProps) => {
  return (
    <ComponentPlayground
      {...props}
      propSets={[
        {
          children: [
            <Unscrollable key="tabs" />,
            <Unscrollable key="tabs">
              <TabsItem onClick={noop}>Лента</TabsItem>
            </Unscrollable>,
            <Unscrollable key="tabs" status={<Badge mode="prominent">Есть обновления</Badge>} />,
            <Unscrollable key="tabs" status={<Badge mode="prominent">Есть обновления</Badge>}>
              <TabsItem onClick={noop}>Лента</TabsItem>
            </Unscrollable>,
            <Unscrollable
              key="tabs"
              status={
                <Counter mode="primary" appearance="accent-red" size="s">
                  3
                </Counter>
              }
            />,
            <Unscrollable
              key="tabs"
              status={
                <Counter mode="primary" appearance="accent-red" size="s">
                  3
                </Counter>
              }
            >
              <TabsItem onClick={noop}>Лента</TabsItem>
            </Unscrollable>,
            <Unscrollable key="tabs" status={0} />,
            <Unscrollable key="tabs" status={23}>
              <TabsItem onClick={noop}>Лента</TabsItem>
            </Unscrollable>,
            <Scrollable key="tabs" />,
            <Scrollable key="tabs" disabled />,
          ],
        },
      ]}
    >
      {(props: TabsProps) => <Tabs {...props} />}
    </ComponentPlayground>
  );
};

export const TabsItemsFlexModePlayground = (props: ComponentPlaygroundProps) => {
  return (
    <ComponentPlayground
      {...props}
      propSets={[
        {
          layoutFillMode: ['auto', 'shrinked', 'stretched'],
        },
      ]}
    >
      {(props: TabsProps) => (
        <>
          <Tabs {...props}>
            <TabsItem onClick={noop}>Unscrollable</TabsItem>
            <TabsItem onClick={noop} selected>
              Unscrollable
            </TabsItem>
          </Tabs>
          <HorizontalScroll key="scrolled" arrowSize="m">
            <Tabs {...props}>
              <TabsItem onClick={noop} key="groups">
                Scrollable
              </TabsItem>
              <TabsItem onClick={noop} key="news" selected>
                Scrollable
              </TabsItem>
            </Tabs>
          </HorizontalScroll>
        </>
      )}
    </ComponentPlayground>
  );
};
