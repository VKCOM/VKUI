import type { Meta, StoryFn } from '@storybook/react';
import { Icon12Download } from '@vkontakte/icons';
import { fn } from 'storybook/test';
import { CanvasFullLayout, DisableCartesianParam } from '../../storybook/constants';
import { getFormFieldIconsPresets } from '../../testing/presets/getFormFieldIconsPresets';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import type { ChipOption } from '../ChipsInputBase/types';
import { FormItem } from '../FormItem/FormItem';
import { SelectMimicry } from '../SelectMimicry/SelectMimicry';
import { Skeleton } from '../Skeleton/Skeleton';
import { ChipsSelect, type ChipsSelectProps } from './ChipsSelect';

const iconsPresets = getFormFieldIconsPresets();

const story: Meta<ChipsSelectProps<ChipOption>> = {
  title: 'Forms/ChipsSelect',
  component: ChipsSelect,
  parameters: createStoryParameters('ChipsSelect', CanvasFullLayout, DisableCartesianParam),
  args: { onChange: fn(), onChangeStart: fn(), onInputChange: fn() },
  argTypes: {
    before: iconsPresets,
  },
  tags: ['Формы и поля ввода'],
};

export default story;

type Story = StoryFn<ChipsSelectProps<ChipOption>>;

const groups = [
  { value: 'download', label: 'Скачать все и вся!', icon: <Icon12Download /> },
  {
    value: '1',
    label: 'Arctic Monkeys',
  },
  { value: '2', label: 'Звери', disabled: true },
  { value: '4', label: 'FACE' },
  {
    value: '3',
    label: 'Depeche Mode',
  },
  { value: '5', label: 'Linkin Park' },
];

export const Playground: Story = (args: ChipsSelectProps<ChipOption>) => (
  <FormItem
    top="Выберите музыкальные группы"
    htmlFor="chips-select"
    style={{
      width: 320,
    }}
  >
    <ChipsSelect aria-label="Выберите музыкальные группы" {...args} id="chips-select" />
  </FormItem>
);

Playground.args = {
  options: groups,
  defaultValue: [
    {
      value: '1',
      label: 'Arctic Monkeys',
    },
    {
      value: '4',
      label: 'FACE',
    },
  ],
};

export const SkeletonExample: StoryFn = () => (
  <SelectMimicry style={{ width: 300 }} after={<Skeleton width={16} />} aria-busy>
    <Skeleton width={60} /> <Skeleton width={60} />
  </SelectMimicry>
);
