import { withCartesian } from '@project-tools/storybook-addon-cartesian';
import type { Meta, StoryFn } from '@storybook/react';
import { classNames } from '@vkontakte/vkjs';
import { CanvasFullLayout } from '../../storybook/constants';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import { DocumentationStub } from '../../testing/storybook/stubs/DocumentationStub';
import { Avatar, type AvatarProps } from './Avatar';
import styles from './Avatar.stories.module.css';

const story: Meta<AvatarProps> = {
  title: 'Data Display/Avatar/States',
  component: Avatar,
  parameters: {
    ...createStoryParameters('Avatar', CanvasFullLayout),
    centered: false,
    controls: { disable: true },
    cartesian: { disable: true },
    liveCodeEditor: { disabled: true },
  },
  decorators: [withCartesian],
  tags: ['Отображение данных'],
};

export default story;

const sizes = [96, 88, 80, 72, 64, 56, 48, 44, 40, 36, 32, 28, 24, 20, 16] as const;

const rows = [
  { label: 'Red', storyRing: 'red' },
  { label: 'Gray', storyRing: 'gray' },
  { label: 'Blue', storyRing: 'blue' },
  { label: 'Green', storyRing: 'green' },
  { label: 'Custom', storyRing: 'custom' },
] as const;

const pictureSrc = new URL('./assets/overview-avatar.png', import.meta.url).href;

type Content = 'Picture' | 'Text' | 'Icon';
type Size = (typeof sizes)[number];
type Stroke = (typeof rows)[number];

const StateStub = () => (
  <Avatar.Icon>{(iconSize) => <DocumentationStub size={iconSize} trimPadding />}</Avatar.Icon>
);

const StateAvatar = ({
  content,
  dimensions: size,
  stroke,
  overlay = false,
}: {
  content: Content;
  dimensions: Size;
  stroke?: Stroke;
  overlay?: boolean;
}) => (
  <Avatar
    size={size}
    src={content === 'Picture' ? pictureSrc : undefined}
    alt=""
    initials={content === 'Text' ? 'ИБ' : undefined}
    fallbackIcon={content === 'Icon' ? <StateStub /> : undefined}
    // The Icon reference uses blue strokes for the two largest Green examples.
    storyRing={
      content === 'Icon' && stroke?.label === 'Green' && size >= 88 ? 'blue' : stroke?.storyRing
    }
  >
    {overlay && (
      <Avatar.Overlay visibility="always" theme="dark" blurred>
        <StateStub />
      </Avatar.Overlay>
    )}
  </Avatar>
);

const StatesTable = ({ content }: { content: Content }) => {
  const picture = content === 'Picture';
  return (
    <div
      className={styles.scrollContainer}
      role="region"
      aria-label={`Avatar: States/${content}`}
      tabIndex={0}
    >
      <div className={classNames(styles.frame, styles.statesFrame, picture && styles.pictureFrame)}>
        <table className={styles.table}>
          <caption className={styles.visuallyHidden}>
            Avatar {content}: sizes, story strokes{picture ? ', and overlay' : ''}
          </caption>
          <colgroup>
            <col className={styles.storiesColumn} />
            <col className={styles.strokePlacementColumn} />
            <col className={styles.strokeColorColumn} />
            {(picture ? [false, true] : [false]).flatMap((overlay) =>
              sizes.map((size) => <col key={`${overlay}-${size}`} />),
            )}
          </colgroup>
          <thead>
            {picture && (
              <tr>
                <th colSpan={3} />
                {['Overlay: YES', 'Overlay: NO'].map((label) => (
                  <th
                    key={label}
                    scope="colgroup"
                    colSpan={sizes.length}
                    className={styles.overviewGroupHeader}
                  >
                    {label}
                  </th>
                ))}
              </tr>
            )}
            <tr>
              <th colSpan={3} />
              {(picture ? [false, true] : [false]).flatMap((overlay) =>
                sizes.map((size) => (
                  <th key={`${overlay}-${size}`} className={styles.columnLabel} scope="col">
                    {size}
                  </th>
                )),
              )}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th
                scope="row"
                className={classNames(
                  styles.overviewRowGroup,
                  styles.stateGroupLabel,
                  styles.stateFullGroupLabel,
                )}
              >
                Stories: NO
              </th>
              <td colSpan={2} />
              {sizes.map((dimensions) => (
                <td key={dimensions} className={styles.cell}>
                  <div className={styles.avatarCell}>
                    <StateAvatar content={content} dimensions={dimensions} />
                  </div>
                </td>
              ))}
              {picture &&
                sizes.map((dimensions) => (
                  <td key={dimensions} className={styles.cell}>
                    <div className={styles.avatarCell}>
                      <StateAvatar content={content} dimensions={dimensions} overlay />
                    </div>
                  </td>
                ))}
            </tr>
          </tbody>
          <tbody>
            {rows.map((stroke, index) => (
              <tr key={stroke.label}>
                {index === 0 && (
                  <th
                    scope="rowgroup"
                    rowSpan={rows.length}
                    className={classNames(styles.overviewRowGroup, styles.stateGroupLabel)}
                  >
                    Stories: YES
                  </th>
                )}
                {(index === 0 || index === 4) && (
                  <th
                    scope="rowgroup"
                    rowSpan={index === 0 ? 4 : 1}
                    className={classNames(
                      styles.overviewRowGroup,
                      styles.stateGroupLabel,
                      index === 0 && styles.stateFullGroupLabel,
                    )}
                  >
                    {index === 0 ? 'Inside' : 'Custom'}
                  </th>
                )}
                <th scope="row" className={styles.rowLabel}>
                  {index < 4 ? stroke.label : null}
                </th>
                {sizes.map((dimensions) => (
                  <td key={dimensions} className={styles.cell}>
                    <div className={styles.avatarCell}>
                      <StateAvatar content={content} dimensions={dimensions} stroke={stroke} />
                    </div>
                  </td>
                ))}
                {picture && index === 0 && <td colSpan={sizes.length} rowSpan={rows.length} />}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const Picture: StoryFn<AvatarProps> = () => <StatesTable content="Picture" />;
export const Text: StoryFn<AvatarProps> = () => <StatesTable content="Text" />;
export const Icon: StoryFn<AvatarProps> = () => <StatesTable content="Icon" />;

Picture.parameters = {
  design: {
    type: 'figma',
    url: 'https://www.figma.com/design/5eU1SrhTQBkZiH6K9MAjto/Web-Redesign?node-id=3-60915',
  },
};
Text.parameters = {
  design: {
    type: 'figma',
    url: 'https://www.figma.com/design/5eU1SrhTQBkZiH6K9MAjto/Web-Redesign?node-id=3-61694',
  },
};
Icon.parameters = {
  design: {
    type: 'figma',
    url: 'https://www.figma.com/design/5eU1SrhTQBkZiH6K9MAjto/Web-Redesign?node-id=3-62189',
  },
};
