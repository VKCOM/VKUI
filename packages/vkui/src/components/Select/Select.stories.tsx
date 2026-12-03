import type { Meta, StoryFn } from '@storybook/react';
import { fn } from 'storybook/test';
import { CanvasFullLayout, DisableCartesianParam } from '../../storybook/constants';
import { getFormFieldIconsPresets } from '../../testing/presets/getFormFieldIconsPresets';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import type { SelectProps } from '../CustomSelect/CustomSelect';
import { SelectMimicry } from '../SelectMimicry/SelectMimicry';
import { Skeleton } from '../Skeleton/Skeleton';
import { Select } from './Select';

const iconsPresets = getFormFieldIconsPresets();

const story: Meta<SelectProps> = {
  title: 'Forms/Select',
  component: Select,
  parameters: createStoryParameters('Select', CanvasFullLayout, DisableCartesianParam),
  args: { onOpen: fn(), onClose: fn() },
  argTypes: {
    before: iconsPresets,
    after: iconsPresets,
  },
  tags: ['Формы и поля ввода'],
};

export default story;

export const Playground: StoryFn<SelectProps> = (props: SelectProps) => <Select {...props} />;

Playground.args = {
  style: {
    width: 300,
  },
  options: [],
};

export const SkeletonExample: StoryFn = () => (
  <SelectMimicry style={{ width: 300 }} after={<Skeleton width={16} />} aria-busy>
    <Skeleton width={120} />
  </SelectMimicry>
);
