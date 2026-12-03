import { useState } from 'react';
import type { Meta, StoryFn } from '@storybook/react';
import { fn } from 'storybook/test';
import { CanvasFullLayout, DisableCartesianParam } from '../../storybook/constants';
import { cities } from '../../testing/mock';
import { getFormFieldIconsPresets } from '../../testing/presets';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import { FormItem } from '../FormItem/FormItem';
import { SelectMimicry } from '../SelectMimicry/SelectMimicry';
import { Skeleton } from '../Skeleton/Skeleton';
import { CustomSelect, type SelectProps } from './CustomSelect';

const iconsPresets = getFormFieldIconsPresets();

const story: Meta<SelectProps> = {
  title: 'Forms/CustomSelect',
  component: CustomSelect,
  parameters: createStoryParameters('CustomSelect', CanvasFullLayout, DisableCartesianParam),
  args: { onOpen: fn(), onClose: fn() },
  argTypes: {
    before: iconsPresets,
  },
  tags: ['Формы и поля ввода'],
};

export default story;

export const Playground: StoryFn<SelectProps> = (args: SelectProps) => {
  const [value, setValue] = useState<SelectProps['value']>(null);
  return (
    <FormItem
      top="Выберите город"
      htmlFor="custom-select"
      style={{
        width: 320,
      }}
    >
      <CustomSelect
        {...args}
        value={value}
        onChange={(_, newValue) => setValue(newValue)}
        slotProps={{
          input: {
            'id': 'custom-select',
            'aria-label': 'Выберите город',
          },
        }}
      />
    </FormItem>
  );
};

Playground.args = {
  style: {
    width: 300,
  },
  placeholder: 'Город',
  options: cities,
};

export const SkeletonExample: StoryFn = () => (
  <SelectMimicry style={{ width: 300 }} after={<Skeleton width={16} />} aria-busy>
    <Skeleton width={120} />
  </SelectMimicry>
);
