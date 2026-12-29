import { Icon20FilterOutline } from '@vkontakte/icons';
import { ComponentPlayground, type ComponentPlaygroundProps } from '@vkui-e2e/playground-helpers';
import { SubnavigationBar } from '../SubnavigationBar/SubnavigationBar';
import { SubnavigationButton, type SubnavigationButtonProps } from './SubnavigationButton';

export const SubnavigationButtonPlayground = (props: ComponentPlaygroundProps) => (
  <ComponentPlayground
    {...props}
    propSets={[
      ...[
        {},
        { before: [<Icon20FilterOutline key="before" />] },
        { counter: [0] },
        { after: [<Icon20FilterOutline key="after" />] },
      ].map((content) => ({
        selected: [true, false],
        children: ['Button'],
        ...content,
      })),
      {
        selected: [undefined, true],
        chevron: [true],
        disabled: [undefined, true],
        counter: [3],
        children: ['Фильтры'],
        $adaptivity: true,
      },
    ]}
  >
    {(props: SubnavigationButtonProps) => (
      <SubnavigationBar>
        <SubnavigationButton {...props} />
      </SubnavigationBar>
    )}
  </ComponentPlayground>
);
