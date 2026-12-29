/* eslint-disable jsdoc/require-jsdoc */

import type * as React from 'react';
import { classNames, hasReactNode } from '@vkontakte/vkjs';
import type { HasChildren, HasRef, HasRootRef } from '../../../types';
import { Clickable } from '../../Clickable/Clickable';
import { Text } from '../../Typography/Text/Text';
import { VisuallyHidden } from '../../VisuallyHidden/VisuallyHidden';
import styles from './SegmentedControlOption.module.css';

export interface SegmentedControlOptionProps
  extends HasRootRef<HTMLLabelElement>,
    HasRef<HTMLInputElement>,
    HasChildren {
  rootProps?: React.LabelHTMLAttributes<HTMLLabelElement> | undefined;
  inputProps?: React.InputHTMLAttributes<HTMLInputElement> | undefined;
  before?: React.ReactNode | undefined;
  selected?: boolean | undefined;
  contentRef?: React.Ref<HTMLSpanElement> | undefined;
}

export const SegmentedControlOption = ({
  getRef,
  children,
  getRootRef,
  ref,
  before,
  selected,
  contentRef,
  rootProps,
  inputProps,
}: SegmentedControlOptionProps): React.ReactNode => (
  <Clickable
    Component="label"
    baseClassName={classNames(styles.host, selected && styles.selected)}
    hoverClassName={styles.hover}
    activeClassName={styles.hover}
    getRootRef={getRootRef}
    ref={ref}
    {...rootProps}
  >
    {inputProps && (
      <VisuallyHidden {...inputProps} Component="input" getRootRef={getRef} type="radio" />
    )}
    <span ref={contentRef} className={styles.content}>
      {hasReactNode(before) && <span className={styles.before}>{before}</span>}
      <Text className={styles.label} weight="1">
        {children}
      </Text>
    </span>
  </Clickable>
);
