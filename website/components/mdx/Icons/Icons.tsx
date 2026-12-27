'use client';

import { type ReactElement, useEffect, useState } from 'react';
import { Paragraph, Spinner } from '@vkontakte/vkui';
import { loadIcons } from './loadIcons';

export const Icons = () => {
  const [catalog, setCatalog] = useState<ReactElement>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.all([
      import('../../../../packages/vkui/website/icons-overview/IconsCatalog'),
      loadIcons(),
    ]).then(
      ([{ IconsCatalog }, config]) => active && setCatalog(<IconsCatalog config={config} />),
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
  }, []);

  if (failed) {
    return <Paragraph role="alert">Не удалось загрузить иконки. Обновите страницу.</Paragraph>;
  }

  return catalog ?? <Spinner aria-label="Загрузка иконок" />;
};
