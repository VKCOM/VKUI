'use client';

import type * as React from 'react';
import { classNames } from '@vkontakte/vkjs';
import { useAdaptivity } from '../../hooks/useAdaptivity';
import { warnOnce } from '../../lib/warnOnce';
import { Tappable, type TappableOmitProps } from '../Tappable/Tappable';
import { Subhead } from '../Typography/Subhead/Subhead';
import { RichCellIcon } from './RichCellIcon/RichCellIcon';
import styles from './RichCell.module.css';
import stylesFormItemGlobal from '../FormItem/FormItem.global.module.css';

const warn = warnOnce('RichCell');

const densityClassNames = {
  none: styles.densityNone,
  compact: styles.densityCompact,
};

const alignAfterClassNames = {
  start: styles.alignAfterStart,
  center: styles.alignAfterCenter,
  end: styles.alignAfterEnd,
};

const alignBeforeClassNames = {
  start: styles.alignBeforeStart,
  center: styles.alignBeforeCenter,
  end: styles.alignBeforeEnd,
};

const alignContentClassNames = {
  start: styles.contentAlignStart,
  center: styles.contentAlignCenter,
  end: styles.contentAlignEnd,
};

type Align = 'start' | 'center' | 'end';

export interface RichCellProps extends TappableOmitProps {
  /**
   * Контейнер для текста над `children`.
   */
  overTitle?: React.ReactNode | undefined;
  /**
   * Контейнер для текста под `children`.
   */
  subtitle?: React.ReactNode | undefined;
  /**
   * Контейнер для текста под `subtitle`.
   */
  extraSubtitle?: React.ReactNode | undefined;
  /**
   * Контейнер для содержимого под `caption`. Например, `<UsersStack size="m" />`.
   */
  bottom?: React.ReactNode | undefined;
  /**
   * Кнопки-действия. Принимает [`Button`](https://vkui.io/components/button) с параметрами:
   *
   * - `mode="primary" size="s"`
   * - `mode="secondary" size="s"`.
   *
   * Для набора кнопок используйте [`ButtonGroup`](https://vkui.io/components/button-group) с параметрами:
   *
   * - `mode="horizontal" gap="s" stretched`.
   */
  actions?: React.ReactNode | undefined;
  /**
   * `<Avatar size={40|48|72} />`.
   */
  before?: React.ReactNode | undefined;
  /**
   * Иконка 28 или текст после центрального контента.
   */
  after?: React.ReactNode | undefined;
  /**
   * Текст под `after`.
   *
   * @deprecated Since 8.0.0. Будет удалён в **VKUI v10**.
   * Используйте вместо этого свойство `submeta`.
   */
  afterCaption?: React.ReactNode | undefined;
  /**
   * Текст после основного контента.
   */
  meta?: React.ReactNode | undefined;
  /**
   * Текст под `meta`.
   */
  submeta?: React.ReactNode | undefined;
  /**
   * Вертикальное выравнивание элемента `before`.
   */
  beforeAlign?: Align | undefined;
  /**
   * Выравнивание центрального контента по вертикали.
   */
  contentAlign?: Align | undefined;
  /**
   * Вертикальное выравнивание элемента `after`.
   *
   * > Работает только для `after` и `afterCaption`.
   */
  afterAlign?: Align | undefined;
  /**
   * Блокирует взаимодействие с компонентом и отключает анимацию нажатия.
   */
  disabled?: boolean | undefined;
  /**
   * Включает многострочный режим для `subhead`, `children`, `text` и `caption`.
   */
  multiline?: boolean | undefined;
}

/**
 * @see https://vkui.io/components/rich-cell
 */
export const RichCell: React.FC<RichCellProps> & {
  Icon: typeof RichCellIcon;
} = ({
  overTitle,
  children,
  subtitle,
  extraSubtitle,
  before,
  after,
  afterCaption,
  bottom,
  actions,
  multiline,
  beforeAlign = 'start',
  contentAlign = 'start',
  afterAlign = 'start',
  meta,
  submeta,
  ...restProps
}: RichCellProps) => {
  const { density = 'none' } = useAdaptivity();

  /* istanbul ignore if: не проверяем в тестах */
  if (process.env.NODE_ENV === 'development' && afterCaption) {
    warn('Свойство `afterCaption` устаревшее и будет удалено в `v10`, используйте `submeta`');
  }

  return (
    <Tappable
      {...restProps}
      baseClassName={classNames(
        styles.host,
        stylesFormItemGlobal.formItemChildHostInlineOnly,
        !multiline && styles.textEllipsis,
        density !== 'regular' && densityClassNames[density],
        (after || afterCaption) && alignAfterClassNames[afterAlign],
        before && alignBeforeClassNames[beforeAlign],
        alignContentClassNames[contentAlign],
      )}
    >
      {before && <div className={styles.before}>{before}</div>}
      <div className={styles.in}>
        <div className={styles.content}>
          <div className={styles.contentBefore}>
            {overTitle && (
              <Subhead Component="div" className={styles.overTitle}>
                {overTitle}
              </Subhead>
            )}
            <div className={styles.children}>{children}</div>
            {subtitle && <div className={styles.subtitle}>{subtitle}</div>}
            {extraSubtitle && (
              <Subhead Component="div" className={styles.extraSubtitle}>
                {extraSubtitle}
              </Subhead>
            )}
          </div>
          {(meta || submeta) && (
            <div className={styles.contentMeta}>
              {meta && <div className={styles.afterChildren}>{meta}</div>}
              {submeta && <div className={styles.afterCaption}>{submeta}</div>}
            </div>
          )}
        </div>
        {bottom && <div className={styles.bottom}>{bottom}</div>}
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
      {(after || afterCaption) && (
        <div className={styles.contentAfter}>
          {after && <div className={styles.afterChildren}>{after}</div>}
          {afterCaption && <div className={styles.afterCaption}>{afterCaption}</div>}
        </div>
      )}
    </Tappable>
  );
};

RichCell.Icon = RichCellIcon;
