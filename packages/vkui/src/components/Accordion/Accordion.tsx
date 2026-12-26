'use client';

import * as React from 'react';
import { useCustomEnsuredControl } from '../../hooks/useEnsuredControl';
import { defineComponentDisplayNames } from '../../lib/react/defineComponentDisplayNames';
import type { HasChildren } from '../../types';
import { AccordionContent } from './AccordionContent';
import { AccordionContext, type AccordionContextProps } from './AccordionContext';
import { AccordionIcon } from './AccordionIcon';
import { AccordionSummary } from './AccordionSummary';

function useAccordionId(id: AccordionProps['id']) {
  const generatedId = React.useId();
  const labelId = id ?? `Accordion${generatedId}`;
  const contentId = `AccordionContent${id ?? generatedId}`;

  return { labelId, contentId };
}

export interface AccordionProps extends HasChildren {
  /**
   * Идентификатор заголовка. На его основе компонент создаёт идентификатор содержимого для ассистивных технологий.
   */
  id?: string | undefined;
  /**
   * Управляет раскрытием и сворачиванием аккордеона.
   */
  expanded?: boolean | undefined;
  /**
   * Значение по умолчанию.
   */
  defaultExpanded?: boolean | undefined;
  /**
   * Обработчик получает новое значение при раскрытии или сворачивании аккордеона.
   */
  onChange?: ((newValue: boolean) => void) | undefined;
  /**
   * Блокирует взаимодействие с компонентом.
   */
  disabled?: boolean | undefined;
  /**
   * Удалять ли содержимое из DOM при сворачивании.
   */
  unmountOnCollapsed?: boolean | undefined;
}

/**
 * @see https://vkui.io/components/accordion
 */
export const Accordion: React.FC<AccordionProps> & {
  Summary: typeof AccordionSummary;
  Content: typeof AccordionContent;
  Icon: typeof AccordionIcon;
} = ({
  id,
  expanded: expandedProp,
  defaultExpanded = false,
  onChange: onChangeProp,
  children,
  unmountOnCollapsed = false,
  ...restProps
}: AccordionProps) => {
  const { labelId, contentId } = useAccordionId(id);

  const [expanded, onChange] = useCustomEnsuredControl({
    value: expandedProp,
    defaultValue: defaultExpanded,
    onChange: onChangeProp,
    disabled: restProps.disabled,
  });

  const context = React.useMemo<AccordionContextProps>(
    () => ({
      labelId,
      contentId,
      expanded: expanded || false,
      unmountOnCollapsed,
      onChange,
    }),
    [contentId, expanded, labelId, onChange, unmountOnCollapsed],
  );

  return <AccordionContext.Provider value={context}>{children}</AccordionContext.Provider>;
};

Accordion.Summary = AccordionSummary;
Accordion.Content = AccordionContent;
Accordion.Icon = AccordionIcon;

if (process.env.NODE_ENV !== 'production') {
  defineComponentDisplayNames(Accordion.Summary, 'Accordion.Summary');
  defineComponentDisplayNames(Accordion.Content, 'Accordion.Content');
  defineComponentDisplayNames(Accordion.Icon, 'Accordion.Icon');
}
