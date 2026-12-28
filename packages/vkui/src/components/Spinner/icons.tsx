import { type PropsWithChildren, useId } from 'react';
import { SvgIcon } from './SvgIcon';
import styles from './Spinner.module.css';

interface SpinnerIconProps extends PropsWithChildren {
  /**
   * Размер иконки.
   */
  size: number;
  /**
   * Внешний диаметр дуги.
   */
  diameter: number;
}

export function SpinnerIcon({ size, diameter, children }: SpinnerIconProps) {
  const arcMaskId = useId();
  const inset = (size - diameter) / 2;

  return (
    <SvgIcon size={size}>
      <g>
        <svg x={inset} y={inset} width={diameter} height={diameter} viewBox="0 0 20 20">
          <defs>
            <mask id={arcMaskId} maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20">
              <path
                d="M19 10A9 9 0 1 0 11.5585 18.864"
                fill="none"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </mask>
          </defs>
          <g mask={`url(#${arcMaskId})`}>
            <foreignObject width="20" height="20">
              <div className={styles.arcGradient} />
            </foreignObject>
          </g>
        </svg>
        {children}
      </g>
    </SvgIcon>
  );
}
