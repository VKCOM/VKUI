import * as React from 'react';
import { GridIcon } from '@storybook/icons';
import { PopoverProvider, ToggleButton } from 'storybook/internal/components';
import type { ArgTypes } from 'storybook/internal/types';
import { useArgs, useArgTypes, useParameter } from 'storybook/manager-api';
import { OptionsContainer } from './OptionsContainer';
import { BooleanOpts } from './constants';
import type { CartesianConfigParameter, OptionNamesProp, OptionsProp } from './types';

const getOptionsFromArgTypes = (argTypes: ArgTypes) =>
  Object.entries(argTypes).reduce<OptionsProp>((options, [argName, argValue]) => {
    const controlType =
      typeof argValue.control === 'string'
        ? argValue.control
        : typeof argValue.control === 'object'
          ? argValue.control.type
          : undefined;
    const controlOptions: readonly unknown[] = argValue.options ?? [];

    if (controlType === 'boolean' || controlOptions.length > 0) {
      options[argName] = controlType === 'boolean' ? BooleanOpts : controlOptions;
    }
    return options;
  }, {});

const getCartesianFromOptions = (options: OptionsProp, checkedOptions: OptionNamesProp) =>
  Object.keys(options)
    .filter((optionName) => checkedOptions.includes(optionName))
    .reduce<OptionsProp>((actualOptions, optionName) => {
      actualOptions[optionName] = options[optionName];
      return actualOptions;
    }, {});

export const Tool = () => {
  const argTypes = useArgTypes();
  const [, updateArgs] = useArgs();
  const fileName = useParameter('fileName');
  const [checkedOptions, setCheckedOptions] = React.useState<OptionNamesProp>([]);
  const cartesianConfig = useParameter<CartesianConfigParameter>('cartesian');

  React.useEffect(() => {
    // При смене story сбрасываем массив с выбранными пропами
    setCheckedOptions([]);
  }, [fileName]);

  const options = React.useMemo(() => getOptionsFromArgTypes(argTypes), [argTypes]);

  const onCheckedChange = (actualChecked: OptionNamesProp) => {
    setCheckedOptions(actualChecked);
    updateArgs({
      cartesian: actualChecked.length ? getCartesianFromOptions(options, actualChecked) : null,
    });
  };

  if (cartesianConfig?.disable) {
    return null;
  }

  return (
    <PopoverProvider
      ariaLabel="Choose component properties"
      placement="bottom"
      popover={() => (
        <OptionsContainer
          options={options}
          checkedOptions={checkedOptions}
          onCheckedChange={onCheckedChange}
        />
      )}
    >
      <ToggleButton
        pressed={checkedOptions.length > 0}
        size="small"
        variant="ghost"
        ariaLabel="Choose component properties"
      >
        <GridIcon />
        &nbsp;cartesian
      </ToggleButton>
    </PopoverProvider>
  );
};
