import type * as React from 'react';
import {
  ComponentPlayground,
  type ComponentPlaygroundProps,
  TEST_CLASS_NAMES,
} from '@vkui-e2e/playground-helpers';
import { Card, type CardProps } from './Card';

export const CardPlayground = (props: ComponentPlaygroundProps): React.ReactNode => {
  return (
    <ComponentPlayground
      {...props}
      propSets={[
        {
          borderRadius: [undefined, '2xs', 'xs', 's', 'm', 'l', 'xl', '2xl', '3xl'],
        },
      ]}
    >
      {(props: CardProps) => (
        <Card {...props} className={TEST_CLASS_NAMES.CONTENT}>
          Карточка
        </Card>
      )}
    </ComponentPlayground>
  );
};
