import type * as React from 'react';
import type { Decorator } from '@storybook/react';
import type { ArgTypes, StrictArgs } from 'storybook/internal/types';
import type { OptionsProp } from './types';

const CartesianContainerStyle: React.CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  overflow: 'auto',
  margin: '10px',
  gap: '5px',
  boxSizing: 'border-box',
  height: '100%',
  width: '100%',
  alignItems: 'center',
  justifyContent: 'center',
};

export const createCartesianDecorator = (
  getArgTypes?: () => Partial<ArgTypes> | undefined,
): Decorator => {
  return function CartesianDecorator(StoryFn, { args }) {
    const { cartesian, ...restArgs } = args as StrictArgs & { cartesian?: OptionsProp | null };

    if (!cartesian) {
      return <StoryFn args={restArgs} />;
    }

    const argTypes = getArgTypes?.();
    const variants = Object.entries(cartesian).reduce<StrictArgs[]>(
      (combinations, [prop, values]) => {
        const mapping = argTypes?.[prop]?.mapping;
        return combinations.flatMap((combination) =>
          values.map((value) => {
            const key = String(value);
            return {
              ...combination,
              [prop]:
                mapping && Object.prototype.hasOwnProperty.call(mapping, key)
                  ? mapping[key]
                  : value,
            };
          }),
        );
      },
      [{}],
    );

    return (
      <div style={CartesianContainerStyle}>
        {variants.map((variant, index) => (
          <StoryFn key={index} args={{ ...restArgs, ...variant }} />
        ))}
      </div>
    );
  };
};

export const withCartesian = createCartesianDecorator();
