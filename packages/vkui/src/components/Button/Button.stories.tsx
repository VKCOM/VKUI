import { withCartesian } from '@project-tools/storybook-addon-cartesian';
import type { Meta, StoryFn } from '@storybook/react';
import { classNames } from '@vkontakte/vkjs';
import { useFocusVisibleClassName } from '../../hooks/useFocusVisibleClassName';
import { CanvasFullLayout } from '../../storybook/constants';
import { createFieldWithPresets } from '../../testing/presets';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import { AdaptivityProvider } from '../AdaptivityProvider/AdaptivityProvider';
import { ContentBadge } from '../ContentBadge/ContentBadge';
import { Skeleton } from '../Skeleton/Skeleton';
import { Button, type ButtonProps } from './Button';
import {
  DocumentationStub16,
  DocumentationStub20,
  DocumentationStub24,
} from './Button.stories-icons';
import styles from './Button.stories.module.css';

const iconsPresets = createFieldWithPresets({
  requiredIcons: ['Icon12Add', 'Icon16Add', 'Icon24Add', 'Icon12Tag', 'Icon24ChevronCompactRight'],
});

const story: Meta<ButtonProps> = {
  title: 'Buttons/Button',
  component: Button,
  parameters: createStoryParameters('Button', CanvasFullLayout),
  argTypes: {
    before: iconsPresets,
    after: iconsPresets,
    counter: { control: { type: 'number' } },
    indicator: { control: { type: 'boolean' } },
    size: {
      control: { type: 'inline-radio' },
      options: ['s', 'm', 'l'],
    },
  },
  decorators: [withCartesian],
  tags: ['Кнопки'],
};

export default story;

export const Playground: StoryFn<ButtonProps> = (props: ButtonProps) => <Button {...props} />;

Playground.args = {
  children: 'Button',
  size: 's',
};

const documentationSizes = [
  {
    size: 'l',
    label: 'Large',
    className: styles.large,
    skeletonWidth: 88,
    height: 'var(--vkui--size_button_large_height--regular)',
  },
  {
    size: 'm',
    label: 'Medium',
    className: styles.medium,
    skeletonWidth: 76,
    height: 'var(--vkui--size_button_medium_height--regular)',
  },
  {
    size: 's',
    label: 'Small',
    skeletonWidth: 66,
    height: 'var(--vkui--size_button_small_height--regular)',
  },
] as const;

const documentationStates = ['Default', 'Hovered', 'Pressed', 'Focused', 'Disabled'] as const;

const documentationSections = [
  { title: 'Primary', appearance: 'neutral', className: styles.primary, skeleton: true },
  { title: 'Overlay', appearance: 'overlay', className: styles.overlay, skeleton: false },
  { title: 'Custom', appearance: 'custom', className: styles.custom, skeleton: false },
] as const;

const overviewAppearances = [
  { title: 'Neutral', appearance: 'neutral' },
  { title: 'Overlay', appearance: 'overlay' },
  { title: 'Custom', appearance: 'custom' },
] as const;

const overviewHuggedModes = [
  { title: 'Primary', mode: 'primary' },
  { title: 'Secondary', mode: 'secondary' },
  { title: 'Outline', mode: 'outline' },
  { title: 'Link', mode: 'link' },
] as const;

const overviewFilledModes = overviewHuggedModes.slice(0, 3);

const overviewSizeClasses = {
  m: styles.overviewMedium,
  l: styles.overviewLarge,
};

const overviewIcons = {
  s: DocumentationStub16,
  m: DocumentationStub20,
  l: DocumentationStub24,
};

const overviewLayouts = [
  { title: 'Hugged', layout: 'hugged', modes: overviewHuggedModes },
  { title: 'Filled', layout: 'filled', modes: overviewFilledModes },
] as const;

const overviewColumns = overviewLayouts.flatMap(({ layout, modes }) =>
  overviewAppearances.flatMap(({ appearance }) =>
    modes.map(({ title, mode }) => ({
      key: `${layout}-${appearance}-${mode}`,
      title,
      appearance,
      mode,
      layout,
    })),
  ),
);

const overviewContent = [
  { onlyIcon: false, description: 'Before, After, Counter: YES', counter: true, indicator: false },
  { onlyIcon: false, description: 'Before, After, Counter: NO', counter: false, indicator: false },
  { onlyIcon: true, description: 'Indicator: YES', counter: false, indicator: true },
  { onlyIcon: true, description: 'Indicator: NO', counter: false, indicator: false },
] as const;

const overviewRows = [false, true].flatMap((disabled) =>
  overviewContent.map((content) => ({ ...content, disabled })),
);

type OverviewColumn = (typeof overviewColumns)[number];
type OverviewRow = (typeof overviewRows)[number];

const OverviewButton = ({
  column: { appearance, mode, layout },
  row: { onlyIcon, counter, indicator, disabled, description },
  size = 's',
}: {
  column: OverviewColumn;
  row: OverviewRow;
  size: ButtonProps['size'];
}) => {
  const filled = layout === 'filled';
  const Icon = overviewIcons[size];
  const icon = <Icon className={styles.overviewStubIcon} />;
  const button = (
    <Button
      size={size}
      mode={mode}
      appearance={appearance}
      stretched={filled}
      onlyIcon={onlyIcon}
      indicator={indicator}
      disabled={disabled}
      aria-label={`Button, ${appearance}, ${mode}, ${layout}, ${description}, ${disabled ? 'disabled' : 'enabled'}`}
      before={counter ? icon : undefined}
      counter={counter ? 0 : undefined}
      after={counter ? icon : undefined}
    >
      {onlyIcon ? icon : 'Button'}
    </Button>
  );

  return onlyIcon ? (
    <span
      className={classNames(styles.overviewIconButton, filled && styles.overviewIconButtonFilled)}
    >
      {button}
    </span>
  ) : (
    button
  );
};

export const States: StoryFn<ButtonProps> = () => {
  const focusedClassName = useFocusVisibleClassName({ focusVisible: true, mode: 'outside' });

  return (
    <div className={styles.scrollContainer} role="region" aria-label="Button: States" tabIndex={0}>
      <AdaptivityProvider density="regular" hasPointer>
        <div className={styles.frame}>
          {documentationSections.map((section) => (
            <table key={section.title} className={classNames(styles.section, section.className)}>
              <caption className={styles.caption}>
                <ContentBadge
                  className={styles.badge}
                  size="l"
                  mode="primary"
                  appearance="neutral"
                  weight="1"
                >
                  {section.title}
                </ContentBadge>
              </caption>
              <colgroup>
                <col className={styles.sizeColumn} />
                {documentationStates.map((state) => (
                  <col key={state} className={styles.stateColumn} />
                ))}
                {section.skeleton && <col className={styles.skeletonColumn} />}
              </colgroup>
              <thead>
                <tr>
                  <th scope="col" className={styles.columnLabel}>
                    <span className={styles.visuallyHidden}>Size</span>
                  </th>
                  {documentationStates.map((state) => (
                    <th key={state} scope="col" className={styles.columnLabel}>
                      {state}
                    </th>
                  ))}
                  {section.skeleton && (
                    <th scope="col" className={styles.columnLabel}>
                      Skeleton
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {documentationSizes.map((row) => (
                  <tr key={row.size} className={'className' in row ? row.className : undefined}>
                    <th scope="row" className={styles.rowLabel}>
                      {row.label}
                    </th>
                    {documentationStates.map((state) => (
                      <td key={state} className={styles.cell}>
                        <Button
                          size={row.size}
                          appearance={section.appearance}
                          hovered={state === 'Hovered'}
                          activated={state === 'Pressed'}
                          disabled={state === 'Disabled'}
                          className={state === 'Focused' ? focusedClassName : undefined}
                          aria-label={`Button: ${section.title}, ${row.label}, ${state}`}
                        >
                          Button
                        </Button>
                      </td>
                    ))}
                    {section.skeleton && (
                      <td className={styles.cell} aria-label={`${row.label} skeleton`}>
                        <Skeleton
                          className={styles.skeleton}
                          width={row.skeletonWidth}
                          blockSize={row.height}
                          borderRadius="var(--vkui--size_border_radius--regular)"
                          noAnimation
                          aria-hidden="true"
                        />
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          ))}
        </div>
      </AdaptivityProvider>
    </div>
  );
};

States.storyName = 'States';
States.parameters = {
  centered: false,
  controls: { disable: true },
  cartesian: { disable: true },
  liveCodeEditor: { disabled: true },
  design: {
    type: 'figma',
    url: 'https://www.figma.com/design/7DtLP1Fymg6UyW6FRbmU0r/Documentation-for-Devs?node-id=1003-64561',
  },
};

export const Overview: StoryFn<ButtonProps> = ({ size = 's' }) => (
  <div className={styles.scrollContainer} role="region" aria-label="Button: Overview" tabIndex={0}>
    <div className={classNames(styles.overviewFrame, size !== 's' && overviewSizeClasses[size])}>
      <AdaptivityProvider density="regular" hasPointer>
        <table className={styles.overviewTable}>
          <caption className={styles.visuallyHidden}>Button appearances, modes, and states</caption>
          <colgroup>
            <col className={styles.overviewDisabledColumn} />
            <col className={styles.overviewContentColumn} />
            <col className={styles.overviewDescriptionColumn} />
            {overviewColumns.map(({ key }) => (
              <col key={key} />
            ))}
          </colgroup>
          <thead>
            <tr>
              <th className={styles.overviewCornerHeader} colSpan={3} rowSpan={3} />
              {overviewLayouts.map(({ title, layout, modes }) => (
                <th
                  key={layout}
                  className={styles.overviewGroupHeader}
                  colSpan={modes.length * overviewAppearances.length}
                  scope="colgroup"
                >
                  {title}
                </th>
              ))}
            </tr>
            <tr>
              {overviewLayouts.flatMap(({ layout, modes }) =>
                overviewAppearances.map(({ title, appearance }) => (
                  <th
                    key={`${layout}-${appearance}`}
                    className={styles.overviewGroupHeader}
                    colSpan={modes.length}
                    scope="colgroup"
                  >
                    {title}
                  </th>
                )),
              )}
            </tr>
            <tr>
              {overviewColumns.map(({ key, title }) => (
                <th key={key} className={styles.overviewModeHeader} scope="col">
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {overviewRows.map((row, rowIndex) => (
              <tr
                key={`${row.disabled}-${row.onlyIcon}-${row.description}`}
                className={styles.overviewRow}
              >
                {rowIndex % overviewContent.length === 0 && (
                  <th
                    className={styles.overviewRowGroup}
                    rowSpan={overviewContent.length}
                    scope="rowgroup"
                  >
                    Disabled: {row.disabled ? 'YES' : 'NO'}
                  </th>
                )}
                {rowIndex % 2 === 0 && (
                  <th className={styles.overviewRowGroup} rowSpan={2} scope="rowgroup">
                    {!row.onlyIcon ? 'Text + Icon' : 'Only Icon'}
                  </th>
                )}
                <th className={styles.overviewRowDescription} scope="row">
                  {row.description}
                </th>
                {overviewColumns.map((column) => (
                  <td
                    key={column.key}
                    className={classNames(
                      styles.overviewCell,
                      column.appearance === 'overlay' && styles.overviewOverlayCell,
                    )}
                  >
                    <div className={styles.overviewButtonCell}>
                      <OverviewButton column={column} row={row} size={size} />
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </AdaptivityProvider>
    </div>
  </div>
);

Overview.storyName = 'Overview';
Overview.args = {
  size: 's',
};
Overview.parameters = {
  centered: false,
  controls: { include: ['size'] },
  cartesian: { disable: true },
  liveCodeEditor: { disabled: true },
  design: {
    type: 'figma',
    url: 'https://www.figma.com/design/7DtLP1Fymg6UyW6FRbmU0r/%F0%9F%93%81-Documentation-for-Devs?node-id=7-28849&t=MHQI3UhHqvjjVoQM-4',
  },
};
