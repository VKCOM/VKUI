import { ComponentPlayground, type ComponentPlaygroundProps } from '@vkui-e2e/playground-helpers';
import { Counter, type CounterProps } from './Counter';

export const CounterPlayground = (props: ComponentPlaygroundProps) => {
  return (
    <ComponentPlayground
      {...props}
      propSets={[
        {
          children: ['3'],
          mode: ['primary'],
          priority: ['medium'],
          size: ['s', 'm', 'l'],
          $adaptivity: 'y',
        },
        {
          children: ['3'],
          mode: ['primary', 'contrast', 'tertiary'],
          priority: ['high', 'medium', 'low', 'custom'],
          priorityCustomColor: ['var(--vkui--color_accent_purple)'],
        },
      ]}
    >
      {(props: CounterProps) => (
        <div>
          <Counter {...props} />
        </div>
      )}
    </ComponentPlayground>
  );
};
