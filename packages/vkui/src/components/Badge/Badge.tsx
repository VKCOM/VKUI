import { classNames } from '@vkontakte/vkjs';
import { RootComponent, type RootComponentProps } from '../RootComponent/RootComponent';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden';
import styles from './Badge.module.css';
import panelHeaderButtonStylesGlobal from '../PanelHeaderButton/PanelHeaderButton.global.module.css';
import tabbarStylesGlobal from '../TabbarItem/TabbarItem.global.module.css';

const stylesPriority = {
  high: styles.priorityHigh,
  medium: styles.priorityMedium,
  low: styles.priorityLow,
  custom: styles.priorityCustom,
};

export interface BadgeProps extends RootComponentProps<HTMLSpanElement> {
  /**
   * Приоритет индикатора.
   * @default 'custom'
   */
  priority?: 'high' | 'medium' | 'low' | 'custom' | undefined;
  /**
   * CSS-цвет индикатора при `priority="custom"`.
   * @default 'var(--vkui--color_icon_accent)'
   */
  priorityCustomColor?: string | undefined;
}

/**
 * @see https://vkui.io/components/badge
 */
export const Badge = ({
  priority = 'custom',
  priorityCustomColor,
  children,
  ...restProps
}: BadgeProps): React.ReactNode => (
  <RootComponent
    Component="span"
    baseStyle={
      priority === 'custom' && priorityCustomColor !== undefined
        ? { backgroundColor: priorityCustomColor }
        : undefined
    }
    baseClassName={classNames(
      styles.host,
      tabbarStylesGlobal.tabbarItemIndicator,
      panelHeaderButtonStylesGlobal.panelHeaderButtonBadge,
      stylesPriority[priority],
    )}
    {...restProps}
  >
    {children && <VisuallyHidden>{children}</VisuallyHidden>}
  </RootComponent>
);
