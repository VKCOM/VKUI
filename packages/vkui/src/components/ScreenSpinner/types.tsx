import type * as React from 'react';
import type { AppRootPortalProps } from '../AppRoot/AppRootPortal';
import type { SpinnerProps } from '../Spinner/Spinner';

export type ScreenSpinnerProps = Omit<SpinnerProps, 'size'> &
  Pick<AppRootPortalProps, 'usePortal'> & {
    /**
     * Тип отображения спиннера.
     */
    state?: 'loading' | 'cancelable' | 'done' | 'error' | 'custom' | undefined;
    /**
     * Собственная иконка для `state="custom"`.
     */
    customIcon?: React.ReactNode | undefined;
    /**
     * Внешний вид спиннера.
     */
    mode?: 'shadow' | 'overlay' | undefined;
    /**
     * Текст под иконкой.
     */
    label?: React.ReactNode | undefined;
    /**
     * Подпись кнопки отмены для ассистивных технологий. Используется при `state='cancelable'`.
     */
    cancelLabel?: string | undefined;
  };
