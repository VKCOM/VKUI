'use client';

import * as React from 'react';
import { classNames } from '@vkontakte/vkjs';
import { useConfigDirection } from '../../hooks/useConfigDirection';
import { useReducedMotion } from '../../lib/animation/useReducedMotion';
import { useDOM } from '../../lib/dom';
import type { CSSCustomProperties } from '../../types';
import { IconButton } from '../IconButton/IconButton';
import { Tappable } from '../Tappable/Tappable';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden';
import type { RemovableIosRenderProps, RemovableProps } from './Removable';
import styles from './Removable.module.css';
import stylesFormItemGlobal from '../FormItem/FormItem.global.module.css';
import stylesIconButtonGlobal from '../IconButton/IconButton.global.module.css';

/* eslint-disable jsdoc/require-jsdoc */
interface RemovableIosOwnProps extends RemovableProps {
  indent?: boolean | undefined;
  removePlaceholderString?: string | undefined;
  children?:
    | React.ReactNode
    | ((renderProps: RemovableIosRenderProps) => React.ReactNode)
    | undefined;
}
/* eslint-enable jsdoc/require-jsdoc */

const RemovableIosWithRemove = ({
  onRemove,
  removePlaceholder,
  removePlaceholderString,
  children: childrenProp,
  toggleButtonTestId,
  removeButtonTestId,
  disabled,
}: Omit<RemovableIosOwnProps, 'indent'>) => {
  const direction = useConfigDirection();
  const isRtl = direction === 'rtl';
  const { window } = useDOM();
  const reducedMotion = useReducedMotion();

  const removeButtonRef = React.useRef<HTMLElement>(null);
  const [removeButtonDisabled, setRemoveButtonDisabled] = React.useState(true);
  const [removeOffset, updateRemoveOffset] = React.useState(0);

  React.useEffect(() => {
    const listener = () => {
      if (removeOffset > 0) {
        updateRemoveOffset(0);
      }
    };

    window!.addEventListener('click', listener, { capture: true });

    return () => window!.removeEventListener('click', listener, { capture: true });
  }, [removeOffset, window]);

  const finishRemoveTransition = React.useCallback(() => {
    if (removeOffset > 0) {
      removeButtonRef?.current?.focus();
      return;
    }

    setRemoveButtonDisabled(true);
  }, [removeOffset]);

  React.useEffect(() => {
    if (reducedMotion) {
      finishRemoveTransition();
    }
  }, [reducedMotion, finishRemoveTransition]);

  const onRemoveActivateClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!removeButtonRef.current) {
      return;
    }
    const { offsetWidth } = removeButtonRef.current;
    setRemoveButtonDisabled(false);
    updateRemoveOffset(offsetWidth);
  };

  const style: CSSCustomProperties = {
    '--vkui_internal_Removable_remove_offset': String(removeOffset ?? 0),
  };

  return (
    <div
      className={classNames(
        styles.content,
        stylesFormItemGlobal.removableContent,
        stylesIconButtonGlobal.iconButtonRemovableContent,
        isRtl && styles.rtl,
      )}
      style={style}
      onTransitionEnd={finishRemoveTransition}
    >
      <IconButton
        hasActive={false}
        hasHover={false}
        className={classNames(styles.action, styles.toggle, stylesFormItemGlobal.removableAction)}
        onClick={onRemoveActivateClick}
        disabled={removeOffset > 0 || disabled}
        data-testid={toggleButtonTestId}
      >
        <VisuallyHidden>{removePlaceholderString}</VisuallyHidden>
        <i className={styles.toggleIn} role="presentation" />
      </IconButton>
      {typeof childrenProp === 'function'
        ? childrenProp({ isRemoving: removeOffset > 0 })
        : childrenProp}

      <span
        className={classNames(styles.offset, stylesFormItemGlobal.removableOffset)}
        aria-hidden
      />

      <Tappable
        Component="button"
        hasActive={false}
        hasHover={false}
        disabled={removeButtonDisabled}
        getRootRef={removeButtonRef}
        className={styles.remove}
        onClick={onRemove}
        data-testid={removeButtonTestId}
      >
        <span className={styles.removeIn}>{removePlaceholder}</span>
      </Tappable>
    </div>
  );
};

const RemovableIosWithIndent = ({
  children: childrenProp,
}: Pick<RemovableIosOwnProps, 'children'>) => {
  return (
    <div
      className={classNames(
        styles.content,
        stylesFormItemGlobal.removableContent,
        stylesIconButtonGlobal.iconButtonRemovableContent,
      )}
    >
      <div
        className={classNames(
          styles.action,
          styles.indentation,
          stylesFormItemGlobal.removableAction,
        )}
      />
      {typeof childrenProp === 'function' ? childrenProp({ isRemoving: false }) : childrenProp}

      <span
        className={classNames(styles.offset, stylesFormItemGlobal.removableOffset)}
        aria-hidden
      />
    </div>
  );
};

const RemovableIos = ({ indent, children, ...restProps }: RemovableIosOwnProps) => {
  return indent ? (
    <RemovableIosWithIndent>{children}</RemovableIosWithIndent>
  ) : (
    <RemovableIosWithRemove {...restProps}>{children}</RemovableIosWithRemove>
  );
};

export { RemovableIos };
