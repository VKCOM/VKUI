import { withCartesian } from '@project-tools/storybook-addon-cartesian';
import type { Meta, StoryFn } from '@storybook/react';
import { CanvasFullLayout } from '../../storybook/constants';
import { getAvatarUrl, getRandomUser } from '../../testing/mock';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import { Tooltip } from '../Tooltip/Tooltip';
import {
  UsersStack,
  type UsersStackPhoto,
  type UsersStackProps,
  type UsersStackRenderWrapperProps,
} from './UsersStack';
import styles from './UsersStack.stories.module.css';

const story: Meta<UsersStackProps> = {
  title: 'Data Display/UsersStack',
  component: UsersStack,
  parameters: createStoryParameters('UsersStack', CanvasFullLayout),
  decorators: [withCartesian],
  tags: ['Отображение данных'],
};

export default story;

type Story = StoryFn<UsersStackProps>;

export const Playground: Story = (props: UsersStackProps) => <UsersStack {...props} />;

Playground.args = {
  children: 'Алексей, Илья, Михаил и ещё 1 человек',
  photos: [getAvatarUrl(), getAvatarUrl(), getAvatarUrl(), getAvatarUrl()],
};

const AvatarWrapper = (props: UsersStackRenderWrapperProps) => {
  const user = getRandomUser();
  return (
    <Tooltip description={`${user.first_name} ${user.last_name}`}>
      <div
        style={{
          cursor: 'pointer',
        }}
        // eslint-disable-next-line no-console
        onClick={() => console.log('click to avatar with url ' + props['data-src'])}
      >
        {props.children}
      </div>
    </Tooltip>
  );
};

export const WithCustomWrapper: Story = (props: UsersStackProps) => {
  return (
    <UsersStack
      photos={[getAvatarUrl(), getAvatarUrl(), getAvatarUrl(), getAvatarUrl()].map(
        (photoUrl): UsersStackPhoto => ({
          src: photoUrl,
          renderWrapper: AvatarWrapper,
        }),
      )}
      {...props}
    />
  );
};
WithCustomWrapper.args = {
  children: 'Алексей, Илья, Михаил и ещё 1 человек',
};

WithCustomWrapper.parameters = {
  liveCodeEditor: {
    scope: { AvatarWrapper },
  },
};

const avatar1 = new URL('./stories-assets/avatar-1.png', import.meta.url).href;
const avatar2 = new URL('./stories-assets/avatar-2.png', import.meta.url).href;
const avatar3 = new URL('./stories-assets/avatar-3.png', import.meta.url).href;

const overviewGroups = [
  {
    title: 'Mini Users Stack',
    count: 0,
    columns: [
      { title: 'Avatar 2: YES', photos: [avatar3, avatar2, avatar1] },
      { title: 'Avatar 2: NO', photos: [avatar3, avatar1] },
    ],
  },
  {
    title: 'Mini Users Stack with Counter',
    count: 99,
    columns: [
      { title: 'Avatar 2: YES', photos: [avatar3, avatar2, avatar1] },
      { title: 'Avatar 2: NO', photos: [avatar3, avatar1] },
      { title: 'Avatar 1: YES', photos: [avatar3, avatar1] },
      { title: 'Avatar 1: NO', photos: [avatar3] },
    ],
  },
] as const;

const overviewRows = [
  { label: 'Description: YES', description: 'Description' },
  { label: 'Description 2: NO', description: undefined },
] as const;

export const Overview: Story = () => (
  <div
    className={styles.scrollContainer}
    role="region"
    aria-label="UsersStack Overview"
    tabIndex={0}
  >
    <div className={styles.frame}>
      <table className={styles.table} aria-label="Mini Users Stack variants">
        <colgroup>
          <col className={styles.rowLabelColumn} />
        </colgroup>
        {overviewGroups.map(({ title, columns }) => (
          <colgroup key={title} span={columns.length} />
        ))}
        <thead>
          <tr>
            <td className={styles.corner} rowSpan={2} />
            {overviewGroups.map(({ title, columns }) => (
              <th
                key={title}
                className={styles.groupHeader}
                colSpan={columns.length}
                scope="colgroup"
              >
                {title}
              </th>
            ))}
          </tr>
          <tr>
            {overviewGroups.flatMap(({ title, columns }) =>
              columns.map((column) => (
                <th key={`${title}-${column.title}`} className={styles.columnHeader} scope="col">
                  {column.title}
                </th>
              )),
            )}
          </tr>
        </thead>
        <tbody>
          {overviewRows.map(({ label, description }) => (
            <tr key={label} className={styles.row}>
              <th className={styles.rowHeader} scope="row">
                {label}
              </th>
              {overviewGroups.flatMap(({ title, count, columns }) =>
                columns.map((column) => (
                  <td
                    key={`${title}-${column.title}`}
                    className={styles.cell}
                    data-has-description={description ? '' : undefined}
                  >
                    <UsersStack
                      className={styles.example}
                      count={count}
                      photos={[...column.photos]}
                    >
                      {description}
                    </UsersStack>
                  </td>
                )),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

Overview.parameters = {
  centered: false,
  controls: { disable: true },
  cartesian: { disable: true },
  liveCodeEditor: { disabled: true },
  design: {
    type: 'figma',
    url: 'https://www.figma.com/design/7DtLP1Fymg6UyW6FRbmU0r/Documentation-for-Devs?node-id=68-42476',
  },
};
