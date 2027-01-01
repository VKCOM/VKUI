import type { ReactNode } from 'react';
import type { Meta, StoryFn } from '@storybook/react';
import {
  Icon20Cancel,
  Icon20ChevronRight,
  Icon20Dropdown,
  Icon24Cancel,
  Icon24ChevronRight,
  Icon24MoreHorizontal,
} from '@vkontakte/icons';
import { withSinglePanel, withVKUILayout } from '../../storybook/VKUIDecorators';
import { CanvasFullLayout, DisableCartesianParam } from '../../storybook/constants';
import { createFieldWithPresets } from '../../testing/presets';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import { DocumentationStub } from '../../testing/storybook/stubs/DocumentationStub';
import { AdaptivityProvider } from '../AdaptivityProvider/AdaptivityProvider';
import { Button } from '../Button/Button';
import { ContentBadge } from '../ContentBadge/ContentBadge';
import { Counter } from '../Counter/Counter';
import { Group } from '../Group/Group';
import { Link } from '../Link/Link';
import { Header, type HeaderProps } from './Header';
import styles from './Header.stories.module.css';

const story: Meta<HeaderProps> = {
  title: 'Layout/Group/Header',
  component: Header,
  parameters: createStoryParameters('Header', CanvasFullLayout, DisableCartesianParam),
  argTypes: {
    size: {
      control: { type: 'inline-radio' },
      options: ['s', 'm'],
    },
    before: createFieldWithPresets({
      iconSizes: ['28'],
      requiredIcons: ['Icon28UserCircleFillBlue'],
    }),
    beforeTitle: createFieldWithPresets({
      iconSizes: ['16'],
      requiredIcons: ['Icon16LockOutline'],
    }),
    afterTitle: createFieldWithPresets({
      iconSizes: ['16'],
      requiredIcons: ['Icon16UnlockOutline'],
    }),
    beforeSubtitle: createFieldWithPresets({
      iconSizes: ['12'],
      requiredIcons: ['Icon12Tag'],
    }),
    afterSubtitle: createFieldWithPresets({
      iconSizes: ['12'],
      requiredIcons: ['Icon12Fire'],
    }),
    after: createFieldWithPresets({
      iconSizes: ['16', '24'],
      additionalPresets: {
        Link: <Link>Показать все</Link>,
      },
    }),
    indicator: createFieldWithPresets({
      iconSizes: [],
      additionalPresets: {
        Text: '12',
        Counter: (
          <Counter size="s" mode="primary" appearance="accent-red">
            3
          </Counter>
        ),
      },
    }),
  },
  tags: ['Раскладка'],
};

export default story;

type Story = StoryFn<HeaderProps>;
export const Playground: Story = (props: HeaderProps) => <Header {...props} />;
Playground.args = {
  children: 'Плейлисты',
  fade: true,
};

const headerVariants = [
  { size: 'm', title: 'Medium', appearance: 'neutral' },
  { size: 's', title: 'Primary', appearance: 'primary' },
  { size: 's', title: 'Neutral', appearance: 'neutral' },
] as const;

const headerLineModes = [
  { title: 'One Line', multiline: false },
  { title: 'Multiline', multiline: true },
] as const;

const headerColumns = headerVariants.flatMap(({ size, appearance }) =>
  headerLineModes.map(({ title, multiline }) => ({
    size,
    appearance,
    title,
    multiline,
    key: `${size}-${appearance}-${title}`,
  })),
);

type HeaderColumn = (typeof headerColumns)[number];

const headerChevron = {
  m: <Icon24ChevronRight aria-hidden />,
  s: <Icon20ChevronRight aria-hidden />,
};

const afterMultilineTitle = 'Очень очень длинный заголовок во всю ширину';
const overviewLongTitle = `${afterMultilineTitle} с лёгким отступом, который тянется`;

type OverviewRow = {
  label: string;
  title?: string;
  multilineTitle?: string;
  oneLineOnly?: boolean;
  withAfter?: boolean;
  props?: Pick<HeaderProps, 'afterTitle' | 'subtitle' | 'afterSubtitle' | 'indicator' | 'fade'>;
};

const overviewRows: readonly OverviewRow[] = [
  { label: 'None', multilineTitle: overviewLongTitle },
  {
    label: 'After',
    multilineTitle: afterMultilineTitle,
    withAfter: true,
  },
  {
    label: 'Title After',
    oneLineOnly: true,
    props: { afterTitle: <Icon20Dropdown aria-hidden /> },
  },
  {
    label: 'Subtitle',
    multilineTitle: overviewLongTitle,
    props: { subtitle: 'Subtitle' },
  },
  {
    label: 'Subtitle After',
    multilineTitle: overviewLongTitle,
    props: {
      subtitle: 'Subtitle',
      afterSubtitle: <DocumentationStub size={12} className={styles.subtitleIcon} />,
    },
  },
  { label: 'Counter', oneLineOnly: true, props: { indicator: 0 } },
  {
    label: 'Title 02',
    oneLineOnly: true,
    props: {
      afterTitle: (
        <span className={styles.secondaryTitle}>
          <span aria-hidden>·</span>
          <span>2.3К донов</span>
        </span>
      ),
    },
  },
  {
    label: 'Content Badge',
    oneLineOnly: true,
    props: {
      afterTitle: (
        <ContentBadge size="s" appearance="overlay">
          <DocumentationStub size={12} />
          Title
        </ContentBadge>
      ),
    },
  },
  {
    label: 'Fade',
    title: overviewLongTitle,
    multilineTitle: overviewLongTitle,
    props: { fade: true },
  },
];

const OverviewHeader = ({
  column: { size, appearance, multiline },
  row: { title = 'Title', multilineTitle, oneLineOnly, withAfter, props },
}: {
  column: HeaderColumn;
  row: OverviewRow;
}) => {
  if (multiline && oneLineOnly) {
    return null;
  }

  const isNeutralSmallMultiline = size === 's' && appearance === 'neutral' && multiline;
  const { subtitle, afterSubtitle, fade, ...slots } = props ?? {};

  return (
    <Header
      {...slots}
      Component="span"
      size={size}
      appearance={appearance}
      multiline={multiline}
      fade={fade || multiline}
      after={withAfter ? headerChevron[size] : undefined}
      subtitle={isNeutralSmallMultiline ? 'Subtitle' : subtitle}
      afterSubtitle={isNeutralSmallMultiline ? undefined : afterSubtitle}
    >
      {multiline ? multilineTitle : title}
    </Header>
  );
};

const HeaderExamples = ({
  name,
  description,
  groupRows,
  children,
}: {
  name: string;
  description: string;
  groupRows?: boolean;
  children: ReactNode;
}) => (
  <div className={styles.scrollContainer} role="region" aria-label={name} tabIndex={0}>
    <div className={styles.frame}>
      <AdaptivityProvider density="regular" hasPointer>
        <table className={styles.table}>
          <caption className={styles.visuallyHidden}>{description}</caption>
          <colgroup>
            {groupRows && <col className={styles.actionGroupColumn} />}
            <col className={groupRows ? styles.actionLabelColumn : styles.labelColumn} />
          </colgroup>
          <colgroup span={2} />
          <colgroup span={4} />
          <thead>
            <tr>
              <td rowSpan={3} colSpan={groupRows ? 2 : 1} />
              <th className={styles.groupHeader} colSpan={2} scope="colgroup">
                Medium
              </th>
              <th className={styles.groupHeader} colSpan={4} scope="colgroup">
                Small
              </th>
            </tr>
            <tr>
              <td colSpan={2} />
              {headerVariants.slice(1).map(({ title }) => (
                <th key={title} className={styles.groupHeader} colSpan={2} scope="col">
                  {title}
                </th>
              ))}
            </tr>
            <tr>
              {headerColumns.map(({ key, title }) => (
                <th key={key} className={styles.columnLabel} scope="col">
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          {children}
        </table>
      </AdaptivityProvider>
    </div>
  </div>
);

export const Overview: Story = () => (
  <HeaderExamples name="Header Overview" description="Header sizes, appearances, and slots">
    <tbody>
      {overviewRows.map((row) => (
        <tr key={row.label} className={styles.row}>
          <th className={styles.rowLabel} scope="row">
            {row.label}
          </th>
          {headerColumns.map((column) => (
            <td key={column.key} className={styles.cell}>
              <OverviewHeader column={column} row={row} />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </HeaderExamples>
);

Overview.parameters = {
  centered: false,
  controls: { disable: true },
  liveCodeEditor: { disabled: true },
  design: {
    type: 'figma',
    url: 'https://www.figma.com/design/7DtLP1Fymg6UyW6FRbmU0r/Documentation-for-Devs?node-id=6095-14025',
  },
};

const afterMore = <Icon24MoreHorizontal aria-hidden />;
const afterStub = <DocumentationStub size={24} className={styles.afterIcon} />;
const afterDismiss = {
  m: <Icon24Cancel aria-hidden />,
  s: <Icon20Cancel aria-hidden />,
};

type AfterRow = {
  label?: string;
  mediumOnly?: boolean;
  renderAfter: (size: HeaderColumn['size']) => ReactNode;
};

const afterGroups: ReadonlyArray<{ label: string; rows: readonly AfterRow[] }> = [
  {
    label: 'Action 01',
    rows: [
      { label: 'More', renderAfter: () => afterMore },
      {
        label: 'Link',
        renderAfter: () => (
          <Button mode="link" size="m">
            Button
          </Button>
        ),
      },
      { label: 'Detail', renderAfter: () => <span className={styles.afterDetail}>Detail</span> },
      { label: 'Icon/24', renderAfter: () => afterStub },
    ],
  },
  {
    label: 'Action 02',
    rows: [
      { label: 'Chevron', renderAfter: (size) => headerChevron[size] },
      { label: 'Dismiss', renderAfter: (size) => afterDismiss[size] },
      { label: 'Icon/24', mediumOnly: true, renderAfter: () => afterStub },
    ],
  },
  {
    label: 'Action 01\n+\nAction 02',
    rows: [
      {
        renderAfter: (size) => (
          <span className={styles.afterActions}>
            {afterMore}
            {headerChevron[size]}
          </span>
        ),
      },
    ],
  },
];

export const After: Story = () => (
  <HeaderExamples name="Header After" description="Header trailing content and actions" groupRows>
    {afterGroups.map(({ label, rows }) => (
      <tbody key={label} className={styles.actionGroup}>
        {rows.map(({ label: rowLabel, mediumOnly, renderAfter }, index) => (
          <tr key={rowLabel ?? label} className={styles.afterRow}>
            {index === 0 && (
              <th className={styles.actionGroupLabel} scope="rowgroup" rowSpan={rows.length}>
                {label}
              </th>
            )}
            {rowLabel ? (
              <th className={styles.actionLabel} scope="row">
                {rowLabel}
              </th>
            ) : (
              <td />
            )}
            {headerColumns.map(({ key, size, appearance, multiline }) => (
              <td key={key} className={styles.cell}>
                {(!mediumOnly || size === 'm') && (
                  <Header
                    Component="span"
                    size={size}
                    appearance={appearance}
                    multiline={multiline}
                    fade={multiline}
                    subtitle={
                      size === 's' && appearance === 'neutral' && multiline ? 'Subtitle' : undefined
                    }
                    after={renderAfter(size)}
                  >
                    {multiline ? afterMultilineTitle : 'Title'}
                  </Header>
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    ))}
  </HeaderExamples>
);

After.parameters = {
  centered: false,
  controls: { disable: true },
  liveCodeEditor: { disabled: true },
  design: {
    type: 'figma',
    url: 'https://www.figma.com/design/7DtLP1Fymg6UyW6FRbmU0r/Documentation-for-Devs?node-id=6188-13790',
  },
};

export const WithSubtitle: Story = (props: HeaderProps) => <Header {...props} />;
Object.assign(WithSubtitle, Playground);
WithSubtitle.args = {
  ...Playground.args,
  subtitle: 'SOHN — Conrad',
  subtitleComponent: 'h3',
};
export const WithAside: Story = (props: HeaderProps) => <Header {...props} />;
WithAside.args = {
  ...Playground.args,
  after: 'Link',
};
export const WithIndicator: Story = (props: HeaderProps) => <Header {...props} />;
WithIndicator.args = {
  ...Playground.args,
  indicator: 'Text',
};
export const WithCounter: Story = (props: HeaderProps) => (
  <Group>
    <Header {...props} />
  </Group>
);

WithCounter.args = {
  ...Playground.args,
  indicator: 'Counter',
};

WithCounter.decorators = [withSinglePanel, withVKUILayout];

export const WithAllFeatures: Story = (props: HeaderProps) => <Header {...props} />;

WithAllFeatures.args = {
  ...Playground.args,
  before: 'Icon28UserCircleFillBlue',
  beforeTitle: 'Icon16LockOutline',
  afterTitle: 'Icon16UnlockOutline',
  beforeSubtitle: 'Icon12Tag',
  afterSubtitle: 'Icon12Fire',
  subtitle: 'SOHN — Conrad',
  after: 'Link',
};
