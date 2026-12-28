import { useContext } from 'react';
import * as React from 'react';
import { noop } from '@vkontakte/vkjs';

export interface AccordionContextProps {
  /**
   * [a11y] Идентификатор `Accordion.Summary`.
   */
  labelId: string;
  /**
   * [a11y] Идентификатор `Accordion.Content`.
   */
  contentId: string;
  /**
   * Состояние аккордеона.
   * `true` — аккордеон развёрнут, `false` — свёрнут.
   */
  expanded: boolean;
  /**
   * Удалять ли содержимое из DOM при сворачивании.
   */
  unmountOnCollapsed: boolean;
  /**
   * Обработчик изменения состояния аккордеона.
   */
  onChange: (e: boolean) => void;
}

export const AccordionContext: React.Context<AccordionContextProps> =
  React.createContext<AccordionContextProps>({
    labelId: '',
    contentId: '',
    expanded: false,
    unmountOnCollapsed: false,
    onChange: noop,
  });

export const useAccordionContext = (): Pick<AccordionContextProps, 'expanded' | 'onChange'> => {
  const { expanded, onChange } = useContext(AccordionContext);
  return React.useMemo(
    () => ({
      expanded,
      onChange,
    }),
    [onChange, expanded],
  );
};
