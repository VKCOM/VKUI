import type { Meta, StoryFn } from '@storybook/react';
import { CanvasFullLayout, DisableCartesianParam } from '../../storybook/constants';
import { createStoryParameters } from '../../testing/storybook/createStoryParameters';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden';
import { Skeleton, type SkeletonProps } from './Skeleton';
import styles from './Skeleton.stories.module.css';

const story: Meta<SkeletonProps> = {
  title: 'Feedback/Skeleton',
  component: Skeleton,
  parameters: createStoryParameters('Skeleton', CanvasFullLayout, DisableCartesianParam),
  tags: ['Обратная связь'],
};

export default story;

export const Playground: StoryFn<SkeletonProps> = (props: SkeletonProps) => <Skeleton {...props} />;

const overviewSizes = [
  { size: 8, blockRadius: 2 },
  { size: 12, blockRadius: 4 },
  { size: 16, blockRadius: 4 },
  { size: 20, blockRadius: 4 },
  { size: 24, blockRadius: 4 },
  { size: 28, blockRadius: 4 },
  { size: 32, blockRadius: 4 },
  { size: 36, blockRadius: 4 },
  { size: 40, blockRadius: 6 },
  { size: 44, blockRadius: 6 },
  { size: 48, blockRadius: 6 },
  { size: 56, blockRadius: 8 },
  { size: 64, blockRadius: 8 },
  { size: 72, blockRadius: 8 },
  { size: 80, blockRadius: 10 },
  { size: 88, blockRadius: 12 },
  { size: 96, blockRadius: 12 },
];

const overviewShapes = ['Block', 'Circle'] as const;

export const Overview: StoryFn<SkeletonProps> = () => (
  <div className={styles.scrollContainer} role="region" aria-label="Skeleton Overview" tabIndex={0}>
    <div className={styles.frame}>
      <table className={styles.table}>
        <VisuallyHidden Component="caption">Skeleton shapes and sizes in pixels</VisuallyHidden>
        <colgroup>
          <col className={styles.shapeColumn} />
          <col span={overviewSizes.length} className={styles.sizeColumn} />
        </colgroup>
        <thead>
          <tr>
            <td />
            {overviewSizes.map(({ size }) => (
              <th key={size} scope="col" className={styles.columnLabel}>
                {size}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={styles.samples}>
          {overviewShapes.map((shape) => (
            <tr key={shape} className={styles.row}>
              <th scope="row" className={styles.rowLabel}>
                {shape}
              </th>
              {overviewSizes.map(({ size, blockRadius }) => (
                <td key={size} className={styles.cell}>
                  <Skeleton
                    inlineSize={size}
                    blockSize={size}
                    borderRadius={shape === 'Circle' ? '50%' : blockRadius}
                    className={styles.skeleton}
                    aria-hidden="true"
                  />
                </td>
              ))}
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
  liveCodeEditor: { disabled: true },
  design: {
    type: 'figma',
    url: 'https://www.figma.com/design/7DtLP1Fymg6UyW6FRbmU0r/Documentation-for-Devs?node-id=106-102648',
  },
};
