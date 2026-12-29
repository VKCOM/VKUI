import * as React from 'react';
import type { Meta, StoryFn } from '@storybook/react';
import { Icon12Services, Icon16Services, Icon20ServicesFilled } from '@vkontakte/icons';
import { classNames } from '@vkontakte/vkjs';
import { CanvasFullLayout, DisableCartesianParam } from '../../storybook/constants';
import { createFieldWithPresets } from '../../testing/presets';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import { DocumentationStub } from '../../testing/storybook/stubs/DocumentationStub';
import { AdaptivityProvider } from '../AdaptivityProvider/AdaptivityProvider';
import { Avatar } from '../Avatar/Avatar';
import { Flex } from '../Flex/Flex';
import { Group } from '../Group/Group';
import { Image } from '../Image/Image';
import { ContentBadge, type ContentBadgeProps } from './ContentBadge';
import styles from './ContentBadge.stories.module.css';

const commonStyles: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 24,
  flexWrap: 'wrap',
  outline: '1px dashed',
  padding: 24,
};

const iconPresets = createFieldWithPresets({ requiredIcons: ['Icon12Services', 'Icon16Services'] });

const meta: Meta<ContentBadgeProps> = {
  title: 'Data Display/ContentBadge',
  component: ContentBadge,
  parameters: createStoryParameters('ContentBadge', CanvasFullLayout, DisableCartesianParam, {
    liveCodeEditor: {
      scope: { commonStyles },
    },
  }),
  argTypes: { before: iconPresets, after: iconPresets },
  tags: ['Отображение данных'],
};

export default meta;

type Story = StoryFn<ContentBadgeProps>;

const PlaygroundIconExample = (props: ContentBadgeProps) => {
  return (
    <Group style={commonStyles}>
      <ContentBadge {...props} onlyIcon>
        {props.size === 's' ? <Icon16Services /> : <Icon20ServicesFilled />}
      </ContentBadge>
    </Group>
  );
};

export const Playground: Story = (props: ContentBadgeProps) => {
  if (props.onlyIcon) {
    return <PlaygroundIconExample {...props} />;
  }

  const Icon = props.size === 's' ? Icon12Services : Icon16Services;

  return (
    <Group style={commonStyles}>
      <Flex align="center" gap={24}>
        <ContentBadge {...props} />
        <ContentBadge {...props} before={<Icon aria-hidden="true" />} />
        <ContentBadge {...props} after={<Icon aria-hidden="true" />} />
        <ContentBadge
          {...props}
          before={<Icon aria-hidden="true" />}
          after={<Icon aria-hidden="true" />}
        />
      </Flex>
    </Group>
  );
};

Playground.args = {
  children: 'Text',
};

const overviewSizes = [
  { label: 'M', size: 'm', iconSize: 16 },
  { label: 'S', size: 's', iconSize: 12 },
] as const;

const overviewModes = [
  { label: 'Primary', mode: 'primary' },
  { label: 'Secondary', mode: 'secondary' },
] as const;

const documentationCustomColor = '#735ce6';

const overviewAppearances = [
  { label: 'Neutral', appearance: 'neutral' },
  { label: 'Overlay', appearance: 'overlay' },
  { label: 'Custom', appearance: 'custom' },
] as const;

const overviewColumns = overviewSizes.flatMap(({ size, iconSize }) =>
  overviewModes.flatMap(({ mode }) =>
    overviewAppearances.map(({ label, appearance }) => ({
      key: `${size}-${mode}-${label}`,
      label,
      size,
      iconSize,
      mode,
      appearance,
    })),
  ),
);

const overviewRows = [
  { key: 'with-icons', label: 'YES', icons: true },
  { key: 'without-icons', label: 'NO' },
  { key: 'fade-with-subtitle', label: 'Subtitle: YES', fade: true, subtitle: true },
  { key: 'fade-without-subtitle', label: 'Subtitle: NO', fade: true },
  { key: 'with-subtitle', label: 'Subtitle: YES', fade: false, subtitle: true },
  { key: 'without-subtitle', label: 'Subtitle: NO', fade: false },
] as const satisfies ReadonlyArray<{
  key: string;
  label: string;
  icons?: boolean;
  fade?: boolean;
  subtitle?: boolean;
}>;

type OverviewRow = (typeof overviewRows)[number];
type OverviewColumn = (typeof overviewColumns)[number];

const OverviewBadge = ({
  column: { size, mode, appearance, iconSize },
  row,
}: {
  column: OverviewColumn;
  row: OverviewRow;
}) => {
  const hasSubtitle = 'subtitle' in row;
  if (hasSubtitle && size === 's') {
    return null;
  }

  const icon = 'icons' in row && <DocumentationStub size={iconSize} />;

  return (
    <ContentBadge
      size={size}
      mode={mode}
      appearance={appearance}
      appearanceCustomColor={documentationCustomColor}
      before={icon}
      after={icon}
      fade={'fade' in row && row.fade}
      subtitle={hasSubtitle ? 'Subtitle' : undefined}
    >
      Title
    </ContentBadge>
  );
};

export const Overview: Story = () => {
  const id = React.useId();

  return (
    <div
      className={styles.scrollContainer}
      role="region"
      aria-label="ContentBadge Overview"
      tabIndex={0}
    >
      <div className={styles.frame}>
        <AdaptivityProvider density="regular">
          <table className={styles.table}>
            <caption className={styles.visuallyHidden}>ContentBadge variants</caption>
            <colgroup>
              <col className={styles.featureColumn} />
              <col className={styles.fadeColumn} />
              <col className={styles.descriptionColumn} />
            </colgroup>
            {overviewSizes.map(({ size }) => (
              <colgroup key={size} span={overviewModes.length * overviewAppearances.length} />
            ))}
            <thead>
              <tr>
                <td className={styles.corner} colSpan={3} rowSpan={3} />
                {overviewSizes.map(({ label, size }) => (
                  <th
                    key={size}
                    id={`${id}-${size}`}
                    className={styles.columnGroup}
                    colSpan={overviewModes.length * overviewAppearances.length}
                    scope="colgroup"
                  >
                    {label}
                  </th>
                ))}
              </tr>
              <tr>
                {overviewSizes.flatMap(({ size }) =>
                  overviewModes.map(({ label, mode }) => (
                    <th
                      key={`${size}-${mode}`}
                      id={`${id}-${size}-${mode}`}
                      className={styles.columnGroup}
                      colSpan={overviewAppearances.length}
                    >
                      {label}
                    </th>
                  )),
                )}
              </tr>
              <tr>
                {overviewColumns.map(({ key, label }) => (
                  <th key={key} id={`${id}-${key}`} className={styles.columnLabel} scope="col">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {overviewRows.map((row) => {
                const hasFade = 'fade' in row;
                const featureId = `${id}-${hasFade ? 'fade' : 'icons'}`;
                const fadeId = hasFade ? `${id}-fade-${row.fade}` : undefined;
                const rowId = `${id}-${row.key}`;

                return (
                  <tr key={row.key}>
                    {row.key === 'with-icons' && (
                      <>
                        <th className={styles.rowGroup} id={featureId} rowSpan={2}>
                          Before, After
                        </th>
                        <td className={styles.corner} rowSpan={2} />
                      </>
                    )}
                    {row.key === 'fade-with-subtitle' && (
                      <th className={styles.rowGroup} id={featureId} rowSpan={4}>
                        Fade
                      </th>
                    )}
                    {hasFade && 'subtitle' in row && (
                      <th className={styles.rowGroup} id={fadeId} rowSpan={2}>
                        {row.fade ? 'YES' : 'NO'}
                      </th>
                    )}
                    <th id={rowId} className={styles.rowLabel} scope="row">
                      {row.label}
                    </th>
                    {overviewColumns.map((column) => (
                      <td
                        key={column.key}
                        className={styles.cell}
                        headers={[
                          `${id}-${column.size}`,
                          `${id}-${column.size}-${column.mode}`,
                          `${id}-${column.key}`,
                          featureId,
                          fadeId,
                          rowId,
                        ]
                          .filter(Boolean)
                          .join(' ')}
                      >
                        <OverviewBadge column={column} row={row} />
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </AdaptivityProvider>
      </div>
    </div>
  );
};

const documentationParameters = (nodeId: string) => ({
  centered: false,
  controls: { disable: true },
  liveCodeEditor: { disabled: true },
  design: {
    type: 'figma',
    url: `https://www.figma.com/design/7DtLP1Fymg6UyW6FRbmU0r/%F0%9F%93%81-Documentation-for-Devs?node-id=${nodeId}&m=dev`,
  },
});

Overview.parameters = documentationParameters('66-31243');

type ExampleColumn = { key: string; label: string; badge: React.ReactNode };
type ExampleColumnGroup = { label: string; span: number };

const ExamplesTable = ({
  title,
  frameClassName,
  groups,
  columns,
}: {
  title: string;
  frameClassName: string;
  groups: ExampleColumnGroup[][];
  columns: ExampleColumn[];
}) => {
  const id = React.useId();
  const groupHeaderIds = groups.map((group, rowIndex) =>
    group.flatMap(({ span }, groupIndex) =>
      Array.from({ length: span }, () => `${id}-${rowIndex}-${groupIndex}`),
    ),
  );

  return (
    <div
      className={styles.scrollContainer}
      role="region"
      aria-labelledby={`${id}-caption`}
      tabIndex={0}
    >
      <div className={classNames(styles.frame, styles.examplesFrame, frameClassName)}>
        <AdaptivityProvider density="regular">
          <table className={styles.table}>
            <caption id={`${id}-caption`} className={styles.visuallyHidden}>
              {title}
            </caption>
            <thead>
              {groups.map((group, rowIndex) => (
                <tr key={rowIndex}>
                  {group.map(({ label, span }, groupIndex) => (
                    <th
                      key={groupIndex}
                      id={`${id}-${rowIndex}-${groupIndex}`}
                      className={styles.columnGroup}
                      colSpan={span}
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              ))}
              <tr>
                {columns.map(({ key, label }) => (
                  <th key={key} id={`${id}-${key}`} className={styles.columnLabel} scope="col">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {columns.map(({ key, badge }, columnIndex) => (
                  <td
                    key={key}
                    className={styles.cell}
                    headers={[
                      ...groupHeaderIds.map((ids) => ids[columnIndex]),
                      `${id}-${key}`,
                    ].join(' ')}
                  >
                    {badge}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </AdaptivityProvider>
      </div>
    </div>
  );
};

const avatarSrc = new URL('./stories-assets/avatar.jpg', import.meta.url).href;
const pictureSrc = new URL('./stories-assets/picture.jpg', import.meta.url).href;

const beforeExamples = [
  { key: 'm-icon', label: 'Icon', size: 'm', before: <DocumentationStub size={16} /> },
  {
    key: 'm-avatar',
    label: 'Avatar',
    size: 'm',
    before: <Avatar src={avatarSrc} size={16} style={{ borderRadius: 5 }} alt="" />,
  },
  {
    key: 'm-picture',
    label: 'Picture',
    size: 'm',
    before: <Image src={pictureSrc} size={16} style={{ borderRadius: 6 }} alt="" />,
  },
  { key: 's-icon', label: 'Icon', size: 's', before: <DocumentationStub size={12} /> },
] as const;

export const Before: Story = () => (
  <ExamplesTable
    title="ContentBadge Before"
    frameClassName={styles.beforeFrame}
    groups={[
      [
        { label: 'M', span: 3 },
        { label: 'S', span: 1 },
      ],
    ]}
    columns={beforeExamples.map(({ key, label, size, before }) => ({
      key,
      label,
      badge: (
        <ContentBadge size={size} appearance="overlay" before={before}>
          Title
        </ContentBadge>
      ),
    }))}
  />
);

Before.parameters = documentationParameters('68-41231');

export const Icon: Story = () => (
  <ExamplesTable
    title="ContentBadge Icon"
    frameClassName={styles.iconFrame}
    groups={[
      overviewSizes.map(({ iconSize }) => ({
        label: `Size: ${iconSize}`,
        span: overviewModes.length * overviewAppearances.length,
      })),
      overviewSizes.flatMap(() =>
        overviewModes.map(({ label }) => ({ label, span: overviewAppearances.length })),
      ),
    ]}
    columns={overviewColumns.map(({ key, label, size, iconSize, mode, appearance }) => ({
      key,
      label,
      badge: (
        <ContentBadge
          onlyIcon
          size={appearance === 'custom' ? 'm' : size}
          mode={mode}
          appearance={appearance}
          appearanceCustomColor={documentationCustomColor}
          role="img"
          aria-label="Icon badge"
        >
          <DocumentationStub size={iconSize} />
        </ContentBadge>
      ),
    }))}
  />
);

Icon.parameters = documentationParameters('68-35870');
